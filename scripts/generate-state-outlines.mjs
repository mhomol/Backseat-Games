#!/usr/bin/env node
/**
 * Download US Census cartographic boundary states (20m, 2024) and rasterize
 * one silhouette PNG per state. Alaska and Hawaii use their own bounding boxes
 * (not US-map insets). Other states also fill their own frame so shape — not
 * land area — is the clue.
 *
 * Source: https://www2.census.gov/geo/tiger/GENZ2024/shp/cb_2024_us_state_20m.zip
 * Public domain (US Census Bureau cartographic boundary files).
 *
 * Usage:
 *   node scripts/generate-state-outlines.mjs
 *   node scripts/generate-state-outlines.mjs --only AK,HI
 *   node scripts/generate-state-outlines.mjs --sheet /tmp/outlines-sheet.png
 *
 * Per-state draw options (STATE_DRAW_OPTIONS) clip Alaska west of 172°W and
 * keep Hawaii to the eight main islands, with a slight dilate on the smallest.
 *
 * Projection (d3-geo Albers equal-area conic, not raw lon/lat):
 *   AK — Alaska Albers (parallels 55°/65°N, central meridian 154°W, origin 50°N)
 *   HI — Hawaii Albers (parallels 8°/18°N, central meridian 157°W, origin 13°N)
 *   lower 48 — USA Contiguous Albers (29.5°/45.5°N, 96°W, origin 37.5°N)
 */
import { Buffer } from 'node:buffer';
import { createWriteStream } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { pipeline } from 'node:stream/promises';
import { fileURLToPath } from 'node:url';
import { Readable } from 'node:stream';
import { inflateRawSync } from 'node:zlib';
import { geoAlbers, geoPath } from 'd3-geo';
import sharp from 'sharp';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const OUT_DIR = join(ROOT, 'assets/state-outlines');
const CACHE_DIR = join(ROOT, '.cache/census');
const CENSUS_ZIP_URL =
  'https://www2.census.gov/geo/tiger/GENZ2024/shp/cb_2024_us_state_20m.zip';
const SHAPE_BASENAME = 'cb_2024_us_state_20m';
const CANVAS = 768;
const PADDING = 0.1;
const FILL = '#FFF8EE';
const STROKE = '#4A4F58';
const STROKE_WIDTH = 10;

/**
 * Optional clip / simplify / enlarge so a state reads at phone size.
 * Longitude: west of 172°W is lon < -172; antimeridian islands have lon > 0.
 *
 * @typedef {{
 *   minLon?: number,
 *   maxLon?: number,
 *   minLat?: number,
 *   maxLat?: number,
 *   dropPositiveLon?: boolean,
 *   minRingArea?: number,
 *   dilateRingAreaBelow?: number,
 *   dilateScale?: number,
 * }} StateDrawOptions
 * @type {Record<string, StateDrawOptions>}
 */
const STATE_DRAW_OPTIONS = {
  AK: {
    // Mainland + panhandle + nearby islands (St. Lawrence, Kodiak, Unalaska).
    minLon: -172,
    dropPositiveLon: true,
    minRingArea: 0.05,
  },
  HI: {
    // Eight main islands only; Northwestern chain is west of Niihau.
    minLon: -160.5,
    maxLon: -154.7,
    minLat: 18.8,
    maxLat: 22.4,
    // Kahoolawe, Lanai, Niihau. Molokai is already large enough; dilating it
    // fuses with Maui at this stroke width.
    dilateRingAreaBelow: 0.055,
    dilateScale: 2.2,
  },
};

const US_STATE_CODES = new Set([
  'AL',
  'AK',
  'AZ',
  'AR',
  'CA',
  'CO',
  'CT',
  'DE',
  'FL',
  'GA',
  'HI',
  'ID',
  'IL',
  'IN',
  'IA',
  'KS',
  'KY',
  'LA',
  'ME',
  'MD',
  'MA',
  'MI',
  'MN',
  'MS',
  'MO',
  'MT',
  'NE',
  'NV',
  'NH',
  'NJ',
  'NM',
  'NY',
  'NC',
  'ND',
  'OH',
  'OK',
  'OR',
  'PA',
  'RI',
  'SC',
  'SD',
  'TN',
  'TX',
  'UT',
  'VT',
  'VA',
  'WA',
  'WV',
  'WI',
  'WY',
]);

function readUInt32BE(buf, offset) {
  return buf.readUInt32BE(offset);
}

function readInt32LE(buf, offset) {
  return buf.readInt32LE(offset);
}

function readDoubleLE(buf, offset) {
  return buf.readDoubleLE(offset);
}

function parseDbf(buf) {
  const recordCount = readInt32LE(buf, 4);
  const headerLength = buf.readUInt16LE(8);
  const recordLength = buf.readUInt16LE(10);
  const fields = [];
  let offset = 32;
  while (offset < headerLength - 1 && buf[offset] !== 0x0d) {
    const name = buf
      .subarray(offset, offset + 11)
      .toString('ascii')
      .replace(/\0/g, '')
      .trim();
    const length = buf[offset + 16];
    fields.push({ name, length });
    offset += 32;
  }
  const records = [];
  for (let i = 0; i < recordCount; i += 1) {
    const start = headerLength + i * recordLength;
    if (buf[start] === 0x2a) {
      continue;
    }
    const record = {};
    let cursor = start + 1;
    for (const field of fields) {
      record[field.name] = buf
        .subarray(cursor, cursor + field.length)
        .toString('utf8')
        .trim();
      cursor += field.length;
    }
    records.push(record);
  }
  return records;
}

function parseShpPolygons(buf) {
  const features = [];
  let offset = 100;
  while (offset + 8 <= buf.length) {
    const contentLengthWords = readUInt32BE(buf, offset + 4);
    const contentLength = contentLengthWords * 2;
    const contentStart = offset + 8;
    const shapeType = readInt32LE(buf, contentStart);
    if (shapeType === 5 || shapeType === 15 || shapeType === 25) {
      const numParts = readInt32LE(buf, contentStart + 36);
      const numPoints = readInt32LE(buf, contentStart + 40);
      const partsStart = contentStart + 44;
      const parts = [];
      for (let i = 0; i < numParts; i += 1) {
        parts.push(readInt32LE(buf, partsStart + i * 4));
      }
      const pointsStart = partsStart + numParts * 4;
      const points = [];
      for (let i = 0; i < numPoints; i += 1) {
        const x = readDoubleLE(buf, pointsStart + i * 16);
        const y = readDoubleLE(buf, pointsStart + i * 16 + 8);
        points.push([x, y]);
      }
      const rings = [];
      for (let i = 0; i < parts.length; i += 1) {
        const from = parts[i];
        const to = i + 1 < parts.length ? parts[i + 1] : points.length;
        rings.push(points.slice(from, to));
      }
      features.push(rings);
    }
    offset = contentStart + contentLength;
  }
  return features;
}

function unwrapAntimeridian(rings) {
  const lons = rings.flatMap((ring) => ring.map(([x]) => x));
  if (lons.length === 0) {
    return rings;
  }
  const min = Math.min(...lons);
  const max = Math.max(...lons);
  if (max - min <= 180) {
    return rings;
  }
  return rings.map((ring) => ring.map(([x, y]) => [x > 0 ? x - 360 : x, y]));
}

function ringArea(ring) {
  const { minX, minY, maxX, maxY } = boundsOf([ring]);
  return (maxX - minX) * (maxY - minY);
}

function ringCentroid(ring) {
  let sx = 0;
  let sy = 0;
  for (const [x, y] of ring) {
    sx += x;
    sy += y;
  }
  return [sx / ring.length, sy / ring.length];
}

function dilateRing(ring, scale) {
  const [cx, cy] = ringCentroid(ring);
  return ring.map(([x, y]) => [cx + (x - cx) * scale, cy + (y - cy) * scale]);
}

/** @param {number[][][]} rings @param {StateDrawOptions | undefined} options */
function applyStateOptions(rings, options) {
  if (!options) {
    return rings;
  }
  const kept = [];
  for (const ring of rings) {
    if (ring.length < 3) {
      continue;
    }
    const [cx, cy] = ringCentroid(ring);
    if (options.dropPositiveLon && cx > 0) {
      continue;
    }
    if (options.minLon != null && cx < options.minLon) {
      continue;
    }
    if (options.maxLon != null && cx > options.maxLon) {
      continue;
    }
    if (options.minLat != null && cy < options.minLat) {
      continue;
    }
    if (options.maxLat != null && cy > options.maxLat) {
      continue;
    }
    if (options.minRingArea != null && ringArea(ring) < options.minRingArea) {
      continue;
    }
    const next =
      options.dilateRingAreaBelow != null &&
      options.dilateScale != null &&
      ringArea(ring) < options.dilateRingAreaBelow
        ? dilateRing(ring, options.dilateScale)
        : ring;
    kept.push(next);
  }
  return kept;
}

function boundsOf(rings) {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const ring of rings) {
    for (const [x, y] of ring) {
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
    }
  }
  return { minX, minY, maxX, maxY };
}

function albersForState(code) {
  if (code === 'AK') {
    return geoAlbers().rotate([154, 0]).center([0, 50]).parallels([55, 65]);
  }
  if (code === 'HI') {
    return geoAlbers().rotate([157, 0]).center([0, 13]).parallels([8, 18]);
  }
  return geoAlbers().rotate([96, 0]).center([0, 37.5]).parallels([29.5, 45.5]);
}

function closeRing(ring) {
  const [fx, fy] = ring[0];
  const [lx, ly] = ring[ring.length - 1];
  if (fx === lx && fy === ly) {
    return ring;
  }
  return [...ring, [fx, fy]];
}

function ringsToGeojson(rings) {
  return {
    type: 'MultiPolygon',
    coordinates: rings.filter((ring) => ring.length >= 3).map((ring) => [closeRing(ring)]),
  };
}

function ringsToPath(code, rings, options) {
  const shifted = unwrapAntimeridian(applyStateOptions(rings, options));
  const geojson = ringsToGeojson(shifted);
  if (geojson.coordinates.length === 0) {
    throw new Error(`No rings left to draw for ${code}`);
  }
  const pad = CANVAS * PADDING;
  const projection = albersForState(code);
  projection.fitExtent(
    [
      [pad, pad],
      [CANVAS - pad, CANVAS - pad],
    ],
    geojson,
  );
  const d = geoPath(projection)(geojson);
  if (!d) {
    throw new Error(`Projection produced an empty path for ${code}`);
  }
  return d;
}

function outlineSvg(pathD) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${CANVAS}" height="${CANVAS}" viewBox="0 0 ${CANVAS} ${CANVAS}">
  <path fill="${FILL}" stroke="${STROKE}" stroke-width="${STROKE_WIDTH}" stroke-linejoin="round" fill-rule="evenodd" d="${pathD}"/>
</svg>`;
}

async function downloadZip(dest) {
  const response = await fetch(CENSUS_ZIP_URL);
  if (!response.ok) {
    throw new Error(`Census download failed: ${response.status} ${response.statusText}`);
  }
  await pipeline(Readable.fromWeb(response.body), createWriteStream(dest));
}

function unzipStore(zipBuf) {
  // Census zip is STORED or DEFLATE per-entry. Use Node's unzip via a tiny parser.
  const files = {};
  let offset = 0;
  while (offset + 30 <= zipBuf.length) {
    const sig = zipBuf.readUInt32LE(offset);
    if (sig !== 0x04034b50) {
      break;
    }
    const method = zipBuf.readUInt16LE(offset + 8);
    const compSize = zipBuf.readUInt32LE(offset + 18);
    const nameLen = zipBuf.readUInt16LE(offset + 26);
    const extraLen = zipBuf.readUInt16LE(offset + 28);
    const name = zipBuf.subarray(offset + 30, offset + 30 + nameLen).toString('utf8');
    const dataStart = offset + 30 + nameLen + extraLen;
    const data = zipBuf.subarray(dataStart, dataStart + compSize);
    if (method === 0) {
      files[name] = data;
    } else if (method === 8) {
      files[name] = inflateRawSync(data);
    } else {
      throw new Error(`Unsupported zip method ${method} for ${name}`);
    }
    offset = dataStart + compSize;
  }
  return files;
}

async function renderContactSheet(codes) {
  const tile = 160;
  const cols = 10;
  const rows = Math.ceil(codes.length / cols);
  const labelH = 28;
  const sheet = sharp({
    create: {
      width: cols * tile,
      height: rows * (tile + labelH),
      channels: 4,
      background: { r: 235, g: 242, b: 247, alpha: 1 },
    },
  });
  const composites = [];
  for (let i = 0; i < codes.length; i += 1) {
    const code = codes[i];
    const col = i % cols;
    const row = Math.floor(i / cols);
    const png = sharp(join(OUT_DIR, `${code}.png`)).resize(tile, tile, { fit: 'contain' });
    const label = Buffer.from(`<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${tile}" height="${labelH}">
  <text x="50%" y="20" text-anchor="middle" font-size="16" font-family="sans-serif" fill="#2D3436">${code}</text>
</svg>`);
    composites.push({
      input: await png.png().toBuffer(),
      left: col * tile,
      top: row * (tile + labelH),
    });
    composites.push({
      input: await sharp(label).png().toBuffer(),
      left: col * tile,
      top: row * (tile + labelH) + tile,
    });
  }
  return sheet.composite(composites).png();
}

async function main() {
  const sheetFlag = process.argv.indexOf('--sheet');
  const sheetPath =
    sheetFlag >= 0
      ? process.argv[sheetFlag + 1] ?? join(OUT_DIR, 'contact-sheet.png')
      : null;
  const onlyFlag = process.argv.indexOf('--only');
  const onlyCodes =
    onlyFlag >= 0
      ? new Set(
          (process.argv[onlyFlag + 1] ?? '')
            .split(',')
            .map((code) => code.trim().toUpperCase())
            .filter(Boolean),
        )
      : null;

  await mkdir(CACHE_DIR, { recursive: true });
  await mkdir(OUT_DIR, { recursive: true });
  const zipPath = join(CACHE_DIR, `${SHAPE_BASENAME}.zip`);
  try {
    await readFile(zipPath);
  } catch {
    process.stderr.write(`Downloading ${CENSUS_ZIP_URL}\n`);
    await downloadZip(zipPath);
  }

  const zipBuf = await readFile(zipPath);
  const files = unzipStore(zipBuf);
  const shp = files[`${SHAPE_BASENAME}.shp`];
  const dbf = files[`${SHAPE_BASENAME}.dbf`];
  if (!shp || !dbf) {
    throw new Error('Census zip missing .shp/.dbf');
  }

  const records = parseDbf(dbf);
  const geometries = parseShpPolygons(shp);
  if (records.length !== geometries.length) {
    throw new Error(`Record/geometry mismatch: ${records.length} vs ${geometries.length}`);
  }

  const written = [];
  for (let i = 0; i < records.length; i += 1) {
    const code = records[i].STUSPS;
    if (!US_STATE_CODES.has(code)) {
      continue;
    }
    if (onlyCodes && !onlyCodes.has(code)) {
      continue;
    }
    const prepared = applyStateOptions(geometries[i], STATE_DRAW_OPTIONS[code]);
    if (prepared.length === 0) {
      throw new Error(`No rings left to draw for ${code}`);
    }
    const pathD = ringsToPath(code, geometries[i], STATE_DRAW_OPTIONS[code]);
    const svg = outlineSvg(pathD);
    const dest = join(OUT_DIR, `${code}.png`);
    await sharp(Buffer.from(svg)).png().toFile(dest);
    written.push(code);
  }

  written.sort();
  const expected = onlyCodes ? onlyCodes.size : 50;
  if (written.length !== expected) {
    throw new Error(`Expected ${expected} state outlines, wrote ${written.length}: ${written.join(',')}`);
  }

  process.stdout.write(`Wrote ${written.length} outlines to ${OUT_DIR}\n`);

  if (sheetPath) {
    const image = await renderContactSheet(written);
    await mkdir(dirname(sheetPath), { recursive: true });
    await writeFile(sheetPath, await image.toBuffer());
    process.stdout.write(`Wrote contact sheet ${sheetPath}\n`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

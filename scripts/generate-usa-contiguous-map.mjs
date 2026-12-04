#!/usr/bin/env node
/**
 * Rasterize a shared-projection contiguous-US board (dissolved country
 * silhouette, outer stroke only — no internal state lines) plus one piece PNG
 * per state, using the same Census shapefile and Albers settings as
 * generate-state-outlines.mjs. Alaska and Hawaii are omitted.
 *
 * Usage:
 *   node scripts/generate-usa-contiguous-map.mjs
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
const CACHE_DIR = join(ROOT, '.cache/census');
const OUT_DIR = join(ROOT, 'assets/maps/usa-contiguous');
const PIECES_DIR = join(OUT_DIR, 'pieces');
const DATA_PATH = join(ROOT, 'src/data/usaContiguousMap.ts');
const IMAGES_PATH = join(ROOT, 'src/data/usaContiguousImages.ts');
const CENSUS_ZIP_URL =
  'https://www2.census.gov/geo/tiger/GENZ2024/shp/cb_2024_us_state_20m.zip';
const SHAPE_BASENAME = 'cb_2024_us_state_20m';

const WIDTH = 2000;
const HEIGHT = 1240;
const PAD = 36;
const BOARD_FILL = { r: 255, g: 248, b: 238, a: 255 };
const BOARD_STROKE = { r: 74, g: 79, b: 88, a: 255 };
const BOARD_STROKE_PX = 4;
const SEAM_CLOSE_STROKE = 4;
const PIECE_FILL = '#3BCA6E';
const PIECE_STROKE = '#2BA85A';
const PIECE_STROKE_WIDTH = 3;
const PIECE_PAD = 8;
const SKIP = new Set(['AK', 'HI']);

const US_STATE_CODES = new Set([
  'AL', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA', 'ID', 'IL', 'IN', 'IA',
  'KS', 'KY', 'LA', 'ME', 'MD', 'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV',
  'NH', 'NJ', 'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC', 'SD',
  'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY',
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

async function downloadZip(dest) {
  const response = await fetch(CENSUS_ZIP_URL);
  if (!response.ok) {
    throw new Error(`Census download failed: ${response.status} ${response.statusText}`);
  }
  await pipeline(Readable.fromWeb(response.body), createWriteStream(dest));
}

function unzipStore(zipBuf) {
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

function escapeAttr(value) {
  return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
}

function morphClose(mask, width, height) {
  const dilated = dilateMask(mask, width, height);
  return erodeMask(dilated, width, height);
}

function dilateMask(mask, width, height) {
  const next = new Uint8Array(mask.length);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      let on = 0;
      for (let dy = -1; dy <= 1 && !on; dy += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx >= 0 && ny >= 0 && nx < width && ny < height && mask[ny * width + nx]) {
            on = 1;
            break;
          }
        }
      }
      next[y * width + x] = on;
    }
  }
  return next;
}

function erodeMask(mask, width, height) {
  const next = new Uint8Array(mask.length);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      let on = 1;
      for (let dy = -1; dy <= 1 && on; dy += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= width || ny >= height || !mask[ny * width + nx]) {
            on = 0;
            break;
          }
        }
      }
      next[y * width + x] = on;
    }
  }
  return next;
}

function writeRgba(out, index, color) {
  const offset = index * 4;
  out[offset] = color.r;
  out[offset + 1] = color.g;
  out[offset + 2] = color.b;
  out[offset + 3] = color.a;
}

async function rasterizeDissolvedBoard(pathDs) {
  const fillHex = '#FFF8EE';
  const paths = pathDs
    .map(
      (d) =>
        `<path fill="${fillHex}" stroke="${fillHex}" stroke-width="${SEAM_CLOSE_STROKE}" stroke-linejoin="round" fill-rule="evenodd" d="${escapeAttr(d)}"/>`,
    )
    .join('\n  ');
  const fillSvg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">
  ${paths}
</svg>`;
  const { data, info } = await sharp(Buffer.from(fillSvg))
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width, height } = info;
  const filled = new Uint8Array(width * height);
  for (let i = 0; i < filled.length; i += 1) {
    filled[i] = data[i * 4 + 3] > 127 ? 1 : 0;
  }
  const closed = morphClose(filled, width, height);
  const radius = BOARD_STROKE_PX;
  const radiusSq = radius * radius;
  const out = Buffer.alloc(width * height * 4);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const i = y * width + x;
      if (closed[i]) {
        writeRgba(out, i, BOARD_FILL);
        continue;
      }
      let near = false;
      for (let dy = -radius; dy <= radius && !near; dy += 1) {
        for (let dx = -radius; dx <= radius; dx += 1) {
          if (dx * dx + dy * dy > radiusSq) {
            continue;
          }
          const nx = x + dx;
          const ny = y + dy;
          if (nx >= 0 && ny >= 0 && nx < width && ny < height && closed[ny * width + nx]) {
            near = true;
          }
        }
      }
      if (near) {
        writeRgba(out, i, BOARD_STROKE);
      }
    }
  }
  await sharp(out, { raw: { width, height, channels: 4 } })
    .png()
    .toFile(join(OUT_DIR, 'board.png'));
}

async function main() {
  await mkdir(CACHE_DIR, { recursive: true });
  await mkdir(PIECES_DIR, { recursive: true });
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
  const states = [];
  for (let i = 0; i < records.length; i += 1) {
    const code = records[i].STUSPS;
    const name = records[i].NAME;
    if (!US_STATE_CODES.has(code) || SKIP.has(code)) {
      continue;
    }
    states.push({
      code,
      name,
      geojson: ringsToGeojson(geometries[i]),
    });
  }
  states.sort((a, b) => a.code.localeCompare(b.code));
  if (states.length !== 48) {
    throw new Error(`Expected 48 contiguous states, got ${states.length}`);
  }

  const collection = {
    type: 'FeatureCollection',
    features: states.map((state) => ({
      type: 'Feature',
      properties: { code: state.code },
      geometry: state.geojson,
    })),
  };

  const projection = geoAlbers().rotate([96, 0]).center([0, 37.5]).parallels([29.5, 45.5]);
  projection.fitExtent(
    [
      [PAD, PAD],
      [WIDTH - PAD, HEIGHT - PAD],
    ],
    collection,
  );
  const path = geoPath(projection);

  const boardPathDs = [];
  const slots = [];
  for (const state of states) {
    const d = path(state.geojson);
    if (!d) {
      throw new Error(`Empty path for ${state.code}`);
    }
    const [[x0, y0], [x1, y1]] = path.bounds(state.geojson);
    const [cx, cy] = path.centroid(state.geojson);
    const area = Math.abs(path.area(state.geojson));
    const x = Math.max(0, Math.floor(x0 - PIECE_PAD));
    const y = Math.max(0, Math.floor(y0 - PIECE_PAD));
    const xMax = Math.min(WIDTH, Math.ceil(x1 + PIECE_PAD));
    const yMax = Math.min(HEIGHT, Math.ceil(y1 + PIECE_PAD));
    const width = Math.max(1, xMax - x);
    const height = Math.max(1, yMax - y);
    boardPathDs.push(d);
    const pieceSvg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <g transform="translate(${-x} ${-y})">
    <path fill="${PIECE_FILL}" stroke="${PIECE_STROKE}" stroke-width="${PIECE_STROKE_WIDTH}" stroke-linejoin="round" fill-rule="evenodd" d="${escapeAttr(d)}"/>
  </g>
</svg>`;
    await sharp(Buffer.from(pieceSvg)).png().toFile(join(PIECES_DIR, `${state.code}.png`));
    slots.push({
      code: state.code,
      name: state.name,
      x,
      y,
      width,
      height,
      cx: Number(cx.toFixed(2)),
      cy: Number(cy.toFixed(2)),
      area: Number(area.toFixed(2)),
    });
  }

  await rasterizeDissolvedBoard(boardPathDs);

  const dataSource = `/** Generated by scripts/generate-usa-contiguous-map.mjs — do not edit by hand. */

export type UsaMapSlot = {
  code: string;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  cx: number;
  cy: number;
  area: number;
};

export const USA_MAP_WIDTH = ${WIDTH};
export const USA_MAP_HEIGHT = ${HEIGHT};

export const USA_CONTIGUOUS_SLOTS: UsaMapSlot[] = ${JSON.stringify(slots, null, 2)};
`;
  await writeFile(DATA_PATH, dataSource);

  const requires = slots
    .map(
      (slot) =>
        `  ${slot.code}: require('../../assets/maps/usa-contiguous/pieces/${slot.code}.png'),`,
    )
    .join('\n');
  const imagesSource = `/** Generated by scripts/generate-usa-contiguous-map.mjs — do not edit by hand. */
import type { ImageSourcePropType } from 'react-native';

export const usaContiguousBoard = require('../../assets/maps/usa-contiguous/board.png');

export const usaPieceImageByCode: Record<string, ImageSourcePropType> = {
${requires}
};
`;
  await writeFile(IMAGES_PATH, imagesSource);

  process.stdout.write(`Wrote board, ${slots.length} pieces, ${DATA_PATH}\n`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

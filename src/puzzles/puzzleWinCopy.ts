export const PUZZLE_WIN_CARD_DELAY_MS = 420;

export function muralWinHeadline(): string {
  return 'You fixed the mural!';
}

export function usaWinHeadline(): string {
  return 'You pieced together the USA!';
}

export function puzzleWinTimeLine(timeLabel: string): string {
  return `Finished in ${timeLabel}`;
}

export function muralWinAnnouncement(placeName: string, timeLabel: string): string {
  return `${muralWinHeadline()} ${placeName}. ${puzzleWinTimeLine(timeLabel)}.`;
}

export function usaWinAnnouncement(timeLabel: string): string {
  return `${usaWinHeadline()} ${puzzleWinTimeLine(timeLabel)}.`;
}

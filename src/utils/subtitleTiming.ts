export interface WordTiming {
  word: string;
  startSec: number;
  endSec: number;
}

export interface SubtitleChunk {
  words: WordTiming[];
  startSec: number;
  endSec: number;
}

/**
 * Evenly time spoken words across a clip duration (reserving a tiny 0.2s head/tail margin)
 * so bold subtitles stay synced with the dialogue script inside the browser editor.
 */
export function buildWordTimings(
  dialogue: string,
  clipStartSec: number,
  clipDurationSec: number
): WordTiming[] {
  const words = dialogue
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .filter(Boolean);
  if (words.length === 0 || clipDurationSec <= 0) return [];

  const padStart = Math.min(0.15, clipDurationSec * 0.05);
  const padEnd = Math.min(0.2, clipDurationSec * 0.05);
  const usable = Math.max(0.2, clipDurationSec - padStart - padEnd);
  const weights = words.map((w) => Math.max(2, w.replace(/[^a-zA-Z0-9]/g, '').length));
  const totalWeight = weights.reduce((acc, n) => acc + n, 0) || words.length;

  const timings: WordTiming[] = [];
  let cursor = clipStartSec + padStart;

  for (let i = 0; i < words.length; i++) {
    const share = (weights[i] / totalWeight) * usable;
    const end = i === words.length - 1 ? clipStartSec + padStart + usable : cursor + share;
    timings.push({ word: words[i], startSec: cursor, endSec: end });
    cursor = end;
  }

  return timings;
}

/** Group word timings into crisp short chunks (3–4 words for Reels/Shorts, 1 for centre mode) */
export function chunkWordTimings(
  timings: WordTiming[],
  wordsPerChunk = 4
): SubtitleChunk[] {
  if (timings.length === 0) return [];
  const size = Math.max(1, wordsPerChunk);
  const chunks: SubtitleChunk[] = [];
  for (let i = 0; i < timings.length; i += size) {
    const slice = timings.slice(i, i + size);
    chunks.push({
      words: slice,
      startSec: slice[0].startSec,
      endSec: slice[slice.length - 1].endSec,
    });
  }
  return chunks;
}

/** Pick active subtitle chunk and active word index at time tSec */
export function getActiveSubtitleAtTime(
  chunks: SubtitleChunk[],
  tSec: number
): { chunk: SubtitleChunk; activeWordIndex: number } | null {
  for (const chunk of chunks) {
    if (tSec >= chunk.startSec && tSec <= chunk.endSec + 0.08) {
      let idx = chunk.words.findIndex((w) => tSec >= w.startSec && tSec <= w.endSec);
      if (idx === -1) {
        idx = tSec < chunk.words[0].startSec ? 0 : chunk.words.length - 1;
      }
      return { chunk, activeWordIndex: idx };
    }
  }
  return null;
}

import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildWordTimings,
  chunkWordTimings,
  getActiveSubtitleAtTime,
} from './subtitleTiming';

test('buildWordTimings spans clip duration cleanly without overlaps', () => {
  const timings = buildWordTimings('Our bank shut last Friday', 0, 10);
  assert.equal(timings.length, 5);
  assert.ok(timings[0].startSec >= 0);
  assert.ok(timings[4].endSec <= 10);
  for (let i = 1; i < timings.length; i++) {
    assert.ok(Math.abs(timings[i].startSec - timings[i - 1].endSec) < 0.0001);
  }
});

test('chunkWordTimings groups words into Reels-sized chunks and centre 1-word mode', () => {
  const timings = buildWordTimings('One two three four five six', 0, 6);
  const fourChunks = chunkWordTimings(timings, 4);
  assert.equal(fourChunks.length, 2);
  assert.equal(fourChunks[0].words.length, 4);
  assert.equal(fourChunks[1].words.length, 2);

  const singleChunks = chunkWordTimings(timings, 1);
  assert.equal(singleChunks.length, 6);
});

test('getActiveSubtitleAtTime locates correct active word and chunk', () => {
  const timings = buildWordTimings('Alpha Beta Gamma Delta', 2, 4);
  const chunks = chunkWordTimings(timings, 4);
  const hit = getActiveSubtitleAtTime(chunks, timings[2].startSec + 0.05);
  assert.ok(hit);
  assert.equal(hit.activeWordIndex, 2);
  assert.equal(hit.chunk.words[2].word, 'Gamma');
  assert.equal(getActiveSubtitleAtTime(chunks, 0.2), null);
});

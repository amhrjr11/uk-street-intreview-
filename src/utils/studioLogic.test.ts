import assert from 'node:assert/strict';
import test from 'node:test';
import { BUILT_IN_EXAMPLE_PACKS } from '../data/examples';
import { TOPIC_POOL } from '../data/topics';
import {
  EYES_LOCK,
  checkRepeatWarning,
  countSpokenWords,
  evaluateDialogueBudget,
  formatPackAsJson,
  formatPackAsTxt,
  generateCaptionOutput,
  generateExactReferencePack,
  generateFullPack,
  rotateTopicIdeas,
  sanitizeFlowSafeWording,
} from './studioLogic';

test('countSpokenWords handles punctuation and contractions accurately', () => {
  assert.equal(countSpokenWords("Our bank's gone! Don't touch it."), 6);
  assert.equal(countSpokenWords('   '), 0);
  assert.equal(countSpokenWords('Yes or no? Tell me in the comments!'), 8);
});

test('evaluateDialogueBudget enforces 35-word limit per 15s clip', () => {
  const shortLine = 'one '.repeat(35).trim();
  const okRes = evaluateDialogueBudget(shortLine, 15);
  assert.equal(okRes.status, 'OK');
  assert.equal(okRes.words, 35);
  assert.equal(okRes.maxWords, 35);

  const longLine = 'word '.repeat(36).trim();
  const longRes = evaluateDialogueBudget(longLine, 15);
  assert.equal(longRes.status, 'TOO LONG');
  assert.equal(longRes.words, 36);
});

test('generateFullPack includes word-for-word EYES_LOCK in image and clip prompts', () => {
  const pack = generateFullPack({
    topic: 'Local bus service cut in half for older residents',
    category: 'Elderly Respect',
    age: '78',
    gender: 'woman',
    job: 'retired nurse',
    city: 'York',
    emotion: 'frustrated',
    durationMode: '30s-split',
    audience: 'uk-60',
  });

  assert.ok(pack.sections.characterPrompt.includes(EYES_LOCK));
  assert.ok(pack.sections.thumbnailPrompt.includes(EYES_LOCK));
  assert.ok(pack.sections.clip1Prompt.includes(EYES_LOCK));
  assert.ok(pack.sections.clip2Prompt.includes(EYES_LOCK));
  assert.ok(pack.sections.clip2Prompt.includes('Yes or no? Tell me in the comments!'));
  assert.ok(pack.sections.editInstructions.includes('-14 LUFS'));
  assert.ok(pack.sections.uploadCaption.includes('🇬🇧'));
  assert.ok(pack.sections.pinnedComment.startsWith('Be honest,'));
});

test('country switch updates France and Italy endings, flags, and currency', () => {
  const frPack = generateFullPack({
    topic: 'Factures d’énergie en hausse',
    category: 'Energy Bills',
    age: '74',
    gender: 'man',
    job: 'boulanger retraité',
    city: 'Lyon',
    emotion: 'angry',
    durationMode: '30s-split',
    audience: 'france',
  });
  assert.equal(frPack.countryFlag, 'fr');
  assert.ok(frPack.sections.clip2Prompt.includes('Oui ou non? Dites-le-moi dans les commentaires!'));
  assert.ok(frPack.sections.clip1Prompt.includes('€'));
  assert.ok(frPack.sections.uploadCaption.includes('🇫🇷'));

  const itPack = generateFullPack({
    topic: 'Bollette troppo alte',
    category: 'Energy Bills',
    age: '76',
    gender: 'woman',
    job: 'maestra in pensione',
    city: 'Bologna',
    emotion: 'angry',
    durationMode: '30s-split',
    audience: 'italy',
  });
  assert.equal(itPack.countryFlag, 'it');
  assert.ok(itPack.sections.clip2Prompt.includes('Si o no? Ditemelo nei commenti!'));
  assert.ok(itPack.sections.uploadCaption.includes('🇮🇹'));
});

test('sanitizeFlowSafeWording replaces brands, politicians, and handles', () => {
  const { cleaned, changes } = sanitizeFlowSafeWording(
    'I bought coffee at Costa then walked past Tesco watching BBC @mychannel'
  );
  assert.ok(!/Costa|Tesco|BBC|@mychannel/i.test(cleaned));
  assert.ok(cleaned.includes('the coffee shop'));
  assert.ok(cleaned.includes('the supermarket'));
  assert.ok(changes.length >= 3);
});

test('generateExactReferencePack outputs single clip with safe summary', () => {
  const pack = generateExactReferencePack({
    duration: '17s',
    characterDescription: '72-year-old man in brown coat',
    location: 'outside Tesco in Derby',
    exactDialogue: 'Prices at Costa and Tesco doubled this year.',
    subtitleStyle: 'center-one-word',
    ending: 'Do you agree? Yes or no? Tell me in the comments!',
    audience: 'uk-60',
  });
  assert.equal(pack.totalDurationSeconds, 17);
  assert.equal(pack.sections.clip1Seconds, 17);
  assert.equal(pack.sections.clip2Seconds, 0);
  assert.ok(pack.safeChangesSummary?.includes('the coffee shop'));
  assert.ok(pack.sections.editInstructions.includes('one bold white word'));
});

test('checkRepeatWarning detects repeated topic, job, city, or character', () => {
  const warnings = checkRepeatWarning(
    {
      topic: 'Bank closing',
      job: 'retired nurse',
      city: 'York',
      age: '78',
      gender: 'woman',
    },
    {
      topic: 'bank closing',
      job: 'retired nurse',
      city: 'Leeds',
      character: '78yo woman retired nurse',
      updatedAt: '2026-12-23T00:00:00.000Z',
    }
  );
  assert.equal(warnings.length, 3);
});

test('rotateTopicIdeas returns 10 unique topics avoiding excluded ids', () => {
  const first10 = rotateTopicIdeas(TOPIC_POOL, [], undefined, 10);
  assert.equal(first10.length, 10);
  const next10 = rotateTopicIdeas(
    TOPIC_POOL,
    first10.map((t) => t.id),
    first10[0].topic,
    10
  );
  assert.equal(next10.length, 10);
  const overlap = next10.filter((t) => first10.some((f) => f.id === t.id));
  assert.equal(overlap.length, 0);
});

test('all 6 built-in example packs are present and export cleanly to txt/json', () => {
  assert.equal(BUILT_IN_EXAMPLE_PACKS.length, 6);
  for (const ex of BUILT_IN_EXAMPLE_PACKS) {
    assert.ok(ex.sections.characterPrompt.includes(EYES_LOCK));
    const txt = formatPackAsTxt(ex);
    assert.ok(txt.includes('1) CHARACTER 1ST-FRAME IMAGE PROMPT'));
    assert.ok(txt.includes('6) UPLOAD CAPTION + PINNED COMMENT'));
    const parsed = JSON.parse(formatPackAsJson(ex));
    assert.equal(parsed.id, ex.id);
  }
});

test('generateCaptionOutput formats flag emoji, quotes, 6 hashtags, and pinned comment', () => {
  const res = generateCaptionOutput({
    hookQuote: 'Our bank closed on Friday!',
    secondQuote: 'I want a real person.',
    yesNoQuestion: 'Should banks stay open',
    audience: 'uk-60',
  });
  assert.ok(res.uploadCaption.startsWith('🇬🇧'));
  assert.equal(res.hashtags.length, 6);
  assert.equal(res.pinnedComment, 'Be honest, Should banks stay open - YES or NO?');
});

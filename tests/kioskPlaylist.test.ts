import test from 'node:test';
import assert from 'node:assert/strict';
import type { ResolvedKioskSlide } from '../src/types/kioskMedia.ts';
import {
  buildKioskPlaylist,
  buildTopicUnits,
  interleaveWelcomeSlides,
  shuffleTopicUnits,
} from '../src/utils/kioskPlaylist.ts';

function makeSlide(
  id: string,
  overrides: Partial<ResolvedKioskSlide> = {}
): ResolvedKioskSlide {
  return {
    id,
    title: id,
    subtitle: '',
    categoryLabel: '藥學衛教',
    topicGroup: 'pharmacy',
    kind: 'image',
    isBuiltin: true,
    sourceType: 'builtin',
    mediaSrc: `/assets/${id}.webp`,
    fit: 'contain',
    durationSec: 60,
    enabled: true,
    fileSize: 0,
    ...overrides,
  };
}

function makeQuizSlide(id: string): ResolvedKioskSlide {
  return makeSlide(id, {
    kind: 'builtin-card',
    mediaSrc: undefined,
    durationSec: 15,
    quizHook: {
      promptLabel: '點一下選項立刻揭曉',
      question: `問題 ${id}`,
      options: [
        { id: 'a', label: 'A', isCorrect: true },
        { id: 'b', label: 'B', isCorrect: false },
      ],
      correctHeadline: '答對了',
      wrongHeadline: '再想想',
      explanation: '解析內容',
    },
  });
}

test('buildTopicUnits：將快問快答與緊接其後的內建海報綁成原子組', () => {
  const slides = [
    makeQuizSlide('quiz-1'),
    makeSlide('poster-1'),
    makeSlide('standalone-1'),
    makeQuizSlide('quiz-2'),
    makeSlide('poster-2'),
  ];

  const units = buildTopicUnits(slides);
  assert.deepEqual(
    units.map((u) => u.map((s) => s.id)),
    [['quiz-1', 'poster-1'], ['standalone-1'], ['quiz-2', 'poster-2']]
  );
});

test('shuffleTopicUnits：維持原子組完整性且避免與上一輪尾端撞題', () => {
  const units = [
    [makeQuizSlide('quiz-1'), makeSlide('poster-1')],
    [makeQuizSlide('quiz-2'), makeSlide('poster-2')],
    [makeSlide('standalone-1')],
  ];

  // Deterministic RNG that would otherwise leave quiz-1 first
  const shuffled = shuffleTopicUnits(units, 'quiz-1', () => 0.99);
  assert.notEqual(shuffled[0][0].id, 'quiz-1');

  for (const unit of shuffled) {
    if (unit[0].id === 'quiz-1') assert.equal(unit[1]?.id, 'poster-1');
    if (unit[0].id === 'quiz-2') assert.equal(unit[1]?.id, 'poster-2');
  }
});

test('interleaveWelcomeSlides：開場播迎賓卡並每 2 組主題交替穿插，換輪時輪換開場迎賓卡', () => {
  const welcomeA = makeSlide('welcome-a', { topicGroup: 'welcome' });
  const welcomeB = makeSlide('welcome-b', { topicGroup: 'welcome' });
  const mainUnits = [
    [makeQuizSlide('q1'), makeSlide('p1')],
    [makeSlide('p2')],
    [makeSlide('p3')],
    [makeSlide('p4')],
    [makeSlide('p5')],
  ];

  const cycle0 = interleaveWelcomeSlides(mainUnits, [welcomeA, welcomeB], 0);
  assert.deepEqual(
    cycle0.map((s) => s.id),
    [
      'welcome-a',
      'q1',
      'p1',
      'p2',
      'welcome-b',
      'p3',
      'p4',
      'welcome-a',
      'p5',
    ]
  );

  const cycle1 = interleaveWelcomeSlides(mainUnits, [welcomeA, welcomeB], 1);
  assert.equal(cycle1[0].id, 'welcome-b');
  assert.equal(cycle1[4].id, 'welcome-a');
});

test('buildKioskPlaylist：過濾停用項目並納入當輪單一急救專題', () => {
  const builtinSlides = [
    makeSlide('welcome-1', { topicGroup: 'welcome', enabled: true }),
    makeSlide('welcome-hidden', { topicGroup: 'welcome', enabled: false }),
    makeQuizSlide('quiz-1'),
    makeSlide('poster-1'),
    makeSlide('pharmacy-hidden', { enabled: false }),
    makeSlide('first-aid-1', { topicGroup: 'first-aid', enabled: true }),
    makeSlide('first-aid-2', { topicGroup: 'first-aid', enabled: true }),
  ];

  const { slides } = buildKioskPlaylist({
    customSlides: [makeSlide('custom-1', { isBuiltin: false, sourceType: 'url' })],
    builtinSlides,
    activeFirstAidSlide: builtinSlides[5],
    shuffleSlides: false,
    welcomeOffset: 0,
  });

  const ids = slides.map((s) => s.id);
  assert.ok(ids.includes('custom-1'));
  assert.ok(ids.includes('first-aid-1'));
  assert.ok(!ids.includes('first-aid-2'));
  assert.ok(!ids.includes('welcome-hidden'));
  assert.ok(!ids.includes('pharmacy-hidden'));
  assert.equal(ids[0], 'welcome-1');
});

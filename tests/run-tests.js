/* Tanglish Caption Studio tests — run: node tests/run-tests.js */
'use strict';
const assert = require('assert');
const Tanglish = require('../js/transliterate.js');
const Captions = require('../js/captions.js');

let passed = 0;
function check(name, fn) {
  fn();
  passed += 1;
  console.log('  ok - ' + name);
}

console.log('Transliteration');
check('dictionary words convert exactly', () => {
  assert.strictEqual(Tanglish.transliterate('Vanakkam nanba'), 'வணக்கம் நண்பா');
  assert.strictEqual(Tanglish.transliterate('romba nalla'), 'ரொம்ப நல்ல');
  assert.strictEqual(Tanglish.transliterate('marakaama subscribe pannunga'), 'மறக்காம சப்ஸ்கிரைப் பண்ணுங்க');
});
check('sample script lines convert sensibly', () => {
  assert.strictEqual(
    Tanglish.transliterate('Innaikku oru pudhu video kondu vandhu irukken'),
    'இன்னைக்கு ஒரு புது வீடியோ கொண்டு வந்து இருக்கேன்'
  );
  assert.strictEqual(
    Tanglish.transliterate('Indha video romba useful-a irukkum'),
    'இந்த வீடியோ ரொம்ப யூஸ்ஃபுல்-அ இருக்கும்'
  );
});
check('phonetic rules handle unknown words', () => {
  assert.strictEqual(Tanglish.transliterateWord('kalam'), 'கலம்');
  assert.strictEqual(Tanglish.transliterateWord('paatu'), 'பாடு'); // ட/த ambiguity: best-effort
  assert.strictEqual(Tanglish.transliterateWord('vandhu'), 'வந்து');
  assert.strictEqual(Tanglish.transliterateWord('inga'), 'இங்க');
});
check('punctuation, numbers and Tamil pass through', () => {
  assert.strictEqual(Tanglish.transliterate('Ready-a? 2026!'), 'ரெடி-அ? 2026!');
  assert.strictEqual(Tanglish.transliterate('வணக்கம்'), 'வணக்கம்');
  assert.strictEqual(Tanglish.transliterate(''), '');
});

console.log('Splitting');
check('lines mode', () => {
  assert.deepStrictEqual(
    Captions.splitScript('one\n\n two \nthree', 'lines'),
    ['one', 'two', 'three']
  );
});
check('sentences mode', () => {
  assert.deepStrictEqual(
    Captions.splitScript('Vanakkam nanba. Eppadi irukkeenga? Nalla irukken!', 'sentences'),
    ['Vanakkam nanba.', 'Eppadi irukkeenga?', 'Nalla irukken!']
  );
});
check('words mode chunks', () => {
  assert.deepStrictEqual(
    Captions.splitScript('a b c d e f g', 'words', 3),
    ['a b c', 'd e f', 'g']
  );
});

console.log('Timing');
check('parse start times', () => {
  assert.strictEqual(Captions.parseTimeToSeconds('90'), 90);
  assert.strictEqual(Captions.parseTimeToSeconds('1:30'), 90);
  assert.strictEqual(Captions.parseTimeToSeconds('1:02:03'), 3723);
  assert.strictEqual(Captions.parseTimeToSeconds(''), 0);
  assert.ok(isNaN(Captions.parseTimeToSeconds('abc')));
});
check('fixed timing with start offset and gap', () => {
  const out = Captions.assignTimings(
    [{ tanglish: 'one', tamil: 'ஒண்ணு' }, { tanglish: 'two', tamil: 'ரெண்டு' }],
    { startAt: 1.5, mode: 'fixed', secondsPerCaption: 2, gap: 0.5 }
  );
  assert.strictEqual(out[0].start, 1.5);
  assert.strictEqual(out[0].end, 3.5);
  assert.strictEqual(out[1].start, 4.0);
  assert.strictEqual(out[1].end, 6.0);
});
check('words-per-second timing respects min/max', () => {
  const out = Captions.assignTimings(
    [{ tanglish: 'hi', tamil: 'ஹாய்' },
     { tanglish: 'one two three four five six', tamil: 'x' },
     { tanglish: Array(40).fill('word').join(' '), tamil: 'y' }],
    { startAt: 0, mode: 'wps', wordsPerSecond: 2, gap: 0 }
  );
  assert.strictEqual(out[0].duration, 1.2); // min clamp
  assert.strictEqual(out[1].duration, 3);   // 6 words / 2 wps
  assert.strictEqual(out[2].duration, 7);   // max clamp
});

console.log('Export formats');
const caps = Captions.assignTimings(
  [{ tanglish: 'Vanakkam nanba', tamil: 'வணக்கம் நண்பா' },
   { tanglish: 'Nandri', tamil: 'நன்றி' }],
  { startAt: 0, mode: 'fixed', secondsPerCaption: 2.5, gap: 0 }
);
check('SRT (Tamil) is well-formed', () => {
  assert.strictEqual(
    Captions.toSRT(caps, 'tamil'),
    '1\n00:00:00,000 --> 00:00:02,500\nவணக்கம் நண்பா\n\n' +
    '2\n00:00:02,500 --> 00:00:05,000\nநன்றி\n'
  );
});
check('SRT (Tanglish) uses Tanglish text', () => {
  assert.ok(Captions.toSRT(caps, 'tanglish').includes('Vanakkam nanba'));
});
check('VTT has header and dot timestamps', () => {
  const vtt = Captions.toVTT(caps, 'tamil');
  assert.ok(vtt.startsWith('WEBVTT\n\n'));
  assert.ok(vtt.includes('00:00:00.000 --> 00:00:02.500'));
});
check('plain text export', () => {
  assert.strictEqual(Captions.toPlainText(caps, 'tamil'), 'வணக்கம் நண்பா\nநன்றி\n');
});
check('timestamp formatting past one hour', () => {
  assert.strictEqual(Captions.formatTimestamp(3723.456, ','), '01:02:03,456');
  assert.strictEqual(Captions.formatClock(65.25), '1:05.3');
});

console.log('\nAll ' + passed + ' tests passed ✅');

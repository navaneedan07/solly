import test from 'node:test';
import assert from 'node:assert/strict';
import {
  steps,
  phrase,
  newSession,
  detectLanguage,
  parseCommand,
  explainHover,
  reactToClick,
  creativeReaction,
  answerQuestion,
  languages,
  instruction,
  acceptReply,
  observe,
} from '../public/coach.js';

test('detects Tamil, Hindi, Tanglish, Hinglish, and falls back to previous language', () => {
  assert.equal(detectLanguage('தீபாவளி போஸ்டர் வேண்டும்', 'en'), 'ta');
  assert.equal(detectLanguage('दिवाली सेल पोस्टर बनाना है', 'en'), 'hi');
  assert.equal(detectLanguage('heading bada pannanum', 'en'), 'ta');
  assert.equal(detectLanguage('intha colour maathu', 'en'), 'ta');
  assert.equal(detectLanguage('diwali poster banana hai', 'en'), 'hi');
  assert.equal(detectLanguage('dukaan ke liye poster chahiye', 'en'), 'hi');
  assert.equal(detectLanguage('Make a Diwali sale poster', 'en'), 'en');
  assert.equal(detectLanguage('50% off', 'ta'), 'ta');
});

test('handles wrong click, pop-up banner, out-of-order click, and text mismatch', () => {
  const s = newSession();
  assert.equal(acceptReply(s, 'I want a weather report'), 'scope');
  assert.equal(s.phase, 'goal');

  assert.equal(acceptReply(s, 'diwali poster venum'), true);
  assert.equal(s.phase, 'work');
  assert.equal(steps[s.index][0], 'text');

  // Wrong click: Elements instead of Text
  assert.equal(observe(s, 'elements'), 'wrong');
  assert.equal(steps[s.index][0], 'text');

  // Pop-up banner interrupts any step without advancing
  assert.equal(observe(s, 'popup'), 'popup');
  assert.match(phrase('popup', 'en'), /Close this pop-up first/i);
  assert.equal(steps[s.index][0], 'text');

  // Out-of-order click
  assert.equal(observe(s, 'share'), 'tryAgain');
  assert.equal(steps[s.index][0], 'text');
});

test('completes full 12-step poster workflow with read-back confirmation and code-mixed yes/no', () => {
  const s = newSession();
  assert.equal(acceptReply(s, 'Make a Diwali sale poster'), true);

  // 1. text -> 2. heading -> enters ask phase for heading
  assert.equal(observe(s, 'text'), true);
  assert.equal(observe(s, 'heading'), true);
  assert.equal(s.phase, 'ask');

  // Misheard heading -> user says No (romanized Tamil) -> re-asks -> confirms Yes (romanized Hindi)
  assert.equal(acceptReply(s, 'Diwali Sail'), true);
  assert.equal(s.phase, 'confirm');
  assert.match(instruction(s, 'en'), /Diwali Sail/);
  assert.equal(acceptReply(s, 'maybe'), 'confirmHelp');
  assert.equal(acceptReply(s, 'illa'), true);
  assert.equal(s.phase, 'ask');
  assert.equal(acceptReply(s, 'Diwali Mega Sale'), true);
  assert.equal(s.phase, 'confirm');
  assert.equal(acceptReply(s, 'haan'), true);
  assert.equal(s.phase, 'work');
  assert.equal(s.heading, 'Diwali Mega Sale');

  // Mismatch check on headingText
  assert.equal(observe(s, 'headingText', 'Wrong Heading'), 'mismatch');
  assert.equal(observe(s, 'headingText', '  diwali   mega sale '), true);

  // 4. size -> 5. color -> 6. offer -> enters ask phase for offer
  assert.equal(observe(s, 'size', 72), true);
  assert.equal(observe(s, 'color', '#ffbe4e'), true);
  assert.equal(observe(s, 'offer'), true);
  assert.equal(s.phase, 'ask');

  // Confirm offer text with Tamil "சரி"
  assert.equal(acceptReply(s, 'Flat 30% Off'), true);
  assert.equal(acceptReply(s, 'சரி'), true);
  assert.equal(observe(s, 'offerText', 'Flat 30% Off'), true);

  // 8. align -> 9. share -> 10. download -> 11. png -> 12. export -> done
  assert.equal(observe(s, 'align'), true);
  assert.equal(observe(s, 'share'), true);
  assert.equal(observe(s, 'download'), true);
  assert.equal(observe(s, 'png'), true);
  assert.equal(observe(s, 'export'), true);

  assert.equal(s.phase, 'done');
  const summary = instruction(s, 'en');
  assert.match(summary, /Diwali Mega Sale/);
  assert.match(summary, /Flat 30% Off/);
  assert.match(summary, /PNG/);
});

test('coaches CRM lead workflow and catches Reports wrong-tab and Email wrong-field mistakes', () => {
  const s = newSession('crm');
  assert.equal(acceptReply(s, 'Add a new customer lead in CRM'), true);

  // Wrong sidebar tab: Reports instead of Customers
  assert.equal(observe(s, 'reports'), 'wrongReports');
  assert.equal(observe(s, 'customers'), true);
  assert.equal(observe(s, 'newLead'), true);
  assert.equal(s.phase, 'ask');

  // Speak and confirm customer name
  assert.equal(acceptReply(s, 'Priya Sharma'), true);
  assert.equal(acceptReply(s, 'sari'), true);
  assert.equal(observe(s, 'leadName', 'Priya Sharma'), true);
  assert.equal(s.phase, 'ask');

  // Speak and confirm phone number
  assert.equal(acceptReply(s, '9876543210'), true);
  assert.equal(acceptReply(s, 'haan'), true);

  // Mistake: typing phone into Email box
  assert.equal(observe(s, 'emailBox'), 'wrongEmail');
  assert.equal(observe(s, 'leadPhone', '9876543210'), true);

  assert.equal(observe(s, 'followup', 'Tomorrow'), true);
  assert.equal(observe(s, 'saveLead'), true);
  assert.equal(s.phase, 'done');
  assert.match(instruction(s, 'en'), /Priya Sharma/);
});

test('coaches Video Editor workflow and catches Selection tool instead of Blade tool', () => {
  const s = newSession('video');
  assert.equal(acceptReply(s, 'Cut a video clip in DaVinci'), true);
  assert.equal(observe(s, 'media'), true);
  assert.equal(observe(s, 'importClip'), true);

  // Mistake: picking Selection tool instead of Blade tool
  assert.equal(observe(s, 'selectTool'), 'wrongSelect');
  assert.equal(observe(s, 'blade'), true);
  assert.equal(observe(s, 'cutClip'), true);
  assert.equal(observe(s, 'quality', '1080p'), true);
  assert.equal(observe(s, 'exportVideo'), true);
  assert.equal(s.phase, 'done');
  assert.match(instruction(s, 'en'), /1080p MP4/);
});

test('supports universal any-software workflow with arbitrary goals', () => {
  const s = newSession('any');
  assert.equal(acceptReply(s, 'Create a pivot table in Excel'), true);
  assert.equal(s.goalText, 'Create a pivot table in Excel');
  assert.equal(s.phase, 'work');
  assert.equal(observe(s, 'custom', 'user-confirmed'), true);
  assert.equal(s.phase, 'done');
});

test('parses multilingual in-session voice commands', () => {
  assert.deepEqual(parseCommand('repeat'), { type: 'repeat' });
  assert.deepEqual(parseCommand('फिर से'), { type: 'repeat' });
  assert.deepEqual(parseCommand('show me where'), { type: 'hint' });
  assert.deepEqual(parseCommand('எங்கே'), { type: 'hint' });
  assert.deepEqual(parseCommand('switch to tamil'), { type: 'lang', lang: 'ta' });
  assert.deepEqual(parseCommand('हिंदी'), { type: 'lang', lang: 'hi' });
  assert.deepEqual(parseCommand('stop session'), { type: 'stop' });
  assert.equal(parseCommand('Diwali Mega Sale'), null);
});

test('reacts to hovering and clicking any control and answers open-ended software questions like an expert', () => {
  const s = newSession('canva');
  acceptReply(s, 'Make a Diwali sale poster');

  // Hovering target control confirms it
  assert.match(explainHover('text', s, 'en'), /right|that’s the one/i);
  // Hovering non-target explains what it does
  assert.match(explainHover('share', s, 'en'), /download|send/i);
  // Clicking non-target out of order gives a warm expert explanation + guides back
  assert.match(reactToClick('share', s, 'en'), /Share is where you download.*Open Text/i);

  // Open-ended expert Q&A in EN, TA, HI
  const pngQa = answerQuestion('Why PNG instead of JPG?', s, 'en');
  assert.equal(pngQa.matched, true);
  assert.match(pngQa.text, /PNG.*Instagram|WhatsApp/i);

  const undoQa = answerQuestion('How do I undo if I make a mistake?', s, 'hi');
  assert.equal(undoQa.matched, true);
  assert.match(undoQa.text, /Ctrl\+Z/);

  const bladeQa = answerQuestion('What is the difference between Blade and Selection tool?', s, 'en');
  assert.equal(bladeQa.matched, true);
  assert.match(bladeQa.text, /Blade/i);
});

test('supports all Indian languages, Tanglish, Hinglish, and Creative Freeform reactions', () => {
  for (const code of ['en', 'ta', 'tanglish', 'hi', 'hinglish', 'kn', 'ml', 'te', 'mr', 'bn', 'gu', 'pa', 'or', 'ur']) {
    assert.ok(languages[code], `Expected language ${code}`);
  }
  assert.equal(detectLanguage('ಕನ್ನಡ ಪೋಸ್ಟರ್', 'en'), 'kn');
  assert.equal(detectLanguage('മലയാളം പോസ്റ്റർ', 'en'), 'ml');
  assert.equal(detectLanguage('తెలుగు పోస్టర్', 'en'), 'te');
  assert.equal(detectLanguage('বাংলা পোস্টার', 'en'), 'bn');
  assert.equal(detectLanguage('ગુજરાતી પોસ્ટર', 'en'), 'gu');
  assert.equal(detectLanguage('ਪੰਜਾਬੀ ਪੋਸਟਰ', 'en'), 'pa');
  assert.equal(detectLanguage('ଓଡ଼ିଆ ପୋଷ୍ଟର', 'en'), 'or');
  assert.equal(detectLanguage('اردو پوسٹر', 'en'), 'ur');
  assert.deepEqual(parseCommand('switch to kannada'), { type: 'lang', lang: 'kn' });
  assert.deepEqual(parseCommand('tanglish'), { type: 'lang', lang: 'tanglish' });
  assert.match(creativeReaction('headingText', 'Grand Sale', 'en'), /Grand Sale/);
  assert.match(creativeReaction('color', '#ffbe4e', 'tanglish'), /Mass colour/i);
});

test('answers real questions across 12+ software apps via Playbook Knowledge Base with zero keys', () => {
  const s = newSession('any');
  const miro = answerQuestion('How do I add a sticky note in Miro?', s, 'en');
  assert.equal(miro.matched, true);
  assert.match(miro.text, /press N.*Sticky Note/i);

  const figma = answerQuestion('How do I use Auto Layout in Figma?', s, 'en');
  assert.equal(figma.matched, true);
  assert.match(figma.text, /Shift\+A/);

  const excel = answerQuestion('How do I create a pivot table in Excel?', s, 'en');
  assert.equal(excel.matched, true);
  assert.match(excel.text, /Insert.*PivotTable/i);

  const tally = answerQuestion('How do I create a sales voucher in Tally?', s, 'en');
  assert.equal(tally.matched, true);
  assert.match(tally.text, /F8/);

  const ps = answerQuestion('How do I use a layer mask in Photoshop?', s, 'en');
  assert.equal(ps.matched, true);
  assert.match(ps.text, /Layer Mask/i);
});

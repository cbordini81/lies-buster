#!/usr/bin/env node
// The "Any message, from any app" card, executed.
//
// The card is meant to disappear once Lies Buster already has the access it asks
// for, and not a moment before. Both halves are things a comment cannot prove:
//
//   1. the hand-off — a message that arrives from another app really does mark
//      the phone as having used the access, and a blank share or a clipboard
//      offer does not;
//   2. the rule — the shipped predicate, run against every combination of
//      platform and access that actually occurs, including the ones that must
//      keep the card on screen;
//   3. the wiring — that the panel calls that predicate, returns nothing when it
//      answers yes, and does so after every hook (a return above a hook is the
//      crash React gives no second chance for);
//   4. two mutations, so the suite is known to bite: with the Android rule
//      removed the Android case fails, and with the computer rule removed the
//      computer case fails — the regression that took the card off a Mac screen.
//
//     node scripts/audit-one-tap.mjs

import { readFileSync } from 'node:fs';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const HERE = dirname(fileURLToPath(import.meta.url));
const APP = join(HERE, '..');

// A window, in place before anything is imported: the hand-off module wires
// itself to it as it loads, exactly as the shell's page does.
const store = new Map();
globalThis.CustomEvent = class CustomEvent {
  constructor(type) { this.type = type; }
};
globalThis.window = {
  location: { href: 'https://liesbuster.com/analyze' },
  localStorage: {
    getItem: (key) => (store.has(key) ? store.get(key) : null),
    setItem: (key, value) => { store.set(key, String(value)); },
    removeItem: (key) => { store.delete(key); },
  },
  dispatchEvent: () => true,
  addEventListener: () => {},
  removeEventListener: () => {},
};

const HANDOFF_URL = pathToFileURL(join(APP, 'src', 'lib', 'shareHandoff.js')).href;
const RULE_URL = pathToFileURL(join(APP, 'src', 'lib', 'oneTapAccess.js')).href;
const RULE_SRC = readFileSync(join(APP, 'src', 'lib', 'oneTapAccess.js'), 'utf8');
const PANEL = readFileSync(join(APP, 'src', 'components', 'OneTapPanel.jsx'), 'utf8');
const HOME = readFileSync(join(APP, 'src', 'pages', 'Home.jsx'), 'utf8');

let failed = 0;
function check(label, condition, detail = '') {
  if (!condition) failed += 1;
  console.log(`${condition ? 'PASS' : 'FAIL'}  ${label}${detail ? `  — ${detail}` : ''}`);
}

console.log('\n1. The hand-off marks the access as in use\n');

const handoff = await import(HANDOFF_URL);

store.clear();
const shared = window.__lbSharedText('I was home the whole night, I swear.');
const handed = handoff.takeSharedText();
check('a message from another app is staged for the analyser',
  shared === true && handed === 'I was home the whole night, I swear.');
check('and it marks the access as in use',
  store.get('lb-brought-in') === '1',
  `lb-brought-in = ${JSON.stringify(store.get('lb-brought-in'))}`);

const handoffBlank = await import(`${HANDOFF_URL}?blank=1`);
store.clear();
window.__lbSharedText('   ');
check('a blank share does not mark it', !store.has('lb-brought-in'),
  `lb-brought-in = ${JSON.stringify(store.get('lb-brought-in'))}`);

store.clear();
window.__lbClipboard('some text copied from another app');
check('a clipboard offer is not the access', !store.has('lb-brought-in'));

console.log('\n2. The rule, run against every case that occurs\n');

const { oneTapAccessOn } = await import(RULE_URL);

const cases = [
  ['a computer, nothing shared in → card shown', { native: false, android: false, chipOn: false, broughtIn: false }, false],
  ['a computer that has been here a hundred times → card still shown', { native: false, android: false, chipOn: false, broughtIn: false, keyboardAsked: false }, false],
  ['a computer never loses the card to the phone\'s own marks', { native: false, android: false, chipOn: true, broughtIn: true, keyboardAsked: true }, false],
  ['Android, switch off → card shown, because it carries the switch', { native: true, android: true, chipOn: false, broughtIn: false }, false],
  ['Android, switch on → card hidden', { native: true, android: true, chipOn: true, broughtIn: false }, true],
  ['Android, switch on and a message came in → card hidden', { native: true, android: true, chipOn: true, broughtIn: true }, true],
  ['iPhone, first visit, nothing brought in → card shown', { native: true, android: false, chipOn: false, broughtIn: false }, false],
  ['iPhone, a message came in → card hidden', { native: true, android: false, chipOn: false, broughtIn: true }, true],
  ['iPhone, the keyboard button was pressed → card hidden', { native: true, android: false, chipOn: false, broughtIn: false, keyboardAsked: true }, true],
  ['iPhone never hides on the Android switch alone', { native: true, android: false, chipOn: true, broughtIn: false }, false],
];

for (const [label, input, expected] of cases) {
  const answer = oneTapAccessOn(input);
  check(label, answer === expected, `answer = ${answer}, expected ${expected}`);
}

console.log('\n3. The panel is wired to that rule, safely\n');

check('the panel asks the rule that was just run',
  PANEL.includes('oneTapAccessOn({ native, android, chipOn, broughtIn, keyboardAsked })'));
check('the panel reads the mark the hand-off writes',
  PANEL.includes('lb-brought-in'));
check('the panel records the keyboard button being pressed, and hides on it',
  PANEL.includes('lb-keyboard-asked') && PANEL.includes('setKeyboardAsked(true)'));
check('the panel no longer hides itself from a computer for having been here before',
  !PANEL.includes('hasVisitedBefore') && !PANEL.includes('beenHereBefore'));
check('the panel returns nothing when the access is on',
  PANEL.includes('if (accessOn) return null;'));

const guardAt = PANEL.indexOf('if (accessOn) return null;');
const lastHook = Math.max(PANEL.lastIndexOf('useState('), PANEL.lastIndexOf('useEffect('));
check('every hook runs before that return', lastHook !== -1 && lastHook < guardAt,
  `last hook at char ${lastHook}, return at char ${guardAt}`);

check('the analyser is the only screen that carries it',
  HOME.includes('{tab === "analyze" && <OneTapPanel />}'));

// The card must never be inert and must never send the person off to read
// instructions: it carries the button that grants the access, on every platform.
check('a computer gets the gold button itself, not a link to a page',
  PANEL.includes('{text.allow}') && PANEL.includes('setShowSteps((open) => !open)'));
check('pressing it gives the exact path to the switch',
  PANEL.includes('{text.steps.map('));
check('no page is offered in place of the button',
  !PANEL.includes('/check-a-message'));

// ---------------------------------------------------------------------------
// The gold button, followed out of the page and into the phone.
//
// This is the half no browser can show: pressing the button calls a bridge, the
// bridge calls the shell, and the shell opens the switch. A break anywhere along
// it is a button that does nothing at all, which is exactly what was reported.
// Each link is read from the file that ships.
console.log('\n4. The gold button, followed into the phone\n');

const read = (p) => {
  try { return readFileSync(join(APP, p), 'utf8'); } catch (e) { return ''; }
};
const BRIDGE = read('native/bridge.js');
const BRIDGE_SHIPPED = read('native/android/app/src/main/assets/bridge.js');
const ACTIVITY = read('native/android/app/src/main/java/com/liesbuster/app/MainActivity.kt');
const SWIFT = read('native/ios/App.swift');
const GUIDE = read('src/components/oneTap/ChipGuide.jsx');
const DISCLOSURE = read('src/components/OneTapDisclosure.jsx');

check('the page has a bridge to ask about the switch',
  BRIDGE.includes('window.LiesBusterOneTap') && BRIDGE.includes('chipEnabled'));
check('and one to open it', BRIDGE.includes('openChipSettings'));
check('the build ships the same bridge the page was tested against',
  BRIDGE.length > 0 && BRIDGE === BRIDGE_SHIPPED);
check('that call reaches the Android interface',
  BRIDGE.includes('LiesBusterNative.chipSettings()'));
check('the shell binds that interface under that name',
  ACTIVITY.includes('addJavascriptInterface(Bridge(), "LiesBusterNative")'));
check('the shell has the method the bridge calls',
  /fun chipSettings\(\)/.test(ACTIVITY));
check('it opens the switch itself, with the service named',
  ACTIVITY.includes('ACCESSIBILITY_DETAILS_SETTINGS') && ACTIVITY.includes('EXTRA_COMPONENT_NAME'));
check('and falls back to the list on an Android without that page',
  ACTIVITY.includes('Settings.ACTION_ACCESSIBILITY_SETTINGS'));
check('the iPhone button reaches its handler',
  SWIFT.includes('messageHandlers.lbKeyboard.postMessage("open")') && SWIFT.includes('name: "lbKeyboard"'));
check('and that handler opens the phone\'s settings',
  SWIFT.includes('UIApplication.openSettingsURLString'));
check('the guide\'s gold button is the one that opens it',
  GUIDE.includes('onClick={onOpen}') && GUIDE.includes('{text.openAgain}'));
check('the disclosure hands it the bridge call',
  DISCLOSURE.includes('onOpen={openSettings}') && DISCLOSURE.includes('openChipSettings'));
check('and watches the phone for the switch coming on',
  DISCLOSURE.includes('chipEnabled') && DISCLOSURE.includes('visibilitychange'));

console.log('\n5. Mutation: is the suite known to bite?\n');

const doctored = RULE_SRC.replace('if (native && android) return !!chipOn;', 'if (native && android) return false;');
const mutated = await import(`data:text/javascript,${encodeURIComponent(doctored)}`);
const mutatedAnswer = mutated.oneTapAccessOn({ native: true, android: true, chipOn: true });
check('with the Android rule removed, the Android case fails', mutatedAnswer === false,
  `doctored answer = ${mutatedAnswer}`);

// The regression that actually happened: a rule that let a computer lose the
// card for having been here before took the share route off the Mac screen.
const doctoredComputer = RULE_SRC.replace('  return false;', '  return !!broughtIn;');
const mutatedComputer = await import(`data:text/javascript,${encodeURIComponent(doctoredComputer)}`);
check('with the computer rule removed, the computer case fails',
  mutatedComputer.oneTapAccessOn({ native: false, android: false, broughtIn: true }) === true,
  'doctored rule hides the card on a computer');

console.log(`\n${failed === 0 ? 'ALL CHECKS PASSED' : `${failed} CHECK(S) FAILED`}\n`);
process.exit(failed === 0 ? 0 : 1);
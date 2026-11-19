import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const context = { window: {}, document: { documentElement: { lang: 'zh-CN' } } };
vm.runInNewContext(fs.readFileSync('locales.js', 'utf8'), context);
const locales = context.window.WordLoopI18n;
const modules = {
  game: ['game.js', 'UI_TEXT'],
  campaign: ['campaign.js', 'CAMPAIGN_TEXT'],
  daily: ['daily-challenge.js', 'TEXT'],
  achievements: ['achievements.js', 'TEXT'],
  account: ['user-system.js', 'TEXT'],
  feedback: ['word-feedback.js', 'COPY'],
  workshop: ['workshop.js', 'TEXT'],
  training: ['word-training-page.js', 'TEXT'],
  saved: ['word-training.js', 'COPY'],
  reset: ['reset-password.js', 'TEXT']
};
function leaves(object, prefix = '') {
  return Object.entries(object).flatMap(([key, value]) =>
    typeof value === 'string' ? [[prefix + key, value]] : leaves(value, prefix + key + '.'));
}
function placeholders(text) {
  return [...new Set(Array.from(text.matchAll(/\{(\w+)\}/g), match => match[1]))].sort();
}
let count = 0;
for (const [name, [file, variable]] of Object.entries(modules)) {
  const source = fs.readFileSync(file, 'utf8').replaceAll('\r\n', '\n');
  const match = new RegExp('(?:var|const) ' + variable + ' = (\\{[\\s\\S]*?\\n *\\};)').exec(source);
  assert(match, 'Missing translation table in ' + file);
  const base = vm.runInNewContext('(' + match[1].slice(0, -1) + ')');
  const complete = locales.extend(name, base);
  for (const language of ['ja', 'ko']) {
    const translations = new Map(leaves(complete[language]));
    for (const [key, english] of leaves(base.en)) {
      const translated = translations.get(key);
      assert(translated, name + '.' + language + '.' + key + ' has no translation');
      // English route pluralization is represented by a native counter in JA/KO.
      const required = placeholders(english).filter(field => field !== 'routeWord');
      assert.deepEqual(placeholders(translated), required, name + '.' + language + '.' + key + ' placeholders differ');
      count++;
    }
  }
}
for (const language of ['zh', 'en', 'ja', 'ko']) {
  assert.equal(locales.normalize(language), language);
  context.document.documentElement.lang = locales.htmlLanguage(language);
  assert.equal(locales.language(), language);
}
assert.equal(locales.normalize('ja-JP'), 'ja');
assert.equal(locales.normalize('ko-KR'), 'ko');
assert.equal(locales.normalize('unknown'), 'zh');
console.log('Localization validation passed: ' + count + ' Japanese/Korean strings and their interpolation fields verified.');

#!/usr/bin/env node
// Checks the string catalogs of every episode: each key an episode refers to ("@key" or {{key}})
// must exist for every language, either in the episode's i18n/<lang>.json or in the shared
// video/i18n/<lang>.json. Korean is the source language; other languages may lag behind, and
// this lists exactly what is missing.
//
//   node video/tools/i18n-check.cjs                 # all episodes, all languages found
//   node video/tools/i18n-check.cjs video/ep01-symbol

const fs = require('fs');
const path = require('path');

const VIDEO = path.resolve(__dirname, '..');
const LANGS = ['ko', 'en', 'ja'];
const readJson = (file) => (fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : null);

function episodeDirs(args) {
  if (args.length) return args.map((a) => path.resolve(a));
  const dirs = fs.readdirSync(VIDEO, { withFileTypes: true })
    .filter((d) => d.isDirectory() && fs.existsSync(path.join(VIDEO, d.name, 'episode.js')))
    .map((d) => path.join(VIDEO, d.name));
  dirs.push(path.join(VIDEO, 'tools', 'fixtures', 'smoke'));
  return dirs;
}

function referencedKeys(source) {
  const keys = new Set();
  for (const m of source.matchAll(/['"`]@([\w.-]+)['"`]/g)) keys.add(m[1]);
  for (const m of source.matchAll(/\{\{([\w.-]+)\}\}/g)) keys.add(m[1]);
  return keys;
}

let problems = 0;
for (const dir of episodeDirs(process.argv.slice(2))) {
  const source = fs.readFileSync(path.join(dir, 'episode.js'), 'utf8');
  const keys = referencedKeys(source);
  const name = path.relative(VIDEO, dir);
  if (!keys.size) {
    console.log(`${name}: no catalog keys (text is still inline)`);
    continue;
  }
  for (const lang of LANGS) {
    const own = readJson(path.join(dir, 'i18n', `${lang}.json`));
    const shared = readJson(path.join(VIDEO, 'i18n', `${lang}.json`)) || {};
    if (!own) {
      console.log(`${name} [${lang}]: no catalog yet`);
      continue;
    }
    const missing = [...keys].filter((k) => !(k in own) && !(k in shared));
    const unused = Object.keys(own).filter((k) => !keys.has(k));
    if (missing.length) {
      problems += missing.length;
      console.log(`${name} [${lang}]: missing ${missing.join(', ')}`);
    }
    if (unused.length) console.log(`${name} [${lang}]: unused ${unused.join(', ')}`);
    if (!missing.length && !unused.length) console.log(`${name} [${lang}]: ok (${keys.size} keys)`);
  }
}
process.exit(problems ? 1 : 0);

#!/usr/bin/env node
// Renders an episode to MP4 (plus .srt subtitles and a readable script) by driving the HTML
// player in headless Chromium: every frame is a deterministic seek, and a frame is only
// re-captured when the player says something on screen changed.
//
//   node video/tools/render.cjs video/ep01-symbol/episode.js --out /tmp/ep01
//   node video/tools/render.cjs video/ep01-symbol/episode.js --text            # .srt and script only
//   node video/tools/render.cjs video/ep01-symbol/episode.js --frames 5,42.5   # PNG stills
//   node video/tools/render.cjs video/ep01-symbol/episode.js --from 60 --to 90 # part of the video
//   node video/tools/render.cjs video/ep01-symbol/episode.js --lang en          # another language
//   node video/tools/render.cjs video/ep01-symbol/episode.js --check           # wrapped subtitles, missing strings

const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..', '..');
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json',
};

function parseArgs(argv) {
  const args = { ep: null, out: null, fps: 30, text: false, frames: null, from: 0, to: null, crf: 18, check: false, lang: 'ko' };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--out') args.out = argv[++i];
    else if (a === '--fps') args.fps = Number(argv[++i]);
    else if (a === '--text') args.text = true;
    else if (a === '--check') args.check = true;
    else if (a === '--lang') args.lang = argv[++i];
    else if (a === '--frames') args.frames = argv[++i].split(',').map(Number);
    else if (a === '--from') args.from = Number(argv[++i]);
    else if (a === '--to') args.to = Number(argv[++i]);
    else if (a === '--crf') args.crf = Number(argv[++i]);
    else if (!args.ep) args.ep = a;
    else throw new Error(`unknown argument ${a}`);
  }
  if (!args.ep) throw new Error('usage: render.cjs <episode.js> [--out dir] [--text] [--frames t1,t2] [--from s] [--to s]');
  return args;
}

function serve() {
  const server = http.createServer((req, res) => {
    const url = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    const file = path.join(ROOT, path.normalize(url));
    if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      res.writeHead(404);
      res.end();
      return;
    }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server)));
}

const pad = (n, w = 2) => String(n).padStart(w, '0');
function srtTime(t) {
  const ms = Math.round(t * 1000);
  return `${pad(Math.floor(ms / 3600000))}:${pad(Math.floor(ms / 60000) % 60)}:${pad(Math.floor(ms / 1000) % 60)},${pad(ms % 1000, 3)}`;
}
const clock = (t) => `${Math.floor(t / 60)}:${pad(Math.floor(t % 60))}`;

function writeText(outDir, name, timeline, episode, files) {
  const srt = timeline.captions.map((c, i) => `${i + 1}\n${srtTime(c.start)} --> ${srtTime(c.end)}\n${c.text}\n`).join('\n');
  fs.writeFileSync(path.join(outDir, `${name}.srt`), srt);

  const lines = [`# ${episode.badge} — 대본`, '', `길이 ${clock(timeline.duration)} · 장면 ${timeline.scenes.length}개 · 자막 ${timeline.captions.length}개`, ''];
  for (const scene of timeline.scenes) {
    lines.push(`## ${clock(scene.start)} ${scene.kind === 'ide' ? '편집기' : scene.title || scene.id}`, '');
    for (const c of timeline.captions.filter((x) => x.scene === scene.id)) lines.push(`- \`${clock(c.start)}\` ${c.text}`);
    lines.push('');
  }
  if (files.length) {
    lines.push('## 영상 끝의 파일 상태', '');
    for (const f of files) lines.push(`### ${f.path}`, '', '```csharp', ...f.lines, '```', '');
  }
  fs.writeFileSync(path.join(outDir, `${name}.script.md`), lines.join('\n'));
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const epPath = path.resolve(args.ep);
  const name = `${path.basename(path.dirname(epPath))}.${args.lang}`;
  const outDir = path.resolve(args.out || path.join(path.dirname(epPath), 'out'));
  fs.mkdirSync(outDir, { recursive: true });

  const server = await serve();
  const { port } = server.address();
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  page.on('pageerror', (e) => console.error('page error:', e.message));
  page.on('console', (m) => { if (m.type() === 'error') console.error('console:', m.text()); });
  const epUrl = `/${path.relative(ROOT, epPath).split(path.sep).join('/')}`;
  await page.goto(`http://127.0.0.1:${port}/video/player/player.html?ep=${encodeURIComponent(epUrl)}&lang=${args.lang}`);
  await page.waitForFunction(() => window.__ready === true, null, { timeout: 30000 });

  const timeline = await page.evaluate(() => window.__timeline);
  const episode = await page.evaluate(() => ({ badge: window.__episode.badge }));
  const missing = await page.evaluate(() => [...(window.__missing || [])]);
  if (missing.length) console.warn(`missing ${args.lang} strings: ${missing.join(', ')}`);
  const files = await page.evaluate((t) => {
    if (!window.__ide) return [];
    const s = window.__ide.stateAt(t);
    return [...s.files.values()].map((f) => ({ path: f.path, lines: f.lines.map((l) => l.t) }));
  }, timeline.duration);
  writeText(outDir, name, timeline, episode, files);
  console.log(`${name}: ${clock(timeline.duration)} (${timeline.duration.toFixed(1)}s), ${timeline.captions.length} captions, ${timeline.animationCount} animations`);

  if (args.check) {
    // Subtitles that wrap on their own break at awkward places: report them so a <br> can be
    // placed at a natural pause instead.
    const report = await page.evaluate(() => [...document.querySelectorAll('.cap')].map((el, i) => {
      el.style.opacity = '1';
      const lineHeight = parseFloat(getComputedStyle(el).lineHeight);
      const style = getComputedStyle(el);
      const inner = el.getBoundingClientRect().height - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
      const lines = Math.round(inner / lineHeight);
      const explicit = (el.innerHTML.match(/<br/g) || []).length + 1;
      el.style.opacity = '';
      return { i, lines, explicit, text: el.textContent };
    }).filter((c) => c.lines > c.explicit || c.lines > 2));
    for (const c of report) console.log(`caption ${c.i + 1}: ${c.lines} lines (${c.explicit} intended) ${c.text}`);
    console.log(`${report.length} caption(s) need attention`);
  }

  if (args.frames) {
    for (const t of args.frames) {
      await page.evaluate((x) => window.__seek(x), t);
      const file = path.join(outDir, `${name}-${t.toFixed(1)}s.png`);
      await page.screenshot({ path: file });
      console.log(file);
    }
  }

  if (!args.text && !args.frames && !args.check) {
    const from = args.from;
    const to = Math.min(args.to != null ? args.to : timeline.duration, timeline.duration);
    const total = Math.round((to - from) * args.fps);
    const suffix = args.from || args.to != null ? `-${from}-${to}` : '';
    const mp4 = path.join(outDir, `${name}${suffix}.mp4`);
    const ff = spawn('ffmpeg', [
      '-y', '-loglevel', 'error',
      '-f', 'image2pipe', '-framerate', String(args.fps), '-c:v', 'png', '-i', '-',
      '-f', 'lavfi', '-i', 'anullsrc=channel_layout=stereo:sample_rate=48000',
      '-shortest', '-map', '0:v', '-map', '1:a',
      '-c:v', 'libx264', '-preset', 'medium', '-crf', String(args.crf), '-pix_fmt', 'yuv420p', '-r', String(args.fps),
      '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', mp4,
    ], { stdio: ['pipe', 'inherit', 'inherit'] });
    const done = new Promise((resolve, reject) => ff.on('close', (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg exited ${code}`)))));
    const cdp = await page.context().newCDPSession(page);
    const write = (buf) => new Promise((resolve) => (ff.stdin.write(buf) ? resolve() : ff.stdin.once('drain', resolve)));

    let last = null;
    let lastKey = null;
    let captured = 0;
    const started = Date.now();
    for (let i = 0; i < total; i += 1) {
      const t = from + i / args.fps;
      const key = await page.evaluate((x) => window.__frameKey(x), t);
      if (key !== lastKey || !last) {
        await page.evaluate((x) => window.__seek(x), t);
        const shot = await cdp.send('Page.captureScreenshot', { format: 'png', optimizeForSpeed: true });
        last = Buffer.from(shot.data, 'base64');
        lastKey = key;
        captured += 1;
      }
      await write(last);
      if (i % 600 === 0) console.log(`  frame ${i}/${total} (${captured} captured, ${((Date.now() - started) / 1000).toFixed(0)}s)`);
    }
    ff.stdin.end();
    await done;
    console.log(`${mp4} (${total} frames, ${captured} captured, ${((Date.now() - started) / 1000).toFixed(0)}s)`);
  }

  await browser.close();
  server.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

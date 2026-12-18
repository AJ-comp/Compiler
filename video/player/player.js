// Timeline player for the Janglim engine walkthrough videos.
//
// An episode module exports { series, badge, ide, scenes }. A scene is either a "board"
// (whiteboard explanation: html plus timed elements) or an "ide" scene (live coding: each step
// carries IDE operations, see ide.js). Every step shows one subtitle; its duration comes from the
// subtitle length, or from the IDE operations when they take longer, or from `hold`.
//
// Board elements opt into timing with data attributes:
//   data-s="n"      appear at the start of step n (1-based); data-d adds a delay in seconds
//   data-a="up"     appearance: up (default), fade, pop, left, right, draw (SVG strokes), grow
//   data-h="n"      fade out at step n           data-dim="n"   dim at step n
//   data-hl="n"     highlight at step n          data-unhl="n"  remove it at step n
//   data-glow="n"   glow at step n               data-unglow="n" remove it at step n
//   data-tc="n"     turn terminal-coloured       data-ntc="n"   turn nonterminal-coloured
// Boards are CSS animations with absolute delays and the IDE is rebuilt from the clock, so
// window.__seek(t) can show any moment; the renderer captures frames that way.

import { Ide } from './ide.js';

const EASE = 'cubic-bezier(.2,.7,.2,1)';
const SCENE_FADE = 0.45;
const OPS_LEAD = 0.45;   // IDE operations start this long after their subtitle appears
const OPS_TAIL = 1.3;    // and the step lingers this long after the last one ends

export function readingTime(step) {
  const text = (step.cap || '').replace(/<br\s*\/?>/g, ' ').replace(/<[^>]+>/g, '');
  const chars = [...text].length;
  // Comfortable reading pace for subtitles without narration.
  return Math.max(3.4, 1.6 + chars / 8.5) + (step.extra || 0);
}

function animation(name, start, dur, fill) {
  return `${name} ${dur}s ${EASE} ${start.toFixed(3)}s 1 normal ${fill}`;
}

export async function build(episode, stage) {
  const intervals = [];
  const captions = [];
  const scenes = [];
  const ideSpans = [];
  const ide = episode.ide ? new Ide(episode.ide) : null;
  if (ide) ide.mount(stage, episode);
  if (episode.css) {
    const style = document.createElement('style');
    style.textContent = episode.css;
    document.head.appendChild(style);
  }

  const capLayer = document.createElement('div');
  capLayer.id = 'captions';

  let t = 0;
  let globalStep = 0;
  for (const scene of episode.scenes) {
    const kind = scene.kind || 'board';
    const sceneStart = t;
    const stepStarts = [];

    let el = null;
    if (kind === 'board') {
      el = document.createElement('div');
      el.className = `scene board ${scene.cls || ''}`;
      el.dataset.scene = scene.id;
      const header = scene.noHeader ? '' :
        `<div class="hdr"><span class="stitle">${scene.title}</span><span class="series">${episode.series}</span></div>`;
      el.innerHTML = `${header}<div class="scene-body">${scene.html || ''}</div>`;
      stage.appendChild(el);
    }

    for (const step of scene.steps) {
      const stepIndex = globalStep++;
      stepStarts.push(t);
      let dur = step.hold != null ? step.hold : readingTime(step);
      if (kind === 'ide' && step.ops && step.ops.length) {
        const opsEnd = ide.schedule(step.ops, t + OPS_LEAD, t, stepIndex);
        dur = Math.max(dur, opsEnd - t + OPS_TAIL);
      }
      if (ide) ide.closeStep(stepIndex, t, t + dur);
      if (step.cap) {
        const cap = document.createElement('div');
        cap.className = 'cap';
        cap.innerHTML = step.cap;
        const cs = t + 0.12;
        const ce = t + dur;
        cap.style.animation = [
          animation('jl-fade', cs, 0.3, 'both'),
          animation('jl-out', ce - 0.05, 0.2, 'forwards'),
        ].join(', ');
        intervals.push([cs, cs + 0.3], [ce - 0.05, ce + 0.15]);
        capLayer.appendChild(cap);
        captions.push({ start: cs, end: ce, text: step.cap.replace(/<br\s*\/?>/g, '\n').replace(/<[^>]+>/g, ''), scene: scene.id });
      }
      t += dur;
    }
    const sceneEnd = t;
    scenes.push({ id: scene.id, kind, title: scene.title, start: sceneStart, end: sceneEnd });

    if (kind === 'ide') {
      ideSpans.push([sceneStart, sceneEnd]);
      continue;
    }

    el.style.animation = [
      animation('jl-fade', sceneStart, SCENE_FADE, 'both'),
      animation('jl-out', sceneEnd, SCENE_FADE, 'forwards'),
    ].join(', ');
    intervals.push([sceneStart, sceneStart + SCENE_FADE], [sceneEnd, sceneEnd + SCENE_FADE]);

    const at = (n) => stepStarts[Math.min(Math.max(1, Number(n)), stepStarts.length) - 1];
    el.querySelectorAll('[data-s],[data-h],[data-dim],[data-hl],[data-unhl],[data-glow],[data-unglow],[data-tc],[data-ntc]').forEach((node) => {
      const list = [];
      const delay = Number(node.dataset.d || 0);
      if (node.dataset.s) {
        const kindA = node.dataset.a || 'up';
        const dur = Number(node.dataset.dur || (kindA === 'draw' ? 0.9 : 0.6));
        const start = at(node.dataset.s) + 0.2 + delay;
        list.push(animation(`jl-${kindA}`, start, dur, 'both'));
        intervals.push([start, start + dur]);
      }
      const once = (attr, name, dur, fill) => {
        if (!node.dataset[attr]) return;
        const start = at(node.dataset[attr]) + 0.2 + (attr === 'hl' || attr === 'glow' ? delay : 0);
        list.push(animation(name, start, dur, fill));
        intervals.push([start, start + dur]);
      };
      once('dim', 'jl-dim', 0.5, 'forwards');
      once('h', 'jl-out', 0.4, 'forwards');
      once('hl', 'jl-hl', 0.45, 'both');
      once('unhl', 'jl-unhl', 0.45, 'forwards');
      once('glow', 'jl-glow', 0.45, 'both');
      once('unglow', 'jl-unglow', 0.45, 'forwards');
      once('tc', 'jl-to-t', 0.5, 'forwards');
      once('ntc', 'jl-to-nt', 0.5, 'forwards');
      if (list.length) node.style.animation = list.join(', ');
    });
  }

  stage.appendChild(capLayer);
  const duration = t + SCENE_FADE + 0.4;

  // The IDE fades in with the first live-coding scene and then stays underneath the boards,
  // which are opaque, so a board fading out reveals the editor as it was left.
  const ideVisible = (time) => {
    if (!ideSpans.length) return 0;
    const first = ideSpans[0][0];
    if (time < first) return 0;
    return Math.min(1, (time - first) / SCENE_FADE);
  };
  if (ideSpans.length) intervals.push([ideSpans[0][0], ideSpans[0][0] + SCENE_FADE]);

  // Flush styles so every CSS animation exists, then take control of the clock.
  getComputedStyle(stage).opacity;
  await document.fonts.ready;
  const animations = document.getAnimations();
  animations.forEach((a) => a.pause());

  const inInterval = (time) => intervals.some(([a, b]) => time >= a - 0.001 && time <= b + 0.034);
  window.__timeline = { duration, intervals, captions, scenes, animationCount: animations.length };
  window.__ide = ide;
  window.__seek = (time) => {
    for (const a of animations) a.currentTime = time * 1000;
    if (ide) ide.render(time, ideVisible(time));
  };
  // Changes whenever the frame at `time` can differ from the previous one.
  window.__frameKey = (time) => {
    if (inInterval(time)) return `t${time.toFixed(4)}`;
    const ideKey = ide ? `${ideVisible(time)}|${ide.frameKey(time)}` : '';
    const sceneKey = scenes.findIndex((s) => time >= s.start && time < s.end);
    const capKey = captions.findIndex((c) => time >= c.start && time < c.end);
    return `${sceneKey}|${capKey}|${ideKey}`;
  };
  window.__seek(0);
  window.__ready = true;
  return window.__timeline;
}

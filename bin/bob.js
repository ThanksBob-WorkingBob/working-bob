#!/usr/bin/env node
// Bob the samurai, in your terminal. He slices bugs while your command runs.
import { spawn } from 'node:child_process';
import { readFileSync, realpathSync } from 'node:fs';
import { constants } from 'node:os';
import { fileURLToPath } from 'node:url';
import { brotliDecompressSync } from 'node:zlib';

const FPS = 12, INTRO = 11, LOOP = 168, OUTRO = 4, ESC = '\x1b[';
const HELP = `Bob the samurai slices bugs while your command runs.

  bob                 watch him fight (any key to stop)
  bob npm test        run a command with Bob on guard
  bob -- cmd --flag   same, when the command starts with a dash

The output is printed when the command ends, and its exit code is kept.
NO_BOB=1 runs the command without him.`;

/** Unpacks the film: size, colours, and one array of colour numbers per frame (0 is see-through). */
export function film(size = 'big') {
  const b = brotliDecompressSync(readFileSync(new URL(`./bob-${size}.bin`, import.meta.url))), [w, h, n, c] = b;
  const colors = [null, ...Array.from({ length: c }, (_, i) => [...b.subarray(4 + i * 3, 7 + i * 3)])], frames = [];
  for (let i = 0, o = 4 + c * 3; i < n; i++, o += w * h) frames.push(i ? frames[i - 1].map((x, k) => x ^ b[o + k]) : Uint8Array.from(b.subarray(o, o + w * h)));
  return { w, h, colors, frames };
}

const cube = v => v < 48 ? 0 : v < 115 ? 1 : Math.min(5, Math.floor((v - 35) / 40));
const code = ([r, g, b], ground, full) => `${ground};` + (full ? `2;${r};${g};${b}` : `5;${16 + 36 * cube(r) + 6 * cube(g) + cube(b)}`);
const BLOCKS = ' ▘▝▀▖▌▞▛▗▚▐▜▄▙▟█', gap = (a, b) => a.reduce((n, v, i) => n + (v - b[i]) ** 2, 0);
/** Four pixels in one character. It only has two colours, so we keep the two that differ most. */
function cell(colors, four, full) {
  const seen = four.filter(Boolean); if (!seen.length) return ['0', ' '];
  let a = seen[0], b = 0, far = seen.length < 4 ? Infinity : 0;
  if (seen.length === 4) for (const x of seen) for (const y of seen) { const d = gap(colors[x], colors[y]); if (d > far) [far, a, b] = [d, x, y]; }
  const near = x => x && (!b || gap(colors[x], colors[a]) <= gap(colors[x], colors[b])), mask = four.reduce((n, x, i) => n + (near(x) ? 1 << i : 0), 0);
  return [`0;${code(colors[a], 38, full)}` + (b ? `;${code(colors[b], 48, full)}` : ''), BLOCKS[mask]];
}
export function draw(f, px, full = true) {
  const { w, h, colors } = f, known = (f.known ||= {})[full] ||= new Map(), lines = [];
  for (let y = 0; y < h; y += 2) {
    let s = '', now = '';
    for (let x = 0; x < w; x += 2) {
      const i = y * w + x, four = [px[i], px[i + 1], px[i + w], px[i + w + 1]], key = four[0] | four[1] << 6 | four[2] << 12 | four[3] << 18;
      let c = known.get(key); if (!c) known.set(key, c = cell(colors, four, full));
      if (c[0] !== now) s += ESC + (now = c[0]) + 'm';
      s += c[1];
    }
    lines.push(s + ESC + '0m');
  }
  return lines;
}

/** Which frame to show after `i` ticks: he draws his sword once, then the fight goes round. */
export const frameAt = i => i < INTRO ? i : INTRO + (i - INTRO) % LOOP;
const clean = s => s.replace(/\x1b\][^\x07\x1b]*(\x07|\x1b\\)|\x1b\[[0-9;?]*[ -/]*[@-~]|[\x00-\x08\x0b-\x1f\x7f]/g, '');
const clock = ms => ms < 60000 ? (ms / 1000).toFixed(1) + 's' : `${Math.floor(ms / 60000)}m ${Math.floor(ms / 1000) % 60}s`;

function stage(out, caption) {
  const f = film(room(out)), full = /truecolor|24bit/i.test(process.env.COLORTERM || '') || process.platform === 'win32'; let tick = 0, tall = 0, shown = [];
  const show = i => {
    if ((out.columns || 80) <= f.w / 2) return;   // the window became too narrow: wait
    const cols = out.columns || 80, pad = ' '.repeat(Math.max(0, Math.floor((Math.min(cols, 100) - f.w / 2) / 2)));
    const lines = [...draw(f, f.frames[i], full).map(l => pad + l), ...caption(cols - 1)];
    out.write(`${ESC}?2026h${tall ? `${ESC}${tall}A` : ''}\r` + lines.map((l, i) => tall && l === shown[i] ? '' : l + `${ESC}K`).join('\n') + `\n${ESC}J${ESC}?2026l`); tall = lines.length; shown = lines;
  };
  out.write(ESC + '?25l'); show(0);
  const timer = setInterval(() => show(frameAt(++tick)), 1000 / FPS);
  const close = () => { clearInterval(timer); if (tall) out.write(`${ESC}${tall}A\r${ESC}J`); out.write(ESC + '?25h'); tall = 0; };
  return { close, async bow() { clearInterval(timer); for (let i = 0; i < OUTRO; i++) { show(INTRO + LOOP + 4 + i); await new Promise(r => setTimeout(r, 1000 / FPS)); } close(); } };
}
/** 'big' takes 80 columns by 30 lines, 'small' takes 56 by 21, and three lines of text go below. */
const room = ({ columns: c = 0, rows: r = 0 }) => c > 80 && r > 34 ? 'big' : c > 56 && r > 23 ? 'small' : '';
const fits = out => out.isTTY && process.env.TERM !== 'dumb' && room(out);

async function watch() {
  const out = process.stdout, { stdin } = process;
  if (!fits(out)) { console.log('Bob needs a terminal of at least 57 columns by 24 lines.'); return 1; }
  const s = stage(out, () => ['', `${ESC}2m  Any key to stop. Try: bob npm test${ESC}0m`]);
  if (stdin.isTTY) stdin.setRawMode(true);
  await new Promise(r => { stdin.once('data', r); process.once('SIGTERM', r); process.once('SIGINT', r); });
  if (stdin.isTTY) stdin.setRawMode(false); stdin.pause();
  await s.bow(); return 0;
}

/** On Windows, npm and friends are .cmd files: they only start through the shell, so each word is quoted for it. */
const quote = w => /^[\w./:=@\\-]+$/.test(w) ? w : `"${w.replace(/"/g, '""').replace(/%/g, '"^%"')}"`;
function launch(cmd, args, options) {
  return process.platform === 'win32' ? spawn([cmd, ...args].map(quote).join(' '), { ...options, shell: true }) : spawn(cmd, args, options);
}

async function guard([cmd, ...args]) {
  const out = process.stderr, show = fits(out) && process.stdout.isTTY && !process.env.NO_BOB && !process.env.CI, start = Date.now();
  // FORCE_COLOR: the command writes to a pipe, and most tools would drop their colours.
  const child = launch(cmd, args, show ? { stdio: ['inherit', 'pipe', 'pipe'], env: { FORCE_COLOR: '1', ...process.env } } : { stdio: 'inherit' });
  const kept = []; let last = '', s = null;
  for (const [name, to] of [['stdout', process.stdout], ['stderr', process.stderr]]) child[name]?.on('data', d => { kept.push([to, d]); last = clean(d.toString()).split('\n').findLast(l => l.trim()) || last; });
  // Ctrl+C reaches the command as well: we wait for it to stop, then tidy the screen.
  const wait = () => {}; process.on('SIGINT', wait); process.on('SIGTERM', () => child.kill('SIGTERM')); process.on('exit', () => s?.close());
  if (show) s = stage(out, n => ['', `  ${ESC}1mbob${ESC}0m ${[cmd, ...args].join(' ').slice(0, Math.max(0, n - 16))} ${ESC}2m${clock(Date.now() - start)}${ESC}0m`, `  ${ESC}2m${last.trim().slice(0, Math.max(0, n - 2))}${ESC}0m`]);
  const end = await new Promise(r => { child.on('error', e => r({ error: e })); child.on('close', (n, signal) => r({ n, signal })); });
  if (s) { if (end.n === 0) await s.bow(); else s.close(); s = null; }
  for (const [to, d] of kept) to.write(d);
  if (end.error) { console.error(end.error.code === 'ENOENT' ? `bob: command not found: ${cmd}` : `bob: ${end.error.message}`); return end.error.code === 'ENOENT' ? 127 : 126; }
  const exit = end.n ?? 128 + (constants.signals[end.signal] || 0);
  if (show) process.stderr.write(exit ? `${ESC}31m✗${ESC}0m Bob missed one. Exit code ${exit}, ${clock(Date.now() - start)}\n` : `${ESC}94m⚔${ESC}0m Clean cut. ${clock(Date.now() - start)}\n`);
  return exit;
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const a = process.argv.slice(2);
  if (['-h', '--help'].includes(a[0])) console.log(HELP);
  else if (['-v', '--version'].includes(a[0])) console.log(JSON.parse(readFileSync(new URL('../package.json', import.meta.url))).version);
  else { if (a[0] === '--') a.shift(); process.exitCode = await (a.length ? guard(a) : watch()); }
}

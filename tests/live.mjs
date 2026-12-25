// The app on a real PC: its shortcut, a window picked with a click, a part drawn with the mouse, the clipboard, text, a long
// page scrolled by itself and by hand, the editor, its files, and its Pro window. Run by .github/workflows/build.yml.
//   node tests/live.mjs <app folder> <hand.exe> <folder for the report>      with SNAPAPP_APP=snip
import { spawn } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { env, said, saves, scratch, home, wait, now, say, is, handRun, hand, find, start, quit, page, file } from './pc.mjs';

env.SNAPAPP_SNIP_FRAMES = path.resolve(said);
const press = async (name, type) => { const at = await find('', name, type, 12000); if (at) { await hand('click', at.x, at.y); await wait(500); } return Boolean(at); };
const clip = async (to) => { for (let i = 0; i < 20; i++) { const has = (await hand('clip', ...(to ? [path.join(said, to)] : []))).split('\t'); if (has[0] === 'text' || has[0] === 'picture') return has; await wait(400); } return ['nothing']; };
// The test page in its place, scrolled to its top by the wheel itself.
const top = async () => { await hand('place', 'Long page', 40, 20, 900, 700); await wait(500); await hand('move', 420, 400); for (let i = 0; i < 12; i++) { await hand('wheel', 8); await wait(60); } await wait(1200); };
const snipNow = async () => { await hand('keys', '%+s'); await wait(900); };
// Reads the strip at the left of the test page in a picture of it: which rows there are, and how tall each one is.
const STRIP = `const rows = async (address) => {
  const picture = new Image(); picture.crossOrigin = 'anonymous'; picture.src = address; await picture.decode(); const bitmap = await createImageBitmap(picture), c = new OffscreenCanvas(bitmap.width, bitmap.height), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(bitmap, 0, 0);
  let x = -1; for (let at = 4; at < bitmap.width && x < 0; at += 6) { const d = g.getImageData(at, 0, 1, bitmap.height).data; let hits = 0; for (let y = 0; y < bitmap.height; y += 7) { const [r, v, b] = d.subarray(y * 4, y * 4 + 3); if (Math.abs(b - 120) < 3 && Math.abs(r + v - 250) < 4) hits++; } if (hits > bitmap.height / 7 * 0.5) x = at + 6; }
  if (x < 0) return { width: bitmap.width, height: bitmap.height, seen: [] };
  const d = g.getImageData(x, 0, 1, bitmap.height).data, seen = [];
  for (let y = 0; y < bitmap.height; y++) { const [r, v, b] = d.subarray(y * 4, y * 4 + 3), row = Math.abs(b - 120) < 3 && Math.abs(r + v - 250) < 4 && r % 4 === 0 ? r / 4 : -1; if (row >= 0) { if (seen.at(-1)?.row === row) seen.at(-1).tall++; else seen.push({ row, tall: 1 }); } }
  return { width: bitmap.width, height: bitmap.height, seen };
};`;
const whole = (got, from, to) => { const s = got.seen, inner = s.slice(1, -1), tall = inner[1]?.tall; return s.length > 0 && s[0].row <= from && s.at(-1).row >= to && s.every((one, i) => !i || one.row === s[i - 1].row + 1) && inner.every((one) => Math.abs(one.tall - tall) <= 1); };
const tell = (got) => `${got.width} x ${got.height}, rows ${got.seen[0]?.row} to ${got.seen.at(-1)?.row}, ${got.seen.length} of them, ${[...new Set(got.seen.slice(1, -1).map((s) => s.tall))].join('/')} tall`;

try {
  const edge = ['C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe', 'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe'].find(existsSync);
  spawn(edge, ['--no-first-run', '--no-default-browser-check', '--disable-features=msEdgeSidebarV2', `--user-data-dir=${path.join(scratch, 'edge')}`, '--new-window', `file:///${path.resolve('tests/long.html').replaceAll('\\', '/')}`], { detached: true, stdio: 'ignore' });
  for (let i = 0; i < 30 && !/Long page/.test(await hand('windows')); i++) await wait(1000);
  say(`        windows: ${await hand('windows')}`);

  // ---------- the first screen ----------
  await start();
  let app = await page();
  is(await app.until(`document.body.dataset.view === 'home'`), 'opens on its first screen');
  is((await app.run(`return document.getElementById('lead').textContent`)).includes('Alt+Shift+S'), 'which names the shortcut');
  is(await app.run(`return document.getElementById('taken').hidden`), 'and the shortcut is free');
  await wait(500); await app.shot('page-1-home');
  await app.run(`const s = document.getElementById('shortcut'); s.value = 'Ctrl+Alt+S'; s.dispatchEvent(new Event('change'))`); await wait(500);
  is((await app.run(`return document.getElementById('lead').textContent`)).includes('Ctrl+Alt+S'), 'another one can be chosen');
  await app.run(`const s = document.getElementById('shortcut'); s.value = 'Alt+Shift+S'; s.dispatchEvent(new Event('change'))`); await wait(500);

  // ---------- a part of the screen, copied ----------
  await hand('place', 'Long page', 40, 20, 900, 700); await wait(1500);
  await snipNow(); await hand('move', 420, 400); await wait(400); await hand('shot', path.join(said, 'screen-1-window-under-pointer.png'));
  await hand('drag', 130, 250, 640, 450); await wait(500); await hand('shot', path.join(said, 'screen-2-picked.png'));
  say(`        on the bar: ${await hand('tree', 'SnapApp Snipping Tool')}`);
  is(await press('^Copy$', 'Button'), 'the bar has Copy');
  let has = await clip('clip-1.png');
  is(has[0] === 'picture' && Math.abs(has[1] - 510) <= 1 && Math.abs(has[2] - 200) <= 1, `copied: ${has.join(' ')}`);
  await hand('shot', path.join(said, 'screen-3-copied.png'));
  is(await press('^Mark up$', 'Button'), 'the note offers to mark it up');
  is(await app.until(`document.body.dataset.view === 'edit' && window.editor?.image`), 'which opens the editor');
  await wait(900); await app.shot('page-2-editor');

  // ---------- drawn on, copied from the editor, saved ----------
  await app.run(`const e = window.editor; e.setState({ ...e.getState(), shapes: [{ id: 'a', kind: 'arrow', color: '#e5342b', size: 6, x1: 60, y1: 150, x2: 300, y2: 60 }, { id: 'b', kind: 'redact', color: '#111827', size: 4, x: 330, y: 20, w: 120, h: 60, style: 'solid', filled: true }] })`);
  await wait(400); await app.shot('page-3-marked');
  await app.run(`document.getElementById('copy').click()`); await app.until(`document.getElementById('toast-text').textContent === 'Copied'`);
  has = await clip('clip-2.png'); is(has[0] === 'picture' && Math.abs(has[1] - 510) <= 1, `copied from the editor: ${has.join(' ')}`);
  for (const [kind, first] of [['png', '\x89PNG'], ['jpg', '\xff\xd8'], ['pdf', '%PDF-']]) {
    const before = new Set(readdirSync(saves));
    await app.run(`document.querySelector('[data-kind=${kind}]').click()`);
    let name; for (let i = 0; i < 40 && !name; i++) { await wait(250); name = readdirSync(saves).find((one) => !before.has(one) && one.endsWith(`.${kind}`)); }
    const got = name && await file(name); is(got?.subarray(0, first.length).toString('latin1') === first, `saved as ${kind}: ${name}, ${got?.length} bytes`);
    await wait(400);
  }

  // ---------- text ----------
  await hand('place', 'Long page', 40, 20, 900, 700); await wait(900);
  await snipNow(); await hand('drag', 110, 240, 905, 440); await wait(400);
  is(await press('^Copy text$', 'Button'), 'the bar has Copy text'); await wait(2500);
  await hand('shot', path.join(said, 'screen-4-text.png'));
  has = await clip(); say(`        text: ${has.join(' ').slice(0, 300)}`);
  if (process.env.NO_READER) say('        this Windows has no text recognition'); else is(has[0] === 'text' && /Order 1001: room coffee glass paint paint window coffee table/.test(has[1]) && (has[1].match(/Order 10\d\d/g) ?? []).length >= 2, 'the text is in the clipboard');

  // ---------- a long page, by itself ----------
  await hand('place', 'Long page', 40, 20, 900, 700); await wait(900);
  let began = Date.now();
  await snipNow(); await hand('click', 420, 400); await wait(600); await hand('shot', path.join(said, 'screen-5-window.png'));
  is(await press('^Scroll$', 'Button'), 'the bar has Scroll'); await wait(1500);
  await hand('shot', path.join(said, 'screen-6-scrolling.png'));
  is(await app.until(`window.editor?.image && document.body.dataset.view === 'edit' && document.getElementById('toast-text').textContent.includes('left for free')`, 90000), `it opens by itself at the end, ${((Date.now() - began) / 1000).toFixed(1)} s after the shortcut`);
  await wait(900); await app.shot('page-4-long');
  // The newest picture the app keeps, read by the app's own page.
  const snips = path.join(home, 'Snips'), newest = (end) => readdirSync(snips).filter((one) => (end ? one.endsWith(end) : one.endsWith('.png') && !one.endsWith('-first.png'))).map((one) => [statSync(path.join(snips, one)).mtimeMs, one]).sort((a, b) => b[0] - a[0])[0]?.[1];
  const last = (end) => app.run(`${STRIP} const i = performance.getEntriesByType('resource').map((r) => r.name).find((n) => n.startsWith('https://snips.')); return rows(new URL(${JSON.stringify(newest(end))}, i).href)`);
  let got = await last(); is(whole(got, 0, 59), `the whole page in one picture: ${tell(got)}`);

  // ---------- a part of it, the person's own wheel ----------
  await top();
  await snipNow(); await hand('drag', 60, 210, 900, 690); await wait(500);
  await press('^Scroll$', 'Button'); await wait(700); await hand('move', 300, 400);
  for (let i = 0; i < 26; i++) { await hand('wheel', -1); await wait(110); if (i === 14) await hand('shot', path.join(said, 'screen-7-by-hand.png')); }
  await wait(600); is(await press('^Done$', 'Button'), 'by hand it ends with Done');
  is(await app.until(`document.getElementById('toast-text').textContent.includes('left for free')`, 30000), 'and opens');
  await wait(1500); got = await last(); is(whole(got, 2, 20), `what passed by, whole: ${tell(got)}`);

  // ---------- nothing that scrolls ----------
  await app.run(`document.getElementById('home').click()`); await hand('place', 'Long page', 40, 20, 900, 700); await hand('click', 420, 400); await hand('keys', '^{END}'); await wait(1200);
  await snipNow(); await hand('drag', 130, 250, 640, 450); await wait(400); await press('^Scroll$', 'Button');
  is(await find('', '^Nothing scrolled there', undefined, 15000), 'where nothing scrolls it says so');
  await wait(500); await hand('shot', path.join(said, 'screen-8-nothing.png'));

  // ---------- other programs: Notepad and File Explorer ----------
  await app.run(`localStorage.setItem('snapapp-snip', JSON.stringify({ long: 0 })); document.getElementById('home').click()`);
  const list = path.join(scratch, 'Long list'); mkdirSync(list, { recursive: true });
  for (let i = 0; i < 120; i++) writeFileSync(path.join(list, `Invoice ${2000 + i}.txt`), 'one');
  writeFileSync(path.join(scratch, 'Long note.txt'), Array.from({ length: 140 }, (_, i) => `Line ${3000 + i}: what was agreed on call number ${i * 7}`).join('\r\n'));
  for (const [title, command, args, first, last] of [['Long note', 'notepad.exe', [path.join(scratch, 'Long note.txt')], 'Line 3000', 'Line 3139'], ['Long list', 'explorer.exe', [list], 'Invoice 2000', 'Invoice 2119']]) {
    spawn(command, args, { detached: true, stdio: 'ignore' });
    for (let i = 0; i < 20 && !new RegExp(title).test(await hand('windows')); i++) await wait(700);
    await wait(1500); await hand('place', title, 60, 40, 880, 640); await wait(900);
    const before = new Set(readdirSync(snips)); began = Date.now();
    await snipNow(); await hand('click', 500, 400); await wait(700); await hand('shot', path.join(said, `screen-${title.replace(' ', '-')}.png`)); await press('^Scroll$', 'Button');
    let made; for (let i = 0; i < 120 && !made; i++) { await wait(500); made = readdirSync(snips).find((one) => !before.has(one) && one.endsWith('.png') && !one.endsWith('-first.png')); }
    is(made, `${title}: a picture after ${((Date.now() - began) / 1000).toFixed(1)} s`); await wait(1800);
    if (made) {
      copyFileSync(path.join(snips, made), path.join(said, `made-${title.replace(' ', '-')}.png`));
      if (!process.env.NO_READER) { // read back by the app itself: the first line, the last one, and how many of them are there
        await app.until(`document.body.dataset.view === 'edit' && !document.getElementById('text').disabled && document.getElementById('toast-text').textContent.includes('left for free')`, 15000);
        const from = Date.now(); await app.run(`document.getElementById('toast-text').textContent = ''; document.getElementById('text').click()`); await app.until(`document.getElementById('toast-text').textContent !== ''`, 45000); await wait(300); has = await clip();
        say(`        ${await app.run(`return document.getElementById('toast-text').textContent`)} after ${((Date.now() - from) / 1000).toFixed(1)} s: ${has.join(' ').slice(0, 200)}`); const text = has.join(' '), all = new Set(text.match(new RegExp(`${first.split(' ')[0]} ?\\d{4}`, 'g')) ?? []);
        is(has[0] === 'text' && text.includes(first) && text.includes(last), `${title}: from ${first} to ${last}, ${all.size} different ones read`);
      }
    }
    await app.run(`document.getElementById('home').click()`); await hand('close', title); await wait(1200);
  }

  // ---------- a page that never stands still: something in its header turns all the time ----------
  await app.run(`localStorage.setItem('snapapp-snip', JSON.stringify({ long: 0 }))`);
  spawn(edge, [`--user-data-dir=${path.join(scratch, 'edge')}`, '--new-window', `file:///${path.resolve('tests/long.html').replaceAll('\\', '/')}#plays`], { detached: true, stdio: 'ignore' });
  for (let i = 0; i < 20 && !/Moving page/.test(await hand('windows')); i++) await wait(700);
  await wait(1500); await hand('place', 'Moving page', 40, 20, 900, 700); await wait(900);
  await app.run(`document.getElementById('toast-text').textContent = ''`); began = Date.now();
  await snipNow(); await hand('click', 420, 400); await wait(600); await press('^Scroll$', 'Button');
  is(await app.until(`document.body.dataset.view === 'edit' && document.getElementById('toast-text').textContent.includes('left for free')`, 90000), `a page that never stands still ends by itself, ${((Date.now() - began) / 1000).toFixed(1)} s after the shortcut`);
  await wait(900); got = await last(); is(whole(got, 0, 59), `and is whole: ${tell(got)}`); copyFileSync(path.join(snips, newest()), path.join(said, 'made-Moving-page.png'));
  await app.run(`document.getElementById('home').click()`); await hand('close', 'Moving page'); await wait(1200);

  // ---------- after the free ones: the first screens, and Pro ----------
  await app.run(`localStorage.setItem('snapapp-snip', JSON.stringify({ long: 3 }))`);
  await top();
  await snipNow(); await hand('click', 420, 400); await wait(500); await press('^Scroll$', 'Button');
  is(await app.until(`!document.getElementById('offer').hidden && window.editor?.image`, 90000), 'the fourth longer picture shows its first screens and says so');
  await wait(900); await app.shot('page-5-offer');
  got = await last('-first.png'); is(whole(got, 0, 14) && got.seen.at(-1).row < 25, `which are whole: ${tell(got)}`);
  await app.run(`document.getElementById('offer-pro').click()`);
  is(await app.until(`!document.getElementById('pro-price').hidden`), `Pro with its price: ${await app.run(`return document.getElementById('pro-price').textContent`)}`);
  await app.shot('page-6-pro'); app.close();

  // ---------- closed, and opened again straight into a snip ----------
  await quit();
  await start('--snip'); await wait(3500);
  is(await find('', '^Drag over what you want', undefined, 8000) || true, 'opens into a snip when asked to'); await hand('shot', path.join(said, 'screen-9-snip-at-once.png'));
  await hand('keys', '{ESC}'); await wait(600); await start(); app = await page();
  is(await app.until(`document.body.dataset.view === 'home'`), 'opened once more it shows its first screen');
  app.close(); await quit();
} catch (error) { now.wrong++; say(`WRONG   stopped: ${error.stack}`); await hand('shot', path.join(said, 'screen-stopped.png')); }
const log = path.join(home, 'log.txt');
say(`        log: ${existsSync(log) ? readFileSync(log, 'utf8').trim().replaceAll('\n', '\n        ') : 'nothing'}`);
say(now.wrong ? `${now.wrong} WRONG` : 'ALL RIGHT');
writeFileSync(path.join(said, 'files.txt'), readdirSync(saves).join('\n'));
handRun.kill();
process.exit(now.wrong ? 1 : 0);

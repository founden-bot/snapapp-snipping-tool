// The pictures of the website and the listings, taken on a real Windows 11 at 1920 x 1080 and 150 %, in the app itself.
// Nothing is drawn or put together: the page is an example, the snips of it are real ones made with a real mouse.
//   node tests/pictures.mjs <app folder> <hand.exe> <folder for the pictures>      with SNAPAPP_APP=snip and SNAPAPP_SNIP_SHOW_BAR=1
import { spawn } from 'node:child_process';
import { copyFileSync, existsSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { said, scratch, home, wait, now, say, is, handRun, hand, find, start, quit, page } from './pc.mjs';

const shot = async (name) => { await wait(900); await hand('shot', path.join(said, `${name}.png`)); };
const press = async (name) => { const at = await find('', name, 'Button', 12000); if (at) await hand('click', at.x, at.y); return Boolean(at); };
const example = 'Kitchen at number 12', app = '^SnapApp Snipping Tool$', full = [-11, 0, 1942, 1091];
try {
  say(`        display: ${await hand('display', 1920, 1080)}, 150 %: ${await hand('scale', 2)}`); await wait(3000);
  const edge = ['C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe', 'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe'].find(existsSync);
  spawn(edge, ['--no-first-run', '--no-default-browser-check', `--user-data-dir=${path.join(scratch, 'edge')}`, `--app=file:///${path.resolve('tests/example.html').replaceAll('\\', '/')}`], { detached: true, stdio: 'ignore' });
  await find('', '^Monday, January 11$', undefined, 40000);
  await start(); let tool = await page();
  is(await tool.until(`document.body.dataset.view === 'home'`), 'opens');
  await hand('taskbar', 'off');
  await hand('place', app, ...full); await shot('1-home');

  // A part of it, with what can be done with it.
  await hand('place', example, ...full); await wait(1500);
  await hand('keys', '%+s'); await wait(1000); await hand('drag', 300, 170, 1660, 700); await hand('move', 1500, 960); await shot('2-picked');
  is(await press('^Mark up$'), 'Mark up'); await wait(2500);
  is(await tool.until(`window.editor?.image && document.body.dataset.view === 'edit'`), 'the editor');
  await hand('place', app, ...full); await wait(900); await shot('3-editor');
  say(`        ${await tool.run(`return JSON.stringify({ size: [editor.image.width ?? editor.image.naturalWidth, editor.image.height ?? editor.image.naturalHeight], ratio: devicePixelRatio })`)}`);

  // The text in it.
  await hand('place', example, ...full); await wait(900); await hand('keys', '%+s'); await wait(1000); await hand('drag', 300, 170, 1660, 700); await wait(400); is(await press('^Copy text$'), 'Copy text'); await wait(1800); await shot('4-text');

  // The whole thread, by itself.
  await hand('place', example, 240, 40, 1440, 860); await wait(1200);
  await hand('keys', '%+s'); await wait(1000); await hand('drag', 260, 100, 1640, 880); await wait(400); await shot('5-picked-to-scroll');
  is(await press('^Scroll$'), 'Scroll'); await wait(2600); await shot('6-scrolling');
  is(await tool.until(`document.getElementById('toast-text').textContent.includes('left for free') || !document.getElementById('offer').hidden`, 60000), 'the whole thread');
  await hand('place', app, ...full); await wait(9000); await shot('7-long');
  const snips = path.join(home, 'Snips'), made = readdirSync(snips).filter((one) => one.endsWith('.png') && !one.endsWith('-first.png')).sort().at(-1); copyFileSync(path.join(snips, made), path.join(said, 'long.png'));
  tool.close(); await quit();
} catch (error) { now.wrong++; say(`WRONG   stopped: ${error.stack}`); await shot('9-stopped'); }
await hand('taskbar', 'on');
say(now.wrong ? `${now.wrong} WRONG` : 'ALL RIGHT');
handRun.kill();
process.exit(now.wrong ? 1 : 0);

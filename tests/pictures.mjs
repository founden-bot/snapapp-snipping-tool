// The pictures of the website and the listings, taken on a real Windows 11 at 1920 x 1080 and 150 %, in the app itself.
// Nothing is drawn or put together: the page is an example, the snips of it are real ones made with a real mouse.
//   node tests/pictures.mjs <app folder> <hand.exe> <folder for the pictures>      with SNAPAPP_APP=snip and SNAPAPP_SNIP_SHOW_BAR=1
// SNAPAPP_SNIP_LANGUAGE=ja-JP takes them in Japanese, zh-TW in Traditional Chinese (all but the editor's, whose marks are placed on the English words).
import { spawn } from 'node:child_process';
import { copyFileSync, existsSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { env, said, scratch, home, wait, now, say, is, handRun, hand, find, start, quit, page } from './pc.mjs';

const shot = async (name) => { await wait(900); await hand('shot', path.join(said, `${name}.png`)); };
const press = async (name) => { const at = await find('', name, 'Button', 12000); if (at) await hand('click', at.x, at.y); return Boolean(at); };
const ja = process.env.SNAPAPP_SNIP_LANGUAGE === 'ja-JP', zh = process.env.SNAPAPP_SNIP_LANGUAGE === 'zh-TW';
// The hand reads its orders in the console's own characters, so Japanese and Chinese go to it as \uXXXX, which its patterns understand.
const plain = (text) => text.replace(/[^ -~]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`);
const words = ja ? { title: 'キッチンの改装', day: '^1月11日（月）$', copyText: '^文字をコピー$', scroll: '^スクロール$', left: '無料で使える長い画像の残り' }
  : zh ? { title: '廚房翻新', day: '^1月11日（一）$', copyText: '^複製文字$', scroll: '^捲動$', left: '剩餘的免費長圖' }
  : { title: 'Kitchen at number 12', day: '^Monday, January 11$', copyText: '^Copy text$', scroll: '^Scroll$', left: 'left for free' };
const example = plain(words.title), app = '^SnapApp Snipping Tool$', full = [-11, 0, 1942, 1091];
try {
  say(`        display: ${await hand('display', 1920, 1080)}, 150 %: ${await hand('scale', 2)}`); await wait(3000);
  const edge = ['C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe', 'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe'].find(existsSync);
  spawn(edge, ['--no-first-run', '--no-default-browser-check', `--user-data-dir=${path.join(scratch, 'edge')}`, `--app=file:///${path.resolve('tests/example.html').replaceAll('\\', '/')}${ja ? '?ja' : zh ? '?zh' : ''}`], { detached: true, stdio: 'ignore' });
  await find('', plain(words.day), undefined, 40000);
  await start(); let tool = await page();
  is(await tool.until(`document.body.dataset.view === 'home'`), 'opens');
  await hand('taskbar', 'off'); await wait(800);
  await hand('place', example, ...full); await wait(700); await hand('keys', '{ESC}'); await wait(700); // the start menu can come up as the taskbar goes
  await hand('place', app, ...full); await hand('move', 1900, 700); await shot('1-home');

  // A part of it, with what can be done with it.
  const part = [200, 180, 1660, 940];
  await hand('place', example, ...full); await wait(900); await hand('click', 60, 600); await wait(600);
  await hand('keys', '%+s'); await wait(1000); await hand('drag', 200, 180, 1660, 700); await hand('move', 1500, 960); await shot('2-picked');
  await hand('keys', '{ESC}'); await wait(300);
  if (!ja && !zh) {
    await hand('drag', ...part); await wait(500);
    is(await press('^Mark up$'), 'Mark up'); await wait(2500);
    is(await tool.until(`window.editor?.image && document.body.dataset.view === 'edit'`), 'the editor');
    await hand('place', app, ...full); await wait(900);
    await tool.run(`const e = window.editor, blue = '#0075de', red = '#e5342b'; e.setState({ ...e.getState(), shapes: [
      { id: 'a', kind: 'step', color: blue, size: 26, x: 62, y: 124 }, { id: 'b', kind: 'step', color: blue, size: 26, x: 62, y: 350 }, { id: 'c', kind: 'step', color: blue, size: 26, x: 62, y: 487 },
      { id: 'd', kind: 'redact', color: '#111827', size: 4, x: 515, y: 690, w: 136, h: 42, style: 'solid', filled: true },
      { id: 'e', kind: 'box', color: red, size: 5, x: 974, y: 560, w: 418, h: 66, filled: false }, { id: 'f', kind: 'arrow', color: red, size: 5, x1: 1180, y1: 408, x2: 1180, y2: 548 }, { id: 'g', kind: 'text', color: red, size: 36, x: 1036, y: 350, text: 'Tell the installer' }] })`);
    await shot('3-editor');
  }

  // The text in it.
  await hand('place', example, ...full); await wait(900); await hand('click', 60, 600); await hand('keys', '%+s'); await wait(1000); await hand('drag', 200, 180, 1660, 700); await wait(400); is(await press(plain(words.copyText)), 'Copy text'); await wait(1500); await shot('4-text');

  // The whole thread, by itself.
  await wait(3000); await hand('keys', '%+s'); await wait(1000); await hand('drag', 4, 44, 1898, 1066); await wait(400); await shot('5-picked-to-scroll');
  is(await press(plain(words.scroll)), 'Scroll'); await wait(1500); await hand('shot', path.join(said, '6-scrolling.png'));
  is(await tool.until(`document.getElementById('toast-text').textContent.includes('${words.left}') || !document.getElementById('offer').hidden`, 60000), 'the whole thread');
  // Once more as everyone has it, with the app's own bar kept out of the picture.
  tool.close(); await quit(); delete env.SNAPAPP_SNIP_SHOW_BAR; await start(); tool = await page(); await tool.until(`document.body.dataset.view === 'home'`);
  await hand('place', example, ...full); await wait(900); await hand('move', 60, 600); for (let i = 0; i < 6; i++) { await hand('wheel', 8); await wait(80); } await wait(900);
  await hand('keys', '%+s'); await wait(1000); await hand('drag', 4, 44, 1898, 1066); await wait(400); is(await press(plain(words.scroll)), 'Scroll');
  is(await tool.until(`document.getElementById('toast-text').textContent.includes('${words.left}')`, 60000), 'the whole thread, without the bar');
  await hand('place', app, ...full); await wait(9000); await shot('7-long');
  const snips = path.join(home, 'Snips'), made = readdirSync(snips).filter((one) => one.endsWith('.png') && !one.endsWith('-first.png')).sort().at(-1); copyFileSync(path.join(snips, made), path.join(said, 'long.png'));
  tool.close(); await quit();
} catch (error) { now.wrong++; say(`WRONG   stopped: ${error.stack}`); await shot('9-stopped'); }
await hand('taskbar', 'on');
say(now.wrong ? `${now.wrong} WRONG` : 'ALL RIGHT');
handRun.kill();
process.exit(now.wrong ? 1 : 0);

// The page of SnapApp Snipping Tool for Windows: how to snip and the settings, or a snip in the editor. The app around it
// takes the pictures (SnipWindow.cs) and gets every finished one back as a download: hand-copy goes to the clipboard,
// hand-text to Windows' own text recognition, hand-pdf becomes a PDF, and any other is a file the person names.
import { createAnnotator } from './editor.js';
import { licence } from './licence.js';
import { throughApp } from './site.js';
import { SITE, ACTIVATE, LICENSE, PRICES, PUBLIC_KEY, FOR, FREE_SCREENS, FREE_LONG } from './config.js';

const host = window.chrome.webview;
const read = window.fetch.bind(window); // the snips themselves, which the app serves
throughApp(host);
const language = new URLSearchParams(location.search).get('lang') || 'en';
const all = await (await read('words.json')).json(), words = { ...all.en, ...all[language] };
const t = (key, ...values) => (words[key] ?? key).replace(/\$([12])/g, (_, n) => values[n - 1] ?? '');
const $ = (id) => document.getElementById(id);
document.documentElement.lang = language.replace('_', '-');
for (const el of document.querySelectorAll('[data-t]')) el.textContent = t(el.dataset.t);

// ---------- Pro: the same licence as the Mac download, the extensions and the Steps Recorder ----------
const KEPT = 'snapapp-snip';
const local = () => JSON.parse(localStorage.getItem(KEPT) ?? '{}');
const keep = (values) => localStorage.setItem(KEPT, JSON.stringify({ ...local(), ...values }));
const { hasPro, getPro, prices } = licence({
  site: { url: SITE, activate: ACTIVATE, license: LICENSE, prices: PRICES, publicKey: PUBLIC_KEY, name: FOR },
  store: { get: async (names) => Object.fromEntries(names.map((name) => [name, local()[name]])), set: async (values) => keep(values) },
  allowed: async () => true, permit: async () => true,
  open: async (url) => { const to = new URL(url); to.searchParams.set('name', 'Windows PC'); host.postMessage({ t: 'open', url: to.href }); },
});
let pro = false, watching = null;
const left = () => Math.max(0, FREE_LONG - (local().long ?? 0));

async function showPro() {
  pro = await hasPro();
  $('pro-state').textContent = pro ? t('proOn') : t('freeLine', FREE_SCREENS);
  $('home-pro').hidden = pro;
}
async function openPro() {
  $('pro-body').textContent = t('proBody', FREE_SCREENS, FREE_LONG);
  $('pro-buy').hidden = $('pro-buy').disabled = false;
  $('pro-window').showModal();
  const now = await prices();
  $('pro-price').hidden = !now?.lifetime;
  if (now?.lifetime) $('pro-price').textContent = t('price', now.lifetime, now.monthly);
}
$('home-pro').onclick = $('offer-pro').onclick = openPro;
$('pro-close').onclick = () => $('pro-window').close();
$('pro-buy').onclick = async () => {
  if (!(await getPro(snip ? 'editor' : 'home'))) return;
  $('pro-body').textContent = t('proWaiting');
  $('pro-price').hidden = $('pro-buy').hidden = true;
  clearInterval(watching);
  const since = Date.now();
  watching = setInterval(async () => {
    if (Date.now() - since > 1_800_000) return clearInterval(watching);
    if (!(await hasPro({ fresh: true }))) return;
    clearInterval(watching);
    $('pro-window').close();
    await showPro();
    toast(t('proNow'));
    if (snip && shown === snip.first) await edit(snip.whole);
  }, 4000);
};

// ---------- the editor ----------
let snip = null, shown = null, editor = null, counted = false;
const view = (name) => { document.body.dataset.view = name; };
const screens = (rows) => (rows / snip.screen).toLocaleString(language.replace('_', '-'), { maximumFractionDigits: 1 });

/** Opens the snip. Of a long picture past the free length, once the free ones are used, its first screens. */
async function open(next) {
  snip = next; counted = false; drawn = null;
  view('edit');
  await showPro();
  const long = Boolean(snip.first) && !pro;
  await edit(long && !left() ? snip.first : snip.whole);
  if (snip.cut) toast(t('cutShort'), 12_000); // which matters more than how many are left
  else if (long && left()) toast(t('freeLeft', left()));
}

let drawn = null;
async function edit(address) {
  shown = address;
  $('offer').hidden = address !== snip.first;
  $('offer-text').textContent = address === snip.first ? t('longLine', screens(snip.rows), FREE_SCREENS) : '';
  drawn ??= editor && shownBefore === snip ? editor.getState() : null; shownBefore = snip;
  editor?.destroy();
  editor = createAnnotator($('editor'), null, { language: language.replace('_', '-'), theme: 'light', cancelButton: false, doneButton: false, tool: 'arrow', colors: ['#e5342b', '#0075de', '#12833c', '#f59e0b', '#111827', '#ffffff'] });
  window.editor = editor;
  try { await editor.load(await (await read(address)).blob()); } catch (error) { console.error(error); toast(t('fileFailed')); return; }
  // What was drawn on its first screens stays when the whole picture takes their place.
  if (drawn) { const state = editor.getState(); editor.setState({ ...drawn, width: state.width, height: state.height, crop: null }); drawn = null; }
  opened = null; wide = editor.stage.clientWidth;
  tall();
}
let shownBefore = null;

/** A tall picture opens at its top, as wide as it is, instead of whole and too small to read. */
function tall() {
  const stage = editor.stage, r = editor.shown();
  if (r.h / r.w < 1.6 || r.h <= stage.clientHeight) return false;
  const scale = Math.min(1, (stage.clientWidth - 56) / r.w);
  editor.view = { scale, x: (stage.clientWidth - r.w * scale) / 2 - r.x * scale, y: 20 - r.y * scale };
  editor.fitted = false;
  editor.bound();
  opened = { ...editor.view };
  return true;
}
// In a window of another size it opens again, or, once the person moved or zoomed it, keeps its middle in the middle.
let opened = null, wide = 0;
addEventListener('resize', () => {
  const now = editor?.image ? editor.stage.clientWidth : 0;
  if (now && !editor.fitted) {
    const at = editor.view;
    if (opened && ['x', 'y', 'scale'].every((one) => opened[one] === at[one])) tall() || editor.fit();
    else { at.x += (now - wide) / 2; editor.bound(); }
  }
  if (now) wide = now;
});

function give(blob, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60_000);
}
/** The picture as it stands, handed over once; the first time a longer one leaves the app it uses one of the free ones. */
async function hand(name, type = 'image/png') {
  for (const id of ['copy', 'save', 'text']) $(id).disabled = true;
  try {
    const blob = await editor.toBlob({ type, quality: 0.92 });
    if (snip.first && shown === snip.whole && !pro && !counted) { counted = true; keep({ long: (local().long ?? 0) + 1 }); }
    give(blob, name);
  } catch (error) { console.error(error); toast(t('fileFailed')); } finally { for (const id of ['copy', 'save', 'text']) $(id).disabled = false; }
}
$('copy').onclick = () => hand('hand-copy.png');
$('text').onclick = () => hand('hand-text.png');
const menu = (on) => { $('kinds').hidden = !on; $('save').setAttribute('aria-expanded', String(on)); if (on) $('kinds').firstElementChild.focus(); };
$('save').onclick = () => menu($('kinds').hidden);
$('kinds').onclick = ({ target }) => { const kind = target.dataset.kind; if (!kind) return; menu(false); hand(kind === 'pdf' ? `hand-pdf-${snip.name}.png` : `${snip.name}.${kind}`, kind === 'jpg' ? 'image/jpeg' : 'image/png'); };
$('kinds').onkeydown = (event) => {
  const items = [...$('kinds').children], at = items.indexOf(document.activeElement), by = { ArrowDown: 1, ArrowUp: -1 }[event.key];
  if (by) { event.preventDefault(); items.at((at + by) % items.length).focus(); }
};
addEventListener('pointerdown', ({ target }) => { if (!$('kinds').hidden && !target.closest('.menu')) menu(false); });
addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !$('kinds').hidden) { menu(false); $('save').focus(); return; }
  if (document.body.dataset.view !== 'edit' || !event.ctrlKey || event.altKey || event.shiftKey || $('pro-window').open) return;
  const typing = event.composedPath()[0]?.matches?.('textarea, input');
  if (event.key === 's') { event.preventDefault(); hand(`${snip.name}.png`); }
  else if (event.key === 'c' && !typing && !editor.selected) { event.preventDefault(); hand('hand-copy.png'); }
  else if (event.key === 'n') { event.preventDefault(); host.postMessage({ t: 'new' }); }
});

// ---------- the first screen ----------
$('again').onclick = $('snip').onclick = () => host.postMessage({ t: 'new' });
$('home').onclick = () => { host.postMessage({ t: 'home' }); snip = null; view('home'); };
$('shortcut').onchange = ({ target }) => host.postMessage({ t: 'shortcut', id: target.value });
$('start').onchange = ({ target }) => host.postMessage({ t: 'start', on: target.checked });
function home({ shortcut, shortcuts, taken, start, startShown, busy }) {
  const [before, after] = t('homeLine', '\u0000').split('\u0000'), key = document.createElement('kbd');
  key.textContent = shortcut;
  $('lead').replaceChildren(before, key, after ?? '');
  $('shortcut').replaceChildren(...shortcuts.map((id) => new Option(id, id, false, id === shortcut)));
  $('taken').hidden = !taken;
  $('start').checked = start;
  $('start-line').hidden = !startShown;
  if (!snip && !busy) view('home');
}

let toastTimer;
function toast(text, stays = 3500) {
  clearTimeout(toastTimer);
  $('toast-text').textContent = text;
  $('toast').hidden = false;
  toastTimer = setTimeout(() => { $('toast').hidden = true; }, stays);
}

host.addEventListener('message', ({ data }) => {
  if (data.t === 'snip') open(data);
  else if (data.t === 'home') home(data);
  else if (['copied', 'saved', 'textCopied', 'noText', 'noReader', 'fileFailed'].includes(data.t)) toast(t(data.t));
});
document.addEventListener('visibilitychange', () => { if (!document.hidden && !pro) showPro(); });
await showPro();
host.postMessage({ t: 'ready' });

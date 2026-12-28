// Puts SnapApp Snipping Tool for Windows together: its page, its words, the editor, the joining core and the icons, laid
// out as GitHub needs them to build it.
//
//   node apps/app/snip-windows/scripts/build.mjs [folder]     folder: where the whole source is laid out for GitHub
//
// Sources of truth, read here and never copied by hand:
//   ../../steps-windows/src/shared, web/site.js   what SnapApp's apps for Windows share, and tests/Hand.cs, their test hand
//   ../../annotate/src                            the editor (SnapApp Annotate)
//   ../../steps-extension/src, strings.json       the look, the licence, and the words of the Pro window
//   ../../native/android/core, native/bridge.cpp  the joining core, the Android app's too: built here (native.sh), so GitHub gets
//                                                 the finished snaplong.dll and not its source
//   ../../../shared/data/billing-plans.json       what is free, the licence's public key and paths
//   ../../public/brand/icon.svg                   the brand mark
import { readFile, writeFile, mkdir, rm, cp, readdir } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { pictures } from '../../steps-windows/scripts/pictures.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const app = path.join(root, '..'), steps = path.join(app, 'steps-windows'), extension = path.join(app, 'steps-extension');
const esbuild = createRequire(path.join(app, '..', '..', 'engine', 'package.json'))('esbuild'); // the studio's, on this Mac anyway
const json = async (file) => JSON.parse(await readFile(file, 'utf8'));
const out = process.argv[2] ?? path.join(app, '..', '..', '.attachments', 'snip-windows', 'source');
const web = path.join(out, 'web');
const errors = [];

await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
for (const part of (await readdir(root)).filter((name) => !name.startsWith('.DS') && name !== 'native')) await cp(path.join(root, part), path.join(out, part), { recursive: true });
await cp(path.join(steps, 'src', 'shared'), path.join(out, 'src', 'shared'), { recursive: true });
const core = path.join(app, '..', '..', '.attachments', 'snip-windows', 'native');
execFileSync('zsh', [path.join(root, 'scripts', 'native.sh'), core], { stdio: ['ignore', 'ignore', 'inherit'] });
await cp(core, path.join(out, 'native', 'out'), { recursive: true });
await rm(path.join(out, 'scripts', 'native.sh'));
for (const file of ['Hand.cs', 'Hand.csproj', 'pc.mjs']) await cp(path.join(steps, 'tests', file), path.join(out, 'tests', file));
for (const file of ['release.sh', 'installer.ps1']) await cp(path.join(steps, 'scripts', file), path.join(out, 'scripts', file));
await cp(path.join(steps, 'web', 'site.js'), path.join(web, 'site.js'));
for (const file of ['page.css', 'licence.js']) await cp(path.join(extension, 'src', file), path.join(web, file));

// The editor. Its SnapApp mark is for other people's products: in SnapApp's own app the brand is on the window already.
await esbuild.build({
  entryPoints: [path.join(app, 'annotate', 'src', 'index.ts')], outfile: path.join(web, 'editor.js'), bundle: true, format: 'esm', target: 'chrome120', legalComments: 'none', logLevel: 'warning',
  plugins: [{ name: 'own', setup(build) { build.onLoad({ filter: /annotate\/src\/license\.ts$/ }, () => ({ contents: 'export const readLicense = () => ({ id: "own", plan: "studio", at: "" }); export const verifyLicense = async () => readLicense();', loader: 'ts' })); } }],
});

// Words.
const { _doc, ...own } = await json(path.join(root, 'strings.json'));
const guides = await json(path.join(extension, 'strings.json')), windows = await json(path.join(steps, 'strings.windows.json'));
const SHARED = ['proTitle', 'price', 'getPro', 'notNow', 'proWaiting', 'proNow', 'proOn', 'fileFailed'];
const sources = [await readFile(path.join(web, 'snip.html'), 'utf8'), await readFile(path.join(web, 'snip.js'), 'utf8'),
  ...await Promise.all((await readdir(path.join(root, 'src'))).filter((f) => f.endsWith('.cs') && f !== 'SelfTest.cs').map((f) => readFile(path.join(root, 'src', f), 'utf8')))].join('\n');
const words = {};
for (const locale of Object.keys(guides).filter((key) => key !== '_doc')) {
  if (!own[locale]) { errors.push(`strings.json lacks ${locale}`); continue; }
  words[locale] = { ...own[locale], ...Object.fromEntries(SHARED.map((key) => [key, windows[locale][key] ?? guides[locale][key]])) };
  for (const [key, text] of Object.entries(words.en)) {
    const said = words[locale][key];
    if (!said) errors.push(`${locale} lacks ${key}`);
    else if ((said.match(/\$[12]/g) ?? []).sort().join() !== (text.match(/\$[12]/g) ?? []).sort().join()) errors.push(`${locale} ${key}: other values than English`);
    else if (/\u2014/.test(said)) errors.push(`${locale} ${key}: a long dash`);
  }
}
for (const key of Object.keys(words.en)) if (!new RegExp(`['"]${key}['"]`).test(sources)) errors.push(`nothing uses ${key}`);
await writeFile(path.join(web, 'words.json'), `${JSON.stringify(words, null, 1)}\n`);

const plans = await json(path.join(app, '..', 'shared', 'data', 'billing-plans.json'));
await writeFile(path.join(web, 'free.json'), `${JSON.stringify({ screens: plans.windowsSnip.freeScreens })}\n`);
await writeFile(path.join(web, 'config.js'), `// Written by scripts/build.mjs from the site's own price list.
export const SITE = 'https://snapapp.im';
export const ACTIVATE = ${JSON.stringify(plans.desktop.activatePath)};
export const LICENSE = ${JSON.stringify(plans.desktop.licensePath)};
export const PRICES = '/api/desktop/prices';
export const PUBLIC_KEY = ${JSON.stringify(plans.desktop.licensePublicKey)};
export const FOR = 'snip-windows';
export const FREE_SCREENS = ${plans.windowsSnip.freeScreens};
export const FREE_LONG = ${plans.windowsSnip.freeLong};
`);
errors.push(...await pictures(out, web));

if (errors.length) { console.error([...new Set(errors)].join('\n')); process.exit(1); }
console.log(`${out}: ${Object.keys(words).length} languages, ${Object.keys(words.en).length} words each`);

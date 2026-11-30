// Builds www/, the folder Capacitor puts inside the Android and iOS apps.
//
// 1. Copies the web app from web/ (the same files as the published artifact).
// 2. Replaces the Google Fonts links with fonts bundled in the app, so the app works with no internet.
// 3. Adds native/native.js, which gives the app file saving through the system share sheet.
//
// Usage: node scripts/build-www.mjs
import { cpSync, rmSync, mkdirSync, readFileSync, writeFileSync, copyFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const web = join(root, 'web'), www = join(root, 'www');

rmSync(www, { recursive: true, force: true });
cpSync(web, www, { recursive: true });

// fonts: Arabic and Latin subsets of every weight the app uses
const FONTS = [
  { family: 'Readex Pro', pkg: 'readex-pro', weights: [300, 400, 500, 600, 700], subsets: ['arabic', 'latin'] },
  { family: 'Aref Ruqaa', pkg: 'aref-ruqaa', weights: [400, 700], subsets: ['arabic', 'latin'] },
  { family: 'Amiri', pkg: 'amiri', weights: [400, 700], subsets: ['arabic', 'latin'] }
];
const RANGES = {
  arabic: 'U+0600-06FF,U+0750-077F,U+0870-088E,U+0890-0891,U+0897-08E1,U+08E3-08FF,U+200C-200E,U+2010-2011,U+204F,U+2E41,U+FB50-FDFF,U+FE70-FE74,U+FE76-FEFC',
  latin: 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD'
};
mkdirSync(join(www, 'fonts'), { recursive: true });
let css = '/* fonts bundled with the app (from @fontsource), so nothing is loaded from the internet */\n';
for (const f of FONTS) for (const w of f.weights) for (const s of f.subsets) {
  const file = `${f.pkg}-${s}-${w}-normal.woff2`, src = join(root, 'node_modules', '@fontsource', f.pkg, 'files', file);
  if (!existsSync(src)) continue;
  copyFileSync(src, join(www, 'fonts', file));
  css += `@font-face{font-family:'${f.family}';font-style:normal;font-weight:${w};font-display:swap;src:url(${file}) format('woff2');unicode-range:${RANGES[s]}}\n`;
}
writeFileSync(join(www, 'fonts', 'fonts.css'), css);

// index.html: local fonts instead of Google Fonts, and the native bridge before the app's scripts
mkdirSync(join(www, 'native'), { recursive: true });
copyFileSync(join(root, 'native', 'native.js'), join(www, 'native', 'native.js'));
let html = readFileSync(join(www, 'index.html'), 'utf8');
const before = html;
html = html.replace(/<link rel="preconnect" href="https:\/\/fonts\.googleapis\.com">\n?/, '')
  .replace(/<link rel="stylesheet" href="https:\/\/fonts\.googleapis\.com[^>]*>/, '<link rel="stylesheet" href="fonts/fonts.css">')
  .replace('<link rel="stylesheet" href="css/app.css">', '<link rel="stylesheet" href="css/app.css">\n<script src="native/native.js"></script>');
if (html === before || /fonts\.googleapis/.test(html) || !html.includes('native/native.js')) {
  console.error('build-www: index.html did not have the expected font and stylesheet links; check web/index.html');
  process.exit(1);
}
writeFileSync(join(www, 'index.html'), html);
console.log('www/ ready:', FONTS.length, 'font families bundled, native bridge added');

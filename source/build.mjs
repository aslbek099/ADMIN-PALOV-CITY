// src/ papkasidan bitta public/index.html yig'adi: npm run build
import * as esbuild from 'esbuild';
import fs from 'fs';
import { MENU } from './src/data.js';

const font = (fam, file, weight, style, range) => `@font-face{font-family:'${fam}';font-weight:${weight};font-style:${style};font-display:swap;src:url(data:font/woff2;base64,${fs.readFileSync(`node_modules/@fontsource/${file}`).toString('base64')}) format('woff2');unicode-range:${range}}`;
const R = { latin: 'U+0000-00FF,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2212', 'latin-ext': 'U+0100-02BA' };
let fonts = '';
for (const s of ['latin', 'latin-ext']) {
  for (const [w, st] of [[500, 'italic'], [600, 'normal'], [700, 'normal']]) fonts += font('Cormorant Garamond', `cormorant-garamond/files/cormorant-garamond-${s}-${w}-${st}.woff2`, w, st, R[s]);
  for (const w of [400, 700]) fonts += font('Manrope', `manrope/files/manrope-${s}-${w}-normal.woff2`, w, 'normal', R[s]);
}
const out = await esbuild.build({ entryPoints: ['src/main.jsx'], bundle: true, minify: true, write: false, format: 'iife', jsx: 'automatic', loader: { '.webp': 'dataurl' }, define: { 'process.env.NODE_ENV': '"production"' }, legalComments: 'none' });
const css = (await esbuild.transform(fs.readFileSync('src/style.css', 'utf8'), { loader: 'css', minify: true })).code;
const js = out.outputFiles[0].text.replace(/<\/script/g, '<\\/script');
fs.mkdirSync('public', { recursive: true });
fs.writeFileSync('public/index.html', `<!doctype html>
<html lang="uz" data-theme="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="icon" href="data:image/webp;base64,${fs.readFileSync('src/logo.webp').toString('base64')}">
<meta name="theme-color" content="#0d0a08">
<title>ADMIN PALOV CITY — Urganchdagi milliy palov restorani</title>
<meta name="description" content="Haqiqiy o‘zbek palovining betakror ta’mi. Menyu, buyurtma va stol band qilish. Urganch, Xorazm. +998 88 604 77 70">
<style>${fonts}${css}</style>
</head>
<body>
<div id="root"></div>
<script>${js}</script>
</body>
</html>`);
fs.writeFileSync('public/sample-menu.json', JSON.stringify(MENU));
console.log('public/index.html', (fs.statSync('public/index.html').size / 1024 | 0) + ' KB');

import { build } from 'esbuild'
import { readFileSync, writeFileSync } from 'node:fs'
const result = await build({entryPoints:['game.js'], bundle:true, minify:true, write:false})
const font = readFileSync(new URL('./files/barlow-condensed-latin-800-italic.woff2',import.meta.resolve('@fontsource/barlow-condensed')), 'base64')
const page = readFileSync('page','utf8').replace('MENU_CSS',()=>readFileSync('menu.css','utf8'))
writeFileSync('index.html',page.replace('FONT',font).replace('GAME',()=>result.outputFiles[0].text))

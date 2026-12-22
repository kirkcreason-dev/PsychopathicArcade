// Embed the library and presentation layers in the same offline file as the engines.
import {readFile, readdir, writeFile} from 'node:fs/promises';

const file = name => new URL('../' + name, import.meta.url);
const read = name => readFile(file(name), 'utf8');
const target = 'public/game.html';
const original = await read(target);
let html = original;
const art = 'assets/midway/';
const styles = [], scripts = [];
for (const [filename, family, weight] of [['anton','Anton',400],['barlow-condensed','Barlow Condensed',700]]) {
  const license = await read(art + filename + '-LICENSE.txt');
  const font = await readFile(file(art + filename + '.woff2'), 'base64');
  styles.push('/* ' + license.trim() + ' */',
    "@font-face{font-family:'" + family + "';font-weight:" + weight + ";font-display:swap;src:url(data:font/woff2;base64," + font + ") format('woff2')}");
}
for (const filename of (await readdir(file(art))).sort()) {
  if (!filename.endsWith('.webp')) continue;
  const id = filename.slice(0,-5);
  const selector = id === 'marquee' ? '#marquee' : '.mid-poster[data-cover="'+id+'"]';
  const data = await readFile(file(art+filename), 'base64');
  styles.push(selector+'{background-image:url(data:image/webp;base64,'+data+')}');
}
for (const part of ['midway','midway-action','midway-tables']) {
  styles.push((await read('games/'+part+'.css')).trim());
  scripts.push('<script>\n'+(await read('games/'+part+'.js')).trim()+'\n</script>');
}
function embed(open, close, anchor, content) {
  const a=html.indexOf(open);
  const b=html.indexOf(close);
  const point=anchor==='</style>'?html.indexOf(anchor):html.lastIndexOf(anchor);
  if (point<0 || (a<0)!==(b<0) || b<a) throw new Error('Missing or damaged '+open);
  const block=open+'\n'+content.join('\n')+'\n'+close;
  html=a<0 ? html.slice(0,point)+block+'\n'+html.slice(point)
    : html.slice(0,a)+block+html.slice(b+close.length);
}
embed('/* MIDWAY STYLE START */','/* MIDWAY STYLE END */','</style>',styles);
embed('<!-- MIDWAY SCRIPTS START -->','<!-- MIDWAY SCRIPTS END -->','</body>',scripts);
if (process.argv.includes('--check')) {
  if (html!==original) throw new Error('Run node scripts/sync-midway.mjs to refresh the arcade.');
  console.log('Arcade library, fonts, posters and game presentation verified.');
} else if (html!==original) await writeFile(file(target),html);

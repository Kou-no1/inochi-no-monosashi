// Only the shareable local copy is bundled. The web application runs from source.
import { writeFileSync, readFileSync, readdirSync } from 'node:fs';
const read = file => readFileSync(new URL('../'+file,import.meta.url),'utf8');
const data = Object.fromEntries(['growth','compare','animals'].map(k=>[k,JSON.parse(read('data/'+k+'.json'))]));
const folder=new URL('../assets/illust/',import.meta.url);
data.illust=Object.fromEntries(readdirSync(folder).filter(name=>name.endsWith('.webp')).map(name=>[
  name.slice(0,-5),'data:image/webp;base64,'+readFileSync(new URL(name,folder)).toString('base64')
]));
const code = ['time-scale','state','art','specimens','animal-art','scene','atlas','guide','animals','app'].map(file=>{
  const src = read('assets/'+file+'.js');
  return src.replace(/^import \{[^\n]+\} from '[^']+';$/gm,'').replace(/^export /gm,'');
}).join('\n');
const root = read('index.html')
 .replace(/<link rel="manifest".*?>/,'')
 .replaceAll('./assets/mark.svg','data:image/svg+xml;base64,'+Buffer.from(read('assets/mark.svg')).toString('base64'))
 .replace('<link rel="stylesheet" href="./assets/style.css">',()=>'<style>'+read('assets/style.css')+'</style>')
 .replace('<script type="module" src="./assets/app.js"></script>',()=>'<script type="module">\nwindow.INLINE_DATA = '+
    JSON.stringify(data).replaceAll('<','\\u003c')+';\n'+code+'\n</script>');
writeFileSync(process.argv[2]||'../inochi-no-monosashi.html',root);

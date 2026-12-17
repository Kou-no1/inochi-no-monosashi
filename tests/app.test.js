import test from 'node:test';
import { strict as assert } from 'node:assert';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { openState, STORAGE_KEY } from '../assets/state.js';
import { activeStops, frameAt } from '../assets/time-scale.js';
import { guideHTML } from '../assets/guide.js';
import { sceneArt } from '../assets/scene.js';
import { animalStages } from '../assets/animals.js';
import { animalArt } from '../assets/animal-art.js';

const read = name => readFileSync(new URL('../'+name,import.meta.url),'utf8');
const growth=JSON.parse(read('data/growth.json'));
const animals=JSON.parse(read('data/animals.json'));
const stops=activeStops(growth);
const comparison=JSON.parse(read('data/compare.json'));

test('教科書 p.122・124・125・130 と名古屋市科学館 L459 で照合した週、長さ、体重。欠測を補わない',()=>{
  assert.deepEqual(stops.map(p=>[p.week,p.lengthCm,p.weightG,p.checked]),[
    [0,.014,null,true],[4,.4,.01,true],[8,3,1,true],[16,22,140,true],
    [20,30,null,true],[24,35,800,true],[36,45,2700,true],[38,50,3000,true]
  ]);
  assert.equal(stops.at(-1).days,266);
  assert.equal(frameAt(stops,[],0).lengthText,'約0.14mm');
  assert.match(guideHTML(growth,comparison),/p.122 の卵の直径を、受精卵の大きさとして使用（オーナー判断）/);
  assert.equal(frameAt(stops,[],4).lengthText,'約0.4cm');
  assert.equal(frameAt(stops,[],20).weightText,'');
  assert.equal(frameAt(stops,[],38).weightText,'約3000g');
  assert.equal(frameAt(stops,[],38).lengthText,'約50cm');
});
test('先生画面も未照合の値・欠測を表示しない。資料名をエスケープする',()=>{
  const invalid=growth.map(p=>({...p,checked:false,lengthCm:777,weightG:888}));
  const html=guideHTML(invalid,comparison);
  assert.doesNotMatch(html,/777|888|約38週|266日/);
  const verified=guideHTML(growth.map(p=>({...p,source:'<a href="#">a</a>'})),comparison);
  assert.match(verified,/&lt;a/);
  assert.doesNotMatch(verified,/<a href/);
});
test('端末内の保存形式、再開、破損・旧版・将来版・保存拒否の保護',()=>{
  assert.equal(STORAGE_KEY,'manabitane.inochi-monosashi.v1');
  let raw=null;
  const storage={ getItem:key=>{assert.equal(key,STORAGE_KEY);return raw}, setItem:(key,v)=>{assert.equal(key,STORAGE_KEY);raw=v} };
  const normal=openState(()=>storage);
  normal.save(16);
  assert.deepEqual(JSON.parse(raw),{v:1,week:16,cards:[],pins:[],seenIntro:true});
  assert.equal(openState(()=>storage).resume,16);
  for(const value of ['{','null','{"v":0}','{"v":2}',raw.replace('16','99'),raw.replace('[]','null')]){
    raw=value;
    const state=openState(()=>storage);
    assert.equal(state.resume,null);state.save(4);
    assert.equal(raw,value);
  }
  assert.doesNotThrow(()=>openState(()=>{throw new Error()}).save(8));
  raw=null;
  const a=openState(()=>storage), b=openState(()=>storage);
  a.save(8);b.save(20);assert.equal(JSON.parse(raw).week,8);
});
test('どの時点でも静止画で学べて、養分と戻る粒は逆方向',()=>{
  for(let w=0;w<=38;w+=.25){
    const f=frameAt(stops,comparison,w);
    const html=sceneArt(f,w,stops,'',new Set(['cord']),true);
    assert.doesNotMatch(html,/NaN|undefined|animateMotion/);
    if(w>=4 && w<38)assert.equal(html.match(/class="direction"/g).length,2);
    if(f.lengthMM===null)assert.doesNotMatch(html,/id="ruler"/);
  }
});
test('動物4種とメダカの成長7場面を用意し、児童の発言を期間に使わない',()=>{
  assert.deepEqual(animals.map(p=>p.id),['medaka','mouse','beluga','orangutan']);
  for(const p of animals){
    assert.ok(p.source && p.checked===true);
    assert.ok(p.food && p.place && p.navel && animalArt(p.id));
  }
  assert.ok(!Object.hasOwn(animals[0],'exampleWeeks'));
  assert.doesNotMatch(read('assets/animals.js'), /exampleWeeks|かえるまで|週間/);
  for(const phase of ['egg','eye','fry'])assert.ok(animalArt('medaka-'+phase));
});
test('動物の7場面を動物別に描き、未照合の期間や重さを追加しない',()=>{
  for(const {id} of animals){
    const phases=animalStages(id);
    assert.equal(phases.length,7);
    if(id!=='medaka')assert.doesNotMatch(phases[4][1],/見える/);
    assert.equal(new Set(phases.map(([,title])=>title)).size,7);
    for(const [key] of phases)if(key!=='cell')assert.ok(animalArt(key),key);
    if(id!=='medaka')assert.deepEqual(phases.map(([drawing])=>drawing),['cell','two','many','hollow',id+'-shape',id+'-womb',id]);
    assert.doesNotMatch(phases.map(([,label])=>label).join(''),/[0-9０-９]/);
    if(id!=='medaka')assert.match(animalArt(id+'-womb'),/radialGradient/);
  }
});
test('図鑑はイラストのみ。実写のボタンや準備中の枠を置かない',()=>{
  assert.doesNotMatch(read('assets/atlas.js'),/写真|準備中|photoStatus/);
});
const filesIn=dir=>readdirSync(dir,{withFileTypes:true}).filter(entry=>entry.isFile()).map(entry=>dir+'/'+entry.name);
test('画面文言・素材の棚卸し。過程の描写、個人入力、実写、外部取得なし',()=>{
  const source=['index.html',...filesIn('assets'),...readdirSync('data').map(p=>'data/'+p)].map(read).join('\n');
  assert.doesNotMatch(source,/精子|卵子|性交|きみのお母さん|母子手帳|生年月日|あなたの名前|自分の家族|あなたの家族|ランキング|<textarea|\.(jpeg|jpg|png|gif)|https:\/\//);
  for(const input of source.match(/<input [^>]+>/g))assert.match(input,/type="range"/);
});
test('Service Worker は版ごとに教材・データ・図をすべて登録',()=>{
  const src=read('sw.js');assert.match(src,/v0\.1\.0-/);
  for(const path of ['index.html','manifest.webmanifest',...['assets','data'].flatMap(filesIn)]){
    assert.ok(src.includes("'./"+path+"'"),path);
  }
});
test('実データ全153位置のうち確認できた時期にだけ文字の数値が付く',()=>{
  const approved=[0,4,8,16,20,24,36,38];
  for(let w=0;w<=38;w+=.25) {
    const f=frameAt(stops,comparison,w);
    assert.equal(!!f.weekText,approved.includes(w));
    assert.equal(!!f.lengthText,approved.includes(w));
    assert.equal(!!f.weightText,[4,8,16,24,36,38].includes(w));
    if(!approved.includes(w))assert.doesNotMatch(sceneArt(f,w,stops,'',new Set(),true),/\d+(mm|cm)<\/tspan>/);
  }
});
import { cardData } from '../assets/atlas.js';
import { places } from '../assets/scene.js';

test('成長8枚・つくり4枚の説明の上限と照合ページ',()=>{
  assert.equal(growth.length,8);
  growth.forEach((row,i)=>{
    assert.ok(row.caption && [...row.caption].length<=40);
    assert.ok(row.source.includes('p.'+[122,124,124,124,125,125,125,130][i]));
  });
  assert.equal(Object.keys(places).length,4);
  for(const part of Object.values(places))assert.ok(part.description && [...part.description].length<=60);
});
test('図鑑に未照合の数値や体重の欠測を出さない',()=>{
  for(const changes of [{source:''},{checked:false},{checked:'true'}]){
    const rows=growth.map(row=>({...row,...changes}));
    for(const row of rows)assert.deepEqual(cardData(rows,row),{when:'',values:'',caption:''});
  }
  assert.equal(cardData(stops,stops[4]).values,'約30cm');
  assert.equal(cardData(stops,stops[7]).values,'約50cm　約3000g');
});
test('図鑑は重複せず復元でき、おわる操作でもカードと既存のピンを保つ',()=>{
  let raw=JSON.stringify({v:1,week:0,cards:[],pins:[1],seenIntro:false});
  const storage=()=>({getItem:()=>raw,setItem:(_,v)=>raw=v});
  const a=openState(storage);
  a.cards.add('egg').add('move').add('cord').add('move');a.save(24);
  const b=openState(storage);
  assert.equal(b.resume,24);
  assert.deepEqual([...b.cards],['egg','move','cord']);
  b.save(0,false);
  assert.deepEqual(openState(storage).cards,a.cards);
  assert.deepEqual(JSON.parse(raw).pins,[1]);
});

test('図鑑の想像図9点をWebPでそろえ、初回キャッシュから除外',()=>{
  const expected=['birth','egg','parts','week04','week08','week16','week20','week24','week36'];
  assert.deepEqual(filesIn('assets/illust').sort(),expected.map(n=>'assets/illust/'+n+'.webp'));
  for(const path of filesIn('assets/illust')){
    const url=new URL('../'+path,import.meta.url);
    assert.ok(statSync(url).size<=200*1024);
    assert.equal(readFileSync(url).toString('ascii',8,12),'WEBP');
  }
  assert.doesNotMatch(read('sw.js').split('self.addEventListener')[0],/illust/);
});

test('図鑑の16週・20週にも想像図の説明がある',()=>{
  for(const path of ['README.md','assets/guide.js']){
    assert.match(read(path),/図鑑の16週・20週[^。]*AIで作った想像図/);
  }
  for(const path of ['README.md','index.html',...filesIn('assets'),...filesIn('data')]){
    assert.ok(!read(path).includes('AIで作った'+'模式図'),path);
  }
});

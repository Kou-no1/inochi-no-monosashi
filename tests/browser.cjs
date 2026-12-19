// Optional: set CHROME_PATH for an existing Chromium installation.
// SCREEN_DIR is outside the project. Captures are not tracked.
const { chromium } = require('playwright');
const fs=require('node:fs');
const assert=require('node:assert/strict');
const path=require('node:path');
const http=require('node:http');
const { pathToFileURL }=require('node:url');
const home=path.resolve(__dirname,'..');
const storageKey='manabitane.inochi-monosashi.v1';
const shots=process.env.SCREEN_DIR;
const types={webp:'image/webp',js:'text/javascript',json:'application/json',webmanifest:'application/manifest+json',html:'text/html',css:'text/css',svg:'image/svg+xml'};
let release='';
const server=http.createServer((req,res)=>{
  let uri=new URL(req.url,'http://localhost').pathname;
  if(uri==='/inochi/')uri+='index.html';
  if(!uri.startsWith('/inochi/'))return res.writeHead(404).end();
  const name=uri.slice(8);
  const ext=path.extname(name).slice(1);
  if(!types[ext] || !fs.existsSync(path.join(home,name)))return res.writeHead(404).end();
  res.setHeader('Content-Type',types[ext]+'; charset=utf-8');
  const old=release==='6' && process.env.OLD_RELEASE_DIR;
  let body=fs.readFileSync(path.join(old||home,name));
  if(release){
    res.setHeader('Cache-Control','no-store');
    if(name==='index.html')body=body.toString().replace('<html ', '<html data-release="'+release+'" ');
    if(release==='6' && !old && name==='assets/app.js')body="navigator.serviceWorker.register('./sw.js')";
    if(name==='sw.js' && !old){
      body=body.toString().replace(/v0\.1\.0-\d+/,'v0.1.0-'+release);
      if(release==='6')body=body.replace('await self.skipWaiting();','');
    }
  }
  res.end(body);
});
const errors=[], delays=[];
const sizes=[[320,640],[360,740],[390,844],[430,932],[768,1024],[1280,800]];
function observe(p){
  p.setDefaultTimeout(4500);
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  p.on('pageerror',e=>errors.push(e.message));
}
async function layout(p,step,full=false){
  const r=await p.evaluate(()=>{
    const small=[...document.querySelectorAll('button,a,input')].filter(x=>x.offsetWidth&&
      (x.offsetWidth<48||x.offsetHeight<48)).map(x=>x.id||x.innerText);
    return {width:document.documentElement.scrollWidth,height:document.documentElement.scrollHeight,
      screen:innerWidth,limit:innerHeight,small};
  });
  assert.deepEqual(r.small,[],step+' / '+r.screen);
  assert.ok(r.width<=r.screen,step+JSON.stringify(r));
  if(full)assert.ok(r.height<=r.limit+1,step+' '+JSON.stringify(r));
}
async function screenshot(p,label){
  if(!shots || p.url().startsWith('file:') || ![390,768,1280].includes(p.viewportSize().width))return;
  fs.mkdirSync(shots,{recursive:true});
  await p.screenshot({path:path.join(shots,label+'-'+p.viewportSize().width+'.png'),fullPage:true,animations:'disabled'});
}
const value=(p,selector)=>p.locator(selector).textContent();
const hidden=(p,selector)=>p.locator(selector).isHidden();
async function checkView(browser,base,width,height){
  const p=await browser.newPage({viewport:{width,height},hasTouch:true,serviceWorkers:'block',locale:'ja-JP'});
  observe(p);
  await p.goto(base);
  const click=selector=>p.locator(selector).tap();
  await p.locator('#peek').waitFor();
  await layout(p,'start',true);
  assert.equal(await p.locator('#catch').getAttribute('aria-label'),'はじまりは、約0.14mm。');
  await screenshot(p,'01-start');
  assert.ok(await hidden(p,'#play'));
  assert.equal(await p.locator('nav button:visible').count(),3);
  await click('#peek');
  assert.match(await value(p,'#event'),/受精卵/);
  assert.equal(await value(p,'#length'),'大きさ 約0.14mm');
  await layout(p,'egg',width>=390);
  await screenshot(p,'02-egg');
  const rows=[[4,.4,.01],[8,3,1],[16,22,140],[20,30,null],[24,35,800],[36,45,2700],[38,50,3000]];
  for (const [w,h,g] of rows){
    await click('#next');
    assert.equal(await value(p,'#week'),'約'+w+'週');
    assert.equal(await value(p,'#length'),h===null?'':(w>=16?'体をのばすと 約':'大きさ 約')+h+'cm');
    assert.equal(await value(p,'#weightText'),g===null?'':'重さ 約'+g+'g');
    await layout(p,'step'+w,width>=390);
    if(h!==null){
      const ruler=await p.evaluate(()=>{
        const marks=[...document.querySelectorAll('#ruler line')];
        const positions=marks.map(m=>m.getBoundingClientRect().top);
        const span=document.querySelector('#ruler path').getBoundingClientRect().height;
        return {gaps:positions.slice(1).map((y,i)=>positions[i]-y),span,
          label:document.querySelector('#ruler tspan').textContent};
      });
      assert.match(ruler.label,/^[0-9.]+(mm|cm)$/);
      const mm=parseFloat(ruler.label)*(ruler.label.endsWith('cm')?10:1);
      assert.ok(ruler.gaps.length);
      for(const gap of ruler.gaps){
        assert.ok(gap>=8, width+'px / week '+w+' gap '+gap);
        assert.ok(Math.abs(gap/ruler.span*h*10-mm)<.001, JSON.stringify(ruler));
      }
    }
    if(w===4)await screenshot(p,'03-heart');
    if(w===16||w===20)await screenshot(p,'dial-'+w);
    if(w===24){
      await screenshot(p,'04-window');
      if(width===390) {
        await click('.lens[data-key="cord"]');
        assert.equal(await p.locator('.particle').count(),8);
        assert.match(await value(p,'#observation'),/へそのお/);
        await screenshot(p,'05-flow');
        await click('.finding[data-key="placenta"]');
        await click('.lens[data-key="water"]');
        assert.ok(await p.locator('#understand').isVisible());
        await screenshot(p,'06-naming');
        await click('#more');
        await click('.lens[data-key="uterus"]');
        assert.equal(await p.locator('.finding.done').count(),4);
        await layout(p,'4 discoveries',true);
      }
    }
  }
  assert.equal(await p.locator('#observation').getAttribute('aria-label'),'大きさは 一人一人 ちがうよ');
  assert.equal(await p.locator('#bridge').getAttribute('aria-label'),
    'ものさしで 約50cmを はかってみよう。水を入れたボトルで 約3000gを 持ってみよう');
  await screenshot(p,'07-birth');
  await click('#animals');
  await layout(p,'compare',width>=390);
  assert.ok(await hidden(p,'#animalSide .pace'));
  assert.doesNotMatch(await value(p,'#animalSide'),/[0-9０-９]+(日|週)/);
  await p.locator('#humanSide input').press('Home');
  await p.locator('#humanSide input').press('ArrowRight');
  for(let i=0;i<5;i++)await p.locator('#animalSide input').press('ArrowRight');
  await p.locator('#animalSide input').blur();
  assert.match(await p.locator('#animalSide .phaseLabel').getAttribute('aria-label'),/目が/);
  assert.match(await p.locator('#humanSide .phaseLabel').getAttribute('aria-label'),/約4週/);
  await screenshot(p,'08-medaka');
  await p.locator('#animalSide input').press('End');
  assert.match(await value(p,'#animalSide .phaseLabel'),/かえる/);
  for(const animal of ['medaka','mouse','beluga','orangutan']){
    await click('[data-id="'+animal+'"]');
    if(animal!=='medaka'){
      await click('[data-topic="place"]');
      await p.locator('#animalSide input').press('Home');
      for(let i=0;i<5;i++)await p.locator('#animalSide input').press('ArrowRight');
      await p.locator('#animalSide input').blur();
      assert.equal(await p.locator('#animalSide input').getAttribute('aria-valuetext'),'6場面目、子宮の中で 大きくなる');
      assert.doesNotMatch(await value(p,'#animalSide'),/[0-9０-９]+(日|週)/);
      await screenshot(p,'growth-'+animal);
    }
    for(const topic of ['place','food','navel']){
      await click('[data-topic="'+topic+'"]');
      await layout(p,animal+topic,width>=390);
      assert.ok((await value(p,'.insight')).length>4);
      if(animal==='beluga'&&topic==='navel')await screenshot(p,'09-beluga');
    }
  }
  await click('#returnPlay');
  assert.match(await value(p,'#week'),/38/);
  await click('#again'); await click('#next');
  await p.reload();await p.locator('#peek').waitFor();
  assert.match(await value(p,'#cta'),/つづきから/);
  await click('#peek');
  assert.match(await value(p,'#week'),/4/);
  assert.equal(await p.locator('#inside').count(),1);
  await click('.lens[data-key="cord"]');
  assert.equal(await p.locator('#inside .flow').count(),2);
  assert.equal(await p.locator('[id="water"]').count(),1);
  await click('#adults');
  assert.match(await value(p,'#guide'),/45分/);
  assert.match(await value(p,'#guide'),/500 mLのペットボトルを約6本/);
  await layout(p,'guide');
  await screenshot(p,'10-guide');
  await click('#present'); await click('#peek'); await click('#next');
  await layout(p,'project',width===1280);
  await click('#adults');await click('#closeGuide');
  console.log(width+' × '+height+' / 8 stages, discovery view, 4 animals × 3 topics, resume, teacher OK');
  await p.close();
}
async function checkContinuousTouch(browser,base){
  for(const [width,height,reducedMotion] of [[390,844,'no-preference'],[844,340,'no-preference'],[390,844,'reduce']]){
    const p=await browser.newPage({viewport:{width,height},hasTouch:true,reducedMotion,serviceWorkers:'block'});
    observe(p);
    await p.goto(base);
    await p.locator('#peek').tap();
    const session=await p.context().newCDPSession(p);
    const rail=await p.locator('#rail').boundingBox();
    const touch=(type,w)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:w==null?[]:[
      {x:rail.x+rail.width*w/38,y:rail.y+24}
    ]});
    const saved=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),storageKey);
    const start=await saved();
    await touch('touchStart',0);
    for(const w of [4,5,8,24,38,36,16,0,20.25]){
      await touch('touchMove',w);
      await p.waitForFunction(x=>{
        const box=document.querySelector('#handle').getBoundingClientRect();
        return Math.abs(box.x+box.width/2-x)<1.1;
      },rail.x+rail.width*w/38);
      assert.deepEqual(await saved(),start);
    }
    await touch('touchEnd');
    assert.equal((await saved()).week,20);
    assert.deepEqual((await saved()).cards,['egg','stretch']);
    await touch('touchStart',20);
    await touch('touchMove',38);
    await touch('touchEnd');
    assert.equal((await saved()).week,38);
    await p.reload();
    await p.locator('#peek').tap();
    assert.equal(await value(p,'#week'),'約38週');
    await p.close();
  }
  console.log('Continuous touch, reverse, release, card save and resume OK');
}

async function checkFlow(browser,base){
  const p=await browser.newPage({viewport:{width:1280,height:800}});
  observe(p);
  await p.goto(base);
  await p.locator('#peek').waitFor();
  await p.evaluate(()=>navigator.serviceWorker.ready);
  await p.waitForFunction(()=>!!navigator.serviceWorker.controller);
  const b=await p.locator('#introArt').boundingBox();
  await p.mouse.move(b.x+b.width*.72,b.y+b.height*.42);
  await p.mouse.down();
  await p.mouse.move(b.x+b.width*.5,b.y+b.height*.5,{steps:10});
  assert.ok(await p.locator('#play').isVisible());
  await p.mouse.up();
  const rail=await p.locator('#rail').boundingBox();
  await p.mouse.move(rail.x,rail.y+31);await p.mouse.down();
  await p.mouse.move(rail.x+rail.width*.94,rail.y+32,{steps:9});
  await p.waitForFunction(()=>Number(document.querySelector('#dial').value)>93);
  await p.mouse.move(rail.x+rail.width*4/38,rail.y+31);
  await p.mouse.up();
  assert.equal(await value(p,'#week'),'約4週');
  await p.locator('#dial').press('ArrowRight');
  assert.ok(await hidden(p,'#week'));
  assert.equal(await value(p,'#weightText'),'重さ');
  assert.doesNotMatch(await p.locator('#play').innerText(),/[0-9]/);
  await p.locator('#ruby').click();assert.ok(await hidden(p,'#event rt'));
  await p.locator('#sound').click();await p.locator('#sound').click();
  const times=await p.evaluate(async()=>{
    const dial=document.querySelector('#dial'), times=[];
    for(let i=0;i<18;i++){
      await new Promise(done=>requestAnimationFrame(done));
      const start=performance.now();
      dial.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight'}));
      document.querySelector('#specimen').getBoundingClientRect();
      times.push(performance.now()-start);
    }
    return times;
  });delays.push(...times);
  assert.ok(Math.max(...times)<100,JSON.stringify(times));
  await p.emulateMedia({reducedMotion:'reduce'});
  await p.locator('#dial').press('Home');await p.locator('#dial').press('ArrowRight');
  assert.equal(await value(p,'#week'),'約4週');
  await p.locator('.lens[data-key="cord"]').click();
  assert.equal(await p.locator('animateMotion').count(),0);
  assert.equal(await p.locator('path.direction').count(),2);
  await p.context().setOffline(true);
  for(const [q,s] of [['?stage=animals','#animalMode'],['?stage=medaka','#animalMode'],['?stage=uterus','.lens'],['?view=teacher','#guide'],['?stage=size','#peek']]){
    await p.goto(base+q);
    await p.locator(s).first().waitFor();
  }
  await p.evaluate(key=>localStorage.setItem(key,'{'),storageKey);
  await p.reload();await p.locator('#peek').click();
  assert.equal(await p.evaluate(key=>localStorage.getItem(key),storageKey),'{');
  await p.close();
  console.log('Drag, snapping, keyboard, reduced motion, corrupt save, offline & direct links OK');
}
async function checkSilent(browser,base){
  const p=await browser.newPage({serviceWorkers:'block'});
  observe(p);
  await p.goto(base);
  await p.addStyleTag({content:'#catch,#headline,#observation,#bridge,#naming,.insight{visibility:hidden!important}'});
  await p.locator('#peek').click();
  await p.locator('#next').click();
  for(const key of ['water','uterus','placenta','cord']){
    await p.locator('.lens[data-key="'+key+'"]').click();
    if(await p.locator('#understand').isVisible())await p.locator('#more').click();
  }
  assert.ok(await p.locator('#inside .flow').count());
  for(let n=0;n<6;n++)await p.locator('#next').click();
  await p.locator('#finish').click();
  assert.ok(await p.locator('#peek').isVisible());
  await p.close();
  console.log('Hidden text walkthrough OK');
}
async function checkMeters(browser,base){
  const p=await browser.newPage({serviceWorkers:'block',locale:'ja-JP'});
  observe(p);
  await p.goto(base);
  await p.locator('#peek').click();
  for(const [width,height] of [...sizes,[360,685],[375,667],[390,730],[412,792]]){
    await p.setViewportSize({width,height});
    const result=await p.evaluate(()=>{
      const dial=document.querySelector('#dial');
      const geometry=()=>['#rail','#dial','#scene'].flatMap(s=>{
        const {x,y,width,height}=document.querySelector(s).getBoundingClientRect();
        return [x,y,width,height];
      });
      const start=geometry();
      const rows=new Map();
      let drift=0;
      for(let i=0;i<=152;i++){
        dial.value=i/152*100;
        dial.dispatchEvent(new Event('input'));
        const current=geometry();
        for(const el of document.querySelectorAll('.inspect #length,.inspect #weight,.inspect #discovery')){
          if(!el.offsetHeight)continue;
          const top=el.getBoundingClientRect().top;
          if(!rows.has(el.id))rows.set(el.id,top);
          drift=Math.max(drift,Math.abs(top-rows.get(el.id)));
        }
        drift=Math.max(drift,...current.map((v,j)=>Math.abs(start[j]-v)));
      }
      dial.dispatchEvent(new KeyboardEvent('keydown',{key:'Home'}));
      return {drift,visible:start[5]+start[7]<=innerHeight};
    });
    assert.equal(result.drift,0,'dial, scene or text shifted at '+width+'x'+height);
    assert.ok(result.visible,'dial cut off at '+width+'x'+height);
    await p.locator('#animals').click();
    const animalResult=await p.evaluate(()=>{
      const h=document.querySelector('#humanSide input'),a=document.querySelector('#animalSide input');
      const set=(slider,v)=>{slider.value=v;slider.dispatchEvent(new Event('input'))};
      const ys=new Set();
      for(const button of document.querySelectorAll('.choices button')){
        button.click();
        if(a.getAttribute('aria-label')!==button.querySelector('span').textContent+'の育ち')return 'wrong name';
        if(+h.max!==7||+a.max!==6||!h.offsetHeight||!a.offsetHeight)return 'missing meter';
        const labels=new Set(),pictures=new Set();
        for(let i=0;i<=7;i++){
          set(h,i);
          set(a,i%7);
          labels.add(a.getAttribute('aria-valuetext'));
          pictures.add(document.querySelector('#animalSide .pairArt svg').innerHTML.replaceAll(/animal-\d+-/g,''));
          if(+h.value!==i||+a.value!==i%7)return 'linked sliders';
          ys.add(h.getBoundingClientRect().top);ys.add(a.getBoundingClientRect().top);
        }
        if(labels.size!==7||pictures.size!==7)return 'missing stage';
        set(a,button.dataset.id==='mouse'?2:0);
      }
      document.querySelector('[data-id="mouse"]').click();
      if(+a.value!==2||+h.value!==7)return 'lost position';
      return [...ys];
    });
    assert.equal(animalResult.length,1,'comparison at '+width+'x'+height+' / '+JSON.stringify(animalResult));
    await p.locator('#returnPlay').click();
  }
  await p.close();
  console.log('Stable rail and scene at 153 positions × 10 viewports. Independent, aligned animal sliders OK');
}
async function checkScale(browser,base){
  const p=await browser.newPage({serviceWorkers:'block'});
  observe(p);
  await p.route('**/data/compare.json',route=>route.fulfill({json:[.1,1,10,100,300].map(lengthMm=>({
    id:'line',name:'テスト用の線',lengthMm,measuredBy:'自動テスト',checked:true
  }))}));
  await p.goto(base);
  await p.locator('#peek').click();
  const checks=await p.evaluate(async()=>{
    const {frameAt,activeStops}=await import('./assets/time-scale.js');
    const stages=activeStops(await (await fetch('./data/growth.json')).json());
    const items=await (await fetch('./data/compare.json')).json();
    const dial=document.querySelector('#dial');
    const out=[];
    for(let w=0;w<=38;w+=.25){
      dial.value=w/38*100;
      dial.dispatchEvent(new Event('input'));
      const f=frameAt(stages,items,w);
      const child=document.querySelector('#specimen .head-down');
      const cord=document.querySelector('#cordLine');
      if(w>0 && w<38){
        const matrix=child.getCTM();
        const belly=(w<8?new DOMPoint(106,159):new DOMPoint(86,158)).matrixTransform(matrix);
        const end=cord.getPointAtLength(cord.getTotalLength()).matrixTransform(cord.getCTM());
        const placenta=document.querySelector('#placenta path');
        const origin=cord.getPointAtLength(0).matrixTransform(cord.getCTM()).matrixTransform(placenta.getCTM().inverse());
        if(matrix.d>=0 || !placenta.isPointInFill(origin) || Math.hypot(belly.x-end.x,belly.y-end.y)>.01)
          throw Error('orientation or disconnected cord at '+w);
      }else if(child||cord)throw Error('unexpected rotation or cord');
      if(!f.comparison)continue;
      const height=document.querySelector('#comparisonArt').getBoundingClientRect().height;
      const figure=document.querySelector('#specimen>g').getScreenCTM().d*(w===0?200:240);
      const [a,b]=document.querySelectorAll('#ruler line');
      const gap=a.getBoundingClientRect().top-b.getBoundingClientRect().top;
      out.push([Math.abs(height/figure-f.comparison.lengthMm/f.lengthMM),Math.abs(gap/figure-f.unitMM/f.lengthMM)]);
    }
    return out;
  });
  assert.equal(checks.length,153);
  assert.ok(checks.every(([e,t])=>e<.0001&&t<.0001));
  await p.close();
  console.log('SVG rendered ratios compared at all 153 positions with a scale, synthetic references OK');
}
async function checkBirthExample(browser,base){
  const p=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block'});
  observe(p);
  // 試験用の値はこのページの通信にだけ適用する。
  const rows=JSON.parse(fs.readFileSync(path.join(home,'data/growth.json'),'utf8'));
  Object.assign(rows.find(row=>row.id==='birth'),{lengthCm:49,weightG:2450,source:'テスト用',checked:true});
  await p.route('**/data/growth.json',route=>route.fulfill({json:rows}));
  await p.goto(base);
  await p.locator('#peek').click();
  await p.locator('#dial').press('End');
  await p.locator('#endActions').waitFor();
  assert.equal(await p.locator('#bridge').getAttribute('aria-label'),
    'ものさしで 約49cmを はかってみよう。水を入れたボトルで 約2450gを 持ってみよう');
  await layout(p,'birth example',true);
  await p.goto(base+'?view=teacher');
  await p.locator('#guide').waitFor();
  assert.match(await value(p,'#guide'),/500 mLのペットボトルを約5本/);
  await p.close();
  console.log('Birth activities and bottle count with test data OK');
}
async function checkPaintings(p,scope,count){
  await p.waitForFunction(({scope,count})=>{
    const images=[...document.querySelectorAll(scope+' .painted img')];
    return document.querySelectorAll(scope+" .aiCredit:not([hidden])").length===count && images.length===count && images.every(img=>img.complete && img.naturalWidth===1024 &&
      img.naturalHeight===1024 && img.alt.includes('想像図') && img.loading==='lazy');
  },{scope,count});
  const credits=await p.locator(scope+' .aiCredit').allTextContents();
  assert.deepEqual(credits,Array(count).fill('AIで作った想像図'));
}
async function checkFallback(browser,base){
  const p=await browser.newPage({serviceWorkers:'block'});
  await p.route('**/illust/week{16,20}.webp',r=>r.fulfill({status:404}));
  await p.route('**/illust/egg.webp',r=>r.fulfill({status:404}));
  await p.route('**/illust/parts.webp',r=>r.fulfill({contentType:'image/webp',body:'broken'}));
  await p.goto(base+'?view=teacher');
  await p.locator('#teacherBook').click();
  await p.waitForFunction(()=>document.querySelectorAll('.tile .specimenArt:not(.painted) svg').length===7);
  await checkPaintings(p,'#atlas',5);
  for(const key of ['egg','water','face','stretch']){
    await p.locator('[data-card="'+key+'"]').click();
    await p.locator('#cardPanel .specimenArt svg').waitFor();
    assert.equal(await p.locator('#cardPanel .aiCredit').count(),0);
    if(key==='face'||key==='stretch'){
      const attached=await p.locator('#cardPanel .specimenArt svg').evaluate(svg=>{
        const child=svg.querySelector('.head-down');
        const cord=svg.querySelector('[id$="cordLine"]');
        const placenta=svg.querySelector('[id$="placenta"] path');
        const belly=new DOMPoint(86,158).matrixTransform(child.getCTM());
        const end=cord.getPointAtLength(cord.getTotalLength()).matrixTransform(cord.getCTM());
        const origin=cord.getPointAtLength(0).matrixTransform(cord.getCTM()).matrixTransform(placenta.getCTM().inverse());
        return child.getCTM().d<0 && Math.hypot(belly.x-end.x,belly.y-end.y)<.01 && placenta.isPointInFill(origin);
      });
      assert.ok(attached,key);
    }
    await p.locator('#cardPanel .dismiss').click();
  }
  await p.close();
  console.log('Missing WebP and decode failure recover to unlabelled SVG');
}
async function checkCachedArt(browser,base){
  const p=await browser.newPage();
  observe(p);
  const requests=new Set();
  p.on('request',r=>{if(r.url().includes('/illust/'))requests.add(r.url())});
  await p.goto(base);
  await p.waitForFunction(()=>!!navigator.serviceWorker.controller);
  await p.locator('#peek').click();
  assert.equal(requests.size,0);
  await p.locator('#adults').click();
  await p.locator('#teacherBook').click();
  await checkPaintings(p,'#atlas',12);
  assert.equal(requests.size,9);
  await p.context().setOffline(true);
  await p.goto(base+'?view=teacher');
  await p.locator('#teacherBook').click();
  await checkPaintings(p,'#atlas',12);
  await p.close();
  console.log('No art fetch before atlas. All 9 cached on demand and usable offline');
}
async function checkAtlas(browser,base){
  const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,serviceWorkers:'block'});
  observe(p);
  const tap=s=>p.locator(s).tap();
  const close=()=>tap('#cardPanel .dismiss');
  const saved=()=>p.evaluate(k=>localStorage.getItem(k),storageKey);
  await p.goto(base);
  await tap('#adults');
  assert.match(await value(p,'#guide'),/図鑑の16週・20週[^。]*AIで作った想像図/);
  await tap('#teacherBook');
  for(const [width,height] of sizes){
    await p.setViewportSize({width,height});
    const fits=async id=>assert.ok(await p.locator(id).evaluate(el=>el.scrollWidth<=el.clientWidth+1),id+' '+width);
    await fits('#atlas');
    await tap('[data-card="placenta"]');
    await fits('#cardPanel');
    await close();
  }
  await p.setViewportSize({width:390,height:844});
  assert.equal(await p.locator('#atlas button.tile').count(),12);
  await tap('[data-card="birth"]');await tap('.jump');
  assert.equal(await saved(),null);
  await tap('#adults');await tap('#closeGuide');
  await tap('#peek');await tap('#next');await tap('#next');
  await tap('.lens[data-key="water"]');
  await p.reload();await tap('#peek');await tap('#openBook');
  assert.equal(await p.locator('#atlas button.tile').count(),4);
  assert.equal(await p.locator('#atlas .locked').count(),8);
  assert.equal(await p.locator('#atlas .summary').count(),0);
  await checkPaintings(p,'#atlas',4);
  await screenshot(p,'atlas-partial');
  await tap('[data-card="limbs"]');
  assert.equal(await p.locator('#cardPanel .photo, #photoStatus, #cardPanel .pending').count(),0);
  await tap('.jump');
  assert.equal(await value(p,'#week'),'約8週');
  for(const w of [16,20,24,36,38]){
    await tap('#next');
    if(w===24||w===36)await screenshot(p,'week-'+w);
    if(w===24){
      for(const key of ['cord','placenta','uterus','water']){
        await tap('.lens[data-key="'+key+'"]');
        if(key==='placenta')await tap('#more');
        await tap('#details');
        assert.match(await value(p,'#cardPanel'),/p.126/);
        if(key==='cord'||key==='placenta'){
          assert.equal(await p.locator('#cardPanel .particle').count(),8);
          await screenshot(p,'panel-'+key);
        }
        await close();
      }
    }
  }
  await tap('#birthBook');
  for(const id of ['egg','heart','limbs','face','stretch','move','full','birth']){
    await tap('[data-card="'+id+'"]');
    await checkPaintings(p,'#cardPanel',1);
    assert.ok(await p.locator('#cardPanel .specimenArt').isVisible());
    assert.doesNotMatch(await value(p,'#cardPanel'),/写真|準備中/);
    if(id==='face'||id==='stretch'){
      const file=id==='face'?'week16.webp':'week20.webp';
      for(const scope of ['#cardPanel','[data-card="'+id+'"]']){
        assert.equal(await value(p,scope+' .aiCredit'),'AIで作った想像図');
        assert.ok((await p.locator(scope+' .painted img').getAttribute('src')).endsWith('/'+file));
      }
      await screenshot(p,'card-'+id);
    }
    assert.ok(await p.locator('#cardPanel .caption').evaluate(el=>el.clientHeight<=2*parseFloat(getComputedStyle(el).lineHeight)+2),id);
    await close();
  }
  assert.equal(await p.locator('#atlas button.tile').count(),12);
  assert.equal(await p.locator('.summary').count(),1);
  await checkPaintings(p,'#atlas',12);
  await p.locator('#atlas').evaluate(el=>el.scrollTop=0);
  await screenshot(p,'atlas-complete');
  const transforms=new Set();
  for(const key of ['placenta','cord','water','uterus']){
    await tap('[data-card="'+key+'"]');
    await checkPaintings(p,'#cardPanel',1);
    transforms.add(await p.locator('#cardPanel img').evaluate(img=>img.style.transform));
    await screenshot(p,'part-'+key);
    await close();
  }
  assert.equal(transforms.size,4);
  await tap('[data-card="stretch"]');
  assert.equal(await p.locator('.measurements').getAttribute('aria-label'),'約30cm');
  await close();await tap('[data-card="uterus"]');await tap('.jump');
  assert.equal(await p.locator('#observation strong').getAttribute('aria-label'),'子宮');
  await tap('#animals');
  for(const ruby of [true,false]){
    const ys=await p.locator('[data-topic="place"] span').evaluate(el=>{
      const it=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),ys=[];
      while(it.nextNode()){
        if(it.currentNode.parentElement.closest('rt'))continue;
        const r=new Range();r.selectNodeContents(it.currentNode);ys.push(r.getBoundingClientRect().bottom);
      }
      return ys;
    });
    assert.equal(ys.length,3);
    assert.ok(Math.max(...ys)-Math.min(...ys)<=1,JSON.stringify(ys));
    if(ruby)await tap('#ruby');
  }
  await p.close();
  console.log('Atlas save, restore, teacher, details, illustrations only, jumps and ruby baseline OK');
}
// Serve multiple releases on one origin. OLD_RELEASE_DIR can point to an
// exported b48b3c0 tree. The small fallback also has no reload listener.
async function checkUpdates(browser,base){
  const context=await browser.newContext();
  const tabs=[];
  async function open(){
    const p=await context.newPage();
    observe(p);
    const tab={p,loads:0};
    tabs.push(tab);
    p.on('framenavigated',frame=>{if(frame===p.mainFrame())tab.loads++});
    await p.goto(base+'?stage=size');
    await p.waitForFunction(()=>!!navigator.serviceWorker.controller);
    return tab;
  }
  async function verify(version,expected){
    for(const {p} of tabs){
      await p.waitForFunction(v=>document.documentElement.dataset.release===v,version);
      await p.waitForFunction(async()=>{
        const reg=await navigator.serviceWorker.ready;
        return reg.active?.state==='activated' && !reg.waiting && !reg.installing;
      });
      const keys=await p.evaluate(()=>caches.keys());
      assert.deepEqual(keys,['manabitane-inochi-monosashi-v0.1.0-'+version]);
      assert.equal(p.url(),base+'?stage=size');
    }
    // Allow any unintended second navigation to commit.
    await new Promise(resolve=>setTimeout(resolve,750));
    assert.deepEqual(tabs.map(t=>t.loads),expected);
  }
  async function update(version,expected){
    release=version;
    await tabs[0].p.evaluate(async()=>{
      const reg=await navigator.serviceWorker.ready;
      await reg.update();
    }).catch(e=>{if(!e.message.includes('Execution context was destroyed'))throw e});
    await verify(version,expected);
  }
  try{
    release='6';
    await open();
    await verify('6',[1]);
    await open();
    await update('7',[2,2]);
    await open();
    await update('8',[3,3,2]);
    await update('9',[4,4,3]);
    await update('10',[5,5,4]);
    await update('11',[6,6,5]);
    await update('12',[7,7,6]);
    await update('13',[8,8,7]);
    await update('14',[9,9,8]);
    await update('15',[10,10,9]);
    await update('16',[11,11,10]);
    await update('17',[12,12,11]);
    console.log('v6 → simulated v7–v16 → v17: one reload per tab per update, no waiting worker');
  }finally{
    release='';
    await context.close();
  }
  const fresh=await browser.newContext();
  try{
    const p=await fresh.newPage();
    let loads=0;
    p.on('framenavigated',frame=>{if(frame===p.mainFrame())loads++});
    await p.goto(base);
    await p.waitForFunction(()=>!!navigator.serviceWorker.controller);
    await p.evaluate(async()=>{await (await navigator.serviceWorker.ready).update()});
    await new Promise(resolve=>setTimeout(resolve,750));
    assert.equal(loads,1);
    console.log('First visit and unchanged worker: zero reloads');
  }finally{await fresh.close()}
}
async function checkReadingAndScenes(browser,base){
  for(const width of [360,390]){
    const p=await browser.newPage({viewport:{width,height:width===360?740:844},hasTouch:true,serviceWorkers:'block',locale:'ja-JP'});
    observe(p);
    const tap=s=>p.locator(s).tap();
    const capture=async name=>{
      if(!shots)return;
      fs.mkdirSync(shots,{recursive:true});
      await p.screenshot({path:path.join(shots,name+'-'+width+'.png'),animations:'disabled'});
    };
    await p.goto(base+'?view=teacher');
    await tap('#teacherBook');
    await checkPaintings(p,'#atlas',12);
    await p.locator('#atlas img').evaluateAll(imgs=>Promise.all(imgs.map(img=>img.decode())));
    const rubyCheck=async selector=>{
      const bad=await p.locator(selector+' ruby').evaluateAll(els=>els.filter(el=>{
        const node=el.firstChild;
        const range=new Range();
        if(getComputedStyle(el).rubyAlign!=='center')return true;
        for(let i=1;i<node.length;i++){
          range.setStart(node,i-1);range.setEnd(node,i);
          const left=range.getBoundingClientRect().left;
          range.setStart(node,i);range.setEnd(node,i+1);
          if(range.getBoundingClientRect().left-left>parseFloat(getComputedStyle(el).fontSize)+1)return true;
        }
        return false;
      }).map(el=>el.textContent));
      assert.deepEqual(bad,[],selector);
    };
    await rubyCheck('#atlas');
    assert.deepEqual(await p.locator('#atlasTitle ruby').evaluateAll(els=>els.map(el=>el.firstChild.data)),['胎児','成長','図鑑']);
    await capture('atlas-title');
    const keys=await p.locator('#atlas [data-card]').evaluateAll(els=>els.map(e=>e.dataset.card));
    assert.equal(keys.length,12);
    for(const key of keys){
      await tap('[data-card="'+key+'"]');
      await rubyCheck('#cardPanel');
      if(key==='face'||key==='stretch')await capture(key);
      const ok=await p.locator('#cardPanel .caption').evaluate(el=>{
        const fits=()=>el.scrollWidth<=el.clientWidth+1 &&
          [...el.querySelectorAll('.term')].every(term=>term.getClientRects().length===1);
        const normal=fits();
        el.style.wordBreak='normal';
        const fallback=fits();
        return normal && fallback && getComputedStyle(el).textAlign==='center' && el.querySelectorAll('.term').length>1;
      });
      assert.ok(ok,key+' '+width);
      if(key==='face')assert.ok(await p.locator('.caption .term').evaluateAll(els=>els.some(e=>e.textContent.includes('ようすが'))));
      if(key==='stretch')assert.equal(await p.locator('.caption ruby').first().evaluate(el=>el.firstChild.data),'身長');
      await tap('#cardPanel .dismiss');
    }
    await p.goto(base+'?stage=uterus');
    for(const key of ['cord','placenta','uterus','water']){
      await tap('.lens[data-key="'+key+'"]');
      if(key==='uterus')await tap('#more');
      await tap('#details');
      await rubyCheck('#cardPanel');
      assert.ok(await p.locator('.caption').evaluate(el=>el.clientHeight<=3*parseFloat(getComputedStyle(el).lineHeight)+2));
      await tap('#cardPanel .dismiss');
    }
    await p.goto(base+'?stage=size');
    await tap('#peek');
    for(let i=0;i<4;i++)await tap('#next');
    await tap('#animals');
    const a=p.locator('#animalSide input'),h=p.locator('#humanSide input');
    await tap('[data-id="mouse"]');
    await a.tap();
    assert.equal(await a.inputValue(),'3');
    assert.equal(await h.inputValue(),'4');
    await capture('compare');
    assert.equal(await p.locator('.independent').getAttribute('aria-label'),'左と右は べつべつに うごくよ');
    await tap('[data-topic="navel"]');
    await h.press('Home');
    for(const [id,last] of [['mouse',5],['medaka',6],['beluga',0],['orangutan',4]]){
      await tap('[data-id="'+id+'"]');
      const names=await p.locator('.stageDots span').evaluateAll(els=>els.map(e=>e.getAttribute('aria-label').replaceAll('\n','')));
      assert.equal(new Set(names).size,7);
      assert.equal(names[6],id==='medaka'?'たまごから かえる':'生まれた あと');
      const box=await a.boundingBox();
      for(const i of [0,1,2,3,4,5,6,last]){
        await p.touchscreen.tap(box.x+box.width*(i+.5)/7,box.y+14);
        assert.equal(await a.inputValue(),String(i));
        assert.equal(await h.inputValue(),'0');
        assert.equal(await a.getAttribute('aria-valuetext'),(i+1)+'場面目、'+names[i]);
        assert.equal(await p.locator('#animalSide .phaseLabel').getAttribute('aria-label'),names[i]);
        assert.equal(await p.locator('.stageDots .current').textContent(),String(i+1));
        if(i===4 && id!=='medaka'){
          await rubyCheck('#animalSide .phaseLabel');
          const reading=await p.locator('#animalSide .phaseLabel ruby').evaluateAll(els=>
            els.map(el=>[el.firstChild.data,el.querySelector('rt').textContent]));
          assert.ok(reading.some(([word,kana])=>word==='注目' && kana==='ちゅうもく'));
        }
        if(i<6){
          for(const side of ['human','animal']){
            const fact=await p.locator('#'+side+'Side .pairFact').getAttribute('aria-label');
            assert.doesNotMatch(fact,/おへそが\s*ある/);
            if(side==='human'||id!=='medaka')assert.match(fact,/生まれた あと/);
          }
        }
      }
    }
    await h.press('End');
    for(const [id,pos] of Object.entries({mouse:5,medaka:6,beluga:0,orangutan:4})){
      await tap('[data-id="'+id+'"]');
      assert.equal(await a.inputValue(),String(pos));
      assert.equal(await h.inputValue(),'7');
    }
    await p.close();
    console.log(width+'px / 12 cards, readings, fallback wrapping and independent scene taps OK');
  }
}

async function checkNaming(browser,base){
  for(const [width,height] of [[740,360],[390,844]]){
    const p=await browser.newPage({viewport:{width,height},hasTouch:true,serviceWorkers:'block',locale:'ja-JP'});
    observe(p);
    await p.goto(base+'?stage=uterus');
    for(const key of ['cord','placenta','water'])await p.locator('.lens[data-key="'+key+'"]').tap();
    await p.locator('#understand').waitFor();
    if(shots){
      fs.mkdirSync(shots,{recursive:true});
      await p.screenshot({path:path.join(shots,`naming-${width}x${height}.png`),animations:'disabled'});
    }
    for(const fallback of [false,true]){
      const fits=await p.locator('#naming').evaluate((el,fallback)=>{
        if(fallback)el.style.wordBreak='normal';
        const terms=[...el.querySelectorAll('.term')];
        const dialog=el.closest('dialog');
        return terms.some(t=>t.textContent.endsWith('という。')) &&
          terms.every(t=>t.getClientRects().length===1 && t.offsetHeight<=parseFloat(getComputedStyle(el).lineHeight)+1) &&
          el.scrollWidth<=el.clientWidth && dialog.scrollHeight<=dialog.clientHeight;
      },fallback);
      assert.ok(fits,'naming '+width+' fallback='+fallback);
    }
    await p.close();
  }
  console.log('Naming phrases and fallback OK at 740x360 and 390x844');
}

async function checkLandscape(browser,base){
  for(const [width,height] of [[844,340],[740,330],[844,390],[740,360],[932,430]]){
    const p=await browser.newPage({viewport:{width,height},hasTouch:true,serviceWorkers:'block',locale:'ja-JP'});
    observe(p);
    await p.goto(base+'?stage=size');
    await p.locator('#peek').tap();
    let dialTop;
    for(const w of [0,4,8,16,20,24,36,38]){
      if(w)await p.locator('#next').tap();
      const label=width+'x'+height+' / '+w;
      await layout(p,label,true);
      const r=await p.evaluate(()=>{
        const rect=id=>document.getElementById(id).getBoundingClientRect().toJSON();
        const notes=document.getElementById('notes');
        return {scrollY,docHeight:document.documentElement.scrollHeight,
          overflow:notes.scrollHeight-notes.clientHeight,header:document.querySelector('header').getBoundingClientRect().toJSON(),
          ...Object.fromEntries(['scene','headline','notes','controls','dial','rail','endActions'].map(id=>[id,rect(id)]))};
      });
      assert.equal(r.scrollY,0,label);
      assert.equal(r.docHeight,height,label);
      assert.equal(r.overflow,0,label);
      for(const box of [r.scene,r.headline,r.notes,r.controls,r.dial,r.rail]){
        assert.ok(box.width>0 && box.height>0 && box.left>=0 && box.right<=width &&
          box.top>=r.header.bottom && box.bottom<=height,label+' '+JSON.stringify(box));
        if(box!==r.scene)assert.ok(r.scene.right<=box.left,label);
      }
      assert.ok(r.headline.bottom<=r.notes.top && r.notes.bottom<=r.controls.top,label);
      dialTop??=r.dial.top;
      assert.equal(r.dial.top,dialTop,label);
      if(w===38)assert.ok(r.scene.bottom<=r.endActions.top && r.endActions.bottom<=height &&
        r.endActions.right<=r.controls.left && r.endActions.height>=48,label);
      if(shots && (w===24 || w===38)){
        fs.mkdirSync(shots,{recursive:true});
        await p.screenshot({path:path.join(shots,`landscape-${width}x${height}-${w===38?'birth':'24'}.png`),animations:'disabled'});
      }
      if(w>=4 && w<=36){
        await p.locator('.lens[data-key="cord"]').tap();
        const after=await p.evaluate(()=>{
          const notes=document.querySelector('#notes');
          const box=notes.getBoundingClientRect();
          const buttons=[...notes.querySelectorAll('.finding')];
          const found=document.querySelector('#observation.found');
          return [notes.scrollHeight-notes.clientHeight,buttons.length,
            buttons.every(b=>{
              const r=b.getBoundingClientRect();
              return r.height>=48 && r.bottom<=box.bottom && r.top>=box.top;
            }),found.querySelector('.legend').offsetHeight];
        });
        assert.deepEqual(after,[0,4,true,0],label+' after discovery');
        if(shots && w===24)await p.screenshot({path:path.join(shots,`found-24-${width}x${height}.png`),animations:'disabled'});
      }
    }
    // Force a long explanation and verify only the notes move.
    await p.locator('#observation').evaluate(el=>el.style.minHeight='400px');
    const positions=()=>Promise.all(['#scene','#dial'].map(id=>p.locator(id).boundingBox()));
    const before=await positions();
    assert.ok(await p.locator('#notes').evaluate(el=>{
      el.scrollTop=el.scrollHeight;
      return el.scrollTop>0 && scrollY===0;
    }));
    assert.deepEqual(await positions(),before);
    await p.locator('#animals').tap();
    const human=p.locator('#humanSide input'),animal=p.locator('#animalSide input');
    const track=await human.boundingBox();
    await p.touchscreen.tap(track.x+track.width*4/7,track.y+track.height/2);
    assert.equal(await human.inputValue(),'4');
    for(const id of ['mouse','medaka','beluga','orangutan']){
      await p.locator('[data-id="'+id+'"]').tap();
      for(const i of [1,2,3,4,5,6,0]){
        const dot=await p.locator('.stageDots>span').nth(i).boundingBox();
        await p.touchscreen.tap(dot.x+dot.width/2,dot.y+13);
        assert.equal(await animal.inputValue(),String(i));
        assert.equal(await human.inputValue(),'4');
        if(shots && i===1 && id==='mouse')await p.screenshot({
          path:path.join(shots,`compare-${width}x${height}.png`),animations:'disabled'});
      }
      for(const topic of ['navel','food','place']){
        await p.locator('[data-topic="'+topic+'"]').tap();
        await layout(p,id+' '+topic,true);
        const ok=await p.evaluate(()=>{
          const within=el=>{
            const r=el.getBoundingClientRect();
            return r.top>=0 && r.bottom<=innerHeight && r.left>=0 && r.right<=innerWidth &&
              r.height>0 && r.width>0;
          };
          const all=s=>[...document.querySelectorAll(s)];
          return scrollY===0 && document.documentElement.scrollHeight<=innerHeight &&
            all('.pair input,.stageDots>span,.choices button,.topics button,.pairFact,.independent,.insight').every(within) &&
            all('.pairArt svg').every(el=>within(el) && el.getBoundingClientRect().height>=90) &&
            all('.pairCard').every(card=>card.querySelector('.pairArt').getBoundingClientRect().bottom<=
              card.querySelector('.stageControl').getBoundingClientRect().top);
        });
        assert.ok(ok,width+' '+id+' '+topic);
      }
    }
    console.log('Landscape',width,height,'8 stages, discoveries, notes scroll and animal controls OK');
    await p.close();
  }
}

async function checkDesktopScene(browser,base){
  const p=await browser.newPage({serviceWorkers:'block',reducedMotion:'reduce'});
  observe(p);
  await p.goto(base);
  await p.click('#peek');
  for(const [width,height,minWidth] of [[1024,576,440],[1280,640,520],[1366,720,610],[1280,800,690],[1920,1080,1000]]){
    await p.setViewportSize({width,height});
    const rows=await p.evaluate(()=>{
      const dial=document.querySelector('#dial');
      const box=id=>document.querySelector(id).getBoundingClientRect();
      return [0,4,8,16,20,24,36,38].map(week=>{
        dial.value=week*100/38;
        dial.dispatchEvent(new Event('input'));
        dial.dispatchEvent(new Event('change'));
        const top=box('#dial').top;
        const lens=document.querySelector('.lens');
        if(lens.offsetWidth)lens.click();
        const scene=box('#scene');
        return {week,top,after:box('#dial').top,width:scene.width,lens:lens.offsetWidth,
          fits:scene.right<=box('#notes').left && scene.bottom<=box('#controls').top &&
            box('#controls').bottom<=innerHeight && scene.top>=box('header').bottom};
      });
    });
    for(const r of rows){
      const label=width+'x'+height+' '+JSON.stringify(r);
      assert.ok(r.fits && r.width>=minWidth,label);
      assert.equal(r.top,rows[0].top,label);
      assert.equal(r.after,r.top,label);
      if(r.week>=4 && r.week<38)assert.equal(r.lens,48,label);
    }
  }
  await p.close();
  console.log('Desktop scene size, lens targets and stable slider at 5 sizes OK');
}

async function checkDesktopLenses(browser,base){
  const p=await browser.newPage({serviceWorkers:'block',locale:'ja-JP'});
  observe(p);
  await p.goto(base);
  await p.click('#peek');
  await p.click('#next');
  for(const [width,height] of [[960,501],[1024,540],[1280,576],[1536,600],[1280,620],[1280,621],[1280,800]]){
    await p.setViewportSize({width,height});
    for(const key of ['cord','placenta','water','uterus']){
      await p.click('.lens[data-key="'+key+'"]');
      if(await p.locator('#understand').isVisible())await p.click('#more');
      const visible=await p.evaluate(()=>{
        const notes=document.querySelector('#notes');
        const box=notes.getBoundingClientRect();
        const items=[...notes.querySelectorAll('#observation strong,#observation>span,#details,.finding')];
        return items.length===7 && items.every(el=>{
          const r=el.getBoundingClientRect();
          return r.width>0 && r.height>0 && r.top>=box.top && r.bottom<=box.bottom &&
            r.left>=box.left && r.right<=box.right && el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
        });
      });
      assert.ok(visible,width+'x'+height+' / '+key+' explanation and controls');
      assert.equal(await p.locator('.lens[aria-pressed=true]').getAttribute('data-key'),key);
      await p.click('#details');
      assert.match(await value(p,'#cardPanel'),/p.126/);
      await p.click('#cardPanel .dismiss');
    }
  }
  await p.close();
  console.log('Desktop: mouse opens 4 explanations and details at 7 sizes OK');
}

async function checkAnimalSteps(browser,base){
  for(const [width,height] of [[360,740],[390,844]]){
    const p=await browser.newPage({viewport:{width,height},hasTouch:true,serviceWorkers:'block',locale:'ja-JP'});
    observe(p);
    await p.addInitScript(()=>{
      window.SpeechSynthesisUtterance=class {constructor(text){this.text=text}};
      Object.defineProperty(window,'speechSynthesis',{value:{cancel(){},speak(u){window.lastSpeech=u.text}}});
    });
    await p.goto(base+'?stage=animals');
    await p.locator('#sound').tap();
    const human=p.locator('#humanSide input'),animal=p.locator('#animalSide input');
    await human.press('End');
    const prev=p.getByRole('button',{name:'前の場面',exact:true});
    const next=p.getByRole('button',{name:'次の場面',exact:true});
    const fact=side=>p.locator('#'+side+'Side .pairFact').getAttribute('aria-label');
    const mammal=['母親の 子宮で 育った','生まれる前は へそのおを 通して','おへそが ある'];
    const fish=['たまごから かえった','おなかの ふくろの 養分','へそのおは 使わない'];
    const specs=[
      ['mouse','ネズミ','しっぽに 注目','しっぽに ちゅうもく'],
      ['beluga','シロイルカ','ひれに 注目','ひれに ちゅうもく'],
      ['orangutan','オランウータン','手や 足に 注目','てや あしに ちゅうもく'],
      ['medaka','メダカ','目の形が 見える','めのかたちが みえる']
    ];
    for(const [id,name,fifth,spoken] of specs){
      await p.locator('[data-id="'+id+'"]').tap();
      await p.locator('[data-topic="place"]').tap();
      for(const b of [prev,next]){
        const r=await b.boundingBox();
        assert.ok(r.width>=48 && r.height>=48 && r.y+r.height<=height);
      }
      const check=async n=>{
        assert.equal(await animal.inputValue(),String(n-1));
        assert.equal(await human.inputValue(),'7');
        assert.equal(await prev.isDisabled(),n===1);
        assert.equal(await next.isDisabled(),n===7);
        assert.equal(await value(p,'.stageDots .current'),String(n));
        const caption=await p.locator('#animalSide .phaseLabel').getAttribute('aria-label');
        assert.equal(await animal.getAttribute('aria-valuetext'),n+'場面目、'+caption);
        const speech=await p.evaluate(()=>window.lastSpeech);
        assert.ok(speech.startsWith(name+'。'+n+'ばめんめ、'),speech);
        if(n===5){
          assert.equal(caption,fifth);
          assert.equal(speech,name+'。5ばめんめ、'+spoken);
        }
      };
      assert.ok(await prev.isDisabled());
      for(let n=2;n<=7;n++){await next.tap();await check(n)}
      for(const [i,topic] of ['place','food','navel'].entries()){
        await p.locator('[data-topic="'+topic+'"]').tap();
        assert.equal(await fact('human'),mammal[i]);
        assert.equal(await fact('animal'),(id==='medaka'?fish:mammal)[i]);
        const note=await p.locator('.insight').getAttribute('aria-label');
        assert.doesNotMatch(note,/子宮で 育つ|へそのおを 通して 母親から|たまごの中の/);
        if(i<2)assert.match(note,id==='medaka'&&i===1?/かえった/:/育った|もらった/);
        await layout(p,id+' 7 '+topic,true);
      }
      for(let n=6;n>=1;n--){await prev.tap();await check(n)}
    }
    await p.locator('[data-id="medaka"]').tap();
    await p.locator('[data-topic="place"]').tap();
    for(const [humanKey,fishKey,expected] of [
      ['Home','Home','人は 子宮で、メダカは たまごの中で 育つよ。'],
      ['End','Home','人は 子宮で 育ったよ。メダカは たまごの中で 育つよ。'],
      ['Home','End','人は 子宮で 育つよ。メダカは たまごの中で 育ったよ。'],
      ['End','End','人は 子宮で、メダカは たまごの中で 育ったよ。']
    ]){
      await human.press(humanKey);
      await animal.press(fishKey);
      assert.equal(await p.locator('.insight').getAttribute('aria-label'),expected);
      await layout(p,expected,true);
    }
    await p.close();
    console.log(width,height,'4 species, all arrow steps, speech and post-birth facts OK');
  }
}

async function main(){
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const base='http://127.0.0.1:'+server.address().port+'/inochi/';
  const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined});
  try{
    console.log('Chromium',browser.version());
    await require("./tablet.cjs")(browser,base);
    await checkAnimalSteps(browser,base);
    await checkDesktopLenses(browser,base);
    await checkDesktopScene(browser,base);
    await checkContinuousTouch(browser,base);
    await checkNaming(browser,base);
    await checkLandscape(browser,base);
    await checkReadingAndScenes(browser,base);
    await checkUpdates(browser,base);
    await checkMeters(browser,base);
    await checkAtlas(browser,base);
    await checkFallback(browser,base);
    await checkCachedArt(browser,base);
    await checkBirthExample(browser,base);
    await checkFlow(browser,base);
    await checkScale(browser,base);
    for(const size of sizes)await checkView(browser,base,...size);
    await checkSilent(browser,base);
    if(process.env.HTML_FILE){
      const file=pathToFileURL(path.resolve(process.env.HTML_FILE)).href;
      await checkView(browser,file,390,844);
      const single=await browser.newPage();
      await single.goto(file);
      await single.locator('#adults').click();
      await single.locator('#teacherBook').click();
      await checkPaintings(single,'#atlas',12);
      await single.close();
      console.log('Single-file version OK');
    }
    assert.deepEqual(errors,[]);
    console.log('No console or runtime errors. Maximum keydown → SVG layout (ms)',Math.max(...delays).toFixed(1));
  }finally{await browser.close()}
}
main().catch(e=>{console.error(e,errors);process.exitCode=1}).finally(()=>server.close());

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
      body=body.toString().replace('v0.1.0-7','v0.1.0-'+release);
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
  await p.locator('#animalSide input').press('ArrowRight');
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
      await p.locator('#animalSide input').press('ArrowRight');
      await p.locator('#animalSide input').blur();
      assert.equal(await p.locator('#animalSide input').getAttribute('aria-valuetext'),'子宮の中で 育つ');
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
  assert.equal(await value(p,'#week'),'約4週');
  await p.mouse.up();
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
        if(+h.max!==7||+a.max!==2||!h.offsetHeight||!a.offsetHeight)return 'missing meter';
        const labels=new Set(),pictures=new Set();
        for(let i=0;i<=7;i++){
          set(h,i);
          set(a,i%3);
          labels.add(a.getAttribute('aria-valuetext'));
          pictures.add(document.querySelector('#animalSide .pairArt svg').innerHTML.replaceAll(/animal-\d+-/g,''));
          if(+h.value!==i||+a.value!==i%3)return 'linked sliders';
          ys.add(h.getBoundingClientRect().top);ys.add(a.getBoundingClientRect().top);
        }
        if(labels.size!==3||pictures.size!==3)return 'missing stage';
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
    return document.querySelectorAll(scope+" .aiCredit:not([hidden])").length===count && images.length+document.querySelectorAll(scope+" .painted svg").length===count && images.every(img=>img.complete && img.naturalWidth===1024 &&
      img.naturalHeight===1024 && img.alt.includes('想像図') && img.loading==='lazy');
  },{scope,count});
  const credits=await p.locator(scope+' .painted').evaluateAll(frames=>frames.map(frame=>[
    !!frame.querySelector('svg'),frame.nextElementSibling.textContent
  ]));
  assert.equal(credits.length,count);
  for(const [svg,label] of credits)assert.equal(label,svg?'模式図':'AIで作った想像図');
}
async function checkFallback(browser,base){
  const p=await browser.newPage({serviceWorkers:'block'});
  await p.route('**/illust/egg.webp',r=>r.fulfill({status:404}));
  await p.route('**/illust/parts.webp',r=>r.fulfill({contentType:'image/webp',body:'broken'}));
  await p.goto(base+'?view=teacher');
  await p.locator('#teacherBook').click();
  await p.waitForFunction(()=>document.querySelectorAll('.tile .specimenArt:not(.painted) svg').length===5);
  await checkPaintings(p,'#atlas',7);
  for(const key of ['egg','water']){
    await p.locator('[data-card="'+key+'"]').click();
    await p.locator('#cardPanel .specimenArt svg').waitFor();
    assert.equal(await p.locator('#cardPanel .aiCredit').count(),0);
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
  assert.equal(requests.size,7);
  await p.context().setOffline(true);
  await p.goto(base+'?view=teacher');
  await p.locator('#teacherBook').click();
  await checkPaintings(p,'#atlas',12);
  await p.close();
  console.log('No art fetch before atlas. All 7 cached on demand and usable offline');
}
async function checkAtlas(browser,base){
  const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,serviceWorkers:'block'});
  observe(p);
  const tap=s=>p.locator(s).tap();
  const close=()=>tap('#cardPanel .dismiss');
  const saved=()=>p.evaluate(k=>localStorage.getItem(k),storageKey);
  await p.goto(base);
  await tap('#adults');
  assert.match(await value(p,'#guide'),/図鑑の16週・20週[^。]*模式図/);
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
      assert.equal(await value(p,'#cardPanel .aiCredit'),'模式図');
      assert.equal(await value(p,'[data-card="'+id+'"] .aiCredit'),'模式図');
      const attached=await p.locator('#cardPanel .painted svg').evaluate(svg=>{
        const child=svg.querySelector('.head-down');
        const cord=svg.querySelector('[id$="cordLine"]');
        const placenta=svg.querySelector('[id$="placenta"] path');
        const belly=new DOMPoint(86,158).matrixTransform(child.getCTM());
        const end=cord.getPointAtLength(cord.getTotalLength()).matrixTransform(cord.getCTM());
        const origin=cord.getPointAtLength(0).matrixTransform(cord.getCTM()).matrixTransform(placenta.getCTM().inverse());
        return child.getCTM().d<0 && Math.hypot(belly.x-end.x,belly.y-end.y)<.01 && placenta.isPointInFill(origin);
      });
      assert.ok(attached,id);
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
    console.log('v6 → v7 → simulated v8: one reload per tab per update, no waiting worker');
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
async function main(){
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const base='http://127.0.0.1:'+server.address().port+'/inochi/';
  const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined});
  try{
    console.log('Chromium',browser.version());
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

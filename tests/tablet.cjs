const assert=require('node:assert/strict');
const path=require('node:path');

module.exports=async function checkTablet(browser,base){
  const sizes=[[768,1024],[820,1180],[744,1133],[834,1194],[1024,768],[1180,820],
    [360,740],[390,844],[844,390],[1366,768],[1280,576]];
  const p=await browser.newPage({serviceWorkers:'block',reducedMotion:'reduce',hasTouch:true});
  for(const [width,height] of sizes){
    const size=width+'x'+height;
    const capture=async name=>{
      if(process.env.TABLET_SHOTS)await p.screenshot({path:path.join(process.env.TABLET_SHOTS,size+'-'+name+'.png')});
    };
    await p.setViewportSize({width,height});
    await p.goto(base+'?stage=animals');
    await p.waitForSelector('.choices button');
    const result=await p.evaluate(async()=>{
      await document.fonts.ready;
      const q=s=>document.querySelector(s);
      const box=s=>q(s).getBoundingClientRect();
      const set=(s,n)=>{
        const input=q(s+' input');
        input.value=n;
        input.dispatchEvent(new Event('input'));
      };
      const issues={};
      let count=0;
      for(const animal of document.querySelectorAll('.choices button')){
        animal.click();
        for(const topic of document.querySelectorAll('.topics button')){
          topic.click();
          for(const human of [0,7]){
            set('#humanSide',human);
            for(let n=0;n<7;n++){
              set('#animalSide',n);
              count++;
              const check=(ok,key)=>{if(!ok)issues[key]??=[animal.dataset.id,topic.dataset.topic,human,n+1]};
              check(document.documentElement.scrollHeight<=innerHeight,'height');
              check(document.documentElement.scrollWidth<=innerWidth,'width');
              for(const el of document.querySelectorAll('.choices button,.pairFact,.phaseLabel,.insight,.pairCard,.stageControl,.independent')){
                check(el.scrollHeight<=el.clientHeight && el.scrollWidth<=el.clientWidth,el.className||el.dataset.id);
              }
              for(const span of document.querySelectorAll('.choices span')){
                const r=document.createRange();
                r.selectNodeContents(span);
                check(r.getClientRects().length===1 && parseFloat(getComputedStyle(span).fontSize)>=16 &&
                  span.parentElement.offsetHeight===q('.choices button').offsetHeight,'name');
              }
              for(const side of ['#humanSide ','#animalSide ']){
                check(box(side+'.phaseLabel').bottom<=box(side+'.stageControl').top &&
                  box(side+'.stageControl').bottom<=box(side+'.pairFact').top &&
                  box(side+'.pairFact').bottom<=box(side).bottom,side+'controls');
              }
              check(box('.pair').bottom<=box('.independent').top && box('.independent').bottom<=box('.insight').top &&
                box('.insight').bottom<=innerHeight,'summary');
            }
          }
        }
      }
      q('[data-id=orangutan]').click();
      q('[data-topic=food]').click();
      set('#humanSide',5);
      set('#animalSide',4);
      return {issues,count};
    });
    await capture('animals');
    await p.goto(base+'?stage=uterus');
    await p.locator('.lens[data-key=cord]').tap();
    await capture('human');
    const fits=await p.evaluate(()=>{
      const box=s=>document.querySelector(s).getBoundingClientRect();
      return document.documentElement.scrollHeight<=innerHeight && box('#controls').bottom<=innerHeight &&
        box('#discovery').bottom<=box('#controls').top && box('#findings').bottom<=box('#controls').top;
    });
    console.log(size,result,fits);
    assert.equal(fits,true,size);
    assert.deepEqual(result,{issues:{},count:168},size);
  }
  await p.close();
};

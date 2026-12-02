/* Optional real-browser regression: see demo/nms-terminals/README.md. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const playwright = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const engine = process.env.BROWSER || 'chromium';
const output = process.env.ARTIFACT_DIR || '/tmp/nms-login-background';
fs.mkdirSync(output, {recursive:true});

(async () => {
 const browser = await playwright[engine].launch(process.env.BROWSER_EXECUTABLE ? {executablePath:process.env.BROWSER_EXECUTABLE} : {});
 const context = await browser.newContext({viewport:{width:1440,height:960},deviceScaleFactor:2});
 const page = await context.newPage();
 const errors = [];
 page.on('pageerror', error => errors.push(error.message));
 const report = {browser:engine,version:browser.version(),executable:process.env.BROWSER_EXECUTABLE || 'Playwright default'};
 try {
  await page.goto(pathToFileURL(path.resolve(__dirname,'../../demo/nms-terminals/index.html')).href,{waitUntil:'domcontentloaded'});
  await page.getByLabel('User menu').click();
  await page.getByRole('button',{name:'Log out',exact:true}).click();
  await page.locator('#nms-username').fill('draft');
  await page.locator('#nms-password').fill('draft-password');
  await page.evaluate(() => {
   document.activeElement.blur();
   window.originalLoginForm = document.querySelector('.sb-form-login');
  });
  const formBounds = await page.locator('.sb-form-login').boundingBox();
  // Keep the pointer over the form: gold and bending must run without interaction.
  await page.mouse.move(formBounds.x+50,formBounds.y+30);
  await page.waitForTimeout(1000);
  report.autonomous = {start:await page.locator('.sb-wave-svg').evaluate(e=>e.getCurrentTime())};
  assert.equal(await page.locator('.sb-wave-strand.is-interacting').count(),0);
  // A complete bend cycle: capture actual rAF intervals, not a changing CSS value.
  report.frameTiming = await page.evaluate(() => new Promise(resolve => {
   const frames=[]; let first;
   function tick(time){
    first ??= time;frames.push(time);
    if(time-first < 36000)requestAnimationFrame(tick);
    else {
     const intervals=frames.slice(1).map((t,i)=>t-frames[i]).sort((a,b)=>a-b);
     resolve({count:intervals.length,p95:intervals[Math.floor(intervals.length*.95)],max:intervals.at(-1)});
    }
   }
   requestAnimationFrame(tick);
  }));
  report.autonomous.end = await page.locator('.sb-wave-svg').evaluate(e=>e.getCurrentTime());
  assert.ok(report.autonomous.end-report.autonomous.start>35,'native animation keeps running without hover');
  assert.equal(await page.locator('.sb-wave-strand.is-interacting').count(),0,'idle motion needs no local path overrides');
  assert.deepEqual(await page.locator('.sb-form-login').boundingBox(), formBounds,'animation must not move form');
  await page.screenshot({path:path.join(output,'light.png')});

  assert.ok(await page.locator('.sb-wave-gold-light').evaluate(e=>Number(getComputedStyle(e).stopOpacity))>.24,'gold is visible without hover');
  assert.equal(await page.locator('.sb-wave-svg').evaluate(e=>e.animationsPaused()),false,'idle waves keep bending');

  // Native-DPR edge crops at exact consecutive 60Hz animation times.
  // This examines raster output; a passing DOM/geometry check isn't sufficient.
  await page.evaluate(() => {
   window.waveAnimations=document.querySelector('.sb-wave-background').getAnimations({subtree:true});
   waveAnimations.forEach(a=>a.pause());
   document.querySelector('.sb-wave-svg').pauseAnimations();
  });
  report.bend = await page.evaluate(() => {
   const svg=document.querySelector('.sb-wave-svg'),path=svg.querySelector('path');
   function point(time){svg.setCurrentTime(time);const p=path.getPointAtLength(path.getTotalLength()*.34);return {x:p.x,y:p.y};}
   return {start:point(0),middle:point(16),end:point(32)};
  });
  assert.ok(Math.hypot(report.bend.middle.x-report.bend.start.x,report.bend.middle.y-report.bend.start.y)>15,'curve must bend, not just translate its wrapper');
  assert.ok(Math.hypot(report.bend.end.x-report.bend.start.x,report.bend.end.y-report.bend.start.y)<.1,'bend loop must close');
  report.spacing = await page.evaluate(() => {
   const svg=document.querySelector('.sb-wave-svg'),paths=[...svg.querySelectorAll('path')];
   function atX(path,x){
    let lo=0,hi=path.getTotalLength();
    for(let i=0;i<24;i++){const mid=(lo+hi)/2;if(path.getPointAtLength(mid).x<x)lo=mid;else hi=mid;}
    return path.getPointAtLength((lo+hi)/2).y;
   }
   function gaps(time,x){svg.setCurrentTime(time);const ys=paths.map(p=>atX(p,x));return ys.slice(1).map((y,i)=>y-ys[i]);}
   return {leftStart:gaps(0,200),leftEnd:gaps(16,200),rightStart:gaps(0,1400),rightEnd:gaps(16,1400)};
  });
  assert.ok(Math.abs(report.spacing.leftStart[8]-report.spacing.leftEnd[8])<.1,'left spacing stays stable');
  assert.ok(report.spacing.rightEnd[8]-report.spacing.rightStart[8]>2,'right fan must gently open and close');
  assert.ok([...report.spacing.rightStart,...report.spacing.rightEnd].every(gap=>gap>18),'strands stay separated');

  for(const time of [0,8000,16000]){
   await page.evaluate(t=>{waveAnimations.forEach(a=>a.currentTime=0);document.querySelector('.sb-wave-svg').setCurrentTime(t/1000);},time);
   await page.screenshot({path:path.join(output,`bend-${time}.png`)});
  }
  const clips=[];
  for(let i=0;i<120;i++){
   // First second follows the high-contrast gold band; second crosses its seam.
   const time=(i<60?6000:9500)+(i%60)*1000/60;
   await page.evaluate(t=>{waveAnimations.forEach(a=>a.currentTime=t);document.querySelector('.sb-wave-svg').setCurrentTime(t/1000);},time);
   const filename=path.join(output,`edge-${String(i).padStart(2,'0')}.png`);
   await page.screenshot({path:filename,clip:{x:990,y:350,width:390,height:320}});
   clips.push(filename);
  }
  // Adjacent frames at both loop seams and the direction reversal.
  for(const time of [9999,10001,15999,16001,17999,18001,31999,32001,35999,36001]){
   await page.evaluate(t=>{waveAnimations.forEach(a=>a.currentTime=t);document.querySelector('.sb-wave-svg').setCurrentTime(t/1000);},time);
   await page.screenshot({path:path.join(output,`seam-${time}.png`),clip:{x:990,y:350,width:390,height:320}});
  }
  const decoder = await context.newPage();
  report.edgeContinuity = await decoder.evaluate(async encoded => {
   const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d',{willReadFrequently:true});
   let previous,previousInk,background;
   const result={frames:encoded.length,minInk:Infinity,maxGoldPixels:0,maxRelativeInkStep:0,maxEdgeMeanStep:0};
   let index=0;
   for(const png of encoded){
    if(index++===60){previous=null;previousInk=null;} // Separate time windows.
    const image=new Image();image.src='data:image/png;base64,'+png;await image.decode();
    canvas.width=image.width;canvas.height=image.height;ctx.drawImage(image,0,0);
    const data=ctx.getImageData(0,0,canvas.width,canvas.height).data;
    if(!background){
     // A strand can cross the corner pixel; use the dominant flat background.
     const colors=new Map();let best=0,color=0;
     for(let i=0;i<data.length;i+=16){
      const rgb=(data[i]<<16)|(data[i+1]<<8)|data[i+2],count=(colors.get(rgb)||0)+1;
      colors.set(rgb,count);if(count>best){best=count;color=rgb;}
     }
     background=[color>>16,(color>>8)&255,color&255];
    }
    let ink=0,delta=0,edges=0,gold=0;
    for(let i=0;i<data.length;i+=4){
     const contrast=Math.max(...background.map((b,c)=>Math.abs(data[i+c]-b)));
     ink+=contrast;
     if(data[i]>data[i+2]+5 && data[i+1]>data[i+2]+3)gold++;
     if(previous){
      const before=Math.max(...background.map((b,c)=>Math.abs(previous[i+c]-b)));
      if(Math.max(contrast,before)>6){edges++;delta+=Math.max(...background.map((_,c)=>Math.abs(data[i+c]-previous[i+c])));}
     }
    }
    result.minInk=Math.min(result.minInk,ink);
    result.maxGoldPixels=Math.max(result.maxGoldPixels,gold);
    if(previous){
     result.maxRelativeInkStep=Math.max(result.maxRelativeInkStep,Math.abs(ink-previousInk)/previousInk);
     result.maxEdgeMeanStep=Math.max(result.maxEdgeMeanStep,delta/Math.max(1,edges));
    }
    previous=data;previousInk=ink;
   }
   return result;
  },clips.map(file=>fs.readFileSync(file).toString('base64')));
  await decoder.close();
  assert.ok(report.edgeContinuity.maxGoldPixels>200,'autonomous gold must be visible in the raster output without hover');
  assert.ok(report.edgeContinuity.minInk>10000,'waves must be visible in the raster output');
  assert.ok(report.edgeContinuity.maxRelativeInkStep<.08,'wave contrast must not flash between adjacent frames');
  assert.ok(report.edgeContinuity.maxEdgeMeanStep<12,'wave edge pixels must remain temporally coherent');
  await page.evaluate(()=>{waveAnimations.forEach(a=>a.play());document.querySelector('.sb-wave-svg').unpauseAnimations();});
  await page.locator('#themeBtn').click();
  await page.mouse.move(formBounds.x+50,formBounds.y+30);
  await page.waitForTimeout(2200);
  await page.screenshot({path:path.join(output,'dark.png')});
  assert.equal(await page.locator('#nms-username').inputValue(),'draft');
  assert.equal(await page.evaluate(()=>document.querySelector('.sb-form-login')===originalLoginForm),true);
  // Theme change in the other direction, with focus retained while typing.
  await page.locator('#nms-password').focus();
  await page.evaluate(()=>toggleTheme());
  await page.waitForTimeout(650);
  assert.equal(await page.locator('#nms-password').evaluate(e=>e===document.activeElement),true);
  await page.evaluate(()=>document.activeElement.blur());
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.waitForTimeout(300);
  const still = await page.screenshot();
  await page.waitForTimeout(500);
  assert.ok(still.equals(await page.screenshot()),'reduced-motion rendering must stay static');
  await page.emulateMedia({reducedMotion:'no-preference'});
  for(const width of [320,375,768]){
   await page.setViewportSize({width,height:667});
   await page.waitForTimeout(300);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,'horizontal overflow');
   assert.equal(await page.evaluate(()=>document.querySelector('.sb-form-login')===originalLoginForm),true);
   await page.screenshot({path:path.join(output,`width-${width}.png`)});
  }
  await page.locator('#nms-username').fill('admin');
  await page.locator('#nms-password').fill('admin');
  await page.locator('#nms-password').press('Enter');
  await page.getByLabel('User menu').waitFor();
  assert.equal(await page.locator('.sb-wave-background').count(),0,'login must dispose decorative layers');
  await page.getByLabel('User menu').click();
  await page.getByRole('button',{name:'Log out',exact:true}).click();
  assert.equal(await page.locator('.sb-wave-background').count(),1,'logout must mount exactly once');
  assert.deepEqual(errors,[]);
  report.passed=true;
  report.artifacts=output;
  fs.writeFileSync(path.join(output,'report.json'),JSON.stringify(report,null,2));
  console.log(JSON.stringify(report,null,2));
 } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});

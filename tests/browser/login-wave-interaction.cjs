/* Optional real-browser interaction regression; see demo/nms-terminals/README.md. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const playwright = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const engine = process.env.BROWSER || 'chromium';
const output = process.env.ARTIFACT_DIR || '/tmp/nms-login-wave-interaction';
const url = pathToFileURL(path.resolve(__dirname,'../../demo/nms-terminals/index.html')).href;
fs.mkdirSync(output,{recursive:true});

// Read rendered geometry at fixed screen X coordinates, including the SVG transform.
function geometry({xs=[200,1100],index=8}={}) {
 const paths=[...document.querySelectorAll('.sb-wave-strand')],wave=paths[index];
 function pointAtX(x){
  const matrix=wave.getScreenCTM();let low=0,high=wave.getTotalLength();
  for(let i=0;i<28;i++){
   const middle=(low+high)/2,p=wave.getPointAtLength(middle);
   if(new DOMPoint(p.x,p.y).matrixTransform(matrix).x<x)low=middle;else high=middle;
  }
  const p=wave.getPointAtLength((low+high)/2),screen=new DOMPoint(p.x,p.y).matrixTransform(matrix);
  return {x:screen.x,y:screen.y};
 }
 return {pathCount:paths.length,points:xs.map(pointAtX)};
}
function freeze(time){
 document.querySelector('.sb-wave-background').getAnimations({subtree:true}).forEach(a=>{a.pause();a.currentTime=0;});
 const svg=document.querySelector('.sb-wave-svg');svg.pauseAnimations();svg.setCurrentTime(time);
}
async function raster(encoded){
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{willReadFrequently:true});
 const result=[];
 for(const source of encoded){
  const image=new Image();image.src='data:image/png;base64,'+source;await image.decode();
  canvas.width=image.width;canvas.height=image.height;ctx.drawImage(image,0,0);
  const bytes=ctx.getImageData(0,0,canvas.width,canvas.height).data;
  let gold=0,primary=0;const bounds={left:Infinity,right:-Infinity,top:Infinity,bottom:-Infinity};
  for(let i=0;i<bytes.length;i+=4){
   const r=bytes[i],g=bytes[i+1],b=bytes[i+2];
   if(r>b+5&&g>b+3)gold++;
   if(b>r+35&&b>g+15){
    primary++;const x=(i/4)%canvas.width,y=Math.floor(i/4/canvas.width);
    bounds.left=Math.min(bounds.left,x);bounds.right=Math.max(bounds.right,x);
    bounds.top=Math.min(bounds.top,y);bounds.bottom=Math.max(bounds.bottom,y);
   }
  }
  result.push({width:canvas.width,height:canvas.height,gold,primary,primaryBounds:primary?bounds:null});
 }
 return result;
}
async function outsideInteraction({encoded,target,clip}){
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{willReadFrequently:true}),pixels=[];
 for(const source of encoded){
  const image=new Image();image.src='data:image/png;base64,'+source;await image.decode();
  canvas.width=image.width;canvas.height=image.height;ctx.drawImage(image,0,0);
  pixels.push(ctx.getImageData(0,0,canvas.width,canvas.height).data);
 }
 const [before,after]=pixels,scale=canvas.width/clip.width,counts=new Map();let count=0,color=0;
 for(let i=0;i<before.length;i+=16){
  const rgb=(before[i]<<16)|(before[i+1]<<8)|before[i+2],next=(counts.get(rgb)||0)+1;
  counts.set(rgb,next);if(next>count){count=next;color=rgb;}
 }
 const background=[color>>16,(color>>8)&255,color&255];let edges=0,total=0,max=0;
 for(let i=0;i<before.length;i+=4){
  const x=(i/4)%canvas.width/scale+clip.x,y=Math.floor(i/4/canvas.width)/scale+clip.y;
  if(Math.abs(x-target.x)<150&&Math.abs(y-target.y)<90)continue;
  const contrast=Math.max(...background.map((b,c)=>Math.max(Math.abs(before[i+c]-b),Math.abs(after[i+c]-b))));
  if(contrast<6)continue;
  const delta=Math.max(...background.map((_,c)=>Math.abs(before[i+c]-after[i+c])));
  edges++;total+=delta;max=Math.max(max,delta);
 }
 return {edges,meanEdgeDelta:total/Math.max(1,edges),maxDelta:max};
}
async function loginPage(page){
 await page.goto(url,{waitUntil:'domcontentloaded'});
 await page.getByLabel('User menu').click();
 await page.getByRole('button',{name:'Log out',exact:true}).click();
}

(async()=>{
 const browser=await playwright[engine].launch(process.env.BROWSER_EXECUTABLE?{executablePath:process.env.BROWSER_EXECUTABLE}:{});
 const context=await browser.newContext({viewport:{width:1440,height:960},deviceScaleFactor:2});
 const page=await context.newPage(),errors=[];
 const report={browser:engine,version:browser.version(),artifacts:output};
 page.on('pageerror',error=>errors.push(error.message));
 try{
  await loginPage(page);
  await page.locator('#nms-username').fill('retained draft');
  await page.evaluate(()=>{document.activeElement.blur();window.originalLoginForm=document.querySelector('.sb-form-login');});
  const form=await page.locator('.sb-form-login').boundingBox();
  const leave=()=>page.mouse.move(form.x+70,form.y+70);
  await leave();await page.waitForTimeout(1000);await page.evaluate(freeze,6);
  report.before=await page.evaluate(geometry,{});
  const target=report.before.points[1];
  const clip={x:970,y:Math.max(150,Math.min(450,target.y-200)),width:450,height:420};
  const images=[];
  images.push(await page.screenshot({path:path.join(output,'idle.png'),clip}));
  await page.evaluate(()=>{
   const background=document.querySelector('.sb-wave-background');
   window.nodeCounts={initial:background.querySelectorAll('*').length,peak:background.querySelectorAll('*').length};
   window.nodeObserver=new MutationObserver(()=>{nodeCounts.peak=Math.max(nodeCounts.peak,background.querySelectorAll('*').length);});
   nodeObserver.observe(background,{childList:true,subtree:true});
  });
  await page.mouse.move(target.x,target.y-6);await page.waitForTimeout(300);
  report.active=await page.evaluate(geometry,{});
  images.push(await page.screenshot({path:path.join(output,'active.png'),clip}));
  report.deformation={local:report.active.points[1].y-target.y,far:report.active.points[0].y-report.before.points[0].y};
  assert.ok(Math.abs(report.deformation.local)>.3,'the nearby curve actually bends');
  assert.ok(Math.abs(report.deformation.local)<7,'deformation stays small');
  assert.ok(Math.abs(report.deformation.far)<.1,'distant geometry must not move');
  // Repeated motion and rapid re-entry must reuse the bounded gradient/path pool.
  for(let i=0;i<60;i++){
   await page.mouse.move(target.x+Math.sin(i*.22)*60,target.y-6+Math.cos(i*.28)*18);
   await page.waitForTimeout(16);
  }
  await leave();await page.waitForTimeout(120);
  await page.mouse.move(target.x,target.y-6);await page.waitForTimeout(120);
  await leave();await page.waitForTimeout(1300);
  images.push(await page.screenshot({path:path.join(output,'decayed.png'),clip}));
  report.restored=await page.evaluate(geometry,{});
  report.nodes=await page.evaluate(()=>{
   nodeObserver.disconnect();return {...nodeCounts,final:document.querySelector('.sb-wave-background').querySelectorAll('*').length};
  });
  assert.equal(report.before.pathCount,18);assert.equal(report.restored.pathCount,18);
  assert.equal(report.nodes.final,report.nodes.initial,'all detached native animations are restored');
  assert.ok(report.nodes.peak<=report.nodes.initial,'pointer history must not accumulate DOM nodes');
  assert.equal(await page.locator('.sb-wave-strand.is-interacting').count(),0,'interaction ownership ends after decay');
  assert.equal(await page.locator('.sb-wave-background.is-interacting').count(),0,'temporary interaction loop settles');
  assert.ok(Math.abs(report.restored.points[1].y-target.y)<.1,'native SMIL resumes at the same pose');
  assert.deepEqual(await page.locator('.sb-form-login').boundingBox(),form,'interaction cannot move the form');
  // Handoff also needs to match at the bend reversal and the cycle boundary.
  report.handoffs=[];
  for(const time of [16,32]){
   await page.evaluate(freeze,time);const before=await page.evaluate(geometry,{}),point=before.points[1];
   await page.mouse.move(point.x,point.y-6);await page.waitForTimeout(160);
   await leave();await page.waitForTimeout(1300);
   const after=await page.evaluate(geometry,{}),error=Math.abs(after.points[1].y-before.points[1].y);
   report.handoffs.push({time,error});assert.ok(error<.1,'SMIL handoff has no phase jump');
  }
  // Change the theme while a local strand owns its color, keeping the form/draft alive.
  await page.evaluate(freeze,6);await page.mouse.move(target.x,target.y-6);await page.waitForTimeout(180);
  report.lightPrimary=await page.locator('.sb-wave-svg').evaluate(e=>getComputedStyle(e).color);
  await page.evaluate(()=>toggleTheme());await page.waitForTimeout(250);
  report.darkPrimary=await page.locator('.sb-wave-svg').evaluate(e=>getComputedStyle(e).color);
  images.push(await page.screenshot({path:path.join(output,'dark-active.png'),clip}));
  assert.equal(await page.evaluate(()=>document.querySelector('.sb-form-login')===originalLoginForm),true);
  assert.equal(await page.locator('#nms-username').inputValue(),'retained draft');
  // The independent theme-button icon transition lasts 600ms; let it finish
  // before comparing whole-page reduced-motion screenshots.
  await page.waitForFunction(()=>![...document.querySelector('#themeBtn').classList].some(name=>name.startsWith('anim-')));
  await page.emulateMedia({reducedMotion:'reduce'});await page.evaluate(()=>document.activeElement.blur());await page.waitForTimeout(250);
  assert.equal(await page.locator('.sb-wave-strand.is-interacting').count(),0,'reduced motion clears local effects');
  const still=await page.screenshot();await page.waitForTimeout(500);
  assert.ok(still.equals(await page.screenshot()),'reduced motion stays visually static');
  for(const width of [320,375]){
   await page.setViewportSize({width,height:667});await page.waitForTimeout(100);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,'no horizontal overflow');
  }
  const decoder=await context.newPage();report.raster=await decoder.evaluate(raster,images.map(image=>image.toString('base64')));
  report.outsideInteraction=await decoder.evaluate(outsideInteraction,{encoded:images.slice(0,2).map(image=>image.toString('base64')),target,clip});
  await decoder.close();
  const [idle,active,decayed,dark]=report.raster;
  assert.ok(idle.gold>200,'gold sweeps without hover');assert.equal(idle.primary,0);
  assert.ok(active.primary>20,'Primary trail is present in raster output');assert.ok(decayed.primary<10,'trail fades completely');
  assert.ok(active.primaryBounds.right-active.primaryBounds.left<440,'Primary stays local horizontally');
  assert.ok(active.primaryBounds.bottom-active.primaryBounds.top<180,'Primary stays on nearby strands');
  assert.ok(report.outsideInteraction.meanEdgeDelta<1,'untouched strands retain their native color and raster edges');
  assert.ok(dark.primary>20&&dark.gold>200,'Primary and autonomous gold remain visible in the dark theme');
  const touch=await browser.newContext({viewport:{width:375,height:667},deviceScaleFactor:2,isMobile:true,hasTouch:true});
  const touchPage=await touch.newPage();touchPage.on('pageerror',error=>errors.push(error.message));await loginPage(touchPage);
  const start=await touchPage.locator('.sb-wave-svg').evaluate(e=>e.getCurrentTime());
  await touchPage.touchscreen.tap(300,550);await touchPage.waitForTimeout(500);
  report.touch=await touchPage.evaluate(()=>({fine:matchMedia('(hover: hover) and (pointer: fine)').matches,time:document.querySelector('.sb-wave-svg').getCurrentTime(),active:document.querySelectorAll('.sb-wave-strand.is-interacting').length}));
  assert.equal(report.touch.fine,false);assert.equal(report.touch.active,0);assert.ok(report.touch.time-start>.35,'touch keeps ambient motion without mouse effects');
  await touch.close();assert.deepEqual(errors,[]);report.passed=true;
 }catch(error){report.failure=error.message;throw error;}
 finally{fs.writeFileSync(path.join(output,'report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});

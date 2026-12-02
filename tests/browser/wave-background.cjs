/* Shared Wave Background integration: plain host, options, teardown and DS playground. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const playwright = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const engine = process.env.BROWSER || 'chromium';
const output = process.env.ARTIFACT_DIR || '/tmp/spacebridge-wave-background';
const repo = path.resolve(__dirname,'../..');
fs.mkdirSync(output,{recursive:true});

// A rendered point avoids assumptions about container scaling or native SVG phases.
function targetPoint(id){
 const wave=document.querySelector('#'+id+' .sb-wave-strand:nth-of-type(9)') || document.querySelectorAll('#'+id+' .sb-wave-strand')[8];
 const point=wave.getPointAtLength(wave.getTotalLength()*.72),screen=new DOMPoint(point.x,point.y).matrixTransform(wave.getScreenCTM());
 return {x:screen.x,y:screen.y};
}
function snapshot(id){
 const host=document.getElementById(id),svg=host.querySelector('.sb-wave-svg');
 return {svgCount:host.querySelectorAll('.sb-wave-svg').length,paths:host.querySelectorAll('.sb-wave-strand').length,
  active:host.querySelectorAll('.is-interacting').length,time:svg?.getCurrentTime(),paused:svg?.animationsPaused(),
  primary:svg&&getComputedStyle(svg).color,stops:[...host.querySelectorAll('.sb-wave-local-gradient stop')].map(e=>e.getAttribute('stop-color'))};
}
function instrumentation(){
 const add=EventTarget.prototype.addEventListener,remove=EventTarget.prototype.removeEventListener,records=[];
 EventTarget.prototype.addEventListener=function(type,listener,options){
  const capture=typeof options==='boolean'?options:!!options?.capture;
  if(!records.some(r=>r.target===this&&r.type===type&&r.listener===listener&&r.capture===capture))records.push({target:this,type,listener,capture});
  return add.call(this,type,listener,options);
 };
 EventTarget.prototype.removeEventListener=function(type,listener,options){
  const capture=typeof options==='boolean'?options:!!options?.capture;
  const index=records.findIndex(r=>r.target===this&&r.type===type&&r.listener===listener&&r.capture===capture);
  if(index!==-1)records.splice(index,1);
  return remove.call(this,type,listener,options);
 };
 const raf=window.requestAnimationFrame.bind(window),cancel=window.cancelAnimationFrame.bind(window),pending=new Set();
 window.requestAnimationFrame=callback=>{let id=raf(time=>{pending.delete(id);callback(time);});pending.add(id);return id;};
 window.cancelAnimationFrame=id=>{pending.delete(id);cancel(id);};
 window.waveResources=()=>({listeners:records.length,pendingFrames:pending.size,svgCount:document.querySelectorAll('.sb-wave-svg').length});
}

(async()=>{
 const browser=await playwright[engine].launch(process.env.BROWSER_EXECUTABLE?{executablePath:process.env.BROWSER_EXECUTABLE}:{});
 const context=await browser.newContext({viewport:{width:1440,height:960},deviceScaleFactor:2});
 const page=await context.newPage(),errors=[],report={browser:engine,version:browser.version(),artifacts:output};
 page.on('pageerror',error=>errors.push(error.message));
 try{
  // Only runtime CSS/JS and the real token source are loaded: no NMS or DS framework.
  await page.setContent('<html data-theme="light"><head></head><body style="margin:0"><section id="scope-a" data-theme="light"><div id="host-a" style="width:700px;height:650px;background:var(--surface-1)"><input data-wave-ignore value="retained draft" aria-label="Retained draft" style="position:absolute;top:16px;left:16px"></div></section><section id="scope-b" data-theme="light"><div id="host-b" style="position:absolute;top:0;left:720px;width:700px;height:650px;background:var(--surface-1)"></div></section></body></html>');
  await page.addScriptTag({path:path.join(repo,'js/tokens.js')});
  await page.addStyleTag({path:path.join(repo,'effects/wave-background/wave-background.css')});
  await page.addScriptTag({path:path.join(repo,'effects/wave-background/wave-background.js')});
  await page.evaluate(instrumentation);
  await page.evaluate(()=>{
   window.originalInput=document.querySelector('input');
   window.disposeA=sbMountWaveBackground(document.getElementById('host-a'));
   window.disposeB=sbMountWaveBackground(document.getElementById('host-b'),{interactive:false});
  });
  report.initial=await page.evaluate(()=>waveResources());
  assert.equal(report.initial.svgCount,2,'two independent instances mount');
  assert.equal(await page.evaluate(()=>new Set([...document.querySelectorAll('svg [id]')].map(e=>e.id)).size===document.querySelectorAll('svg [id]').length),true,'SVG gradient IDs stay unique');
  const before=await page.evaluate(snapshot,'host-a');await page.waitForTimeout(300);
  assert.ok((await page.evaluate(snapshot,'host-a')).time-before.time>.15,'native motion runs without hover');
  assert.equal((await page.evaluate(()=>waveResources())).pendingFrames,0,'idle native motion schedules no JS frames');
  await page.evaluate(()=>document.getElementById('host-a').style.transform='translateY(1200px)');
  await page.waitForTimeout(150);
  assert.equal((await page.evaluate(snapshot,'host-a')).paused,true,'offscreen containers pause native animation');
  await page.evaluate(()=>document.getElementById('host-a').style.transform='');
  await page.waitForTimeout(150);
  assert.equal((await page.evaluate(snapshot,'host-a')).paused,false,'visible containers resume animation');
  const point=await page.evaluate(targetPoint,'host-a');
  await page.mouse.move(point.x,point.y);await page.waitForTimeout(200);
  assert.ok((await page.evaluate(snapshot,'host-a')).active>0,'plain host accepts pointer interaction');
  assert.equal((await page.evaluate(snapshot,'host-b')).active,0,'another host is not affected');
  const light=await page.evaluate(snapshot,'host-a');
  await page.evaluate(()=>document.getElementById('scope-a').setAttribute('data-theme','dark'));await page.waitForTimeout(160);
  const dark=await page.evaluate(snapshot,'host-a');
  report.scopedTheme={light:light.primary,dark:dark.primary,other:(await page.evaluate(snapshot,'host-b')).primary};
  assert.notEqual(dark.primary,light.primary,'theme is inherited from the host ancestor');
  assert.notDeepEqual(dark.stops,light.stops,'active trail palette follows scoped theme changes');
  assert.equal(report.scopedTheme.other,light.primary,'other instance retains its own palette');
  await page.locator('input').focus();await page.mouse.move(60,25);await page.waitForTimeout(1400);
  assert.equal((await page.evaluate(snapshot,'host-a')).active,0,'excluded content ends interaction');
  assert.equal(await page.evaluate(()=>document.querySelector('input')===originalInput&&document.activeElement===originalInput),true,'form identity and focus are preserved');
  assert.equal(await page.locator('input').inputValue(),'retained draft');
  const pointB=await page.evaluate(targetPoint,'host-b');await page.mouse.move(pointB.x,pointB.y);await page.waitForTimeout(180);
  assert.equal((await page.evaluate(snapshot,'host-b')).active,0,'interactive:false disables local effects');
  // Explicit static mode disables both native/CSS motion and interaction.
  await page.evaluate(()=>{disposeA();disposeA();window.disposeA=sbMountWaveBackground(document.getElementById('host-a'),{motion:false});document.activeElement.blur();});
  const staticBefore=await page.evaluate(snapshot,'host-a'),image=await page.locator('#host-a').screenshot({path:path.join(output,'static.png')});
  const staticPoint=await page.evaluate(targetPoint,'host-a');await page.mouse.move(staticPoint.x,staticPoint.y);await page.waitForTimeout(450);
  const staticAfter=await page.evaluate(snapshot,'host-a');
  assert.equal(staticAfter.paused,true);assert.equal(staticBefore.time,staticAfter.time);assert.equal(staticAfter.active,0);
  assert.ok(image.equals(await page.locator('#host-a').screenshot()),'motion:false has a stable raster');
  // Repeated mount/unmount must release document, root and media-query listeners.
  await page.evaluate(()=>{disposeA();disposeB();});
  report.afterDispose=await page.evaluate(()=>waveResources());
  assert.deepEqual(report.afterDispose,{listeners:0,pendingFrames:0,svgCount:0});
  const replacement=await page.evaluate(()=>{
   const root=document.getElementById('host-a'),first=sbMountWaveBackground(root),second=sbMountWaveBackground(root);
   first();const count=root.querySelectorAll('.sb-wave-svg').length;second();return count;
  });
  assert.equal(replacement,1,'replacing a mount leaves exactly one live instance');
  await page.evaluate(()=>{
   const root=document.getElementById('host-a');
   for(let i=0;i<30;i++){const dispose=sbMountWaveBackground(root);root.dispatchEvent(new PointerEvent('pointermove',{clientX:400,clientY:400,pointerType:'mouse'}));dispose();dispose();}
  });
  report.afterRepeatedDispose=await page.evaluate(()=>waveResources());
  assert.deepEqual(report.afterRepeatedDispose,report.afterDispose,'teardown releases all per-instance work');
  assert.equal(await page.evaluate(()=>document.querySelector('input')===originalInput),true);
  await page.setViewportSize({width:375,height:812});
  await page.evaluate(()=>{
   document.getElementById('host-b').style.display='none';document.getElementById('host-a').style.width='100%';
   window.disposeA=sbMountWaveBackground(document.getElementById('host-a'));
  });
  await page.waitForTimeout(100);
  report.mobileRuntime=await page.locator('#host-a').boundingBox();
  assert.equal(report.mobileRuntime.width,375,'the standalone host fills the mobile viewport');
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,'standalone runtime does not overflow');
  await page.screenshot({path:path.join(output,'runtime-mobile.png')});
  await page.evaluate(()=>disposeA());
  await page.setViewportSize({width:1440,height:960});

  // Real DS route and native playground controls consume the shared runtime.
  await page.goto(pathToFileURL(path.join(repo,'index.html')).href+'#wave-background',{waitUntil:'domcontentloaded'});
  await page.locator('#pg-wave-background-preview .sb-wave-svg').waitFor();
  await page.evaluate(()=>{window.oldWave=document.querySelector('#pg-wave-background-preview .sb-wave-svg');SB_PG.set('wave-background','motion',false);});
  await page.waitForTimeout(100);
  assert.equal(await page.locator('#pg-wave-background-preview .sb-wave-svg').evaluate(e=>e.animationsPaused()),true);
  assert.equal(await page.evaluate(()=>oldWave.animationsPaused()),true,'re-render pauses detached SVG');
  assert.equal(await page.locator('#pg-wave-background-preview .sb-wave-svg').count(),1);
  await page.evaluate(()=>{SB_PG.set('wave-background','motion',true);SB_PG.set('wave-background','interactive',false);});
  assert.equal(await page.locator('#pg-wave-background-preview .sb-wave-svg').evaluate(e=>e.animationsPaused()),false);
  await page.screenshot({path:path.join(output,'ds-desktop.png')});
  await page.setViewportSize({width:375,height:812});await page.waitForTimeout(150);
  // The existing DS shell has a fixed sidebar. A zero-width preview is not a
  // successful responsive check, even when document.scrollWidth reports no overflow.
  report.dsMobileShell=await page.locator('#sb-wave-preview').boundingBox();
  if(report.dsMobileShell.width<200)report.dsMobileLimitation='Existing fixed DS sidebar leaves no mobile preview area; runtime is tested separately.';
  await page.setViewportSize({width:1440,height:960});
  await page.evaluate(()=>{window.departingWave=document.querySelector('#pg-wave-background-preview .sb-wave-svg');navigate('getting-started');});
  await page.waitForTimeout(100);
  assert.equal(await page.evaluate(()=>departingWave.animationsPaused()),true,'navigation disposes preview animation');
  assert.equal(await page.locator('#pg-wave-background-preview').count(),0);
  await page.locator('#gs-wave-preview .sb-wave-svg').waitFor();
  assert.equal(await page.locator('#gs-wave-preview .sb-wave-svg').evaluate(e=>e.animationsPaused()),true,'Getting started preview stays static');
  await page.evaluate(()=>{window.overviewWave=document.querySelector('#gs-wave-preview .sb-wave-svg');navigate('buttons');});
  assert.equal(await page.locator('.sb-wave-svg').count(),0,'leaving Getting started removes its static instance');
  assert.equal(await page.evaluate(()=>overviewWave.animationsPaused()),true);
  report.ds={route:true,controls:true,navigationCleanup:true};
  assert.deepEqual(errors,[]);report.passed=true;
 }catch(error){report.failure=error.message;throw error;}
 finally{fs.writeFileSync(path.join(output,'report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});

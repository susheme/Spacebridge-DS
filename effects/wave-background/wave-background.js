/* Native SVG owns idle motion; a bounded local interaction temporarily owns touched strands. */
(() => {
 'use strict';
 const NS='http://www.w3.org/2000/svg',COUNT=18,LIFETIME=800,HISTORY=4,STOPS=32;
 let sequence=0;
 const mounts=new WeakMap();
 function element(name,attributes,parent){
  const node=document.createElementNS(NS,name);
  for(const [key,value] of Object.entries(attributes))node.setAttribute(key,value);
  if(parent)parent.appendChild(node);
  return node;
 }
 function pose(i,bend){
  const v=i/17,y=422+i*22,spread=(i-8.5)*2*bend;
  const a=[-180,y+10,130,y+48+bend*12,185+bend*30,y+248-bend*30,425+bend*28,y+190-bend*24];
  const b=[...a.slice(6),2*a[6]-a[4],2*a[7]-a[5],825+bend*30,y-140-v*35+bend*30+spread*.15,1050+bend*36,y-130+bend*20+spread*.3];
  const c=[...b.slice(6),2*b[6]-b[4],2*b[7]-b[5],1390,y-70-bend*12+spread*.85,1620,y-100+spread];
  return [a,b,c];
 }
 const number=n=>Number(n.toFixed(4));
 function pathData(parts){return `M ${number(parts[0][0])} ${number(parts[0][1])}`+parts.map(p=>' C '+p.slice(2).map(number).join(' ')).join('');}
 function split(p){
  const a=[(p[0]+p[2])/2,(p[1]+p[3])/2],b=[(p[2]+p[4])/2,(p[3]+p[5])/2],c=[(p[4]+p[6])/2,(p[5]+p[7])/2];
  const d=[(a[0]+b[0])/2,(a[1]+b[1])/2],e=[(b[0]+c[0])/2,(b[1]+c[1])/2],m=[(d[0]+e[0])/2,(d[1]+e[1])/2];
  return [[...p.slice(0,2),...a,...d,...m],[...m,...e,...c,...p.slice(6)]];
 }
 function subdivide(parts){for(let j=0;j<3;j++)parts=parts.flatMap(split);return parts;}
 const mix=(a,b,t)=>a.map((p,j)=>p.map((v,k)=>v+(b[j][k]-v)*t));
 function ease(x){
  let t=x;
  for(let i=0;i<6;i++){
   const u=1-t,fx=3*u*u*t*.42+3*u*t*t*.58+t*t*t-x;
   const dx=3*u*u*.42+6*u*t*.16+3*t*t*.42;
   t=Math.max(0,Math.min(1,t-fx/dx));
  }
  return t*t*(3-2*t);
 }
 function phase(time){let t=(time%32)/16;if(t>1)t=2-t;return ease(t);}
 function cubic(p,t,k){const u=1-t;return u*u*u*p[k]+3*u*u*t*p[k+2]+3*u*t*t*p[k+4]+t*t*t*p[k+6];}
 function yAt(parts,x){
  const p=parts.find(p=>x<=p[6])||parts[2];let lo=0,hi=1;
  for(let i=0;i<13;i++){const t=(lo+hi)/2;if(cubic(p,t,0)<x)lo=t;else hi=t;}
  return cubic(p,(lo+hi)/2,1);
 }
 function kernel(x){if(Math.abs(x)>=1)return 0;const q=1-x*x;return q*q*q;}
 function fade(age){const t=Math.max(0,1-age/LIFETIME);return t*t*(3-2*t);}
 function rgba(color,opacity=1){const rgb=color.match(/[\d.]+/g).map(Number);return [rgb[0],rgb[1],rgb[2],opacity];}
 function blend(a,b,t){return a.map((v,i)=>v+(b[i]-v)*t);}
 function waves(){
  const id='sb-wave-gold-'+(++sequence);
  const svg=element('svg',{class:'sb-wave-svg',viewBox:'0 0 1440 960',preserveAspectRatio:'none',focusable:'false'});
  const defs=element('defs',{},svg),gradient=element('linearGradient',{id,gradientUnits:'userSpaceOnUse',x1:'-720',x2:'0',y1:'0',y2:'0'},defs);
  const colors=[element('stop',{offset:'0',class:'sb-wave-stop'},gradient),element('stop',{offset:'.35',class:'sb-wave-stop sb-wave-gold-light'},gradient),element('stop',{offset:'.65',class:'sb-wave-stop sb-wave-gold-deep'},gradient),element('stop',{offset:'1',class:'sb-wave-stop'},gradient)];
  // Endpoint animation repaints correctly in WebKit; animated gradientTransform may not.
  element('animate',{attributeName:'x1',from:'-720',to:'1440',dur:'10s',repeatCount:'indefinite'},gradient);
  element('animate',{attributeName:'x2',from:'0',to:'2160',dur:'10s',repeatCount:'indefinite'},gradient);
  const strands=[];
  for(let i=0;i<COUNT;i++){
   const a=pose(i,-1),b=pose(i,1),start=pathData(a),end=pathData(b);
   const path=element('path',{class:'sb-wave-strand',d:start,fill:'none',stroke:`url(#${id})`,'stroke-width':'1.05','vector-effect':'non-scaling-stroke'},svg);
   const animation=element('animate',{attributeName:'d',begin:'0s',values:`${start};${end};${start}`,dur:'32s',repeatCount:'indefinite',calcMode:'spline',keyTimes:'0;.5;1',keySplines:'.42 0 .58 1;.42 0 .58 1'},path);
   const local=element('linearGradient',{id:id+'-'+i,class:'sb-wave-local-gradient',gradientUnits:'userSpaceOnUse',x1:'-180',x2:'1620',y1:'0',y2:'0'},defs);
   const stops=Array.from({length:STOPS},()=>element('stop',{offset:'1'},local));
   strands.push({a,b,smallA:subdivide(a),smallB:subdivide(b),path,animation,local,stops,stopState:stops.map(()=>[]),active:false});
  }
  return {svg,strands,colors,id};
 }
 // Mount once per host; callers dispose before removing the host (including SPA routes).
 window.sbMountWaveBackground=(root,options={})=>{
  if(!root||root.nodeType!==1)throw new TypeError('Wave Background needs an Element host.');
  const motion=options.motion!==false,interactive=options.interactive!==false;
  const exclude=options.exclude===undefined?'[data-wave-ignore]':options.exclude;
  if(exclude)root.matches(exclude); // Validate the selector before changing an existing mount.
  const old=mounts.get(root);if(old)old();
  const ownedHostClass=!root.classList.contains('sb-wave-host');
  const background=document.createElement('div');background.className='sb-wave-background';background.setAttribute('aria-hidden','true');
  const response=document.createElement('div');response.className='sb-wave-response';
  const drift=document.createElement('div');drift.className='sb-wave-drift';
  const {svg,strands,colors,id}=waves();drift.appendChild(svg);response.appendChild(drift);background.appendChild(response);
  root.prepend(background);root.classList.add('sb-wave-host');svg.setCurrentTime(3.5);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(hover: hover) and (pointer: fine)');
  let frame=0,previousTime=0,pointer=null,live=null,bend=null,history=[],lastSample=0,disposed=false,inView=true,palette;
  function readPalette(){
   palette=colors.map(stop=>{const style=getComputedStyle(stop);return rgba(style.stopColor,Number(style.stopOpacity));});
   palette.push(rgba(getComputedStyle(svg).color,.9));
  }
  readPalette();
  const themeObserver=new MutationObserver(readPalette);
  // Scoped themes may live on the host or any ancestor, not just <html>.
  for(let ancestor=root;ancestor;ancestor=ancestor.parentElement)
   themeObserver.observe(ancestor,{attributes:true,attributeFilter:['data-theme']});
  function restore(strand,t){
   if(!strand.active)return;
   // Set the matching pose before restoring the document-aligned native animation.
   strand.path.setAttribute('d',pathData(mix(strand.a,strand.b,t)));
   strand.path.setAttribute('stroke',`url(#${id})`);strand.path.classList.remove('is-interacting');
   strand.path.appendChild(strand.animation);strand.active=false;
  }
  function weights(x,y,t){
   const top=yAt(mix(strands[0].a,strands[0].b,t),x),bottom=yAt(mix(strands[17].a,strands[17].b,t),x),step=(bottom-top)/17;
   const nearest=Math.round((y-top)/step),result=new Float64Array(COUNT);
   for(let i=Math.max(0,nearest-1);i<=Math.min(17,nearest+1);i++){
    const u=(y-(top+i*step))/(step*1.5);result[i]=kernel(u);
   }
   return result;
  }
  function gold(x,time){
   const u=(x-(-720+(time%10)*216))/720;
   if(u<=0)return palette[0];if(u>=1)return palette[3];
   if(u<.35)return blend(palette[0],palette[1],u/.35);
   if(u<.65)return blend(palette[1],palette[2],(u-.35)/.3);
   return blend(palette[2],palette[3],(u-.65)/.35);
  }
  function paint(strand,i,contacts,time){
   const points=[-180,1620],start=-720+(time%10)*216;
   for(const u of [0,.35,.65,1]){const x=start+u*720;if(x>-180&&x<1620)points.push(x);}
   for(const contact of contacts)if(contact.weights[i]>.001){
    for(const u of [-1,-.5,0,.5,1]){const x=contact.x+u*contact.radius;if(x>-180&&x<1620)points.push(x);}
   }
   points.sort((a,b)=>a-b);
   for(let j=0;j<STOPS;j++){
    const x=points[Math.min(j,points.length-1)];let amount=0;
    for(const contact of contacts)amount=Math.max(amount,contact.weights[i]*contact.fade*kernel((x-contact.x)/contact.radius));
    const color=blend(gold(x,time),palette[4],amount),alpha=color[3],stop=strand.stops[j];
    // SVG interpolates stop-color and stop-opacity separately; match it at the handoff.
    // Runtime colors derive exclusively from computed DS tokens, including theme changes.
    const values=[String((x+180)/1800),`rgb(${color.slice(0,3).map(number).join(',')})`,String(number(alpha))];
    const names=['offset','stop-color','stop-opacity'],cached=strand.stopState[j];
    for(let k=0;k<3;k++)if(values[k]!==cached[k]){stop.setAttribute(names[k],values[k]);cached[k]=values[k];}
   }
  }
  function tick(now){
   frame=0;if(disposed||document.hidden||!inView||!motion||!interactive||reduced.matches||!fine.matches)return;
   const dt=Math.min(50,previousTime?now-previousTime:16),follow=1-Math.exp(-dt/100);previousTime=now;
   const time=svg.getCurrentTime(),t=phase(time),matrix=svg.getScreenCTM();
   if(!matrix)return;
   const sx=Math.hypot(matrix.a,matrix.b),sy=Math.hypot(matrix.c,matrix.d);
   if(pointer){
    const point=new DOMPoint(pointer.x,pointer.y).matrixTransform(matrix.inverse());
    const gain=(live?.gain||0)+(1-(live?.gain||0))*follow;
    const next={x:point.x,y:point.y,radius:110/sx,weights:weights(point.x,point.y,t),gain,fade:gain};
    if(next.weights.some(w=>w>.001)){
     if(live&&now-lastSample>=200&&Math.hypot((next.x-live.sampleX)*sx,(next.y-live.sampleY)*sy)>12){
      history.push({...live,stamp:now,weights:live.weights.slice()});if(history.length>HISTORY)history.shift();lastSample=now;
      next.sampleX=next.x;next.sampleY=next.y;
     }else{next.sampleX=live?.sampleX??next.x;next.sampleY=live?.sampleY??next.y;}
     live=next;
    }else{if(live)history.push({...live,stamp:now});live=null;}
   }else if(live){history.push({...live,stamp:now});live=null;}
   history=history.filter(c=>now-c.stamp<LIFETIME).slice(-HISTORY);
   if(live){
    if(!bend)bend={x:live.x,y:live.y,amount:0};
    bend.x+=(live.x-bend.x)*follow;bend.y+=(live.y-bend.y)*follow;bend.amount+=(1-bend.amount)*follow;
   }else if(bend){bend.amount*=Math.exp(-dt/140);if(bend.amount<.001)bend=null;}
   const bendWeights=bend?weights(bend.x,bend.y,t):null;
   const contacts=history.map(c=>({...c,fade:c.gain*fade(now-c.stamp)}));if(live)contacts.push(live);
   for(let i=0;i<COUNT;i++){
    const strand=strands[i],strength=bend?bendWeights[i]*bend.amount:0;
    if(strength<.001&&!contacts.some(c=>c.weights[i]*c.fade>.001)){restore(strand,t);continue;}
    if(!strand.active){strand.animation.remove();strand.active=true;strand.path.classList.add('is-interacting');strand.path.setAttribute('stroke',`url(#${strand.local.id})`);}
    const base=mix(strand.a,strand.b,t),radius=110/sx,amplitude=-5.5/sy*strength;
    // Subdivide only the one/two cubic spans touched by the cursor; color-only trails keep 3 spans.
    const parts=base.flatMap((p,j)=>strength>.001&&p[0]<bend.x+radius&&p[6]>bend.x-radius
     ?mix(strand.smallA.slice(j*8,j*8+8),strand.smallB.slice(j*8,j*8+8),t):[p]);
    if(strength>.001)for(const p of parts){
     function field(x){const u=(x-bend.x)/radius;if(Math.abs(u)>=1)return [0,0];const q=1-u*u;return [amplitude*q*q*q,amplitude*(-6*u*q*q)/radius];}
     const left=field(p[0]),right=field(p[6]);
     // Hermite offsets preserve tangent continuity at exact de Casteljau subdivisions.
     p[1]+=left[0];p[3]+=left[0]+left[1]*(p[2]-p[0]);p[5]+=right[0]+right[1]*(p[4]-p[6]);p[7]+=right[0];
    }
    strand.path.setAttribute('d',pathData(parts));paint(strand,i,contacts,time);
   }
   background.classList.toggle('is-interacting',strands.some(s=>s.active));
   if(live||bend||history.length)frame=requestAnimationFrame(tick);else previousTime=0;
  }
  function schedule(){if(!frame&&!disposed&&!document.hidden&&inView&&motion&&interactive&&!reduced.matches&&fine.matches)frame=requestAnimationFrame(tick);}
  function leave(){pointer=null;if(live||bend||history.length)schedule();else{cancelAnimationFrame(frame);frame=0;previousTime=0;}}
  function move(e){
   if(!motion||!interactive||!fine.matches||e.pointerType==='touch'||(exclude&&e.target.closest(exclude))){leave();return;}
   pointer={x:e.clientX,y:e.clientY};schedule();
  }
  function reset(){
   cancelAnimationFrame(frame);frame=0;previousTime=0;pointer=null;live=null;bend=null;history=[];
   const t=phase(svg.getCurrentTime());strands.forEach(s=>restore(s,t));background.classList.remove('is-interacting');
  }
  function playback(){
   const paused=document.hidden||!inView||!motion||reduced.matches;
   background.classList.toggle('is-paused',paused);
   if(paused)svg.pauseAnimations();else svg.unpauseAnimations();
   if(paused||!interactive||!fine.matches)reset();
  }
  const visibilityObserver=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{
   if(disposed)return;
   inView=entries[entries.length-1].isIntersecting;playback();
  }):null;
  if(visibilityObserver)visibilityObserver.observe(root);
  root.addEventListener('pointermove',move,{passive:true});root.addEventListener('pointerleave',leave);
  document.addEventListener('visibilitychange',playback);reduced.addEventListener('change',playback);fine.addEventListener('change',playback);
  playback();
  function dispose(){
   if(disposed)return;
   disposed=true;reset();svg.pauseAnimations();themeObserver.disconnect();if(visibilityObserver)visibilityObserver.disconnect();
   root.removeEventListener('pointermove',move);root.removeEventListener('pointerleave',leave);
   document.removeEventListener('visibilitychange',playback);reduced.removeEventListener('change',playback);fine.removeEventListener('change',playback);
   background.remove();if(ownedHostClass)root.classList.remove('sb-wave-host');mounts.delete(root);
  }
  mounts.set(root,dispose);return dispose;
 };
})();

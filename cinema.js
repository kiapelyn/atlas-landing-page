(() => {
'use strict';
const root=document.documentElement;
const $=selector=>document.querySelector(selector);
const $$=selector=>[...document.querySelectorAll(selector)];
const chapter=$('.portal-chapter');
const stage=$('.portal-stage');
const canvas=$('#cosmos');
const context=canvas.getContext('2d',{alpha:false,desynchronized:true});
const title=$('.portal-title');
const relic=$('.relic');
const copy=$('.portal-copy');
const second=$('.portal-second');
const gravity=$('.gravity-control');
const statement=$('.statement');
const disc=$('.eclipse-disc');
const pillarChapter=$('.pillar-chapter');
const pillarPin=$('.pillar-pin');
const pillars=$('.pillars');
const pillarItems=$$('.pillar');
const dots=$$('.pillar-scroll-hint i');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const narrow=matchMedia('(max-width: 640px)');
const clamp=(value,min=0,max=1)=>Math.max(min,Math.min(max,value));
const mix=(a,b,t)=>a+(b-a)*t;
const smooth=(a,b,value)=>{const p=clamp((value-a)/(b-a));return p*p*(3-2*p);};
const motionOff=()=>root.classList.contains('motion-paused')||reduced.matches;
let width=0,height=0,dpr=1,mobile=narrow.matches;
let progress=0,heroVisible=true,frame=0,lastFrame=0,frameTime=0,elapsed=0;
let pointerX=0,pointerY=0,targetX=0,targetY=0,expanded=false,expansion=0;
let refreshQueued=false,metrics={},lastPillar=-1;
let heroReady=false,mask=[],lowPower=false,slowFrames=0;
const stars=Array.from({length:mobile?85:150},(_,i)=>({x:((i*137.508)%997)/997,y:((i*79.35)%991)/991,z:.3+(i%7)/8,size:i%8===0?1.3:.65}));
let sphere=[];
function makeSphere(){
 const count=lowPower?240:(mobile?520:1200);
 sphere=Array.from({length:count},(_,i)=>{const y=1-i/(count-1)*2;const r=Math.sqrt(1-y*y);const a=i*2.399963;return {x:Math.cos(a)*r,y:y,z:Math.sin(a)*r,i};});
}
function geometry(){
 const rect=stage.getBoundingClientRect();width=rect.width;height=rect.height;mobile=narrow.matches;
 dpr=Math.min(devicePixelRatio||1,lowPower?.75:(mobile?1.15:1.75));
 if(context){canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);context.setTransform(dpr,0,0,dpr,0,0);}
 makeSphere();measure();updateScenes();draw();
}
function measure(){
 const top=element=>element.getBoundingClientRect().top+scrollY;
 metrics.heroTop=top(chapter);metrics.heroTravel=Math.max(1,chapter.offsetHeight-stage.offsetHeight);
 metrics.statementTop=top(statement);metrics.statementTravel=Math.max(1,statement.offsetHeight-$('.statement-sticky').offsetHeight);
 metrics.pillarTop=top(pillarChapter);metrics.pillarTravel=Math.max(1,pillarChapter.offsetHeight-pillarPin.offsetHeight);
 metrics.pillarWidth=pillars.clientWidth;metrics.pillarGap=parseFloat(getComputedStyle(pillars).columnGap)||18;
 metrics.closingTop=top($('.closing'));
}
function updateScenes(){
 refreshQueued=false;
 const off=motionOff();
 const compactLayout=matchMedia('(max-height:650px)').matches;
 progress=(off||compactLayout)?0:clamp((scrollY-metrics.heroTop)/metrics.heroTravel);
 const fade=1-smooth(.08,.34,progress);
 title.style.opacity=String(fade);title.style.transform=off?'none':'translate3d(0,'+(-progress*height*.22)+'px,0)';
 copy.style.opacity=String(fade);copy.style.transform=off?'none':'translate3d(0,'+(progress*30)+'px,0)';
 copy.inert=!off&&fade<.05;
 relic.style.opacity=String(1-smooth(.02,.28,progress));
 const scale=1+progress*.9;
 relic.style.transform='translate(-50%,-50%) scale('+scale+') rotate('+(progress*-12)+'deg)';
 gravity.style.opacity=String(fade);gravity.inert=!off&&fade<.05;
 const show=smooth(.50,.72,progress);
 second.style.opacity=String(show);second.style.transform='translate3d(0,'+((1-show)*40)+'px,0) scale('+(.94+show*.06)+')';
 second.setAttribute('aria-hidden',String(show<.1));
 root.classList.toggle('portal-active',scrollY<chapter.offsetHeight-stage.offsetHeight*.2);
 const sp=(off||compactLayout)?1:clamp((scrollY-metrics.statementTop+height*.28)/(metrics.statementTravel+height*.28));
 const grow=smooth(.02,.84,sp);
 disc.style.transform='translate(-50%,-50%) scale('+Math.max(.001,grow)+')';
 statement.classList.toggle('in-light',grow>.52);
 const cardProgress=(off||compactLayout)?0:clamp((scrollY-metrics.pillarTop+110)/Math.max(1,metrics.pillarTravel-120));
 const slide=smooth(.15,.32,cardProgress)+smooth(.64,.81,cardProgress);
 if(!off&&!compactLayout)pillars.style.transform='translate3d('+(-slide*(metrics.pillarWidth+metrics.pillarGap))+'px,0,0)';else pillars.style.transform='none';
 const active=Math.round(slide);
 if(lastPillar!==active){lastPillar=active;dots.forEach((dot,i)=>dot.classList.toggle('active',i===active)); if($('.pillar-current')){ $('.pillar-current').textContent=(active+1)+' / '+pillarItems.length; $('[data-pillar-step=previous]').disabled=active===0; $('[data-pillar-step=next]').disabled=active===pillarItems.length-1; }}
 const map=$('.fragment-map');const mapRect=map.getBoundingClientRect();
 if(!off&&mapRect.top<height&&mapRect.bottom>0){
  const mp=clamp((height-mapRect.top)/(height+mapRect.height));
  $$('.map-tag').forEach((tag,i)=>{const sign=i%2===0?-1:1;tag.style.transform='translate3d('+(sign*(1-mp)*25)+'px,'+(Math.sin(mp*Math.PI+i)*13)+'px,0) rotate('+(sign*(3+mp*6))+'deg)';});
 }
 const closing=$('.closing');const closeRect=closing.getBoundingClientRect();
 if(!off&&closeRect.top<height&&closeRect.bottom>0){const cp=clamp((height-closeRect.top)/(height+closeRect.height));$('.closing-wordmark').style.transform='translate(-50%,-50%) rotate('+(-12+cp*20)+'deg) scale('+(1+cp*.25)+')';}
 if(off&&heroVisible)draw();
}
function scheduleRefresh(){if(!refreshQueued){refreshQueued=true;requestAnimationFrame(updateScenes);}}
function project(x,y,z,angle,radius,cx,cy){
 const ca=Math.cos(angle),sa=Math.sin(angle);
 const rx=x*ca-z*sa;const rz=x*sa+z*ca;
 const tilt=-.3+pointerY*.18;
 const ct=Math.cos(tilt),st=Math.sin(tilt);
 const ry=y*ct-rz*st;const dz=y*st+rz*ct;
 const perspective=3.8/(3.8+dz);
 return {x:cx+rx*radius*perspective,y:cy+ry*radius*perspective,z:dz,p:perspective};
}
function draw(){
 if(!context||!width)return;
 const ctx=context;const off=motionOff();
 ctx.fillStyle='#060911';ctx.fillRect(0,0,width,height);
 const cx=width*.5+pointerX*12;const cy=height*(mobile?.445:.465)+pointerY*10;
 const radius=Math.min(width*(mobile?.365:.245),height*.35)*(1+progress*.8+expansion*.28);
 const burst=smooth(.12,.88,progress);
 const angle=elapsed*.000095+pointerX*.18+progress*2.4;
 for(const star of (lowPower?stars.slice(0,55):stars)){
  let sx=star.x*width,sy=star.y*height;
  if(!off){sx+=Math.sin(elapsed*.00005+star.z)*8+pointerX*star.z*10;sy=(sy+elapsed*.002*star.z)%height;}
  ctx.fillStyle=star.size>1?'rgba(240,194,47,.65)':'rgba(169,180,201,.34)';
  ctx.fillRect(sx,sy,star.size,star.size);
 }
 const glow=ctx.createRadialGradient(cx,cy,0,cx,cy,radius*1.7);
 glow.addColorStop(0,'rgba(240,194,47,'+(.035+expansion*.015)+')');glow.addColorStop(.65,'rgba(73,88,130,.025)');glow.addColorStop(1,'rgba(0,0,0,0)');
 ctx.fillStyle=glow;ctx.fillRect(cx-radius*1.7,cy-radius*1.7,radius*3.4,radius*3.4);
 // Campo esférico com projeção em 3D, sem motor ou CDN externo.
 const sphereAlpha=1-smooth(.35,.98,progress);
 for(const point of sphere){
  const p=project(point.x,point.y,point.z,angle,radius,cx,cy);
  const lit=clamp((p.z+1)/2);const alpha=(.1+lit*.42)*sphereAlpha;
  const extra=burst*(point.i%7)*5;
  const px=p.x+(p.x-cx)*extra*.12,py=p.y+(p.y-cy)*extra*.12;
  const size=(point.i%9===0?1.55:.75)*p.p;
  ctx.fillStyle=point.i%5===0?'rgba(197,208,235,'+alpha+')':'rgba(240,194,47,'+alpha+')';ctx.fillRect(px,py,size,size);
 }
 // Faixas orbitais finas. A rotação também responde ao toque.
 const ribbons=lowPower?3:(mobile?4:6);const segments=lowPower?48:(mobile?90:180);
 for(let ring=0;ring<ribbons;ring++){
  const phase=ring*Math.PI/ribbons+elapsed*.000025;
  const thickness=ring%2===0?1:.55;
  ctx.beginPath();
  for(let j=0;j<=segments;j++){
   const t=j/segments*Math.PI*2;
   const rr=1.15+ring*.068+Math.sin(t*3+elapsed*.0002)*.013;
   const x=Math.cos(t)*rr;const y=Math.sin(t)*Math.sin(phase)*rr;const z=Math.sin(t)*Math.cos(phase)*rr;
   const p=project(x,y,z,angle*.34+ring*.18,radius,cx,cy);
   j===0?ctx.moveTo(p.x,p.y):ctx.lineTo(p.x,p.y);
  }
  ctx.strokeStyle='rgba(240,194,47,'+((.22+ring*.035)*sphereAlpha)+')';ctx.lineWidth=thickness;ctx.stroke();
  const t=elapsed*.0002+ring*1.3;
  const p=project(Math.cos(t)*(1.15+ring*.068),Math.sin(t)*Math.sin(phase)*(1.15+ring*.068),Math.sin(t)*Math.cos(phase)*(1.15+ring*.068),angle*.34+ring*.18,radius,cx,cy);
  if(sphereAlpha>.1){ctx.fillStyle='rgba(249,215,100,'+sphereAlpha+')';ctx.beginPath();ctx.arc(p.x,p.y,ring%2===0?2.2:1.2,0,Math.PI*2);ctx.fill();}
 }

 // Fios de luz formam um disco de acreção atrás da marca.
 ctx.globalCompositeOperation='screen';
 const threads=lowPower?5:(mobile?11:24);const steps=lowPower?32:(mobile?58:108);
 for(let band=0;band<threads;band++){
  ctx.beginPath();
  for(let j=0;j<=steps;j++){
   const t=j/steps*Math.PI*2;
   const pulse=Math.sin(t*3+band*.17+elapsed*.00018)*.03;
   const rr=1.01+band*.014+pulse;
   const x=Math.cos(t)*rr;
   const y=Math.sin(t)*rr*.39+Math.sin(t*2+elapsed*.00014)*.028;
   const z=Math.sin(t)*rr*.92;
   const point=project(x,y,z,-.47+elapsed*.000035,radius*1.13,cx,cy);
   j===0?ctx.moveTo(point.x,point.y):ctx.lineTo(point.x,point.y);
  }
  ctx.strokeStyle='rgba(240,194,47,'+(.09*sphereAlpha)+')';ctx.lineWidth=band%5===0?1.1:.55;ctx.stroke();
 }
 ctx.globalCompositeOperation='source-over';

 // As partículas seguem o desenho da marca original do Atlas.
 const maskAlpha=smooth(.01,.22,progress)*(1-smooth(.76,1,progress));
 if(mask.length&&maskAlpha>.01){
  const logoHeight=mobile?306:Math.min(width*.427,520);const logoWidth=logoHeight*.75;
  const scatter=smooth(.18,.8,progress);
  for(let i=0;i<mask.length;i++){
   const point=mask[i];const theta=point.angle+elapsed*.00004;
   const spread=scatter*(mobile?360:620)*(point.scatter+.3);
   const x=cx+point.x*logoWidth*(1+scatter*.8)+Math.cos(theta)*spread;
   const y=cy+point.y*logoHeight*(1+scatter*.8)+Math.sin(theta)*spread*.7;
   ctx.fillStyle=point.gold?'rgba(240,194,47,'+maskAlpha+')':'rgba(175,189,215,'+(maskAlpha*.8)+')';
   const size=(point.gold?1.7:1.1)*(1+scatter*.4);ctx.fillRect(x,y,size,size);
  }
 }
 // O toque expande uma onda. O scroll continua nativo.
 if(expansion>.01){ctx.beginPath();ctx.ellipse(cx,cy,radius*(1.1+expansion*.6),radius*(.55+expansion*.15),-.4,0,Math.PI*2);ctx.strokeStyle='rgba(240,194,47,'+(expansion*.45*sphereAlpha)+')';ctx.lineWidth=1;ctx.stroke();}
}

function reduceRenderingCost(){
 if(lowPower||!context)return;lowPower=true;dpr=Math.min(devicePixelRatio||1,.75);
 canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);context.setTransform(dpr,0,0,dpr,0,0);makeSphere();
 if(mask.length>700)mask=mask.filter((_,i)=>i%2===0);
}
function render(time){
 frame=0;
 if(!heroVisible||document.hidden||motionOff())return;
 const delta=time-lastFrame;
 if(delta>=(mobile?1000/30:1000/50)){
  slowFrames=delta>70?slowFrames+1:Math.max(0,slowFrames-1);if(slowFrames>=4)reduceRenderingCost();
  elapsed+=Math.min(delta,50);lastFrame=time;
  pointerX=mix(pointerX,targetX,.07);pointerY=mix(pointerY,targetY,.07);expansion=mix(expansion,expanded?1:0,.06);
  const started=performance.now();draw();frameTime=performance.now()-started;
  // Em dispositivos lentos, reduzir a densidade para preservar a fluidez.
  if(frameTime>24&&sphere.length>420)sphere=sphere.filter((_,i)=>i%4!==0);
 }
 frame=requestAnimationFrame(render);
}
function resume(){if(frame||!heroVisible||document.hidden||motionOff())return;lastFrame=performance.now();frame=requestAnimationFrame(render);}
function stop(){if(frame)cancelAnimationFrame(frame);frame=0;}
new IntersectionObserver(entries=>{heroVisible=entries[0].isIntersecting;if(heroVisible)resume();else stop();},{rootMargin:'50px'}).observe(stage);
document.addEventListener('visibilitychange',()=>{document.hidden?stop():resume();});
const motionObserver=new MutationObserver(()=>{measure();updateScenes();if(motionOff())stop();else resume();});
motionObserver.observe(root,{attributes:true,attributeFilter:['class']});
window.addEventListener('scroll',scheduleRefresh,{passive:true});
let resizeTimeout;
window.addEventListener('resize',()=>{clearTimeout(resizeTimeout);resizeTimeout=setTimeout(()=>{const rect=stage.getBoundingClientRect();if(Math.abs(rect.width-width)>.5||Math.abs(rect.height-height)>.5)geometry();else{measure();updateScenes();}},120);},{passive:true});
reduced.addEventListener('change',()=>{measure();updateScenes();motionOff()?stop():resume();});
gravity.addEventListener('click',()=>{
 expanded=!expanded;gravity.setAttribute('aria-pressed',String(expanded));gravity.setAttribute('aria-label',expanded?'Recolher o campo orbital':'Expandir o campo orbital');
 $('.gravity-label').textContent=expanded?'Recolher o campo':'Toque para expandir';
 if(motionOff())draw();
});
stage.addEventListener('pointermove',event=>{
 if(motionOff())return;const rect=stage.getBoundingClientRect();
 targetX=clamp((event.clientX-rect.left)/rect.width*2-1,-1,1);targetY=clamp((event.clientY-rect.top)/rect.height*2-1,-1,1);
},{passive:true});
stage.addEventListener('pointerleave',()=>{targetX=0;targetY=0;},{passive:true});
// Sem preventDefault nos gestos: o navegador mantém o scroll por toque.
stage.addEventListener('pointerdown',event=>{
 if(event.target.closest('a,button')||motionOff())return;
 const rect=stage.getBoundingClientRect();targetX=(event.clientX-rect.left)/rect.width*2-1;targetY=(event.clientY-rect.top)/rect.height*2-1;
},{passive:true});
$$('.portrait').forEach(portrait=>{
 portrait.addEventListener('pointermove',event=>{if(motionOff()||event.pointerType!=='mouse')return;const rect=portrait.getBoundingClientRect();const x=(event.clientX-rect.left)/rect.width-.5;const y=(event.clientY-rect.top)/rect.height-.5;portrait.style.setProperty('--tilt-x',(-y*9)+'deg');portrait.style.setProperty('--tilt-y',(x*9)+'deg');portrait.style.setProperty('--shine-x',((x+.5)*100)+'%');portrait.style.setProperty('--shine-y',((y+.5)*100)+'%');},{passive:true});
 portrait.addEventListener('pointerleave',()=>{portrait.style.setProperty('--tilt-x','0deg');portrait.style.setProperty('--tilt-y','0deg');});
});
const panel=$('#persona-panel');
new MutationObserver(()=>{if(motionOff())return;panel.classList.remove('changed');void panel.offsetWidth;panel.classList.add('changed');}).observe($('#persona-title'),{childList:true});
function loadMask(){
 const image=$('.relic-image');
 const sample=()=>{
  try{
   const offscreen=document.createElement('canvas');offscreen.width=120;offscreen.height=160;
   const sampleContext=offscreen.getContext('2d',{willReadFrequently:true});sampleContext.drawImage(image,0,0,120,160);
   const rgba=sampleContext.getImageData(0,0,120,160).data;
   const candidates=[];
   for(let y=0;y<160;y++)for(let x=0;x<120;x++){
    const at=(y*120+x)*4;
    if(rgba[at+3]>65&&rgba[at]+rgba[at+1]+rgba[at+2]>120){const i=candidates.length;candidates.push({x:x/120-.5,y:y/160-.5,gold:rgba[at]>rgba[at+2]*1.3,angle:i*2.399963,scatter:((i*137.508)%1000)/1000});}
   }
   const stride=Math.max(1,Math.ceil(candidates.length/(mobile?1450:2800)));mask=candidates.filter((_,i)=>i%stride===0);
  }catch{mask=[];}
  heroReady=true;draw();
 };
 if(image.complete&&image.naturalWidth)sample();else image.addEventListener('load',sample,{once:true});
}

const nav=document.createElement('div');nav.className='pillar-navigation';
nav.innerHTML='<button type="button" data-pillar-step="previous" aria-label="Ver pilar anterior" disabled>‹</button><span class="pillar-current" aria-live="polite">1 / 3</span><button type="button" data-pillar-step="next" aria-label="Ver próximo pilar">›</button>';
pillarPin.append(nav);
nav.addEventListener('click',event=>{const button=event.target.closest('button');if(!button)return;const destination=clamp(lastPillar+(button.dataset.pillarStep==='next'?1:-1),0,pillarItems.length-1);const stops=[0,.48,1];const scrollTarget=metrics.pillarTop-110+stops[destination]*Math.max(1,metrics.pillarTravel-120);window.scrollTo({top:scrollTarget,behavior:motionOff()?'auto':'smooth'});});

root.classList.add('cinema-ready');geometry();loadMask();resume();
window.addEventListener('load',()=>{measure();updateScenes();},{once:true});
})();

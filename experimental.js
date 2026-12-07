(() => {
'use strict';
const root=document.documentElement;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const noMotion=()=>reduced.matches||root.classList.contains('motion-paused');
const lab=document.querySelector('.type-lab');
const reel=lab.querySelector('.type-reel');
const switchButton=lab.querySelector('.perspective-switch');
let composition=0,removeSwitchClass;
function fitTypeLines(){
 const safeWidth=reel.clientWidth;
 lab.querySelectorAll('.reel-line').forEach(line=>{
  line.style.setProperty('--line-scale','1');const range=document.createRange();range.selectNodeContents(line);const textWidth=range.getBoundingClientRect().width;
  const padding=parseFloat(getComputedStyle(line).paddingLeft)||0;
  const available=Math.max(1,safeWidth-padding-20);
  line.style.setProperty('--line-scale',String(Math.min(1,available/Math.max(1,textWidth))));
 });
}

const headlines=[...document.querySelectorAll('h2:not(.type-reel)')];
const observer=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('kinetic-visible');observer.unobserve(entry.target);}});},{threshold:.12,rootMargin:'0px 0px -15px 0px'});
headlines.forEach(heading=>{
 const accessibleCopy=heading.cloneNode(true);accessibleCopy.querySelectorAll('br').forEach(br=>br.replaceWith(document.createTextNode(' ')));
 heading.setAttribute('aria-label',accessibleCopy.textContent.replace(/\s+/g,' ').trim());
 let index=0;
 function fragmentWords(parent){
  [...parent.childNodes].forEach(node=>{
   if(node.nodeType===Node.TEXT_NODE){
    const fragment=document.createDocumentFragment();
    node.textContent.split(/(\s+)/).forEach(word=>{
     if(!word.trim()){fragment.append(document.createTextNode(word));return;}
     const mask=document.createElement('span');mask.className='kinetic-mask';mask.setAttribute('aria-hidden','true');
     const inner=document.createElement('span');inner.className='kinetic-word';inner.textContent=word;inner.style.setProperty('--word-index',String(Math.min(index++,12)));
     mask.append(inner);fragment.append(mask);
    });node.replaceWith(fragment);
   }else if(node.nodeType===Node.ELEMENT_NODE&&node.tagName!=='BR'){fragmentWords(node);}
  });
 }
 fragmentWords(heading);observer.observe(heading);
 if(noMotion())heading.classList.add('kinetic-visible');
});
switchButton.addEventListener('click',event=>{
 composition=(composition+1)%3;lab.dataset.composition=String(composition);fitTypeLines();
 const rect=lab.getBoundingClientRect();lab.style.setProperty('--ripple-x',(event.clientX?event.clientX-rect.left:rect.width*.5)+'px');lab.style.setProperty('--ripple-y',(event.clientY?event.clientY-rect.top:rect.height*.8)+'px');
 lab.classList.remove('switching');void lab.offsetWidth;if(!noMotion())lab.classList.add('switching');
 clearTimeout(removeSwitchClass);removeSwitchClass=setTimeout(()=>lab.classList.remove('switching'),850);
 lab.querySelector('.type-lab-status').textContent=['Composição clara.','Composição dourada.','Composição noturna.'][composition];
});
let scheduled=false,previousY=scrollY,velocityTimeout;
const marquee=document.querySelector('.marquee-track');
function animateScroll(){
 scheduled=false;
 const rect=lab.getBoundingClientRect();
 if(!noMotion()&&rect.top<innerHeight&&rect.bottom>0){
  const t=Math.max(0,Math.min(1,(innerHeight-rect.top)/(innerHeight+rect.height)));
  const widthScale=innerWidth<640?.45:1;
  lab.style.setProperty('--lab-shift',String((t-.5)*90*widthScale));
  lab.style.setProperty('--lab-tilt',((t-.5)*-5)+'deg');
 }
 const dy=scrollY-previousY;previousY=scrollY;
 if(!noMotion()&&Math.abs(dy)>2){
  const animation=typeof marquee.getAnimations==='function'?marquee.getAnimations()[0]:null;
  if(animation){animation.playbackRate=Math.min(3,1+Math.abs(dy)/80);clearTimeout(velocityTimeout);velocityTimeout=setTimeout(()=>{animation.playbackRate=1;},180);}
 }
}
window.addEventListener('scroll',()=>{if(!scheduled){scheduled=true;requestAnimationFrame(animateScroll);}},{passive:true});
let liveFlares=0;
document.addEventListener('pointerdown',event=>{
 if(noMotion()||liveFlares>=3||event.pointerType==='pen')return;
 const flare=document.createElement('span');flare.className='touch-flare';flare.setAttribute('aria-hidden','true');flare.innerHTML="<svg class=\"atlas-icon\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><path d=\"M12 2v20M2 12h20M5 5l14 14M5 19L19 5\"/></svg>";flare.style.setProperty('--touch-x',event.clientX+'px');flare.style.setProperty('--touch-y',event.clientY+'px');document.body.append(flare);liveFlares++;
 setTimeout(()=>{flare.remove();liveFlares--;},700);
},{passive:true});
// As métricas de capítulos são recalculadas depois que as fontes locais assentam.
document.fonts.ready.then(()=>{fitTypeLines();window.dispatchEvent(new Event('resize'));animateScroll();});
// Atualiza a composição também depois que a preferência de movimento muda.
new MutationObserver(()=>{if(noMotion()){lab.style.setProperty('--lab-shift','0');lab.style.setProperty('--lab-tilt','0deg');}else animateScroll();}).observe(root,{attributes:true,attributeFilter:['class']});
window.addEventListener('resize',fitTypeLines,{passive:true});
animateScroll();
})();

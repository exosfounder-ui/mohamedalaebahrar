/* Navigation, galerie et fiches du portfolio */
(() => {
 'use strict';
 const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s)), el=id=>document.getElementById(id);
 const fr=document.documentElement.lang==='fr';
 const header=$('header'), trigger=$('.hamburger'), links=$$('nav a'), screens=$$('main>section');
 const dialogs=$$('dialog');
 let current='home',origin=null,returnURL='',frame=0;
 const menu=show=>{header.classList.toggle('open',show);trigger.setAttribute('aria-expanded',String(show))};
 trigger.onclick=()=>menu(!header.classList.contains('open'));
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&header.classList.contains('open')){menu(false);trigger.focus()}});
 matchMedia('(min-width:971px)').addEventListener('change',()=>menu(false));
 function update(){
  frame=0;
  const pos=scrollY,total=Math.max(1,document.documentElement.scrollHeight-innerHeight);
  current=pos>=total-6?'contact':screens.filter(s=>s.getBoundingClientRect().top<=innerHeight*.33).pop()?.id||'home';
  header.classList.toggle('scrolled',pos>28);
  $('.progress').style.transform='scaleX('+Math.max(0,Math.min(1,pos/total))+')';
  for(const a of links){
   if(a.hash.slice(1)===(current==='labo'?'projets':current))a.setAttribute('aria-current','location');
   else a.removeAttribute('aria-current');
  }
  $('#fab').classList.toggle('visible',current!=='home'&&current!=='contact'&&$('#contact').getBoundingClientRect().top>innerHeight*.75);
 }
 const queue=()=>{if(!frame)frame=requestAnimationFrame(update)};
 addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue);update();
 $$('.languages a').forEach(a=>a.onclick=e=>{
  if(a.hasAttribute('aria-current'))e.preventDefault();
  else a.hash=current;
 });
 if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>entries.forEach(x=>{
   if(x.isIntersecting){x.target.classList.add('in-view');observer.unobserve(x.target)}
  }));
  $$('.reveal').forEach(node=>observer.observe(node));
 }
 // Légende et état de chaque choix, également accessibles au clavier.
 function group(selector,fn){
  const buttons=$$(selector);
  buttons.forEach((b,i)=>{
   b.onclick=()=>{buttons.forEach(c=>c.setAttribute('aria-pressed',String(c===b)));fn(b,i)};
   b.onkeydown=e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
    const next=buttons[(i+(e.key==='ArrowRight'?1:-1)+buttons.length)%buttons.length];
    e.preventDefault();next.focus();next.click();
   };
  });
 }
 group('.switcher button',(b,i)=>{
  $$('.scenes img').forEach((img,n)=>img.classList.toggle('shown',i===n));
  $('.caption').textContent=b.getAttribute('aria-label');
 });
 const trace=$('.traces img'),before=trace.alt;
 group('[data-photo]',b=>{trace.src='assets/'+b.dataset.photo+'.webp';trace.alt=b.dataset.photo==='avec'?trace.dataset.after:before});
 group('[data-mode]',b=>$('.grid-demo').classList.toggle('backup-on',b.dataset.mode==='backup'));
 group('[data-l]',b=>{
  const f0=1/(2*Math.PI*Math.sqrt(Number(b.dataset.l)*.00236));
  $('.res b').style.left=f0/10+'%';$('.freq strong').textContent='≈ '+Math.round(f0)+' Hz';
 });
 // Les liens vers les anciennes rubriques restent utilisables.
 const path=location.pathname+location.search;
 function setUrl(url){try{history.replaceState(null,'',url)}catch{}}
 function dismiss(){
  const dlg=$('dialog[open]');if(!dlg)return;
  dlg.close();setUrl(returnURL||path);
  if(origin?.isConnected)origin.focus({preventScroll:true});origin=null;returnURL='';
 }
 function show(id,source,deep=false){
  const dlg=el(id);if(!dialogs.includes(dlg))return;
  const previous=$('dialog[open]');
  if(!previous){origin=source;returnURL=deep?path:location.href}
  else if(previous!==dlg)previous.close();
  if(!deep)setUrl('#'+id);
  if(!dlg.open)dlg.showModal();
  dlg.scrollTop=0;
  dlg.querySelector(id==='assistant'?'input':'.dismiss').focus({preventScroll:true});
 }
 dialogs.forEach(d=>{
  d.prepend($('#close').content.cloneNode(true));
  d.oncancel=e=>{e.preventDefault();dismiss()};
  d.onclick=e=>{
   if(e.target!==d)return;
   const r=d.getBoundingClientRect();
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss();
  };
 });
 function route(){
  const id=location.hash.slice(1),node=el(id==='engineering'?'projets':id);
  if(!node)return;
  if(dialogs.includes(node))show(id,null,true);
  else if(node.tagName==='DETAILS'||id==='engineering'){
   if(node.tagName==='DETAILS')node.open=true;node.scrollIntoView();
  }
 }
 document.addEventListener('click',e=>{
  if(!trigger.contains(e.target))menu(false);
  const b=e.target.closest('[data-open],[data-close],[data-go],a[href^="#"]');if(!b)return;
  if(b.dataset.open)show(b.dataset.open,b);
  else if(b.hasAttribute('data-close'))dismiss();
  else{
   const to=b.dataset.go||b.hash?.slice(1);if(!to||!el(to))return;
   if($('dialog[open]'))dismiss();
   if(el(to).tagName==='DETAILS')el(to).open=true;
   if(b.dataset.go){setUrl('#'+to);el(to).scrollIntoView()}
  }
 });
 addEventListener('hashchange',route);route();
 let timer;
 $('#copy').onclick=async()=>{
  const a=$('.mailrow a');
  try{await navigator.clipboard.writeText(a.textContent);$('#copied').textContent=fr?'Adresse copiée':'Email copied'}
  catch{const range=document.createRange();range.selectNodeContents(a);getSelection().removeAllRanges();getSelection().addRange(range);
   $('#copied').textContent=fr?'Adresse sélectionnée, utilisez la commande Copier.':'Address selected. Use Copy to copy it.'}
  clearTimeout(timer);timer=setTimeout(()=>$('#copied').textContent='',3500);
 };
 // Circuit équilibré à la réception, U en kV, P en MW, R = 1 ohm par phase.
 const power=$('#power'),factor=$('#factor');
 const fmt=(v,d=1,m=0)=>v.toLocaleString(fr?'fr-FR':'en-GB',{minimumFractionDigits:m,maximumFractionDigits:d});
 const watts=w=>w>=1e6?fmt(w/1e6,3)+' MW':w>=1e3?fmt(w/1e3,w<10000?2:1)+' kW':fmt(w)+' W';
 function simulate(){
  const voltage=Number($('[name=U]:checked').value),p=Number(power.value),pf=Number(factor.value);
  const current=1000*p/(Math.sqrt(3)*voltage*pf),loss=3*current**2;
  $('#P').textContent=fmt(p)+' MW';$('#PF').textContent=fmt(pf,2,2);
  power.setAttribute('aria-valuetext',$('#P').textContent);factor.setAttribute('aria-valuetext',$('#PF').textContent);
  $('#amps').textContent=fmt(current,current<10?2:1)+' A';$('#loss').textContent=watts(loss);
  const peak=Math.SQRT2*current,scale=[5,10,20,40,80,150,300,600,900,1300].find(x=>x>=peak);
  $('#up').textContent=scale;$('#down').textContent='−'+scale;
  ['wa','wb','wc'].forEach((id,i)=>{
   const phase=i*2*Math.PI/3+Math.acos(pf),points=[];
   for(let j=0;j<=270;j++){
    const y=96-79*peak/scale*Math.sin(4*Math.PI*j/270-phase);
    points.push((j===0?'M':'L')+(52+j*2)+' '+y.toFixed(2));
   }
   el(id).setAttribute('d',points.join(' '));
  });
  const ref=voltage===20?225:20,target=loss*(voltage/ref)**2;
  $('#impact').textContent=fr?'À '+ref+' kV, les pertes seraient de '+watts(target)+' à puissance et facteur de puissance identiques.':'At '+ref+' kV the losses would be '+watts(target)+' for the same active power and power factor.';
 }
 $$('.controls input').forEach(e=>e.oninput=simulate);
 $('#reset').onclick=()=>{power.value=12;factor.value=.9;$('[name=U][value="20"]').checked=true;simulate()};
 simulate();
})();

const brand = "Forma";
const items = [
  [
    "Slope House",
    "West Hollywood · 18 residences",
    "51",
    "Rounded terrace edges and deep garden beds soften a five-storey street frontage. Architecture, interiors and site supervision by Forma."
  ],
  [
    "The Ravine",
    "Laurel Canyon · Private home",
    "p1",
    "A low timber house fitted between two mature trees. A covered terrace serves as an outdoor dining room."
  ],
  [
    "Stone Court",
    "Pacific Palisades · Interior",
    "55",
    "A restrained palette of oak, limestone and linen lets the changing light define the space."
  ]
];
const cta = "Discuss a project";
const choice = [
  "Scope",
  "Architecture",
  "Interiors",
  "Full service"
];
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const panel = $('dialog');
const menu = $('.menu');
const nav = $('header nav');
function toggleMenu(open){
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
}
menu.onclick=()=>toggleMenu(!nav.classList.contains('open'));
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggleMenu(false)});
function display(html){
  $('#content').innerHTML = html;
  panel.setAttribute('aria-label', $('#content h2')?.textContent || brand);
  if(!panel.open)panel.showModal();
  panel.scrollTop=0;
  $('.close').focus({preventScroll:true});
}
$('.close').onclick=()=>panel.close();
panel.onclick=e=>{if(e.target===panel && (e.clientX<panel.getBoundingClientRect().left || e.clientX>panel.getBoundingClientRect().right || e.clientY<panel.getBoundingClientRect().top || e.clientY>panel.getBoundingClientRect().bottom))panel.close()};
const key=document.title+'-saved';
let saved=[];
try{saved=JSON.parse(localStorage.getItem(key)||'[]')}catch{}
function saveLabel(i){return saved.includes(i)?'♥ Saved':'♡ Save'}
function markSaved(){
  for (const tile of $$('.tile[data-item]')) tile.classList.toggle('is-kept',saved.includes(Number(tile.dataset.item)));
  for (const button of $$('[data-saved]')) {
    if (!button.dataset.caption) button.dataset.caption=button.textContent.trim();
    button.setAttribute('aria-label',button.dataset.caption+' ('+saved.length+')');
  }
}
saved=Array.isArray(saved)?saved.filter(i=>Number.isInteger(i)&&items[i]):[];
markSaved();
function detail(i,focus){
  const [name,info,photo,body]=items[i];
  const visible=$$('.tile[data-item]').filter(el=>!el.hidden).map(el=>Number(el.dataset.item));
  const choices=visible.includes(i)?visible:items.map((_,j)=>j);
  const index=choices.indexOf(i);
  display(`<img class="detail" src="assets/${photo}.webp" alt="${name}">
    <div class="inner"><div class="switches" ${choices.length===1?'hidden':''}>
    <button aria-label="Previous property" id="prev-property">←</button>
    <span aria-live="polite">${brand} &nbsp; / &nbsp; ${index+1} of ${choices.length}</span>
    <button aria-label="Next property" id="next-property">→</button></div>
    <h2>${name}</h2><b>${info}</b><p>${body}</p><div class="row">
    <button class="action" data-inquire="${name}">${cta} ↗</button>
    <button class="pill" id="save" aria-pressed="${saved.includes(i)}">${saveLabel(i)}</button></div></div>`);
  panel.setAttribute('aria-label',name);
  const change=(step)=>{
    if(choices.length>1)detail(choices[(index+step+choices.length)%choices.length],step>0?'#next-property':'#prev-property');
  };
  $('#next-property').onclick=()=>change(1);
  $('#prev-property').onclick=()=>change(-1);
  if (focus) $(focus).focus({preventScroll:true});
  const picture=$('dialog .detail');
  if(!motion.matches) picture.animate([{opacity:.35},{opacity:1}],{duration:245});
  let start;
  picture.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
  picture.addEventListener('touchend',e=>{
    if(!start)return;
    const dx=e.changedTouches[0].clientX-start.clientX;
    const dy=e.changedTouches[0].clientY-start.clientY;
    if(Math.abs(dx)>55 && Math.abs(dx)>2*Math.abs(dy))change(dx<0?1:-1);
    start=null;
  },{passive:true});
  $('#save').onclick=()=>{
    saved=saved.includes(i)?saved.filter(n=>n!==i):saved.concat(i);
    try{localStorage.setItem(key,JSON.stringify(saved))}catch{}
    $('#save').textContent=saveLabel(i);
    $('#save').setAttribute('aria-pressed',saved.includes(i));
    markSaved();
  };
}
panel.addEventListener('keydown',e=>{
  if(!$('#next-property')||e.altKey||e.metaKey||e.ctrlKey)return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault();
    $(e.key==='ArrowLeft'?'#prev-property':'#next-property').click();
  }
});
function shortlist(){
  display(`<div class="inner"><div class="eyebrow">${brand}</div><h2>Saved places</h2>`+
    (saved.length?saved.map(i=>`<button class="saved-line" data-item="${i}"><img alt="" src="assets/${items[i][2]}.webp"><span>${items[i][0]}<small>${items[i][1]}</small></span>↗</button>`).join(''):'<p>Open a property and select Save to keep it here on this device.</p><button class="action" data-item="0">Browse the collection ↗</button>')+'</div>');
}
function inquiry(topic){
  const today=new Date();
  today.setMinutes(today.getMinutes()-today.getTimezoneOffset());
  const min=today.toISOString().slice(0,10);
  display(`<form class="inner" id="request"><div class="eyebrow">${brand}</div><h2>${topic}</h2><p>Prepare a personal request.</p>
    <label>Your name<input required maxlength="80" name="guest" autocomplete="name" placeholder="Full name"></label>
    <div class="row"><label>Preferred date<input type="date" name="date" required min="${min}"></label>
    <label>${choice[0]}<select name="preference">${choice.slice(1).map(t=>'<option>'+t+'</option>').join('')}</select></label></div>
    <label>Notes<textarea name="notes" maxlength="1200" placeholder="What would you like to know?"></textarea></label>
    <button class="action">Prepare request ↗</button><p class="note">Concept site. You can copy or download your draft. Nothing is sent or booked.</p></form>`);
  $('#request').onsubmit=e=>{
    e.preventDefault();
    const data=new FormData(e.target);
    const draft=[brand+' — '+topic,data.get('guest'), 'Preferred date: '+data.get('date'),choice[0]+': '+data.get('preference'),data.get('notes')].join('\n');
    display('<div class="inner"><div class="eyebrow">Private draft</div><h2>Your request</h2><textarea aria-label="Your request" readonly></textarea><p class="note">Save this draft for your records. No request has been sent.</p><div class="row"><a class="action" download="request.txt">Download draft ↓</a><button id="copy" class="pill">Copy text</button></div></div>');
    $('.inner textarea').value=draft;
    $('.inner a').href='data:text/plain;charset=utf-8,'+encodeURIComponent(draft);
    $('#copy').onclick=async()=>{
      try{await navigator.clipboard.writeText(draft);$('#copy').textContent='Copied'}
      catch{$('.inner textarea').select();$('#copy').textContent='Select and copy'}
    };
  };
}
document.addEventListener('click', e=>{
  if(!e.target.closest('.menu'))toggleMenu(false);
  const el=e.target.closest('button,a');
  if(!el)return;
  if(el.hasAttribute('data-item'))detail(+el.dataset.item);
  if(el.dataset.inquire)inquiry(el.dataset.inquire);
  if(el.hasAttribute('data-saved'))shortlist();
});

// Forma / All timelines follow the native document scroll position.
(() => {
 const sequence = $('.build'), scene = $('.hero'), frame = $('.frame');
 const building = $('#building'), intro = $('.intro'), dimension = $('.dimension');
 const level = $('#floor'), steps = $$('.steps button'), watch = $('#construct');
 const interiors = $('.interior'), compare = $('.compare'), room = $('.room');
 const divider = $('.compare input'), viewButtons = $$('.room-buttons button');
 const furnished = $('.furnish'), shell = $('.furnish img'), title = $('.room-caption h3');
 const articleLinks = $$('header nav a').map(link=>[link,$(link.hash)]);
 const clamp = n => Math.min(1,Math.max(0,n));
 const fraction = (x,start,end) => clamp((x-start)/(end-start));
 const smooth = t => t*t*(3-2*t);
 const ramp = (x,start,end) => smooth(fraction(x,start,end));
 const pct = n => (n*100).toFixed(3)+'%';
 function layer(source, name) {
   const img=source.cloneNode();
   img.removeAttribute('id');
   img.classList.add(name);
   img.alt='';
   source.parentNode.append(img);
   return img;
 }
 // Each curved slab rises from behind the one below it.
 // Boundaries traced against the 800 × 500 elevation. Shared curves avoid
 // exposing a rectangular strip of the floor above during assembly.
 const boundaries = [
   [[0,500],[800,500]],
   [[0,446],[145,446],[145,452],[651,452],[651,447],[800,447]],
   [[0,392],[120,392],[188,389],[276,389],[411,391],[519,389],[650,391],[800,391]],
   [[0,334],[126,334],[230,330],[270,330],[393,338],[441,338],[538,332],[650,333],[800,334]],
   [[0,275],[155,275],[232,275],[276,268],[309,269],[362,274],[412,282],[500,282],[575,274],[608,270],[649,272],[800,273]],
   [[0,215],[144,215],[227,211],[266,209],[299,210],[357,220],[399,224],[459,224],[535,219],[594,213],[650,213],[800,215]],
   [[0,0],[800,0]]
 ];
 const contour=points=>points.map(([x,y])=>pct(x/800)+' '+pct(y/500)).join(',');
 const portrait=$$('.portrait-story>div');
 const slabs = boundaries.slice(1).map((top,index)=>{
   const img=index===0?$('#skeleton'):layer($('#skeleton'),'slab');
   img.classList.add('slab');
   const bottom=boundaries[index].map(([x,y])=>[x,Math.min(500,y+1)]).reverse();
   img.style.clipPath='polygon('+contour([...top,...bottom])+')';
   img.style.zIndex=6-index;
   return img;
 });
 // Columns, ceiling, wall panels and furnishings occupy separate depth planes.
 const panelWall=layer(shell,'panel-wall'), decor=layer(shell,'decor'), sofa=layer(shell,'sofa');
 const finishedLayer=layer(shell,'room-complete');
 const frameLabels=['Footing','Level 01','Level 02','Level 03','Level 04','Roof'];
 let lastPhase=-1;
 function architecture(p) {
   if(p===lastPhase)return;
   lastPhase=p;
   const focus=ramp(p,.01,.16);
   const finalize=ramp(p,.65,.885);
   const center=motion.matches || p<.18;
   intro.style.visibility=center?'visible':'hidden';
   intro.style.opacity=motion.matches?1:1-focus;
   intro.style.transform='translateY('+(motion.matches?0:-focus*35)+'px)';
   portrait.forEach((chapter,index)=>{
     const show = index ? ramp(p,.67,.84) : ramp(p,.14,.32)*(1-ramp(p,.55,.68));
     chapter.style.opacity=motion.matches?0:show;
     chapter.style.transform='translateY('+((1-show)*18)+'px)';
   });
   const lift=clamp((p-.055)/.55);
   slabs.forEach((img,i)=>{
     const a=ramp(lift*6,i-.13,i+1);
     img.style.opacity=ramp(a,0,.32);
     img.style.setProperty('--lift',pct((1-a)*.12));
   });
   frame.style.opacity=1-ramp(finalize,.78,1);
   building.style.maskImage=finalize===1?'none':'linear-gradient(0deg,#000 '+pct(finalize*1.25-.1)+',transparent '+pct(finalize*1.25+.025)+')';
   building.style.opacity=ramp(finalize,0,.095);
   const current=Math.max(0,Math.ceil(lift*6)-1);
   dimension.style.bottom=pct(.06+.593*lift);
   dimension.style.opacity=ramp(lift,0,.12)*(1-ramp(p,.63,.72));
   if(level.textContent!==frameLabels[current])level.textContent=frameLabels[current];
   scene.style.setProperty('--phase',.08+.92*clamp(p/.91));
   const currentStep=p<.12?0:p<.7?1:2;
   steps.forEach((btn,i)=>{
     if(i===currentStep)btn.setAttribute('aria-current','step');
     else btn.removeAttribute('aria-current');
   });
 }
 let custom=false, lastScene=-1;
 const roomTitles=['The shell','Oak and marble','The furniture','Stone Court'];
 function compareAt(value) {
   const n=Number(value);
   divider.value=n;
   divider.setAttribute('aria-valuetext',n+'% furnished');
   compare.style.setProperty('--pct',n+'%');
   compare.style.setProperty('--split',n>0 && n<100?'1':'0');
   viewButtons.forEach(button=>button.setAttribute('aria-pressed',String(n===+button.dataset.room)));
 }
 function compareView(value) {
   custom=true;
   compare.classList.add('adjusting');
   room.style.clipPath='none';
   compareAt(value);
   title.textContent='Interior study';
 }
 divider.addEventListener('input',()=>compareView(divider.value));
 divider.addEventListener('focus',()=>compareView(divider.value));
 viewButtons.forEach(btn=>btn.onclick=()=>compareView(btn.dataset.room));
 function interior(p) {
   if(custom || p===lastScene)return;
   lastScene=p;
   if(motion.matches){
     compare.classList.add('adjusting');
     compareAt(52);
     return;
   }
   const inFrame=ramp(p,-.76,.03);
   room.style.setProperty('--gutter',pct((1-inFrame)*.07));
   const part1=ramp(p,.035,.35), part2=ramp(p,.31,.61);
   const finish=ramp(p,.58,.73);
   shell.style.opacity=part1;
   panelWall.style.opacity=ramp(part1,.02,.48);
   panelWall.style.clipPath='inset(0 '+pct(1-part1)+' 46% 0)';
   decor.style.opacity=ramp(part2,0,.65);
   sofa.style.opacity=ramp(part2,0,.7);
   sofa.style.transform='translateY('+pct((1-part2)*.14)+')';
   finishedLayer.style.opacity=finish;
   const isAfter=p>=.73;
   compare.classList.toggle('adjusting',isAfter);
   if(isAfter)compareAt(Math.round(100-48*ramp(p,.735,.96)));
   else {
     compare.style.setProperty('--split',0);
     viewButtons.forEach(btn=>btn.setAttribute('aria-pressed',String(p<=.035&&btn===viewButtons[0])));
   }
   const heading=roomTitles[p<.18?0:p<.44?1:p<.69?2:3];
   if(title.textContent!==heading)title.textContent=heading;
 }
 let tick=0;
 function render() {
   tick=0;
   const heroBox=sequence.getBoundingClientRect(), roomBox=interiors.getBoundingClientRect();
   const h=scene.offsetHeight;
   const heroProgress=clamp(-heroBox.top/Math.max(1,heroBox.height-h));
   const roomProgress=-roomBox.top/Math.max(1,roomBox.height-compare.offsetHeight);
   const active=articleLinks.filter(([,node])=>node.getBoundingClientRect().top<innerHeight*.4).pop();
   articleLinks.forEach(pair=>{
     if(pair===active)pair[0].setAttribute('aria-current','location');
     else pair[0].removeAttribute('aria-current');
   });
   architecture(motion.matches?1:heroProgress);
   if(custom&&!motion.matches&&(roomBox.bottom<0||roomBox.top>innerHeight)){
     custom=false;
     lastScene=-1;
   }
   if(roomBox.top<innerHeight*1.35||motion.matches)interior(Math.max(-1,Math.min(1,roomProgress)));
 }
 function requestDraw(){if(!tick)tick=requestAnimationFrame(render)}
 addEventListener('scroll',requestDraw,{passive:true});
 addEventListener('resize',requestDraw);
 addEventListener('pageshow',requestDraw);
 motion.addEventListener('change',()=>{
   custom=false;
   lastScene=lastPhase=-1;
   requestDraw();
 });
 render();

 // User-triggered playback always yields to keyboard, touch or wheel input.
 let animation=0;
 function stop(){cancelAnimationFrame(animation);animation=0}
 for(const event of ['keydown','pointerdown','wheel','touchstart','resize','pagehide'])addEventListener(event,stop,{passive:true});
 function goToPhase(phase,duration) {
   stop();
   const y=window.scrollY;
   const end=y+sequence.getBoundingClientRect().top+(sequence.offsetHeight-scene.offsetHeight)*phase;
   const begin=performance.now();
   function play(time){
     const t=motion.matches?1:clamp((time-begin)/duration);
     window.scrollTo({top:y+(end-y)*smooth(t),behavior:'instant'});
     if(t<1)animation=requestAnimationFrame(play);
     else stop();
   }
   animation=requestAnimationFrame(play);
 }
 watch.onclick=()=>goToPhase(.93,3800);
 steps.forEach(button=>button.onclick=()=>goToPhase(+button.dataset.phase,1400));

 const cards=$('#projects .grid'), modes=$$('.view-switch button');
 modes.forEach((button,i)=>button.onclick=()=>{
   if(button.getAttribute('aria-pressed')==='true')return;
   cards.classList.toggle('is-list',i===1);
   modes.forEach(b=>b.setAttribute('aria-pressed',String(button===b)));
   if(!motion.matches)cards.animate([{opacity:.15,translate:'0 18px'},{opacity:1,translate:'0 0'}],{duration:480,easing:'cubic-bezier(.22,.75,.17,1)'});
 });
 const topics=$$('.disciplines details'), pictures=$$('.discipline-image img');
 const captions=['Slope House / West Hollywood','Structural frame / West Hollywood','Oak and stone / Millwork detail'];
 topics.forEach((el,i)=>el.addEventListener('toggle',()=>{
   if(!el.open)return;
   topics.forEach(other=>{if(other!==el)other.open=false});
   pictures.forEach((node,j)=>node.classList.toggle('chosen',i===j));
   $('.discipline-image figcaption').textContent=captions[i];
 }));
})();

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
function detail(i){
  const [name,info,photo,body]=items[i];
  display(`<img class="detail" src="assets/${photo}.webp" alt="${name}">
    <div class="inner"><div class="eyebrow">${brand}</div><h2>${name}</h2>
    <b>${info}</b><p>${body}</p><div class="row"><button class="action" data-inquire="${name}">${cta} ↗</button>
    <button class="pill" id="save">${saveLabel(i)}</button></div></div>`);
  $('#save').onclick=()=>{
    saved=saved.includes(i)?saved.filter(n=>n!==i):saved.concat(i);
    try{localStorage.setItem(key,JSON.stringify(saved))}catch{}
    $('#save').textContent=saveLabel(i);
  };
}
function shortlist(){
  display(`<div class="inner"><div class="eyebrow">${brand}</div><h2>Saved places</h2>`+
    (saved.length?saved.map(i=>`<p><button data-item="${i}">${items[i][0]} ↗</button></p>`).join(''):'<p>Open a property and select Save to keep it here on this device.</p>')+'</div>');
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
const hero=$('.hero'), build=$('.build');
let progress=0;
function draw(){
  const fraction=Math.max(0, Math.min(1, -build.getBoundingClientRect().top / Math.max(1,build.offsetHeight-hero.offsetHeight)));
  progress=motion.matches?1:Math.min(1,Math.max(0,(fraction-.055)*1.28));
  const visibility=motion.matches?1:Math.max(0,1-fraction*6);
  hero.style.setProperty('--done',progress);
  $('.intro').style.opacity=visibility;
  $('.intro').style.visibility=visibility?'visible':'hidden';
  $('.intro').style.transform='translateY('+(-fraction*160)+'px)';
  $('#floor').textContent=progress===1?'Slope House':progress<.04?'Foundation':progress>.68?'Interiors':'Level 0'+Math.min(5,Math.ceil(progress*7.5));
}
addEventListener('scroll',draw,{passive:true});
addEventListener('resize',draw);
motion.addEventListener('change',draw);
draw();
$('#construct').onclick=()=>window.scrollTo({top:build.offsetHeight-hero.offsetHeight,behavior:'smooth'});
$('.compare input').oninput=e=>$('.compare').style.setProperty('--pct',e.target.value+'%');

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const photoRoot = new URL('assets/', document.currentScript.src);
let english = document.documentElement.lang === 'en';
const pick = (ko, en) => english ? en : ko;
if (typeof wording === 'undefined') {
  document.documentElement.classList.remove('opening');
  $('.welcome').remove();
  const message = document.createElement('p');
  message.className = 'wrap';
  message.textContent = 'wording.js 파일의 백틱(`)과 쉼표를 확인한 뒤 저장하고 새로고침해 주십시오. Check the backticks (`) and commas in wording.js, save, then refresh.';
  document.body.replaceChildren(message);
  throw new Error('Unable to read wording.js');
}
const w = wording;
const local = pair => english ? pair.en : pair.ko;

const programs = [
  [w.workshopName, '10-26', '4+', w.workshopText],
  [w.studioName, null, '5+', w.studioText],
  [w.showcaseName, '12-22', '1', w.showcaseText]
];
const slides = id => ['워크숍 슬라이드','View slides','https://docs.google.com/presentation/d/'+id+'/edit?usp=sharing'];
const events = [
  { day:'10-26', picker:w.firstAppPicker, category:w.firstAppCategory, title:w.firstAppTitle, intro:w.firstAppText,
    photos:[['ws1-1026.jpg',w.firstAppAlt]],
    rows:[['웹앱 제작','Building the app',w.firstAppDetail],['실시간 날씨','Live weather',w.weatherDetail]],
    build:w.buildApp,
    links:[slides('1pUcnsVa0Ab_z_ZxbVnO6cCHCIcTYVVvz10C9Tt52xuU'),
      ['웹앱 파일 (ZIP)','Web app starter (ZIP)',new URL('web-app-starter.zip',photoRoot).href]] },
  { day:'10-31', picker:w.hackathonPicker, category:w.hackathonCategory, title:w.hackathonTitle, intro:w.hackathonText,
    photos:[['ax-hackathon-1031.jpg',w.hackathonAlt]],
    trackIntro:w.hackathonTracks,
    rows:[['식자재 발주','Ingredient orders',w.orders],['매장 운영','Store operations',w.operations]] },
  { day:'11-02', picker:w.launchPicker, category:w.launchCategory, title:w.launchTitle, intro:w.launchText,
    rows:[['첫 배포','First deployment',w.launchDetail],['수정과 복구','Updates and recovery',w.previewDetail]],
    build:w.buildSite,
    links:[slides('1N_guFeYU5IbLcgVMR8LI8MYdEZup9dK0gm32qI8W4kE'),
      ['사이트 파일 (ZIP)','Site starter (ZIP)',new URL('/downloads/workshop2-site.zip',location.protocol==='file:'?'https://snu-student-collective.pages.dev':location.origin).href]] },
  { day:'12-20', picker:w.battleTitle, category:w.battleCategory, title:w.battleTitle, intro:w.battleText,
    photos:[['game-build-teams.jpg',w.battleAlt],['game-build-opening.jpg',w.battleOpen],['game-build-group.jpg',w.battleGroup]],
    rows:[['게임 개발과 멘토링','Development and mentoring',w.battleDetail],['심사와 결선','Judging and finals',w.finals],['공동 주최 및 협력','Event partners',w.battleHosts]] },
  { day:'12-22', picker:w.exhibitionPicker, category:w.exhibitionCategory, title:w.exhibitionTitle, intro:w.exhibitionText,
    photos:[3,1,5,4,6,2].map(n=>['showcase-'+n+'.jpg',w['showPhoto'+n],[2,4].includes(n)?'portrait':'landscape']),
    rows:[
      ['꽁밥 캠퍼스','Kkongbap Campus',w.campusProject,w.campusDemo,'https://kkongbap.pages.dev/'],
      ['Circuit Horizon','Circuit Horizon',w.circuitProject],
      ['SPACE VENETIA','SPACE VENETIA',w.spaceProject],
      ['BULKER SUCKER','BULKER SUCKER',w.gameProject,w.projectName,'https://bulkersucker.vercel.app/'],
      ['강연과 교류','Talks and networking',w.exhibitionDetail]
    ] }
];
function drawPrograms() {
  const icons = ['code','studio','stage'];
  const cards = programs.map(([title, day, count, text], i) => {
    const index = events.findIndex(event => event.day === day);
    const card = document.createElement('a');
    card.href = '#recap';
    card.dataset.start = Math.max(0,index);
    card.innerHTML = '<div class="program-info"><svg aria-hidden="true" class="icon"><use href="#'+icons[i]+'"/></svg>'+
      '<div class="frequency"><b></b><span></span></div></div><div class="program-title"><h3></h3></div><p></p><div class="inline"></div>';
    card.querySelector('b').textContent = count;
    card.querySelector('span').textContent = pick('회',' per semester');
    card.querySelector('h3').textContent = local(title);
    card.querySelector('p').textContent = local(text);
    card.querySelector('.inline').textContent = local(index < 0 ? w.recapLink : w.viewActivity);
    return card;
  });
  $('.programs').replaceChildren(...cards);
}
let selected = 0;
let startIndex = 0;
const picker=$('.event-picker select');
const dates = $('.dates');
const linkedEvent = () => events.findIndex(e=>location.hash==='#recap/'+e.day);
const isRecap = () => location.hash === '#recap' || linkedEvent()>=0;
function drawDates() {
  dates.setAttribute('aria-label',pick('학기 활동 목록','Semester activities'));
  picker.setAttribute('aria-label',pick('활동 선택','Choose an activity'));
  dates.replaceChildren();
  picker.replaceChildren();
  events.forEach(({day,picker:label}, i) => {
    const button = document.createElement('button');
    button.dataset.index = i;
    const time = document.createElement('time');
    time.dateTime = '2026-'+day;
    time.textContent = day.replace('-','.');
    const span = document.createElement('span');
    span.textContent = local(label);
    button.append(time,span);
    dates.append(button);
    picker.add(new Option(time.textContent+'　'+local(label),String(i)));
  });
  $('.prev').setAttribute('aria-label',pick('이전 활동','Previous activity'));
  $('.next').setAttribute('aria-label',pick('다음 활동','Next activity'));
}
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const welcome = $('.welcome');
function finishOpening(){
  welcome.remove();
  document.documentElement.classList.remove('opening');
  for (const type of ['keydown','pointerdown','wheel','hashchange']) window.removeEventListener(type,finishOpening);
  motion.removeEventListener('change',finishOpening);
}
if(document.documentElement.classList.contains('opening')){
  welcome.addEventListener('animationend', event => {
    if(event.target === welcome) finishOpening();
  });
  for(const type of ['keydown','pointerdown','wheel','hashchange']) window.addEventListener(type,finishOpening);
  motion.addEventListener('change',finishOpening);
}else finishOpening();
function reveal(element, distance=10) {
  element.getAnimations().forEach(animation => animation.cancel());
  if (!motion.matches) element.animate([
    {opacity:.25,transform:'translateY('+distance+'px)'},
    {opacity:1,transform:'translateY(0)'}
  ], {duration:330,easing:'cubic-bezier(.2,.7,.2,1)'});
}
let photoIndex=0;
function drawPhotos(photos=[]) {
  const media=$('.media');
  media.replaceChildren();
  media.hidden=!photos.length;
  if(!photos.length)return;
  const main = new Image();
  const strip = document.createElement('div');
  strip.className='photo-picker';
  strip.setAttribute('role','group');
  strip.setAttribute('aria-label',pick('현장 사진','Event photos'));
  function choose(n){
    photoIndex=n;
    main.src=new URL(photos[n][0],photoRoot).href;
    main.alt=local(photos[n][1]);
    main.classList.toggle('portrait',photos[n][2]==='portrait');
    Array.from(strip.children).forEach((b,j)=>b.setAttribute('aria-pressed',j===n));
  }
  media.append(main);
  if(photos.length>1){
    photos.forEach(([file,description],n)=>{
      const button=document.createElement('button');
      button.type='button';
      button.setAttribute('aria-label',(n+1)+' / '+photos.length+' · '+local(description));
      const thumb=new Image();
      thumb.src=new URL(file,photoRoot).href;
      thumb.alt='';
      button.append(thumb);
      button.onclick=()=>choose(n);
      strip.append(button);
    });
    media.append(strip);
  }
  choose(photoIndex);
}
function selectEvent(i) {
  if(i<0 || i>=events.length) return;
  const changed = i !== selected;
  selected=i;
  for(const item of dates.children) item.removeAttribute('aria-current');
  const active = dates.children[i];
  active.setAttribute('aria-current','true');
  picker.value=String(i);
  $('.prev').disabled = i===0;
  $('.next').disabled = i===events.length-1;
  $('.position').textContent='0'+(i+1)+' / 0'+events.length;
  const {day,category,title,intro,photos,trackIntro,rows,build,links=[]}=events[i];
  const displayDate=new Date('2026-'+day+'T12:00:00').toLocaleDateString(pick('ko-KR','en-US'),{month:'long',day:'numeric',year:'numeric'});
  if(changed)photoIndex=0;
  if(isRecap() && (location.hash!=='#recap' || i!==0)){
    history.replaceState(history.state,'','#recap/'+day);
  }
  drawPhotos(photos);
  if(trackIntro){
    const summary=document.createElement('p');
    summary.textContent=local(trackIntro);
    $('.media').append(summary);
  }
  $('.meta').textContent = displayDate+'   ·   '+local(category);
  $('.story h2').textContent=local(title);
  $('.story p').textContent=local(intro);
  $('.story-details').replaceChildren(...rows.map(([ko,en,body,action,url],index)=>{
    const row=document.createElement('div');
    const label=document.createElement('dt');
    const text=document.createElement('dd');
    label.textContent=pick(ko,en);
    text.textContent=local(body);
    if(trackIntro){
      const track=document.createElement('small');
      track.textContent=pick('트랙 ','Track ')+(index+1);
      label.prepend(track);
    }
    if(url){
      const demo=document.createElement('a');
      demo.href=url;
      demo.target='_blank';
      demo.rel='noopener noreferrer';
      demo.textContent=local(action);
      text.append(demo);
    }
    row.append(label,text);
    return row;
  }));
  $('.build').hidden=!build;
  $('.build p').textContent=build ? local(build) : '';
  $('.build .resources').replaceChildren(...links.map(([ko,en,url])=>{
    const link=document.createElement('a');
    link.href=url;
    if(url.endsWith('.zip'))link.download='';
    else link.target='_blank';
    link.rel='noopener noreferrer';
    link.textContent=pick(ko,en);
    return link;
  }));
  if(changed) reveal($('.story'));
}
dates.onclick=e=>{const btn=e.target.closest('button');if(btn)selectEvent(Number(btn.dataset.index))};
picker.onchange=()=>selectEvent(Number(picker.value));
$('.next').onclick=()=>selectEvent(selected+1);
$('.prev').onclick=()=>selectEvent(selected-1);
const menu=$('.mobile-menu');
function toggleMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  $('nav').classList.toggle('open',open);
  $('.mobile-menu use').setAttribute('href',open?'#x':'#menu');
}
menu.onclick=()=>toggleMenu(!$('.open'));
document.addEventListener('click',e=>{
  if(!menu.contains(e.target))toggleMenu(false);
  const link=e.target.closest('a[href="#recap"]');
  if(link && !isRecap()) startIndex=Number(link.dataset.start||0);
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && $('.open')){toggleMenu(false);menu.focus();return}
  if(!isRecap() || $('.open') || e.target===picker || e.altKey || e.ctrlKey || e.metaKey) return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault();
    selectEvent(selected+(e.key==='ArrowRight'?1:-1));
    if(dates.contains(document.activeElement)) dates.children[selected].focus({preventScroll:true});
  }
});
const navigation = $$('nav a');
function markSection(){
  let current='#home';
  if(isRecap())current='#recap';
  else {
    for(const section of $$('#intro > section'))if(section.getBoundingClientRect().top<=window.innerHeight*.33)current='#'+section.id;
    if(window.scrollY+innerHeight>=document.documentElement.scrollHeight-2)current='#leads';
  }
  for(const a of navigation){
    if(a.hash===current)a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  }
}
function showPage(){
  const recap=isRecap();
  $('#intro').hidden=recap;
  $('#recap').hidden=!recap;
  document.title=(recap? 'Fall 2026 Recap · ':'')+'OpenAI Student Collective | SNU';
  if(recap){
    const eventIndex=linkedEvent();
    selectEvent(eventIndex>=0?eventIndex:startIndex);
    reveal($('#recap'));
    startIndex=0;
    window.scrollTo(0,0);
    $('#recap h1').focus({preventScroll:true});
  } else {
    const target=document.getElementById(location.hash.slice(1));
    if(target && target.matches('#intro > section'))target.scrollIntoView();
    else window.scrollTo(0,0);
  }
  markSection();
}
const labels = $$('[data-copy]');
function drawLabels(){
  $('.school-mark').alt=local(w.campus);
  $('.lead-intro a').href=pick('https://openai.com/ko-KR/student-collective/','https://openai.com/student-collective/');
  $('.language span').textContent=pick('EN','KO');
  $('.language').setAttribute('aria-label',pick('Switch to English','한국어로 전환'));
  for (const el of labels) {
    const pair = w[el.dataset.copy];
    el.textContent = el.hasAttribute('data-reverse') ? pick(pair.en,pair.ko) : local(pair);
  }
}
drawLabels();
$('.language').onclick=()=>{
  english=!english;
  document.documentElement.lang=pick('ko','en');
  if (location.protocol !== 'file:' && ['/', '/en/'].includes(location.pathname)) {
    history.replaceState(history.state, '', pick('/', '/en/') + location.search + location.hash);
  }
  drawLabels();
  drawPrograms();
  drawDates();
  if(isRecap())selectEvent(selected);
  markSection();
};
window.addEventListener('hashchange',showPage);
window.addEventListener('scroll',markSection,{passive:true});
window.addEventListener('resize',()=>{if(innerWidth>940)toggleMenu(false);markSection()});
drawPrograms();
drawDates();
showPage();
const onScreen = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    reveal(entry.target, 16);
    onScreen.unobserve(entry.target);
  }
});
for(const section of $$('#program, #leads')) onScreen.observe(section);

const cards = new IntersectionObserver(entries => {
  for(const entry of entries){
    if(entry.isIntersecting) entry.target.classList.add('appear');
    else if(entry.boundingClientRect.top >= innerHeight) entry.target.classList.remove('appear');
  }
}, {rootMargin:'0px 0px -4% 0px'});
for(const article of $$('.statements article')) cards.observe(article);

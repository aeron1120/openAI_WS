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
  [w.workshopName,w.workshopRate,w.workshopText,'10-26'],
  [w.studioName,w.studioRate,w.studioText,null],
  [w.showcaseName,w.showcaseRate,w.showcaseText,'12-22']
];
const slides = id => ['워크숍 슬라이드','View slides','https://docs.google.com/presentation/d/'+id+'/edit?usp=sharing'];
const events = [
  { day:'10-26', summary:w.firstSummary, venue:w.campusRoom, category:w.firstAppCategory, title:w.firstAppTitle, intro:w.firstAppText,
    photos:[['ws1-1026.jpg',w.firstAppAlt]],
    rows:[['웹앱 제작','Building the app',w.firstAppDetail],['실시간 날씨','Live weather',w.weatherDetail]],
    build:w.buildApp,
    links:[slides('1pUcnsVa0Ab_z_ZxbVnO6cCHCIcTYVVvz10C9Tt52xuU'),
      ['웹앱 파일 (ZIP)','Web app starter (ZIP)',new URL('web-app-starter.zip',photoRoot).href]] },
  { day:'10-31', summary:w.axSummary, category:w.hackathonCategory, title:w.hackathonTitle, intro:w.hackathonText,
    photos:[['ax-hackathon-1031.jpg',w.hackathonAlt]],
    trackIntro:w.hackathonTracks,
    rows:[['식자재 발주','Ingredient orders',w.orders],['매장 운영','Store operations',w.operations]] },
  { day:'11-02', summary:w.siteSummary, venue:w.campusRoom, category:w.launchCategory, title:w.launchTitle, intro:w.launchText,
    rows:[['첫 배포','First deployment',w.launchDetail],['수정과 복구','Updates and recovery',w.previewDetail]],
    build:w.buildSite,
    links:[slides('1N_guFeYU5IbLcgVMR8LI8MYdEZup9dK0gm32qI8W4kE'),
      ['사이트 파일 (ZIP)','Site starter (ZIP)',new URL('/downloads/workshop2-site.zip',location.protocol==='file:'?'https://snu-student-collective.pages.dev':location.origin).href]] },
  { day:'12-20', summary:w.gameSummary, venue:w.gameRoom, category:w.battleCategory, title:w.battleTitle, intro:w.battleText,
    photos:[['game-build-teams.jpg',w.battleAlt],['game-build-opening.jpg',w.battleOpen],['game-build-group.jpg',w.battleGroup]],
    rows:[['게임 개발과 멘토링','Development and mentoring',w.battleDetail],['심사와 결선','Judging and finals',w.finals],['공동 주최 및 협력','Event partners',w.battleHosts]] },
  { day:'12-22', summary:w.showSummary, venue:w.showRoom, category:w.exhibitionCategory, title:w.exhibitionTitle, intro:w.exhibitionText,
    photos:[3,1,5,4,6,2].map(n=>['showcase-'+n+'.jpg',w['showPhoto'+n],[2,4].includes(n)?'portrait':'landscape']),
    projects:[
      ['꽁밥 캠퍼스','Kkongbap Campus',w.campusProject,w.campusDemo,'https://kkongbap.pages.dev/'],
      ['Circuit Horizon','Circuit Horizon',w.circuitProject],
      ['SPACE VENETIA','SPACE VENETIA',w.spaceProject],
      ['BULKER SUCKER','BULKER SUCKER',w.gameProject]
    ],
    rows:[['강연과 교류','Talks and networking',w.exhibitionDetail]] }
];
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
const archive=$('#archive'), story=$('.story'), menu=$('.mobile-menu');
const calendar=$('.hero .more').href;
const hashFor=event=>'#recap/'+event.day;
const eventAt=()=>events.find(e=>hashFor(e)===location.hash);
const recapOpen=()=>location.hash==='#recap'||!!eventAt();

function el(tag,cls='',text=''){
  const node=document.createElement(tag);
  if(cls)node.className=cls;
  if(text)node.textContent=text;
  return node;
}
function outbound(label,url,download=false){
  const a=el('a','inline',label);
  a.href=url;
  if(download)a.download=download;
  else{a.target='_blank';a.rel='noopener noreferrer'}
  return a;
}
function dateOf(event,long=false){
  const date=el('time');
  date.dateTime='2026-'+event.day;
  date.textContent=new Date(date.dateTime+'T12:00:00').toLocaleDateString(pick('ko-KR','en-US'),{
    day:'numeric',month:long?'long':'short',year:long?'numeric':undefined
  });
  return date;
}
function photo(src,description){
  const img=new Image();
  img.alt=local(description);
  img.src=new URL(src,photoRoot).href;
  return img;
}
function setTitle(node,event){
  const [name,subtitle]=local(event.title).split(' | ');
  node.textContent=name;
  if(subtitle){
    node.append(el('span','title-separator',' | '), el('span','subtitle',subtitle));
  }
}

function eventLink(event,featured=false){
  const link=el('a',featured?'feature':'entry');
  link.href=hashFor(event);
  const body=el('div','event-text');
  const title=el(featured?'h3':'h2');
  setTitle(title,event);
  const category=el('span','category',local(event.category));
  const picture=el('div','picture');
  if(event.photos){
    const [src,desc]=event.photos[0];
    const img=photo(src,desc);
    img.loading='lazy';
    picture.append(img);
  }else{
    picture.classList.add('launch');
    picture.setAttribute('aria-hidden','true');
    picture.textContent='</>';
  }
  if(featured){
    const meta=el('div','byline');
    meta.append(dateOf(event),category);
    body.append(meta,title,el('p','',local(event.summary)));
    link.append(picture,body);
  }else{
    body.append(category,title,el('p','',local(event.summary)));
    link.append(dateOf(event),body,picture);
  }
  return link;
}

const figures=[[83,w.figureAX],[55,w.figureTeams],[44,w.figureGames],[5,w.figureDemos]];
const counter=new IntersectionObserver(entries=>{
  for(const item of entries){
    if(!item.isIntersecting)continue;
    counter.unobserve(item.target);
    if(motion.matches)continue;
    const start=performance.now();
    const numbers=$$('.figures dd');
    function tick(now){
      const t=Math.max(0,Math.min(1,(now-start)/850));
      numbers.forEach((node,i)=>node.textContent=Math.round(figures[i][0]*(1-(1-t)**3)));
      if(t<1)requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
});
function drawHome(){
  $('.features').replaceChildren(...['12-20','12-22','10-31'].map(day=>eventLink(events.find(e=>e.day===day),true)));
  $('.index-list').replaceChildren(...events.map(e=>eventLink(e)));
  if(!$('.figures').children.length){
    for(const [n] of figures){
      const group=el('div');
      group.append(el('dt'),el('dd','',String(n)));
      $('.figures').append(group);
    }
    counter.observe($('.figures'));
  }
  $$('.figures dt').forEach((node,i)=>node.textContent=local(figures[i][1]));
  $('.programs').replaceChildren(...programs.map(([title,rate,description,day],i)=>{
    const line=el('article');
    const heading=el('div');
    const mark=el('span','program-symbol');
    mark.innerHTML='<svg aria-hidden="true" class="icon"><use href="#'+['code','studio','stage'][i]+'"/></svg>';
    heading.append(mark,el('h3','',local(title)));
    const rateText=el('b','',local(rate));
    const text=el('p','',local(description));
    const action=el('a','inline',local(day?w.navRecap:w.calendar));
    if(day)action.href='#recap/'+day;
    else {action.href=calendar;action.target='_blank';action.rel='noopener noreferrer'}
    line.append(heading,rateText,text,action);
    return line;
  }));
  $('.lead-intro a').href=$('.official').href=pick('https://openai.com/ko-KR/student-collective/','https://openai.com/student-collective/');
  $('#contact a').href='mailto:'+$$('.lead-email').map(a=>a.textContent.trim()).join(',')+'?subject='+encodeURIComponent(local(w.subject));
}
const viewer=el('dialog','viewer');
const closeView=el('button','close-view','×');
const enlarged=new Image();
viewer.append(enlarged,closeView);
document.body.append(viewer);
closeView.onclick=()=>viewer.close();
viewer.onclick=e=>{if(e.target===viewer)viewer.close()};
let photoIndex=0;
function drawPhotos(photos=[]){
  const media=$('.media');
  media.replaceChildren();
  media.hidden=!photos.length;
  if(!photos.length)return;
  const main=el('button','enlarge');
  const image=new Image();
  main.append(image);
  main.onclick=()=>{
    enlarged.src=image.src; enlarged.alt=image.alt;
    viewer.setAttribute('aria-label',image.alt);
    closeView.setAttribute('aria-label',local(w.closePhoto));
    viewer.showModal();
  };
  const strip=el('div','photo-picker');
  strip.setAttribute('role','group');
  strip.setAttribute('aria-label',local(w.photoLabel));
  function choose(n){
    photoIndex=n;
    image.src=strip.children[n].firstChild.src;
    image.alt=local(photos[n][1]);
    image.classList.toggle('portrait',photos[n][2]==='portrait');
    main.setAttribute('aria-label',local(w.openPhoto)+' · '+image.alt);
    [...strip.children].forEach((button,i)=>button.setAttribute('aria-pressed',i===n));
    if(viewer.open){enlarged.src=image.src;enlarged.alt=image.alt;viewer.setAttribute('aria-label',image.alt)}
  }
  photos.forEach(([file,desc],i)=>{
    const btn=el('button');
    btn.setAttribute('aria-label',(i+1)+' / '+photos.length+' · '+local(desc));
    const thumbnail=photo(file,desc);
    thumbnail.alt='';
    btn.append(thumbnail);
    btn.onclick=()=>{choose(i);reveal(image,3)};
    strip.append(btn);
  });
  media.append(main);
  if(photos.length>1)media.append(strip);
  choose(photoIndex);
}
viewer.onkeydown=e=>{
  if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
  const buttons=$$('.photo-picker button');
  if(buttons.length)buttons[(photoIndex+buttons.length+(e.key==='ArrowLeft'?-1:1))%buttons.length].click();
};

function drawEvent(event){
  const index=events.indexOf(event);
  for(const [button,i] of [[$('.prev'),index-1],[$('.next'),index+1]]){
    if(events[i]){button.href=hashFor(events[i]);button.removeAttribute('aria-disabled')}
    else {button.removeAttribute('href');button.setAttribute('aria-disabled','true')}
  }
  $('.position').textContent=(index+1)+' / '+events.length;
  $('.meta').replaceChildren(dateOf(event,true),el('span','',local(event.category)));
  if(event.venue)$('.meta').append(el('span','',local(event.venue)));
  setTitle($('.story h1'),event);
  $('.intro-text').textContent=local(event.intro);
  drawPhotos(event.photos);
  $('.track-intro').hidden=!event.trackIntro;
  $('.track-intro').textContent=event.trackIntro?local(event.trackIntro):'';
  $('.exhibits').hidden=!event.projects;
  $('.projects').replaceChildren(...(event.projects||[]).map(([ko,en,copy,action,url],i)=>{
    const project=el('article');
    const artwork=new Image();
    artwork.src=new URL(['calendar.svg','circuit.svg','orbit.svg','versus.svg'][i],photoRoot).href;
    artwork.alt='';
    project.append(artwork,el('h3','',pick(ko,en)),el('p','',local(copy)));
    if(url)project.append(outbound(local(action),url));
    return project;
  }));
  $('.story-details').replaceChildren(...event.rows.map(([ko,en,copy],i)=>{
    const row=el('div');
    const label=el('dt','',pick(ko,en));
    if(event.trackIntro)label.prepend(el('small','',pick('트랙 ','Track ')+(i+1)));
    row.append(label,el('dd','',local(copy)));
    return row;
  }));
  $('.build').hidden=!event.build;
  $('.build p').textContent=event.build?local(event.build):'';
  $('.resources').replaceChildren(...(event.links||[]).map(([ko,en,url],i)=>
    outbound(pick(ko,en),url,i===1?(event.day==='10-26'?'web-app-starter.zip':'workshop2-site.zip'):false)));
}

function toggleMenu(open){
  menu.setAttribute('aria-expanded',String(open));
  $('nav').classList.toggle('open',open);
  $('.mobile-menu use').setAttribute('href',open?'#x':'#menu');
}
menu.onclick=()=>toggleMenu(!$('nav').classList.contains('open'));
document.addEventListener('click',e=>{
  if(!menu.contains(e.target))toggleMenu(false);
  const anchor=e.target.closest('a');
  if(!anchor || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey)return;
  const hash=anchor.getAttribute('href');
  if(!hash?.startsWith('#'))return;
  if(hash===location.hash){e.preventDefault();showPage();return}
  // Keep native navigation for individual stories and the event archive.
  if(!recapOpen() && !hash.startsWith('#recap')){
    e.preventDefault();
    history.pushState(null,'',hash);
    showPage();
  }
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&$('nav.open')){toggleMenu(false);menu.focus()}
});
const navLinks=$$('nav a');
function markSection(){
  let current='#home';
  if(recapOpen())current='#recap';
  else for(const node of $$('#intro > section')){
    if(node.getBoundingClientRect().top<innerHeight*.33)current=node.id==='highlights'?'#recap':'#'+node.id;
  }
  if(!recapOpen() && window.scrollY+innerHeight>=document.documentElement.scrollHeight-2)current='#contact';
  for(const a of navLinks){
    if(a.hash===current){if(!a.hasAttribute('aria-current'))a.setAttribute('aria-current','location')}
    else a.removeAttribute('aria-current');
  }
}
function showPage(languageOnly=false){
  if(viewer.open)viewer.close();
  const event=eventAt(),recap=recapOpen();
  const fromArchive=$('#intro').hidden;
  $('#intro').hidden=recap;
  $('#recap').hidden=!recap;
  archive.hidden=!!event;
  story.hidden=!event;
  if(!languageOnly)photoIndex=0;
  if(event)drawEvent(event);
  document.title=(recap?local(event?event.title:w.semester)+' | ':'')+'OpenAI Student Collective | SNU';
  if(!languageOnly){
    if(recap){
      window.scrollTo(0,0);
      const panel=event?story:archive;
      reveal(panel);
      panel.querySelector('h1').focus({preventScroll:true});
    }else{
      const target=document.getElementById(location.hash.slice(1));
      const behavior=fromArchive||motion.matches?'instant':'smooth';
      if(target&&target.matches('#intro > section,#next')&&target.id!=='home')target.scrollIntoView({behavior});
      else window.scrollTo({top:0,behavior});
    }
  }
  markSection();
}
function translate(){
  $('.school-mark').alt=local(w.campus);
  $('.language span').textContent=pick('EN','KO');
  $('.language').setAttribute('aria-label',pick('Switch to English','한국어로 전환'));
  menu.setAttribute('aria-label',pick('메뉴','Menu'));
  for(const node of $$('[data-copy]')){
    const pair=w[node.dataset.copy];
    node.textContent=node.hasAttribute('data-reverse')?pick(pair.en,pair.ko):local(pair);
  }
  drawHome();
}
$('.language').onclick=()=>{
  english=!english;
  document.documentElement.lang=pick('ko','en');
  if(location.protocol!=='file:'&&['/','/en/'].includes(location.pathname)){
    history.replaceState(history.state,'',pick('/','/en/')+location.search+location.hash);
  }
  translate();
  showPage(true);
};
window.addEventListener('hashchange',()=>showPage());
window.addEventListener('scroll',markSection,{passive:true});
window.addEventListener('resize',()=>{if(innerWidth>990)toggleMenu(false);markSection()});
for(let n=0;n<20;n++){
  const loop=document.createElementNS('http://www.w3.org/2000/svg','ellipse');
  for(const [key,value] of Object.entries({cx:160,cy:160,rx:152,ry:76,transform:'rotate('+9*n+' 160 160)'}))loop.setAttribute(key,value);
  $('.orbits').append(loop);
}
translate();
showPage();
const onScreen=new IntersectionObserver(entries=>{
  for(const entry of entries){
    if(!entry.isIntersecting)continue;
    reveal(entry.target,18);
    onScreen.unobserve(entry.target);
  }
});
for(const section of $$('.features,.statements article,.programs,#next,.profiles,#contact'))onScreen.observe(section);

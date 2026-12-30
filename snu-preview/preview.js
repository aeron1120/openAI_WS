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
  {icon:'code', title:w.workshopName, rate:w.workshopRate, description:w.workshopText, action:w.navRecap, href:'#recap/10-26'},
  {icon:'studio', title:w.studioName, rate:w.studioRate, description:w.studioText, action:w.calendar, href:$('.hero .more').href},
  {icon:'stage', title:w.showcaseName, rate:w.showcaseRate, description:w.showcaseText, action:w.navRecap, href:'#recap/12-22'},
  {icon:'people', title:w.communityName, description:w.communityText, action:w.communityAction, href:w.communityUrl, id:'community'}
];
$('footer [data-copy="joinChat"]').href=w.communityUrl;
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
    photos:[['ws2-1102-students.jpg',w.launchAlt]],
    rows:[['첫 배포','First deployment',w.launchDetail],['수정과 복구','Updates and recovery',w.previewDetail]],
    build:w.buildSite,
    links:[slides('1N_guFeYU5IbLcgVMR8LI8MYdEZup9dK0gm32qI8W4kE'),
      ['사이트 파일 (ZIP)','Site starter (ZIP)',new URL('/downloads/workshop2-site.zip',location.protocol==='file:'?'https://snu-student-collective.pages.dev':location.origin).href]] },
  { day:'12-20', summary:w.gameSummary, venue:w.gameRoom, category:w.battleCategory, title:w.battleTitle, intro:w.battleText,
    photos:[['game-build-teams.jpg',w.battleAlt],['game-build-opening.jpg',w.battleOpen],['game-build-group.jpg',w.battleGroup]],
    rows:[['게임 개발과 멘토링','Development and mentoring',w.battleDetail],['심사와 결선','Judging and finals',w.finals],['공동 주최 및 협력','Event partners',w.battleHosts]] },
  { day:'12-22', summary:w.showSummary, venue:w.showRoom, category:w.exhibitionCategory, title:w.exhibitionTitle, intro:w.exhibitionText,
    photos:[3,1,5,6].map(n=>['showcase-'+n+'.jpg',w['showPhoto'+n]]),
    projects:[
      ['Circuit Horizon','Circuit Horizon',w.circuitProject],
      ['SPACE VENETIA','SPACE VENETIA',w.spaceProject],
      ['BULKER SUCKER','BULKER SUCKER',w.gameProject],
      ['VERS','VERS',w.versProject],
      ['SHAPE','SHAPE',w.shapeProject]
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
  const title=el(featured?'h3':'h2');
  setTitle(title,event);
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
    link.append(picture,title);
  }else{
    const body=el('div','event-text');
    body.append(el('span','category',local(event.category)),title,el('p','',local(event.summary)));
    link.append(dateOf(event),body,picture);
  }
  return link;
}

function drawRegistrations(){
  const counts=Object.values(w.recapCounts);
  const total=counts.reduce((sum,item)=>sum+item.count,w.otherRegistrations.count);
  const eventCount=counts.length+w.otherRegistrations.events;
  const registrations=$('.registration-total');
  for(const [node,value,unit] of [[registrations,total,'명'],[$('.event-total'),eventCount,'회']]){
    const figure=el('span','figure');
    figure.append(el('span','count',String(value)));
    node.replaceChildren(figure);
    if(!english)node.append(el('span','unit',unit));
  }
  $('.numbers').classList.toggle('pending',!numbersSeen&&!motion.matches);
  if(!numbersSeen)numberObserver.observe(registrations);
}
function drawHome(){
  $('.features').replaceChildren(...['12-20','12-22','10-31'].map(day=>eventLink(events.find(e=>e.day===day),true)));
  $('.index-list').replaceChildren(...events.map(e=>eventLink(e)));
  drawRegistrations();
  $('.programs').replaceChildren(...programs.map(({icon,title,rate,description,action,href,id})=>{
    const line=el('article');
    if(id)line.id=id;
    const heading=el('div');
    const mark=el('span','program-symbol');
    mark.innerHTML='<svg aria-hidden="true" class="icon"><use href="#'+icon+'"/></svg>';
    heading.append(mark,el('h3','',local(title)));
    const text=el('p','',local(description));
    const link=el('a',id==='community'?'solid':'inline',local(action));
    link.href=href;
    if(id){
      text.id=id+'-description';
      link.setAttribute('aria-describedby',text.id);
    }
    if(!href.startsWith('#')){link.target='_blank';link.rel='noopener noreferrer'}
    line.append(heading);
    if(rate)line.append(el('b','',local(rate)));
    line.append(text,link);
    return line;
  }));
  $('.lead-intro a').href=$('.official').href=pick('https://openai.com/ko-KR/student-collective/','https://openai.com/student-collective/');
  const to=$$('.profiles .lead-email').map(link=>link.pathname).join(',');
  const subject=encodeURIComponent(local(w.subject));
  $('#inquiry .email-app').href='mailto:'+to+'?subject='+subject;
  $('#inquiry .webmail').href='https://mail.google.com/mail/?view=cm&fs=1&to='+encodeURIComponent(to)+'&su='+subject;
  $('#inquiry .dismiss').setAttribute('aria-label',local(w.closeInquiry));
}
const viewer=el('dialog','viewer');
const closeView=el('button','close-view','×');
const enlarged=new Image();
viewer.append(enlarged,closeView);
document.body.append(viewer);
closeView.onclick=()=>viewer.close();
viewer.onclick=e=>{if(e.target===viewer)viewer.close()};
let photoIndex=0;
function drawPhotos(event){
  const photos=event.photos||[];
  const media=$('.media');
  media.classList.toggle('showcase',event.day==='12-22');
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
  function navigate(e){
    if(photos.length<2||e.altKey||e.ctrlKey||e.metaKey)return;
    if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
    e.preventDefault();
    const offset=e.key==='ArrowLeft'?-1:1;
    const n=e.key==='Home'?0:e.key==='End'?photos.length-1:(photoIndex+photos.length+offset)%photos.length;
    choose(n);
    if(strip.contains(e.target))strip.children[n].focus({preventScroll:true});
  }
  media.onkeydown=viewer.onkeydown=navigate;
}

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
  drawPhotos(event);
  $('.track-intro').hidden=!event.trackIntro;
  $('.track-intro').textContent=event.trackIntro?local(event.trackIntro):'';
  $('.exhibits').hidden=!event.projects;
  $('.projects').replaceChildren(...(event.projects||[]).map(([ko,en,copy,action,url],i)=>{
    const project=el('article');
    const artwork=new Image();
    artwork.src=new URL(['show-circuit.webp','show-venetia.webp','show-bulker.webp','show-vers.webp','show-shape.webp'][i],photoRoot).href;
    artwork.alt=pick(ko+' 발표 슬라이드',en+' presentation slide');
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
  // The home and archive panels are hidden until hashchange, too late for native scroll restoration.
  if(hash.startsWith('#recap') && anchor.closest('#intro,#archive')){
    const index=$$('main a[href]').filter(a=>a.hash===hash).indexOf(anchor);
    const returnTo={hash,index,top:anchor.getBoundingClientRect().top};
    history.replaceState({...history.state,returnTo},'');
  }
  if(!recapOpen() && !hash.startsWith('#recap')){
    e.preventDefault();
    history.pushState(null,'',hash);
    showPage();
  }
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&$('nav.open')){toggleMenu(false);menu.focus()}
});
// Follow the reading position on touch and keyboard scroll. A mouse can also
// highlight either statement without making the static text act like a button.
const statements=$('.statements');
const [mission,vision]=statements.querySelectorAll('article');
let reading=null;
function emphasize(row){
  if(row===reading)return;
  reading?.classList.remove('reading');
  reading=row;
  reading?.classList.add('reading');
}
function followStatements(){
  if(motion.matches||recapOpen())return emphasize(null);
  const area=statements.getBoundingClientRect();
  if(area.top>innerHeight*.78||area.bottom<innerHeight*.22)return emphasize(null);
  const first=mission.getBoundingClientRect();
  const readingLine=Math.min(innerHeight*.4,first.height+60);
  emphasize(first.bottom>readingLine?mission:vision);
}
statements.addEventListener('pointermove',e=>{
  if(e.pointerType==='mouse'&&!motion.matches)emphasize(e.target.closest('article'));
});
statements.addEventListener('pointerleave',followStatements);
motion.addEventListener('change',followStatements);
const navLinks=$$('nav a');
function markSection(){
  followStatements();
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
function returnToLink(saved){
  if(!saved)return false;
  const anchor=$$('main a[href]').filter(a=>a.hash===saved.hash)[saved.index];
  if(!anchor?.getClientRects().length)return false;
  const offset=Math.min(saved.top,innerHeight-100);
  window.scrollBy({top:anchor.getBoundingClientRect().top-offset,behavior:'instant'});
  anchor.focus({preventScroll:true});
  return true;
}
function showPage(languageOnly=false,returnTo=null){
  if(viewer.open)viewer.close();
  if(inquiry.open)inquiry.close();
  const event=eventAt(),recap=recapOpen();
  const fromArchive=$('#intro').hidden;
  $('#intro').hidden=recap;
  $('#recap').hidden=!recap;
  archive.hidden=!!event;
  story.hidden=!event;
  if(!languageOnly)photoIndex=0;
  if(event)drawEvent(event);
  document.title=(recap?local(event?event.title:w.semester)+' | ':'')+'OpenAI Student Collective | SNU';
  if(!languageOnly&&!returnToLink(returnTo)){
    if(recap){
      window.scrollTo(0,0);
      const panel=event?story:archive;
      reveal(panel);
      panel.querySelector('h1').focus({preventScroll:true});
    }else{
      const target=document.getElementById(location.hash.slice(1));
      const behavior=fromArchive||motion.matches||isDirectLink()?'instant':'smooth';
      if(target&&target.matches('#intro > section,#next,#registrations,#community')&&target.id!=='home')target.scrollIntoView({behavior});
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
  observeHome();
}
// Copy and web fonts above the linked section can change its position.
function isDirectLink(){
  return location.hash==='#registrations'||location.hash==='#community';
}
function linkedItemInView(){
  if(!isDirectLink())return false;
  const rect=$(location.hash).getBoundingClientRect();
  return rect.top<innerHeight/2 && rect.bottom>0;
}
function alignLinkedItem(){
  $(location.hash).scrollIntoView({behavior:'instant'});
}
const hasLocalePath=()=>location.protocol!=='file:'&&['/','/en/'].includes(location.pathname);
function setLanguage(useEnglish){
  english=useEnglish;
  document.documentElement.lang=pick('ko','en');
  translate();
}
$('.language').onclick=()=>{
  const preservePosition=linkedItemInView();
  setLanguage(!english);
  if(hasLocalePath()){
    history.replaceState(history.state,'',pick('/','/en/')+location.search+location.hash);
  }
  showPage(true);
  if(preservePosition)alignLinkedItem();
};
// History traversal between / and /en/ changes the path, so hashchange alone misses it.
window.addEventListener('popstate',()=>{
  const useEnglish=location.pathname==='/en/';
  if(!hasLocalePath()||english===useEnglish)return;
  setLanguage(useEnglish);
  showPage(false,history.state?.returnTo);
});
window.addEventListener('hashchange',()=>showPage(false,history.state?.returnTo));
window.addEventListener('scroll',markSection,{passive:true});
window.addEventListener('resize',()=>{if(innerWidth>990)toggleMenu(false);markSection()});
const inquiry=$('#inquiry');
for(const button of $$('[aria-controls="inquiry"]'))button.onclick=()=>inquiry.showModal();
inquiry.onclick=event=>{
  if(event.target!==inquiry)return;
  const rect=inquiry.getBoundingClientRect();
  if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)inquiry.close();
};

// The real text reserves its final width and stays accessible during the visual count.
function countUp(figure,delay){
  const final=Number(figure.textContent);
  const visual=el('span','count-frame','0');
  visual.setAttribute('aria-hidden','true');
  figure.prepend(visual);
  const start=performance.now()+delay;
  function frame(now){
    if(!visual.isConnected)return;
    const progress=Math.max(0,(now-start)/900);
    if(progress>=1||motion.matches||recapOpen()){
      visual.remove();
      return;
    }
    const value=Math.floor(final*(1-(1-progress)**(final<20?1.5:3)));
    if(visual.textContent!==String(value))visual.textContent=String(value);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
// Both figures share a baseline. Observe just the digits, independent of wrapping labels.
let numbersSeen=false;
const numberObserver=new IntersectionObserver(entries=>{
  if(numbersSeen||!entries.some(entry=>entry.isIntersecting&&entry.intersectionRatio>=.6))return;
  numbersSeen=true;
  numberObserver.disconnect();
  $('.numbers').classList.remove('pending');
  if(!motion.matches)$$('.numbers .figure').forEach((figure,i)=>countUp(figure,i*45));
},{threshold:.6});
motion.addEventListener('change',drawRegistrations);

const easeOut='cubic-bezier(.2,.7,.2,1)';
function rise(node,delay=0){
  node.animate([{opacity:.25,transform:'translateY(14px)'},{opacity:1,transform:'none'}],
    {duration:460,easing:easeOut,delay,fill:'backwards'});
}
function enterSection(node,delay){
  if(node.matches('.feature')){
    node.querySelector('.picture').animate([
      {clipPath:'inset(0 0 22% 0 round 14px)',opacity:.45},
      {clipPath:'inset(0 0 0% 0 round 14px)',opacity:1}
    ],{duration:630,easing:easeOut,delay,fill:'backwards'});
    rise(node.querySelector('h3'),delay+60);
  }else if(node.matches('.statements article')){
    rise(node.querySelector('h2'),delay);
    rise(node.querySelector('h3'),delay+45);
    rise(node.querySelector('p'),delay+120);
  }else rise(node,delay);
}

// Only stagger siblings that arrive together. A language change never replays a completed reveal.
const seen=new Set();
const onScreen=new IntersectionObserver(entries=>{
  const groups=new Map();
  for(const {target,isIntersecting} of entries){
    if(!isIntersecting)continue;
    onScreen.unobserve(target);
    seen.add(target.dataset.reveal);
    if(motion.matches)continue;
    const group=target.parentElement;
    const order=groups.get(group)||0;
    enterSection(target,order*75);
    groups.set(group,order+1);
  }
},{rootMargin:'0px 0px -5% 0px'});
function observeHome(){
  onScreen.disconnect();
  const sections=$$('.section-title,.feature,.statements article,.programs article,#next,.profiles,#contact');
  sections.forEach((node,i)=>{
    node.dataset.reveal=String(i);
    if(!seen.has(node.dataset.reveal))onScreen.observe(node);
  });
}

translate();
showPage();
if(isDirectLink()){
  document.fonts.ready.then(()=>{
    if(linkedItemInView())alignLinkedItem();
  });
}

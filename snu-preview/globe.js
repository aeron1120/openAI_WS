// Orthographic projection of Natural Earth land samples and campus locations.
(() => {
  const earth = $('.earth'), canvas = $('canvas'), ctx = canvas.getContext('2d');
  const pins = $('.pins'), tag = $('.snu-tag');
  const dialog = $('#calendars'), search = $('#school-search'), results = $('.school-results');
  const reset = $('.reset-schools');
  const snu = campuses.find(c => c[4] === 'openai-collective-snu');
  const rad = Math.PI / 180;
  const homeLat = snu[2]*rad, homeLon = snu[3]*rad;
  let lat = homeLat, lon = homeLon, zoom = 1, detail = false;
  const koreaZoom = 16, maxZoom = 32;
  const plus = $('.zoom-in'), minus = $('.zoom-out'), view = $('.zoom-view');
  const countryNames = {
    KR:['대한민국','South Korea'], JP:['일본','Japan'], IN:['인도','India'],
    DE:['독일','Germany'], FR:['프랑스','France'], GB:['영국','United Kingdom'],
    CA:['캐나다','Canada'], US:['미국','United States']
  };
  const korean = {
    'Seoul National University':'서울대학교', 'Yonsei University':'연세대학교',
    'Korea University':'고려대학교', 'Ewha Womans University':'이화여자대학교',
    'Hanyang University':'한양대학교', 'Sogang University':'서강대학교',
    'Sungkyunkwan University':'성균관대학교', KAIST:'KAIST'
  };
  const name = school => (!english && korean[school[1]]) || school[1];
  const country = code => countryNames[code][Number(english)];
  const normalize = text => text.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'')
    .normalize('NFC').replace(/[^\p{L}\p{N}]/gu,'');
  function linkTo(link,school){
    link.href = 'https://luma.com/'+school[4];
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.setAttribute('aria-label',name(school)+' · Luma');
  }

  let selection = campuses;
  function list(){
    const term = normalize(search.value);
    const matches = selection.filter(c => normalize([c[0],...countryNames[c[0]],c[1],c[5]||'',
      korean[c[1]]||'',c[4],c[0]==='GB'?'UK':'',c[0]==='US'?'USA':''].join(' ')).includes(term));
    results.replaceChildren();
    for(const code of Object.keys(countryNames)){
      const schools = matches.filter(c=>c[0]===code).sort((a,b)=>name(a).localeCompare(name(b),english?'en':'ko'));
      if(!schools.length)continue;
      const header = document.createElement('h3');
      header.textContent = country(code)+' ('+schools.length+')';
      results.append(header);
      for(const school of schools){
        const a = document.createElement('a');
        linkTo(a,school);
        a.textContent = name(school);
        results.append(a);
      }
    }
    if(!matches.length)results.textContent = local(w.noSchools);
    results.scrollTop = 0;
  }
  function showSchools(schools){
    stopReturn();
    selection = schools;
    reset.hidden = schools === campuses;
    search.value = '';
    list();
    if(!dialog.open)dialog.showModal();
    search.focus({preventScroll:true});
  }
  $('.directory').onclick = reset.onclick = () => showSchools(campuses);
  $('.close-directory').onclick = () => dialog.close();
  dialog.addEventListener('click',e=>{
    const box=dialog.getBoundingClientRect();
    if(e.target===dialog && (e.clientX<box.left || e.clientX>box.right ||
      e.clientY<box.top || e.clientY>box.bottom))dialog.close();
  });
  dialog.addEventListener('close',scheduleReturn);
  search.oninput = list;

  function vector(phi,lambda){
    const r = Math.cos(phi);
    return [r*Math.sin(lambda),Math.sin(phi),r*Math.cos(lambda)];
  }
  // Decode coastline runs only when their latitude becomes visible.
  const rows = [];
  function spans(index){
    if(!rows[index]){
      const bytes = atob(landRows[index]);
      const edges = [];
      for(let j=0;j<bytes.length;j+=2)edges.push(bytes.charCodeAt(j)+256*bytes.charCodeAt(j+1));
      rows[index]=edges;
    }
    return rows[index];
  }

  function drawLand(sp,cp){
    // Blend adjacent sampling densities rather than replacing every dot at once.
    const density=Math.min(4,Math.log2(zoom));
    const level=2**Math.floor(density);
    const blend=Math.max(0,Math.min(1,(density%1-.3)/.4));
    if(blend<1)drawSamples(sp,cp,level,1-blend);
    if(blend>0)drawSamples(sp,cp,level*2,blend);
  }
  function drawSamples(sp,cp,level,opacity){
    // Only visit longitude ranges inside the visible spherical cap.
    const cutoff=Math.sqrt(1-1/(zoom*zoom));
    const center=(180+shortest(lon)/rad)*20;
    const step = 16/level;
    const middle = 1800+lat/rad*20;
    const reach = Math.asin(1/zoom)/rad*20;
    const first = Math.max(0,Math.ceil((middle-reach)/step)*step);
    const last = Math.min(3600,middle+reach);
    const radius=.0052*Math.sqrt(zoom/level);
    ctx.beginPath();
    for(let j=first;j<=last;j+=step){
      const phi=(j-1800)*rad/20;
      const cos=Math.cos(phi), sin=Math.sin(phi);
      const delta=7200/Math.max(1,Math.round(7200*cos/step));
      const limit=(cutoff-sin*sp)/(cos*cp);
      if(limit>=1)continue;
      const half=Math.acos(Math.max(-1,limit))/rad*20;
      const edges=spans(j);
      function sample(start,end){
        for(let k=0;k<edges.length && edges[k]<end;k+=2){
          const first=Math.ceil(Math.max(start,edges[k])/delta);
          const last=Math.min(end,edges[k+1]);
          for(let i=first*delta;i<last;i+=delta){
            const theta=(i/20-180)*rad-lon;
            const depth=cos*Math.cos(theta);
            const z=sin*sp+depth*cp;
            const x=cos*Math.sin(theta)*zoom, y=(depth*sp-sin*cp)*zoom;
            const a=radius*Math.sqrt(Math.max(z,.16));
            ctx.moveTo(x+a,y);
            ctx.arc(x,y,a,0,Math.PI*2);
          }
        }
      }
      sample(center-half,center+half);
      if(center<half)sample(center-half+7200,7200);
      if(center+half>7200)sample(0,center+half-7200);
    }
    ctx.fillStyle='rgba(235,251,255,'+(.94*opacity)+')';
    ctx.fill();
  }
  const tokyo = campuses.find(c=>c[1]==='University of Tokyo');
  const sites = [snu,tokyo,...campuses.filter(c=>c!==snu && c!==tokyo)].map(c=>[c,vector(c[2]*rad,c[3]*rad)]);
  const grid = [];
  for(let i=-165;i<=180;i+=15){
    const line = [];
    for(let j=-90;j<=90;j+=2)line.push(vector(j*rad,i*rad));
    grid.push(line);
  }
  for(let j=-75;j<=75;j+=15){
    const line = [];
    for(let i=-180;i<=180;i+=2)line.push(vector(j*rad,i*rad));
    grid.push(line);
  }
  const place = (el,x,y)=>{
    el.style.left = (50+50*x)+'%';
    el.style.top = (50+50*y)+'%';
  };
  // Labels fan out from the geographic points, which can be less than one pixel apart.
  const koreanLabels = {
    'Yonsei University':['연세대','Yonsei',-1,0],
    'Ewha Womans University':['이화여대','Ewha',-1,1],
    'Sogang University':['서강대','Sogang',-1,2],
    'Seoul National University':['서울대','SNU',-1,3],
    'Korea University':['고려대','Korea U.',1,0],
    'Hanyang University':['한양대','Hanyang',1,1],
    'Sungkyunkwan University':['성균관대','SKKU',1,2],
    KAIST:['KAIST','KAIST',1,3]
  };
  const campusLinks=new Map();
  function drawKorea(points,size){
    // Keep the label columns inside the map, clear of the zoom controls.
    // Each leader line starts at the actual projected campus coordinate.
    const spacing=Math.max(.31,Math.min(.34,84/size));
    const offset=.53;
    return points.map(({school,x,y})=>{
      const [ko,en,side,row]=koreanLabels[school[1]];
      const left=side*offset;
      const top=(row-1.5)*spacing;
      ctx.beginPath();
      ctx.moveTo(x,y);
      ctx.lineTo(left,top);
      ctx.strokeStyle='#1d307c99';
      ctx.lineWidth=4.5/size;
      ctx.stroke();
      ctx.strokeStyle='white';
      ctx.lineWidth=2.4/size;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x,y,6/size,0,Math.PI*2);
      ctx.fillStyle='#ff6526';
      ctx.fill();
      ctx.stroke();
      const a=campusLinks.get(school) || document.createElement('a');
      campusLinks.set(school,a);
      a.className='campus-pin'+(side<0?' west':'');
      a.textContent=pick(ko,en);
      a.title=name(school)+' · Luma';
      linkTo(a,school);
      place(a,left,top);
      return a;
    });
  }
  function draw(){
    const size = earth.clientWidth;
    if(!size)return;
    const d = Math.round(size*Math.min(2.5,Math.max(devicePixelRatio,1.5)));
    if(canvas.width!==d || canvas.height!==d)canvas.width=canvas.height=d;
    const r = d/2;
    const sl=Math.sin(lon),cl=Math.cos(lon),sp=Math.sin(lat),cp=Math.cos(lat);
    let x,y,z;
    function project(v){
      const depth = v[0]*sl+v[2]*cl;
      x = (v[0]*cl-v[2]*sl)*zoom;
      y = (depth*sp-v[1]*cp)*zoom;
      z = v[1]*sp+depth*cp;
      return z>0;
    }
    ctx.setTransform(r,0,0,r,r,r);
    ctx.clearRect(-1,-1,2,2);
    ctx.beginPath();
    for(const line of grid){
      let visible = false;
      for(const point of line){
        if(!project(point)){visible=false;continue}
        if(visible)ctx.lineTo(x,y);else ctx.moveTo(x,y);
        visible=true;
      }
    }
    ctx.lineWidth=.0023;
    ctx.strokeStyle='rgba(230,248,255,.25)';
    ctx.stroke();
    drawLand(sp,cp);
    plus.disabled=zoom>=maxZoom;
    minus.disabled=zoom<=1;
    detail=zoom>=6 && sites.some(([school,point])=>
      school[0]==='KR' && project(point) && x*x+y*y<=1);
    const action=local(detail?w.zoomWorld:w.zoomKorea);
    if(view.lastElementChild.textContent!==action)view.lastElementChild.textContent=action;
    const groups = [], koreanPoints=[];
    tag.hidden=true;
    for(const [school,point] of sites){
      if(!project(point)||z<.075||x*x+y*y>1)continue;
      if(detail && school[0]==='KR'){
        koreanPoints.push({school,x,y});
        continue;
      }
      if(school===snu && Math.abs(x)<.68 && y>-.55){
        place(tag,x,y);
        tag.hidden=false;
      }
      // Keep the actual longitude, even on phones, unless the two dots would
      // overlap near the horizon. Their transparent hit areas are wider.
      if(school===tokyo && groups[0]?.members[0]===snu){
        const home=groups[0], dx=x-home.x,dy=y-home.y;
        const distance=Math.hypot(dx,dy);
        if(distance>0 && distance*size/2<20){
          x=home.x+dx/distance*40/size;
          y=home.y+dy/distance*40/size;
        }
      }
      const group = groups.find(g=>{
        const distance = Math.hypot(x-g.x,y-g.y)*size/2;
        if(g.members[0]===snu)return school[0]==='KR' && distance<26;
        if(g.members[0]===tokyo && school[0]==='JP')return distance<40;
        return distance<26;
      });
      if(group)group.members.push(school);
      else groups.push({x,y,members:[school]});
    }
    if(!tag.hidden){
      const home=groups[0];
      tag.hidden=groups.slice(1).some(g=>Math.abs(g.x-home.x)*size/2<49 &&
        (home.y-g.y)*size/2>12 && (home.y-g.y)*size/2<72);
    }
    const markers = groups.map(({x,y,members})=>{
      const multiple=members.length>1;
      const el=document.createElement(multiple?'button':'a');
      el.className='pin'+(multiple?' group':'')+(members[0]===snu?' home':'');
      place(el,x,y);
      if(multiple){
        const countries = [...new Set(members.map(s=>country(s[0])))].join(', ');
        el.title = countries+' · '+members.length+pick('개 캠퍼스',' campuses');
        if(members.includes(snu)){
          el.title=local(w.zoomKorea);
          el.onclick=focusKorea;
        }else{
          el.setAttribute('aria-haspopup','dialog');
          el.onclick=()=>showSchools(members);
        }
        el.setAttribute('aria-label',el.title);
      }else{
        linkTo(el,members[0]);
        el.title=name(members[0])+' · Luma';
      }
      return el;
    });
    if(detail)markers.push(...drawKorea(koreanPoints,size));
    // Stable nodes keep keyboard focus and pointer targets during gestures.
    if(markers.length!==pins.childElementCount || markers.some((el,i)=>pins.children[i]!==el)){
      pins.replaceChildren(...markers);
    }
  }

  const pointers=new Map();
  let gesture=null, timer, animation, pendingDraw, suppressClick=false;
  const clampLat = angle=>Math.max(-1.5,Math.min(1.5,angle));
  const clampZoom = scale=>Math.max(1,Math.min(maxZoom,scale));
  const shortest = angle=>Math.atan2(Math.sin(angle),Math.cos(angle));
  function requestDraw(){
    if(!pendingDraw)pendingDraw=requestAnimationFrame(()=>{pendingDraw=null;draw()});
  }
  function stopReturn(){
    clearTimeout(timer);
    cancelAnimationFrame(animation);
    animation=null;
  }
  function scheduleReturn(){
    clearTimeout(timer);
    if(pointers.size || dialog.open || animation || (lat===homeLat && lon===homeLon))return;
    timer=setTimeout(()=>{
      if(pointers.size||dialog.open||earth.querySelector('a:focus-visible,button:focus-visible'))return;
      returnHome(zoom,1000);
    },5000);
  }
  function returnHome(scale,duration){
    stopReturn();
    const start=performance.now(),startZoom=zoom,fromLat=lat,delta=shortest(lon-homeLon);
    // Pull back for long trips instead of spinning a magnified map.
    const travel=Math.hypot(fromLat-homeLat,delta*Math.cos(homeLat));
    const wide=Math.max(1,Math.min(scale,startZoom,1/Math.max(.001,travel)));
    function glide(now){
      const t=motion.matches?1:Math.min(1,Math.max(0,(now-start)/duration));
      const u=t*t*(3-2*t);
      lat=homeLat+(fromLat-homeLat)*(1-u);
      lon=homeLon+delta*(1-u);
      zoom=wide*(startZoom/wide)**((1-u)**2)*(scale/wide)**(u*u);
      if(t===1){lat=homeLat;lon=homeLon;zoom=scale}
      draw();
      animation=t<1 ? requestAnimationFrame(glide) : null;
    }
    glide(start);
  }
  function setView(scale){
    stopReturn();
    zoom=clampZoom(scale);
    draw();
    scheduleReturn();
  }
  function focusKorea(){returnHome(koreaZoom,600)}
  plus.onclick=()=>setView(zoom*2);
  minus.onclick=()=>setView(zoom/2);
  view.onclick=()=>detail ? returnHome(1,560) : focusKorea();

  // Invert the same orthographic projection used by the land and pins.
  // Clamp near the limb, where tiny pointer movements span many degrees.
  function surface(x,y,scale){
    const box=earth.getBoundingClientRect();
    let u=((x-box.left)*2/box.width-1)/scale;
    let v=(1-(y-box.top)*2/box.height)/scale;
    const factor=Math.max(1,Math.hypot(u,v)/.97);
    u/=factor; v/=factor;
    return {u,v,z:Math.sqrt(1-u*u-v*v)};
  }
  function anchorAt(x,y){
    const {u,v,z}=surface(x,y,zoom);
    const depth=z*Math.cos(lat)-v*Math.sin(lat);
    return {sinLat:z*Math.sin(lat)+v*Math.cos(lat),lon:lon+Math.atan2(u,depth),behind:depth<0};
  }
  function placeAnchor(anchor,x,y,scale){
    zoom=clampZoom(scale);
    const {u,v,z}=surface(x,y,zoom);
    let angle=Math.asin(Math.max(-1,Math.min(1,anchor.sinLat/Math.hypot(z,v))));
    if(anchor.behind)angle=Math.sign(angle)*Math.PI-angle;
    lat=clampLat(angle-Math.atan2(v,z));
    lon=shortest(anchor.lon-Math.atan2(u,z*Math.cos(lat)-v*Math.sin(lat)));
  }
  earth.addEventListener('wheel',e=>{
    const amount=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?earth.clientWidth:1);
    if(!amount || pointers.size || (zoom===1 && amount>0 && !e.ctrlKey))return;
    e.preventDefault();
    stopReturn();
    const scale=clampZoom(zoom*Math.exp(-amount*(e.ctrlKey ? .014 : .005)));
    if(scale!==zoom){
      if(e.target.closest('.campus-pin,.snu-tag,.pin.home')){
        zoom=scale;
      }else{
        placeAnchor(anchorAt(e.clientX,e.clientY),e.clientX,e.clientY,scale);
      }
      requestDraw();
    }
    scheduleReturn();
  },{passive:false});

  function snapshot(){
    const [a,b]=pointers.values();
    if(!a)return null;
    if(!b)return {x:a.clientX,y:a.clientY,lat,lon,zoom};
    return {x:(a.clientX+b.clientX)/2,y:(a.clientY+b.clientY)/2,lat,lon,zoom,
      distance:Math.max(1,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY))};
  }
  earth.addEventListener('pointerdown',e=>{
    if(e.button!==0 || pointers.size>=2)return;
    stopReturn();
    suppressClick=pointers.size>0;
    pointers.set(e.pointerId,e);
    gesture=snapshot();
    if(pointers.size===2){
      gesture.anchor=anchorAt(gesture.x,gesture.y);
      for(const id of pointers.keys())earth.setPointerCapture(id);
      earth.classList.add('dragging');
    }
  });
  earth.addEventListener('click',e=>{
    if(suppressClick && e.detail){e.preventDefault();e.stopPropagation()}
  },true);
  earth.addEventListener('dragstart',e=>e.preventDefault());
  window.addEventListener('pointermove',e=>{
    if(!pointers.has(e.pointerId))return;
    pointers.set(e.pointerId,e);
    const current=snapshot();
    const dx=current.x-gesture.x,dy=current.y-gesture.y;
    if(!suppressClick && Math.hypot(dx,dy)<4)return;
    if(!suppressClick){
      suppressClick=true;
      earth.setPointerCapture(e.pointerId);
      earth.classList.add('dragging');
    }
    if(gesture.distance){
      placeAnchor(gesture.anchor,current.x,current.y,gesture.zoom*current.distance/gesture.distance);
    }else{
      const speed=2/(earth.clientWidth*zoom);
      lon=shortest(gesture.lon-dx*speed/Math.max(.25,Math.cos(gesture.lat)));
      lat=clampLat(gesture.lat+dy*speed);
    }
    requestDraw();
  });
  function release(e){
    if(!pointers.delete(e.pointerId))return;
    gesture=snapshot();
    if(pointers.size)return;
    if(suppressClick)draw();
    earth.classList.remove('dragging');
    scheduleReturn();
  }
  window.addEventListener('pointerup',release);
  window.addEventListener('pointercancel',release);
  earth.addEventListener('lostpointercapture',e=>{
    if(e.target===earth)release(e);
  });
  window.addEventListener('blur',()=>{
    for(const pointer of pointers.values())release(pointer);
  });
  earth.addEventListener('focusout',scheduleReturn);
  earth.addEventListener('pointermove',e=>{
    if(!gesture && e.target.closest('a,button') && e.pointerType==='mouse')scheduleReturn();
  });
  canvas.onkeydown=e=>{
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    const step=rad*15/zoom;
    if(e.key==='ArrowLeft')lon-=step;
    else if(e.key==='ArrowRight')lon+=step;
    else if(e.key==='ArrowUp')lat=clampLat(lat+step);
    else if(e.key==='ArrowDown')lat=clampLat(lat-step);
    else if(e.key==='+' || e.key==='=')zoom=clampZoom(zoom*2);
    else if(e.key==='-' || e.key==='_')zoom=clampZoom(zoom/2);
    else if(e.key==='Home'){lat=homeLat;lon=homeLon;zoom=1}
    else return;
    e.preventDefault();
    setView(zoom);
  };
  function language(){
    canvas.setAttribute('aria-label',pick('캠퍼스 지구본','Campus globe'));
    canvas.title=local(w.globeHint);
    plus.title=local(w.zoomIn);
    minus.title=local(w.zoomOut);
    plus.setAttribute('aria-label',plus.title);
    minus.setAttribute('aria-label',minus.title);
    search.placeholder=local(w.findSchool);
    search.setAttribute('aria-label',search.placeholder);
    $('.close-directory').setAttribute('aria-label',pick('닫기','Close'));
    tag.setAttribute('aria-label',name(snu)+' · Luma');
    draw();
  }
  new MutationObserver(language).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  new ResizeObserver(draw).observe(earth);
  language();
})();

/* ════════ TOPOGRÁFIA-GYAKORLÓ ════════
   MŰKÖDÉS: a #/topografia nézet (gyakorlás + tanulás).
   Adatok: LATV, REGIOK (adatok.js), TOPO_ELEMEK, TOPO_ALAPTERKEP (topografia-adatok.js).
   A domborzati vaktérkép fokhálózati kerete a TOPO_ALAPTERKEP adatai között van.
   Vetület: egyszerű négyzetes (x=(hossz-15,9)·cos47,2°·220, y=(49-szél)·220). */
(function(){
const TOPO_HTML=`<div class="wrap topo-wrap">
 <header class="mast">
  <div>
   <div class="breadcrumb"><a href="#/">Magyar Turisztikai Atlasz</a> › Topográfia</div>
   <h1>Topográfia<em>.</em></h1>
  </div>
  <div class="tabs" role="tablist" aria-label="Nézet">
   <button class="tab" role="tab" id="tp-tabPlay" aria-selected="true" type="button">Gyakorlás</button>
   <button class="tab" role="tab" id="tp-tabLearn" aria-selected="false" type="button">Tanulás</button>
  </div>
 </header>

 <!-- BEÁLLÍTÁS -->
 <section class="panel" id="tp-setup" aria-label="Beállítás">
  <div class="setup-grid">
   <div>
    <p class="lbl">Gyakorlási mód</p>
    <div class="modes" role="group" aria-label="Gyakorlási mód">
     <button class="mode" type="button" data-mode="hol" aria-pressed="true"><span class="ic"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="8"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/></svg></span><b>Hol van?</b><span>Vaktérkép: a megadott helyet kell a térképre bökni. Minél közelebb, annál több pont.</span></button>
     <button class="mode" type="button" data-mode="mi" aria-pressed="false"><span class="ic"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 21s-7-6.3-7-11a7 7 0 0 1 14 0c0 4.7-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg></span><b>Mi ez?</b><span>A térképen kiemelt helyet kell felismerni négy lehetőség közül.</span></button>
     <button class="mode" type="button" data-mode="regio" aria-pressed="false"><span class="ic"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z"/><path d="M9 3v15M15 6v15"/></svg></span><b>Melyik régió?</b><span>A kiemelt nevezetesség turisztikai régióját kell megadni.</span></button>
    </div>
   </div>
   <div class="opts-col">
    <div><p class="lbl">Témakör</p><div class="seg" id="tp-topicSeg" role="group" aria-label="Témakör">
     <button class="chipbtn" type="button" data-topic="latv" aria-pressed="true">Nevezetességek</button>
     <button class="chipbtn" type="button" data-topic="geo" aria-pressed="false">Tájak, hegységek, vizek</button>
     <button class="chipbtn" type="button" data-topic="mix" aria-pressed="false">Vegyes</button>
    </div></div>
    <div id="tp-geoCatBox" hidden><p class="lbl">Földrajzi elemek</p><div class="seg" id="tp-catSeg" role="group" aria-label="Földrajzi elemek"></div></div>
    <div id="tp-regBox"><label class="lbl" for="tp-regSel" style="display:block">Turisztikai régió</label><select id="tp-regSel"></select></div>
    <div><p class="lbl">Kérdések száma</p><div class="seg" id="tp-lenSeg" role="group" aria-label="Kérdések száma">
     <button class="chipbtn" type="button" data-len="10" aria-pressed="true">10</button>
     <button class="chipbtn" type="button" data-len="20" aria-pressed="false">20</button>
    </div></div>
    <label class="chk" for="tp-refChk"><input type="checkbox" id="tp-refChk"> Települési támpontok jelölése (a „Hol van?” módban)</label>
    <div class="actions">
     <button class="btn" id="tp-startBtn" type="button">Indítás</button>
     <button class="btn ghost" id="tp-mistBtn" type="button">Hibáim gyakorlása<span class="badge" id="tp-mistN">0</span></button>
    </div>
    <p class="best" id="tp-bestLine"></p>
   </div>
  </div>
 </section>

 <!-- JÁTÉK -->
 <section class="panel" id="tp-play" style="scroll-margin-top:90px" hidden aria-label="Gyakorlás">
  <div class="playhead"><div class="dots" id="tp-dots" aria-hidden="true"></div><span class="stat" id="tp-stat"></span></div>
  <div class="prompt" aria-live="polite">
   <span class="q" id="tp-qTxt"></span>
   <span class="name" id="tp-nameTxt"></span>
   <div class="meta" id="tp-meta"></div>
   <div class="hint" id="tp-hintBox" hidden></div>
  </div>
  <p class="note" id="tp-mapScope" hidden></p>
  <div class="mapframe" id="tp-mapframe"><div class="mapbox" id="tp-mapbox">
   <svg id="tp-map" role="img" aria-label="Magyarország térképe" xmlns="http://www.w3.org/2000/svg"></svg>
  </div>
  <div class="maptools" id="tp-maptools">
   <span class="north" title="Észak" aria-label="Észak" hidden><svg width="12" height="14" viewBox="0 0 12 14" aria-hidden="true"><path fill="currentColor" d="M6 0 12 13 6 10 0 13Z"/></svg> É</span>
   <div class="ctl"><button type="button" class="zin" aria-label="Nagyítás">+</button><button type="button" class="zout" aria-label="Kicsinyítés">&minus;</button><button type="button" class="zfit" aria-label="Teljes ország"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button></div>
   <div class="scale" id="tp-scale"></div>
  </div>
  <p id="tp-countyKey" class="county-key" hidden><span><i aria-hidden="true"></i>Megyehatár (Budapest határával)</span> <a href="https://ec.europa.eu/eurostat/en/web/gisco/geodata/statistical-units">© EuroGeographics az igazgatási határok tekintetében</a></p>
  </div>
  <p id="tp-mapResult" class="map-result" hidden></p>
  <div id="tp-choices" class="choices" hidden></div>
  <div id="tp-fb" class="fb" hidden></div>
  <div class="foot"><button class="btn ghost" id="tp-quitBtn" type="button">Kilépés</button><button class="btn" id="tp-nextBtn" type="button" hidden>Következő</button></div>
 </section>

 <!-- EREDMÉNY -->
 <section class="panel" id="tp-result" hidden aria-label="Eredmény">
  <div class="res-top">
   <svg class="donut" viewBox="0 0 42 42" aria-hidden="true"><circle cx="21" cy="21" r="15.9" fill="none" stroke="var(--hair)" stroke-width="4"/><circle id="tp-donutArc" cx="21" cy="21" r="15.9" fill="none" stroke="var(--accent)" stroke-width="4" stroke-dasharray="0 100" stroke-dashoffset="25" stroke-linecap="round"/></svg>
   <div><p class="lbl" id="tp-resMode"></p><div class="big" id="tp-resScore"></div><p class="best" id="tp-resSub" style="margin-top:6px"></p></div>
  </div>
  <div class="tw"><table><thead id="tp-resHead"></thead><tbody id="tp-resBody"></tbody></table></div>
  <div class="actions" style="margin-top:16px"><button class="btn" id="tp-againBtn" type="button">Új kör</button><button class="btn ghost" id="tp-resMistBtn" type="button">Hibák gyakorlása</button><button class="btn ghost" id="tp-backBtn" type="button">Beállítások</button></div>
 </section>

 <!-- TANULÁS -->
 <section class="panel" id="tp-learn" hidden aria-label="Tanulás">
  <div style="display:flex;flex-wrap:wrap;gap:14px 24px;align-items:flex-end;margin-bottom:14px">
   <div><p class="lbl">Mit mutasson?</p><div class="seg" id="tp-lTopicSeg" role="group" aria-label="Mit mutasson">
    <button class="chipbtn" type="button" data-topic="latv" aria-pressed="true">Nevezetességek</button>
    <button class="chipbtn" type="button" data-topic="geo" aria-pressed="false">Tájak, hegységek, vizek</button>
   </div></div>
   <div style="min-width:220px"><label class="lbl" for="tp-lRegSel" style="display:block">Régió</label><select id="tp-lRegSel"></select></div>
   <label class="chk" for="tp-hideChk"><input type="checkbox" id="tp-hideChk"> Önellenőrzés: nevek elrejtése (kattintásra jelenik meg)</label>
  </div>
  <div class="learn">
   <div style="min-width:0">
    <div class="mapbox" id="tp-lmapbox">
     <svg id="tp-lmap" role="img" aria-label="Magyarország térképe, böngészhető" xmlns="http://www.w3.org/2000/svg"></svg>
     <div class="ctl"><button type="button" class="zin" aria-label="Nagyítás">+</button><button type="button" class="zout" aria-label="Kicsinyítés">&minus;</button><button type="button" class="zfit" aria-label="Teljes ország"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button></div>
     <div class="scale" id="tp-lscale"></div>
    </div>
    <div class="legend" id="tp-legend" style="margin-top:10px"></div>
   </div>
   <div class="side">
    <div class="tp-card" id="tp-infoCard"><h3>Válasszon egy helyet</h3><p>Kattintson a térképen egy pontra vagy a listában egy névre. Nagyítással a nevezetességek nevei is megjelennek.</p></div>
    <input class="search" id="tp-search" type="search" placeholder="Keresés a listában…" aria-label="Keresés">
    <div class="list" id="tp-list"></div>
   </div>
  </div>
 </section>

 <p class="note" id="tp-credit"></p>
 <p class="note">A nevezetességek koordinátái az atlasz adatbázisából származnak; a tájak és hegységek jelölése (középpont és kiterjedés) közelítő. Pontozás a „Hol van?” módban: a helyen vagy a táj területén belül 100 pont, 100 km-re vagy távolabb 0 pont; tipp használatakor a pontszám fele jár. A hibák és a legjobb eredmények csak ebben a böngészőben tárolódnak.</p>
</div>`;
function initTopo(){
const LATV_=LATV.map(x=>({id:x.id,r:x.r,n:x.nev,t:x.tp,m:x.megye,k:x.kat||[],la:x.koord.lat,lo:x.koord.lng}));
const REGIOK_=REGIOK.map(r=>({slug:r.slug,nev:r.nev,szin:r.szin}));
const GEO=TOPO_ELEMEK, CFG=TOPO_ALAPTERKEP;
const VEC=window.TOPO_DOMBORZAT.vec;
const countyPath=typeof TOPO_MEGYEHATAROK==='string'?TOPO_MEGYEHATAROK:'';
const RELIEF_CATS=new Set(['hegyseg','taj','csucs']);
const isReliefItem=it=>it?.kind==='geo'&&RELIEF_CATS.has(it.cat);
const K=220, CC=Math.cos(47.2*Math.PI/180), NS='http://www.w3.org/2000/svg';
const px=lo=>(lo-15.9)*CC*K, py=la=>(49.0-la)*K, inv=(x,y)=>({lo:x/(CC*K)+15.9,la:49.0-y/K});
const {nyugat,kelet,eszak,del}=CFG.hatar;
const R={x:px(nyugat),y:py(eszak),w:px(kelet)-px(nyugat),h:py(del)-py(eszak)};
const W=Math.max(R.w,R.h*1.52);
const FULL={x:R.x+(R.w-W)/2,y:R.y+(R.h-W/1.52)/2,w:W,h:W/1.52};
const $=id=>document.getElementById(id);
const RMAP=Object.fromEntries(REGIOK_.map(r=>[r.slug,r]));
const CATS={hegyseg:'Hegységek, dombságok',taj:'Tájak, szigetek',csucs:'Csúcsok',viz:'Folyók, tavak',varos:'Főváros, megyeszékhelyek'};
const CAT1={hegyseg:'hegység / dombság',taj:'táj',csucs:'csúcs',viz:'vízrajz',varos:'város'};
const KATN={'vár':'vár','templom':'templom','vallási':'vallási emlék','kastély':'kastély','fürdő':'fürdő','múzeum':'múzeum','természet':'természeti érték','örökség':'örökség','egyéb':'egyéb'};
const rc=r=>RMAP[r]?RMAP[r].szin:'#666';
const store={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* ---------- elemek egységes modellje ---------- */
const ITEMS=[];
LATV_.forEach(a=>ITEMS.push({key:'L'+a.id,kind:'latv',name:a.n,reg:a.r,t:'pt',la:a.la,lo:a.lo,r:0,sub:`${a.t}, ${a.m} vármegye`,tags:a.k.map(k=>KATN[k]||k)}));
GEO.forEach(g=>{const ty=g.c==='viz'?(g.t==='line'?'folyó':'tó'):CAT1[g.c];const it={key:'G'+g.id,kind:'geo',name:g.n,cat:g.c,t:g.t,r:g.r,sub:ty,tags:[ty]};
  if(g.t==='pt'){it.la=g.la;it.lo=g.lo}
  if(g.t==='line'){it.paths=g.paths;const all=g.paths.flat();const m=all[Math.floor(all.length/2)];it.la=m[0];it.lo=m[1];
    const L=g.paths.reduce((a,b)=>b.length>a.length?b:a);const q=L[Math.floor(L.length*0.45)];it.lab=q}
  if(g.t==='poly'){it.poly=g.poly;it.la=g.poly.reduce((s,p)=>s+p[0],0)/g.poly.length;it.lo=g.poly.reduce((s,p)=>s+p[1],0)/g.poly.length}
  ITEMS.push(it)});
const BYKEY=Object.fromEntries(ITEMS.map(i=>[i.key,i]));
const CITIES=ITEMS.filter(i=>i.cat==='varos');

/* A tananyagi régiók térképkivágatai nem hivatalos határvonalak.
   Mindig a teljes régiós kérdéskészlet pontjaiból indulunk ki, nem a kisorsolt helyekből. */
function regionView(reg){
  const area=REGIOK.find(r=>r.slug===reg);
  const pts=ITEMS.filter(i=>i.kind==='latv'&&i.reg===reg).map(i=>[i.la,i.lo]);
  if(!area||!pts.length)return null;
  pts.push(area.koord);
  // A két tóvidéknél a teljes névadó tó is legyen a kivágatban.
  if(reg==='balaton'||reg==='tisza-to'){
    const lake=GEO.find(g=>g.id===reg&&g.t==='poly');
    if(reg==='tisza-to')pts.push(...TOPO_TISZA_VIZ.flat());
    else if(lake)pts.push(...lake.poly);
  }
  const xs=pts.map(([,lo])=>px(lo)),ys=pts.map(([la])=>py(la));
  const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
  const ratio=FULL.w/FULL.h;
  const w=Math.min(FULL.w,Math.max(reg==='tisza-to'?80:140,x1-x0+44,(y1-y0+36)*ratio)),h=w/ratio;
  const x=Math.max(FULL.x,Math.min(FULL.x+FULL.w-w,(x0+x1-w)/2));
  const y=Math.max(FULL.y,Math.min(FULL.y+FULL.h-h,(y0+y1-h)/2));
  return {x,y,w,h};
}

/* ---------- geometria ---------- */
function hav(a,b,c,d){const R=6371,t=Math.PI/180,x=(c-a)*t,y=(d-b)*t,h=Math.sin(x/2)**2+Math.cos(a*t)*Math.cos(c*t)*Math.sin(y/2)**2;return 2*R*Math.asin(Math.min(1,Math.sqrt(h)))}
function kmXY(la,lo){return [lo*111.32*Math.cos(47.2*Math.PI/180),la*110.57]}
function segDist(p,a,b){const [px_,py_]=kmXY(p[0],p[1]),[ax,ay]=kmXY(a[0],a[1]),[bx,by]=kmXY(b[0],b[1]);const dx=bx-ax,dy=by-ay,L=dx*dx+dy*dy;let t=L?((px_-ax)*dx+(py_-ay)*dy)/L:0;t=Math.max(0,Math.min(1,t));const qx=ax+t*dx,qy=ay+t*dy;return {d:Math.hypot(px_-qx,py_-qy),q:[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])]}}
function inPoly(p,poly){let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const [yi,xi]=poly[i],[yj,xj]=poly[j];if(((yi>p[0])!==(yj>p[0]))&&(p[1]<(xj-xi)*(p[0]-yi)/(yj-yi)+xi))c=!c}return c}
/* távolság km-ben a tárgy legközelebbi pontjáig (területen belül 0), és a legközelebbi pont */
function distTo(it,la,lo){
  if(it.t==='pt'){const d=hav(la,lo,it.la,it.lo);return {d:Math.max(0,d-it.r),q:[it.la,it.lo]}}
  if(it.t==='poly'){if(inPoly([la,lo],it.poly))return {d:0,q:[la,lo]};let best={d:1e9};for(let i=0;i<it.poly.length;i++){const s=segDist([la,lo],it.poly[i],it.poly[(i+1)%it.poly.length]);if(s.d<best.d)best=s}return best}
  if(it.t==='line'){let best={d:1e9};for(const p of it.paths)for(let i=0;i<p.length-1;i++){const s=segDist([la,lo],p[i],p[i+1]);if(s.d<best.d)best=s}return {d:Math.max(0,best.d-it.r),q:best.q}}
}
const DIRS=['észak','északkelet','kelet','délkelet','dél','délnyugat','nyugat','északnyugat'], DIRRE=['északra','északkeletre','keletre','délkeletre','délre','délnyugatra','nyugatra','északnyugatra'];
function dirIdx(la1,lo1,la2,lo2){const [x1,y1]=kmXY(la1,lo1),[x2,y2]=kmXY(la2,lo2);const a=Math.atan2(x2-x1,y2-y1)*180/Math.PI;return ((Math.round(a/45)%8)+8)%8}
function hintFor(it){
  const C0=[47.16,19.5];const dC=hav(C0[0],C0[1],it.la,it.lo);
  const part=dC<45?'az ország középső részén':`az ország ${DIRS[dirIdx(C0[0],C0[1],it.la,it.lo)]}i részén`;
  let best=null;for(const c of CITIES){if(c.key===it.key)continue;const d=hav(c.la,c.lo,it.la,it.lo);if(!best||d<best.d)best={c,d}}
  const dd=Math.round(best.d/5)*5;
  const rel=best.d<6?`közvetlenül ${best.c.name} mellett`:`a legközelebbi megyeszékhely ${best.c.name}, ettől kb. ${dd} km-re ${DIRRE[dirIdx(best.c.la,best.c.lo,it.la,it.lo)]}`;
  return `Fekvése: ${part}, ${rel}.`+(it.kind==='latv'?` Település: ${it.sub}.`:'');
}

/* ---------- térkép-komponens ---------- */
function el(tag,attrs,parent){const e=document.createElementNS(NS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);if(parent)parent.appendChild(e);return e}
const f1=v=>v.toFixed(1);
const pathLL=(pts,close)=>'M'+pts.map(p=>f1(px(p[1]))+' '+f1(py(p[0]))).join('L')+(close?'Z':'');
function makeMap(svg,box,scaleEl,tools=box){
  const M={svg,box,view:{...FULL},raf:0,onClick:null,onZoom:null};
  M.gBase=el('g',{},svg);M.gGeo=el('g',{},svg);M.gLab=el('g',{},svg);M.gPts=el('g',{},svg);M.gAns=el('g',{},svg);
  const graphic=el('g',{},M.gBase);
  const borders=el('g',{},M.gBase);
  M.gRefs=el('g',{class:'atlas-refs','aria-hidden':'true','pointer-events':'none'},svg);
  svg.insertBefore(M.gRefs,M.gPts);
  M.setRegion=reg=>{
    if((M.region||'')===reg)return;
    M.region=reg;
    M.setBase(false);
  };
  M.setBase=(relief=false)=>{
    if(M.relief===relief&&(M.region||'')===M.drawnRegion)return;
    M.drawnRegion=M.region||'';
    M.relief=relief;
    svg.dataset.alapterkep=relief?'domborzat':'vektor';
    graphic.replaceChildren();
    borders.style.display=M.region?'none':'';
    svg.classList.toggle('atlas-map',!!M.region);
    if(relief){
      el('image',{href:CFG.kep,x:R.x,y:R.y,width:R.w,height:R.h,preserveAspectRatio:'none',class:'relief'},graphic);
      return;
    }
    el('rect',{x:R.x,y:R.y,width:R.w,height:R.h,fill:'var(--sea)'},graphic);
    el('path',{d:VEC.countries.HU,fill:'var(--surface)'},graphic);
    for(const [code,d] of Object.entries(VEC.countries))if(code!=='HU')el('path',{d,class:'nb'},graphic);
    for(const r of VEC.rivers){
      // A részletes tópart mellett az elnagyolt Tisza-vonal kettős medret mutatna.
      if(M.region==='tisza-to'&&r.n==='Tisa')continue;
      el('path',{d:r.d,class:'riv','stroke-width':r.minor ? .85 : r.w>2 ? 2 : 1},graphic);
    }
    for(const l of VEC.lakes)if(l.n!=='Lake Tisza')el('path',{d:l.d,class:'lake'},graphic);
    el('path',{d:TOPO_TISZA_VIZ.map(r=>pathLL(r,true)).join(''),class:'lake','fill-rule':'evenodd'},graphic);
    if(M.region&&countyPath){
      // Csak Magyarország belső határai; a különböző felbontású országhatár mentén ne lógjon át.
      const clipId=svg.id+'-county-clip';
      const clip=el('clipPath',{id:clipId},el('defs',{},graphic));
      el('path',{d:VEC.countries.HU},clip);
      el('path',{d:countyPath,class:'county-border','clip-path':`url(#${clipId})`,'aria-hidden':'true'},graphic);
    }
    el('path',{d:VEC.countries.HU,class:'hu'},graphic);
  };
  M.setBase();
  [['AUSZTRIA',47.98,16.12,'start'],['SZLOVÁKIA',48.52,19.2],['UKRAJNA',48.49,22.88,'end'],
   ['ROMÁNIA',47.0,22.88,'end'],['SZERBIA',45.82,19.75],['HORVÁTORSZÁG',45.73,17.55],
   ['SZLOVÉNIA',46.52,16.12,'start']].forEach(([t,la,lo,anchor='middle'])=>{
    const e=el('text',{x:px(lo),y:py(la),class:'ctry','data-fs':10,style:`text-anchor:${anchor}`},borders);
    e.textContent=t;
  });
  M.apply=()=>{const v=M.view;svg.setAttribute('viewBox',`${v.x} ${v.y} ${v.w} ${v.h}`);const s=v.w/FULL.w;svg.style.setProperty('--s',s);
    if(scaleEl&&box.clientWidth){const la=inv(0,v.y+v.h/2).la;
      const unitsPerKm=K*CC/hav(la,19,la,20);
      const pxPerKm=(svg.getScreenCTM()?.a||box.clientWidth/v.w)*unitsPerKm;
      const maxPx=M.region&&box.clientWidth<270?48:78;
      const km=[100,50,25,20,10,5,2,1].find(k=>k*pxPerKm<=maxPx)||1;
      scaleEl.innerHTML=`<span style="display:inline-block;width:${Math.round(km*pxPerKm)}px;border-bottom:2px solid currentColor;border-left:1px solid;border-right:1px solid;height:6px;margin-right:6px;vertical-align:middle"></span>${km} km`}
    const u=v.w/Math.max(1,box.clientWidth), z=Math.min(1.35,Math.pow(FULL.w/v.w,0.12)), uz=u*z;
    svg.querySelectorAll('[data-r]').forEach(c=>c.setAttribute('r',+c.dataset.r*uz));
    svg.querySelectorAll('[data-sz]').forEach(e=>{e.setAttribute('transform',`translate(${e.dataset.x} ${e.dataset.y}) scale(${+e.dataset.sz*uz})`)});
    svg.querySelectorAll('text[data-fs]').forEach(t=>{t.style.fontSize=(+t.dataset.fs*uz)+'px';if(t.dataset.dx){t.setAttribute('x',+t.dataset.bx+(+t.dataset.dx)*uz);t.setAttribute('y',+t.dataset.by+(+t.dataset.dy)*uz)}});
    M.gLab.querySelectorAll('[data-minw]').forEach(t=>t.style.display=(v.w<=+t.dataset.minw)?'':'none');
    if(M.region)layoutReferences(M,u);
    if(M.onZoom)M.onZoom(v)};
  M.set=(v,anim)=>{const ratio=FULL.w/FULL.h;v={...v};v.w=Math.max(70,Math.min(FULL.w*1.08,v.w));v.h=v.w/ratio;
    v.x=Math.max(FULL.x-90,Math.min(FULL.x+FULL.w-v.w+90,v.x));v.y=Math.max(FULL.y-60,Math.min(FULL.y+FULL.h-v.h+60,v.y));
    cancelAnimationFrame(M.raf);const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(!anim||reduce){M.view=v;M.apply();return}
    const a={...M.view},t0=performance.now(),D=380;const step=t=>{const k=Math.min(1,(t-t0)/D),e=1-Math.pow(1-k,3);M.view={x:a.x+(v.x-a.x)*e,y:a.y+(v.y-a.y)*e,w:a.w+(v.w-a.w)*e,h:a.h+(v.h-a.h)*e};M.apply();if(k<1)M.raf=requestAnimationFrame(step)};M.raf=requestAnimationFrame(step)};
  M.fit=(lls,pad,minW)=>{if(!lls.length)return M.set(FULL,true);const xs=lls.map(p=>px(p[1])),ys=lls.map(p=>py(p[0]));let x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
    let w=Math.max(x1-x0+2*pad,minW||200),h=Math.max(y1-y0+2*pad,(minW||200)/1.52);if(w/h<1.52)w=h*1.52;M.set({x:(x0+x1)/2-w/2,y:(y0+y1)/2-w/1.52/2,w},true)};
  M.zoomAt=(f,cx,cy)=>{const v=M.view;const nw=Math.max(70,Math.min(FULL.w*1.08,v.w*f));const k=nw/v.w;M.set({x:cx-(cx-v.x)*k,y:cy-(cy-v.y)*k,w:nw},false)};
  // Az SVG tényleges vetítése számol a képarányból eredő üres sávokkal is.
  const toSvg=(cx,cy)=>{
    const p=svg.createSVGPoint();p.x=cx;p.y=cy;
    return p.matrixTransform(svg.getScreenCTM().inverse());
  };
  M.toSvg=toSvg;
  // mutató: húzás, csippentés, kattintás
  const ptrs=new Map();let start=null,moved=false,pinch=null;
  svg.addEventListener('pointerdown',e=>{svg.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(ptrs.size===1){start={x:e.clientX,y:e.clientY,v:{...M.view},target:e.target};moved=false}
    if(ptrs.size===2){const [a,b]=[...ptrs.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y),v:{...M.view},c:toSvg((a.x+b.x)/2,(a.y+b.y)/2)};moved=true}});
  svg.addEventListener('pointermove',e=>{if(!ptrs.has(e.pointerId))return;ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pinch&&ptrs.size===2){const [a,b]=[...ptrs.values()];const d=Math.hypot(a.x-b.x,a.y-b.y);const f=pinch.d/d;const nw=Math.max(70,Math.min(FULL.w*1.08,pinch.v.w*f));const k=nw/pinch.v.w;M.set({x:pinch.c.x-(pinch.c.x-pinch.v.x)*k,y:pinch.c.y-(pinch.c.y-pinch.v.y)*k,w:nw});return}
    if(start&&ptrs.size===1){const dx=e.clientX-start.x,dy=e.clientY-start.y;if(!moved&&Math.hypot(dx,dy)>6){moved=true;box.classList.add('drag')}
      if(moved){const ctm=svg.getScreenCTM();M.set({x:start.v.x-dx/ctm.a,y:start.v.y-dy/ctm.d,w:start.v.w})}}});
  const end=e=>{if(!ptrs.has(e.pointerId))return;ptrs.delete(e.pointerId);if(ptrs.size<2)pinch=null;
    if(ptrs.size===0){box.classList.remove('drag');if(start&&!moved&&e.type==='pointerup'&&M.onClick){const p=toSvg(e.clientX,e.clientY);M.onClick(p,start.target)}start=null}};
  svg.addEventListener('pointerup',end);svg.addEventListener('pointercancel',end);
  svg.addEventListener('wheel',e=>{e.preventDefault();const p=toSvg(e.clientX,e.clientY);M.zoomAt(e.deltaY>0?1.18:1/1.18,p.x,p.y)},{passive:false});
  const ctl=tools.querySelector('.ctl');
  ctl.querySelector('.zin').onclick=()=>{const v=M.view;M.zoomAt(1/1.5,v.x+v.w/2,v.y+v.h/2)};
  ctl.querySelector('.zout').onclick=()=>{const v=M.view;M.zoomAt(1.5,v.x+v.w/2,v.y+v.h/2)};
  ctl.querySelector('.zfit').onclick=()=>M.set(M.home||FULL,true);
  new ResizeObserver(()=>M.apply()).observe(box);
  M.set(FULL);return M;
}
const clear=g=>{while(g.firstChild)g.removeChild(g.firstChild)};

/* elem kirajzolása (célként vagy tanulónézetben) */
function drawTarget(g,it,cls){
  if(it.t==='line'){for(const p of it.paths)el('path',{d:pathLL(p),class:'tgt-line'},g)}
  else if(it.t==='poly'){el('path',{d:pathLL(it.poly,true),class:'tgt-poly'},g)}
  else if(it.r>=4){el('circle',{cx:px(it.lo),cy:py(it.la),r:it.r*K/110.57,class:'tgt-area'},g)}
  else{el('circle',{cx:px(it.lo),cy:py(it.la),'data-r':6,r:6,class:'tgt-pt'},g)}
}
function pulse(g,it){const x=px(it.lo),y=py(it.la);el('circle',{cx:x,cy:y,'data-r':7,r:7,class:'ring'},g);el('circle',{cx:x,cy:y,'data-r':6,r:6,class:'tgt-pt'},g)}
function label(g,x,y,txt,cls,fs,dx,dy){const t=el('text',{x,y,class:cls,'data-fs':fs,'data-bx':x,'data-by':y,'data-dx':dx||0,'data-dy':dy||0},g);t.textContent=txt;return t}
function itemLabelPos(it){if(it.t==='line'&&it.lab)return [px(it.lab[1]),py(it.lab[0])];return [px(it.lo),py(it.la)]}

// Földrajzi támpontok, nem válaszjelölők. Tavaknál a név a vízfelületre,
// folyóknál a kurzushoz közeli, az alaprajzon ellenőrzött helyre kerül.
const ATLAS_WATER={
  budapest:[['Duna',47.79,18.99]],
  'eszak-magyarorszag':[['Tisza',48.09,21.5]],
  'eszak-alfold':[['Tisza',48.18,22.26]],
  'tisza-to':[['Tisza-tó',47.53,20.56]],
  'del-alfold':[['Tisza',46.45,20.19],['Duna',46.41,18.84]],
  'kozep-dunantul':[['Duna',47.73,18.27]],
  balaton:[['Balaton',46.82,17.65]],
  'nyugat-dunantul':[['Fertő',47.82,16.75],['Rába',47.42,17.13]],
  'del-dunantul':[['Dráva',45.84,17.74],['Duna',46.12,18.77]]
};
function regionalReferences(M,reg,it,showCities){
  clear(M.gRefs);
  M.refTarget=reg?{x:px(it.lo),y:py(it.la)}:null;
  if(!reg)return;
  for(const [name,la,lo] of ATLAS_WATER[reg]){
    const t=el('text',{x:px(lo),y:py(la),class:'atlas-water-label'},M.gRefs);
    t.textContent=name;
  }
  const refCities=reg==='tisza-to'?[
    // Településközéppontok, nem az atlasz nevezetességeinek koordinátái.
    {name:'Poroszló',la:47.6435536,lo:20.6560717},
    {name:'Kisköre',la:47.4994568,lo:20.4925043}
  ]:CITIES;
  if(showCities)for(const c of refCities){
    const x=px(c.lo),y=py(c.la);
    const g=el('g',{'data-x':x,'data-y':y},M.gRefs);
    el('circle',{cx:x,cy:y,class:'atlas-town-dot'},g);
    const t=el('text',{class:'atlas-town-label'},g);t.textContent=c.name;
  }
}
function layoutReferences(M,u){
  const v=M.view,used=[];
  const inFrame=b=>b.x>=v.x+6*u&&b.y>=v.y+6*u&&b.x+b.width<=v.x+v.w-6*u&&b.y+b.height<=v.y+v.h-6*u;
  const overlaps=(a,b)=>a.x<b.x+b.width+4*u&&b.x<a.x+a.width+4*u&&a.y<b.y+b.height+3*u&&b.y<a.y+a.height+3*u;
  const avoid=(x,y)=>used.push({x:x-10*u,y:y-10*u,width:20*u,height:20*u});
  if(M.refTarget&&(M.gPts.childElementCount||M.gAns.childElementCount))avoid(M.refTarget.x,M.refTarget.y);
  for(const c of M.gAns.querySelectorAll('.guess'))avoid(+c.getAttribute('cx'),+c.getAttribute('cy'));
  for(const ref of M.gRefs.children){
    const water=ref.tagName==='text';
    const t=water?ref:ref.lastElementChild;
    ref.style.display='';
    t.style.fontSize=11*u+'px';
    t.style.strokeWidth=3*u+'px';
    if(!water){
      const x=+ref.dataset.x,y=+ref.dataset.y;
      if(!inFrame({x,y,width:0,height:0})||used.some(b=>overlaps(b,{x,y,width:0,height:0}))){
        ref.style.display='none';continue;
      }
      ref.firstElementChild.setAttribute('r',2.2*u);
      const right=x<=v.x+v.w/2;
      t.setAttribute('x',x+(right?5:-5)*u);
      t.setAttribute('y',y-4*u);
      t.setAttribute('text-anchor',right?'start':'end');
    }
    const b=t.getBBox();
    if(inFrame(b)&&!used.some(a=>overlaps(a,b)))used.push(b);
    else ref.style.display='none';
  }
}

/* ---------- állapot ---------- */
let mode='hol', topic='latv', len=10, cats=new Set(Object.keys(CATS)), st=null;
const MKEY='mta-topo-hibak';
const mist=()=>store.get(MKEY,[]).filter(k=>BYKEY[k]);
function mistAdd(k){const m=new Set(mist());m.add(k);store.set(MKEY,[...m])}
function mistDel(k){store.set(MKEY,mist().filter(x=>x!==k))}
function updMist(){const n=mist().length;$('tp-mistN').textContent=n;$('tp-mistBtn').disabled=!n}

/* beállítás UI */
const regOpts='<option value="">Az egész ország</option>'+REGIOK_.map(r=>`<option value="${r.slug}">${r.nev}</option>`).join('');
$('tp-regSel').innerHTML=regOpts;$('tp-lRegSel').innerHTML=regOpts;
$('tp-catSeg').innerHTML=Object.entries(CATS).map(([k,v])=>`<button class="chipbtn" type="button" data-cat="${k}" aria-pressed="true">${v}</button>`).join('');
function press(seg,attr,val){seg.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset[attr]===String(val)))}
document.querySelectorAll('.mode').forEach(b=>b.onclick=()=>{if(b.disabled)return;mode=b.dataset.mode;document.querySelectorAll('.mode').forEach(x=>x.setAttribute('aria-pressed',x===b));syncSetup()});
$('tp-topicSeg').onclick=e=>{const b=e.target.closest('button');if(!b)return;topic=b.dataset.topic;press($('tp-topicSeg'),'topic',topic);syncSetup()};
$('tp-lenSeg').onclick=e=>{const b=e.target.closest('button');if(!b)return;len=+b.dataset.len;press($('tp-lenSeg'),'len',len)};
$('tp-catSeg').onclick=e=>{const b=e.target.closest('button');if(!b)return;const c=b.dataset.cat;if(cats.has(c)){if(cats.size>1)cats.delete(c)}else cats.add(c);b.setAttribute('aria-pressed',cats.has(c));syncSetup()};
$('tp-regSel').onchange=syncSetup;
function pool(){const reg=$('tp-regSel').value;
  const L=ITEMS.filter(i=>i.kind==='latv'&&(!reg||i.reg===reg));const G=ITEMS.filter(i=>i.kind==='geo'&&cats.has(i.cat));
  if(mode==='regio')return L;return topic==='latv'?L:topic==='geo'?G:L.concat(G)}
function bestKey(){return `mta-topo-legjobb-${mode}-${topic}-${$('tp-regSel').value||'all'}`}
function syncSetup(){
  const geoOnly=topic==='geo';const rb=document.querySelector('.mode[data-mode="regio"]');rb.disabled=geoOnly;
  if(geoOnly&&mode==='regio'){mode='hol';document.querySelectorAll('.mode').forEach(x=>x.setAttribute('aria-pressed',x.dataset.mode==='hol'))}
  $('tp-geoCatBox').hidden=topic==='latv'||mode==='regio';$('tp-regBox').hidden=topic==='geo'&&mode!=='regio';
  const n=pool().length;$('tp-startBtn').disabled=n<4;$('tp-startBtn').textContent=n<4?'Túl kevés elem':`Indítás (${Math.min(len,n)} kérdés)`;
  const b=store.get(bestKey(),null);$('tp-bestLine').textContent=b?`Legjobb eredmény ebben a beállításban: ${b.v}${mode==='hol'?' pont':' helyes'} (${b.d})`:`Elérhető elemek: ${n}`;
  updMist()}

/* ---------- játék ---------- */
const PM=makeMap($('tp-map'),$('tp-mapbox'),$('tp-scale'),$('tp-maptools'));
function show(id){['setup','play','result','learn'].forEach(s=>$('tp-'+s).hidden=s!==id)}
function start(fromMist){
  let items;
  if(fromMist){items=mist().map(k=>BYKEY[k]);if(mode==='regio')items=items.filter(i=>i.kind==='latv');if(items.length<1)return;items=shuffle(items).slice(0,20)}
  else items=shuffle(pool()).slice(0,len);
  const reg=(!fromMist&&topic==='latv'&&mode!=='regio')?$('tp-regSel').value:'';
  const regView=reg?regionView(reg):null;
  st={items,i:0,res:[],mist:!!fromMist,ans:false,hint:false,poolAll:fromMist?ITEMS:pool(),regView,reg};
  const scope=$('tp-mapScope'),map=$('tp-map');
  scope.hidden=!regView;
  scope.textContent=regView?RMAP[reg].nev:'';
  $('tp-mapframe').classList.toggle('atlas',!!regView);
  $('tp-maptools').querySelector('.north').hidden=!regView;
  PM.setRegion(reg);
  $('tp-countyKey').hidden=!regView||!countyPath;
  map.setAttribute('aria-label',regView?`${RMAP[reg].nev} térképkivágata${countyPath?', megyehatárokkal':''}`:'Magyarország térképe');
  const fit=$('tp-maptools').querySelector('.zfit');
  fit.setAttribute('aria-label',regView?'Vissza a régió térképéhez':'Teljes ország');
  fit.title=fit.getAttribute('aria-label');
  show('play');$('tp-mapbox').classList.toggle('aim',mode==='hol');
  $('tp-dots').innerHTML=items.map(()=>'<i></i>').join('');
  clear(PM.gLab);
  if(!reg&&$('tp-refChk').checked&&mode==='hol'){for(const c of CITIES){const x=px(c.lo),y=py(c.la);el('circle',{cx:x,cy:y,'data-r':3,r:3,class:'city'},PM.gLab);label(PM.gLab,x,y,c.name,'glab varos',10,5,-4)}}
  round();$('tp-play').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'})}
function round(){
  const it=st.items[st.i];st.ans=false;st.hint=false;
  $('tp-mapResult').hidden=true;$('tp-mapResult').textContent='';
  PM.setBase(isReliefItem(it));
  clear(PM.gPts);clear(PM.gAns);regionalReferences(PM,st.reg,it,mode==='hol'&&$('tp-refChk').checked);$('tp-fb').hidden=true;$('tp-nextBtn').hidden=true;$('tp-hintBox').hidden=true;
  [...$('tp-dots').children].forEach((d,k)=>{d.className=k<st.res.length?st.res[k].cls:k===st.i?'now':''});
  const tot=st.res.reduce((s,r)=>s+(r.pts??(r.ok?1:0)),0);
  $('tp-stat').innerHTML=`${st.i+1} / ${st.items.length} · <b>${tot}</b> ${mode==='hol'?'pont':'helyes'}`;
  $('tp-meta').innerHTML='';$('tp-choices').hidden=true;
  if(mode==='hol'){
    $('tp-qTxt').textContent=it.kind==='geo'?`Jelölje meg a térképen (${it.sub}):`:'Jelölje meg a térképen:';$('tp-nameTxt').textContent=it.name;
    $('tp-meta').innerHTML=it.tags.map(t=>`<span class="tp-tag">${esc(t)}</span>`).join('')+`<button class="linkbtn" id="tp-hintBtn" type="button">Tipp kérése (fél pont)</button>`;
    $('tp-hintBtn').onclick=()=>{st.hint=true;$('tp-hintBox').textContent=hintFor(it);$('tp-hintBox').hidden=false;$('tp-hintBtn').remove()};
    PM.home=st.regView||FULL;PM.set(PM.home,true);
  }else{
    $('tp-qTxt').textContent=mode==='mi'?'Mit jelöl a kiemelés?':'Melyik turisztikai régióban van a kiemelt nevezetesség?';$('tp-nameTxt').textContent=mode==='mi'?'':'?';
    if(mode==='regio'){$('tp-nameTxt').textContent=it.name}
    drawTarget(PM.gPts,it);if(it.t==='pt'&&it.r<4)pulse(PM.gPts,it);
    focusOn(PM,it);
    let opts;
    if(mode==='mi'){const cand=ITEMS.filter(x=>x.key!==it.key&&x.kind===it.kind&&(it.kind==='geo'?x.cat===it.cat:true));
      const chosen=[it];const far=x=>chosen.every(c=>hav(c.la,c.lo,x.la,x.lo)>25);
      for(const x of shuffle(cand.filter(x=>it.kind==='latv'&&x.reg===it.reg)))if(chosen.length<3&&far(x))chosen.push(x);
      for(const x of shuffle(cand))if(chosen.length<4&&!chosen.includes(x)&&far(x))chosen.push(x);
      opts=shuffle(chosen).map(x=>({v:x.key,t:x.name}))}
    else opts=REGIOK_.map(r=>({v:r.slug,t:r.nev,sw:r.szin}));
    $('tp-choices').className='choices'+(mode==='regio'?' reg':'');
    $('tp-choices').innerHTML=opts.map((o,k)=>`<button class="choice" type="button" data-v="${o.v}">${o.sw?`<span class="sw" style="background:${o.sw}"></span>`:`<kbd>${k+1}</kbd>`}<span>${esc(o.t)}</span></button>`).join('');
    $('tp-choices').hidden=false;$('tp-choices').querySelectorAll('.choice').forEach(b=>b.onclick=()=>answerChoice(b.dataset.v));
  }
  PM.apply();updStat()}
function updStat(){}
function focusOn(M,it){const pts=it.t==='line'?it.paths.flat():it.t==='poly'?it.poly:[[it.la,it.lo]];
  const rr=it.t==='pt'?it.r*K/110.57:0;M.home=st.regView||FULL;
  if(mode==='regio'||st.regView)M.set(M.home,true);else M.fit(pts,rr+60,it.t==='pt'&&it.r<4?560:420)}
PM.onClick=(p)=>{if(mode!=='hol'||!st||st.ans)return;const ll=inv(p.x,p.y);answerHol(ll.la,ll.lo)};
function answerHol(la,lo){
  const it=st.items[st.i];st.ans=true;const {d,q}=distTo(it,la,lo);
  let pts=Math.round(100*Math.pow(Math.max(0,1-d/100),1.3));if(d<=(it.kind==='latv'?3:1))pts=100;if(st.hint)pts=Math.round(pts/2);
  const cls=pts>=80?'ok':pts>=50?'mid':'bad';st.res.push({it,pts,d,cls});
  if(pts>=80)mistDel(it.key);else if(pts<60)mistAdd(it.key);
  clear(PM.gAns);drawTarget(PM.gAns,it);const gx=px(lo),gy=py(la);
  if(d>0.5){const tx=px(q[1]),ty=py(q[0]);el('line',{x1:gx,y1:gy,x2:tx,y2:ty,class:'gline'},PM.gAns)}
  el('circle',{cx:gx,cy:gy,'data-r':6,r:6,class:'guess'},PM.gAns);
  showMapAnswer(it);
  const pts2=[[la,lo]].concat(it.t==='line'?it.paths.flat():it.t==='poly'?it.poly:[[it.la,it.lo]]);
  const v=st.regView;
  if(v&&gx>=v.x&&gx<=v.x+v.w&&gy>=v.y&&gy<=v.y+v.h)PM.set(v,true);
  else PM.fit(pts2,70,480);
  const txt=d<=0.5?'Telitalálat!':`${d<10?d.toFixed(1):Math.round(d)} km-re a ${it.t==='pt'&&it.r<4?'helytől':'célterülettől'}.`;
  feedback(cls,`<strong>${txt}</strong> ${pts} pont${st.hint?' (tippel)':''}`,it)}
function answerChoice(v){
  if(st.ans)return;const it=st.items[st.i];st.ans=true;const good=mode==='mi'?it.key:it.reg;const ok=v===good;
  st.res.push({it,ok,v,cls:ok?'ok':'bad'});ok?mistDel(it.key):mistAdd(it.key);
  $('tp-choices').querySelectorAll('.choice').forEach(b=>{b.disabled=true;if(b.dataset.v===good)b.classList.add('ok');else if(b.dataset.v===v)b.classList.add('bad')});
  clear(PM.gAns);showMapAnswer(it);
  feedback(ok?'ok':'bad',`<strong>${ok?'Helyes!':'Nem ez.'}</strong> ${mode==='mi'?esc(it.name):esc(RMAP[it.reg].nev)}`,it)}
function showMapAnswer(it){
  if(st.regView){
    // A keskeny térkép szélén sem vágjuk le a nevet. Csak válaszadás után látszik.
    $('tp-mapResult').textContent=it.name;
    $('tp-mapResult').hidden=false;
  }else{
    const [lx,ly]=itemLabelPos(it);
    label(PM.gAns,lx,ly,it.name,'tlabel',13,9,-9);
  }
}
function feedback(cls,html,it){
  PM.apply();
  const extra=it.kind==='latv'?`<br><span style="color:var(--ink-2);font-size:.9rem">${esc(it.sub)} · ${esc(RMAP[it.reg].nev)}</span>`:`<br><span style="color:var(--ink-2);font-size:.9rem">${esc(it.sub)}</span>`;
  $('tp-fb').className='fb '+cls;$('tp-fb').innerHTML=`<p>${html}${extra}</p>`;$('tp-fb').hidden=false;
  const last=st.i===st.items.length-1;$('tp-nextBtn').textContent=last?'Eredmény':'Következő';$('tp-nextBtn').hidden=false;$('tp-nextBtn').focus({preventScroll:true});
  [...$('tp-dots').children][st.i].className=st.res[st.i].cls;
  const tot=st.res.reduce((s,r)=>s+(r.pts??(r.ok?1:0)),0);$('tp-stat').innerHTML=`${st.i+1} / ${st.items.length} · <b>${tot}</b> ${mode==='hol'?'pont':'helyes'}`;updMist()}
$('tp-nextBtn').onclick=()=>{if(st.i<st.items.length-1){st.i++;round()}else result()};
$('tp-quitBtn').onclick=()=>{st=null;show('setup');syncSetup()};
if(!window.__tpKey){window.__tpKey=1;document.addEventListener('keydown',e=>window.__tpKeyH&&window.__tpKeyH(e))}
window.__tpKeyH=(e=>{if(!$('tp-play')||$('tp-play').hidden||!st)return;if(e.target.tagName==='INPUT')return;
  if(!st.ans&&mode!=='hol'){const n=parseInt(e.key,10);const bs=$('tp-choices').querySelectorAll('.choice');if(n>=1&&n<=bs.length){bs[n-1].click();e.preventDefault()}}
  if(st.ans&&e.key==='Enter'&&document.activeElement!==$('tp-nextBtn')){$('tp-nextBtn').click();e.preventDefault()}});

function result(){
  show('result');const n=st.res.length;let pct,main,sub;
  if(mode==='hol'){const tot=st.res.reduce((s,r)=>s+r.pts,0);pct=tot/(n*100);main=`${tot} / ${n*100} pont`;const avg=st.res.reduce((s,r)=>s+r.d,0)/n;sub=`Átlagos eltérés: ${avg<10?avg.toFixed(1):Math.round(avg)} km.`}
  else{const ok=st.res.filter(r=>r.ok).length;pct=ok/n;main=`${ok} / ${n} helyes`;sub=''}
  $('tp-resMode').textContent={hol:'Hol van?',mi:'Mi ez?',regio:'Melyik régió?'}[mode]+(st.mist?' · hibák gyakorlása':'');
  $('tp-resScore').textContent=main;$('tp-donutArc').setAttribute('stroke-dasharray',`${(pct*100).toFixed(1)} ${(100-pct*100).toFixed(1)}`);
  if(!st.mist){const k=bestKey(),b=store.get(k,null),v=mode==='hol'?st.res.reduce((s,r)=>s+r.pts,0):st.res.filter(r=>r.ok).length;
    if(n===len&&(!b||v>b.v)){store.set(k,{v,d:new Date().toLocaleDateString('hu-HU')});sub+=(sub?' ':'')+'Új legjobb eredmény ebben a beállításban!'}}
  const mn=mist().length;sub+=(sub?' ':'')+(mn?`A hibalistán most ${mn} elem szerepel.`:'A hibalista üres.');$('tp-resSub').textContent=sub;$('tp-resMistBtn').disabled=!mn;
  if(mode==='hol'){$('tp-resHead').innerHTML='<tr><th>Hely</th><th>Típus</th><th>Eltérés</th><th>Pont</th></tr>';
    $('tp-resBody').innerHTML=st.res.map(r=>`<tr><td>${esc(r.it.name)}</td><td>${esc(r.it.kind==='latv'?RMAP[r.it.reg].nev:r.it.sub)}</td><td class="num">${r.d<=0.5?'0':r.d<10?r.d.toFixed(1):Math.round(r.d)} km</td><td class="num ${r.cls}c">${r.pts}</td></tr>`).join('')}
  else{$('tp-resHead').innerHTML='<tr><th>Hely</th><th>Helyes válasz</th><th>Eredmény</th></tr>';
    $('tp-resBody').innerHTML=st.res.map(r=>{const good=mode==='mi'?r.it.name:RMAP[r.it.reg].nev;const g=mode==='mi'?(BYKEY[r.v]||{}).name:(RMAP[r.v]||{}).nev;return `<tr><td>${esc(mode==='mi'?'(kiemelt hely)':r.it.name)}</td><td>${esc(good)}</td><td class="${r.ok?'okc':'badc'}">${r.ok?'Helyes':'Tévedés: '+esc(g||'')}</td></tr>`}).join('')}
  updMist()}
$('tp-startBtn').onclick=()=>start(false);$('tp-mistBtn').onclick=()=>start(true);$('tp-againBtn').onclick=()=>start(st&&st.mist);$('tp-resMistBtn').onclick=()=>start(true);
$('tp-backBtn').onclick=()=>{show('setup');syncSetup()};

/* ---------- tanulás ---------- */
let LM=null,lTopic='latv',selKey=null;
function lItems(){const reg=$('tp-lRegSel').value;return lTopic==='latv'?ITEMS.filter(i=>i.kind==='latv'&&(!reg||i.reg===reg)):ITEMS.filter(i=>i.kind==='geo')}
function renderLearn(){
  if(!LM){LM=makeMap($('tp-lmap'),$('tp-lmapbox'),$('tp-lscale'));LM.onClick=(p,t)=>{const k=t&&t.closest&&t.closest('[data-key]');if(k)selectItem(k.dataset.key,false)}}
  const items=lItems(),hide=$('tp-hideChk').checked;clear(LM.gGeo);clear(LM.gLab);clear(LM.gPts);clear(LM.gAns);
  LM.setBase(lTopic==='geo'&&items.includes(BYKEY[selKey])&&isReliefItem(BYKEY[selKey]));
  $('tp-lRegSel').disabled=lTopic!=='latv';
  if(lTopic==='latv'){
    for(const it of items){const x=px(it.lo),y=py(it.la);const c=el('circle',{cx:x,cy:y,'data-r':5,r:5,class:'pt'+(it.key===selKey?' sel':''),fill:rc(it.reg),'data-key':it.key},LM.gPts);
      const t=el('title',{},c);t.textContent=hide?'?':it.name;
      if(!hide){const l=label(LM.gLab,x,y,it.name,'llab',10.5,7,3.5);l.dataset.minw=lItems().length>40?380:1200}}
    $('tp-legend').innerHTML=REGIOK_.map(r=>`<span><i style="background:${r.szin}"></i>${r.nev}</span>`).join('');
  }else{
    for(const it of items.filter(i=>i.t==='line'))for(const p of it.paths){const pp=el('path',{d:pathLL(p),fill:'none',stroke:'transparent','stroke-width':12,'data-key':it.key,style:'cursor:pointer'},LM.gGeo)}
    for(const it of items.filter(i=>i.t==='poly'))el('path',{d:pathLL(it.poly,true),fill:'transparent','data-key':it.key,style:'cursor:pointer'},LM.gGeo);
    for(const it of items.filter(i=>i.t==='pt')){const x=px(it.lo),y=py(it.la);
      if(it.cat==='csucs'){const g=el('path',{d:'M0 -6 L5.5 4 L-5.5 4 Z',class:'peak','data-key':it.key,'data-sz':1,'data-x':x,'data-y':y,transform:`translate(${x} ${y})`},LM.gPts)}
      else if(it.cat==='varos'||it.cat==='viz'){el('circle',{cx:x,cy:y,'data-r':it.cat==='viz'?4:4,r:4,class:'city','data-key':it.key},LM.gPts)}
      else el('circle',{cx:x,cy:y,r:it.r*K/110.57,class:'areahit','data-key':it.key},LM.gGeo)}
    if(!hide)for(const it of items){const [x,y]=itemLabelPos(it);
      const cls='glab '+it.cat;const big=it.cat==='hegyseg'||it.cat==='taj';
      const t=label(LM.gLab,x,y,big?it.name.toUpperCase():it.name,cls,big?(it.r>=15?11.5:10.5):10.5,(it.cat==='csucs'||it.cat==='varos')?7:0,(it.cat==='csucs'||it.cat==='varos')?3.5:(it.t==='line'?-5:4));
      if(it.cat==='csucs'||it.cat==='varos'||(it.r<15&&big)||it.t==='pt'&&it.cat==='viz')t.dataset.minw=620}
    $('tp-legend').innerHTML=`<span><i style="background:var(--geo-h)"></i>hegység, dombság</span><span><i style="background:var(--geo-t)"></i>táj, sziget</span><span><i style="background:var(--geo-c)"></i>csúcs (▲)</span><span><i style="background:var(--geo-v)"></i>folyó, tó</span><span><i style="background:var(--geo-c2)"></i>főváros, megyeszékhely</span>`;
  }
  if(selKey&&BYKEY[selKey]&&items.includes(BYKEY[selKey]))drawTarget(LM.gAns,BYKEY[selKey]);
  renderList();LM.apply()}
function renderList(){const q=$('tp-search').value.trim().toLowerCase(),items=lItems().filter(i=>!q||i.name.toLowerCase().includes(q)||(i.sub||'').toLowerCase().includes(q));
  const groups=lTopic==='latv'?REGIOK_.map(r=>[r.nev,items.filter(i=>i.reg===r.slug),r.szin]):Object.entries(CATS).map(([k,v])=>[v,items.filter(i=>i.cat===k),null]);
  $('tp-list').innerHTML=groups.filter(g=>g[1].length).map(([h,arr,col])=>`<h4>${esc(h)} · ${arr.length}</h4>`+arr.sort((a,b)=>a.name.localeCompare(b.name,'hu')).map(i=>`<button class="li${i.key===selKey?' sel':''}" type="button" data-key="${i.key}"><span class="sw" style="background:${col||`var(--geo-${({hegyseg:'h',taj:'t',csucs:'c',viz:'v',varos:'c2'})[i.cat]})`}"></span>${$('tp-hideChk').checked&&i.key!==selKey?'<span style="color:var(--muted)">• • •</span>':esc(i.name)}${i.kind==='latv'?`<span class="sub">${esc(i.sub.split(',')[0])}</span>`:''}</button>`).join('')).join('')||'<p class="note" style="padding:10px">Nincs találat.</p>';
  $('tp-list').querySelectorAll('.li').forEach(b=>b.onclick=()=>selectItem(b.dataset.key,true))}
function selectItem(k,zoom){selKey=k;const it=BYKEY[k];
  LM.setBase(isReliefItem(it));
  $('tp-infoCard').innerHTML=`<p class="lbl" style="margin:0 0 4px">${esc(it.kind==='latv'?RMAP[it.reg].nev:CATS[it.cat])}</p><h3>${esc(it.name)}</h3><p>${esc(it.kind==='latv'?it.sub:CAT1[it.cat])}</p>${it.kind==='latv'?`<p>${it.tags.map(t=>`<span class="tp-tag">${esc(t)}</span>`).join(' ')}</p>`:''}<p style="font-size:.84rem">${esc(hintFor(it).replace(/ Település:.*$/,''))}</p>`;
  clear(LM.gAns);drawTarget(LM.gAns,it);const [lx,ly]=itemLabelPos(it);label(LM.gAns,lx,ly,it.name,'tlabel',13,9,-9);
  LM.gPts.querySelectorAll('.pt').forEach(c=>c.classList.toggle('sel',c.dataset.key===k));
  $('tp-list').querySelectorAll('.li').forEach(b=>b.classList.toggle('sel',b.dataset.key===k));
  if($('tp-hideChk').checked)renderList();
  if(zoom){const pts=it.t==='line'?it.paths.flat():it.t==='poly'?it.poly:[[it.la,it.lo]];LM.fit(pts,60,it.t==='pt'&&it.r<4?300:260)}LM.apply()}
$('tp-lTopicSeg').onclick=e=>{const b=e.target.closest('button');if(!b)return;lTopic=b.dataset.topic;press($('tp-lTopicSeg'),'topic',lTopic);selKey=null;$('tp-infoCard').innerHTML='<h3>Válasszon egy helyet</h3><p>Kattintson a térképen vagy a listában egy névre.</p>';renderLearn()};
$('tp-lRegSel').onchange=()=>{renderLearn();const it=lItems();if($('tp-lRegSel').value)LM.fit(it.map(i=>[i.la,i.lo]),40,300);else LM.set(FULL,true)};
$('tp-hideChk').onchange=renderLearn;$('tp-search').oninput=renderList;

/* lapfülek */
function setTab(t){$('tp-tabPlay').setAttribute('aria-selected',t==='play');$('tp-tabLearn').setAttribute('aria-selected',t==='learn');
  if(t==='learn'){show('learn');renderLearn()}else{show(st&&!$('tp-play').hidden?'play':'setup');syncSetup()}}
$('tp-tabPlay').onclick=()=>{st=null;setTab('play')};$('tp-tabLearn').onclick=()=>setTab('learn');
syncSetup();
const credit=$('tp-credit');
credit.append('Térképforrások: ');
for(const [i,[url,text]] of [['https://www.naturalearthdata.com/about/terms-of-use/','Vektoros vaktérkép: Natural Earth (közkincs)'],['https://www.openstreetmap.org/copyright','Tisza-tó és helyi támpontok: © OpenStreetMap közreműködők (ODbL)'],[CFG.forrasUrl,'Domborzat: '+CFG.forras],[CFG.licencUrl,CFG.licenc]].entries()){
  if(i)credit.append(' · ');
  const a=document.createElement('a');a.href=url;a.textContent=text;credit.append(a);
}

}
let vectorLoad=null,renderRequest=0;
function loadVector(){
  if(window.TOPO_DOMBORZAT?.vec)return Promise.resolve();
  if(!vectorLoad){
    vectorLoad=new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      script.src='topografia-domborzat.js?v=vektor-alap-1';
      script.onload=()=>window.TOPO_DOMBORZAT?.vec?resolve():reject(new Error('Hiányzó vektortérkép'));
      script.onerror=()=>{script.remove();reject(new Error('Nem tölthető be a vektortérkép'))};
      document.head.appendChild(script);
    }).catch(err=>{vectorLoad=null;throw err});
  }
  return vectorLoad;
}
function renderTopografia(){
  const app=document.getElementById('app'),request=++renderRequest,route=location.hash;
  const isCurrent=()=>request===renderRequest&&location.hash===route;
  const render=()=>{app.innerHTML='<div class="topo">'+TOPO_HTML+'</div>';initTopo()};
  if(window.TOPO_DOMBORZAT?.vec){render();return}
  app.innerHTML='<div class="topo"><div class="wrap topo-wrap"><p class="note" role="status">A vaktérkép betöltése…</p></div></div>';
  loadVector().then(()=>{if(isCurrent())render()},()=>{
    if(!isCurrent())return;
    app.innerHTML='<div class="topo"><div class="wrap topo-wrap"><p class="note" role="status">A vaktérkép nem töltődött be.</p><button class="btn" type="button" id="tp-mapRetry">Újrapróbálom</button></div></div>';
    app.querySelector('#tp-mapRetry').onclick=renderTopografia;
  });
}
window.renderTopografia=renderTopografia;
})();

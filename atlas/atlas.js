'use strict';
(async function(){
const $=id=>document.getElementById(id), NS='http://www.w3.org/2000/svg', svg=$('map'), frame=$('mapFrame');
let data;try{const r=await fetch('atlas/network.json');if(!r.ok)throw Error(r.status);data=await r.json()}catch(e){$('loadState').textContent='Data unavailable';$('analysisNote').textContent='The atlas dataset could not load. Try reloading.';return}
const edition=new URLSearchParams(location.search).get('edition');
const cutoff=Date.parse('2027-01-01T00:00:00+08:00');
const january=edition==='jan'||(edition!=='dec'&&Date.now()>=cutoff);
if(!january&&edition!=='dec'&&cutoff-Date.now()<2147483000)setTimeout(()=>location.reload(),cutoff-Date.now()+500);
updateServices(data,january);projects(data);fixNorth(data);
const {stations:S,lines:L,patterns:P,outline:O}=data,byId=Object.fromEntries(L.map(l=>[l.id,l])),members={};for(const l of L)for(const id of l.stops)(members[id]??=[]).push(l);
const groups=new Set(['today']),excluded=new Set(),isolated={value:null};let origin=null,mode='network',limit=120,region='my',view,filtered=[],reached=new Map(),direct=new Set(),shown=30;
const bounds={my:[98.8,0.7,120.4,7.6],west:[99.4,0.9,104.8,7.0],kl:[101.25,2.65,101.95,3.37],east:[109.4,0.75,119.8,7.45]},regionNames={my:'Malaysia',west:'Peninsular Malaysia',kl:'Klang Valley',east:'Sabah & Sarawak'};
const project=([lat,lon])=>[(lon-98)*100,(8-lat)*100],point=id=>project(S[id].p);
const add=(parent,tag,attrs={},txt)=>{const e=document.createElementNS(NS,tag);for(const [a,v] of Object.entries(attrs))e.setAttribute(a,v);if(txt!==undefined)e.textContent=txt;parent.append(e);return e};
const path=pts=>pts.map((p,i)=>(i?'L':'M')+project(p).map(x=>x.toFixed(2)).join(' ')).join(' ');
for(const ring of O){const pts=[];for(let i=0;i<ring.length;i+=2)pts.push([ring[i+1],ring[i]]);add($('land'),'path',{d:path(pts)+' Z',fill:'#f7f3e8',stroke:'#aabbad','stroke-width':1.1,'vector-effect':'non-scaling-stroke'})}
for(let lon=99;lon<=121;lon++)add($('graticule'),'path',{d:path([[0,lon],[8,lon]]),stroke:'#a7c0cc','stroke-opacity':.38,'stroke-width':.65,'vector-effect':'non-scaling-stroke'});
for(let lat=0;lat<8;lat++)add($('graticule'),'path',{d:path([[lat,98],[lat,121]]),stroke:'#a7c0cc','stroke-opacity':.38,'stroke-width':.65,'vector-effect':'non-scaling-stroke'});
const labelPoints=[['SOUTH CHINA SEA',4.65,107.2],['STRAIT OF MALACCA',3.3,99.9],['PENINSULAR MALAYSIA',6.95,103.2],['BORNEO',1.1,115.5]];
const routeEls={};for(const l of L){const g=add($('routeLayer'),'g',{'data-line':l.id});routeEls[l.id]=g;for(const p of l.geometry)add(g,'path',{d:path(p),fill:'none',stroke:l.c,'stroke-width':2.3,'stroke-linecap':'round','stroke-linejoin':'round','stroke-dasharray':l.status?'6 4':l.group==='plan'?'1 5':l.group==='imagine'?'7 5':l.group==='feeder'?'4 4':'none','vector-effect':'non-scaling-stroke'})}
const dotes={};for(const [id,s] of Object.entries(S)){const [x,y]=point(id);const e=add($('stationLayer'),'circle',{cx:x,cy:y,r:1.6,fill:'#fffef8',stroke:'#203d4a','stroke-width':1.15,'vector-effect':'non-scaling-stroke',class:'station-dot','data-id':id});dotes[id]=e;e.addEventListener('pointerenter',ev=>{if(!drag){const r=frame.getBoundingClientRect();$('hover').textContent=s.n;$('hover').style.left=Math.min(ev.clientX-r.left+12,r.width-165)+'px';$('hover').style.top=Math.max(5,ev.clientY-r.top-30)+'px';$('hover').hidden=false}});e.addEventListener('pointerleave',()=>{$('hover').hidden=true});e.addEventListener('click',ev=>{if(moved)return;ev.stopPropagation();selectStation(id,false)})}
let current=byId['RapidKL-KGL'],mapMode=false,flipped=false,variant=0;
const area=document.querySelector('.map-area'),choice=$('railChoice'),list=$('railList');
const names={today:'Published / existing',plan:'RFN4 historical corridors',imagine:'Mind the Train concepts',feeder:'Bus rapid transit'};
const short=l=>l.n.replace(/ Line$/,'').replace('KTM Batu Caves - Pulau Sebang/Tampin','KTM Seremban').replace('KTM Tanjung Malim - Pelabuhan Klang','KTM Port Klang').replace(/^Electric Train Service.*/,'ETS').replace(/^Intercity /,'');
for(const group of Object.keys(names)){
 const g=document.createElement('optgroup');g.label=names[group];
 for(const l of L.filter(l=>l.group===group))g.append(new Option(l.n,l.id));
 choice.append(g)
}
function sequences(){
 const seen=new Set(),seq=[];
 for(const p of P.filter(p=>p.l===current.id).sort((a,b)=>b.s.length-a.s.length)){
  if(!p.train&&seen.has(p.s.join()))continue;
  seen.add(p.s.join());seen.add([...p.s].reverse().join());seq.push(p.train?Object.assign([...p.s],{train:p.train}):p.s)
 }
 return seq.length?seq:[current.stops]
}
function drawStrip(){
 if($('trainPic').dataset.id!==current.id){$('trainPic').dataset.id=current.id;photo($('trainPic'),current.id)}
 const seq=sequences(),ids=[...seq[variant]],sel=$('pattern');
 sel.hidden=seq.length<2;sel.replaceChildren();
 seq.forEach((s,i)=>sel.append(new Option((s.train||i+1)+'. '+S[s[0]].n+' → '+S[s.at(-1)].n+' · '+s.length+' stops',i)));
 sel.value=variant;if(flipped)ids.reverse();
 const trip=seq[variant].train&&!flipped?P.find(p=>p.train===seq[variant].train):P.find(p=>p.l===current.id&&p.s.join()===ids.join());
 $('railName').textContent=current.n;
 $('routeType').textContent=names[current.group]+' / '+current.agency;
 $('ends').textContent=S[ids[0]].n+' → '+S[ids.at(-1)].n+' · '+ids.length+(current.group==='plan'?' places · historical sketch':' stops')+(trip?' · '+fmt(trip.t.at(-1))+(current.group==='imagine'?' simulated':' estimated'):' · sequence only');
 $('strip').style.setProperty('--rail',current.c);
 if(current.source?.startsWith('KTMB ·'))$('ends').textContent+=' · '+current.source;
 if(current.status)$('ends').textContent+=' · '+current.status+' · no passenger routing';
 if(current.link?.startsWith('https://')){
  const a=document.createElement('a');a.href=current.link;a.textContent=' · Source ↗';a.target='_blank';a.rel='noopener';$('ends').append(a)
 }
 const old=list.scrollTop;list.replaceChildren();
 ids.forEach((id,i)=>{
  const row=document.createElement('div'),btn=document.createElement('button'),time=document.createElement('small'),dot=document.createElement('i'),links=document.createElement('div');
  const others=members[id].filter(l=>l!==current&&l.group!=='plan'&&current.group!=='plan'&&groups.has(l.group));
  row.className='stopRow'+(others.length?' hub':'')+(id===origin?' chosen':'');
  btn.className='railName';btn.setAttribute('aria-pressed',String(id===origin));
  time.textContent=trip?.times?trip.times.split(' ')[i].replace(/(..)(..)/,'$1:$2'):trip?Math.round(trip.t[i])+' min':String(i+1).padStart(2,'0');
  btn.append(time,dot,document.createTextNode(S[id].n.trim()));btn.onclick=()=>selectStation(id,false);
  links.className='transfer';
  for(const l of others){
   const b=document.createElement('button');b.style.setProperty('--other',l.c);b.textContent=short(l);b.title='Change at '+S[id].n+' to '+l.n;b.onclick=()=>{origin=id;input.value=S[id].n;choose(l,id)};links.append(b)
  }
  row.append(btn,links);list.append(row)
 });list.scrollTop=old
}
function reveal(){const row=list.querySelector('.chosen');if(row)list.scrollTop+=row.getBoundingClientRect().top-list.getBoundingClientRect().top-list.clientHeight*.4;else list.scrollTop=0}
function focusRail(){
 const pts=current.stops.map(point),xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),x=Math.min(...xs),y=Math.min(...ys),w=Math.max(2,Math.max(...xs)-x),h=Math.max(2,Math.max(...ys)-y);
 view={x:x-w*.15,y:y-h*.15,w:w*1.3,h:h*1.3};
 $('regionTitle').textContent=short(current);document.querySelectorAll('[data-region]').forEach(e=>e.setAttribute('aria-pressed','false'));setView()
}
function choose(l,id=null){
 current=l;choice.value=l.id;groups.add(l.group);document.querySelector('[data-group="'+l.group+'"]').checked=true;
 flipped=false;variant=Math.max(0,sequences().findIndex(s=>s.includes(id)));
 if(!l.stops.includes(origin)){origin=null;input.value='';mode='network';document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)))}
 update();reveal();if(mapMode)focusRail()
}
function switchView(isMap){
 mapMode=isMap;area.hidden=!isMap;$('strip').hidden=isMap;
 $('lineBtn').setAttribute('aria-pressed',String(!isMap));$('mapBtn').setAttribute('aria-pressed',String(isMap));
 document.querySelector('.chooser h1').textContent=isMap?'Network map':'Explore by line';
 $('layerBox').open=isMap;
 if(isMap)focusRail();else {drawStrip();reveal()}
}
$('lineBtn').onclick=()=>switchView(false);$('mapBtn').onclick=()=>switchView(true);
choice.onchange=()=>choose(byId[choice.value],origin);
$('reverse').onclick=()=>{flipped=!flipped;drawStrip();reveal()};
$('pattern').onchange=e=>{variant=+e.target.value;drawStrip();reveal()};

const visibleLines=(gs=groups,comparison=false)=>L.filter(l=>gs.has(l.group)&&(comparison||(!excluded.has(l.id)&&(!isolated.value||isolated.value===l.id))));
function compute(id,ls,md=mode){const available=new Set(ls.map(l=>l.id)),out=new Map();if(!id)return out;out.set(id,0);const ps=P.filter(p=>available.has(p.l));if(md==='direct'){for(const p of ps){let idx=p.s.indexOf(id);if(idx<0)continue;for(let j=idx+1;j<p.s.length;j++){let t=p.t[j]-p.t[idx];if(t<(out.get(p.s[j])??Infinity))out.set(p.s[j],t)}}return out}
 if(md!=='time')return out;const at={};for(const p of ps)p.s.forEach((s,i)=>(at[s]??=[]).push([p,i]));
 // A ride is a contiguous part of one service pattern; each new ride after the first has an interchange penalty.
 const todo=new Set([id]);while(todo.size){let s=null,v=Infinity;for(const k of todo)if(out.get(k)<v){v=out.get(k);s=k}todo.delete(s);if(v>480)continue;for(const [p,i] of at[s]||[]){for(let j=i+1;j<p.s.length;j++){const t=v+(s===id?0:8)+p.t[j]-p.t[i];if(t<(out.get(p.s[j])??Infinity)){out.set(p.s[j],t);todo.add(p.s[j])}}}}return out}
const cap=(v,a,b)=>Math.max(a,Math.min(b,v)),fmt=m=>m<60?Math.round(m)+' min':Math.floor(m/60)+'h '+Math.round(m%60)+'m';
function fit(key){region=key;const b=bounds[key],a=project([b[3],b[0]]),z=project([b[1],b[2]]);const w=z[0]-a[0],h=z[1]-a[1];view={x:a[0],y:a[1],w,h};$('regionTitle').textContent=regionNames[key];document.querySelectorAll('[data-region]').forEach(e=>e.setAttribute('aria-pressed',String(e.dataset.region===key)));setView()}
function setView(){if(!mapMode)return;const ratio=frame.clientWidth/Math.max(frame.clientHeight,1);let w=view.w,h=view.h;if(w/h<ratio)w=h*ratio;else h=w/ratio;const x=view.x+(view.w-w)/2,y=view.y+(view.h-h)/2;view.box=[x,y,w,h];svg.setAttribute('viewBox',view.box.join(' '));paintStations()}
function zoom(f,x=.5,y=.5){const [a,b,w,h]=view.box;const nw=cap(w*f,5,2700),nh=nw*h/w;view={x:a+(w-nw)*x,y:b+(h-nh)*y,w:nw,h:nh};setView()}
let drag=null,moved=false;svg.addEventListener('pointerdown',e=>{if(e.button!==0)return;moved=false;drag={x:e.clientX,y:e.clientY,b:[...view.box],pid:e.pointerId};$('hover').hidden=true});svg.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.pid)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.hypot(dx,dy)>5)moved=true;if(moved){svg.setPointerCapture(e.pointerId);const [x,y,w,h]=drag.b;view={x:x-dx*w/frame.clientWidth,y:y-dy*h/frame.clientHeight,w,h};setView()}});for(const type of ['pointerup','pointercancel'])svg.addEventListener(type,()=>{drag=null;setTimeout(()=>moved=false,0)});svg.addEventListener('wheel',e=>{e.preventDefault();const r=svg.getBoundingClientRect();zoom(Math.exp(cap(e.deltaY,-300,300)*.0018),(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height)},{passive:false});$('zin').onclick=()=>zoom(.65);$('zout').onclick=()=>zoom(1.55);$('reset').onclick=()=>fit(region);new ResizeObserver(()=>view&&setView()).observe(frame);document.querySelectorAll('[data-region]').forEach(e=>e.onclick=()=>fit(e.dataset.region));
const major=new Set(['kl sentral','ipoh','butterworth','padang besar','johor bahru','jb sentral','tumpat','gemas','kuching','tanjung aru','tenom','sandakan','kuantan','kota bharu','port klang','pelabuhan klang','putrajaya sentral','klia t1']);
function active(id){return mode==='network'||!origin||reached.has(id)&&(mode==='direct'||reached.get(id)<=limit)}
function paintStations(){if(!view||!mapMode)return;const [a,b,w,h]=view.box||[view.x,view.y,view.w,view.h],scale=w/Math.max(frame.clientWidth,1);$('labels').replaceChildren();$('waterLabels').replaceChildren();const used=[];for(const [n,lat,lon] of labelPoints){const [x,y]=project([lat,lon]);if(w>450)add($('waterLabels'),'text',{x,y,'font-size':10*scale,'text-anchor':'middle',fill:'#849da8','letter-spacing':2*scale},n)}
for(const id of [...new Set([origin,...current.stops,...filtered])].filter(Boolean)){const e=dotes[id],on=current.stops.includes(id),ok=filtered.includes(id),sel=id===origin,hit=active(id);e.style.display=ok?'':'none';if(!ok)continue;const [x,y]=point(id);e.setAttribute('r',scale*(sel?6:on?3.6:w>350?1.4:2.1));e.setAttribute('fill',sel?'#ffc928':members[id]?.some(l=>l.status)?'#f49c48':hit&&origin&&mode!=='network'?(mode==='time'?(reached.get(id)<60?'#1e5e78':reached.get(id)<120?'#408aa1':'#83acb5'):'#1d637d'):'#fffdf7');e.setAttribute('opacity',sel?1:!hit?.22:on||w>350?.98:.55);e.setAttribute('stroke-width',sel?2.5:1);if(x<a||x>a+w||y<b||y>b+h)continue;
 if(sel||on||((w<65&&hit)||(major.has(S[id].n.toLowerCase())&&w>250&&hit))){const sx=(x-a)/scale,sy=(y-b)/scale;const size=sel?14:on?12:10,len=S[id].n.length*size*.57;
 for(const side of [1,-1]){
 const left=side>0?sx+8:sx-8-len,right=left+len;
 if(left<3||right>frame.clientWidth-4||sy<16||sy>frame.clientHeight-26||used.some(([l,r,t])=>l<right+5&&r>left-5&&Math.abs(t-sy)<16))continue;
 used.push([left,right,sy]);add($('labels'),'text',{x:x+scale*8*side,y:y+scale*4,'text-anchor':side>0?'start':'end','font-size':scale*size,class:'map-label'},S[id].n);break}}}
}
function update(){
 sync();
 if(!groups.has(current.group)&&groups.size){current=visibleLines()[0];choice.value=current.id;variant=0;flipped=false}
 for(const e of Object.values(dotes))e.style.display='none';
 $('routeLayer').append(routeEls[current.id]);const ls=visibleLines(),ids=new Set(ls.map(l=>l.id));filtered=[...new Set(ls.flatMap(l=>l.stops))];if(origin&&!filtered.includes(origin)){origin=null;$('stationSearch').value=''}reached=compute(origin,ls);for(const l of L){const g=routeEls[l.id];g.style.display=ids.has(l.id)?'':'none';g.style.opacity=l===current?1:origin&&mode!=='network'&&!l.stops.some(active)?.13:.55;
 for(const path of g.children){path.setAttribute('stroke-width',l===current?3.8:1.45);path.setAttribute('stroke',l.status||l===current?l.c:l.group==='today'?'#56798e':l.c)}}const count=mode==='network'||!origin?filtered.length:filtered.filter(i=>i!==origin&&active(i)).length;$('stationCount').textContent=count.toLocaleString();$('stationLabel').textContent=origin&&mode!=='network'?(mode==='direct'?'Direct destinations':'Within time limit'):'Mapped stations';$('lineCount').textContent=ls.length;$('analysisNote').textContent=mode==='network'?'Select a mapped station to examine its links.':!origin?'Choose an origin station to calculate reachability.':mode==='direct'?'Only destinations on a single mapped service pattern. Historical and untimed routes are excluded.':'Estimated running time + 8 min per interchange. No waiting or live timetable; historical and untimed routes excluded.';
 $('mapLegend').textContent=mode==='time'?'Dark → light: shorter → longer estimated journey':mode==='direct'?'Blue dots: directly reachable · pale: other stops':'Solid: published / existing · dashed: concepts · dotted: RFN4';
 $('timeControl').hidden=mode!=='time';if(origin){const routes=(members[origin]||[]).filter(l=>ids.has(l.id));$('originInfo').replaceChildren();const k=document.createElement('span');k.className='kicker';k.textContent='ORIGIN STATION';const h=document.createElement('h3');h.textContent=S[origin].n;const p=document.createElement('p');p.textContent=routes.map(l=>l.n).join(' · ');$('originInfo').append(k,h,p)}else{$('originInfo').innerHTML='<span class="kicker">SELECT A STATION</span><h3>Choose your starting point</h3><p>Search or select a stop.</p>'}
 if(origin&&mode!=='network'){const countFor=gs=>[...compute(origin,visibleLines(new Set(gs),true),mode)].filter(([i,t])=>i!==origin&&(mode==='direct'||t<=limit)).length;$('baseCount').textContent=countFor(['today']);$('dreamCount').textContent=countFor(['today','imagine']);$('compareNote').textContent='Existing → existing + imagined '+(mode==='direct'?'direct destinations':'destinations in '+fmt(limit));}else{$('baseCount').textContent='—';$('dreamCount').textContent='—';$('compareNote').textContent='Select an origin and Direct or Travel time.'}drawStrip();paintStations();shown=30;renderRows();renderRoutes()
}
function selectStation(id,center){
 const project=members[id].find(l=>l.status);
 if(project){origin=null;input.value='';choose(project);$('analysisNote').textContent=project.agency+' · approximate locations. No passenger services modelled.';return}
 if(!current.stops.includes(id)){current=members[id].find(l=>groups.has(l.group));choice.value=current.id;flipped=false;variant=0}
 const seq=sequences();if(!seq[variant].includes(id))variant=Math.max(0,seq.findIndex(s=>s.includes(id)));
 origin=id;$('stationSearch').value=S[id].n;$('searchResults').hidden=true;if(mode==='network'){mode='direct';document.querySelectorAll('[data-mode]').forEach(e=>e.setAttribute('aria-pressed',String(e.dataset.mode===mode)))}if(center&&mapMode){const [x,y]=point(id);const isKL=S[id].p[0]>2.65&&S[id].p[0]<3.38&&S[id].p[1]>101.25&&S[id].p[1]<101.95;const k=isKL?90:280;view={x:x-k/2,y:y-k/2,w:k,h:k};setView()}update();if(center)reveal()}
document.querySelectorAll('[data-group]').forEach(e=>e.onchange=()=>{if(!e.checked&&groups.size===1){e.checked=true;return}e.checked?groups.add(e.dataset.group):groups.delete(e.dataset.group);isolated.value=null;update()});document.querySelectorAll('[data-mode]').forEach(e=>e.onclick=()=>{mode=e.dataset.mode;document.querySelectorAll('[data-mode]').forEach(x=>x.setAttribute('aria-pressed',String(x===e)));update()});$('minutes').oninput=e=>{limit=+e.target.value;$('timeValue').textContent=fmt(limit);update()};
const input=$('stationSearch'),results=$('searchResults');function search(){const q=input.value.toLowerCase().trim();results.replaceChildren();if(!q){results.hidden=true;return}const ids=filtered.filter(i=>S[i].n.toLowerCase().includes(q)).sort((a,b)=>S[a].n.localeCompare(S[b].n)).slice(0,12);for(const id of ids){const b=document.createElement('button');b.textContent=S[id].n;const s=document.createElement('small');s.textContent=members[id].filter(l=>visibleLines().includes(l)).map(l=>l.n).join(' · ');b.append(s);b.onclick=()=>selectStation(id,true);results.append(b)}if(!ids.length){const p=document.createElement('p');p.textContent='No matching visible station';p.style.padding='10px';results.append(p)}results.hidden=false}input.oninput=search;input.onkeydown=e=>{if(e.key==='Enter'&&!results.hidden){e.preventDefault();results.querySelector('button')?.click()}if(e.key==='Escape')results.hidden=true};document.addEventListener('click',e=>{if(!e.target.closest('.searchwrap'))results.hidden=true});
function directoryIds(){const q=$('filter').value.toLowerCase().trim();let ids=filtered.filter(i=>S[i].n.toLowerCase().includes(q));let ls=new Set(visibleLines().map(l=>l.id));const n=i=>members[i].filter(l=>ls.has(l.id)).length;const sort=$('sort').value;ids.sort((a,b)=>sort==='connections'?n(b)-n(a)||S[a].n.localeCompare(S[b].n):sort==='time'?(reached.get(a)??Infinity)-(reached.get(b)??Infinity)||S[a].n.localeCompare(S[b].n):S[a].n.localeCompare(S[b].n));return ids}
function renderRows(){const ids=directoryIds();$('resultsTitle').textContent=ids.length+' matching mapped stations · '+Math.min(shown,ids.length)+' shown';const body=$('rows');body.replaceChildren();const ls=new Set(visibleLines().map(l=>l.id));for(const id of ids.slice(0,shown)){const row=document.createElement('tr'),name=document.createElement('td'),routes=document.createElement('td'),status=document.createElement('td'),action=document.createElement('td');name.textContent=S[id].n;const chips=document.createElement('div');chips.className='route-chips';for(const l of members[id].filter(l=>ls.has(l.id))){const chip=document.createElement('span'),dot=document.createElement('i');chip.className='chip';dot.className='route-dot';dot.style.background=l.c;chip.append(dot,document.createTextNode(l.n));chips.append(chip)}routes.append(chips);status.textContent=id===origin?'Origin':origin&&mode!=='network'?(active(id)?(mode==='direct'?'Direct':fmt(reached.get(id))):'Not reached'):'—';const b=document.createElement('button');b.textContent='Explore';b.onclick=()=>{selectStation(id,true);$('explore').scrollIntoView({behavior:'smooth'})};action.append(b);row.append(name,routes,status,action);body.append(row)}$('more').hidden=shown>=ids.length}
$('filter').oninput=()=>{shown=30;renderRows()};$('sort').onchange=()=>{shown=30;renderRows()};$('more').onclick=()=>{shown+=50;renderRows()};$('download').onclick=()=>{const ls=new Set(visibleLines().map(l=>l.id));const q=x=>'"'+String(x).replaceAll('"','""')+'"';const csv=[['Station','Latitude','Longitude','Visible routes','Estimated minutes'].map(q).join(','),...directoryIds().map(i=>[S[i].n,...S[i].p,members[i].filter(l=>ls.has(l.id)).map(l=>l.n).join('; '),reached.get(i)??''].map(q).join(','))].join('\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));a.download='mind-the-train-atlas.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
function renderRoutes(){const parent=$('routeIndex');parent.replaceChildren();for(const l of visibleLines()){const card=document.createElement('article');card.className='route-card';const sw=document.createElement('i');sw.className='swatch';sw.style.background=l.c;const txt=document.createElement('div'),b=document.createElement('b'),sm=document.createElement('small');b.textContent=l.n;sm.textContent=l.stops.length+' stops · '+(l.status||{today:'Published / existing',feeder:'BRT',plan:'Historical proposal',imagine:'Concept'}[l.group]);txt.append(b,sm);if(l.link){const a=document.createElement('a');a.href=l.link.startsWith('../')?l.link.slice(3):l.link;a.textContent='Route details ↗';a.style.fontSize='11px';txt.append(a)}card.title=l.note||l.source;const toggle=document.createElement('button');toggle.textContent=l===current?'Selected':'View';toggle.setAttribute('aria-pressed',String(l===current));toggle.onclick=()=>{choose(l,origin);$('explore').scrollIntoView()};card.append(sw,txt,toggle);parent.append(card)}}
const sceneButtons=[...document.querySelectorAll('[data-scene]')];
function viewMode(kind){
 const diagram=kind==='schematic';
 $('kv').hidden=!diagram;$('legacy').hidden=diagram;
 for(const id of ['schematic','national','lineView'])$(id).setAttribute('aria-pressed',id===kind);
 if(!diagram){switchView(kind==='national');update()}else diagramView.show(current.group==='feeder'?'today':current.group);
 sync();
}
function sync(){
 for(const b of sceneButtons)b.setAttribute('aria-pressed',groups.has(b.dataset.scene));
 $('projects').hidden=!groups.has('today');
 const labels=[];
 if(groups.has('today'))labels.push('Published network · orange dashes show works and planned stops, excluded from routing');
 if(groups.has('plan'))labels.push('RFN4 · historical government proposals, 2020');
 if(groups.has('imagine'))labels.push('Alif’s concepts · simulated');
 if(groups.has('feeder'))labels.push('Sunway BRT');
 $('caption').textContent=$('kv').hidden?labels.join(' / '):({today:'Malaysia · All mapped lines. Select a line to see its stops, or zoom into a region.',plan:'Government masterplan · RFN4 historical proposals. Connections show corridors only.',imagine:'Alif’s plan · Proposed networks in Peninsular Malaysia and Borneo. Travel times are simulated.'}[current.group]||'Malaysia');
 for(const g of choice.children)g.hidden=!groups.has(g.firstElementChild?byId[g.firstElementChild.value].group:'');
 $('jump').replaceChildren(new Option($('kv').hidden?'Jump to a line…':'Focus a line…',''));
 for(const l of [...L].sort((a,b)=>Number(!!b.status)-Number(!!a.status)))if(groups.has(l.group)||(!$('kv').hidden&&groups.has('today')&&l.group==='feeder'))$('jump').append(new Option(l.n,l.id));
}
function preset(group,kind='schematic',id){
 groups.clear();groups.add(group);excluded.clear();isolated.value=null;
 document.querySelectorAll('[data-group]').forEach(e=>e.checked=groups.has(e.dataset.group));
 origin=null;input.value='';mode='network';
 document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===mode));
 choose(byId[id]||L.find(l=>l.group===group));viewMode(kind);
 if(id&&kind==='national')$('mapLegend').textContent=current.status?current.status+' · indicative locations':current.agency;
 if(!id&&kind==='national')fit(group==='plan'?'west':'my');
}
function openRoute(id,station){
 const l=byId[id];preset(l.group,'lineView',id);
 if(station&&!l.status&&l.group!=='plan')selectStation(station,true);
 $('topAtlas').scrollIntoView();
}
sceneButtons.forEach(b=>b.onclick=()=>preset(b.dataset.scene));
$('national').onclick=()=>{viewMode('national');fit('my')};
$('lineView').onclick=()=>viewMode('lineView');
$('schematic').onclick=()=>preset(current.group==='feeder'?'today':current.group);
$('jump').onchange=e=>{if(!e.target.value)return;const id=e.target.value;if($('kv').hidden)openRoute(id);else diagramView.focus(id)};
document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{const id=b.dataset.go;if($('kv').hidden||!groups.has('today'))preset('today','schematic',id);current=byId[id];choice.value=id;variant=0;flipped=false;diagramView.focus(id);$('topAtlas').scrollIntoView()});
$('showPlan').onclick=()=>{preset('plan');$('topAtlas').scrollIntoView()};
$('asOf').textContent='As of '+(january?'01/01/2027':'31/12/2026');
$('status').textContent=january?'Pasir Gudang branch temporarily suspended from 01/01/2027':'Pasir Gudang branch scheduled to pause on 01/01/2027';
for(const [el,id] of [['southPic','south'],['eastPic','KTMB-SH'],['ertPic','KTMB-ERT']])photo($(el),id);
const diagramView=setupDiagram(data,openRoute,id=>{
 const l=byId[id];if(!l||!groups.has(l.group))return;
 current=l;choice.value=id;variant=0;flipped=false;
});
$('loadState').textContent='Snapshot';choose(current);
const params=new URLSearchParams(location.search),scene=params.get('network');
preset(['plan','imagine'].includes(scene)?scene:'today');
if(params.get('line')==='west'&&groups.has('today'))$('spine').onclick();
})();

// The atlas page: search, the panel, and the address bar. The map itself is map.js.
(()=>{const $=s=>document.querySelector(s),{hhmm,long}=RailMap,panel=$('#p'),body=$('#body'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches,narrow=()=>innerWidth<=760;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),slug=n=>n.toLowerCase().replace(/['’]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
let M,A=null,B=null,mode='home',lim=180,intro=false;
const LAY=[['run','Running today','Trains you can ride'],['soon','On the way','Being built, or planned next'],['idea','Our ideas','Imagined by Mind the Train'],['plan','The 2020 national plan','Sketched, never fixed']];
const swatch={run:'<path d="M3 11h38" stroke="#aa2761" stroke-width="7"/>',soon:'<path d="M3 11h38" stroke="#18579b" stroke-width="7" stroke-dasharray="9 6"/>',idea:'<path d="M3 11h38" stroke="#c96340" stroke-width="8"/><path d="M3 11h38" stroke="#fff" stroke-width="2.6"/>',plan:'<path d="M5 11h36" stroke="#7842ab" stroke-width="5" stroke-dasharray=".1 8.5" stroke-linecap="round"/>'};
const svg=k=>`<svg width="44" height="22" viewBox="0 0 44 22" fill="none" aria-hidden="true">${k==='run'||k==='idea'||k==='soon'||k==='plan'?'<rect width="44" height="22" rx="5" fill="#f8f6ef"/>':''}${swatch[k]}</svg>`;
const train='<svg width="34" height="17" viewBox="0 0 34 17" aria-hidden="true"><rect x="1.5" y="1.5" width="31" height="14" rx="6" fill="#17191d" stroke="#ffc928" stroke-width="3"/><rect x="23" y="5" width="4" height="7" fill="#ffc928"/></svg>';
const map=RailMap($('#map'),{on:['run'],touch:skip,pad:()=>narrow()?[64,0,Math.min(panel.offsetHeight,innerHeight*.6),0]:[50,map?.diagram?90:0,0,396],pick,onclock:(t)=>{if(intro){$('#ck b').textContent=(t/60|0)+':'+String(t%60|0).padStart(2,0)}},
 start(a,m){M=m;if(location.hash.length>1&&hash())return;draw();opening()}});
window.ATLAS=map;
map.ready.catch(()=>{body.innerHTML='<p>The map didn’t load. Check your connection and refresh the page.</p>'});
// the opening: everything you can reach from KL Sentral, filling out hour by hour
function opening(){if(calm||document.hidden||sessionStorage.atlas){map.view('west',0);return}sessionStorage.atlas=1;map.view('west',0);const k=M.S.find(s=>s.n==='KL Sentral').i;intro=true;$('#ck span').textContent='By train from KL Sentral';$('#ck').classList.remove('x');map.set({R:M.reach(k,new Set(['run'])),T:0});map.grow(900,5200,()=>setTimeout(skip,900),false)}
function skip(){if(!intro)return;intro=false;map.stop();map.set({R:null,T:1e9});$('#ck').classList.add('x')}
function pick(h){skip();if(!h){if(mode==='line'||mode==='train')home();return}if(h.s!==undefined){if(A!=null&&mode==='from'&&document.activeElement===$('#b')||mode==='route'){B=h.s;route()}else from(h.s)}else if(h.t)ride(h.t);else if(h.l)line(h.l)}
const on=()=>map.st.on,setOn=k=>{const s=new Set(on());s.has(k)?s.delete(k):s.add(k);map.set({on:s})};
const need=i=>{const s=M.S[i];if(!s.lines.some(l=>on().has(l.s)))map.set({on:new Set([...on(),s.lines[0].s])});if(s.only&&!map.diagram)view('kl');else if(map.diagram&&!s.g)view('west')};
function layers(){return`<div class="ly">${LAY.map(([k,n,d])=>`<button data-l="${k}" aria-pressed="${on().has(k)}">${svg(k)}<span>${n}<small>${d}</small></span><em></em></button>`).join('')}</div>`}
const chips=(ls)=>`<div class="ls">${ls.map(l=>`<button data-line="${l.id}" style="--c:${l.c}"><i></i>${esc(l.n)}</button>`).join('')}</div>`;
const head=(t)=>`<div class="hd"><h2>${esc(t)}</h2><button data-x aria-label="Close">×</button></div>`;
function show(m,h){mode=m;panel.className=m;body.innerHTML=h;body.scrollTop=0;write()}
function home(){A=B=null;fields();map.set({R:null,T:1e9,line:null,path:null,train:null,sel:null,to:null});draw()}
function draw(){const n=M.moving().length,v=map.diagram;show('home',layers()+`<div class="now">${v?'<p>The Klang Valley, drawn as a diagram. Switch on “On the way” to see the planned Circle Line.</p>':`${train}<p><b>${n} long-distance ${n===1?'train is':'trains are'} out right now</b>, going by the timetable. Tap one.</p>`}</div>`)}
function fields(){$('#a').value=A==null?'':M.S[A].n;$('#b').value=B==null?'':M.S[B].n;$('#ax').hidden=A==null;$('#bx').hidden=B==null;$('#bf').hidden=A==null}
const near=i=>M.S[i].lines.filter(l=>on().has(l.s)||l.s==='run');
function from(i,quiet){skip();A=i;B=null;fields();need(i);const s=M.S[i],ls=s.lines,R=M.reach(i,on()),some=R.dist.size>1;lim=Math.min(lim,720);
  map.set({sel:i,to:null,line:null,path:null,train:null,R:some?R:null,T:some?0:1e9});
  const d=M.next(i),idea=ls.some(l=>l.s==='idea'),L=ls.find(l=>l.s==='idea'),ld=ls.find(l=>l.story);
  side(s);show('from',head(s.n)+chips(ls)+(s.x?`<a class="pic" href="ktmkbk.html#${s.x}"><img src="stops/cut/${s.x}.webp" alt="" width="104" height="74"><span>Step inside our ${esc(s.n)} station</span></a>`:L?`<a class="pic" href="${L.url}"><img src="icons/${L.ic}.svg" alt="" style="width:50px;height:50px"><span>See ${esc(L.n.split(',')[0])} in 3D</span></a>`:'')+
   (some?`<label class="rg" for="lim"><span>How far can you get?</span><output></output></label><input id="lim" type="range" min="15" max="720" step="15" value="${lim}"><p class="q" id="cnt"></p>`:`<p class="q" style="margin-top:14px">${esc(ls[0].note||'There are no train times for this stop yet.')}</p>`)+
   (d.length?`<h3>Next trains</h3><ol class="dep">${d.map(({r,k,w})=>`<li><b>${hhmm(r.at+r.t[k])}</b><div>${esc(M.S[r.s.at(-1)].n)}<small>${esc(M.by[r.l].n)} ${esc(r.no.replace(/^S(?=8)/,''))}${r.est&&k?', about':''}</small></div><span>${w<1?'now':'in '+long(w)}</span></li>`).join('')}</ol><p class="q">By timetable. LRT, MRT and Komuter aren’t listed here.</p>`:'')+(ld?`<a class="go" href="blog/${ld.story}.html">Why it stopped</a>`:''));
  if(!quiet)map.see(i,s.gap<.03&&!map.diagram?900:some?(lim>90?170:420):420);if(some)map.grow(lim,1500,null,true);count()}
function count(){const o=$('.rg output');if(!o)return;o.textContent=long(lim);const n=[...map.st.R.dist.values()].filter(v=>v<=lim).length-1;let far=null;for(const [i,v] of map.st.R.dist)if(v<=lim&&M.S[i].w){const p=M.S[A].w,d=Math.hypot(M.S[i].w[0]-p[0],M.S[i].w[1]-p[1])*111;if(!far||d>far.d)far={i,d}}$('#cnt').innerHTML=`<b style="color:#fff">${n} ${n===1?'stop':'stops'}</b>${n?`, as far as ${esc(M.S[far.i].n)}`:''}. Real waits can add more.`}
body.addEventListener('input',e=>{if(e.target.id==='lim'){lim=+e.target.value;map.stop();map.set({T:lim});count()}});
function route(){skip();need(B);need(A);const R=M.reach(A,on()),r=M.route(R,B),a=M.S[A],b=M.S[B];fields();
  const had=on().has('idea'),other=M.route(M.reach(A,had?new Set([...on()].filter(k=>k!=='idea')):new Set([...on(),'idea'])),B);
  map.set({sel:A,to:B,R:null,line:null,train:null,path:r,T:1e9});let h=head(a.n+' to '+b.n);
  if(A===B)h+='<p class="q" style="margin-top:12px">You’re already there. Pick another station.</p>';
  else if(r){let first=1;const legs=r.legs.map(g=>{if(g.walk)return`<li class="leg w"><b>${esc(M.S[g.a].n)}</b><span>${g.how?'Feeder bus or walk':'Walk'}, about ${g.m} min</span></li>`;const l=M.by[g.l],t=`<li class="leg" style="--c:${l.c}"><b>${esc(M.S[g.a].n)}</b><span>${first?'Take':'Change to'} ${esc(l.n)}, ${long(g.m)}</span></li>`;first=0;return t}).join('');
    h+=`<div class="tt" style="margin-top:12px"><strong>${long(r.min)}</strong><span>${(n=>n?n+(n===1?' change':' changes'):'no changes')(Math.max(0,r.legs.filter(g=>!g.walk).length-1))}</span></div><ol class="legs">${legs}<li class="leg"><b>${esc(b.n)}</b></li></ol><p class="q" style="margin-top:8px">Counts 8 min for a city change and 30 for a long-distance one. Real waits can be longer.</p>`}
  else h+='<p style="margin-top:12px">You can’t get there by train alone.</p>';
  if(A!==B){const gain=r&&other?r.min-other.min:0;
    if(had&&r&&r.legs.some(g=>M.by[g.l]?.s==='idea'))h+=`<div class="cmp"><b>With our lines.</b> ${other?`Today’s trains take ${long(other.min)}, so that’s ${long(Math.max(0,other.min-r.min))} saved.`:'You can’t make this trip by train today.'}<br><button data-l="idea">Show today only</button></div>`;
    else if(!had&&other&&(!r||gain>=5))h+=`<div class="cmp"><b>${r?`${long(gain)} faster with our lines.`:'Our lines would get you there.'}</b> They’re imagined, but have a look.<br><button data-l="idea">Add our ideas</button></div>`}
  show('route',h);side(a);if(r&&A!==B)map.seePath(r);else map.fit([a.w||a.g,b.w||b.g])}
function line(l,quiet){skip();A=B=null;fields();if(!on().has(l.s))setOn(l.s);map.set({sel:null,to:null,R:null,path:null,train:null,line:l});const loop=l.stops[0]===l.stops.at(-1),n=new Set(l.stops).size;
  show('line',head(l.n)+`<p class="q" style="margin-top:6px;font-size:15px">${({run:'Running today',soon:'On the way',plan:'In the 2020 national plan',idea:'Imagined by Mind the Train'})[l.s]}, ${n} stops</p>`+(l.note?`<p style="margin-top:9px">${esc(l.note)}</p>`:'')+(l.url?`<a class="go" href="${l.url}">See it in 3D</a>`:'')+(l.story?`<a class="go" href="blog/${l.story}.html">Why it stopped</a>`:'')+
   `<ol class="stops" style="--c:${l.c}">${(loop?l.stops.slice(0,-1):l.stops).map(i=>`<li><button data-s="${i}">${esc(M.S[i].n)}</button></li>`).join('')}</ol>`+(l.src?`<p class="q" style="margin-top:12px">Source: <a href="${l.src[1]}" target="_blank" rel="noopener">${esc(l.src[0]==='Source'?'official page or news report':l.src[0])}</a></p>`:''));
  if(!quiet)map.seeLine(l);side(M.S[l.stops[0]])}
function ride(v){skip();A=B=null;fields();const r=v.r,l=M.by[r.l],clk=r.at+v.t;map.set({sel:null,to:null,R:null,path:null,line:null,train:v});
  show('train',head((r.no[0]==='S'&&/^S8/.test(r.no)?r.no.slice(1):r.no)+' to '+M.S[r.s.at(-1)].n)+chips([l])+`<h3>Still to come</h3><ol class="dep">${r.s.slice(v.k+1).map((i,q)=>{const t=r.t[v.k+1+q];return`<li><b>${hhmm(r.at+t)}</b><div>${esc(M.S[i].n)}</div><span>in ${long(Math.max(1,t-v.t))}</span></li>`}).join('')}</ol><p class="q">Left ${esc(M.S[r.s[0]].n)} at ${hhmm(r.at)}. By timetable, not live.</p>`);
  const p=map.spot(v);if(p){const z=Math.max(map.cam.z,260),n=narrow();map.flyTo(p[0]-(n?0:198/z),p[1]+(n?Math.min(panel.offsetHeight,innerHeight*.6)/2/z-32/z:-25/z),z)}}
function view(k){map.view(k);sync();if(mode==='home')draw()}
const side=s=>{if(s.w)$('#v').dataset.k=s.w[0]>107?'east':'west';sync()};
function sync(){document.querySelectorAll('#v button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===(map.diagram?'kl':$('#v').dataset.k||'west')))}
$('#v').onclick=e=>{const b=e.target.closest('button');if(!b)return;skip();$('#v').dataset.k=b.dataset.v;if(b.dataset.v==='east'&&!on().has('idea')&&mode==='home')setOn('idea');view(b.dataset.v)};
$('#z').onclick=e=>{const b=e.target.closest('[data-z]');if(b){skip();map.zoom(+b.dataset.z)}};$('#how').onclick=()=>{skip();$('#d').showModal()};$('#d').onclick=e=>{if(e.target===$('#d'))$('#d').close()};
body.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.x!==undefined)home();else if(b.dataset.l){const k=b.dataset.l;skip();setOn(k);if(mode==='route')route();else{draw();if(on().has(k)){if(k==='idea'&&!map.diagram&&$('#v').dataset.k!=='east')map.view('west');body.querySelector(`[data-l="${k}"]`)?.focus({preventScroll:true})}}}else if(b.dataset.line)line(M.by[b.dataset.line]);else if(b.dataset.s)from(+b.dataset.s)});
// search
let opts=[],cur=0,box=null;const list=$('#list');
const norm=s=>s.toLowerCase().replace(/[^a-z0-9 ]/g,'');
function suggest(inp){box=inp;const q=norm(inp.value.trim()),rank=s=>{const n=norm(s.n),w=n.startsWith(q)?0:n.split(' ').some(x=>x.startsWith(q))?1:n.includes(q)?2:9;return w===9?1e4:w*100-(s.lines.some(l=>l.s==='run')?30:0)-s.lines.length*6-(s.lines.some(l=>l.k==='Intercity')?8:0)};
  const pool=M.S.filter(s=>s.lines.length);opts=(q?pool.filter(s=>rank(s)<1e4).sort((a,b)=>rank(a)-rank(b)):['KL Sentral','Ipoh','JB Sentral','Gombak ECRL','Butterworth','Kota Bharu'].map(n=>pool.find(s=>s.n===n))).slice(0,8);cur=0;
  list.innerHTML=opts.length?opts.map((s,i)=>`<li role="option" id="o${i}" aria-selected="${i===0}" data-i="${i}"><b>${esc(s.n)}</b><span class="dots">${s.lines.slice(0,5).map(l=>`<i style="--c:${l.c}"></i>`).join('')}</span></li>`).join(''):'<li style="cursor:default">No station by that name</li>';
  list.hidden=false;if(!narrow())list.style.top=inp.parentNode.offsetTop+52+'px';else list.style.top='';inp.setAttribute('aria-expanded','true');inp.setAttribute('aria-activedescendant','o0')}
const shut=()=>{list.hidden=true;for(const i of['#a','#b'])$(i).setAttribute('aria-expanded','false')};
const take=i=>{const s=opts[i];if(!s)return;const b=box.id==='b';shut();box.blur();if(b){B=s.i;route()}else if(B!=null&&mode==='route'){A=s.i;route()}else from(s.i)};
for(const id of['a','b']){const inp=$('#'+id);inp.onfocus=()=>{if(!M)return;skip();inp.select();const v=inp.value;inp.value='';suggest(inp);inp.value=v;inp.select()};inp.oninput=()=>suggest(inp);inp.onblur=()=>setTimeout(()=>{if(document.activeElement!==inp&&box===inp){shut();fields()}},160);
  inp.onkeydown=e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(!opts.length)return;cur=(cur+(e.key==='ArrowDown'?1:-1)+opts.length)%opts.length;[...list.children].forEach((l,i)=>l.setAttribute('aria-selected',i===cur));inp.setAttribute('aria-activedescendant','o'+cur);list.children[cur].scrollIntoView({block:'nearest'})}else if(e.key==='Enter'){e.preventDefault();if(!list.hidden)take(cur)}else if(e.key==='Escape'){shut();inp.blur()}}}
list.onpointerdown=e=>{e.preventDefault()};list.onclick=e=>{const l=e.target.closest('[data-i]');if(l)take(+l.dataset.i)};
$('#ax').onclick=home;$('#bx').onclick=()=>{B=null;from(A);$('#b').focus()};
// links: #ipoh, #ipoh/jb-sentral, #line/ets, with +idea +soon +plan on the end
let mine='';function write(){const x=['soon','idea','plan'].filter(k=>on().has(k)).map(k=>'+'+k).join(''),l=map.st.line;const h=(mode==='route'&&A!=null&&B!=null?slug(M.S[A].n)+'/'+slug(M.S[B].n):A!=null?slug(M.S[A].n):l?'line/'+l.id.toLowerCase():map.diagram?'kl':'')+x;mine=h;history.replaceState(null,'',h?'#'+h:location.pathname+location.search)}
function hash(){const h=decodeURIComponent(location.hash.slice(1));if(!h||h===mine)return!!h;const [p,...x]=h.split('+'),s=new Set(['run',...x.filter(k=>/^(soon|idea|plan)$/.test(k))]);const [a,b]=p.split('/'),f=q=>M.S.find(s=>s.lines.length&&slug(s.n)===q)?.i;map.set({on:s});
  if(a==='line'){const l=M.L.find(l=>l.id.toLowerCase()===b);if(l){map.view('west',0);line(l);return true}}if(a==='kl'){map.view('kl',0);sync();draw();return true}
  const i=f(a),j=b&&f(b);if(i===undefined){draw();return x.length>0&&(map.view('west',0),true)}map.view('west',0);if(j!==undefined&&j!==''&&b){A=i;B=j;route()}else from(i);return true}
addEventListener('hashchange',()=>M&&hash());addEventListener('keydown',e=>{if(e.key==='Escape'&&M&&mode!=='home'&&!$('#d').open&&list.hidden)home()});
setInterval(()=>{if(M&&mode==='home'&&!intro&&!document.hidden){const b=body.querySelector('.now b');if(b){const n=M.moving().length;b.textContent=`${n} long-distance ${n===1?'train is':'trains are'} out right now`}}},30000);
})();

// The rail atlas: one canvas map of every line, real, coming and imagined. atlas.html and the stories both use it.
// RailMap.load() gives the data and the journey planner; RailMap(el, opts) draws it.
(()=>{
const HERE=(document.currentScript||{src:''}).src.replace(/[^/]*$/,''),K=9,CX=820,CY=1060,DS=.00082,KL=[101.66,3.09];
const calm=matchMedia('(prefers-reduced-motion:reduce)');
let P;
const load=()=>P??=fetch(HERE+'atlas.json').then(r=>{if(!r.ok)throw Error(r.status);return r.json()}).then(prep);

function prep(D){
  const S=D.st,L=D.lines,by=Object.fromEntries(L.map(l=>[l.id,l]));
  S.forEach((s,i)=>{s.i=i;s.lines=[];s.w=s.p?[s.p[1],-s.p[0]]:null;s.g=s.d?[KL[0]+(s.d[0]-CX)*DS,-KL[1]+(s.d[1]-CY)*DS]:null;s.gap=9});
  for(const l of L)for(const i of new Set(l.stops))S[i].lines.push(l);
  // every piece of line between two stops, as K points on the real map (G) and on the KL diagram (H)
  const walkOn=(pts,n)=>{const d=[0];for(let i=1;i<pts.length;i++)d.push(d[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));const o=[];let k=1;for(let q=0;q<n;q++){const t=d.at(-1)*q/(n-1);while(k<d.length-1&&d[k]<t)k++;const f=(t-d[k-1])/((d[k]-d[k-1])||1);o.push([pts[k-1][0]+(pts[k][0]-pts[k-1][0])*f,pts[k-1][1]+(pts[k][1]-pts[k-1][1])*f])}return o};
  const bend=(a,b)=>{const x=b[0]-a[0],y=b[1]-a[1],s=Math.min(Math.abs(x),Math.abs(y));return Math.abs(x)>Math.abs(y)?[b[0]-Math.sign(x)*s,a[1]]:[a[0],b[1]-Math.sign(y)*s]};
  const smooth=p=>{if(p.length<3)return p;const o=[];for(let i=0;i<p.length-1;i++){const a=p[i-1]||p[i],b=p[i],c=p[i+1],d=p[i+2]||c;for(let t=0;t<6;t++){const u=t/6,v=u*u,w=v*u,f=k=>.5*(2*b[k]+(c[k]-a[k])*u+(2*a[k]-5*b[k]+4*c[k]-d[k])*v+(3*b[k]-a[k]-3*c[k]+d[k])*w);o.push([f(0),f(1)])}}o.push(p.at(-1));return o};
  for(const l of L){l.seg=[];const ll=p=>[p[1],-p[0]];
    const both=(a,b,mid,curve)=>({a,b,G:S[a].w&&S[b].w?walkOn(curve||[S[a].w,...(mid||[]).map(ll),S[b].w],K):null,H:S[a].g&&S[b].g?walkOn(l.kl?[S[a].g,S[b].g]:[S[a].g,bend(S[a].g,S[b].g),S[b].g],K):null});
    let curve=null;if(!l.geo&&!l.kl&&l.stops.length>2){const base=[],mark=[];l.stops.forEach((i,k)=>{if(k&&l.via)for(const p of l.via[k-1])base.push(ll(p));mark.push(base.length);base.push(S[i].w)});const sm=smooth(base);curve=k=>sm.slice(mark[k]*6,mark[k+1]*6+1)}
    for(let k=1;k<l.stops.length;k++){const a=l.stops[k-1],b=l.stops[k];l.seg.push(both(a,b,l.geo?.[k-1],curve?.(k-1)));if(S[a].w&&S[b].w){const d=Math.hypot(S[a].w[0]-S[b].w[0],S[a].w[1]-S[b].w[1]);S[a].gap=Math.min(S[a].gap,d);S[b].gap=Math.min(S[b].gap,d)}}
    l.main=l.seg.length;for(const [a,b] of l.branch||[])l.seg.push(both(a,b));
    l.len=l.seg.length;l.hub=new Set([l.stops[0],l.stops.at(-1)])}
  // rides: the quickest service between two stops on one line
  const ride=new Map();for(const r of D.runs)for(let i=0;i<r.s.length;i++)for(let j=i+1;j<r.s.length;j++){const k=r.l+'|'+r.s[i]+'|'+r.s[j],m=r.t[j]-r.t[i],o=ride.get(k);if(!o||m<o.m)ride.set(k,{l:r.l,a:r.s[i],b:r.s[j],m,n:j-i})}
  const out=S.map(()=>[]);for(const r of ride.values())out[r.a].push(r);
  for(const [a,b,m,how] of D.walk){out[a].push({walk:1,a,b,m,how});out[b].push({walk:1,a:b,b:a,m,how})}
  // quickest way to everywhere. A change costs 8 minutes in the city and 30 onto a long-distance train; other waiting isn't counted
  const far=new Set(D.runs.filter(r=>r.at!==undefined).map(r=>r.l));
  const reach=(from,on)=>{const dist=new Map([[from,0]]),prev=new Map(),todo=new Set([from]);while(todo.size){let a,b=1e9;for(const k of todo)if(dist.get(k)<b){b=dist.get(k);a=k}todo.delete(a);for(const r of out[a]){if(!r.walk&&!on.has(by[r.l].s))continue;const p=prev.get(a);if(r.walk&&p?.walk)continue;const m=b+r.m+(!r.walk&&p?far.has(r.l)&&(p.walk||far.has(p.l)||a!==from)?30:p.walk?0:8:0);if(m<(dist.get(r.b)??1e9)){dist.set(r.b,m);prev.set(r.b,r);todo.add(r.b)}}}return{from,on,dist,prev}};
  const route=(R,to)=>{if(!R.dist.has(to))return null;const legs=[];const one=out[R.from].filter(r=>!r.walk&&r.b===to&&R.on.has(by[r.l].s)).sort((x,y)=>x.m-y.m)[0];if(one&&one.m<=R.dist.get(to)+60)return{legs:[one],min:one.m};/* nobody changes trains to save a few minutes */for(let a=to;a!==R.from;){const r=R.prev.get(a);legs.unshift(r);a=r.a}return{legs,min:R.dist.get(to)}};
  // what should be moving at this minute, by timetable
  const clock=()=>{const d=new Date(Date.now()+288e5);return{m:d.getUTCHours()*60+d.getUTCMinutes()+d.getUTCSeconds()/60,d:d.getUTCDay()||7}};
  const runsOn=(r,d)=>!r.d||r.d.includes(d);
  const moving=(c=clock())=>{const o=[];for(const r of D.runs){if(r.at===undefined)continue;for(const [day,add] of [[c.d,0],[c.d===1?7:c.d-1,1440]]){const t=c.m+add-r.at;if(!runsOn(r,day)||t<0||t>=r.t.at(-1))continue;let k=0;while(r.t[k+1]<=t)k++;o.push({r,k,f:(t-r.t[k])/((r.t[k+1]-r.t[k])||1),t})}}return o};
  const next=(i,n=6,c=clock())=>{const o=[];for(const r of D.runs){if(r.at===undefined)continue;const k=r.s.indexOf(i);if(k<0||k===r.s.length-1)continue;for(let q=-1;q<2;q++){const day=(c.d+q+6)%7+1,w=r.at+r.t[k]+q*1440-c.m;if(w>=0&&w<1440&&runsOn(r,day))o.push({r,k,w})}}return o.sort((a,b)=>a.w-b.w).slice(0,n)};
  return{D,S,L,by,reach,route,moving,next,clock}}

const hhmm=m=>{m=((Math.round(m)%1440)+1440)%1440;return String(m/60|0).padStart(2,0)+':'+String(m%60).padStart(2,0)};
const long=m=>{m=Math.round(m);return m<60?m+' min':(m/60|0)+' h'+(m%60?' '+m%60+' min':'')};

function RailMap(el,o={}){
  const cv=document.createElement('canvas'),top=document.createElement('canvas'),c=cv.getContext('2d'),t=top.getContext('2d');cv.className='rm';top.className='rm';top.setAttribute('aria-hidden','true');cv.setAttribute('role','img');cv.setAttribute('aria-label',o.label||'Map of railway lines in Malaysia. Use the search box to pick a station.');el.append(cv,top);
  const st={on:new Set(o.on||['run']),R:null,T:1e9,line:null,path:null,train:null,m:0,sel:null,to:null,only:null},cam={x:102.2,y:-4,z:120};
  let M=null,W=1,H=1,dpr=1,dirty=true,fly=null,raf=0,seen=true,mt=0,trains=[],hits=[],anim=null;
  const pad=()=>o.pad?.()||[0,0,0,0];
  const size=()=>{W=el.clientWidth||1;H=el.clientHeight||1;dpr=Math.min(devicePixelRatio||1,2);for(const q of[cv,top]){q.width=W*dpr;q.height=H*dpr}dirty=true;wake()};
  const X=x=>(x-cam.x)*cam.z+W/2,Y=y=>(y-cam.y)*cam.z+H/2;
  const pos=s=>{if(!s.w)return s.g;if(!s.g)return s.w;const m=st.m;return m?[s.w[0]+(s.g[0]-s.w[0])*m,s.w[1]+(s.g[1]-s.w[1])*m]:s.w};
  const pts=g=>{const {G,H:h}=g,m=st.m;if(!h||!m)return G;if(!G||m===1)return h;return G.map((p,i)=>[p[0]+(h[i][0]-p[0])*m,p[1]+(h[i][1]-p[1])*m])};
  const vis=l=>st.on.has(l.s)&&!(l.kl&&st.m<.5)||st.line===l;
  const fade=l=>l.kl?Math.max(0,st.m*2-1):l.seg[0].H?1:1-st.m;
  const OFF=l=>(l.off||0)+({'RapidKL-PH':1,'erl-e':1,'RapidKL-BRT':0,'KTMB-KA15_KD19':.8,south:-1}[l.id]||0);
  const width=l=>{const z=Math.min(1,Math.max(0,Math.log(cam.z/110)/3.2));return(l.s==='plan'?1.6+z*1.8:2.4+z*3.6)*(l.k==='Intercity'?1.12:1)};
  const shifted=(P,d)=>{const q=P.map(p=>[X(p[0]),Y(p[1])]);if(!d)return q;return q.map((p,i)=>{const a=q[Math.max(0,i-1)],b=q[Math.min(q.length-1,i+1)],x=b[0]-a[0],y=b[1]-a[1],n=Math.hypot(x,y)||1;return[p[0]-y/n*d,p[1]+x/n*d]})};
  const trace=q=>{c.beginPath();q.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]))};
  const SEA='#d5e2e4',LAND='#f8f6ef';

  function draw(){
    c.setTransform(dpr,0,0,dpr,0,0);c.fillStyle=SEA;c.fillRect(0,0,W,H);
    c.fillStyle=LAND;c.strokeStyle='#b4c6c9';c.lineWidth=1;c.lineJoin='round';
    c.globalAlpha=1;c.beginPath();for(const r of M.D.land){for(let i=0;i<r.length;i+=2)i?c.lineTo(X(r[i]),Y(-r[i+1])):c.moveTo(X(r[i]),Y(-r[i+1]));c.closePath()}c.fill();c.stroke();
    if(st.m){c.globalAlpha=st.m;c.fillStyle=LAND;c.fillRect(0,0,W,H);c.globalAlpha=1}
    if(st.m<.5&&cam.z<700){c.globalAlpha=1-st.m*2;c.fillStyle='#8ba1a6';c.textAlign='center';c.textBaseline='middle';for(const [n,x,y,z] of [['THAILAND',100.95,-6.55,70],['SINGAPORE',103.83,-1.29,150],['South China Sea',106.9,-4.6,40],['Strait of Melaka',100.1,-3.3,70],['INDONESIA',113.6,-.75,40],['BRUNEI',114.55,-4.62,90]])if(cam.z>z){c.font=(n===n.toUpperCase()?'700 11px':'italic 400 13px')+' Over,sans-serif';c.fillText(n,X(x),Y(y))}c.globalAlpha=1}
    const {S,L}=M,R=st.R,draws=L.filter(l=>vis(l)&&fade(l)>.02),ord={plan:0,idea:1,soon:2,run:3};draws.sort((a,b)=>ord[a.s]-ord[b.s]);
    const lit=new Map();c.lineCap='round';c.lineJoin='round';
    const path=st.path;
    for(const l of draws){const w=width(l),q=shifted(l.seg.slice(0,l.main).flatMap((g,i)=>{const p=pts(g)||[];return i?p.slice(1):p}),OFF(l)*(w+1)),B=l.seg.slice(l.main).map(g=>shifted(pts(g),OFF(l)*(w+1)));
      if(OFF(l))l.stops.forEach((i,k)=>q[k*(K-1)]&&lit.set(i,q[k*(K-1)]));
      const dim=path||st.only&&!st.only.has(l.id)||R&&!(l.s==='plan')||st.line&&st.line!==l;c.globalAlpha=fade(l)*(st.line&&st.line!==l?.55:1);
      const all=[q,...B];
      if(dim||l.s==='plan'&&(R||path)){c.strokeStyle=l.s==='run'?'#b3c1c4':'#c8d2d3';c.lineWidth=Math.max(1.4,w*.55);c.setLineDash(l.s==='run'?[]:[4,5]);for(const p of all){trace(p);c.stroke()}c.setLineDash([])}
      else{if(l.s!=='plan'){c.strokeStyle='#fffdf7';c.lineWidth=w+2.4;for(const p of all){trace(p);c.stroke()}}
        c.strokeStyle=l.c;c.lineWidth=w;c.setLineDash(l.s==='soon'?[w*1.7,w*1.5]:l.s==='plan'?[1,w*2.1]:[]);for(const p of all){trace(p);c.stroke()}c.setLineDash([]);
        if(l.s==='idea'&&w>2.2){c.strokeStyle='#fffdf7';c.lineWidth=w*.34;for(const p of all){trace(p);c.stroke()}}}
      if(R&&!path&&l.s!=='plan'&&(!st.line||st.line===l)){ // fill outward from the chosen station as the clock runs
        c.globalAlpha=fade(l);l.seg.forEach((g,i)=>{const a=R.dist.get(g.a),b=R.dist.get(g.b);if(a===undefined||b===undefined)return;const lo=Math.min(a,b),hi=Math.max(a,b);if(lo>=st.T)return;const f=hi<=st.T?1:(st.T-lo)/(hi-lo||1);let p=i<l.main?q.slice(i*(K-1),i*(K-1)+K):B[i-l.main];if(a>b)p=[...p].reverse();p=p.slice(0,Math.max(2,Math.ceil(f*(K-1))+1));c.strokeStyle='#fffdf7';c.lineWidth=w+2.4;trace(p);c.stroke();c.strokeStyle=l.c;c.lineWidth=w;trace(p);c.stroke()})}
    }
    c.globalAlpha=1;
    if(path){const w=Math.max(5.5,width({s:'run'})*1.5);for(const g of path.legs){const a=pos(S[g.a]),b=pos(S[g.b]);if(g.walk){trace([[X(a[0]),Y(a[1])],[X(b[0]),Y(b[1])]]);c.strokeStyle='#17191d';c.lineWidth=3;c.setLineDash([1,6]);c.stroke();c.setLineDash([]);continue}const q=way(M.by[g.l],g.a,g.b).flatMap(pts).filter(Boolean).map(p=>[X(p[0]),Y(p[1])]);trace(q);c.strokeStyle='#17191d';c.lineWidth=w+4;c.stroke();c.strokeStyle=M.by[g.l].c;c.lineWidth=w;c.stroke()}}
    // stations
    hits=[];const ends=new Map();for(const l of draws)for(const i of l.stops){const e=ends.get(i)||{n:0,h:0,l};e.n++;if(l.hub.has(i))e.h++;if(l===st.line||st.only?.has(l.id))e.f=1;ends.set(i,e)}
    const onPath=new Set(path?path.legs.flatMap(g=>[g.a,g.b]):[]),lab=[];
    for(const [i,e] of ends){const s=S[i],p=pos(s);if(!p||st.m>.5&&!s.g)continue;const o1=e.n===1&&lit.get(i),x=o1?o1[0]:X(p[0]),y=o1?o1[1]:Y(p[1]);if(x<-20||y<-20||x>W+20||y>H+20)continue;
      const mode=st.m>.5?.02:s.gap,px=mode*cam.z,big=e.h||e.n>1||onPath.has(i)||i===st.sel||e.f;if(px<5&&!big)continue;if(px<1.6&&!onPath.has(i)&&i!==st.sel&&!(e.n>2))continue;
      const far=(path&&!onPath.has(i))||(st.R&&!path&&!(st.R.dist.get(i)<=st.T))||((st.line||st.only)&&!e.f);
      const r=(big?Math.min(6,2.6+cam.z/260):Math.min(4.4,1.6+cam.z/420))*(far?.7:1);
      c.beginPath();c.arc(x,y,r,0,7);c.fillStyle='#fffdf7';c.fill();c.lineWidth=big?2.2:1.6;c.strokeStyle=far?'#a9b8bb':e.n>1?'#17191d':e.l.c;c.stroke();
      hits.push([x,y,i]);if(px>19||big)lab.push([(i===st.sel||i===st.to?1e5:0)+(onPath.has(i)?5e4:0)+(e.f?4e3:0)+(far?-3e3:0)+e.h*(e.l.k==='Intercity'?260:e.l.s==='run'?90:120)+e.n*60+(MAJOR.has(s.n)?900:0)+Math.min(50,px),x,y,s,r,far])}
    lab.sort((a,b)=>b[0]-a[0]);const box=[],P=pad();c.textBaseline='middle';
    for(const [k,x,y,s,r,far] of lab){if(far&&k<0&&(st.only||cam.z<500))continue;const hot=k>4e4;c.font=(hot?'900 15px':k>800?'700 13px':'700 12px')+' Over,sans-serif';const time=st.R&&!path&&!far&&s.i!==st.R.from&&cam.z>150?' '+long(st.R.dist.get(s.i)).replace(' min','m').replace(' h','h'):'',w=c.measureText(s.n+time).width,g=(s.i===st.sel||s.i===st.to?9:r)+5;
      for(const [a,b] of [[x+g,y],[x-g-w,y],[x-w/2,y-g-7],[x-w/2,y+g+7]]){const q=[a-3,b-8,a+w+3,b+8];if(a<2||a+w>W-2)continue;if(box.some(v=>q[0]<v[2]&&q[2]>v[0]&&q[1]<v[3]&&q[3]>v[1])&&!(hot&&k>9e4))continue;box.push(q,[x-r-1,y-r-1,x+r+1,y+r+1]);c.textAlign='left';c.lineWidth=4;c.strokeStyle=st.m>.5?LAND:'rgba(252,251,246,.94)';c.strokeText(s.n+time,a,b);c.fillStyle=far?'#7f9094':'#17191d';c.fillText(s.n,a,b);if(time){c.fillStyle='#0b6b60';c.fillText(time,a+c.measureText(s.n).width,b)}break}}
  }
  const way=(l,a,b)=>{const B=l.seg.slice(l.main).find(g=>g.a===a&&g.b===b||g.a===b&&g.b===a);if(B)return[B.a===a?B:{G:B.G&&[...B.G].reverse(),H:B.H&&[...B.H].reverse()}];let i=l.stops.indexOf(a),j=l.stops.indexOf(b);
    if(i<0||j<0){const g=l.seg.slice(l.main).find(g=>[g.a,g.b].includes(i<0?a:b));if(!g)return[{G:[M.S[a].w,M.S[b].w],H:M.S[a].g&&M.S[b].g?[M.S[a].g,M.S[b].g]:null}];const k=g.a===(i<0?a:b)?g.b:g.a;return i<0?[...way(l,a,k),...(k===b?[]:way(l,k,b))]:[...(k===a?[]:way(l,a,k)),...way(l,k,b)]}
    const f=j>=i,s=l.seg.slice(Math.min(i,j),Math.max(i,j));return f?s:s.reverse().map(g=>({G:g.G&&[...g.G].reverse(),H:g.H&&[...g.H].reverse()}))};
  const at=v=>{const l=M.by[v.r.l],g=way(l,v.r.s[v.k],v.r.s[v.k+1]).flatMap(pts).filter(Boolean);if(g.length<2)return null;const d=[0];for(let i=1;i<g.length;i++)d.push(d[i-1]+Math.hypot(g[i][0]-g[i-1][0],g[i][1]-g[i-1][1]));const t=d.at(-1)*v.f;let k=1;while(k<d.length-1&&d[k]<t)k++;const f=(t-d[k-1])/((d[k]-d[k-1])||1),a=g[k-1],b=g[k];return[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,Math.atan2(b[1]-a[1],b[0]-a[0])]};
  let spots=[];
  function over(now){t.setTransform(dpr,0,0,dpr,0,0);t.clearRect(0,0,W,H);spots=[];
    if(o.trains!==false&&st.on.has('run')&&!st.path&&!anim&&!(st.R&&st.T<1e8)&&st.m<.3)for(const v of trains){const p=at(v);if(!p||st.line&&st.line.id!==v.r.l)continue;const x=X(p[0]),y=Y(p[1]);if(x<-20||y<-20||x>W+20||y>H+20)continue;const k=Math.min(1.35,.42+cam.z/620),hot=st.train&&st.train.r===v.r;spots.push([x,y,v]);t.save();t.translate(x,y);if(hot){t.beginPath();t.arc(0,0,17+(calm.matches?0:Math.sin(now/260)*2),0,7);t.fillStyle='rgba(255,201,40,.45)';t.fill()}t.rotate(p[2]);t.scale(k,k);t.beginPath();t.roundRect(-10,-4.6,20,9.2,[3,4.6,4.6,3]);t.fillStyle='#17191d';t.fill();t.lineWidth=1.8;t.strokeStyle='#ffc928';t.stroke();t.fillStyle='#ffc928';t.fillRect(4.2,-2.5,2.6,5);t.restore()}
    for(const i of [st.sel,st.to]){if(i==null||!M.S[i])continue;const p=pos(M.S[i]);if(!p)continue;const x=X(p[0]),y=Y(p[1]),f=calm.matches?.4:(now/1500)%1;t.beginPath();t.arc(x,y,7+f*17,0,7);t.strokeStyle=`rgba(23,25,29,${.5*(1-f)})`;t.lineWidth=2.5;t.stroke();t.beginPath();t.arc(x,y,7.5,0,7);t.fillStyle='#ffc928';t.fill();t.lineWidth=3;t.strokeStyle='#17191d';t.stroke()}}
  let last=0,tick=0;
  function frame(now){raf=0;if(!M)return;const dt=Math.min(60,now-(last||now));last=now;
    if(fly){const f=Math.min(1,(now-fly.t)/fly.d),e=f<.5?4*f*f*f:1-(-2*f+2)**3/2;const k=Math.sin(Math.PI*e)*fly.hop;cam.z=Math.exp(fly.a[2]+(fly.b[2]-fly.a[2])*e-k);const w=Math.abs(fly.b[2]-fly.a[2])<.01?e:(Math.exp(-fly.a[2])-Math.exp(-(fly.a[2]+(fly.b[2]-fly.a[2])*e)))/(Math.exp(-fly.a[2])-Math.exp(-fly.b[2]));cam.x=fly.a[0]+(fly.b[0]-fly.a[0])*w;cam.y=fly.a[1]+(fly.b[1]-fly.a[1])*w;dirty=true;if(f>=1)fly=null}
    if(st.m!==mt){const s=dt/700;st.m=calm.matches?mt:mt>st.m?Math.min(mt,st.m+s):Math.max(mt,st.m-s);dirty=true}
    if(anim){const f=Math.min(1,(now-anim.t)/anim.d);st.T=anim.to*(anim.ease?1-(1-f)**2:f);dirty=true;o.onclock?.(st.T,f);if(f>=1){const a=anim;anim=null;a.done?.()}}
    if(now-tick>1000||!tick){tick=now;trains=M.moving()}
    if(dirty){dirty=false;draw()}
    over(now);const busy=fly||anim||st.m!==mt||drag.size;
    if(!seen||document.hidden)return;if(busy)wake();else if(!calm.matches&&(st.sel!=null||st.train))raf=setTimeout(()=>{raf=requestAnimationFrame(frame)},45);else raf=setTimeout(()=>{raf=requestAnimationFrame(frame)},1000)}
  const wake=()=>{clearTimeout(raf);cancelAnimationFrame(raf);raf=requestAnimationFrame(frame)};
  const re=()=>{dirty=true;wake()};
  const flyTo=(x,y,z,d=900,hop)=>{z=Math.max(28,Math.min(9000,z));if(calm.matches||d===0){Object.assign(cam,{x,y,z});fly=null;return re()}const far=Math.hypot(x-cam.x,y-cam.y)*Math.min(cam.z,z)/Math.max(W,H);fly={a:[cam.x,cam.y,Math.log(cam.z)],b:[x,y,Math.log(z)],t:performance.now(),d:d+Math.min(700,far*260),hop:hop??Math.min(.9,Math.max(0,far-.8)*.5)};wake()};
  const fit=(ps,d,max=1500)=>{ps=ps.filter(Boolean);if(!ps.length)return;let a=1e9,b=1e9,e=-1e9,f=-1e9;for(const [x,y] of ps){a=Math.min(a,x);e=Math.max(e,x);b=Math.min(b,y);f=Math.max(f,y)}const [pt,pr,pb,pl]=pad(),g=o.gut??54,w=Math.max(60,W-pl-pr-g*2),h=Math.max(60,H-pt-pb-g*2),z=Math.min(max,w/(e-a||1e-4),h/(f-b||1e-4));flyTo((a+e)/2-(pl-pr)/2/z,(b+f)/2-(pt-pb)/2/z,z,d)};
  const target=s=>mt&&s.g?s.g:s.w||s.g;
  // hands on the map
  const drag=new Map();let moved=0,vx=0,vy=0;
  cv.addEventListener('pointerdown',e=>{if(!M)return;o.touch?.();fly=null;if(!drag.size)moved=0;drag.set(e.pointerId,[e.offsetX,e.offsetY]);cv.setPointerCapture(e.pointerId);vx=vy=0;wake()});
  const hit=(x,y)=>{let b=null,d=18;for(const h of hits){const q=Math.hypot(h[0]-x,h[1]-y);if(q<d){d=q;b={s:h[2]}}}for(const h of spots){const q=Math.hypot(h[0]-x,h[1]-y);if(q<Math.min(d,15)-2){d=q;b={t:h[2]}}}if(b)return b;d=9;for(const l of M.L){if(!vis(l)||fade(l)<.5)continue;for(const g of l.seg){const p=pts(g);if(!p)continue;for(let i=1;i<p.length;i++){const ax=X(p[i-1][0]),ay=Y(p[i-1][1]),bx=X(p[i][0])-ax,by=Y(p[i][1])-ay,f=Math.max(0,Math.min(1,((x-ax)*bx+(y-ay)*by)/(bx*bx+by*by||1))),q=Math.hypot(ax+bx*f-x,ay+by*f-y);if(q<d){d=q;b={l}}}}}return b};
  cv.addEventListener('pointermove',e=>{const p=drag.get(e.pointerId),x=e.offsetX,y=e.offsetY;if(!p){if(M&&e.pointerType==='mouse')cv.style.cursor=hit(x,y)?'pointer':'grab';return}
    if(drag.size===2){const q=[...drag.values()].find(v=>v!==p),a=Math.hypot(p[0]-q[0],p[1]-q[1])||1,b=Math.hypot(x-q[0],y-q[1]);zoomAt((x+q[0])/2,(y+q[1])/2,b/a);cam.x-=(x-p[0])/2/cam.z;cam.y-=(y-p[1])/2/cam.z;moved=99}
    else{const dx=x-p[0],dy=y-p[1];moved+=Math.hypot(dx,dy);if(moved<5)return;cam.x-=dx/cam.z;cam.y-=dy/cam.z;vx=vx*.6+dx*.4;vy=vy*.6+dy*.4;cv.style.cursor='grabbing'}
    p[0]=x;p[1]=y;hold();re()});
  const up=e=>{if(!drag.delete(e.pointerId))return;if(e.type==='pointercancel')return;if(moved<6&&!drag.size){const h=hit(e.offsetX,e.offsetY);o.pick?.(h)}else if(!drag.size&&Math.hypot(vx,vy)>3&&!calm.matches)flyTo(cam.x-vx*7/cam.z,cam.y-vy*7/cam.z,cam.z,420,0);re()};
  cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  const hold=()=>{cam.x=Math.max(97,Math.min(121,cam.x));cam.y=Math.max(-8.5,Math.min(0,cam.y))};
  const zoomAt=(x,y,k)=>{const z=Math.max(28,Math.min(9000,cam.z*k)),f=1/cam.z-1/z;cam.x+=(x-W/2)*f;cam.y+=(y-H/2)*f;cam.z=z;hold()};
  cv.addEventListener('wheel',e=>{if(o.wheel===false&&!e.ctrlKey)return;e.preventDefault();o.touch?.();fly=null;zoomAt(e.offsetX,e.offsetY,Math.exp(-e.deltaY*(e.ctrlKey?.01:.0016)));re()},{passive:false});
  cv.addEventListener('dblclick',e=>{zoomAt(e.offsetX,e.offsetY,2);re()});
  new ResizeObserver(size).observe(el);new IntersectionObserver(e=>{seen=e[0].isIntersecting;if(seen)re()}).observe(el);document.addEventListener('visibilitychange',()=>document.hidden||re());document.fonts?.load('700 13px Over').then(re);document.fonts?.load('900 15px Over').then(re);
  const api={st,cam,re,fit,flyTo,
    set(v){Object.assign(st,v);re()},
    view(k,d){mt=k==='kl'?1:0;if(d===0)st.m=mt;if(k==='kl')fit(M.S.filter(s=>s.g&&s.lines.some(l=>st.on.has(l.s))).map(s=>s.g),d,1e4);else if(k==='east')fit([[109.6,-.9],[119.2,-7]],d);else if(k==='all')fit([[99.7,-1.2],[119.2,-6.9]],d);else fit([[100.1,-1.25],[103.9,-6.75]],d);wake()},
    get diagram(){return mt===1},
    zoom(k){const [pt,pr,pb,pl]=pad();const x=(W+pl-pr)/2,y=(H+pt-pb)/2,z=cam.z*k,f=1/cam.z-1/z;flyTo(cam.x+(x-W/2)*f,cam.y+(y-H/2)*f,z,260,0)},
    see(i,z=420){const p=target(M.S[i]),[pt,pr,pb,pl]=pad();if(!p)return;z=Math.max(z,Math.min(cam.z,4000));flyTo(p[0]-(pl-pr)/2/z,p[1]-(pt-pb)/2/z,z)},
    seeLine(l,d){if(l.kl)mt=1;else if(mt&&!l.seg[0].H)mt=0;fit(l.stops.map(i=>target(M.S[i])),d)},
    seePath(r,d){fit(r.legs.flatMap(g=>g.walk?[target(M.S[g.a]),target(M.S[g.b])]:way(M.by[g.l],g.a,g.b).flatMap(q=>mt&&q.H||q.G)),d)},
    grow(to,d,done,ease){if(calm.matches){st.T=to;re();done?.();return}anim={to,d,t:performance.now(),done,ease};wake()},
    stop(){anim=null},spot:v=>{const p=at(v);return p},
    ready:load().then(m=>{M=m;size();o.start?.(api,m);re();return m})};
  return api}
const MAJOR=new Set(['KL Sentral','Ipoh','Butterworth','Padang Besar','JB Sentral','Gemas','Kota Bharu','Tumpat','Kuala Terengganu','Kuantan Port City','Gombak ECRL','Alor Setar','Kuala Lipis','Seremban','Kluang','Gua Musang','Tanjung Aru','Kuching','Sandakan','Tawau','Miri','Taiping','Teluk Intan','Muar','Iskandar Puteri','KLIA T1']);
RailMap.load=load;RailMap.hhmm=hhmm;RailMap.long=long;window.RailMap=RailMap})();

// Makes atlas/atlas.json. Run from the repo root: node atlas/source/build.mjs
// Inputs: the GTFS snapshot (network.json), KTMB's own timetables from 1 January 2027 (ets.json and the shuttle .txt, both from its PDFs), the ECRL
// times below and our own lines. Everything the page shows comes out of this one file.
import fs from 'fs';import vm from 'vm';
const D='atlas/source/',rd=f=>fs.readFileSync(D+f,'utf8'),data=JSON.parse(rd('network.json'));
const ctx=vm.createContext({data,console,document:{},out:{}});
vm.runInContext(rd('services.js')+'\n'+rd('diagram.js').split('function setupDiagram')[0]+'\n'+rd('national.js')+`
updateServices(data,true);projects(data);fixNorth(data);out.kv=kvNetwork(data,true);out.g=nationalGraph(data,'today',false);out.ring=[circleNames,ringCoords]`,ctx);
const {kv,g,ring}=ctx.out,S=data.stations,byId=Object.fromEntries(data.lines.map(l=>[l.id,l]));

// ---- names
const FIX={'Terminal Bersepadu Gombak':'Gombak ECRL','Gombak':'Gombak LRT','Bukit Chagar':'Bukit Chagar RTS','Port Klang':'Port Klang','Kuantan Port City':'Kuantan Port City'};
const caps=n=>n.trim().replace(/\b(Klia|Utp|Kl|Klcc|Usj|Ss|Pwtc|Ukm|Upm|Ioi)\b/g,s=>s.toUpperCase()).replace(/\s*\/\s*/g,' / ').replace('SunU','SunU');
const nameOf={};for(const r of [...kv.routes,...g.routes])r.ids.forEach((id,i)=>nameOf[id]=r.names[i]);
const nm=id=>{const n=caps(nameOf[id]||S[id].n).replace(/ \(existing\)$/,'').replace(/^Kg[. ]+|^Kampung Sg\./,m=>/Sg/.test(m)?'Kampung Sungai ':'Kampung ').replace(/ Sg\./,' Sungai ').replace(/^B\./,'Bukit ').replace(/^Pdg\./,'Padang ').replace(/^Cicha/,'Chica').replace(/^Krambit/,'Kerambit').replace(/^Teluk Gunong/,'Telok Gunong');return FIX[n]||n};
const km=(a,b)=>Math.hypot((a[0]-b[0])*110.6,(a[1]-b[1])*111);
// ---- stations, merged when the name and the place agree
const ST=[],idx={};const station=id=>{if(idx[id]!==undefined)return idx[id];const n=nm(id),p=S[id].p.map(v=>+v.toFixed(5));let i=ST.findIndex(s=>s.n.toLowerCase()===n.toLowerCase()&&km(s.p,p)<6);if(i<0){i=ST.length;ST.push({n,p})}return idx[id]=i};
for(const r of kv.routes)if(r.id!=='MRT3')r.ids.forEach((id,i)=>{const s=ST[station(id)],v=kv.nodes.get(r.names[i]);s.d??=[v.x,v.y]});
const find=(n,near)=>{const a=ST.map((s,i)=>[s,i]).filter(([s])=>s.n.toLowerCase()===n.toLowerCase());if(!a.length)throw Error('no station '+n);return (near?a.sort((x,y)=>km(x[0].p,near)-km(y[0].p,near)):a)[0][1]};

// ---- lines. s: run = carrying passengers, soon = being built or officially next, plan = the 2020 national plan, idea = ours
const LINES=[],RUNS=[];
const line=(id,n,o)=>{const l={id,n,...o};LINES.push(l);return l};
const KV={'RapidKL-KJ':['LRT Kelana Jaya','LRT'],'RapidKL-AG':['LRT Ampang','LRT'],'RapidKL-PH':['LRT Sri Petaling','LRT'],'RapidKL-SA':['LRT Shah Alam','LRT'],'RapidKL-KGL':['MRT Kajang','MRT'],'RapidKL-PYL':['MRT Putrajaya','MRT'],'RapidKL-MR':['KL Monorail','Monorail'],'RapidKL-BRT':['BRT Sunway','Bus'],'KTMB-KC05_KB18':['KTM Batu Caves–Pulau Sebang','Komuter'],'KTMB-KA15_KD19':['KTM Tanjung Malim–Port Klang','Komuter'],'erl-t':['KLIA Transit','ERL'],'erl-e':['KLIA Ekspres','ERL']};
const shape=(l,stops)=>{ // cut the GTFS shape at each stop; anything else is joined stop to stop
  if(l.agency!=='Rapid KL'||!l.geometry?.[0]||l.geometry[0].length<stops.length*1.5)return null;
  const G=l.geometry[0];let at=0;const cut=stops.map(i=>{let b=at,bd=1e9;for(let k=at;k<G.length;k++){const d=km(G[k],ST[i].p);if(d<bd){bd=d;b=k}}return b});
  const fw=cut.every((c,i)=>!i||c>cut[i-1]);if(!fw)return null;
  return cut.slice(1).map((c,i)=>{const seg=G.slice(cut[i],c+1);const keep=[];for(let k=1;k<seg.length-1;k++){const q=keep.at(-1)||seg[0];if(km(q,seg[k])>.22)keep.push(seg[k].map(v=>+v.toFixed(4)))}return keep})};
for(const [id,[n,k]] of Object.entries(KV)){const l=byId[id],r=kv.routes.find(r=>r.id===id),stops=r.ids.map(station);
  let geo=shape(l,stops);if(!geo&&l.agency==='Rapid KL'&&l.geometry[1]){geo=shape({...l,geometry:[l.geometry[1]]},stops)||shape({...l,geometry:[[...l.geometry[0]].reverse()]},stops)}
  line(id,n,{k,c:l.c,s:'run',stops,geo,src:id.startsWith('erl')?['ERL','https://www.kliaekspres.com/']:id.startsWith('KTMB')?['KTMB','https://www.ktmb.com.my/train-timetable/']:['Rapid KL open data','https://developer.data.gov.my/realtime-api/gtfs-static']});
  for(const p of data.patterns.filter(p=>p.l===id))RUNS.push({l:id,s:p.s.map(station),t:p.t.map(Math.round)})}
const old=(id,n,k,c,s,o={})=>{const l=byId[id];return line(id,n,{k,c,s,stops:(o.stops||l.stops).map(station),...o.x})};

// five stops sit far off the line in KTMB's open data, so they go between their neighbours instead
const FAR=['Ulu Temiang','Kuala Gris','Kemubu','Sri Mahligai','Kampung Berkam'];
const settle=stops=>{const bad=i=>FAR.includes(ST[i].n);for(let k=1;k<stops.length-1;k++){if(!bad(stops[k]))continue;let e=k;while(bad(stops[e]))e++;const a=ST[stops[k-1]].p,b=ST[stops[e]].p;for(let q=k;q<e;q++){const f=(q-k+1)/(e-k+1);ST[stops[q]].p=[0,1].map(v=>+(a[v]+(b[v]-a[v])*f).toFixed(5));ST[stops[q]].about=1}k=e}};
// ETS: ets.json is read from KTMB's own PDFs by ets.py
const etsStops=[...byId['southETS'].stops].slice(1).reverse().map(station); // JB to Bandar Tasik Selatan
const trunk=g.routes.find(r=>r.id==='KTMB-ETS').ids;
const all=[...new Set([...etsStops,...[...trunk].reverse().map(station)])];
station('s280'); // Butterworth, off the main line
const key=n=>n.toLowerCase().replace(/^pulau sebang.*/,'pulau sebang').replace(/[^a-z]/g,'');
const near=n=>{const q=key(n),i=all.find(i=>key(ST[i].n)===q)??ST.findIndex(s=>key(s.n)===q);if(i<0)throw Error('KTMB stop '+n);return i};
const addRun=(l,no,stops,wk)=>{let prev=0,base=stops[0][1],s=[],t=[];for(const [n,m] of stops){let v=m;while(v<prev)v+=1440;prev=v;s.push(typeof n==='number'?n:near(n));t.push(v-base)}RUNS.push({l,no,s,t,at:base,...(wk?{d:wk}:{})})};
for(const r of JSON.parse(rd('ets.json')))addRun('ets',r.no,r.stops.map(([n,t])=>[n,+t.slice(0,2)*60+ +t.slice(3)]),r.wk?'567':'');
const KT=['KTMB, from 1 Jan 2027','https://www.ktmb.com.my/train-timetable/'];
const bm=station(trunk.find(i=>/Bukit Mertajam/i.test(nm(i)))),bw=find('Butterworth');
{// keep the stations ETS really calls at; the rest only bend the line
 const called=new Set(RUNS.filter(r=>r.l==='ets').flatMap(r=>r.s)),stops=all.filter(i=>called.has(i)),geo=[];for(let k=1;k<stops.length;k++)geo.push(all.slice(all.indexOf(stops[k-1])+1,all.indexOf(stops[k])).map(i=>ST[i].p));
 line('ets','ETS',{k:'Intercity',c:'#aa2761',s:'run',stops,via:geo,branch:[[bw,bm],[find('KL Sentral'),find('Subang Jaya')]],src:KT,off:1})}

// Shuttle Selatan: arrivals and departures alternate, so take one time per stop
{let cur=null,sets=[];for(const row of rd('shuttle-selatan-2027-01-01.txt').split('\n')){const no=[...row.matchAll(/\b80\d\d\b/g)];if(no.length>5){cur=no.map(m=>({no:m[0],x:m.index+2,stops:[]}));sets.push(cur)}
  const m=row.match(/^(PALOH|KLUANG|RENGGAM|LAYANG-LAYANG|KULAI|KEMPAS BARU|JB SENTRAL)\s/);if(m&&cur)for(const t of row.matchAll(/\b(\d?\d):(\d\d)\b/g)){const c=cur.reduce((a,b)=>Math.abs(b.x-t.index-2)<Math.abs(a.x-t.index-2)?b:a),n=m[1]==='RENGGAM'?'RENGAM':m[1];const v=+t[1]*60+ +t[2],l=c.stops.at(-1);if(l&&l[0]===n)l[1]=v;else c.stops.push([n,v])}}
 for(const r of sets.flat())addRun('south','S'+r.no,r.stops)}
old('south','Shuttle Selatan','Shuttle','#005c9a','run',{x:{src:KT}});
// North: one all-stop run each way is enough for travel times
old('KTMB-100_47300','KTM Padang Besar–Butterworth','Komuter','#018000','run',{x:{src:KT}});old('KTMB-100_9000','KTM Butterworth–Ipoh','Komuter','#1964B7','run',{x:{src:KT}});
for(const id of ['KTMB-100_47300','KTMB-100_9000'])for(const p of data.patterns.filter(p=>p.l===id))RUNS.push({l:id,s:p.s.map(station),t:p.t});
const shIds=g.routes.find(r=>r.id==='KTMB-SH').ids;
old('KTMB-SH','Shuttle Timuran','Shuttle','#168074','run',{stops:shIds,x:{src:KT}});
settle(LINES.at(-1).stops);
old('KTMB-ERT','Ekspres Rakyat Timuran','Intercity','#6e459f','run',{stops:data.patterns.find(p=>p.l==='KTMB-ERT').s,x:{src:KT,off:-1}});
for(const p of data.patterns.filter(p=>p.train&&/^(SH|ERT)/.test(p.train))){let T=p.times.split(' ').map(t=>+t.slice(0,2)*60+ +t.slice(2));if(p.train==='SH34')T[0]=480,T[1]=517;addRun(p.l,p.train,p.s.map((s,i)=>[station(s),T[i]]))}
old('KTMB-ST','Shuttle Tebrau','Shuttle','#16756a','run',{x:{src:KT}});for(const p of data.patterns.filter(p=>p.l==='KTMB-ST'))RUNS.push({l:p.l,s:p.s.map(station),t:p.t});
old('sabah','Sabah State Railway','Shuttle','#8f6150','run',{x:{note:'Three main stops shown. Times aren’t in the atlas yet.'}});

// ECRL, as listed on 23 December 2026. Return trains only have end times, so their middle stops mirror the same kind of train going out.
const E=byId.eastCoast.stops,EN='Gombak Bentong Temerloh Maran Paya KotaSAS Port Cherating Chukai Kemasik Dungun KT Permaisuri Jerteh Puteh KB'.split(' ');
const ecrl=old('eastCoast','ECRL','Intercity','#18579b','run',{x:{src:['JomTransit, checked 23 Dec 2026','https://jomtransit.com/guide/ecrl']}});
const hm=s=>+s.slice(0,2)*60+ +s.slice(3),out={ME32:'07:00 - - - - 08:27 - - - - - 09:54 - - - 11:00',M34:'09:05 09:29 09:53 10:25 10:55 11:08 11:26 11:41 - 12:03 12:20 12:50 - 13:38 13:51 14:09',P16:'10:35 11:13 11:40 12:06 - 12:55 13:12',M36:'13:15 13:40 14:07 14:30 15:00 15:14 - 15:44 15:54 - 16:23 16:53 17:29 17:50 - 18:15',M312:'16:32 - - 17:42 - 18:19 18:38 18:54 19:08 19:26 - 20:12 - - - 21:33',P18:'18:15 18:40 19:04 19:27 20:06 20:19 20:33',ME38:'19:45 - - - - 21:15 - - - - - 22:41 - - - 23:45'};
if(E.length!==EN.length)throw Error('ecrl');
for(const [no,row] of Object.entries(out))addRun('eastCoast',no,row.split(' ').map((t,i)=>[t,station(E[i])]).filter(x=>x[0]!=='-').map(([t,i])=>[i,hm(t)]),no==='M312'?'4567':'');
for(const [no,a,b,like,d] of [['ME31','07:00','11:00','ME32'],['M311','09:02','14:38','M312','567 1'],['M33','12:20','17:47','M34'],['M35','16:35','21:48','M36'],['ME37','19:53','23:52','ME38']]){const f=out[like].split(' ').map((t,i)=>[t,i]).filter(x=>x[0]!=='-'),T0=hm(f[0][0]),T1=hm(f.at(-1)[0]),k=(hm(b)-hm(a))/(T1-T0);
  addRun('eastCoast',no,[...f].reverse().map(([t,i])=>[station(E[i]),Math.round(hm(a)+(T1-hm(t))*k)]),d?'1567':'');RUNS.at(-1).est=1}

// ---- on the way
const W=(id,n,k,c,note,url,x={})=>old(id,n,k,c,'soon',{x:{note,src:['Source',url],...x}});
W('rts','RTS Link','RTS','#00857a','Opening planned for February 2027.','https://www.asiaone.com/malaysia/jb-singapore-rts-link-clears-key-hurdles-ahead-expected-february-2027-opening-say-anwar');
W('mutiara','Penang LRT Mutiara','LRT','#e4572e','Being built on the island. Stop positions are approximate.','https://laluanmutiara.mymrt.com.my/lrt-mutiara-line/');
W('strait','Penang LRT to the mainland','LRT','#e4572e','Planned crossing to Penang Sentral.','https://laluanmutiara.mymrt.com.my/lrt-mutiara-line/');
W('ecrlWest','ECRL to Port Klang','Intercity','#18579b','Being built. Stop positions are approximate.','https://www.ecrl.com.my/en');
W('johor','Pasir Gudang shuttle','Shuttle','#005c9a','Stopped on 1 January 2027. KTMB plans to bring it back once three new stops are ready in 2028.','https://corporate.ktmb.com.my/wp-content/uploads/2026/12/SIARAN-MEDIA-PENAMATAN-SEMENTARA-PEKHIDMATAN-SHUTTLE-SELATAN-BAGI-LALUAN-PASIR-GUDANG.pdf',{story:'pasir-gudang'});
// MRT3 only has diagram positions, so it shows on the KL diagram alone
{const [names,co]=ring,pts=co.split(' ').map(s=>s.split(',').map(Number)),stops=names.map((n,i)=>{n=n.replace(' (provisional)','');let j=ST.findIndex(s=>s.d&&s.n.toLowerCase()===n.toLowerCase());if(j<0){j=ST.length;ST.push({n,d:pts[i],only:'kl'})}return j});
 line('mrt3','MRT3 Circle Line',{k:'MRT',c:'#3a3a46',s:'soon',stops:[...stops,stops[0]],kl:1,note:'Planned loop. Some stop names are provisional, and it only shows on the KL map.'})}

// ---- the 2020 national plan
for(const [id,n] of [['hsr1','High-speed rail, KL to Johor Bahru'],['hsr2','High-speed rail, KL to Kangar'],['ecrl1','ECRL, Port Klang to Kota Bharu'],['ecrl2','ECRL, Kuantan to Johor Bahru'],['ecrl3','ECRL, Penang to Kota Bharu'],['erl2','ERL, KLIA to Melaka']])old(id,n,'Plan',byId[id].c,'plan',{x:{note:'Drawn in the National Physical Plan of 2020. A town-to-town sketch, with no stops or dates fixed.',src:['National Physical Plan 4, plan 4-15','https://myplan.planmalaysia.gov.my/admin/uploads_publication/rancangan-fizikal-negara-keempat-rfn4-bab-4---teras-1-pd3-my-31122021.pdf#page=19']}});
// ---- ours
const cut=new Set(fs.readdirSync('stops/cut').map(f=>f.replace('.webp','')));
const slug=n=>n.toLowerCase().replace(/[^a-z]+/g,'-').replace(/^-|-$/g,'');
const I={selat:['KTM Selat','ktmkbk.html#ktm','selat'],'kbk-west':['KBK West','ktmkbk.html#kbk','kbk'],'kbk-east':['KBK East','ktmkbk.html#kbk','kbk'],'kbk-branch':['KBK Semporna branch','ktmkbk.html#kbk','kbk'],'kbk-link':['KBK Tenom link','ktmkbk.html#kbk','kbk'],ipoh:['LRT Laluan Ipoh','ipoh.html','ipoh'],melaka:['Tram Melaka','melaka.html','melaka'],elmina:['LRT Elmina, purple','elmina.html','elmina'],'elmina-green':['LRT Elmina, green','elmina.html','elmina'],putrajaya:['Putrajaya Monorail','putrajaya.html','putrajaya'],bangi:['LRT Bangi–Semenyih','wishlist.html','wishlist']};
for(const [id,[n,url,ic]] of Object.entries(I)){const l=old(id,n,'Our idea',byId[id].c,'idea',{x:{url,ic}});for(const p of data.patterns.filter(p=>p.l===id))RUNS.push({l:id,s:p.s.map(station),t:p.t.map(Math.round)});
  if(/selat|kbk/.test(id))for(const i of l.stops){const q={'ayer-keroh':'ayer-keroh-hub','klia-t':'klia'}[slug(ST[i].n)]||slug(ST[i].n);if(cut.has(q))ST[i].x=q}}

// ---- short walks between stations with different names
const walk=(a,b,m,how)=>[find(a),find(b),m,...(how?[how]:[])];
const nn=n=>FIX[caps(n)]||caps(n);
const WALK=kv.walks.map(([a,b])=>walk(nn(a),nn(b),5));
WALK.push([find('Gombak LRT'),find('Gombak ECRL'),15,'feeder bus'],[find('JB Sentral'),find('Bukit Chagar RTS'),6]);
const pk=ST.findIndex(s=>/^Pelabuhan Klang$/i.test(s.n));if(pk>=0)WALK.push([pk,find('Port Klang'),8]);

const used=new Set(LINES.flatMap(l=>l.stops));ST.forEach((s,i)=>{if(!used.has(i))s.off=1});
for(const r of RUNS){if(r.s.length!==r.t.length||r.t.some((t,i)=>i&&t<r.t[i-1]))throw Error('bad run '+r.l+' '+r.no);if(r.s.some(i=>i===undefined))throw Error('run stop '+r.l)}
const o={asof:'2 January 2027',land:data.outline.map(r=>r.map(v=>+v.toFixed(3))),st:ST,lines:LINES,runs:RUNS,walk:WALK};
fs.writeFileSync('atlas/atlas.json',JSON.stringify(o));
console.log(ST.length,'stations',LINES.length,'lines',RUNS.length,'runs',(fs.statSync('atlas/atlas.json').size/1024|0)+' KB');
for(const l of LINES)console.log(l.s.padEnd(5),l.id.padEnd(16),String(l.stops.length).padStart(3),RUNS.filter(r=>r.l===l.id).length,l.geo?'shape':'',ST[l.stops[0]].n,'>',ST[l.stops.at(-1)].n);
console.log(RUNS.filter(r=>r.no==='EP9523'||r.no==='EG9562'||r.no==='ME37'||r.no==='S8001').map(r=>r.no+' '+(r.d||'daily')+' '+r.s.map((i,k)=>ST[i].n+' '+((r.at+r.t[k])/60%24|0)+':'+String((r.at+r.t[k])%60).padStart(2,0)).join(', ')).join('\n'));
console.log('weekend only',RUNS.filter(r=>r.d).map(r=>r.no).join(' '));

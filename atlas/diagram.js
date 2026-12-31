// Schematic coordinates traced from the supplied Klang Valley and MRT3 diagrams.
// Ordered by the longest stopping pattern in this atlas snapshot.
const kvLayout = {
'RapidKL-AG':'1482,608 1482,665 1482,711 1378,775 1333,833 1333,898 1276,955 1158,955 1110,955 1056,955 960,955 856,925 853,856 853,826 853,791 853,613 853,489 853,454',
'RapidKL-KJ':'553,1701 482,1701 428,1701 382,1611 382,1582 382,1549 382,1509 348,1458 348,1430 348,1390 348,1290 348,1258 348,1229 372,1200 416,1200 443,1167 443,1120 469,1091 551,1091 631,1148 714,1184 715,1149 744,1106 840,1041 862,908 1032,825 1032,798 1032,768 1032,735 1032,697 1032,671 1061,655 1181,617 1181,572 1181,520 1181,479 1181,432',
'RapidKL-PH':'567,1701 652,1701 693,1656 693,1611 693,1565 693,1522 693,1467 693,1435 693,1406 727,1338 779,1338 857,1338 929,1338 1004,1287 1158,1287 1195,1260 1195,1229 1195,1068 1158,978 1129,978 1056,978 960,978 850,931 832,847 832,830 832,791 832,613 832,489 832,465',
'RapidKL-KGL':'379,774 379,817 379,849 379,883 379,909 379,946 391,982 454,982 583,1008 631,1065 710,1065 850,1041 960,995 1014,904 1158,899 1251,899 1333,899 1371,899 1410,899 1482,967 1482,1021 1482,1074 1482,1125 1482,1182 1345,1247 1271,1298 1271,1337 1271,1378 1150,1430',
'RapidKL-PYL':'379,784 379,727 379,692 379,609 379,554 417,500 489,500 551,500 601,500 646,500 705,500 733,525 733,552 733,578 733,602 833,614 925,735 990,735 1044,735 1158,760 1158,825 1158,887 1158,955 948,1236 967,1276 1004,1276 1055,1383 1055,1404 1055,1425 1055,1445 1055,1491 1055,1515 1055,1541 1055,1564 1055,1594 1073,1612',
'RapidKL-MR':'804,1106 912,1106 953,1038 1056,978 1056,927 1056,885 1056,851 1056,826 970,802 894,765 853,633',
'RapidKL-BRT':'466,1403 510,1426 569,1426 613,1469 590,1509 496,1509 395,1509',
'RapidKL-SA':'366,946 312,996 312,1032 312,1066 312,1101 332,1290 241,1308 194,1308 159,1321 159,1351 159,1373 159,1399 159,1451 159,1486 276,1505 320,1533 320,1565 320,1598 320,1644 320,1699',
'KTMB-KC05_KB18':'716,400 750,484 750,525 750,560 750,596 750,791 750,848 750,982 744,1094 816,1139 893,1139 1125,1179 1125,1323 1125,1374 1125,1430 1125,1458 1173,1511 1224,1511 1277,1511 1331,1511 1379,1511 1426,1511 1482,1545 1482,1573 1482,1606 1482,1639 1482,1694',
'KTMB-KA15_KD19':'205,488 159,502 159,524 159,552 159,575 159,610 159,639 236,673 334,673 489,527 596,582 596,617 735,791 735,848 735,982 744,1109 745,1203 745,1224 745,1258 668,1338 609,1338 545,1338 480,1338 441,1362 362,1362 313,1383 313,1407 313,1430 273,1452 252,1487 228,1531 228,1563 228,1598 228,1631 228,1666',
'erl-t':'744,1146 1113,1323 1113,1612 1113,1660 1113,1724 1025,1724',
'erl-e':'744,1158 1100,1711 1025,1711'
};
const circleNames='Bukit Kiara Selatan|Bukit Kiara (provisional)|Sri Hartamas|Mont Kiara|Bukit Segambut|Taman Sri Sinar|Dutamas|Jalan Kuching|Titiwangsa|Kampung Puah|Jalan Langkawi|Danau Kota|Setapak|Rejang|Setiawangsa|AU2|Taman Hillview|Tasik Ampang|Kampung Pandan|Pandan Indah|Taman Kencana|Taman Cheras|Taman Midah|Jalan Yaacob Latif|Sri Permaisuri|Salak Selatan|Salak Jaya (provisional)|Kuchai|Jalan Klang Lama|Pantai Dalam|Pantai Permai|Universiti|UM'.split('|');
const ringCoords='488,977 488,938 488,896 494,849 505,809 522,769 551,729 611,674 843,622 885,622 942,622 989,622 1032,622 1081,622 1181,628 1240,647 1285,672 1315,695 1343,723 1375,765 1395,821 1404,847 1410,889 1410,987 1387,1077 1195,1240 1025,1248 948,1248 851,1248 745,1248 624,1207 528,1109 500,1046';
function kvNetwork(data,ring){
 const nodes=new Map(),routes=[],walks=[];
 const aliases={'Bandar Tasek (S)':'Bandar Tasik Selatan','Sungai Buluh':'Sungai Buloh','Pel. Klang (S)':'Pelabuhan Klang','Midvalley':'Mid Valley'};
 function addRoute(line,coords,names,ids=[]){
   const points=coords.split(' ').map(s=>s.split(',').map(Number));
   if(points.length!==names.length)throw Error(line.id+' layout mismatch');
   const route={...line,names,ids};
   routes.push(route);
   names.forEach((name,i)=>{
     const [x,y]=points[i];
     if(!nodes.has(name))nodes.set(name,{name,x,y,lines:[],rides:[],walks:[]});
     nodes.get(name).lines.push(route);
   });
 }
 function rides(names,t,line){
   names.forEach((name,i)=>{
     for(let j=i+1;j<names.length;j++)nodes.get(name).rides.push({to:names[j],min:t[j]-t[i],line});
   });
 }
 for(const [id,coords] of Object.entries(kvLayout)){
   const line=data.lines.find(l=>l.id===id);
   const patterns=data.patterns.filter(p=>p.l===id).sort((a,b)=>b.s.length-a.s.length);
   const label=s=>{
     const n=data.stations[s].n.split(' - ')[0].trim().replace(/\b(Klcc|Kl|Usj|Ss|Pwtc|Klia|Ukm|Upm|Ioi)\b/g,x=>x.toUpperCase());
     return id.startsWith('KTMB')&&['Sentul','Salak Selatan'].includes(n)?n+' (KTM)':aliases[n]||n;
   };
   const ids=patterns[0].s;
   addRoute(line,coords,ids.map(label),ids);
   patterns.forEach(p=>rides(p.s.map(label),p.t,id));
 }
 if(ring){
   addRoute({id:'MRT3',n:'MRT3 · proposed',c:'#292936'},ringCoords,circleNames);
   for(const seq of [circleNames,[...circleNames].reverse()]){
     const loop=seq.concat(seq);
     rides(loop,loop.map((_,i)=>i*2.5),'MRT3');
   }
 }
 for(const [a,b] of [['Muzium Negara','KL Sentral'],['Plaza Rakyat','Merdeka'],['Setia Jaya','Sunway-Setia Jaya'],['Bank Negara','Bandaraya'],['Putra','PWTC'],['Kepong Sentral','Sri Damansara Timur'],['Glenmarie','Glenmarie 2'],['Dang Wangi','Bukit Nanas']]){
   nodes.get(a).walks.push(b);nodes.get(b).walks.push(a);walks.push([a,b]);
 }
 return {nodes,routes,walks};
}
function kvReach(nodes,start,timed){
 const dist=new Map([[start,0]]),pending=new Set([start]),direct=new Set();
 while(pending.size){
   let a;
   for(const k of pending)if(a===undefined||dist.get(k)<dist.get(a))a=k;
   pending.delete(a);
   function relax(b,m){
     if(m<(dist.get(b)??Infinity)){dist.set(b,m);if(timed)pending.add(b)}
   }
   for(const r of nodes.get(a).rides){
     if(a===start)direct.add(r.line);
     relax(r.to,dist.get(a)+r.min+(a===start?0:8));
   }
   if(timed)for(const b of nodes.get(a).walks)relax(b,dist.get(a)+5);
 }
 return {dist,direct};
}
function setupDiagram(data,openLine){
 const $=id=>document.getElementById(id),svg=$('diagram');
 let graph,start,timed=false,cx=905,cy=910,scale=1.14,moved=false;
 function view(){
   const w=svg.clientWidth/scale,h=svg.clientHeight/scale;
   cx=Math.max(100,Math.min(1530,cx));cy=Math.max(360,Math.min(1740,cy));
   svg.setAttribute('viewBox',[cx-w/2,cy-h/2,w,h].join(' '));
   svg.classList.toggle('far',scale<.8);
 }
 function zoom(z){scale=Math.max(.15,Math.min(5,z));view()}
 $('centre').onclick=()=>{cx=910;cy=910;zoom(1.18)};
 $('whole').onclick=()=>{cx=810;cy=1050;zoom(Math.min(svg.clientWidth/1650,svg.clientHeight/1500))};
 $('plus').onclick=()=>zoom(scale*1.45);$('minus').onclick=()=>zoom(scale/1.45);
 new ResizeObserver(view).observe(svg);
 const pointers=new Map();
 svg.onpointerdown=e=>{if(!pointers.size)moved=false;pointers.set(e.pointerId,[e.clientX,e.clientY])};
 svg.onpointermove=e=>{
   const p=pointers.get(e.pointerId);if(!p)return;
   const x=e.clientX,y=e.clientY,dx=x-p[0],dy=y-p[1];
   if(!moved&&Math.hypot(dx,dy)<4)return;
   moved=true;svg.setPointerCapture(e.pointerId);
   const q=[...pointers.values()].find(a=>a!==p);
   if(q)zoom(scale*Math.hypot(x-q[0],y-q[1])/Math.max(1,Math.hypot(p[0]-q[0],p[1]-q[1])));
   else{cx-=dx/scale;cy-=dy/scale;view()}
   pointers.set(e.pointerId,[x,y]);
 };
 svg.onpointerup=svg.onpointercancel=e=>pointers.delete(e.pointerId);
 svg.addEventListener('wheel',e=>{e.preventDefault();zoom(scale*Math.exp(-e.deltaY*.002))},{passive:false});
 function select(n,focus=false){
   start=n;const node=graph.nodes.get(n);
   if(node&&focus){cx=node.x;cy=node.y;zoom(Math.max(scale,1.35))}
   $('kvFind').value=n||'';paint();
 }
 function paint(){
   const {nodes,segments}=graph,source=nodes.get(start),max=+$('duration').value;
   const {dist,direct}=source?kvReach(nodes,start,timed):{};
   const active=n=>!source||dist.has(n)&&(!timed||dist.get(n)<=max);
   let count=0;
   nodes.forEach(v=>{
     const on=active(v.name);if(on)count++;
     v.el.classList.toggle('dim',!on);v.el.classList.toggle('chosen',v===source);
     v.tip.textContent=v.name+(source&&on?' · '+Math.round(dist.get(v.name))+' min':'');
   });
   for(const [e,a,b,l] of segments)e.classList.toggle('dim',!!source&&(!active(a)||!active(b)||!timed&&!direct.has(l)));
   $('kvModes').hidden=$('clearKV').hidden=!source;
   $('kvTitle').textContent=start||'Pick any station';
   $('kvInfo').textContent=source?(count-1)+(timed?' stops within ~'+max+' min':' direct destinations'):'Tap a dot or name to see direct connections.';
   $('duration').hidden=!timed;
   $('noChange').setAttribute('aria-pressed',!timed);$('byTime').setAttribute('aria-pressed',timed);
   $('badges').replaceChildren();
   if(source)for(const l of source.lines){
     const b=document.createElement(l.ids.length?'button':'span');
     b.textContent=l.n.replace(' Line','');b.style.borderLeft='4px solid '+l.c;
     if(l.ids.length)b.onclick=()=>openLine(l.id,l.ids[l.names.indexOf(start)]);
     $('badges').append(b);
   }
 }
 function draw(){
   graph=kvNetwork(data,$('ring').checked);
   const {nodes,routes,walks}=graph;graph.segments=[];
   svg.replaceChildren();$('kvOptions').replaceChildren();
   function el(tag,attrs,parent=svg){
     const e=document.createElementNS('http://www.w3.org/2000/svg',tag);
     for(const k in attrs)e.setAttribute(k,attrs[k]);parent.append(e);return e;
   }
   function segment(a,b,l){
     const p=nodes.get(a),q=nodes.get(b),dx=q.x-p.x,dy=q.y-p.y;
     const step=Math.min(Math.abs(dx),Math.abs(dy));
     const mid=Math.abs(dx)>Math.abs(dy)?[q.x-Math.sign(dx)*step,p.y]:[p.x,q.y-Math.sign(dy)*step];
     const ring=l?.id==='MRT3',offset=l?.id==='RapidKL-PH'&&p.lines.some(v=>v.id==='RapidKL-AG')?5:l?.id==='KTMB-KA15_KD19'&&p.lines.some(v=>v.id==='KTMB-KC05_KB18')?-5:0;
     const e=el('path',{d:'M'+p.x+' '+p.y+(ring||!l?'':' L'+mid.join(' '))+' L'+q.x+' '+q.y,transform:'translate('+offset+' '+offset+')',fill:'none',stroke:l?.c||'#929b9f','stroke-width':ring?6:l?4:2,'stroke-linecap':'round','stroke-linejoin':'round','stroke-dasharray':ring?'7 5':l?'none':'3 4'});
     graph.segments.push([e,a,b,l?.id]);
   }
   walks.forEach(([a,b])=>segment(a,b));
   for(const l of routes){
     const ns=l.names;
     for(let i=1;i<ns.length;i++)segment(ns[i-1],ns[i],l);
     if(l.id==='MRT3')segment(ns.at(-1),ns[0],l);
   }
   const boxes=[...nodes.values()].map(({x,y})=>[x-7,y-7,x+7,y+7]);
   const ctx=document.createElement('canvas').getContext('2d');
   for(const v of [...nodes.values()].sort((a,b)=>b.lines.length-a.lines.length)){
     const {x,y,name,lines}=v,hub=lines.length>1,major=hub||lines.some(l=>l.names[0]===name||l.names.at(-1)===name);
     $('kvOptions').append(new Option(name,name));
     const g=v.el=el('g',{class:major?'node major':'node',role:'button',tabindex:0,'aria-label':name});
     v.tip=el('title',{},g);
     el('circle',{cx:x,cy:y,r:11,fill:'transparent'},g);
     el('circle',{cx:x,cy:y,r:hub?6:3.7,stroke:hub?'#193347':lines[0].c,'stroke-width':2.4,fill:'white',class:'dot'},g);
     ctx.font=(major?'bold 12':'11')+'px Arial';
     const w=ctx.measureText(name).width+5;
     let pos;
     for(const gap of [11,25,40,56,73]){
       pos=[[x+gap,y],[x-gap-w,y],[x-w/2,y-gap-4],[x-w/2,y+gap+4],[x+9,y-gap-4],[x-9-w,y+gap+4],[x+9,y+gap+4],[x-9-w,y-gap-4]].find(([a,b])=>a>0&&a+w<1630&&!boxes.some(([l,t,r,d])=>a<r&&a+w>l&&b+8>t&&b-8<d));
       if(pos)break;
     }
     const [a,b]=pos||[x+10,y];boxes.push([a,b-8,a+w,b+8]);
     if(Math.hypot(Math.max(0,a-x,x-a-w),y-b)>21)el('line',{x1:x,y1:y,x2:Math.max(a,Math.min(x,a+w)),y2:b,stroke:'#839298'},g);
     el('text',{x:a+2,y:b+4},g).textContent=name;
     g.onclick=()=>{if(!moved)select(name,scale<.8)};
     g.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();select(name,true)}};
   }
   if(!nodes.has(start))start=null;paint();view();
 }
 $('ring').onchange=draw;$('clearKV').onclick=()=>select(null);
 $('kvFind').oninput=e=>{const n=[...graph.nodes.keys()].find(k=>k.toLowerCase()===e.target.value.toLowerCase());if(n)select(n,true);else if(!e.target.value)select(null)};
 $('duration').oninput=paint;$('byTime').onclick=()=>{timed=true;paint()};$('noChange').onclick=()=>{timed=false;paint()};
 draw();
}

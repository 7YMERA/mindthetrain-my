// Coordinates are diagram units, never station locations. Shared IDs anchor transfers.
const column=(x,y,step,n)=>Array.from({length:n},(_,i)=>[x,y+step*i]);
const row=(x,y,step,n)=>Array.from({length:n},(_,i)=>[x+step*i,y]);
const layouts={
 plan:{
  hsr1:[[550,810],[550,870],[550,930],[610,990],[690,1070],[780,1160],[960,1160]],
  hsr2:[[550,810],[470,730],[470,570],[470,490],[470,420]],
  ecrl1:[[290,770],[350,710],[600,710],[670,780],[745,780],[805,780],[870,780],[960,780],...column(960,741,-39,9)],
  ecrl2:[[960,780],...column(960,850,62,5),[960,1160]],
  ecrl3:[[470,570],[550,490],[630,490],[710,490],[790,490],[870,490],[960,429]],
  erl2:[[395,990],[610,990]]
 },
 imagine:{
  selat:column(300,410,32,26),
  ipoh:column(590,410,29,9),
  elmina:column(830,410,33,8),
  'elmina-green':[[830,542],[930,542],[1000,612],[1000,668]],
  putrajaya:column(610,750,29,8),
  bangi:[[610,750],[780,750],...column(840,810,31,5)],
  melaka:[[300,954],...column(438,1000,32,6)],
  'kbk-west':column(1260,850,-44,10),
  'kbk-link':[[1260,498],[1430,498]],
  'kbk-east':column(1430,498,53,8),
  'kbk-branch':[[1430,657],[1550,777]]
 }
};
function fixNorth(data){
 const S=data.stations;
 S.s186.n='Alor Setar';S.s190.n='Bukit Ketri';
 // The old Ipoh pattern duplicated Padang Besar. Representative July KTMB runs.
 for(const [id,stops,fwd,rev] of [
 ['KTMB-100_47300','280 171 172 194 195 197 185 186 287 188 189 190 166',[0,7,11,23,34,47,57,68,73,86,92,99,111],[0,12,19,25,38,43,54,64,77,88,100,104,111]],
 ['KTMB-100_9000','280 171 172 181 178 179 180 183 184 173 174 175 177',[0,7,11,19,27,31,39,60,64,77,83,95,116],[0,21,34,40,52,56,77,85,89,97,105,109,116]]
 ]){
  const l=data.lines.find(l=>l.id===id),s=stops.split(' ').map(i=>'s'+i);
  l.stops=s;l.geometry=[s.map(k=>S[k].p)];l.source='KTMB · 24/07/2026 sample';
  l.link='https://www.ktmb.com.my/wp-content/uploads/2026/11/Jadual-Komuter-Utara-24-Jul-2026.pdf';
  data.patterns=data.patterns.filter(p=>p.l!==id);
  data.patterns.push({l:id,s,t:fwd},{l:id,s:[...s].reverse(),t:rev});
 }
}
function nationalGraph(data,scene,ring){
 const today=scene==='today',graph=today?kvNetwork(data,ring):{nodes:new Map(),routes:[],walks:[]};
 const {nodes,routes}=graph,keys=new Map(),lines=Object.fromEntries(data.lines.map(l=>[l.id,l]));
 const patterns=id=>data.patterns.filter(p=>p.l===id);
 for(const l of routes)l.ids.forEach((k,i)=>keys.set(k,l.names[i]));
 function add(id,points,ids=lines[id].stops,color){
  const l=lines[id],names=ids.map(k=>keys.get(k)||(k==='ecrlWest0'?'Terminal Bersepadu Gombak':data.stations[k].n).replace(/\b(Klia|Utp)\b/g,s=>s.toUpperCase()));
  const route={...l,names,ids,c:color||l.c};
  routes.push(route);
  names.forEach((name,i)=>{
   keys.set(ids[i],name);
   if(!nodes.has(name)){
    if(!points[i])throw Error(id+name);const [x,y]=points[i];
    nodes.set(name,{name,x,y,lines:[],rides:[],walks:[]});
   }
   const node=nodes.get(name);
   if(!node.lines.some(r=>r.id===id))node.lines.push(route);
  });
  return route;
 }
 if(!today){
  for(const [id,pts] of Object.entries(layouts[scene]))add(id,pts);
 }else{
  const north=patterns('KTMB-ETS').find(p=>p.s[0]==='s166').s;
  const via=patterns('KTMB-ETS').find(p=>p.s[0]==='s280').s;
  const trunk=[...north];trunk.splice(trunk.indexOf('s181'),0,'s172');
  add('KTMB-ETS',column(205,-600,34,32),trunk,'#aa2761');
  add('KTMB-ETS',[[-70,-226],[60,-226]],via.slice(0,4),'#aa2761');
  add('KTMB-100_47300',[]);add('KTMB-100_9000',[]);
  add('mutiara',column(-485,180,-32,20));
  add('strait',[null,[-210,-396]]);
  add('southETS',column(1482,1560,32,17),undefined,'#aa2761');
  add('south',[]);if(lines.branch)add('branch',[null,[2090,2040]]);
  add('KTMB-ST',[[1482,2180],null],undefined,'#16756a');
  add('rts',[[1330,2052],[1330,2180]]);
  add('johor',[[1482,2040],[1640,2040],[1800,2040],[1960,2040],[2090,2040]]);
  add('sabah',column(2800,590,160,3));
  add('eastCoast',[[1720,1310],...column(2350,1250,-87,15)]);
  add('ecrlWest',[[1720,1310],[1650,1380],[1650,1500],[1650,1560],[1650,1620]]);
  // Use the union of stopping patterns in geographical order, including short workings.
  const sh='338 337 336 279 331 330 329 328 327 341 340 339 321 295 335 334 333 332 293 292 291 290 289 288 265 326 325 324 323 322 294 261 260 259 320 319 318 317 316 315 314 264 263 262 311 310 309 308 207 203 202 201 200 199 198 313 312 304 303 302 301 300 299 206 205 204 278 298 297 296 242'.split(' ').map(i=>'s'+i).filter(k=>lines['KTMB-SH'].stops.includes(k));
  add('KTMB-SH',column(1950,80,31,sh.length),sh,'#168074');
  add('KTMB-ERT',[],patterns('KTMB-ERT')[0].s,'#6e459f');
  graph.spine=[...lines.southETS.stops].reverse().concat(trunk.slice(0,-1).reverse()).map(id=>keys.get(id));
 }
 const base=new Set(Object.keys(kvLayout));
 for(const p of data.patterns){
  if(base.has(p.l)||lines[p.l].group!==scene)continue;
  p.s.forEach((id,i)=>{
   for(let j=i+1;j<p.s.length;j++)nodes.get(keys.get(id)).rides.push({to:keys.get(p.s[j]),min:p.t[j]-p.t[i],line:p.l});
  });
 }
 return graph;
}

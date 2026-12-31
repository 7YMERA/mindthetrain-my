// KTMB timetable snapshot collected 31 Dec 2026. Station keys refer to network.json.
const eastRuns=[
["SH52",["s320","s259","s261","s294","s322","s323","s324","s325","s326","s265","s288","s289","s290","s291","s292","s293","s332","s333","s334","s335","s295","s321","s339","s340","s341","s327","s328","s329","s330","s331","s279","s336","s337","s338"],"0815 0830 0846 0852 0900 0918 0922 0932 0943 0949 0955 0959 1006 1022 1043 1051 1104 1116 1129 1141 1156 1205 1214 1228 1243 1253 1257 1303 1309 1317 1325 1332 1342 1350"],
["SH56",["s291","s292","s293","s332","s333","s334","s335","s295","s321","s339","s340","s341","s327","s328","s329","s330","s331","s279","s336","s337","s338"],"1500 1521 1529 1542 1554 1607 1619 1634 1643 1652 1706 1721 1731 1735 1741 1747 1755 1803 1810 1819 1826"],
["SH58",["s320","s322","s323","s290","s291","s293","s335","s321","s340","s341","s331","s336","s338"],"1440 1522 1537 1620 1636 1704 1748 1813 1835 1850 1920 1934 1950"],
["SH60",["s207","s308","s310","s311","s263","s264","s314","s316","s317","s318","s320","s259","s261","s322","s323","s324","s325","s288","s290","s291","s292","s293","s332","s333","s334","s335","s321","s340","s341","s329","s331","s336","s338"],"1540 1549 1558 1605 1613 1621 1630 1650 1656 1702 1725 1740 1756 1809 1827 1831 1841 1902 1912 1922 2026 2034 2047 2059 2112 2124 2147 2208 2244 2302 2315 2329 2345"],
["SH50",["s207","s308","s310","s311","s263","s264","s314","s316","s317","s318","s320"],"0630 0639 0648 0655 0703 0711 0720 0740 0746 0752 0811"],
["SH34",["s242","s298","s204","s206","s300","s301","s304","s312","s198","s201","s203","s207"],"0740 0816 0915 0931 0942 1005 1101 1113 1129 1149 1200 1225"],
["SH38",["s242","s298","s204","s206","s300","s301","s304","s312","s198","s201","s203","s207"],"1530 1607 1645 1701 1712 1735 1826 1838 1854 1914 1925 1950"],
["SH51",["s338","s336","s279","s331","s329","s327","s341","s340","s321","s295","s335","s334","s333","s332","s293","s292","s291","s290","s289","s288","s265","s326","s325","s324","s323","s322","s294","s261","s259","s320","s318","s317","s316","s314","s264","s263","s311","s310","s308","s207"],"0350 0406 0413 0421 0434 0443 0453 0508 0530 0539 0554 0606 0619 0631 0644 0652 0712 0811 0818 0822 0828 0834 0845 0855 0858 0943 0951 0957 1013 1029 1049 1055 1101 1121 1130 1138 1146 1153 1202 1210"],
["SH53",["s338","s336","s331","s341","s340","s321","s335","s293","s292","s291","s290","s323","s322","s320"],"0635 0651 0705 0735 0750 0811 0957 1041 1108 1128 1142 1225 1240 1321"],
["SH55",["s338","s336","s279","s331","s329","s327","s341","s340","s321","s295","s335","s334","s333","s332","s293","s292","s291"],"1035 1050 1118 1126 1139 1148 1158 1212 1253 1302 1317 1329 1342 1354 1407 1415 1435"],
["SH57",["s338","s337","s336","s279","s331","s330","s329","s328","s327","s341","s340","s339","s321","s295","s335","s334","s333","s332","s293","s292","s291","s290","s289","s288","s265","s326","s325","s324","s323","s322","s294","s261","s259","s320"],"1600 1608 1617 1624 1632 1640 1646 1652 1656 1705 1740 1754 1802 1829 1844 1855 1908 1918 1931 1939 2010 2021 2028 2032 2038 2043 2055 2105 2109 2127 2135 2141 2157 2211"],
["SH59",["s320","s318","s317","s316","s314","s264","s263","s311","s310","s308","s207"],"2215 2235 2241 2247 2307 2316 2324 2332 2339 2348 2356"],
["SH35",["s207","s203","s201","s198","s312","s304","s301","s300","s206","s204","s298","s242"],"0830 0853 0904 0925 0940 0953 1022 1046 1058 1113 1151 1230"],
["SH39",["s207","s203","s201","s198","s312","s304","s301","s300","s206","s204","s298","s242"],"1600 1623 1634 1655 1710 1723 1752 1816 1828 1843 1921 2000"],
["ERT26",["s196","s257","s255","s250","s244","s242","s298","s204","s206","s301","s304","s198","s203","s207","s317","s320","s291","s321","s341","s331","s336","s338"],"1930 1946 2011 2102 2217 2255 2336 0014 0032 0108 0138 0206 0239 0315 0449 0518 0727 0925 1018 1051 1107 1125"],
["ERT27",["s338","s336","s331","s341","s321","s291","s320","s317","s207","s203","s198","s304","s301","s206","s204","s298","s242","s244","s250","s255","s257","s196"],"2055 2115 2131 2204 2257 0054 0302 0330 0458 0525 0558 0627 0657 0733 0750 0828 0918 0943 1058 1159 1224 1240"]
];
function updateServices(data,january){
 const {lines,stations:S}=data;
 // These KTM stops were conflated with unrelated LRT stations in the base snapshot.
 const kc='KTMB-KC05_KB18';
 for(const [old,key,n,p] of [['s16','sentulK','Sentul (KTM)',[3.182,101.688]],['s69','salakK','Salak Selatan (KTM)',[3.098,101.705]]]){
   S[key]={n,p};
   const replace=ids=>ids.map(s=>s===old?key:s);
   const rail=lines.find(l=>l.id===kc);rail.stops=replace(rail.stops);
   for(const run of data.patterns)if(run.l===kc)run.s=replace(run.s);
 }
 S.s196.n='JB Sentral'; S.s257.n='Kempas Baru';
 const south=['s249','s250','s252','s253','s255','s257','s196'];
 const branch=['s257','s450'];
 const runs=eastRuns.map(([train,s,t])=>[train,s,train==='ERT27'&&january?t.slice(0,75)+'0827 0935 1000 1115 1219 1244 1300':t]);
 const shuttle=january?['0330 0356 0418 0432 0456 0522 0537','0620 0637 0703 0727 0741 0811 0836']:['0355 0421 0437 0450 0513 0537 0552','0625 0640 0704 0727 0740 0804 0827'];
 runs.push(['8001',south,shuttle[0]],['8004',[...south].reverse(),shuttle[1]]);
 if(!january)runs.push(['8101',branch,'0520 0600'],['8104',[...branch].reverse(),'0630 0710']);
 data.patterns=data.patterns.filter(p=>!['KTMB-SH','KTMB-ERT'].includes(p.l));
 const date=january?'01/01/2027':'31/12/2026';
 lines.push({id:'south',n:'Shuttle Selatan · Paloh – JB Sentral',agency:'KTMB',group:'today',c:'#005c9a'});
 if(!january)lines.push({id:'branch',n:'Shuttle Selatan · Kempas Baru – Pasir Gudang',agency:'KTMB',group:'today',c:'#ac6200'});
 for(const [train,s,times] of runs){
   const l=train.startsWith('ERT')?'KTMB-ERT':train.startsWith('SH')?'KTMB-SH':train.startsWith('81')?'branch':'south';
   const minutes=times.split(' ').map(t=>Number(t.slice(0,2))*60+Number(t.slice(2)));
   const t=minutes.map(m=>(1440+m-minutes[0])%1440);
   data.patterns.push({l,s,t,train,times});
 }
 for(const id of ['KTMB-ERT','KTMB-SH','south','branch']){
   const l=lines.find(l=>l.id===id);if(!l)continue;
   const ps=data.patterns.filter(p=>p.l===id);
   l.stops=[...new Set(ps.flatMap(p=>p.s))];
   l.source='KTMB · gathered 31/12/2026';
   l.note='Timetable snapshot '+date+(id==='south'?' · representative runs only':'');
   if(!l.geometry)l.geometry=[ps[0].s.map(s=>S[s].p)];
   if(id==='KTMB-SH')l.n='Shuttle Timuran · Gemas – Kuala Lipis – Tumpat';
 }
}
// Approximate locality centres, for orientation only. No service patterns for works.
function projects(data){
 function add(id,n,status,link,places){
   const stops=places.map(([n,lat,lon],i)=>{
     const key=id+i;data.stations[key]={n,p:[lat,lon]};return key;
   });
   data.lines.push({id,n,c:'#b45417',group:'today',agency:status,source:link,link,status,stops,geometry:[stops.map(k=>data.stations[k].p)]});
 }
 const pen='https://laluanmutiara.mymrt.com.my/lrt-mutiara-line/';
 add('mutiara','Penang LRT Mutiara · Island','Under construction',pen,[
 ['PSR-A',5.265,100.27],['Permatang Damar Laut',5.277,100.279],['Penang International Airport',5.295,100.276],['Sungai Tiram',5.302,100.279],['FIZ South',5.306,100.288],['FIZ North',5.319,100.292],['Jalan Tengah',5.326,100.285],['SPICE',5.329,100.28],['Bukit Jambul',5.336,100.29],['Sungai Nibong',5.344,100.301],['Sungai Dua',5.35,100.303],['Batu Uban',5.355,100.313],['Jalan Universiti',5.362,100.313],['Gelugor',5.371,100.315],['Penang Waterfront',5.38,100.32],['East Jelutong',5.39,100.325],['Sungai Pinang',5.399,100.328],['Bandar Sri Pinang',5.403,100.333],['Macallum',5.409,100.332],['KOMTAR',5.414,100.33]]);
 add('strait','Mutiara · Mainland extension','Planned link',pen,[['Macallum',5.409,100.332],['Penang Sentral',5.394,100.365]]);
 add('johor','Shuttle Selatan · Additional stops','Planned · target 2028','https://corporate.ktmb.com.my/wp-content/uploads/2026/12/SIARAN-MEDIA-PENAMATAN-SEMENTARA-PEKHIDMATAN-SHUTTLE-SELATAN-BAGI-LALUAN-PASIR-GUDANG.pdf',[['Kempas Baru (existing)',1.535744,103.721801],['Taman Daya',1.55,103.76],['Bandar Baru Sri Alam',1.503,103.87],['Pasir Putih',1.446,103.94],['Pasir Gudang (existing)',1.47,103.90]]);
 add('rts','RTS Link · Johor – Singapore','Pre-opening','https://rtslink.mymrt.com.my/',[['Bukit Chagar',1.467,103.766],['Woodlands North',1.448,103.785]]);
 add('eastCoast','ECRL · Gombak – Kota Bharu','Published corridor · no timetable model','https://www.ecrl.com.my/en',[['Terminal Bersepadu Gombak',3.23,101.72],['Bentong',3.52,101.91],['Temerloh',3.45,102.42],['Maran',3.59,102.77],['Paya Besar',3.74,103.18],['KotaSAS',3.88,103.27],['Kuantan Port City',3.98,103.39],['Cherating',4.13,103.39],['Chukai',4.24,103.4],['Kemasik',4.43,103.45],['Dungun',4.76,103.4],['Kuala Terengganu',5.31,103.1],['Bandar Permaisuri',5.52,102.76],['Jerteh',5.74,102.49],['Pasir Puteh',5.83,102.4],['Kota Bharu',6.09,102.24]]);
 delete data.lines.at(-1).status;data.lines.at(-1).c='#18579b';
 const southStops=['s128','s229','s97','s236','s238','batangMelaka','s242','s244','s247','s248','s249','s250','s252','s253','s255','s257','s196'];
 data.stations.batangMelaka={n:'Batang Melaka',p:[2.45,102.43]};
 data.lines.find(l=>l.id==='KTMB-ETS').n='ETS · Northern snapshot';
 data.lines.push({id:'southETS',n:'ETS · KL Sentral – JB Sentral',agency:'KTMB · corridor only',group:'today',c:'#394099',stops:southStops,geometry:[southStops.map(k=>data.stations[k].p)],link:'https://www.ktmb.com.my/train-timetable/',source:'KTMB · gathered 31/12/2026'});
 add('ecrlWest','ECRL · Gombak – Port Klang','Under construction · selected places','https://www.ecrl.com.my/en',[['Gombak',3.23,101.72],['Serendah',3.36,101.61],['Puncak Alam',3.23,101.43],['Kapar',3.14,101.38],['Port Klang',3,101.39]]);
}
const trainPhotos={
 south:['12/KSL-01-hero.jpg','komuter-selatan','Shuttle Selatan at the platform'],
 'KTMB-SH':['07/shuttle-timuran1.webp','shuttle-timuran','Shuttle Timuran carriage'],
 'KTMB-ERT':['12/ERT-01-hero.webp','ekspres-rakyat-timuran','Ekspres Rakyat Timuran locomotive'],
 'KTMB-ST':['07/shuttle-tebrau1.webp','shuttle-tebrau','Shuttle Tebrau carriage'],
 'KTMB-ETS':['12/ETSP-01-hero-v3.webp','ets-platinum','ETS Platinum'],
 'KTMB-KC05_KB18':['07/ktm-komuter-train-kl-sentral-1.webp','komuter-lembah-klang','KTM Komuter']
};
trainPhotos.branch=trainPhotos.south;
trainPhotos['KTMB-KA15_KD19']=trainPhotos['KTMB-KC05_KB18'];
function photo(el,id){
 const p=trainPhotos[id];el.replaceChildren();el.hidden=!p;if(!p)return;
 const a=document.createElement('a'),img=new Image();
 a.href='https://www.ktmb.com.my/'+p[1]+'/';a.target='_blank';a.rel='noopener';
 img.alt=p[2];img.loading='lazy';img.onerror=()=>img.remove();
 img.src='https://www.ktmb.com.my/wp-content/uploads/2026/'+p[0];
 a.append(img,p[2]+' · KTMB ↗');el.append(a);
}

trainPhotos.southETS=trainPhotos['KTMB-ETS'];

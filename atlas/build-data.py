import csv,io,json,zipfile,math,statistics,re
from collections import defaultdict
from pathlib import Path
ROOT=Path(__file__).parent
src=ROOT/'source'
data=json.loads((src/'concepts.json').read_text())
stations={};lines=[];patterns=[];names=defaultdict(list)
def norm(s):return re.sub('[^a-z0-9]','',s.lower())
def km(a,b):return 111.2*math.hypot(a[0]-b[0],(a[1]-b[1])*math.cos(math.radians((a[0]+b[0])/2)))
def station(n,lat,lon,id=None,merge=True):
 n=n.title() if n.isupper() else n
 aliases={'klia':'kliat1','pelabuhanklang':'portklang','putrajayaandcyberjaya':'putrajayasentral','putrajayacyberjaya':'putrajayasentral','klcentral':'klsentral','ayerkerohhub':'ayerkeroh'}
 key=aliases.get(norm(n),norm(n))
 if merge:
  for i in names[key]:
   if km((lat,lon),stations[i]['p'])<1.0:return i
 id=id or 's'+str(len(stations));stations[id]={'n':n,'p':[round(lat,6),round(lon,6)]};names[key].append(id);return id
def secs(t):
 try:
  h,m,s=map(int,t.split(':'));return h*3600+m*60+s
 except:return None
def read(z,f):
 if f+'.txt' not in z.namelist():return []
 return list(csv.DictReader(io.StringIO(z.read(f+'.txt').decode('utf-8-sig',errors='replace'))))
for fn,agency in [('gtfs_static_prasarana_rail_kl.zip','Rapid KL'),('gtfs_static_ktmb.zip','KTMB')]:
 z=zipfile.ZipFile(src/fn); ss={};trips={t['trip_id']:t for t in read(z,'trips')};rts=read(z,'routes'); times=defaultdict(list);shapes=defaultdict(list)
 for r in read(z,'stops'):
  try:ss[r['stop_id']]=station(r['stop_name'],float(r['stop_lat']),float(r['stop_lon']))
  except:continue
 for r in read(z,'stop_times'):
  if r['stop_id'] in ss:times[r['trip_id']].append(r)
 for r in read(z,'shapes'):shapes[r['shape_id']].append((int(r['shape_pt_sequence']),float(r['shape_pt_lat']),float(r['shape_pt_lon'])))
 for r in rts:
  rid=r['route_id'];id=agency.replace(' ','')+'-'+rid; pp=defaultdict(list); geom=[]; seen=set();used=set()
  for tid,t in trips.items():
   if t['route_id']!=rid:continue
   arr=sorted(times[tid],key=lambda a:int(a['stop_sequence']));st=[];dt=[]
   for a in arr:
    si=ss[a['stop_id']];tm=secs(a['arrival_time'])
    if tm is None or (st and st[-1]==si):continue
    if dt and tm<dt[-1]:tm+=86400
    st.append(si);dt.append(tm)
   if len(st)<2:continue
   offsets=[round((q-dt[0])/60,2) for q in dt]
   if offsets[-1]<=0 or any(b<a for a,b in zip(offsets,offsets[1:])):continue
   pp[tuple(st)].append(offsets);used.update(st)
   sh=t.get('shape_id')
   if sh in shapes and sh not in seen:
    seen.add(sh);geom.append([[a,b] for _,a,b in sorted(shapes[sh])])
  for st,tt in pp.items():
   offsets=[round(statistics.median(v[i] for v in tt),2) for i in range(len(st))]
   patterns.append({'l':id,'s':list(st),'t':offsets})
  if not geom:
   pairs=set()
   for st in pp:
    for a,b in zip(st,st[1:]):pairs.add(tuple(sorted((a,b))))
   geom=[[stations[a]['p'],stations[b]['p']] for a,b in sorted(pairs)]
  if used:lines.append({'id':id,'n':r['route_long_name'],'c':'#'+(r.get('route_color') or '445e75'),'group':'feeder' if rid=='BRT' else 'today','agency':agency,'geometry':geom,'stops':sorted(used),'source':'GTFS snapshot','note':'Published route pattern; '+('GTFS shape' if shapes else 'station-to-station geometry')+'.'})
def add(id,n,c,group,pts,speed=None,offsets=None,geometry=None,source='',note='',link=None):
 ids=[station(a,b,d) for a,b,d in pts]
 if offsets is None and speed:
  offsets=[0]
  for a,b in zip(ids,ids[1:]):offsets.append(round(offsets[-1]+ max(1,60*km(stations[a]['p'],stations[b]['p'])/speed)+1,2))
 if offsets:
  patterns.extend([{'l':id,'s':ids,'t':offsets},{'l':id,'s':ids[::-1],'t':[round(offsets[-1]-t,2) for t in offsets[::-1]]}])
 lines.append({'id':id,'n':n,'c':c,'group':group,'agency':'Mind the Train' if group=='imagine' else 'RFN4 (historical)' if group=='plan' else 'Other operators','geometry':geometry or [[stations[i]['p'] for i in ids]],'stops':list(dict.fromkeys(ids)),'source':source,'note':note,'link':link})
P=lambda a: [(n,lat,lon) for n,lat,lon in a]
erl=P([('KL Sentral',3.134,101.686),('Bandar Tasik Selatan',3.076,101.711),('Putrajaya Sentral',2.931,101.671),('Salak Tinggi',2.827,101.705),('KLIA T1',2.755,101.705),('KLIA T2',2.744,101.686)])
add('erl-t','KLIA Transit','#158c91','today',erl,offsets=[0,7,18,25,36,39],source='ERL official service overview',note='Station coordinates and intermediate times approximate; published end-to-end 39 min.',link='https://www.kliaekspres.com/products-fares/klia-transit')
add('erl-e','KLIA Ekspres','#8c328c','today',[erl[0],*erl[-2:]],offsets=[0,28,31],geometry=[[[p[1],p[2]] for p in erl]],source='ERL official service overview',note='Regular express pattern, not late-night all-stop service.',link='https://www.kliaekspres.com/products-fares/klia-ekspres')
b=data['borneo'];bs={n:(n,a,d) for n,a,d in b['stops']}
add('sabah','Sabah State Railway','#8f6150','today',[bs[n] for n in ['Tanjung Aru','Beaufort','Tenom']],geometry=[b['lines'][1]['p']],source='Existing repository: borneo-line.js',note='Selected stations only. No timetable supplied; excluded from timed/direct analysis.')
selat=[(x['n'].replace(' hub',''),5.6116-x['y']/100*4.491,100.0004+x['x']/100*3.9) for x in data['selat'] if x['n'] not in ['Seri Iskandar','Bagan Datuk','Melaka Old Town']]
add('selat','KTM Selat','#c96340','imagine',selat,105,source='Existing repository: data.js / map projection',note='Imagined all-stop service, 105 km/h illustrative average.',link='../ktmkbk.html#ktm')
add('kbk-west','KBK · West','#cb8e1f','imagine',[bs[n] for n in ['Kuching','Samarahan','Sri Aman','Sarikei','Sibu','Bintulu','Miri','Limbang','Beaufort','Tanjung Aru']],100,geometry=[b['lines'][0]['p'],b['lines'][1]['p'][:11]],source='Existing borneo-line.js',note='Concept extension plus upgrade scenario; simplified all-stop service.',link='../ktmkbk.html#kbk')
add('kbk-east','KBK · East','#178b7c','imagine',[bs[n] for n in ['Tenom','Keningau','Kalabakan','Tawau','Kunak','Lahad Datu','Kinabatangan','Sandakan']],95,geometry=[b['lines'][2]['p']],source='Existing borneo-line.js',note='Imagined service, no official project.',link='../ktmkbk.html#kbk')
add('kbk-branch','KBK · Semporna','#178b7c','imagine',[bs['Tawau'],bs['Semporna']],70,geometry=[b['lines'][3]['p']],source='Existing borneo-line.js',note='Schematic branch connection.',link='../ktmkbk.html#kbk')
add('kbk-link','KBK · Tenom link','#178b7c','imagine',[bs['Beaufort'],bs['Tenom']],65,source='Existing borneo-line.js',note='Simulated upgrade of existing corridor.',link='../ktmkbk.html#kbk')
ipoh=P([('Ipoh',4.597,101.073),('Menglembu',4.566,101.045),('Lahat',4.542,101.039),('Pusing',4.495,101.01),('Siputeh',4.46,100.992),('Tronoh',4.421,100.992),('UTP',4.386,100.97),('Seri Iskandar',4.355,100.972),('UiTM Perak',4.35,100.954)])
add('ipoh','LRT Laluan Ipoh','#b44930','imagine',ipoh,50,source='Repository Ipoh station sequence; approximate positions',link='../ipoh.html')
ayer=next(x for x in selat if x[0]=='Ayer Keroh')
mel=P([ayer,('Zoo Melaka',2.278,102.299),('Bukit Beruang',2.249,102.284),('Al-Azim',2.219,102.26),('Melaka Sentral',2.221,102.249),('Kampung Morten',2.206,102.25),('Kota Lama',2.194,102.249)])
add('melaka','Tram Melaka','#a64439','imagine',mel,24,source='Repository Melaka station sequence; approximate positions',link='../melaka.html')
el=P([('Saujana Utama',3.206,101.485),('Elmina West',3.188,101.49),('Elmina Central Park',3.181,101.51),('Elmina City Centre',3.171,101.526),('Denai Alam',3.163,101.534),('Subang Baru',3.157,101.555),('Desa Subang',3.164,101.573),('Kwasa Damansara',3.177,101.574)])
add('elmina','LRT Elmina · Purple','#7047a1','imagine',el,35,source='Repository Elmina route; approximate positions',link='../elmina.html')
add('elmina-green','LRT Elmina · Green','#459650','imagine',[el[4],('Subang Permai',3.139,101.548),('Bukit Jelutong',3.111,101.548),('Stadium Shah Alam',3.083,101.55)],35,source='Repository Elmina route; approximate positions',link='../elmina.html')
add('putrajaya','Putrajaya Monorail','#ce648a','imagine',P([('Putrajaya Sentral',2.931,101.671),('Presint 7',2.925,101.68),('Presint 8',2.925,101.687),('Dataran Rakyat',2.922,101.694),('Dataran Putrajaya',2.919,101.7),('Lebuh Bestari',2.927,101.702),('Dataran Wawasan',2.935,101.702),('Dataran Putra',2.937,101.691)]),25,source='Repository Putrajaya stop sequence; approximate positions',link='../putrajaya.html')
add('bangi','LRT Bangi–Semenyih','#d58b28','imagine',P([('Putrajaya Sentral',2.931,101.671),('Dengkil',2.86,101.68),('Bandar Seri Putra',2.89,101.79),('Bangi',2.9,101.79),('Bandar Rinching',2.92,101.85),('Semenyih',2.95,101.84),('Kajang',2.98,101.79)]),40,source='Repository Klang Valley wishlist; approximate positions',link='../wishlist.html')
plan=[('hsr1','HSR I · Kuala Lumpur–Johor Bahru','#d94a99', [ ('Kuala Lumpur',3.139,101.69),('Putrajaya',2.93,101.7),('Seremban',2.73,101.94),('Melaka',2.30,102.25),('Muar',2.05,102.57),('Batu Pahat',1.85,102.93),('Johor Bahru',1.46,103.76)]),
('hsr2','HSR II · Kuala Lumpur–Kangar','#267c46',[('Kuala Lumpur',3.139,101.69),('Ipoh',4.597,101.073),('Butterworth',5.39,100.37),('Alor Setar',6.12,100.37),('Kangar',6.44,100.2)]),
('ecrl1','ECRL I · Port Klang–Kota Bharu','#3459b7',[('Port Klang',3,101.39),('Serendah',3.37,101.61),('Gombak',3.24,101.72),('Bentong',3.52,101.91),('Temerloh',3.45,102.42),('Maran',3.58,102.78),('Gambang',3.7,103.11),('Kuantan',3.82,103.32),('Kuantan Port',3.98,103.43),('Chukai',4.25,103.43),('Kerteh',4.52,103.44),('Dungun',4.75,103.42),('Kuala Terengganu',5.32,103.14),('Bandar Permaisuri',5.52,102.75),('Jerteh',5.74,102.49),('Pasir Puteh',5.83,102.4),('Kota Bharu',6.13,102.24)]),
('ecrl2','ECRL II · Kuantan–Johor Bahru','#7842ab',[('Kuantan',3.82,103.32),('Pekan',3.49,103.39),('Kuala Rompin',2.8,103.49),('Mersing',2.43,103.84),('Kota Tinggi',1.73,103.9),('Pasir Gudang',1.47,103.9),('Johor Bahru',1.46,103.76)]),
('ecrl3','ECRL III · Penang–Kota Bharu','#d48b3b',[('Butterworth',5.39,100.37),('Sungai Petani',5.64,100.49),('Pengkalan Hulu',5.7,100.99),('Gerik',5.43,101.13),('Jeli',5.7,101.84),('Tanah Merah',5.81,102.15),('Kota Bharu',6.13,102.24)]),
('erl2','ERL II · KLIA–Melaka','#aa3a42',[('KLIA T1',2.755,101.705),('Melaka',2.30,102.25)])]
for id,n,c,ps in plan:add(id,n,c,'plan',ps,source='RFN4 Plan 4-15 (2020 planning reference)',note='Indicative town-to-town sketch, not verified current alignment, stations or opening date. Excluded from routing.')
used={i for l in lines for i in l['stops']}
stations={i:s for i,s in stations.items() if i in used}
out={'stations':stations,'lines':lines,'patterns':patterns,'outline':data['outline']}
(ROOT/'network.json').write_text(json.dumps(out,separators=(',',':'),ensure_ascii=False))
print(len(stations),'stations',len(lines),'lines',len(patterns),'patterns')


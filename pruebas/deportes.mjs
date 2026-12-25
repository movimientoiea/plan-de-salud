import * as X from '../src/lib/deportes.js'
let n=0,mal=0;const ok=(c,t)=>{n++;if(!c){mal++;console.log('MAL',t)}}
const ks=X.DEPORTES.map(d=>d.k);ok(new Set(ks).size===ks.length,'claves')
for(const d of X.DEPORTES){ok(X.GRUPOS[d.g],d.k+' grupo');ok(d.met.length===3&&d.met.every(m=>m>=1&&m<=16),d.k+' met');ok(d.met[0]<=d.met[1]&&d.met[1]<=d.met[2],d.k+' orden '+d.met);ok(d.est.every(Boolean)===false,d.k+' algún valor de fuente');ok(X.busca(d.t)[0]===d,d.k+' busca '+X.busca(d.t).map(x=>x.k));
 for(const p of d.pal.split(' ').filter(p=>p.length>2))ok(X.busca(p).includes(d),d.k+' pal '+p)
 for(let i=0;i<3;i++)for(const m of [1,20,60,400]){const g=X.gasta(d,i,m,75);ok(g&&g.kcal>=0&&g.min<=g.kcal+3&&g.max>=g.kcal-3,d.k+' gasto')}}
const f=X.de('futbol');ok(X.gasta(f,1,60,75).kcal===450,'futbol 450');ok(X.gasta(f,1,60,null)===null,'sin peso')
ok(X.busca('futb')[0].k==='futbol','futb');ok(X.busca('BJJ')[0].k==='jiu-jitsu','bjj');ok(X.busca('padel')[0].k==='padel','padel');ok(!X.busca('zzz').length,'nada');ok(X.esAndar('Caminar'),'andar')
ok(X.metDe(X.de('correr'),0,{km:10,min:60}).met===9.3,'10 km/h');ok(X.metDe(X.de('bici'),0,{km:20,min:60}).met===8,'bici 20')
ok(X.cuentaDia(f,1,60)&&!X.cuentaDia(f,1,15)&&!X.cuentaDia(X.de('yoga'),1,60),'cuenta')
ok(X.minutosOMS(f,1,60)===120&&X.minutosOMS(X.de('yoga'),0,60)===0&&X.minutosOMS(X.de('padel'),0,60)===60,'oms')
ok(X.chocaCon(f,'Tobillo')&&!X.chocaCon(X.de('nadar'),'tobillo')&&X.chocaCon(X.de('nadar'),'hombro'),'choca')
ok(X.nivelDe(4)===0&&X.nivelDe(6)===1&&X.nivelDe(8)===2,'nivel')
console.log(X.DEPORTES.length+' deportes · '+n+' comprobaciones · '+mal+' fallos')

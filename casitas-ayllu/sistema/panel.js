const {chromium}=require('playwright');
const N=14, START=4, DOW=['lun','mar','mié','jue','vie','sáb','dom'];
const ORI={wa:['WhatsApp','#1F8A5B','#E3F4EA'],bk:['Booking','#1F5FB4','#E5EEFB'],de:['Despegar','#6A3FB5','#EFE8FA'],ab:['Airbnb','#D1466E','#FCE7ED'],ig:['Instagram','#C2620E','#FCEEDC'],te:['Teléfono','#0F7C86','#E0F2F3']};
const CAS=[['Casita 1',4,80000,'Ocupada'],['Casita 2',4,80000,'Limpia'],['Casita 3',2,60000,'Para limpiar'],['Casita 4',2,60000,'Limpia'],['Casita 5',2,60000,'Arreglo']];
// [casita, día de llegada, noches, nombre, personas, origen, pago: P=pagado S=señado X=sin seña]
const R=[[0,2,5,'Laura Gómez',3,'wa','S'],[0,8,4,'Marcos Rivas',4,'bk','S'],[0,13,5,'Familia Sosa',4,'wa','X'],
[1,4,4,'Carla Ferrari',4,'ig','P'],[1,9,3,'Julián Paz',3,'bk','S'],[1,14,4,'Ana Molina',4,'de','X'],
[2,1,3,'Pablo Luna',2,'te','P'],[2,5,5,'Julieta Ortiz',2,'ab','S'],[2,12,3,'Diego Vera',2,'wa','X'],
[3,4,2,'Sofía Díaz',2,'de','S'],[3,8,7,'Nicolás Ruiz',2,'bk','P'],[3,15,3,'Lucía Peña',2,'ig','X'],
[4,7,3,'Martín Ríos',2,'wa','S'],[4,11,4,'Elena Soto',2,'ab','S']].map(a=>{const [c,d,n,nom,p,o,pg]=a;const pr=CAS[c][2];
const tot=Math.round(n>=7?pr*(n-1):n>4?pr*n*.9:pr*n);const sen=pg=='P'?tot:pg=='S'?Math.round(tot*.3):0;return{c,d,n,nom,p,o,pg,tot,sen,saldo:tot-sen}});
const $=v=>'$'+v.toLocaleString('es-AR');
const fecha=d=>d;
const end=START+N, hoy=START;
const x=d=>(d-START+.5)/N*100; // entra al mediodía y sale al mediodía
let rows=CAS.map(([nom,cap,pr,est],i)=>{const rs=R.filter(r=>r.c==i).sort((a,b)=>a.d-b.d);
let bars='';let free=START;
const gap=(a,b)=>{const from=Math.max(a,START),to=Math.min(b,end);if(to-from<1)return'';const l=Math.max(0,x(from)),w=Math.min(100,x(to))-l;return `<div class="free" style="left:${l}%;width:${w}%"><b>Libre</b><span>${to-from} ${to-from==1?'noche':'noches'}</span></div>`};
for(const r of rs){if(r.d+r.n<=START||r.d>=end)continue;bars+=gap(free,r.d);free=r.d+r.n;
const l=Math.max(0,x(r.d)),rg=Math.min(100,x(r.d+r.n));const [on,col,bg]=ORI[r.o];
const pay=r.pg=='P'?'<em class="ok">Pagado</em>':r.pg=='S'?`<em class="deb">Debe ${$(r.saldo)}</em>`:'<em class="al">Falta señar</em>';
bars+=`<div class="bar ${r.pg=='X'?'x':''}" style="left:${l}%;width:${rg-l}%;--c:${col};--bg:${bg}"><b>${r.nom}</b><span>${r.d} al ${r.d+r.n} ene · ${r.n} noches · ${r.p} pers.</span><div><i>${on}</i>${pay}</div></div>`}
bars+=gap(free,end);
for(const r of rs)if(r.d+r.n==START)bars+=`<div class="out" style="width:${x(START)}%;--c:${ORI[r.o][1]};--bg:${ORI[r.o][2]}"><b>Sale</b><span>${r.nom.split(' ')[0]}</span></div>`;
const ec={Ocupada:'oc',Limpia:'li','Para limpiar':'pl',Arreglo:'ar'}[est];
return `<div class="row"><div class="lab"><b>${nom}</b><span>${cap} personas · ${$(pr)}</span><em class="${ec}">${est}</em></div><div class="track">${bars}</div></div>`}).join('');
const days=[...Array(N)].map((_,k)=>{const d=START+k,w=DOW[k%7],occ=R.filter(r=>r.d<=d&&d<r.d+r.n).length;return `<div class="${d==hoy?'hoy':''} ${w=='sáb'||w=='dom'?'fds':''}"><span>${d==hoy?'HOY':w}</span><b>${d}</b><small class="${occ>=4?'alta':occ<=1?'baja':''}">${5-occ} ${5-occ==1?'libre':'libres'}</small></div>`}).join('');
const nights=R.reduce((s,r)=>s+Math.max(0,Math.min(r.d+r.n,end)-Math.max(r.d,START)),0);
const act=R.filter(r=>r.d+r.n>START&&r.d<end);
const sinS=act.filter(r=>r.pg=='X'),deb=act.filter(r=>r.saldo>0);
const llegan=R.filter(r=>r.d==hoy),salen=R.filter(r=>r.d+r.n==hoy),ocup=R.filter(r=>r.d<=hoy&&hoy<r.d+r.n).length;
const li=(a,f)=>a.map(f).join('')||'<p class="nada">Nada para hoy</p>';
const it=(r,right)=>`<p><i style="background:${ORI[r.o][1]}"></i><span><b>${r.nom}</b><small>Casita ${r.c+1} · ${r.d} al ${r.d+r.n} ene</small></span><strong>${right}</strong></p>`;
const html=`<meta charset=utf-8><style>*{margin:0;box-sizing:border-box;font-family:Arial,sans-serif}body{width:1600px;background:#FBF6F1;display:grid;grid-template-columns:180px 1fr;color:#2b1a18}
aside{background:#8A352F;color:#FBF1EA;padding:24px 14px}aside h1{font:600 30px Georgia}aside small{opacity:.75;display:block;margin-bottom:24px}aside p{padding:11px 12px;border-radius:8px;margin-bottom:4px;font-size:15px}aside .on{background:#FBF1EA;color:#8A352F;font-weight:700}
main{padding:22px 24px}header{display:flex;align-items:center;gap:14px}h2{font-size:28px;color:#7A2E29}header span{color:#85706b;font-size:15px}header .sp{flex:1}
.btn{padding:11px 18px;border-radius:8px;border:1.5px solid #8A352F;color:#8A352F;font-weight:700;font-size:14px}.btn.f{background:#8A352F;color:#fff}
.k{display:grid;grid-template-columns:repeat(6,1fr);gap:12px;margin:16px 0}.k div{background:#fff;border-radius:10px;padding:12px 16px;border-left:6px solid var(--c);box-shadow:0 1px 3px #0001}.k b{font-size:26px;display:block;color:var(--c)}.k span{font-size:13px;color:#6d5a56}
.board{background:#fff;border-radius:12px;box-shadow:0 1px 5px #0001;overflow:hidden;border:1px solid #eadcd4}
.row,.head{display:grid;grid-template-columns:170px 1fr}.head{background:#F6E9E2}.head .lab{padding:14px;font-weight:700;color:#7A2E29}
.days{display:grid;grid-template-columns:repeat(${N},1fr)}.days div{text-align:center;padding:8px 0;border-left:1px solid #ead9d0}.days span{font-size:11px;text-transform:uppercase;color:#8a716b}.days b{display:block;font-size:20px}.days small{font-size:11px;color:#1F8A5B;font-weight:700}.days small.alta{color:#B3261E}.days small.baja{color:#1F8A5B}
.days .fds{background:#F1DDD4}.days .hoy{background:#8A352F}.days .hoy *{color:#fff}
.row{border-top:1px solid #ead9d0;height:92px}.row:nth-child(odd){background:#FDFAF8}.lab{padding:10px 14px}.lab b{display:block;font-size:16px}.lab span{display:block;font-size:12px;color:#7d6a66;margin:2px 0 6px}.lab em{font:700 11px Arial;padding:3px 9px;border-radius:12px}
.oc{background:#E5EEFB;color:#1F5FB4}.li{background:#E3F4EA;color:#166a45}.pl{background:#FFF0C2;color:#8a5a00}.ar{background:#FBDEDC;color:#B3261E}
.track{position:relative;background:repeating-linear-gradient(90deg,#ead9d0 0 1px,transparent 1px calc(100%/${N}))}
.bar,.free{position:absolute;top:7px;bottom:7px;border-radius:8px;overflow:hidden;white-space:nowrap}
.out{position:absolute;left:0;top:7px;bottom:7px;border-radius:0 8px 8px 0;border:1px solid var(--c);border-left:0;background:var(--bg);display:flex;flex-direction:column;align-items:center;justify-content:center;overflow:hidden}.out b{font-size:11px;color:#B3261E}.out span{font-size:11px;font-weight:700}
.bar{background:var(--bg);border:1px solid var(--c);border-left:6px solid var(--c);padding:6px 8px;margin:0 1px}.bar.x{border:2px dashed #B3261E;border-left:6px solid var(--c)}
.bar b{font-size:13.5px;display:block;overflow:hidden;text-overflow:ellipsis}.bar span{font-size:11.5px;display:block;margin:3px 0 4px;color:#4b3a37;overflow:hidden;text-overflow:ellipsis}.bar div{display:flex;gap:5px}
.bar i{font:700 10.5px Arial;background:var(--c);color:#fff;padding:2px 6px;border-radius:4px;font-style:normal}.bar em{font:700 10.5px Arial;padding:2px 6px;border-radius:4px}
.ok{background:#1F8A5B;color:#fff}.deb{background:#FFD978;color:#5c3d00}.al{background:#B3261E;color:#fff}
.free{margin:0 3px;display:flex;flex-direction:column;justify-content:center;align-items:center;color:#2b7a54;background:repeating-linear-gradient(135deg,#F1FAF4 0 8px,#fff 8px 16px)}.free b{font-size:12px}.free span{font-size:11px}
.leg{display:flex;gap:18px;padding:11px 16px;border-top:1px solid #ead9d0;font-size:13px;align-items:center}.leg i{display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:6px;vertical-align:-1px}
.bot{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-top:14px}.bot section{background:#fff;border-radius:10px;padding:12px 16px;border-top:5px solid var(--c);box-shadow:0 1px 3px #0001}.bot h3{font-size:16px;margin-bottom:4px;color:var(--c)}
.bot p{display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid #f1e6e0}.bot p i{width:8px;height:30px;border-radius:4px}.bot p span{flex:1}.bot p b{font-size:14px;display:block}.bot p small{font-size:12px;color:#7d6a66}.bot strong{font-size:13px}.nada{color:#999;font-size:13px}</style>
<aside><h1>Ayllu</h1><small>Gestión de reservas</small><p class="on">Ocupación</p><p>Llegadas y salidas</p><p>Estado y limpieza</p><p>Reservas</p><p>Huéspedes</p><p>Cobros y saldos</p><p>Arreglos</p><p>Informes</p></aside>
<main><header><h2>Panel de ocupación</h2><span>Lunes 4 al domingo 17 de enero de 2027 · vista previa con datos de ejemplo</span><div class="sp"></div><div class="btn">‹ Anterior</div><div class="btn">Hoy</div><div class="btn">Siguiente ›</div><div class="btn f">+ Nueva reserva</div></header>
<div class="k"><div style="--c:#1F5FB4"><b>${ocup} de 5</b><span>Casitas ocupadas hoy</span></div><div style="--c:#1F8A5B"><b>${llegan.length}</b><span>Llegan hoy</span></div><div style="--c:#6A3FB5"><b>${salen.length}</b><span>Se van hoy</span></div><div style="--c:#8A352F"><b>${Math.round(nights/(N*5)*100)}%</b><span>Ocupación de estas 2 semanas</span></div><div style="--c:#B3261E"><b>${sinS.length}</b><span>Reservas sin seña</span></div><div style="--c:#B7791F"><b>${$(deb.reduce((s,r)=>s+r.saldo,0))}</b><span>Falta cobrar</span></div></div>
<div class="board"><div class="head"><div class="lab">Casita</div><div class="days">${days}</div></div>${rows}
<div class="leg"><b>Vino por:</b>${Object.values(ORI).map(o=>`<span><i style="background:${o[1]}"></i>${o[0]}</span>`).join('')}<span style="margin-left:auto"><i class="ok"></i>Pagado</span><span><i class="deb"></i>Señado, debe saldo</span><span><i class="al"></i>Falta señar</span></div></div>
<div class="bot"><section style="--c:#1F8A5B"><h3>Llegan hoy</h3>${li(llegan,r=>it(r,r.saldo?'Cobrar '+$(r.saldo):'Pagado'))}</section><section style="--c:#B3261E"><h3>Falta señar</h3>${li(sinS.slice(0,4),r=>it(r,'Seña '+$(Math.round(r.tot*.3))))}</section><section style="--c:#B7791F"><h3>Para limpiar y arreglar</h3><p><i style="background:#E2A400"></i><span><b>Casita 3</b><small>Limpiar antes del 5 ene</small></span><strong>Llega Julieta</strong></p><p><i style="background:#B3261E"></i><span><b>Casita 5</b><small>Revisar la ducha</small></span><strong>Antes del 7 ene</strong></p></section></div></main>`;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1600,height:900},deviceScaleFactor:1.5});await p.setContent(html);await p.screenshot({path:'panel.png',fullPage:true});await b.close()})();

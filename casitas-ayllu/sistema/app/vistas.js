// Cada vista devuelve HTML a partir del estado S. Todo texto cargado por personas pasa por esc().
const casa=(color,tipo='',s=28)=>`<svg width="${s}" height="${s}" viewBox="0 0 32 32" aria-hidden="true"><path d="M3 15 16 4l13 11v13H3z" fill="${tipo=='vacia'?'none':color}" stroke="${color}" stroke-width="2.4" stroke-linejoin="round"/>${tipo=='in'?'<path d="M9 21h11m-5-5 5 5-5 5" stroke="#fff" stroke-width="2.8" fill="none"/>':tipo=='out'?'<path d="M23 21H12m5-5-5 5 5 5" stroke="#fff" stroke-width="2.8" fill="none"/>':tipo=='vacia'?'':'<rect x="13" y="19" width="6" height="9" fill="#FCF9F4"/>'}</svg>`;
const dona=(p,s)=>`<svg width="${s}" height="${s}" viewBox="0 0 40 40" role="img" aria-label="${p}%"><circle cx="20" cy="20" r="15.9" fill="none" stroke="#E9DFD2" stroke-width="7"/><circle cx="20" cy="20" r="15.9" fill="none" stroke="#3F8F52" stroke-width="7" stroke-dasharray="${p} ${100-p}" stroke-dashoffset="25"/><text x="20" y="23.6" text-anchor="middle" font-weight="700" font-size="10" fill="#2b1c18">${p}%</text></svg>`;
const cab=(t,sub,acc='')=>`<div class="cab"><div><h1>${t}</h1><div class="sub">${sub}</div></div><div class="acc">${acc}<button class="btn p" data-a="nueva">＋ Nueva reserva</button></div></div>`;
const vacio=t=>`<p style="color:var(--gris);padding:6px 0">${t}</p>`;
const pill=(t,c)=>`<span class="pill" style="background:${c}">${esc(t)}</span>`;
const itemRes=(r,extra,icono)=>`<div class="it"><div>${icono||casa(ESTADO_RES[estadoRes(r)][1],'',24)}<div><b>${esc(r.nombre)}</b><small>Casita ${r.casita} · ${corta(num(r.llega))} al ${corta(num(r.sale))} · ${noches(r)} n.</small></div></div><div class="acc">${extra||''}<button class="btn ch" data-a="ver" data-id="${esc(r.id)}">Ver</button></div></div>`;

function resumenMes(ref){
  const d=new Date(ref*DIA),ini=num(fecha(ref).slice(0,8)+'01'),fin=Math.round(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,1)/DIA);
  let vendidas=0,total=0,cobrado=0,airbnb=0,ori={},porCasita={1:0,2:0,3:0,4:0,5:0},cant=0;
  for(const r of S.reservas){
    const n=Math.max(0,Math.min(num(r.sale),fin)-Math.max(num(r.llega),ini));
    if(!n)continue;
    const parte=n/noches(r);vendidas+=n;total+=r.total*parte;if(esAirbnb(r))airbnb+=r.total*parte;else cobrado+=Math.min(r.pagado||0,r.total)*parte;porCasita[r.casita]+=n;cant++;
    ori[r.origen]=(ori[r.origen]||0)+n;
  }
  const posibles=(fin-ini)*5;
  return {nombre:fmt(ini,{month:'long',year:'numeric'}),ocup:Math.round(vendidas*100/posibles),vendidas,posibles,total,cobrado,airbnb,ori,porCasita,cant,dias:fin-ini};
}

function kpis(){
  const h=hoyN(),ocup=[1,2,3,4,5].map(c=>S.reservas.some(r=>r.casita==c&&num(r.llega)<=h&&num(r.sale)>h));
  const lleg=S.reservas.filter(r=>num(r.llega)==h).length,van=S.reservas.filter(r=>num(r.sale)==h).length;
  const m=resumenMes(h),{falta:saldo,pc}=cuentaDe(S.reservas);
  return `<div class="kpis">
  <div class="kpi"><b>${ocup.filter(Boolean).length} / 5</b><span>Casitas ocupadas hoy</span><div class="g">${ocup.map(o=>casa('#2F5D8C',o?'':'vacia',24)).join('')}</div></div>
  <div class="kpi"><b>${lleg}</b><span>Llegan hoy</span><div class="g">${casa('#4C6B3C','in',32).repeat(lleg)}</div></div>
  <div class="kpi"><b>${van}</b><span>Se van hoy</span><div class="g">${casa('#B8573F','out',32).repeat(van)}</div></div>
  <div class="kpi c">${dona(m.ocup,84)}<span>Ocupación de ${fmt(h,{month:'long'})}</span></div>
  <div class="kpi"><b>${plata(saldo)}</b><span>Saldos por cobrar</span><div class="g"><div class="barra"><i style="width:${pc}%"></i></div><small>${pc}% cobrado</small></div></div></div>`;
}

function kpisInicio(){
  const h=hoyN(),lun=h-(new Date(h*DIA).getUTCDay()+6)%7;
  let vend=0;for(const r of S.reservas)vend+=Math.max(0,Math.min(num(r.sale),lun+7)-Math.max(num(r.llega),lun));
  const sem=Math.round(vend*100/35),lleg=S.reservas.filter(r=>num(r.llega)==h).length,van=S.reservas.filter(r=>num(r.sale)==h).length;
  const {falta:saldo,cobrado,pc}=cuentaDe(S.reservas);
  return `<div class="kpis ini">
  <button class="kpi" data-a="ir" data-ir="llegan"><b>${lleg}</b><span>Llegan hoy</span><div class="g">${casa('#4C6B3C','in',30).repeat(lleg)}</div></button>
  <button class="kpi" data-a="ir" data-ir="salen"><b>${van}</b><span>Salen hoy</span><div class="g">${casa('#B8573F','out',30).repeat(van)}</div></button>
  <button class="kpi c" data-a="ir" data-ir="grafico">${dona(sem,76)}<b class="pct">${sem}%</b><span>Ocupación<em> de la semana</em></span></button>
  <button class="kpi" data-a="ir" data-ir="cobros"><b>${plata(saldo)}</b><span>Por cobrar</span><span class="ya">Cobrado ${plata(cobrado)}</span><div class="g"><div class="barra"><i style="width:${pc}%"></i></div><small>Cobrado ${plata(cobrado)} (${pc}%)</small></div></button></div>`;
}

// La temporada va de diciembre a marzo; el panel la muestra entera y se desliza.
function temporada(){
  const [y,m]=fecha(hoyN()).split('-').map(Number),a=m<=3?y-1:y;
  return [num(a+'-12-01'),num((a+1)+'-04-01')];
}
function grilla(){
  const h=hoyN(),[t0,t1]=temporada(),ini=Math.min(t0,S.desde,h-1),N=Math.max(t1,S.desde+14,...S.reservas.map(r=>num(r.sale)))-ini,
    D=innerWidth<600?52:innerWidth<=820||innerHeight<=520?48:Math.max(48,Math.floor((innerWidth-220-48-126)/14));
  S.gIni=ini;S.gD=D;
  const hd=Array.from({length:N},(_,i)=>{const n=ini+i;return `<div class="dia ${n==h?'hoy':''}"><span>${fecha(n).slice(8)=='01'?'<strong>'+fmt(n,{month:'short'}).replace('.','')+'</strong>':fmt(n,{weekday:'short'}).replace('.','')}</span><b>${+fecha(n).slice(8)}</b></div>`}).join('');
  const filas=[1,2,3,4,5].map(c=>{
    const e=ESTADOS[estadoDe(c)];
    const bs=S.reservas.filter(r=>r.casita==c&&num(r.llega)<ini+N&&num(r.sale)>ini).map(r=>{
      const a=Math.max(num(r.llega),ini),b=Math.min(num(r.sale),ini+N),p=pago(r);
      return `<button class="res" data-a="ver" data-id="${esc(r.id)}" style="left:${(a-ini)*D+2}px;width:${(b-a)*D-4}px;${estiloRes(r)}" title="${esc(r.nombre)} · ${corta(num(r.llega))} al ${corta(num(r.sale))} · ${p[0]}${ROPA[r.ropa]?' · '+ROPA[r.ropa][1]:''}"><span><b>${esc(r.nombre)}</b>${ROPA[r.ropa]?`<i class="ropa">${ROPA[r.ropa][0]}</i> `:''}${corta(num(r.llega))} al ${corta(num(r.sale))} · ${noches(r)} n.${debe(r)?(r.pagado?' · debe '+plata(debe(r)):' · falta señar'):esAirbnb(r)?' · Airbnb':''}</span></button>`}).join('');
    return `<div class="fila"><button class="lab" data-a="casita" data-c="${c}">${casa(e[1],'',24)}<span><b>Casita ${c}</b><small>${BASE[c].pers} pers.</small><br><em style="background:${e[1]}">${e[0]}</em></span></button><div class="pista" style="width:${N*D}px">${bs}</div></div>`}).join('');
  return `<div class="tabla" style="--d:${D}px"><div class="hd"><div class="lab"><b>Casita</b></div>${hd}</div>${filas}</div><div class="ley">${Object.values(ESTADO_RES).map(e=>`<span><i style="background:${e[1]}"></i>${e[0]}</span>`).join('')}</div>`;
}

const VISTAS={
ocupacion(){
  const h=hoyN(),lleg=S.reservas.filter(r=>num(r.llega)==h),van=S.reservas.filter(r=>num(r.sale)==h),suc=[1,2,3,4,5].filter(c=>estadoDe(c)!='limpia');
  return cab('Ocupación',`${larga(h)} · desde el <span id="desdeTxt">${corta(S.desde)}</span> · deslizá para ver más`,`<button class="btn" data-a="mover" data-n="-7" aria-label="Semana anterior">‹</button><button class="btn" data-a="hoy">Hoy</button><button class="btn" data-a="mover" data-n="7" aria-label="Semana siguiente">›</button>`)
  +kpisInicio()+'<div id="grafico">'+grilla()+'</div>'
  +`<div class="tres"><div class="caja" id="llegan"><h3>Llegan hoy</h3>${lleg.map(r=>itemRes(r,pill(...pago(r)),casa('#4C6B3C','in',24))).join('')||vacio('Hoy no llega nadie.')}</div>
  <div class="caja" id="salen"><h3>Se van hoy</h3>${van.map(r=>itemRes(r,pill(...pago(r)),casa('#B8573F','out',24))).join('')||vacio('Hoy no se va nadie.')}</div>
  <div class="caja"><h3>Para limpiar o arreglar</h3>${suc.map(c=>`<div class="it"><div>${casa(ESTADOS[estadoDe(c)][1],'',24)}<div><b>Casita ${c}</b><small>${esc(S.casitas[c]?.nota||ESTADOS[estadoDe(c)][0])}</small></div></div><button class="btn ch" data-a="limpia" data-c="${c}">Ya está</button></div>`).join('')||vacio('Todo en orden.')}</div></div>`;
},
casita(){
  const c=S.casita,q=S.consulta,h=hoyN(),mes=S.mes,ini=num(mes+'-01'),y=+mes.slice(0,4),m=+mes.slice(5),dias=new Date(Date.UTC(y,m,0)).getUTCDate();
  const a=q.llega?num(q.llega):null,b=q.sale?num(q.sale):null,precio=precioDe(c);
  let cal=['Lu','Ma','Mi','Ju','Vi','Sá','Do'].map(x=>`<s>${x}</s>`).join('')+'<span></span>'.repeat((new Date(ini*DIA).getUTCDay()+6)%7);
  for(let i=0;i<dias;i++){const n=ini+i,r=choca(S.reservas,c,n,n+1)[0],sel=a!=null&&(b!=null?n>=a&&n<b:n==a);
    let cl=r?'ocu':n<h?'pas':sel?'sel':'lib';if(r&&sel)cl+=' mal';
    cal+=`<button class="${cl}" data-a="${r?'ver':'dia'}" data-id="${r?esc(r.id):''}" data-n="${n}" ${r?`style="${estiloRes(r)}"`:''}><b>${i+1}</b><u>${r?esc(r.nombre.split(' ').pop()):sel?'elegida':n<h?'':'libre'}</u></button>`}
  let res=vacio('Poné las fechas, o tocá en el calendario el día que llegan y el día que se van.');
  if(a!=null&&b!=null&&b>a){
    const x=choca(S.reservas,c,a,b);
    if(!x.length){const k=cotizar(precio,b-a);
      res=`<div class="ok"><b>✓ Libre</b>${k.n} ${k.n==1?'noche':'noches'} · <strong>${plata(k.total)}</strong>${k.desc?`<br>${k.promo}: ahorra ${plata(k.desc)}`:''}<br>Seña ${plata(k.sena)} · saldo ${plata(k.saldo)}</div>
      <p><b>Copiar para WhatsApp:</b></p><div class="acc" style="flex-direction:column;align-items:stretch;margin:6px 0"><button class="btn wa" data-a="copiar" data-t="disp">1 · Disponibilidad y precio</button><button class="btn" data-a="copiar" data-t="tiene">2 · Qué tiene la casita</button><button class="btn" data-a="copiar" data-t="cierre">3 · Cerrar: seña y datos</button></div><button class="btn p" style="width:100%" data-a="reservar">Reservar estas fechas</button>
      <details style="margin-top:8px"><summary>Ver los mensajes</summary>${[msjDisponible(c,precio,a,b),msjEquipo(c),msjCierre(c,precio,a,b)].map(t=>`<pre>${esc(t)}</pre>`).join('')}</details>`;
    }else{
      const otras=[1,2,3,4,5].filter(o=>o!=c&&!choca(S.reservas,o,a,b).length);
      res=`<div class="no"><b>✕ Ocupada</b>${x.map(r=>`${esc(r.nombre)}: ${corta(num(r.llega))} al ${corta(num(r.sale))}`).join('<br>')}</div>`
      +(otras.length?otras.map(o=>`<div class="it"><div>${casa('#4C6B3C','',24)}<div><b>Casita ${o} está libre</b><small>${BASE[o].pers} pers. · ${plata(cotizar(precioDe(o),b-a).total)}</small></div></div><button class="btn ch" data-a="casita" data-c="${o}">Ver</button></div>`).join(''):vacio('No hay otra casita libre en esas fechas.'));
    }
  }else if(a!=null&&b!=null)res='<div class="no">La salida tiene que ser después de la llegada.</div>';
  return cab('Casita '+c,`${BASE[c].pers} personas · ${plata(precio)} la noche · ${BASE[c].cocina.toLowerCase()}`)
  +`<div class="chips">${[1,2,3,4,5].map(i=>`<button class="${i==c?'on':''}" data-a="casita" data-c="${i}">Casita ${i}</button>`).join('')}<button data-a="vista" data-v="ocupacion">Todas</button></div>
  <div class="dos"><div class="caja"><div class="mes"><button data-a="mes" data-n="-1" aria-label="Mes anterior">‹</button><span>${fmt(ini,{month:'long',year:'numeric'})}</span><button data-a="mes" data-n="1" aria-label="Mes siguiente">›</button></div><div class="cal">${cal}</div></div>
  <div class="caja"><h3>¿Está libre?</h3><div class="f" style="grid-template-columns:1fr"><label>Llega<input type="date" id="qllega" value="${q.llega}"></label><label>Se va<input type="date" id="qsale" value="${q.sale}"></label></div>${res}${a!=null&&b!=null&&b>a&&!choca(S.reservas,c,a,b).length?'':`<button class="btn" style="width:100%;margin-top:8px" data-a="copiar" data-t="tiene">Copiar qué tiene la casita</button>`}</div></div>`;
},
hoy(){
  const h=hoyN(),rec=S.reservas.filter(r=>num(r.llega)>h&&num(r.llega)-h<=3).sort((a,b)=>a.llega.localeCompare(b.llega));
  const lista=(f,ic,t)=>S.reservas.filter(f).map(r=>itemRes(r,pill(...pago(r)),ic)).join('')||vacio(t);
  return cab('Hoy',larga(h))
  +`<div class="caja"><h3>Recordatorios para mandar</h3>${rec.map(r=>itemRes(r,(r.avisado?pill('Ya avisado','#3F8F52'):`<button class="btn ch" data-a="avisado" data-id="${esc(r.id)}">Marcar avisado</button>`)+botonesMsj(r,'rec'))).join('')||vacio('Nadie llega en los próximos 3 días.')}</div>
  <div class="caja"><h3>Llegan hoy</h3>${lista(r=>num(r.llega)==h,casa('#4C6B3C','in',24),'Hoy no llega nadie.')}</div>
  <div class="caja"><h3>Se van hoy</h3>${lista(r=>num(r.sale)==h,casa('#B8573F','out',24),'Hoy no se va nadie.')}</div>`;
},
estado(){
  return cab('Casitas','Estado y precio por noche')+[1,2,3,4,5].map(c=>`<div class="caja"><div class="it"><div>${casa(ESTADOS[estadoDe(c)][1])}<div><b>Casita ${c}</b><small>${BASE[c].pers} personas · ${BASE[c].cocina.toLowerCase()}</small></div></div><div class="acc">${Object.entries(ESTADOS).map(([k,v])=>`<button class="btn ch ${estadoDe(c)==k?'p':''}" data-a="estado" data-c="${c}" data-e="${k}">${v[0]}</button>`).join('')}</div></div>
  <div class="f"><label>Precio por noche<input type="number" min="0" step="1000" data-precio="${c}" value="${precioDe(c)}"></label><label class="w2">Qué hay que arreglar o comprar<input data-nota="${c}" value="${esc(S.casitas[c]?.nota||'')}"></label></div></div>`).join('');
},
huespedes(){
  const g={};for(const r of S.reservas){const dni=String(r.dni||'').replace(/\D/g,''),k=dni.length>=6?dni:r.nombre.trim().toLowerCase();(g[k]=g[k]||[]).push(r)}
  const l=Object.values(g).map(v=>v.sort((a,b)=>b.llega.localeCompare(a.llega))).sort((a,b)=>a[0].nombre.localeCompare(b[0].nombre));
  return cab('Huéspedes',l.length+' cargados')+`<div class="caja"><label>Buscar<input id="buscar" type="search" placeholder="Nombre, DNI o teléfono" value="${esc(S.buscar||'')}"></label>${l.map(v=>{const r=v[0];return `<div class="it bus" data-t="${esc([r.nombre,r.dni,r.tel].join(' ').toLowerCase())}" ${S.buscar&&![r.nombre,r.dni,r.tel].join(' ').toLowerCase().includes(S.buscar.toLowerCase())?'hidden':''}><div><div><b>${esc(r.nombre)}</b><small>DNI ${esc(r.dni||'—')} · ${esc(r.tel||'sin teléfono')} · ${v.length} ${v.length==1?'reserva':'reservas'}</small></div></div><button class="btn ch" data-a="ver" data-id="${esc(r.id)}">Ver última</button></div>`}).join('')||vacio('Todavía no hay huéspedes.')}</div>`;
},
reservas(){
  const h=hoyN(),q=S.filtro||(S.filtro={});
  const ciudad=r=>(r.ciudad||'').trim();
  const pasa=r=>(!q.origen||r.origen==q.origen)&&(!q.ciudad||ciudad(r)==q.ciudad)&&(!q.estado||estadoRes(r)==q.estado);
  const todas=S.reservas.filter(pasa),f=todas.filter(r=>num(r.sale)>=h).sort((a,b)=>a.llega.localeCompare(b.llega)),p=todas.filter(r=>num(r.sale)<h).sort((a,b)=>b.llega.localeCompare(a.llega));
  const sel=(k,l,ops)=>`<label>${l}<select data-filtro="${k}"><option value="">Todos</option>${ops.map(([o,t])=>`<option value="${esc(o)}" ${q[k]==o?'selected':''}>${esc(t)}</option>`).join('')}</select></label>`;
  const suma=k=>todas.reduce((a,r)=>a+(+r[k]||0),0),total=suma('total');
  return cab('Reservas',`${f.length} por venir o en curso`)
  +`<div class="caja"><h3>Resumen y filtros</h3><div class="f">${sel('estado','Estado',Object.entries(ESTADO_RES).map(([k,e])=>[k,e[0]]))}${sel('origen','Vino por',Object.entries(ORI).map(([k,o])=>[k,o[0]]))}${sel('ciudad','Ciudad',[...new Set(S.reservas.map(ciudad).filter(Boolean))].sort().map(c=>[c,c]))}</div><p style="margin-top:8px"><b>${todas.length}</b> reservas · Total <b>${plata(total)}</b> · Falta cobrar <b>${plata(cuentaDe(todas).falta)}</b></p></div>`
  +`<div class="caja"><h3>Actuales y próximas</h3>${f.map(r=>itemRes(r,pill(...pago(r)))).join('')||vacio('No hay reservas para mostrar.')}</div><div class="caja"><h3>Anteriores</h3>${p.map(r=>itemRes(r,pill(...pago(r)))).join('')||vacio('Todavía no hay.')}</div>`;
},
cobros(){
  const d=S.reservas.filter(debe).sort((a,b)=>a.llega.localeCompare(b.llega)),c=cuentaDe(S.reservas);
  const meses={};for(const r of d){const m=r.llega.slice(0,7);meses[m]=(meses[m]||0)+debe(r)}
  return cab('Cobros',`Falta cobrar ${plata(c.falta)}`)+`<div class="caja"><h3>La cuenta</h3><p style="line-height:1.7">Total de las reservas: <b>${plata(c.total)}</b><br>Lo cobra Airbnb: <b>${plata(c.airbnb)}</b><br>Ya cobrado: <b>${plata(c.cobrado)}</b><br>Falta cobrar: <b>${plata(c.falta)}</b>${Object.keys(meses).sort().map(m=>`<br>· ${fmt(num(m+'-01'),{month:'long'})}: ${plata(meses[m])}`).join('')}</p></div><div class="caja">${d.map(r=>itemRes(r,pill(...pago(r))+`<button class="btn ch" data-a="cobrado" data-id="${esc(r.id)}">Cobré todo</button>`)).join('')||vacio('No hay saldos pendientes.')}</div>`;
},
indices(){
  const m=resumenMes(num(S.mes+'-01'));
  const bar=(t,v,max,c,txt)=>`<div style="margin:8px 0"><div style="display:flex;justify-content:space-between"><span>${t}</span><b>${txt}</b></div><div class="barra"><i style="width:${max?v*100/max:0}%;background:${c}"></i></div></div>`;
  return cab('Índices',m.nombre,`<button class="btn" data-a="mes" data-n="-1" aria-label="Mes anterior">‹</button><button class="btn" data-a="mes" data-n="1" aria-label="Mes siguiente">›</button>`)+kpis()
  +`<div class="tres"><div class="caja" style="text-align:center"><h3>Ocupación de ${m.nombre}</h3>${dona(m.ocup,160)}<p>${m.vendidas} de ${m.posibles} noches · ${m.cant} reservas</p></div>
  <div class="caja"><h3>Ingresos del mes</h3><p style="font-size:26px;font-weight:700">${plata(m.total)}</p>${bar('Cobrado',m.cobrado,m.total,'#3F8F52',plata(m.cobrado))}${bar('Por cobrar',m.total-m.airbnb-m.cobrado,m.total,'#B7870F',plata(m.total-m.airbnb-m.cobrado))}${m.airbnb?bar('Lo cobra Airbnb',m.airbnb,m.total,'#FF385C',plata(m.airbnb)):''}<h3 style="margin-top:12px">Vino por</h3>${Object.entries(m.ori).map(([k,v])=>bar(ORI[k]?.[0]||k,v,m.vendidas,ORI[k]?.[1],v+' n.')).join('')||vacio('Sin reservas este mes.')}</div>
  <div class="caja"><h3>Noches por casita</h3>${[1,2,3,4,5].map(c=>bar('Casita '+c,m.porCasita[c],m.dias,'#A8442A',m.porCasita[c]+' de '+m.dias)).join('')}</div></div>`;
},
notas(){
  const l=[...S.notas].sort((a,b)=>b.cuando-a.cuando);
  return cab('Notas e ideas','Las ven todos los que usan el sistema')+`<div class="caja"><label>Nueva nota<textarea id="nota" rows="3" placeholder="Escribí, o tocá el micrófono del teclado y hablá">${esc(S.borrador)}</textarea></label><div class="acc" style="margin-top:8px"><select id="autor" aria-label="Quién la escribe" style="width:auto"><option ${S.autor=='Tomás'?'selected':''}>Tomás</option><option ${S.autor=='Papá'?'selected':''}>Papá</option></select><button class="btn p" data-a="guardarNota">Guardar</button></div></div>
  ${l.map(n=>`<div class="caja"><div class="it" style="padding-top:0"><div><b>${esc(n.autor)}</b><small>${new Date(n.cuando).toLocaleString('es-AR',{dateStyle:'medium',timeStyle:'short'})}</small></div><button class="btn ch" data-a="borrarNota" data-id="${esc(n.id)}">Borrar</button></div><p style="white-space:pre-wrap;line-height:1.45">${esc(n.texto)}</p></div>`).join('')||vacio('Todavía no hay notas.')}`;
}};

function botonesMsj(r,tipo){
  const t=telWa(r.tel),txt=msjRecordatorio(juntar(r,S.reservas));
  return (t?`<a class="btn ch wa" target="_blank" rel="noopener" href="https://wa.me/${t}?text=${encodeURIComponent(txt)}">WhatsApp</a>`:`<button class="btn ch" data-a="copiarMsj" data-id="${esc(r.id)}" data-t="${tipo}">Copiar texto</button>`)
  +(r.mail?`<button class="btn ch" data-a="mail" data-id="${esc(r.id)}" data-t="${tipo}">✉ Mail</button>`:'');
}

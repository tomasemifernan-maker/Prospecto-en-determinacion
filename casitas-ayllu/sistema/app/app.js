// Estado, guardado y clics.
// Las primeras 4 quedan en la barra del celu; el resto va en "Más".
const NAV=[['ocupacion','📅','Ocupación'],['casita','🏠','Por casita'],['hoy','🛎️','Hoy'],['cobros','💰','Cobros'],['reservas','📋','Reservas'],['huespedes','👥','Huéspedes'],['estado','🧹','Casitas'],['indices','📊','Índices'],['notas','📝','Notas']];
const hot=window.claude?.hot;
const S={vista:'ocupacion',reservas:[],casitas:{},notas:[],desde:hoyN()-1,casita:3,consulta:{llega:'',sale:''},mes:fecha(hoyN()).slice(0,7),borrador:'',autor:'Tomás',demo:false,form:null};
let db=null,mcp=null,estadoBase='cargando';
const $=s=>document.querySelector(s);
const estadoDe=c=>S.casitas[c]?.estado||'limpia';
const precioDe=c=>S.casitas[c]?.precio??BASE[c].precio;

function toast(t){const e=$('#toast');e.textContent=t;e.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>e.hidden=true,3800)}
// Íconos de línea para la barra del celu (en la compu quedan los emojis).
const ico=d=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICO={ocupacion:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',casita:'<path d="M3 11 12 4l9 7M5.5 10v10h13V10M10 20v-6h4v6"/>',hoy:'<path d="M5 17h14l-1.6-2.4V11a5.4 5.4 0 0 0-10.8 0v3.6zM10 20h4"/>',cobros:'<rect x="3" y="6" width="18" height="12" rx="3"/><circle cx="12" cy="12" r="3"/>',
  reservas:'<rect x="5" y="5" width="14" height="16" rx="2"/><path d="M9 3h6v4H9zM9 12h6M9 16h4"/>',huespedes:'<circle cx="9" cy="8" r="3.5"/><path d="M3 20c0-4 2.700-6 6-6s6 2 6 6M16 5a3.500 3.500 0 0 1 0 6M18 14c2 .8 3 2.800 3 6"/>',estado:'<path d="M12 3l2 5 5 2-5 2-2 5-2-5-5-2 5-2zM18.500 16v5M16 18.500h5"/>',indices:'<path d="M4 20h16M7 20v-7M12 20V5M17 20v-10"/>',notas:'<path d="M5 4h14v11l-5 5H5zM14 20v-5h5M8 9h8M8 13h4"/>',mas:'<path d="M4 7h16M4 12h16M4 17h16"/>'};
const icono=(k,emoji)=>`<span class="em">${emoji}</span><span class="ln">${ico(ICO[k])}</span>`;
function pintarNav(){
  const bt=n=>`<button class="${S.vista==n[0]&&!(S.mas&&NAV.indexOf(n)<4)?'on':''}" data-a="vista" data-v="${n[0]}">${icono(n[0],n[1])}<span>${n[2]}</span></button>`;
  const enMas=NAV.slice(4).some(n=>n[0]==S.vista);
  $('#nav').innerHTML=`<div class="lg"><img src="logo.png" alt=""><div><b>Ayllu</b><small>Reservas</small></div></div>`+NAV.slice(0,4).map(bt).join('')
  +`<div id="mas" class="${S.mas?'abierto':''}">${NAV.slice(4).map(bt).join('')}</div><button class="bmas ${enMas||S.mas?'on':''}" data-a="mas" aria-expanded="${!!S.mas}">${icono('mas','☰')}<span>Más</span></button>`;
}
function pintarAviso(){
  const t=S.demo?'Estás viendo datos de ejemplo. Nada de esto se guarda.':estadoBase=='cargando'?'Cargando…':estadoBase=='sin'?'Acá no se pueden guardar datos. Abrí el link con tu cuenta de Claude.':estadoBase=='error'?'No se pudieron leer los datos. Si te compartieron el sistema, pedí permiso de editor.':!S.reservas.length?'Todavía no hay reservas cargadas.':'';
  const b=S.demo?'<button class="btn ch" data-a="demo">Salir del ejemplo</button>':!S.reservas.length&&estadoBase!='cargando'?'<button class="btn ch" data-a="demo">Ver con datos de ejemplo</button>':'';
  $('#aviso').innerHTML=t?`<div class="av"><span>${t}</span>${b}</div>`:'';
}
function pintar(){
  pintarNav();pintarAviso();
  const f=document.activeElement,id=f&&f.id,pos=f&&f.selectionStart;
  // no pisar un campo que se está escribiendo en la lista de casitas
  if(S.vista=='estado'&&f?.matches?.('[data-precio],[data-nota]'))return;
  $('#vista').innerHTML=VISTAS[S.vista]();
  ubicarPanel();
  if(id&&['nota','qllega','qsale','buscar'].includes(id)){const e=document.getElementById(id);e?.focus();if(pos!=null)try{e.setSelectionRange(pos,pos)}catch{}}
}

// El panel se ubica en el día S.desde; al deslizar, S.desde lo acompaña.
function ubicarPanel(){const t=$('.tabla');if(t)t.scrollLeft=(S.desde-S.gIni)*S.gD}
document.addEventListener('scroll',e=>{const t=e.target;if(!t.classList?.contains('tabla'))return;
  S.desde=S.gIni+Math.round(t.scrollLeft/S.gD);const x=$('#desdeTxt');if(x)x.textContent=corta(S.desde)},true);
// En la compu también se puede arrastrar con el mouse.
let arr=null,arrastro=false;
document.addEventListener('pointerdown',e=>{arrastro=false;const t=e.pointerType=='mouse'&&e.button==0&&e.target.closest('.tabla');arr=t?{t,x:e.clientX,s:t.scrollLeft}:null});
document.addEventListener('pointermove',e=>{if(!arr)return;const d=e.clientX-arr.x;if(Math.abs(d)>5)arrastro=true;if(arrastro)arr.t.scrollLeft=arr.s-d});
document.addEventListener('pointerup',()=>{arr=null});
document.addEventListener('click',e=>{if(arrastro&&e.target.closest('.tabla')){e.stopPropagation();e.preventDefault()}arrastro=false},true);

// ---- guardado ----
const nuevoId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
async function escribir(col,id,datos){
  if(S.demo){aplicar(col,id,datos);pintar();return true}
  if(!db){toast('No se puede guardar desde acá.');return false}
  try{const ref=db.doc(col+'/'+id);datos?await ref.set(datos):await ref.delete();return true}
  catch(e){toast(e?.code=='permission_denied'||/denied|permission/i.test(e?.message)?'No tenés permiso para cambiar. Pedí que te pongan como editor.':'No se guardó. Probá de nuevo.');return false}
}
function aplicar(col,id,d){
  if(col=='casitas'){S.casitas={...S.casitas,[id]:d};return}
  const l=S[col].filter(x=>x.id!==id);if(d)l.push({...d,id});S[col]=l;
}
const cambiarCasita=(c,cambio)=>escribir('casitas',String(c),{estado:estadoDe(c),precio:precioDe(c),nota:S.casitas[c]?.nota||'',...cambio});
const cambiarRes=(id,cambio)=>{const r=S.reservas.find(x=>x.id==id);if(!r)return;const{id:_,...d}=r;return escribir('reservas',id,{...d,...cambio})};

let real=null;
function demo(){
  if(S.demo){S.demo=false;Object.assign(S,real);pintar();return}
  real={reservas:S.reservas,casitas:S.casitas,notas:S.notas};
  const h=hoyN(),m=(c,d,n,nombre,p,o,pg)=>{const t=cotizar(BASE[c].precio,n).total;return{id:'ej'+c+d,casita:c,llega:fecha(h+d),sale:fecha(h+d+n),nombre,personas:p,origen:o,total:t,pagado:pg=='P'?t:pg=='S'?Math.round(t*.3):0,dni:String(30000000+c*100+d+50),tel:'3515550100',mail:'',patente:'',mascota:'',notas:''}};
  Object.assign(S,{demo:true,desde:h-1,reservas:[m(1,1,3,'Laura Gómez',3,'w','S'),m(1,6,5,'Marcos Rivas',4,'b','S'),m(2,-3,3,'Carla Ferrari',4,'b','S'),m(2,5,7,'Familia Sosa',3,'w','X'),m(3,0,2,'Pablo Luna',2,'d','P'),m(3,8,6,'Julieta Ortiz',2,'a','S'),m(4,-1,3,'Sofía Díaz',2,'i','S'),m(4,4,3,'Julián Paz',2,'b','X'),m(5,2,7,'Ana Molina',2,'t','S')],casitas:{1:{estado:'sucia'},5:{estado:'arreglo',nota:'Revisar la ducha'}},notas:[{id:'n1',autor:'Papá',texto:'Comprar dos focos para la galería.',cuando:Date.now()}]});
  pintar();
}

// ---- reserva: ficha, formulario y voucher ----
const cerrar=()=>{$('#modal').hidden=true;S.form=null};
function abrirForm(r){
  S.tocado=false;S.aviso=0;
  const h=hoyN();
  S.form=r?{...r,manual:true}:{id:null,casita:S.vista=='casita'?S.casita:1,llega:fecha(h),sale:fecha(h+2),personas:2,origen:'w',nombre:'',dni:'',tel:'',mail:'',ciudad:'',patente:'',mascota:'',medio:'',ropa:'',notas:'',total:null,pagado:0,manual:false};
  pintarForm();
}
function pintarForm(){
  const r=S.form,v=k=>esc(r[k]??'');
  const inp=(k,l,extra='',cls='')=>`<label class="${cls}">${l}<input data-k="${k}" id="f_${k}" value="${v(k)}" ${extra}></label>`;
  const sel=(k,l,ops)=>`<label>${l}<select data-k="${k}" id="f_${k}">${ops.map(([o,t])=>`<option value="${o}" ${String(r[k])==String(o)?'selected':''}>${t}</option>`).join('')}</select></label>`;
  $('#hoja').innerHTML=`<button class="x" data-a="cerrar" aria-label="Cerrar">×</button><h1>${r.id?'Editar reserva':'Nueva reserva'}</h1><form id="form" novalidate>
  <div class="sec" style="--c:#2F5D8C"><h3>1 · Estadía</h3><div class="f">${sel('casita','Casita',[1,2,3,4,5].map(c=>[c,`Casita ${c} (para ${BASE[c].pers})`]))}${inp('llega','Llegada','type="date"')}${inp('sale','Salida','type="date"')}${inp('personas','Personas','type="number" min="1" max="6"')}${sel('origen','Vino por',Object.entries(ORI).map(([k,o])=>[k,o[0]]))}<label>Noches<input id="f_noches" disabled></label>${sel('ropa','Ropa de cama',[['','Sin definir'],['c','Con ropa (C/R)'],['s','Sin ropa (S/R)']])}</div></div>
  <div class="sec" style="--c:#4C6B3C"><h3>2 · Huésped</h3><div class="acc" style="margin-bottom:8px"><button type="button" class="btn ch" data-a="copiarPedido">Copiar mensaje para pedir datos</button><button type="button" class="btn ch p" data-a="abrirPegar">Pegar datos del huésped</button></div><div id="pegar" hidden><textarea id="pegado" rows="5" aria-label="Respuesta del huésped" placeholder="Mantené apretado acá y tocá Pegar"></textarea><button type="button" class="btn p" data-a="leerPegado" style="margin:6px 0">Completar los campos</button></div><p id="entendi" style="line-height:1.5;margin-bottom:8px" hidden></p><div class="f">${inp('nombre','Nombre completo','autocomplete="off"','w2')}${inp('dni','DNI','inputmode="numeric"')}${inp('tel','Teléfono','type="tel"')}${inp('mail','Mail','type="email"','w2')}${inp('ciudad','Ciudad')}${inp('patente','Patente del auto')}${inp('mascota','Mascota')}</div></div>
  <div class="sec" style="--c:#8a6400"><h3>3 · Pago</h3><div class="f">${inp('total','Total','type="number" min="0"')}${inp('pagado','Pagado hasta ahora','type="number" min="0"')}${inp('medio','Cómo pagó')}</div><p id="cuenta" style="margin-top:8px;line-height:1.5"></p><div class="acc" style="margin-top:6px"><button type="button" class="btn ch" data-a="pusoSena">Ya pagó la seña</button><button type="button" class="btn ch" data-a="pusoTodo">Pagó todo</button><button type="button" class="btn ch" data-a="calc">Volver a calcular con promo</button></div></div>
  <div class="sec" style="--c:#C25779"><h3>4 · Notas</h3><textarea data-k="notas" id="f_notas" rows="2" aria-label="Notas">${v('notas')}</textarea></div>
  <p id="error" class="no" hidden></p><div class="acc"><button type="submit" class="btn p">Guardar reserva</button>${r.id?'<button type="button" class="btn" data-a="borrar">Borrar reserva</button>':''}</div></form>`;
  $('#modal').hidden=false;cuentas();
}
function cuentas(){
  const r=S.form,n=r.llega&&r.sale?noches(r):0,k=n>0?cotizar(precioDe(r.casita),n):null;
  if(k&&!r.manual)r.total=k.total;
  $('#f_total').value=r.total??'';$('#f_noches').value=n>0?n:'—';
  $('#cuenta').innerHTML=esAirbnb(r)?'Lo cobra <b>Airbnb</b>: no cuenta como deuda.':k?`${plata(k.precio)} x ${n} = ${plata(k.lleno)}${k.desc?` · ${k.promo}: -${plata(k.desc)}`:''}<br>Seña 30%: <b>${plata(Math.round((r.total||0)*.3))}</b> · Saldo: <b>${plata((r.total||0)-(+r.pagado||0))}</b>`:'';
}
async function guardar(){
  const r=S.form,err=t=>{const e=$('#error');e.textContent=t;e.hidden=false};
  if(!r.nombre.trim())return err('Falta el nombre.');
  if(!r.llega||!r.sale||noches(r)<1)return err('La salida tiene que ser después de la llegada.');
  const x=choca(S.reservas,r.casita,num(r.llega),num(r.sale),r.id);
  if(x.length)return err(`La casita ${r.casita} ya está ocupada: ${x[0].nombre}, ${corta(num(x[0].llega))} al ${corta(num(x[0].sale))}.`);
  if(r.personas>BASE[r.casita].pers)return err(`La casita ${r.casita} es para ${BASE[r.casita].pers} personas.`);
  const{id,...d}=r;d.casita=+d.casita;d.personas=+d.personas||1;d.total=+d.total||0;d.pagado=+d.pagado||0;d.nombre=d.nombre.trim();
  const nid=id||nuevoId();
  const previa=S.reservas.find(x=>x.id==id),otras=previa?(juntar(previa,S.reservas).partes||[]).filter(x=>x.id!=id):[];
  if(await escribir('reservas',nid,d)){
    const cambios=Object.fromEntries(CAMPOS_H.map(c=>c[0]).filter(k=>(d[k]||'')!=(previa?.[k]||'')).map(k=>[k,d[k]||'']));
    if(Object.keys(cambios).length)for(const{id:oid,...o}of otras)await escribir('reservas',oid,{...o,...cambios});S.form=null;ficha(nid,d);toast('Reserva guardada')}
}
function ficha(id,datos){
  let r=S.reservas.find(x=>x.id==id)||(datos&&{...datos,id});if(!r)return;
  const p=(a,b)=>`<p><span>${a}</span><b>${esc(b)}</b></p>`;
  r=juntar(r,S.reservas);
  $('#hoja').innerHTML=`<button class="x" data-a="cerrar" aria-label="Cerrar">×</button><h1>Voucher</h1><div class="sub">${pago(r)[0]} · vino por ${ORI[r.origen]?.[0]||''}</div>
  <div class="vou" style="margin-top:10px"><div class="vh"><img src="logo.png" alt=""><div><b>Casitas Ayllu</b><small>Voucher de reserva</small></div></div><div class="vb">${p('Huésped',r.nombre+' · '+r.personas+' pers.')}${r.dni?p('DNI',r.dni):''}${r.partes?r.partes.map(x=>p('Casita '+x.casita,plata(x.total))).join(''):p('Casita','Casita '+r.casita)}${ROPA[r.ropa]?p('Ropa de cama',r.ropa=='c'?'Con ropa':'Sin ropa'):''}${p('Llegada',larga(num(r.llega)))}${p('Salida',larga(num(r.sale)))}${p('Total ('+noches(r)+' noches)',plata(r.total))}${esAirbnb(r)?p('Pago','Por Airbnb'):p('Pagado',plata(r.pagado))+p('Saldo',plata(debe(r)))}${p('Llegada: horario',DATOS.entrada)}${p('Salida: horario',DATOS.salida)}${esAirbnb(r)?'':`<div class="alias"><span>Alias para transferir</span><b>${esc(DATOS.alias)}</b></div>`}<small>${LUGAR}<br>${CONTACTO}</small></div></div>
  <div class="caja"><h3>Datos del huésped</h3><p style="line-height:1.6">Tel: ${esc(r.tel||'—')}<br>Mail: ${esc(r.mail||'—')}<br>Ciudad: ${esc(r.ciudad||'—')}<br>Patente: ${esc(r.patente||'—')} · Mascota: ${esc(r.mascota||'—')}${r.notas?`<br>Notas: ${esc(r.notas)}`:''}</p></div>
${r.partes?`<div class="caja"><p>Alquila <b>${r.partes.length} casitas</b>. El recibo, el voucher y el recordatorio salen juntos, con el total.</p></div>`:''}
<p><b>Mandar recibo en PDF</b> (antes del voucher):</p><div class="caja" style="margin:6px 0"><p style="line-height:1.6">Noches: <b>${noches(r)}</b> · Personas: <b>${r.personas}</b><br>Total: <b>${plata(r.total)}</b> · ${esAirbnb(r)?'Pago: <b>por Airbnb</b>':`${senaRecibo(r)[0]}: <b>${plata(senaRecibo(r)[1])}</b><br>Alias: <b>${esc(DATOS.alias)}</b>`}</p></div><div class="acc" style="margin:6px 0 12px"><button class="btn wa doc" data-a="reciboWa" data-doc="Recibo" data-id="${esc(r.id)}" disabled>Recibo por WhatsApp</button><button class="btn p doc" data-a="reciboMail" data-doc="Recibo" data-id="${esc(r.id)}" disabled>Recibo por mail</button></div>
<p><b>Mandar voucher en PDF:</b></p><div class="acc" style="margin:6px 0 12px"><button class="btn wa doc" data-doc="Voucher" data-a="porWa" data-id="${esc(r.id)}" disabled>Mandar por WhatsApp</button><button class="btn p doc" data-doc="Voucher" data-a="porMail" data-id="${esc(r.id)}" disabled>Mandar por mail</button></div><div id="extra"></div>
  <p><b>Pedirle los datos:</b></p><div class="acc" style="margin:6px 0 12px"><a class="btn wa ch" target="_blank" rel="noopener" href="https://wa.me/${telWa(r.tel)}?text=${encodeURIComponent(msjPedirDatos())}">Por WhatsApp</a><button class="btn ch" data-a="copiarPedido">Copiar</button></div>
  <p><b>Mandar recordatorio:</b></p><div class="acc" style="margin:6px 0 12px">${botonesMsj(r,'rec')}<button class="btn ch" data-a="copiarMsj" data-id="${esc(r.id)}" data-t="rec">Copiar</button></div>
  <button class="btn p" data-a="editar" data-id="${esc(r.id)}">Editar</button>`;
  $('#modal').hidden=false;
  DOCS={};for(const t of ['Voucher','Recibo'])armarDoc(r,t).then(v=>{DOCS[t]=v;document.querySelectorAll('.doc').forEach(e=>{if(e.dataset.id==v.id&&e.dataset.doc==t)e.disabled=false})});
}
let DOCS={},V=null,descargas=null; // V: el último documento que se mandó
// Si no se puede crear el archivo (cuenta sin ese permiso), queda la imagen para compartir a mano.
function verImagen(){
  $('#extra').innerHTML=`<div class="caja"><p>Desde acá no se puede crear el PDF. <b>Mantené apretada la imagen</b> y elegí Compartir.</p><img src="${V.img}" alt="${V.tipo}" style="width:100%;margin-top:8px;border-radius:8px"></div>`;
  $('#extra').scrollIntoView({behavior:'smooth'});
}
// Un link de WhatsApp no puede llevar archivos: el PDF sale por el menú de compartir del celu.
async function mandarPdf(r,por,tipo){
  V=DOCS[tipo];if(!V||V.id!=r.id)return;
  if(!descargas)return verImagen();
  try{await descargas.save({filename:V.nombre,data:V.pdf})}
  catch(e){if(e?.code!='declined')verImagen();return}
  const t=telWa(r.tel);
  $('#extra').innerHTML=por=='wa'?`<div class="caja"><p>En el menú que se abre elegí <b>WhatsApp</b>. Si en vez de eso se descargó, abrí el chat y adjuntá el PDF.</p>${t?`<a class="btn wa ch" style="margin-top:8px" target="_blank" rel="noopener" href="https://wa.me/${t}">Abrir el chat</a>`:''}</div>`:`<div class="caja"><p>En el menú que se abre elegí <b>Mail</b>. Si en vez de eso se descargó, adjuntá el PDF en un correo.${r.mail?'<br>Para: <b>'+esc(r.mail)+'</b>':''}</p></div>`;
}
function porCorreo(r,tipo){
  if(mcp&&r.mail&&!S.demo&&DOCS[tipo]?.id==r.id){V=DOCS[tipo];confirmarMail(r,tipo)}else mandarPdf(r,'mail',tipo);
}
async function copiar(t){
  try{await navigator.clipboard.writeText(t);toast('Copiado. Pegalo en el chat de WhatsApp.')}
  catch{const e=document.createElement('textarea');e.value=t;e.rows=8;($('#modal').hidden?$('#vista'):$('#hoja')).prepend(e);e.select();toast('Mantené apretado el texto para copiarlo.')}
}
function confirmarMail(r,tipo){
  const vou=tipo=='Voucher'||tipo=='Recibo',asunto=tipo=='Recibo'?'Tu recibo de Casitas Ayllu':vou?'Tu reserva en Casitas Ayllu':'Te esperamos en Casitas Ayllu';
  const txt=tipo=='Recibo'?`Hola ${r.nombre.split(' ')[0]}, te mandamos adjunto el recibo con el total, la seña y el alias. Casitas Ayllu`:vou?`Hola ${r.nombre.split(' ')[0]}, te mandamos adjunto el voucher de tu reserva. ¡Te esperamos! Casitas Ayllu`:msjRecordatorio(r).replace(/\*/g,'');
  $('#hoja').innerHTML=`<button class="x" data-a="cerrar" aria-label="Cerrar">×</button><h1>Mandar mail</h1><div class="caja"><p>Para: <b>${esc(r.mail)}</b><br>Asunto: <b>${asunto}</b></p><pre>${esc(txt)}</pre><p>${vou?'📎 '+esc(V.nombre)+'<br>':''}Sale desde tu cuenta de Gmail.</p></div><div class="acc"><button class="btn p" data-a="enviar">Enviar ahora</button><button class="btn" data-a="cerrar">Cancelar</button></div>`;
  $('#modal').hidden=false;const m={to:[r.mail.trim()],subject:asunto,body:txt};
  confirmarMail.m=m;confirmarMail.listo=vou?aBase64(V.pdf).then(c=>{m.attachments=[{filename:V.nombre,mimeType:'application/pdf',content:c}]}):null;
}
async function enviar(b){
  if(S.demo)return toast('En el ejemplo no se mandan mails.');
  if(!mcp)return toast('El mail no está disponible en esta cuenta. Usá WhatsApp o Copiar.');
  b.disabled=true;
  try{await confirmarMail.listo;await mcp.callTool('Gmail','send_message',confirmarMail.m);cerrar();toast('Mail enviado.')}
  catch(e){b.disabled=false;toast('No se pudo mandar. Revisá que Gmail esté conectado, y mirá en Enviados antes de reintentar.')}
}

// ---- clics ----
document.addEventListener('click',ev=>{
  const b=ev.target.closest('[data-a]');if(!b)return;
  const{a,id,c,n,v,t,e}=b.dataset,r=S.reservas.find(x=>x.id==id);
  const acciones={
    mas(){S.mas=!S.mas;pintarNav()},
    copiarPedido(){copiar(msjPedirDatos())},
    abrirPegar(){$('#pegar').hidden=false;$('#pegado').focus()},
    leerPegado(){
      const d=leerDatos($('#pegado').value),p=$('#entendi'),antes=[];p.hidden=false;
      if(!Object.keys(d).length){p.textContent='No reconocí ningún dato. Revisá que hayas pegado la respuesta, o cargalos a mano.';return}
      for(const[k,v]of Object.entries(d)){if(S.form[k]&&S.form[k]!=v)antes.push(CAMPOS_H.find(c=>c[0]==k)[1]+' decía '+S.form[k]);S.form[k]=v;$('#f_'+k).value=v}
      S.tocado=true;$('#pegar').hidden=true;
      const faltan=CAMPOS_H.filter(c=>!d[c[0]]).map(c=>c[1]);
      p.innerHTML=`<b>Completé:</b> ${esc(CAMPOS_H.filter(c=>d[c[0]]).map(c=>c[1]+' '+d[c[0]]).join(' · '))}${faltan.length?`<br><b>No vino:</b> ${esc(faltan.join(', '))}`:''}${antes.length?`<br><b>Cambié:</b> ${esc(antes.join(' · '))}`:''}<br>Revisalo y tocá <b>Guardar reserva</b>.`;
    },
    ir(){const a=b.dataset.ir;
      if(a=='cobros'){(S.atras=S.atras||[]).push(S.vista);S.vista='cobros';pintar();scrollTo(0,0)}
      else{const e=document.getElementById(a);e.scrollIntoView({behavior:'smooth',block:'start'});e.classList.add('marca');setTimeout(()=>e.classList.remove('marca'),1500)}},
    vista(){if(v!=S.vista)(S.atras=S.atras||[]).push(S.vista);S.mas=false;S.vista=v;cerrar();pintar();scrollTo(0,0)},
    casita(){if(S.vista!='casita')(S.atras=S.atras||[]).push(S.vista);S.casita=+c;S.vista='casita';if(S.consulta.llega)S.mes=S.consulta.llega.slice(0,7);pintar();scrollTo(0,0)},
    mover(){S.desde+=+n;pintar()},hoy(){S.desde=hoyN()-1;pintar()},
    mes(){const d=new Date(S.mes+'-01T00:00:00Z');d.setUTCMonth(d.getUTCMonth()+ +n);S.mes=d.toISOString().slice(0,7);pintar()},
    dia(){const q=S.consulta,x=fecha(+n);if(!q.llega||q.sale||x<=q.llega){q.llega=x;q.sale=''}else q.sale=x;pintar()},
    copiar(){const q=S.consulta,k=[S.casita,precioDe(S.casita),q.llega&&num(q.llega),q.sale&&num(q.sale)];copiar(t=='tiene'?msjEquipo(S.casita):t=='cierre'?msjCierre(...k):msjDisponible(...k))},
    reservar(){abrirForm();Object.assign(S.form,{casita:S.casita,llega:S.consulta.llega,sale:S.consulta.sale,personas:BASE[S.casita].pers});pintarForm()},
    nueva(){abrirForm()},editar(){abrirForm(r)},ver(){ficha(id)},cerrar,
    pusoSena(){S.tocado=true;S.form.pagado=Math.round((S.form.total||0)*.3);$('#f_pagado').value=S.form.pagado;cuentas()},
    pusoTodo(){S.tocado=true;S.form.pagado=S.form.total||0;$('#f_pagado').value=S.form.pagado;cuentas()},
    calc(){S.tocado=true;S.form.manual=false;cuentas()},
    borrar(){if(b.dataset.seguro){escribir('reservas',S.form.id,null).then(ok=>{if(ok){cerrar();toast('Reserva borrada')}})}else{b.dataset.seguro=1;b.textContent='Tocá otra vez para borrar'}},
    borrarNota(){if(b.dataset.seguro)escribir('notas',id,null);else{b.dataset.seguro=1;b.textContent='¿Seguro?'}},
    async guardarNota(){const x=S.borrador.trim();if(!x)return;if(await escribir('notas',nuevoId(),{autor:S.autor,texto:x,cuando:Date.now()})){S.borrador='';pintar()}},
    limpia(){cambiarCasita(c,{estado:'limpia',nota:''})},estado(){cambiarCasita(c,{estado:e})},
    avisado(){cambiarRes(id,{avisado:true})},cobrado(){if(b.dataset.seguro)cambiarRes(id,{pagado:r.total});else{b.dataset.seguro=1;b.textContent='Confirmar'}},
    porWa(){mandarPdf(juntar(r,S.reservas),'wa','Voucher')},reciboWa(){mandarPdf(juntar(r,S.reservas),'wa','Recibo')},
    porMail(){porCorreo(juntar(r,S.reservas),'Voucher')},reciboMail(){porCorreo(juntar(r,S.reservas),'Recibo')},
    copiarMsj(){copiar(msjRecordatorio(juntar(r,S.reservas)))},mail(){confirmarMail(juntar(r,S.reservas),t)},enviar(){enviar(b)},demo
  };
  acciones[a]?.();
});
// Salir tocando afuera o deslizando. Si hay un formulario con cambios, pide repetir el gesto.
function salirDeVentana(){
  if(S.form&&S.tocado&&Date.now()-S.aviso>4000){S.aviso=Date.now();return toast('Tenés cambios sin guardar. Repetí para salir igual.')}
  cerrar();
}
const cerrarMas=()=>{S.mas=false;pintarNav()};
let toque=null,desde=null;
document.addEventListener('pointerdown',e=>{desde=e.target},true);
document.addEventListener('click',e=>{
  if(e.target.id=='modal'&&desde===e.target)salirDeVentana();
  else if(S.mas&&!e.composedPath().some(x=>x.id=='nav'))cerrarMas();
});
// Deslizar hacia la derecha = volver (cierra la ventana o el menú, o va a la sección anterior).
document.addEventListener('touchstart',e=>{const t=e.touches[0];
  toque=e.touches.length==1&&!e.target.closest('.tabla,input,textarea,select,pre')?{x:t.clientX,y:t.clientY,h:Date.now()}:null},{passive:true});
document.addEventListener('touchend',e=>{if(!toque)return;const t=e.changedTouches[0],dx=t.clientX-toque.x,dy=t.clientY-toque.y,ms=Date.now()-toque.h;toque=null;
  if(dx<70||Math.abs(dy)>dx*0.6||ms>700)return;
  if(!$('#modal').hidden)return salirDeVentana();
  if(S.mas)return cerrarMas();
  const v=S.atras?.pop();if(v){S.vista=v;pintar();scrollTo(0,0)}
},{passive:true});
document.addEventListener('submit',e=>{e.preventDefault();guardar()});
document.addEventListener('input',ev=>{
  const x=ev.target;
  if(x.dataset.k&&S.form){S.tocado=true;const k=x.dataset.k;S.form[k]=['casita','personas','total','pagado'].includes(k)?(x.value===''?'':+x.value):x.value;if(k=='total')S.form.manual=true;if(['casita','llega','sale'].includes(k))S.form.manual=false;if(k!='total')cuentas()}
  if(x.id=='nota')S.borrador=x.value;
  if(x.id=='buscar')S.buscar=x.value;
  if(x.id=='buscar')document.querySelectorAll('.bus').forEach(f=>f.hidden=!f.dataset.t.includes(x.value.toLowerCase()));
});
document.addEventListener('change',ev=>{
  const fi=ev.target.dataset?.filtro;if(fi){S.filtro[fi]=ev.target.value;pintar();return}
  const x=ev.target;
  if(x.id=='qllega'||x.id=='qsale'){S.consulta[x.id.slice(1)]=x.value;if(x.id=='qllega'&&x.value)S.mes=x.value.slice(0,7);pintar()}
  if(x.id=='autor')S.autor=x.value;
  if(x.dataset.precio&&+x.value>0)cambiarCasita(x.dataset.precio,{precio:+x.value});
  if(x.dataset.nota)cambiarCasita(x.dataset.nota,{nota:x.value});
});
let ancho=innerWidth,alto=innerHeight;
addEventListener('resize',()=>{if(Math.abs(innerWidth-ancho)>20||Math.abs(innerHeight-alto)>150){ancho=innerWidth;alto=innerHeight;pintar()}});

// ---- arranque ----
hot?.snapshot(()=>({vista:S.vista,form:S.form,borrador:S.borrador,consulta:S.consulta,casita:S.casita,autor:S.autor}));
function arrancar(d){
  Object.assign(S,Object.fromEntries(Object.entries(d||{}).filter(([,v])=>v!=null)));
  pintar();if(S.form)pintarForm();conectar();
}
async function conectar(){
  if(!window.claude?.use){estadoBase='sin';pintar();return}
  claude.use('mcp').then(m=>mcp=m);
  claude.use('downloads').then(d=>descargas=d);
  db=await claude.use('db');
  if(!db){estadoBase='sin';pintar();return}
  const espera=setTimeout(()=>{if(estadoBase=='cargando'){estadoBase='error';pintar()}},10000);
  for(const col of['reservas','casitas','notas'])db.collection(col).onSnapshot(s=>{
    clearTimeout(espera);estadoBase='bien';
    const docs=s.docs.map(x=>({...x.data(),id:x.id})),val=col=='casitas'?Object.fromEntries(docs.map(x=>[x.id,x])):docs;
    if(S.demo)real[col]=val;else{S[col]=val;pintar()}
  },()=>{clearTimeout(espera);estadoBase='error';pintar()});
}
hot?.ready?hot.ready(arrancar):arrancar(hot?.data);

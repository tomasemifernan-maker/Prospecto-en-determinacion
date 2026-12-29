// Datos fijos del complejo y cuentas. Todo lo que cambia se guarda en la base.
// Color de cada marca: [nombre, color, fondo si es degradado, color del texto]
const ORI={w:['WhatsApp','#25D366','','#06280f'],b:['Booking','#003580'],d:['Despegar','#7B2FF7'],a:['Airbnb','#FF385C'],i:['Instagram','#D62976','linear-gradient(100deg,#F77F1B,#D62976 55%,#8134AF)'],t:['Teléfono','#2B2B2B']};
const estiloOri=k=>{const o=ORI[k]||['','#765c50'];return `background:${o[2]||o[1]};color:${o[3]||'#fff'}`};
const ESTADOS={limpia:['Limpia','#4C6B3C'],sucia:['Para limpiar','#B7870F'],arreglo:['Mantenimiento','#8E2F2F']};
const BASE={1:{pers:4,precio:80000,cocina:'Cocina a gas'},2:{pers:4,precio:80000,cocina:'Horno y anafe eléctrico'},3:{pers:2,precio:60000,cocina:'Cocina a gas'},4:{pers:2,precio:60000,cocina:'Horno y anafe eléctrico'},5:{pers:2,precio:60000,cocina:'Horno y anafe eléctrico'}};
// Completar cuando estén confirmados (salen en el voucher).
// Ropa de cama: c = con (C/R), s = sin (S/R), vacío = sin definir.
const ROPA={c:['C/R','Con ropa de cama'],s:['S/R','Sin ropa de cama']};
const DATOS={entrada:'hasta las 14HS',salida:'a las 10HS',alias:'casitasayllu'};
const CONTACTO='WhatsApp 354 651 3006 · @casitasayllu';
const LUGAR='Fader y Ojeda, Santa Mónica, Santa Rosa de Calamuchita';
const equipo=n=>['❄️ Aire acondicionado inverter frío/calor',`🍳 ${BASE[n].cocina} y heladera`,'🍽️ Vajilla y utensilios de cocina','🚿 Agua fría y caliente','🛏️ Ropa de cama','📺 Smart TV','🔥 Parrilla y parque','🚗 Cochera semicubierta','🐾 Aceptamos mascotas','🚭 No se puede fumar'];

const DIA=864e5;
const num=f=>Math.round(Date.parse(f+'T00:00:00Z')/DIA);
const fecha=n=>new Date(n*DIA).toISOString().slice(0,10);
const hoyN=()=>{const d=new Date();return Math.round(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/DIA)};
const fmt=(n,o)=>new Intl.DateTimeFormat('es-AR',{timeZone:'UTC',...o}).format(new Date(n*DIA));
const corta=n=>fmt(n,{day:'numeric',month:'short'}).replace('.','');
const larga=n=>fmt(n,{weekday:'long',day:'numeric',month:'long'}).replace(',','');
const plata=v=>'$'+Math.round(v||0).toLocaleString('es-AR');
const noches=r=>num(r.sale)-num(r.llega);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

// Promos: más de 4 noches 10%; cada 7 noches se pagan 6. No se suman: vale la mejor para el huésped.
function cotizar(precio,n){
  const lleno=precio*n;let total=lleno,promo='';
  if(n>4){total=lleno*0.9;promo='Promo más de 4 noches (10%)'}
  const siete=precio*(n-Math.floor(n/7));
  if(n>=7&&siete<total){total=siete;promo='Promo 7 noches, pagás 6'}
  total=Math.round(total);
  return {n,precio,lleno,total,desc:lleno-total,promo,sena:Math.round(total*0.3),saldo:total-Math.round(total*0.3)};
}
// La salida libera el día: dos reservas pueden tocarse.
const choca=(lista,casita,llega,sale,menosId)=>lista.filter(r=>r.id!==menosId&&r.casita==casita&&num(r.llega)<sale&&num(r.sale)>llega);
// Color de cada reserva: solo su estado, como en el Excel. "Alojados" sale solo, según la fecha de hoy.
const ESTADO_RES={t:['Tentativa (sin seña)','#C62828','#fff'],r:['Garantizada (con seña)','#F2C230','#2b1c18'],i:['In house','#2E7D4F','#fff']};
// Lo de Airbnb lo cobra Airbnb: nunca cuenta como deuda, diga lo que diga "pagado".
const esAirbnb=x=>x.origen=='a';
const debe=x=>esAirbnb(x)?0:Math.max(0,(+x.total||0)-(+x.pagado||0));
const suma=(l,f)=>l.reduce((a,x)=>a+f(x),0);
function cuentaDe(l){
  const total=suma(l,x=>+x.total||0),airbnb=suma(l,x=>esAirbnb(x)?+x.total||0:0),falta=suma(l,debe),cobrado=total-airbnb-falta;
  return {total,airbnb,falta,cobrado,pc:total>airbnb?Math.round(cobrado*100/(total-airbnb)):0};
}
const estadoRes=x=>num(x.llega)<=hoyN()&&hoyN()<num(x.sale)?'i':x.pagado>0||esAirbnb(x)?'r':'t';
const estiloRes=x=>{const e=ESTADO_RES[estadoRes(x)];return `background:${e[1]};color:${e[2]}`};
const pago=r=>esAirbnb(r)?['Airbnb','#D6294A']:(r.pagado||0)>=(r.total||0)?['Pagado','#3F8F52']:(r.pagado||0)>0?['Debe '+plata(r.total-r.pagado),'#8a6400']:['Falta señar','#B3261E'];
function telWa(t){let d=String(t||'').replace(/\D/g,'');if(!d)return'';if(d.startsWith('549'))return d;if(d.startsWith('54'))d=d.slice(2);d=d.replace(/^0/,'');
  // número argentino con 15 después de la característica: 351 15 555-1234
  if(d.length==12)for(const i of[2,3,4])if(d.substr(i,2)=='15'){d=d.slice(0,i)+d.slice(i+2);break}
  return '549'+d}

// Tres mensajes separados: disponibilidad y precio, qué tiene, y el cierre con seña y datos.
const cuantas=n=>n+(n==1?' noche':' noches');
function msjDisponible(casita,precio,llega,sale){
  const c=cotizar(precio,sale-llega);
  return `¡Hola! Gracias por escribirnos 😊

La *casita ${casita}* (para ${BASE[casita].pers} personas) está disponible:
📅 Del ${larga(llega)} al ${larga(sale)} (${cuantas(c.n)})

${plata(c.precio)} x ${c.n} = ${plata(c.lleno)}${c.desc?`\n${c.promo}: -${plata(c.desc)}`:''}
*Total: ${plata(c.total)}*`;
}
function msjEquipo(casita){
  return `*La casita ${casita} tiene:*
${equipo(casita).join('\n')}`;
}
function msjCierre(casita,precio,llega,sale){
  const c=cotizar(precio,sale-llega);
  return `¡Genial! Para dejar reservada la casita ${casita} del ${corta(llega)} al ${corta(sale)}:

*Seña (30%): ${plata(c.sena)}*
Alias para transferir: *${DATOS.alias}*
Saldo al llegar: ${plata(c.saldo)}

Y mandanos:
1. Nombre completo
2. DNI
3. Un teléfono

¡Te esperamos! Casitas Ayllu`;
}
// Quien alquila varias casitas en las mismas fechas recibe un solo voucher, recibo y recordatorio.
function juntar(r,todas){
  const cl=x=>(x.nombre||'').trim().toLowerCase();
  const g=[r,...todas.filter(x=>x.id!=r.id&&cl(x)==cl(r)&&x.llega==r.llega&&x.sale==r.sale)].sort((a,b)=>a.casita-b.casita);
  if(g.length<2)return r;
  const suma=k=>g.reduce((a,x)=>a+(+x[k]||0),0),dato=k=>r[k]||g.find(x=>x[k])?.[k]||'';
  return {...r,partes:g,total:suma('total'),pagado:suma('pagado'),personas:suma('personas'),ropa:g.every(x=>x.ropa==g[0].ropa)?g[0].ropa:'',dni:dato('dni'),tel:dato('tel'),mail:dato('mail')};
}
const lista=n=>n.length<2?String(n[0]):n.slice(0,-1).join(', ')+' y '+n.at(-1);
const nombreCasitas=r=>r.partes?'las casitas '+lista(r.partes.map(x=>x.casita)):'la casita '+r.casita;
// Pedir los datos al huésped y leer lo que contesta.
const CAMPOS_H=[['nombre','Nombre completo','nombre(?: completo| y apellidos?)?|apellidos? y nombres?'],['dni','DNI','d\\.?n\\.?i\\.?|documento'],['tel','Teléfono','tel[eé]fono|tel|cel(?:ular)?|whatsapp'],['mail','Mail','e-?mail|mail|correo(?: electr[oó]nico)?'],['ciudad','Ciudad','ciudad|localidad'],['patente','Patente del auto','patente(?: del auto)?'],['mascota','Mascota','mascotas?']];
const msjPedirDatos=()=>`¡Hola! Para completar tu reserva en Casitas Ayllu, copiá este mensaje, completalo y mandánoslo:

${CAMPOS_H.map(c=>c[1]+': ').join('\n')}`;
function leerDatos(texto){
  const d={},sueltas=[];
  for(let l of texto.split(/\n+/)){
    l=l.replace(/^\s*\[[^\]]*\]\s*[^:]*:\s*/,'').replace(/[*_]/g,'').replace(/^[\s\-•>]+/,'').trim();
    if(!l)continue;
    const c=CAMPOS_H.find(c=>new RegExp('^(?:'+c[2]+')\\s*[:=\\-]','i').test(l));
    if(c){const v=l.replace(new RegExp('^(?:'+c[2]+')\\s*[:=\\-]\\s*','i'),'').trim();if(v)d[c[0]]=v}else sueltas.push(l);
  }
  // Si contestó sin los títulos, reconoce lo que tiene una forma clara.
  for(const l of sueltas){
    let m;
    if(!d.mail&&(m=l.match(/[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+/)))d.mail=m[0];
    else if(!d.patente&&(m=l.match(/^([a-z]{2}\s?\d{3}\s?[a-z]{2}|[a-z]{3}\s?\d{3})$/i)))d.patente=m[1];
    else if(!d.dni&&/^\d{1,2}\.?\d{3}\.?\d{3}$/.test(l))d.dni=l;
    else if(!d.tel&&/^\+?[\d\s()\-]{10,}$/.test(l))d.tel=l;
    else if(!d.nombre&&/^\p{Lu}[\p{L}'’]+(\s+[\p{L}'’]+){1,4}$/u.test(l)&&!/^(hola|buen|gracias|mis|te|les|ah|dale|somos|vamos)/i.test(l))d.nombre=l;
  }
  if(d.dni)d.dni=d.dni.replace(/\D/g,'')||d.dni;
  if(d.patente)d.patente=d.patente.toUpperCase();
  return d;
}
function msjRecordatorio(r){
  const f=num(r.llega)-hoyN(),saldo=debe(r);
  return `Hola ${r.nombre.split(' ')[0]}, ${f>1?`¡faltan ${f} días!`:f==1?'¡mañana es el día!':'¡hoy es el día!'} Te esperamos el ${larga(num(r.llega))} en ${nombreCasitas(r)}, en ${LUGAR}.${saldo>0?` Recordá que queda un saldo de ${plata(saldo)}.`:''} Cualquier cosa escribinos al 354 651 3006.`;
}

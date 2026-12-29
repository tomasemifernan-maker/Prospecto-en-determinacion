// Voucher tipo documento: se dibuja en un canvas y se arma el PDF con esa imagen.
const sello=new Image();sello.src=LOGO;
function filasVoucher(r){
  return [['Huésped',r.nombre],...(r.dni?[['DNI',r.dni]]:[]),...(r.partes?[['Casitas',lista(r.partes.map(x=>x.casita))]]:[['Casita','Casita '+r.casita]]),...(ROPA[r.ropa]?[['Ropa de cama',r.ropa=='c'?'Con ropa':'Sin ropa']]:[]),['Personas',String(r.personas)],['Llegada',larga(num(r.llega))],['Salida',larga(num(r.sale))],['Noches',String(noches(r))],
    ...(r.partes?[['Detalle por casita',''],...r.partes.map(x=>['     Casita '+x.casita,plata(x.total)])]:[]),
    ['Total',plata(r.total)],...(esAirbnb(r)?[['Pago','Por Airbnb']]:[['Seña (30%)',plata(Math.round(r.total*0.3))],['Pagado',plata(r.pagado)],['Saldo a pagar',plata(debe(r))]])];
}
async function dibujarVoucher(r){
  try{await Promise.race([Promise.all([document.fonts.load('700 80px Caveat'),sello.decode()]),new Promise(ok=>setTimeout(ok,2500))])}catch{}
  const filas=filasVoucher(r),W=1240,H=1754+Math.max(0,filas.length-12)*66,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
  const t=(txt,px,py,font,color,al='left',max)=>{x.font=font;x.fillStyle=color;x.textAlign=al;x.fillText(txt,px,py,max)};
  x.fillStyle='#FCF9F4';x.fillRect(0,0,W,H);
  x.fillStyle='#1F1613';x.fillRect(0,0,W,300);
  if(sello.complete&&sello.naturalWidth){x.save();x.beginPath();x.arc(170,150,100,0,7);x.clip();x.drawImage(sello,70,50,200,200);x.restore()}
  t('Casitas Ayllu',310,155,'700 100px Caveat, cursive','#D9704A');
  t('Voucher de reserva',312,220,'38px Arial','#F6EFE6');
  t('Emitido el '+fmt(hoyN(),{day:'numeric',month:'long',year:'numeric'}),W-70,268,'24px Arial','#CDB9AB','right');
  let y=390;
  for(const [a,b] of filas){
    const fuerte=a=='Saldo a pagar';
    t(a,90,y,(fuerte?'700 40px':'32px')+' Arial',fuerte?'#A8442A':'#765c50');
    t(b,W-90,y,'700 '+(fuerte?44:33)+'px Arial',fuerte?'#A8442A':'#2b1c18','right',720);
    x.fillStyle='#E5D8CA';x.fillRect(90,y+24,W-180,2);y+=66;
  }
  y+=20;x.fillStyle='#F1E7DC';x.fillRect(90,y,W-180,162);
  [['Horario de llegada',DATOS.entrada],['Horario de salida',DATOS.salida]].forEach(([a,v],i)=>{
    const py=y+62+i*66;t(a,125,py,'30px Arial','#765c50');
    if(!v){x.fillStyle='#FDE9AE';x.fillRect(W-420,py-36,295,50)}
    t(v||'A COMPLETAR',W-135,py,'700 30px Arial',v?'#2b1c18':'#5c4400','right',600)});
  if(!esAirbnb(r))bloqueAlias(x,t,90,y+186,W-180);
  t(LUGAR,W/2,H-170,'28px Arial','#2b1c18','center',W-140);
  t(CONTACTO,W/2,H-120,'700 30px Arial','#A8442A','center');
  t('¡Te esperamos!',W/2,H-48,'700 54px Caveat, cursive','#A8442A','center');
  return c;
}
// El alias va aparte y bien destacado, para que el huésped no lo pase por alto.
function bloqueAlias(x,t,px,py,w){
  x.fillStyle='#A8442A';x.fillRect(px,py,w,150);
  t('ALIAS PARA TRANSFERIR',px+w/2,py+46,'700 28px Arial','#FBE3DA','center');
  t(DATOS.alias,px+w/2,py+118,'700 66px Arial','#FFFFFF','center');
  // Dónde quedó el alias, para ponerle encima texto de verdad en el PDF (así se puede copiar).
  x.canvas.alias={cx:px+w/2,y:py+118,letra:66,ancho:x.measureText(DATOS.alias).width};
}
// La seña que figura: lo que ya pagó, o el 30% si todavía no pagó nada.
const senaRecibo=r=>esAirbnb(r)?['Pago','Airbnb']:r.pagado>0?['Seña recibida',r.pagado]:['Seña (30%)',Math.round(r.total*0.3)];
// Recibo chico, para mandar antes del voucher.
async function dibujarRecibo(r){
  try{await Promise.race([Promise.all([document.fonts.load('700 80px Caveat'),sello.decode()]),new Promise(ok=>setTimeout(ok,2500))])}catch{}
  const det=r.partes?r.partes.map(x=>['Casita '+x.casita,plata(x.total)]):[],W=1080,H=1080+det.length*80,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
  const t=(txt,px,py,font,color,al='left',max)=>{x.font=font;x.fillStyle=color;x.textAlign=al;x.fillText(txt,px,py,max)};
  x.fillStyle='#FCF9F4';x.fillRect(0,0,W,H);
  x.fillStyle='#1F1613';x.fillRect(0,0,W,230);
  if(sello.complete&&sello.naturalWidth){x.save();x.beginPath();x.arc(150,115,78,0,7);x.clip();x.drawImage(sello,72,37,156,156);x.restore()}
  t('Casitas Ayllu',260,125,'700 90px Caveat, cursive','#D9704A');
  t('Recibo de reserva',262,180,'34px Arial','#F6EFE6');
  let y=340;
  const [sena,monto]=senaRecibo(r);
  for(const [a,b] of [['Noches',String(noches(r))],['Personas',String(r.personas)],...det,[det.length?'Total ('+det.length+' casitas)':'Monto total',plata(r.total)],[sena,esAirbnb(r)?monto:plata(monto)]]){
    t(a,80,y,'38px Arial','#765c50');t(b,W-80,y,'700 46px Arial','#2b1c18','right',600);
    const alto=a.startsWith('Casita ')?80:115;
    x.fillStyle='#E5D8CA';x.fillRect(80,y+34,W-160,2);y+=alto;
  }
  if(!esAirbnb(r))bloqueAlias(x,t,80,y-10,W-160);
  t(CONTACTO,W/2,H-60,'700 28px Arial','#A8442A','center',W-120);
  return c;
}
// PDF de una página con la imagen adentro, sin librerías.
function pdfDeImagen(jpegUrl,w,h,al){
  const jpg=Uint8Array.from(atob(jpegUrl.split(',')[1]),c=>c.charCodeAt(0));
  const partes=[],pos=[];let largo=0;
  const poner=d=>{const b=typeof d=='string'?new TextEncoder().encode(d):d;partes.push(b);largo+=b.length};
  const obj=(n,cuerpo)=>{pos[n]=largo;poner(n+' 0 obj\n');cuerpo();poner('\nendobj\n')};
  const alto=Math.round(595*h/w),k=595/w,n=v=>v.toFixed(2);
  // Texto invisible (3 Tr) justo sobre el alias dibujado: es lo que se selecciona al mantener apretado.
  const dib=`q 595 0 0 ${alto} 0 0 cm /I Do Q`+(al?` BT /F ${n(al.letra*k)} Tf 3 Tr ${n((al.cx-al.ancho/2)*k)} ${n(alto-al.y*k)} Td (${DATOS.alias.replace(/[()\\]/g,'\\$&')}) Tj ET`:'');
  poner('%PDF-1.4\n');
  obj(1,()=>poner('<</Type/Catalog/Pages 2 0 R>>'));
  obj(2,()=>poner('<</Type/Pages/Kids[3 0 R]/Count 1>>'));
  obj(3,()=>poner('<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 '+alto+']/Resources<</XObject<</I 4 0 R>>/Font<</F 6 0 R>>>>/Contents 5 0 R>>'));
  obj(4,()=>{poner(`<</Type/XObject/Subtype/Image/Width ${w}/Height ${h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${jpg.length}>>\nstream\n`);poner(jpg);poner('\nendstream')});
  obj(5,()=>poner(`<</Length ${dib.length}>>\nstream\n${dib}\nendstream`));
  obj(6,()=>poner('<</Type/Font/Subtype/Type1/BaseFont/Helvetica-Bold/Encoding/WinAnsiEncoding>>'));
  const ix=largo;poner('xref\n0 7\n0000000000 65535 f \n'+[1,2,3,4,5,6].map(n=>String(pos[n]).padStart(10,'0')+' 00000 n \n').join('')+`trailer\n<</Size 7/Root 1 0 R>>\nstartxref\n${ix}\n%%EOF`);
  return new Blob(partes,{type:'application/pdf'});
}
async function armarDoc(r,tipo){
  const c=await (tipo=='Recibo'?dibujarRecibo:dibujarVoucher)(r),img=c.toDataURL('image/jpeg',0.9);
  const nombre=(tipo+' Ayllu '+r.nombre+' '+r.llega).replace(/[^\p{L}\p{N} _-]/gu,'').trim()+'.pdf';
  return {id:r.id,tipo,img,nombre,pdf:pdfDeImagen(img,c.width,c.height,c.alias)};
}
const aBase64=blob=>new Promise(ok=>{const f=new FileReader();f.onload=()=>ok(f.result.split(',')[1]);f.readAsDataURL(blob)});

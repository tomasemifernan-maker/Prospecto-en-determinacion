// Voucher tipo documento: se dibuja en un canvas y se arma el PDF con esa imagen.
const sello=new Image();sello.src=LOGO;
function filasVoucher(r){
  return [['Huésped',r.nombre],...(r.dni?[['DNI',r.dni]]:[]),['Casita','Casita '+r.casita],['Personas',String(r.personas)],['Llegada',larga(num(r.llega))],['Salida',larga(num(r.sale))],['Noches',String(noches(r))],
    ['Total',plata(r.total)],['Seña (30%)',plata(Math.round(r.total*0.3))],['Pagado',plata(r.pagado)],['Saldo a pagar',plata(r.total-(r.pagado||0))]];
}
async function dibujarVoucher(r){
  try{await Promise.race([Promise.all([document.fonts.load('700 80px Caveat'),sello.decode()]),new Promise(ok=>setTimeout(ok,2500))])}catch{}
  const W=1240,H=1754,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
  const t=(txt,px,py,font,color,al='left',max)=>{x.font=font;x.fillStyle=color;x.textAlign=al;x.fillText(txt,px,py,max)};
  x.fillStyle='#FCF9F4';x.fillRect(0,0,W,H);
  x.fillStyle='#1F1613';x.fillRect(0,0,W,300);
  if(sello.complete&&sello.naturalWidth){x.save();x.beginPath();x.arc(170,150,100,0,7);x.clip();x.drawImage(sello,70,50,200,200);x.restore()}
  t('Casitas Ayllu',310,155,'700 100px Caveat, cursive','#D9704A');
  t('Voucher de reserva',312,220,'38px Arial','#F6EFE6');
  t('Emitido el '+fmt(hoyN(),{day:'numeric',month:'long',year:'numeric'}),W-70,268,'24px Arial','#CDB9AB','right');
  let y=390;
  for(const [a,b] of filasVoucher(r)){
    const fuerte=a=='Saldo a pagar';
    t(a,90,y,(fuerte?'700 40px':'32px')+' Arial',fuerte?'#A8442A':'#765c50');
    t(b,W-90,y,'700 '+(fuerte?44:33)+'px Arial',fuerte?'#A8442A':'#2b1c18','right',720);
    x.fillStyle='#E5D8CA';x.fillRect(90,y+24,W-180,2);y+=76;
  }
  y+=20;x.fillStyle='#F1E7DC';x.fillRect(90,y,W-180,230);
  [['Horario de llegada',DATOS.entrada],['Horario de salida',DATOS.salida],['Alias para la seña',DATOS.alias]].forEach(([a,v],i)=>{
    const py=y+62+i*66;t(a,125,py,'30px Arial','#765c50');
    if(!v){x.fillStyle='#FDE9AE';x.fillRect(W-420,py-36,295,50)}
    t(v||'A COMPLETAR',W-135,py,'700 30px Arial',v?'#2b1c18':'#5c4400','right',600)});
  t(LUGAR,W/2,H-170,'28px Arial','#2b1c18','center',W-140);
  t(CONTACTO,W/2,H-120,'700 30px Arial','#A8442A','center');
  t('¡Te esperamos!',W/2,H-48,'700 54px Caveat, cursive','#A8442A','center');
  return c;
}
// PDF de una página A4 con la imagen adentro, sin librerías.
function pdfDeImagen(jpegUrl,w,h){
  const jpg=Uint8Array.from(atob(jpegUrl.split(',')[1]),c=>c.charCodeAt(0));
  const partes=[],pos=[];let largo=0;
  const poner=d=>{const b=typeof d=='string'?new TextEncoder().encode(d):d;partes.push(b);largo+=b.length};
  const obj=(n,cuerpo)=>{pos[n]=largo;poner(n+' 0 obj\n');cuerpo();poner('\nendobj\n')};
  const dib='q 595 0 0 842 0 0 cm /I Do Q';
  poner('%PDF-1.4\n');
  obj(1,()=>poner('<</Type/Catalog/Pages 2 0 R>>'));
  obj(2,()=>poner('<</Type/Pages/Kids[3 0 R]/Count 1>>'));
  obj(3,()=>poner('<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</XObject<</I 4 0 R>>>>/Contents 5 0 R>>'));
  obj(4,()=>{poner(`<</Type/XObject/Subtype/Image/Width ${w}/Height ${h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${jpg.length}>>\nstream\n`);poner(jpg);poner('\nendstream')});
  obj(5,()=>poner(`<</Length ${dib.length}>>\nstream\n${dib}\nendstream`));
  const ix=largo;poner('xref\n0 6\n0000000000 65535 f \n'+[1,2,3,4,5].map(n=>String(pos[n]).padStart(10,'0')+' 00000 n \n').join('')+`trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n${ix}\n%%EOF`);
  return new Blob(partes,{type:'application/pdf'});
}
async function armarVoucher(r){
  const c=await dibujarVoucher(r),img=c.toDataURL('image/jpeg',0.9);
  const nombre=('Voucher Ayllu '+r.nombre+' '+r.llega).replace(/[^\p{L}\p{N} _-]/gu,'').trim()+'.pdf';
  return {id:r.id,img,nombre,pdf:pdfDeImagen(img,c.width,c.height)};
}
const aBase64=blob=>new Promise(ok=>{const f=new FileReader();f.onload=()=>ok(f.result.split(',')[1]);f.readAsDataURL(blob)});

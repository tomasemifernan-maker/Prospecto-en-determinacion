const fs=require('fs');
const b64=(f)=>fs.readFileSync(f).toString('base64');
exports.logo='data:image/png;base64,'+b64(__dirname+'/../web/logo.png');
exports.fontCss=`@font-face{font-family:Caveat;src:url(data:font/ttf;base64,${b64(__dirname+'/fuentes/Caveat.ttf')})}`;
exports.ORI={w:'#4C6B3C',b:'#2F5D8C',d:'#B8573F',a:'#C25779'};
// [casita, día, noches, nombre, personas, origen]
exports.R=[[0,19,3,'Gómez',3,'w'],[0,24,5,'Rivas',4,'b'],[1,18,4,'Ferrari',4,'b'],[1,23,7,'Sosa',3,'w'],[2,20,2,'Luna',2,'d'],[2,26,6,'Ortiz',2,'a'],[3,18,3,'Díaz',2,'w'],[3,22,3,'Paz',2,'b'],[3,28,4,'Vera',2,'w'],[4,24,7,'Molina',2,'d']];
exports.CAS=[['Casita 1',4,'Para limpiar','#B7870F'],['Casita 2',4,'Ocupada','#2F5D8C'],['Casita 3',2,'Limpia','#4C6B3C'],['Casita 4',2,'Ocupada','#2F5D8C'],['Casita 5',2,'Mantenimiento','#8E2F2F']];
const casa=(fill,stroke,flecha='',s=30)=>`<svg width="${s}" height="${s}" viewBox="0 0 32 32"><path d="M3 15 16 4l13 11v13H3z" fill="${fill}" stroke="${stroke}" stroke-width="2.4" stroke-linejoin="round"/>${flecha=='in'?'<path d="M9 21h11m-5-5 5 5-5 5" stroke="#fff" stroke-width="2.8" fill="none"/>':flecha=='out'?'<path d="M23 21H12m5-5-5 5 5 5" stroke="#fff" stroke-width="2.8" fill="none"/>':'<rect x="13" y="19" width="6" height="9" fill="#FCF9F4"/>'}</svg>`;
const dona=(p,col,s=64,num)=>`<svg width="${s}" height="${s}" viewBox="0 0 40 40"><circle cx="20" cy="20" r="15.9" fill="none" stroke="#E9DFD2" stroke-width="7"/><circle cx="20" cy="20" r="15.9" fill="none" stroke="${col}" stroke-width="7" stroke-dasharray="${p} ${100-p}" stroke-dashoffset="25"/>${num?`<text x="20" y="23.6" text-anchor="middle" font-family="Arial" font-weight="700" font-size="10" fill="#2b1c18">${p}%</text>`:''}</svg>`;
exports.casa=casa;exports.dona=dona;
exports.graf={ocup:[0,1,2,3,4].map(i=>casa(i==1||i==3?'#2F5D8C':'none','#2F5D8C','',24)).join(''),
llegan:casa('#4C6B3C','#4C6B3C','in',34)+casa('#4C6B3C','#4C6B3C','in',34),van:casa('#B8573F','#B8573F','out',34),
saldo:'<div class="barra"><i style="width:68%"></i></div><small>68 % cobrado del mes</small>'};

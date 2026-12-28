const {chromium}=require('playwright');
const msg=`¡Hola! Gracias por escribirnos 😊

La *casita 3* está disponible:
📅 Del lunes 4 al sábado 9 de enero (5 noches)
👥 Para 2 personas

*La casita tiene:*
❄️ Aire acondicionado inverter frío/calor
🍳 Cocina a gas y heladera
🍽️ Vajilla y utensilios de cocina
🚿 Agua fría y caliente
🛏️ Ropa de cama
📺 Smart TV
🔥 Parrilla y parque
🚗 Cochera semicubierta
🐾 Aceptamos mascotas
🚭 No se puede fumar

*Precio:*
$60.000 x 5 noches = $300.000
Promo más de 4 noches (10%): -$30.000
*Total: $270.000*

*Para reservar:*
Seña del 30%: *$81.000*
Saldo al llegar: $189.000
Y mandanos:
1. Nombre completo
2. DNI
3. Un teléfono

¡Te esperamos! Casitas Ayllu · Santa Mónica`;
const h=msg.replace(/\*([^*\n]+)\*/g,'<b>$1</b>');
const html=`<meta charset=utf-8><style>*{margin:0;box-sizing:border-box;font-family:Arial,sans-serif}body{width:440px;background:#E5DDD3;padding:20px}.t{font:700 17px Arial;color:#2b1c18;margin-bottom:12px}.b{background:#DCF8C6;border-radius:14px 2px 14px 14px;padding:14px 16px;font-size:15px;line-height:1.5;white-space:pre-wrap;color:#111;box-shadow:0 1px 3px #0003}</style><div class="t">Lo que se copia para mandar</div><div class="b">${h}</div>`;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:440,height:600},deviceScaleFactor:2});await p.setContent(html);await p.screenshot({path:'mensaje.png',fullPage:true});await b.close()})();

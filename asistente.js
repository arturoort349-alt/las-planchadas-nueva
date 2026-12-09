/* Asistente de Tortería Las Planchadas — responde con la información real del menú.
   Para actualizar: cambia solo el bloque DATOS (precios, productos, horario). */
(function(){
'use strict';
var WA='522211564065';
var DATOS={
  base:'frijoles, aguacate y quesillo',
  tortas:[
    {id:'milanesa',n:'Milanesa',p:48,d:'De pollo o puerco, empanizada y crujiente.',k:['milanesa','mila','empanizada']},
    {id:'salchicha',n:'Salchicha',p:45,d:'Clásica, sencilla y con harto queso gratinado.',k:['salchicha','salchichas']},
    {id:'jamon',n:'Jamón',p:45,d:'Jamón y queso manchego derretido.',k:['jamon']},
    {id:'pollo',n:'Pollo deshebrado',p:48,d:'Deshebrado y guisado en salsa roja de la casa.',k:['pollo','deshebrado','deshebrada','tinga']},
    {id:'cochinita',n:'Cochinita',p:48,d:'Cochinita jugosa, con queso manchego incluido.',k:['cochinita','cochi','pibil']},
    {id:'pierna',n:'Pierna adobada',p:52,d:'Pierna de cerdo adobada, frijoles y aguacate.',k:['pierna','adobada','piernita']},
    {id:'cubana',n:'Cubana',p:65,d:'La más completa: milanesa, salchicha y carne deshebrada, con quesillo, aguacate, frijoles y chipotle. Para los de buen diente.',k:['cubana','completa']},
    {id:'huevo',n:'Huevo con chorizo',p:45,d:'Torta de huevo con chorizo.',k:['huevo','chorizo']}
  ],
  gringas:[
    {id:'gpierna',n:'Gringa de pierna',d:'Pierna adobada, doblada entre dos tortillas con queso manchego bien derretido.'},
    {id:'gcochinita',n:'Gringa de cochinita',d:'Cochinita, doblada entre dos tortillas con queso manchego bien derretido.'},
    {id:'gmexicana',n:'Gringa mexicana',d:'Bistec con jitomate y chile, doblada con queso.'}
  ],
  extras:[
    {id:'papas',n:'Papas locas',d:'Con salsa de la casa, chips y limón.',k:['papas','papitas','locas']},
    {id:'flan',n:'Flan napolitano',d:'Cremoso, casero, para cerrar con algo dulce.',k:['flan','postre','dulce','napolitano']}
  ],
  bebidas:[
    {n:'Limonada',d:'mineral, bien fría, con mucho limón'},
    {n:'Coca-Cola',d:'sabor original, bien helada'},
    {n:'Coca-Cola Zero',d:'sin azúcar'},
    {n:'Boing',d:'guayaba, mango, fresa o manzana'}
  ],
  salsas:[
    {n:'La Brava',t:'Habanero',lv:5},
    {n:'La Ahumada',t:'Chipotle',lv:3},
    {n:'La Clásica',t:'Rajas',lv:2}
  ],
  combinada:65,
  combos:{dulce:95,salado:86},
  horario:'Lunes a sábado de 8:00 am a 5:15 pm. Domingo cerrado.',
  direccion:'Calle 4 Nte 807, Barrio de San Miguel Tianguisnahuitl, 72760 San Pedro Cholula, Puebla.',
  mapa:'https://www.google.com/maps/search/?api=1&query=Torter%C3%ADa+Las+Planchadas+Calle+4+Nte+807+San+Pedro+Cholula',
  telefono:'221 156 4065',
  instagram:'@lplanchadas'
};

/* ---------- entender texto aunque venga con faltas ---------- */
function norm(s){return (s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9ñ\s]/g,' ').replace(/\s+/g,' ').trim()}
function fon(w){// fonética simple del español: v/b, z/s, ll/y, h muda, qu/k
  return w.replace(/h/g,'').replace(/v/g,'b').replace(/z/g,'s').replace(/c([ei])/g,'s$1').replace(/qu/g,'k').replace(/q/g,'k').replace(/c/g,'k').replace(/ll/g,'y').replace(/x/g,'ks').replace(/(.)\1+/g,'$1')}
function dist(a,b){if(a===b)return 0;var m=a.length,n=b.length;if(!m)return n;if(!n)return m;var d=[],i,j;for(i=0;i<=m;i++){d[i]=[i]}for(j=0;j<=n;j++)d[0][j]=j;
  for(i=1;i<=m;i++)for(j=1;j<=n;j++){var c=a[i-1]===b[j-1]?0:1;d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+c);if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])d[i][j]=Math.min(d[i][j],d[i-2][j-2]+1)}return d[m][n]}
function sim(w,k){if(w===k)return true;var fw=fon(w),fk=fon(k);if(fw===fk)return true;if(k.length>=5&&(w.indexOf(k)===0||k.indexOf(w)===0)&&w.length>=4)return true;var tol=k.length<=5?0:(k.length>=8&&w.length>=7)?2:1;if(Math.abs(fw.length-fk.length)>tol)return false;return dist(fw,fk)<=tol}
function has(words,keys){for(var i=0;i<words.length;i++)for(var j=0;j<keys.length;j++){var k=keys[j];if(k.indexOf(' ')>0){if(words.join(' ').indexOf(k)>=0)return true}else if(sim(words[i],k))return true}return false}

var I={
  saludo:['hola','buenas','buenos','que tal','hey','ola','buen dia','buenas tardes','buenas noches'],
  gracias:['gracias','grax','thanks','muchas gracias','grasias','genial','perfecto','excelente','chido'],
  menu:['menu','carta','tienen','venden','opciones','que hay','productos','tortas','torta'],
  precio:['precio','precios','cuesta','cuestan','cuanto','vale','valen','costo','cobran','sale'],
  lleva:['lleva','llevan','trae','traen','ingredientes','contiene','incluye','incluyen','viene','que es','como es','como son','de que es'],
  picante:['pica','picante','picoso','picosa','pican','picor','chile','chiles','enchilada','salsa','salsas','habanero','chipotle','rajas','jalapeño','jalapeno'],
  mezcla:['proteinas','proteina','mezclar','mezcla','combinar','combinada','combinado','dos','juntas','juntos','revolver','mitad','arma','armar','combinacion','mixta'],
  combo:['combo','combos','paquete','promocion','promo','oferta'],
  bebida:['bebida','bebidas','tomar','refresco','refrescos','agua','limonada','coca','boing','jugo','tomas','beber'],
  horario:['horario','hora','horas','abren','cierran','abierto','abiertos','cerrado','domingo','sabado','lunes','dias','hoy'],
  donde:['donde','direccion','ubicacion','ubicados','llegar','llego','mapa','calle','sucursal','local','estan','como llego'],
  domicilio:['domicilio','envio','envios','entregan','mandan','delivery','rappi','uber','didi','encargar','a casa','mi casa','a mi casa','pueden llevar','me la lleven','me lo lleven','lleven a','llevar a','a domicilio','hasta mi casa'],
  pedir:['pedir','pedido','ordenar','quiero una','quiero un','quiero pedir','apartar','hacer un pedido'],
  barata:['barata','barato','economica','economico','mas barata','menos cara'],
  quitar:['quitar','quita','quitarle','sin cebolla','sin aguacate','sin frijoles','sin queso','sin salsa','no le pongan','extra','doble','agregar','agregarle'],
  recomienda:['recomiendas','recomienda','recomendacion','mejor','favorita','rica','sugieres','cual pido','que pido','hambre','antojo'],
  queso:['queso','quesillo','manchego'],
  aguacate:['aguacate','palta'],
  frijol:['frijol','frijoles','frijolitos'],
  vegetariano:['vegetariana','vegetariano','vegana','vegano','sin carne','verduras'],
  pago:['tarjeta','efectivo','pago','pagar','transferencia','terminal'],
  gringa:['gringa','gringas','tortilla','tortillas'],
  grande:['tamano','grande','grandes','llena','llenadora','llenan','chica','chicas'],
  quien:['quien','quien eres','que eres','eres un bot','eres robot','como te llamas','tu nombre','eres real'],
  nohay:['taco','tacos','hamburguesa','hamburguesas','pizza','hot dog','hotdog','burrito','quesadilla','quesadillas','ahogada','ahogadas','pambazo','cemita','cemitas','chilaquiles','molletes','cafe','cerveza','michelada']
};

function money(n){return '$'+n}
function findItems(words){var all=DATOS.tortas.concat(DATOS.extras),out=[];all.forEach(function(it){if(has(words,it.k))out.push(it)});
  if(has(words,['gringa','gringas'])){DATOS.gringas.forEach(function(g){var key=g.id.slice(1);var kk=key==='mexicana'?['mexicana','bistec']:key==='pierna'?['pierna','adobada']:['cochinita'];if(has(words,kk))out.push(g)});
    if(!out.some(function(o){return o.id&&o.id[0]==='g'}))out.push({id:'gringas'});out=out.filter(function(o){return !(o.p&&(o.id==='pierna'||o.id==='cochinita'))})}
  var j=words.join(' ');if(/milanesa de (pollo|puerco|cerdo)/.test(j)||/mila de (pollo|puerco)/.test(j))out=out.filter(function(o){return o.id!=='pollo'});
  return out}
function chiles(n){var s='';for(var i=0;i<5;i++)s+=i<n?'🌶️':'·';return s}

function answer(q){var t=norm(q),w=t.split(' ').filter(Boolean),R=[],btn=null;
  if(!w.length)return {t:'¡Escríbeme lo que quieras saber de las tortas! 🥪'};
  var items=findItems(w);
  var is=function(k){return has(w,I[k])};
  // saludo solo
  var quick=!items.length&&w.length<=4;
  if(is('quien'))return {t:'Soy Planchadín 🐷, el asistente de la Tortería Las Planchadas. Te contesto al momento sobre el menú, precios, picante, combos, horario y pedidos. Para algo especial, te paso con el equipo por WhatsApp.',chips:['Ver precios','¿Cuál pica más?']};
  if(is('saludo')&&w.length<=3&&!items.length)return {t:'¡Hola! 🐷 Soy Planchadín, el asistente de Las Planchadas. Pregúntame qué lleva cada torta, cuáles pican, precios, combos, bebidas, horario o cómo pedir.',chips:['Ver precios','¿Cuál pica más?','¿Puedo mezclar?','Bebidas']};
  if(is('gracias')&&quick)return {t:'¡A ti! Que la disfrutes bien planchada 🔥 Si se te antoja, pide por WhatsApp.',wa:'Hola, quiero hacer un pedido 🥪'};
  var nohayW=w.filter(function(x){return I.nohay.some(function(k){return k.indexOf(' ')<0&&(x===k||fon(x)===fon(k)||(x.length>=6&&dist(fon(x),fon(k))<=1))})});
  if(nohayW.length&&!items.length){var nh=nohayW[0];return {t:'No manejamos '+nh+' 🙈 Lo nuestro son las <b>tortas planchadas</b>, gringas, papas locas y flan napolitano. ¿Te enseño el menú?',chips:['Ver precios','¿Qué me recomiendas?']}}
  if(is('vegetariano'))return {t:'En el menú todas las tortas llevan carne o embutido, y no tenemos una opción vegetariana publicada. Pregúntanos por WhatsApp y te decimos qué te podemos preparar.',wa:'Hola, ¿tienen alguna opción sin carne?'};
  if(is('pago'))return {t:'Para formas de pago (efectivo, tarjeta o transferencia) mejor confírmalo directo con nosotros por WhatsApp 👇',wa:'Hola, ¿qué formas de pago aceptan?'};
  if(is('combo')&&!items.length)return {t:'Tenemos 2 combos con limonada bien fría:<br><br>🍮 <b>Combo Dulce — '+money(DATOS.combos.dulce)+'</b>: 1 torta + flan napolitano + limonada.<br>🍟 <b>Combo Salado — '+money(DATOS.combos.salado)+'</b>: 1 torta + papas + limonada.<br><br>Tortas a elegir: milanesa, salchicha, jamón, pollo deshebrado o cochinita. No aplica con pierna adobada ni cubana.',wa:'Hola, quiero un combo ___ con torta de ___'};
  if(is('barata'))return {t:'Las más económicas son de <b>$45</b>: Salchicha, Jamón y Huevo con chorizo. Todas con frijoles, aguacate y quesillo 😉',chips:['Ver precios','Combos']};
  if(is('quitar')&&!is('mezcla'))return {t:'Las preparamos al momento frente a ti, así que dinos cómo la quieres cuando hagas tu pedido (por ejemplo, sin aguacate o sin salsa) y te lo confirmamos 👍',wa:'Hola, quiero una torta de ___ pero ___'};
  if(!items.length&&is('domicilio'))return {t:'🛵 Tenemos servicio a domicilio en el centro de San Pedro Cholula: pídelo por WhatsApp al <b>'+DATOS.telefono+'</b>. También estamos en <b>Rappi, Uber Eats y Didi Food</b>.',wa:'Hola, quiero pedir a domicilio 🥪'};
  if(!items.length&&is('horario'))return {t:'🕗 '+DATOS.horario,chips:['¿Dónde están?','Pedir a domicilio']};
  if(!items.length&&is('pedir'))return {t:'¡Va! 🙌 Puedes pedir por WhatsApp al <b>'+DATOS.telefono+'</b> (a domicilio en el centro de San Pedro Cholula), en Rappi, Uber Eats o Didi Food, o pasar directo al local.',wa:'Hola, quiero hacer un pedido 🥪',chips:['Ver precios','Combos']};
  if(!items.length&&is('donde'))return {t:'📍 '+DATOS.direccion+'<br><a href="'+DATOS.mapa+'" target="_blank" rel="noopener">Abrir en Google Maps →</a>',chips:['Horario','Pedir a domicilio']};
  var tortas=items.filter(function(i){return i.p}),prot=tortas.filter(function(i){return ['milanesa','salchicha','jamon','pollo','cochinita','pierna'].indexOf(i.id)>=0});
  if(is('combo')&&items.length){var no=tortas.filter(function(i){return i.id==='cubana'||i.id==='pierna'||i.id==='huevo'}),si=tortas.filter(function(i){return ['milanesa','salchicha','jamon','pollo','cochinita'].indexOf(i.id)>=0});
    var m='';if(no.length)m+='La torta de <b>'+no.map(function(i){return i.n}).join(' y ')+'</b> no entra en los combos 🙏 Los combos son con milanesa, salchicha, jamón, pollo deshebrado o cochinita.<br><br>';
    if(si.length)m+='¡Sí! La de <b>'+si.map(function(i){return i.n}).join(' o ')+'</b> entra en los combos:<br><br>';
    m+='🍮 <b>Combo Dulce — '+money(DATOS.combos.dulce)+'</b>: torta + flan napolitano + limonada.<br>🍟 <b>Combo Salado — '+money(DATOS.combos.salado)+'</b>: torta + papas + limonada.';
    return {t:m,wa:'Hola, quiero un combo ___ con torta de '+(si[0]?si[0].n:'___')}}
  if(prot.length>=2||(prot.length===1&&is('mezcla')&&w.indexOf('con')<0&&false)){return {t:'¡Sí se puede! 🙌 Eso es una <b>torta combinada</b>: <b>'+prot.slice(0,2).map(function(i){return i.n}).join(' + ')+'</b> planchadas juntas en una sola torta, con frijoles y aguacate incluidos. Cualquier combinación de dos proteínas cuesta <b>'+money(DATOS.combinada)+'</b>.',wa:'Hola, quiero una torta combinada de '+prot.slice(0,2).map(function(i){return i.n}).join(' con ')}}
  if(items.length){items.slice(0,3).forEach(function(it){
      if(it.id==='gringas'){R.push('🌮 <b>Gringas</b>: dobladas entre dos tortillas con queso manchego bien derretido. Tenemos '+DATOS.gringas.map(function(g){return g.n.replace('Gringa ','')}).join(', ')+'. Precio en barra.')}
      else if(it.id&&it.id[0]==='g'){R.push('🌮 <b>'+it.n+'</b>: '+it.d+(it.id==='gmexicana'?' Lleva chile, así que pica un poco.':'')+' Precio en barra.')}
      else if(it.p){var x='🥪 <b>Torta de '+it.n+'</b> — '+money(it.p)+'. '+it.d+(it.id==='milanesa'&&has(w,['pollo','puerco','cerdo'])?' Tú eliges: de pollo o de puerco.':'');if(it.id!=='huevo')x+=' Como todas, lleva '+DATOS.base+' sobre pan recién planchado.';
        if(it.id==='cubana')x+=' Lleva chipotle, así que tiene su toque picosito.';if(it.id==='pollo')x+=' Va guisado en salsa roja de la casa (sabrosa, no brava).';R.push(x)}
      else R.push('😋 <b>'+it.n+'</b>: '+it.d+' Precio en barra.')});
    if(is('picante')&&!items.some(function(i){return i.id==='cubana'||i.id==='gmexicana'}))R.push('Por sí sola no pica: el picante se lo pones tú con nuestras salsas (Habanero 🔥 la más brava, Chipotle intermedia y Rajas suavecita).');
    if(is('mezcla'))R.push('Y sí: la puedes combinar con otra proteína en una sola torta por '+money(DATOS.combinada)+'.');
    return {t:R.join('<br><br>'),wa:'Hola, quiero pedir: '+items.map(function(i){return i.n||'gringa'}).join(', ')}}
  if(is('mezcla'))return {t:'¡Claro que sí! 🙌 <b>Arma tu combinada</b>: escoge dos proteínas del menú (milanesa, salchicha, jamón, pollo deshebrado, cochinita o pierna adobada) y te las planchamos juntas en una sola torta. Frijoles y aguacate siempre incluidos. Cualquier combinación cuesta <b>'+money(DATOS.combinada)+'</b>.<br><br>Y si quieres de todo, la <b>Cubana</b> ('+money(65)+') ya trae milanesa, salchicha y carne deshebrada.',chips:['¿Qué lleva la cubana?','Ver precios'],wa:'Hola, quiero una torta combinada de ___ con ___'};
  if(is('picante')&&has(w,['menos','suave','suavecita','poco','nada','no me gusta','no pica','leve']))return {t:'La más suavecita es <b>“La Clásica” de Rajas</b> 🌶️🌶️ (2/5). Después la de Chipotle (3/5) y la más brava es la de Habanero (5/5). Si no quieres nada de picante, pide tu torta sin salsa: las tortas por sí solas no pican (menos la Cubana, que lleva chipotle).',chips:['Ver precios']};
  if(is('picante')&&has(w,['mas','brava','fuerte','muy']))return {t:'La más brava es <b>“La Brava” de Habanero</b> 🌶️🌶️🌶️🌶️🌶️ (5/5). ¿Le entras? 🔥 Le siguen Chipotle (3/5) y Rajas (2/5).',chips:['Ver precios']};
  if(is('picante'))return {t:'Las tortas por sí solas casi no pican; el picante lo eliges con nuestras 3 salsas de la casa:<br><br>'+DATOS.salsas.map(function(s){return chiles(s.lv)+' <b>'+s.t+'</b> “'+s.n+'” — '+s.lv+'/5'}).join('<br>')+'<br><br>Las que traen su toque: la <b>Cubana</b> (lleva chipotle) y la <b>Gringa mexicana</b> (lleva chile). Si no te gusta el picante, pide la tuya sin salsa o con Rajas, la más suavecita.',chips:['¿Puedo mezclar?','Ver precios']};
  if(is('combo'))return {t:'Tenemos 2 combos con limonada bien fría:<br><br>🍮 <b>Combo Dulce — '+money(DATOS.combos.dulce)+'</b>: 1 torta + flan napolitano + limonada.<br>🍟 <b>Combo Salado — '+money(DATOS.combos.salado)+'</b>: 1 torta + papas + limonada.<br><br>Tortas a elegir: milanesa, salchicha, jamón, pollo deshebrado o cochinita. No aplica con pierna adobada ni cubana.',wa:'Hola, quiero un combo ___ con torta de ___'};
  if(is('bebida'))return {t:'Para acompañar tenemos:<br>'+DATOS.bebidas.map(function(b){return '🥤 <b>'+b.n+'</b> — '+b.d}).join('<br>')+'<br><br>Los precios de bebidas te los damos en barra o por WhatsApp. La limonada viene incluida en los combos 😉',chips:['Combos','Ver precios']};
  if(is('aguacate')||is('queso')||is('frijol')||is('lleva')){var base='Sí 🙌 Todas nuestras tortas llevan <b>'+DATOS.base+'</b> de base, sobre pan recién dorado en la plancha. El aguacate y el queso van incluidos sin costo extra.';return {t:base+' ¿De cuál torta quieres saber más? Por ejemplo: “¿qué lleva la cubana?”',chips:['¿Qué lleva la cubana?','Milanesa','Cochinita']}}
  if(is('grande'))return {t:'Son tortas a reventar, rellenas generoso 💪 La más llenadora es la <b>Cubana</b> (milanesa, salchicha y deshebrada). Si quieres el tamaño exacto, pregúntanos por WhatsApp.',wa:'Hola, ¿de qué tamaño son las tortas?',chips:['¿Qué lleva la cubana?','Ver precios']};
  if(is('recomienda'))return {t:'Si vienes con hambre: la <b>Cubana</b> ('+money(65)+'), la más completa. Si no te decides: arma tu <b>combinada</b> de dos proteínas por '+money(DATOS.combinada)+' (milanesa con cochinita es buena pareja 😋). Y para cerrar, el <b>Combo Dulce</b> con flan napolitano ('+money(DATOS.combos.dulce)+').',chips:['¿Qué lleva la cubana?','Combos']};
  if(is('precio')||is('menu'))return {t:'🥪 <b>Tortas</b> (todas con '+DATOS.base+'):<br>'+DATOS.tortas.map(function(x){return x.n+' — <b>'+money(x.p)+'</b>'}).join('<br>')+'<br>Combinada (2 proteínas) — <b>'+money(DATOS.combinada)+'</b><br><br>🍽️ <b>Combos</b>: Dulce '+money(DATOS.combos.dulce)+' · Salado '+money(DATOS.combos.salado)+'<br>🌮 Gringas, papas locas, flan y bebidas: precio en barra.',chips:['¿Cuál pica más?','¿Puedo mezclar?','Combos']};
  if(is('gringa'))return answer('gringa');
  if(is('saludo'))return answer('hola');
  return {t:'Mmm, esa no me la sé 🐷 Para no decirte algo equivocado, mándanos tu pregunta por WhatsApp y te contestamos en un ratito.',wa:'Hola, tengo una pregunta: '+q,chips:['Ver precios','¿Cuál pica más?','Horario']}}

/* ---------- interfaz ---------- */
var css='#lpa-b{position:fixed;left:18px;bottom:18px;z-index:998;height:58px;padding:0 18px 0 8px;border-radius:999px;border:0;background:#b2386c;color:#fff;display:flex;align-items:center;gap:8px;font:600 .92rem Jost,sans-serif;box-shadow:0 12px 28px -10px rgba(0,0,0,.55);cursor:pointer;transition:transform .35s cubic-bezier(.22,1,.36,1);animation:lpa-in .8s cubic-bezier(.22,1,.36,1) 1.6s both}'+
'#lpa-b:hover{transform:translateY(-3px)}#lpa-b .av{width:44px;height:44px;border-radius:50%;background:#ffd3e2;display:grid;place-items:center;font-size:24px}'+
'@keyframes lpa-in{from{opacity:0;transform:translateY(20px)}}'+
'#lpa{position:fixed;left:18px;bottom:88px;z-index:999;width:min(380px,calc(100vw - 36px));height:min(560px,calc(100vh - 120px));background:#f8f6f1;border-radius:22px;box-shadow:0 30px 70px -20px rgba(0,0,0,.45);display:flex;flex-direction:column;overflow:hidden;transform:translateY(20px) scale(.96);opacity:0;pointer-events:none;transition:all .35s cubic-bezier(.22,1,.36,1);border:1px solid #d6d1c7}'+
'#lpa.on{transform:none;opacity:1;pointer-events:auto}'+
'#lpa .hd{background:#2c2b2d;color:#fff;padding:14px 16px;display:flex;align-items:center;gap:10px}#lpa .hd .av{width:40px;height:40px;border-radius:50%;background:#ffd3e2;display:grid;place-items:center;font-size:22px}'+
'#lpa .hd b{font:400 1.25rem Anton,sans-serif;letter-spacing:.02em;display:block;line-height:1.1}#lpa .hd small{font:400 .78rem Jost,sans-serif;opacity:.8}#lpa .hd button{margin-left:auto;background:none;border:0;color:#fff;font-size:22px;cursor:pointer;line-height:1}'+
'#lpa .ms{flex:1;overflow:auto;padding:16px;display:flex;flex-direction:column;gap:10px;background:repeating-linear-gradient(0deg,transparent 0 23px,rgba(0,0,0,.025) 23px 24px)}'+
'#lpa .m{max-width:86%;padding:11px 14px;border-radius:16px;font:400 .92rem/1.45 Jost,sans-serif;color:#232124;background:#fff;border:1px solid #e6e2da;animation:lpa-m .35s ease both}#lpa .m a{color:#b2386c;font-weight:600}'+
'#lpa .m.u{align-self:flex-end;background:#b2386c;color:#fff;border-color:#b2386c;border-bottom-right-radius:5px}#lpa .m.b{border-bottom-left-radius:5px}@keyframes lpa-m{from{opacity:0;transform:translateY(6px)}}'+
'#lpa .wa{display:inline-flex;margin-top:9px;background:#25d366;color:#fff!important;text-decoration:none;padding:7px 12px;border-radius:999px;font-weight:600;font-size:.84rem}'+
'#lpa .ch{display:flex;flex-wrap:wrap;gap:6px;padding:0 16px 10px}#lpa .ch button{border:1px solid #b2386c;color:#b2386c;background:#fff;border-radius:999px;padding:6px 11px;font:500 .8rem Jost,sans-serif;cursor:pointer}#lpa .ch button:hover{background:#b2386c;color:#fff}'+
'#lpa form{display:flex;gap:8px;padding:10px 12px;border-top:1px solid #e6e2da;background:#fff}#lpa input{flex:1;border:1px solid #d6d1c7;border-radius:999px;padding:11px 15px;font:400 .95rem Jost,sans-serif;outline:0}#lpa input:focus{border-color:#b2386c}'+
'#lpa form button{width:44px;height:44px;border-radius:50%;border:0;background:#b2386c;color:#fff;font-size:18px;cursor:pointer}'+
'#lpa .ty{display:inline-flex;gap:4px}#lpa .ty i{width:6px;height:6px;border-radius:50%;background:#b2386c;opacity:.4;animation:lpa-t 1s infinite}#lpa .ty i:nth-child(2){animation-delay:.15s}#lpa .ty i:nth-child(3){animation-delay:.3s}@keyframes lpa-t{50%{opacity:1;transform:translateY(-3px)}}'+
'@media(max-width:560px){#lpa-b span{display:none}#lpa-b{padding:0 7px}#lpa{bottom:84px}}';
function init(){var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
  var b=document.createElement('button');b.id='lpa-b';b.type='button';b.setAttribute('aria-label','Pregúntale a Planchadín');b.innerHTML='<span class="av">🐷</span><span>¿Dudas? Pregúntame</span>';document.body.appendChild(b);
  var p=document.createElement('div');p.id='lpa';p.setAttribute('role','dialog');p.setAttribute('aria-label','Asistente de Las Planchadas');
  p.innerHTML='<div class="hd"><span class="av">🐷</span><div><b>PLANCHADÍN</b><small>Asistente de Las Planchadas · responde al momento</small></div><button type="button" aria-label="Cerrar">×</button></div><div class="ms" aria-live="polite"></div><div class="ch"></div><form><input type="text" placeholder="Escribe tu pregunta…" aria-label="Escribe tu pregunta" autocomplete="off"><button type="submit" aria-label="Enviar">➤</button></form>';
  document.body.appendChild(p);var ms=p.querySelector('.ms'),ch=p.querySelector('.ch'),inp=p.querySelector('input'),opened=false;
  function add(html,who){var d=document.createElement('div');d.className='m '+who;d.innerHTML=html;ms.appendChild(d);ms.scrollTop=ms.scrollHeight;return d}
  function chips(list){ch.innerHTML='';(list||[]).forEach(function(c){var x=document.createElement('button');x.type='button';x.textContent=c;x.onclick=function(){ask(c)};ch.appendChild(x)})}
  function reply(r){var h=r.t;if(r.wa)h+='<br><a class="wa" href="https://wa.me/'+WA+'?text='+encodeURIComponent(r.wa)+'" target="_blank" rel="noopener">Pedir por WhatsApp →</a>';add(h,'b');chips(r.chips)}
  function ask(q){if(!q.trim())return;add(q.replace(/</g,'&lt;'),'u');chips([]);var ty=add('<span class="ty"><i></i><i></i><i></i></span>','b');setTimeout(function(){ty.remove();reply(answer(q))},450+Math.random()*350)}
  function open(){p.classList.add('on');if(!opened){opened=true;reply(answer('hola'))}setTimeout(function(){inp.focus()},300)}
  b.onclick=function(){p.classList.contains('on')?p.classList.remove('on'):open()};p.querySelector('.hd button').onclick=function(){p.classList.remove('on')};
  p.querySelector('form').onsubmit=function(e){e.preventDefault();var q=inp.value;inp.value='';ask(q)};
  document.addEventListener('keydown',function(e){if(e.key==='Escape')p.classList.remove('on')})}
window.__lpaAnswer=answer;
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();

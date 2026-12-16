/* ====== Disk Dourado — painel do dono (novo visual) ======
   Mesmo Firebase do site: categorias, produtos, pedidos e config/loja. */
import { db, ADMIN_SENHA, COL_PRODUTOS, COL_CATEGORIAS, COL_PEDIDOS } from "./firebase-config.js";
import { collection, doc, onSnapshot, query, orderBy, addDoc, setDoc, updateDoc, deleteDoc } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var brl=function(v){return Number(v||0).toLocaleString("pt-BR",{style:"currency",currency:"BRL"})};
var esc=function(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})};
function num(v){var n=parseFloat(String(v==null?"":v).replace(/\./g,"").replace(",","."));return isNaN(n)?0:n}
var A={tab:"pedidos",col:"novos",orders:[],cats:[],prods:[],cfg:{},sheet:null,audioOn:false,confirmDel:null};

/* ---------- acesso ---------- */
var logged=false;try{logged=sessionStorage.getItem("dd_admin")==="1"}catch(e){}
function enter(){
  $("#login").hidden=true;$("#shell").hidden=false;
  try{sessionStorage.setItem("dd_admin","1")}catch(e){}
  unlockAudio();start();
}
if(logged){$("#login").hidden=true;$("#shell").hidden=false;start()}
$("#login-form").addEventListener("submit",function(e){
  e.preventDefault();
  if($("#senha").value===ADMIN_SENHA)enter();else{$("#login-err").textContent="Senha incorreta."}
});

/* ---------- som e alerta de pedido novo ---------- */
var ac=null,alarmTimer=null,titleTimer=null,baseTitle=document.title;
function unlockAudio(){
  try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==="suspended")ac.resume();A.audioOn=true}catch(e){A.audioOn=false}
}
document.addEventListener("pointerdown",function(){if(logged||!$("#shell").hidden)unlockAudio()},{passive:true});
function ding(){
  if(!ac)return;
  [[880,0],[1175,.18],[880,.36]].forEach(function(n){
    var o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+n[1];
    o.type="sine";o.frequency.value=n[0];g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.5,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+.3);
    o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+.32);
  });
  if(navigator.vibrate)try{navigator.vibrate([200,100,200])}catch(e){}
}
function syncAlarm(){
  var n=pend().length;
  if(n&&!alarmTimer){ding();alarmTimer=setInterval(ding,3500)}
  if(!n&&alarmTimer){clearInterval(alarmTimer);alarmTimer=null}
  clearInterval(titleTimer);titleTimer=null;
  if(n){var on=false;titleTimer=setInterval(function(){on=!on;document.title=on?"("+n+") Novo pedido!":baseTitle},900)}else document.title=baseTitle;
}
function pend(){return A.orders.filter(function(o){return o.status==="Pendente"}).sort(function(a,b){return a._t-b._t})}

/* ---------- dados ---------- */
function start(){
  var fail=function(e){console.error(e);toast("Erro ao ler o banco de dados.")};
  onSnapshot(collection(db,COL_PEDIDOS),function(s){
    A.orders=s.docs.map(function(d){var x=d.data();x.id=d.id;x._t=x.criadoEm&&x.criadoEm.toMillis?x.criadoEm.toMillis():(x.criadoEm?Date.parse(x.criadoEm):0)||Date.now();return x});
    syncAlarm();draw();
  },fail);
  onSnapshot(query(collection(db,COL_CATEGORIAS),orderBy("ordem")),function(s){A.cats=s.docs.map(function(d){var x=d.data();x.id=d.id;return x});draw()},fail);
  onSnapshot(collection(db,COL_PRODUTOS),function(s){A.prods=s.docs.map(function(d){var x=d.data();x.id=d.id;return x}).sort(function(a,b){return(a.ordem||0)-(b.ordem||0)});draw()},fail);
  onSnapshot(doc(db,"config","loja"),function(s){A.cfg=s.exists()?s.data():{};draw()},fail);
}
function toast(t){var el=$("#toast");el.textContent=t;el.classList.add("on");clearTimeout(toast.t);toast.t=setTimeout(function(){el.classList.remove("on")},2400)}
function busy(){var ae=document.activeElement;return A.sheet||(ae&&/INPUT|SELECT|TEXTAREA/.test(ae.tagName)&&A.tab==="ajustes")}
function draw(){
  if(!logged&&$("#shell").hidden)return;
  var cfgOpen=A.cfg.aberta!==false;
  var b=$("#lojabtn");b.className="lojabtn "+(cfgOpen?"on":"off");b.innerHTML='<i></i>'+(cfgOpen?"Loja aberta · fechar":"Loja fechada · abrir");
  $$(".tab").forEach(function(t){t.classList.toggle("on",t.dataset.tab===A.tab)});
  var nb=$("#tbn");nb.hidden=!pend().length;nb.textContent=pend().length;
  popup();
  if(busy())return;
  var v=$("#view");
  v.innerHTML=A.tab==="pedidos"?pedidosHTML():A.tab==="cardapio"?cardapioHTML():ajustesHTML();
}

/* ---------- pedidos ---------- */
var hoje0=function(){var d=new Date();d.setHours(0,0,0,0);return d.getTime()};
function hm(ms){return new Date(ms).toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"})}
function pedidosHTML(){
  var t0=hoje0(),os=A.orders.filter(function(o){return o._t>=t0}),ok=os.filter(function(o){return o.status!=="Cancelado"});
  var fat=ok.reduce(function(a,o){return a+(o.total||0)},0),ent=ok.filter(function(o){return o.tipoEntrega==="Entrega"}).length;
  var cols={novos:A.orders.filter(function(o){return o.status==="Pendente"}),preparo:A.orders.filter(function(o){return o.status==="Em Preparo"}),rota:A.orders.filter(function(o){return o.status==="Saiu para Entrega"}),fim:os.filter(function(o){return o.status==="Finalizado"||o.status==="Cancelado"})};
  var tabs=[["novos","Novos"],["preparo","Em preparo"],["rota","Em entrega"],["fim","Concluídos"]];
  Object.keys(cols).forEach(function(k){cols[k].sort(function(a,b){return k==="fim"?b._t-a._t:a._t-b._t})});
  return '<div class="sumrow"><div class="sm"><b>'+os.length+'</b><span>Pedidos hoje</span></div><div class="sm"><b>'+brl(fat)+'</b><span>Faturamento</span></div><div class="sm"><b>'+(ok.length?brl(fat/ok.length):"R$ 0,00")+'</b><span>Ticket médio</span></div><div class="sm"><b>'+ent+'</b><span>Entregas</span></div></div>'+
   '<div class="ctabs">'+tabs.map(function(t){return '<button class="ctab'+(A.col===t[0]?' on':'')+'" data-col="'+t[0]+'">'+t[1]+' <i>'+cols[t[0]].length+'</i></button>'}).join("")+'</div>'+
   (cols[A.col].length?cols[A.col].map(orderCard).join(""):'<div class="empty"><b>Nada por aqui</b>Os pedidos aparecem neste quadro assim que chegam.</div>');
}
function orderCard(o){
  var ent=o.tipoEntrega==="Entrega",tel=String(o.telefone||"").replace(/\D/g,""),loc=o.localizacao;
  var acts="";
  if(o.status==="Pendente")acts='<button class="btn" data-ost="Em Preparo" data-id="'+o.id+'">Aceitar</button><button class="btn ghost" data-recusar="'+o.id+'">Recusar</button>';
  else if(o.status==="Em Preparo")acts=ent?'<button class="btn" data-ost="Saiu para Entrega" data-id="'+o.id+'">Saiu para entrega</button>':'<button class="btn" data-ost="Finalizado" data-id="'+o.id+'">Pronto · retirado</button>';
  else if(o.status==="Saiu para Entrega")acts='<button class="btn" data-ost="Finalizado" data-id="'+o.id+'">Marcar entregue</button>';
  var badge=o.status==="Cancelado"?'<span class="bd red">Recusado</span>':o.status==="Finalizado"?'<span class="bd ok">Concluído</span>':'';
  return '<div class="ocard"><div class="oh"><b>#'+esc(o.numeroPedido)+'</b><span>'+hm(o._t)+'</span><span class="bd">'+(ent?'Entrega':'Retirada')+'</span>'+badge+'<span class="tot">'+brl(o.total)+'</span></div>'+
   '<div class="ocli"><b>'+esc(o.cliente)+'</b>'+(tel?' · <a href="https://wa.me/55'+tel.replace(/^55/,"")+'" target="_blank" rel="noopener">'+esc(o.telefone)+'</a>':'')+'</div>'+
   '<ul class="oit">'+(o.itens||[]).map(function(i){return '<li><span>'+i.qtd+'× '+esc(i.nome)+'</span><span>'+brl(i.qtd*i.preco)+'</span></li>'}).join("")+'</ul>'+
   (o.observacoes?'<div class="onote">Obs.: '+esc(o.observacoes)+'</div>':'')+
   '<div class="omini">'+(ent?'<div>📍 '+esc(o.endereco)+(o.distanciaKm!=null?' · '+Number(o.distanciaKm).toFixed(1).replace(".",",")+' km':'')+(loc?' · <a href="https://www.google.com/maps/dir/?api=1&destination='+loc.lat+','+loc.lng+'" target="_blank" rel="noopener">Abrir no Maps</a>':'')+'</div>':'')+
   '<div>Pagamento: <b>'+esc(o.pagamento)+'</b>'+(o.troco?' · troco para '+esc(o.troco):'')+(ent&&o.taxaEntrega?' · taxa '+brl(o.taxaEntrega):'')+'</div>'+(o.motivoCancelamento?'<div>Motivo: '+esc(o.motivoCancelamento)+'</div>':'')+'</div>'+
   (acts?'<div class="oact">'+acts+'</div>':'')+'</div>';
}
function popup(){
  var p=pend()[0],el=$("#newo");
  if(!p||A.sheet==="recusar"){el.classList.remove("on");el.innerHTML="";return}
  var rest=pend().length-1,ent=p.tipoEntrega==="Entrega";
  el.classList.add("on");
  el.innerHTML='<div class="nbox"><div class="nbell">🔔</div><h2>Pedido novo #'+esc(p.numeroPedido)+'</h2><p class="nm">Chegou às '+hm(p._t)+' · '+esc(p.cliente)+' · '+(ent?'Entrega':'Retirada')+'</p>'+
   '<ul class="oit">'+(p.itens||[]).map(function(i){return '<li><span>'+i.qtd+'× '+esc(i.nome)+'</span><span>'+brl(i.qtd*i.preco)+'</span></li>'}).join("")+'</ul><div class="ntot"><span>Total · '+esc(p.pagamento)+'</span><b>'+brl(p.total)+'</b></div>'+
   (rest?'<p class="nm">+ '+rest+(rest===1?' pedido':' pedidos')+' esperando</p>':'')+
   '<button class="btn" data-ost="Em Preparo" data-id="'+p.id+'" style="margin-top:12px;justify-content:center;width:100%">Aceitar pedido</button><button class="btn ghost" data-recusar="'+p.id+'" style="margin-top:8px;width:100%">Recusar</button>'+(A.audioOn?'':'<button class="btn ghost" data-act="som" style="margin-top:8px;width:100%">Ativar som</button>')+'</div>';
}
function setStatus(id,st,extra){
  var d=Object.assign({status:st},extra||{});
  if(st==="Finalizado")d.entregueEm=new Date().toISOString();
  return updateDoc(doc(db,COL_PEDIDOS,id),d).then(function(){toast(st==="Em Preparo"?"Pedido aceito":st==="Cancelado"?"Pedido recusado":"Pedido atualizado")}).catch(function(e){console.error(e);toast("Não foi possível atualizar o pedido.")});
}
var MOTIVOS=["Produto em falta","Fora da área de entrega","Loja sem condições de atender agora","Não conseguimos confirmar o pedido"];
function recusarSheet(id){
  A.sheet="recusar";popup();
  openSheet('<div class="sh-head"><h2>Recusar pedido</h2><button class="x" data-act="close" aria-label="Fechar">✕</button></div><div class="sh-body">'+MOTIVOS.map(function(m){return '<button class="opt" data-motivo="'+esc(m)+'" data-id="'+id+'"><span class="rd"></span><span class="t"><b>'+esc(m)+'</b></span></button>'}).join("")+'<label class="fld"><span>Outro motivo</span><input id="motivo-o" maxlength="80"></label></div><div class="sh-foot"><button class="btn" data-motivo-o="1" data-id="'+id+'" style="justify-content:center">Recusar pedido</button></div>');
}

/* ---------- cardápio ---------- */
function prodPrice(p){
  var ops=p.temPopup?(p.opcoesPreco||[]):[];
  if(p.temCopao){var m=String(p.copaoBebidas||"").split("\n").map(function(l){return num(l.split(":")[0])}).filter(Boolean);return m.length?"a partir de "+brl(Math.min.apply(null,m)):"Copão"}
  return ops.length>1?"a partir de "+brl(Math.min.apply(null,ops.map(Number))):brl(ops.length?ops[0]:p.preco);
}
function cardapioHTML(){
  var h='<div class="toolbar"><button class="btn" data-act="novoprod">+ Produto</button><button class="btn ghost" data-act="cats">Categorias</button></div>';
  if(!A.prods.length)h+='<div class="empty"><b>Cardápio vazio</b>Adicione o primeiro produto.</div>';
  var cl=A.cats.slice();
  if(A.prods.some(function(p){return !A.cats.some(function(c){return c.id===p.categoriaId})}))cl.push({id:"_",nome:"Sem categoria"});
  cl.forEach(function(c){
    var ps=A.prods.filter(function(p){return c.id==="_"?!A.cats.some(function(x){return x.id===p.categoriaId}):p.categoriaId===c.id});
    if(!ps.length)return;
    h+='<div class="catt"><h2>'+esc(c.nome)+'</h2><small>'+ps.length+' '+(ps.length===1?'item':'itens')+'</small></div>';
    ps.forEach(function(p,i){
      var off=p.disponivel===false;
      h+='<div class="prow" data-id="'+p.id+'"><span class="tile">'+(p.imagemUrl?'<img src="'+esc(p.imagemUrl)+'" alt="">':'')+'</span><div class="info"><div class="nm">'+esc(p.nome)+'</div><div class="vol">'+esc(p.volume||"")+' '+(p.temCopao?'· copão':'')+'</div><div class="price">'+prodPrice(p)+'</div>'+
       '<div class="pact"><button class="av '+(off?'off':'on')+'" data-act="disp" aria-label="Alternar disponibilidade">'+(off?'Esgotado':'Disponível')+'</button>'+
       '<button class="ib'+(p.maisPedido?' star':'')+'" data-act="star" aria-label="Mais pedido">★</button><button class="ib" data-act="edit" aria-label="Editar">✎</button>'+
       (A.confirmDel===p.id?'<button class="ib dang" data-act="del2">Excluir?</button>':'<button class="ib" data-act="del" aria-label="Excluir">🗑</button>')+
       '<button class="ib" data-act="up" aria-label="Subir"'+(i===0?' disabled':'')+'>↑</button><button class="ib" data-act="down" aria-label="Descer"'+(i===ps.length-1?' disabled':'')+'>↓</button></div></div></div>';
    });
  });
  return h;
}
function moveProd(id,dir){
  var p=A.prods.filter(function(x){return x.id===id})[0];
  var same=A.prods.filter(function(x){return x.categoriaId===p.categoriaId});
  var i=same.indexOf(p),j=i+dir;if(j<0||j>=same.length)return;
  var q=same[j],a=p.ordem||0,b=q.ordem||0;if(a===b){b=a+dir}
  Promise.all([updateDoc(doc(db,COL_PRODUTOS,p.id),{ordem:b}),updateDoc(doc(db,COL_PRODUTOS,q.id),{ordem:a})]);
}
function prodSheet(id){
  var p=id?A.prods.filter(function(x){return x.id===id})[0]:{disponivel:true},ops="";
  if(p.temPopup&&p.opcoesPreco)ops=p.opcoesPreco.map(function(v,i){return ((p.opcoesRotulo||[])[i]||"Opção "+(i+1))+" = "+String(v).replace(".",",")}).join("\n");
  A.sheet="prod";A.edit={id:id||null,img:p.imagemUrl||""};
  openSheet('<div class="sh-head"><h2>'+(id?'Editar produto':'Novo produto')+'</h2><button class="x" data-act="close" aria-label="Fechar">✕</button></div><div class="sh-body">'+
   '<div class="photo"><div class="ph" id="ph">'+(p.imagemUrl?'<img src="'+esc(p.imagemUrl)+'" alt="">':'Sem foto')+'</div><div><label class="btn ghost" style="cursor:pointer">Escolher foto<input type="file" id="p-file" accept="image/*" hidden></label><button class="btn ghost" data-act="rmimg" style="margin-top:8px">Remover foto</button></div></div>'+
   '<label class="fld"><span>Nome</span><input id="p-nome" value="'+esc(p.nome||"")+'"></label>'+
   '<label class="fld"><span>Categoria</span><select id="p-cat">'+A.cats.map(function(c){return '<option value="'+c.id+'"'+(c.id===p.categoriaId?' selected':'')+'>'+esc(c.nome)+'</option>'}).join("")+'</select></label>'+
   '<label class="fld"><span>Preço (R$)</span><input id="p-preco" inputmode="decimal" value="'+(p.preco!=null?String(p.preco).replace(".",","):"")+'"></label>'+
   '<label class="fld"><span>Volume (ex.: 350 ml)</span><input id="p-vol" value="'+esc(p.volume||"")+'"></label>'+
   '<label class="fld"><span>Opções de preço (uma por linha: nome = preço). Deixe vazio para preço único.</span><textarea id="p-ops" rows="3" placeholder="Unidade = 3,99&#10;Fardo 12 un = 44,90&#10;Caixa 24 un = 84,90">'+esc(ops)+'</textarea></label>'+
   '<label class="chk"><input type="checkbox" id="p-copao"'+(p.temCopao?' checked':'')+'><span>É um copão (cliente escolhe copo, bebida, gelo e energético)</span></label>'+
   '<div id="copao-box" '+(p.temCopao?'':'hidden')+'><label class="fld"><span>Copos e bebidas (uma linha por copo: preço: bebida; bebida)</span><textarea id="p-cb" rows="3" placeholder="10: Gin Intencion; Gin Rock&#39;s&#10;15: Vodka Smirnoff">'+esc(p.copaoBebidas||"")+'</textarea></label><label class="fld"><span>Gelos de sabor (um por linha)</span><textarea id="p-cg" rows="2">'+esc(p.copaoGelos||"")+'</textarea></label><label class="fld"><span>Energéticos (nome = valor extra)</span><textarea id="p-ce" rows="2" placeholder="Red Bull = 8">'+esc(p.copaoEnergeticos||"")+'</textarea></label></div>'+
   '<label class="chk"><input type="checkbox" id="p-disp"'+(p.disponivel!==false?' checked':'')+'><span>Disponível para venda</span></label>'+
   '<label class="chk"><input type="checkbox" id="p-star"'+(p.maisPedido?' checked':'')+'><span>Mostrar em “Mais pedidos” no site</span></label><div class="msg err" id="p-err"></div></div>'+
   '<div class="sh-foot"><button class="btn" data-act="saveprod" style="justify-content:center">Salvar produto</button></div>');
}
function shrink(file,cb){
  var r=new FileReader();r.onload=function(){var im=new Image();im.onload=function(){
    var s=400,c=document.createElement("canvas");c.width=c.height=s;var x=c.getContext("2d");
    var m=Math.min(im.width,im.height),sx=(im.width-m)/2,sy=(im.height-m)/2;x.fillStyle="#fff";x.fillRect(0,0,s,s);x.drawImage(im,sx,sy,m,m,0,0,s,s);cb(c.toDataURL("image/jpeg",.72));
  };im.src=r.result};r.readAsDataURL(file);
}
function saveProd(){
  var nome=$("#p-nome").value.trim(),cat=$("#p-cat").value,err=$("#p-err");
  if(!nome)return err.textContent="Informe o nome.";
  if(!cat)return err.textContent="Crie uma categoria antes.";
  var linhas=$("#p-ops").value.split("\n").map(function(l){return l.trim()}).filter(Boolean),rot=[],pr=[];
  linhas.forEach(function(l){var i=l.lastIndexOf("=");if(i<0)return;var v=num(l.slice(i+1));if(v>0){rot.push(l.slice(0,i).trim()||"Opção");pr.push(v)}});
  var cop=$("#p-copao").checked,preco=pr.length?pr[0]:num($("#p-preco").value);
  if(!cop&&!(preco>0))return err.textContent="Informe o preço.";
  var d={nome:nome,categoriaId:cat,preco:preco,volume:$("#p-vol").value.trim(),disponivel:$("#p-disp").checked,maisPedido:$("#p-star").checked,
    temPopup:pr.length>0,opcoesPreco:pr,opcoesRotulo:rot,temCopao:cop,copaoBebidas:cop?$("#p-cb").value.trim():"",copaoGelos:cop?$("#p-cg").value.trim():"",copaoEnergeticos:cop?$("#p-ce").value.trim():"",imagemUrl:A.edit.img||""};
  var op=A.edit.id?updateDoc(doc(db,COL_PRODUTOS,A.edit.id),d):addDoc(collection(db,COL_PRODUTOS),Object.assign(d,{ordem:A.prods.reduce(function(a,p){return Math.max(a,p.ordem||0)},0)+1}));
  op.then(function(){closeSheet();toast("Produto salvo")}).catch(function(e){console.error(e);err.textContent="Não foi possível salvar. Se a foto for grande, use outra menor."});
}
function catsSheet(){
  A.sheet="cats";
  openSheet('<div class="sh-head"><h2>Categorias</h2><button class="x" data-act="close" aria-label="Fechar">✕</button></div><div class="sh-body">'+
   A.cats.map(function(c,i){return '<div class="crow2" data-cid="'+c.id+'"><input value="'+esc(c.nome)+'" data-cname="'+c.id+'" aria-label="Nome da categoria"><button class="ib" data-act="cup"'+(i===0?' disabled':'')+'>↑</button><button class="ib" data-act="cdn"'+(i===A.cats.length-1?' disabled':'')+'>↓</button>'+(A.confirmDel==="c"+c.id?'<button class="ib dang" data-act="cdel2">Excluir?</button>':'<button class="ib" data-act="cdel">🗑</button>')+'</div>'}).join("")+
   '<label class="fld"><span>Nova categoria</span><input id="c-new" placeholder="Ex.: Cervejas"></label></div><div class="sh-foot"><button class="btn" data-act="addcat" style="justify-content:center">Adicionar categoria</button></div>');
}

/* ---------- ajustes ---------- */
function ajustesHTML(){
  var c=A.cfg,fx=(c.faixasEntrega||[]);
  var f=function(id,l,v,ph,m){return '<label class="fld"><span>'+l+'</span><input id="'+id+'" value="'+esc(v==null?"":v)+'" placeholder="'+(ph||"")+'" '+(m||"")+'></label>'};
  return '<div class="grp-h"><b>Loja</b></div><label class="chk" style="margin-top:0"><input type="checkbox" id="a-aberta"'+(c.aberta!==false?' checked':'')+'><span>Loja aberta (clientes conseguem enviar pedidos)</span></label>'+
   f("a-zap","WhatsApp da loja (com DDD)",c.whatsapp,"11999999999",'inputmode="tel"')+f("a-pix","Chave Pix",c.chavePix)+f("a-tempo","Tempo de entrega no site",c.tempoEntrega,"30–50 min")+f("a-aviso","Aviso no topo do site (opcional)",c.aviso,"Ex.: Hoje tem gelo grátis acima de R$ 80")+
   '<div class="grp-h"><b>Entrega</b></div>'+f("a-min","Pedido mínimo para entrega (R$)",c.pedidoMinimo!=null?String(c.pedidoMinimo).replace(".",","):"","0",'inputmode="decimal"')+f("a-tmin","Taxa mínima (R$)",c.taxaMinima!=null?String(c.taxaMinima).replace(".",","):"","0",'inputmode="decimal"')+f("a-maxkm","Distância máxima de entrega (km, 0 = sem limite)",c.distanciaMaxima||"","0",'inputmode="decimal"')+
   '<label class="chk"><input type="checkbox" id="a-zero"'+(c.taxaZeroAtiva?' checked':'')+'><span>Entrega grátis hoje (taxa zero)</span></label>'+
   '<div class="grp-h"><b>Taxa por distância</b><small>até X km = R$ Y</small></div><div id="faixas">'+fx.map(function(x,i){return faixaRow(x.ateKm,x.preco)}).join("")+'</div><button class="chip" data-act="addfaixa">+ Faixa</button>'+
   '<div class="grp-h"><b>Localização da loja</b></div><p class="msg">'+(c.lojaLocalizacao?'Salva: '+Number(c.lojaLocalizacao.lat).toFixed(5)+', '+Number(c.lojaLocalizacao.lng).toFixed(5):'Ainda não definida. Sem ela a taxa por km não é calculada.')+'</p><button class="chip" data-act="geoloja">Usar a localização deste aparelho</button>'+
   '<div class="grp-h"><b>Alerta de pedido novo</b></div><button class="chip" data-act="testsom">Testar o som</button> <span class="msg">'+(A.audioOn?'Som ativado neste aparelho.':'Toque em qualquer lugar para ativar o som.')+'</span>'+
   '<div class="grp-h"><b>Outras telas</b></div><a class="chip" href="admin.html" style="display:inline-block;text-decoration:none">Abrir painel do entregador e importação</a>'+
   '<div style="height:12px"></div><div class="msg err" id="a-err"></div><button class="btn" data-act="saveaj" style="width:100%;justify-content:center;margin-top:8px">Salvar ajustes</button>';
}
function faixaRow(km,p){return '<div class="frow"><label>até <input class="fk" inputmode="decimal" value="'+esc(km==null?"":String(km).replace(".",","))+'"> km</label><label>R$ <input class="fp" inputmode="decimal" value="'+esc(p==null?"":String(p).replace(".",","))+'"></label><button class="ib" data-act="rmfaixa">✕</button></div>'}
var newLoc=null;
function saveAj(){
  var fx=$$(".frow").map(function(r){return{ateKm:num($(".fk",r).value),preco:num($(".fp",r).value)}}).filter(function(x){return x.ateKm>0}).sort(function(a,b){return a.ateKm-b.ateKm});
  var d={aberta:$("#a-aberta").checked,whatsapp:$("#a-zap").value.replace(/\D/g,""),chavePix:$("#a-pix").value.trim(),tempoEntrega:$("#a-tempo").value.trim(),aviso:$("#a-aviso").value.trim(),
    pedidoMinimo:num($("#a-min").value),taxaMinima:num($("#a-tmin").value),distanciaMaxima:num($("#a-maxkm").value),taxaZeroAtiva:$("#a-zero").checked,faixasEntrega:fx};
  if(newLoc)d.lojaLocalizacao=newLoc;
  setDoc(doc(db,"config","loja"),d,{merge:true}).then(function(){newLoc=null;toast("Ajustes salvos")}).catch(function(e){console.error(e);$("#a-err").textContent="Não foi possível salvar."});
}

/* ---------- sheets ---------- */
function openSheet(html){var sh=$("#sheet");sh.innerHTML=html;$("#scrim").classList.add("on");requestAnimationFrame(function(){sh.classList.add("on")});document.body.style.overflow="hidden"}
function closeSheet(){$("#sheet").classList.remove("on");$("#scrim").classList.remove("on");document.body.style.overflow="";A.sheet=null;A.confirmDel=null;draw()}

/* ---------- eventos ---------- */
document.addEventListener("click",function(e){
  var t=e.target,x;
  if((x=t.closest("[data-tab]"))){A.tab=x.dataset.tab;window.scrollTo(0,0);draw();return}
  if((x=t.closest("[data-col]"))){A.col=x.dataset.col;draw();return}
  if((x=t.closest("[data-ost]"))){setStatus(x.dataset.id,x.dataset.ost);return}
  if((x=t.closest("[data-recusar]"))){recusarSheet(x.dataset.recusar);return}
  if((x=t.closest("[data-motivo]"))){setStatus(x.dataset.id,"Cancelado",{motivoCancelamento:x.dataset.motivo,canceladoEm:new Date().toISOString()});closeSheet();return}
  if((x=t.closest("[data-motivo-o]"))){var m=$("#motivo-o").value.trim()||"Pedido recusado pela loja";setStatus(x.dataset.id,"Cancelado",{motivoCancelamento:m,canceladoEm:new Date().toISOString()});closeSheet();return}
  if(t.closest("#lojabtn")){setDoc(doc(db,"config","loja"),{aberta:A.cfg.aberta===false},{merge:true});return}
  var a=t.closest("[data-act]");if(!a)return;
  var act=a.dataset.act,row=a.closest("[data-id]"),id=row&&row.dataset.id,pr=id&&A.prods.filter(function(p){return p.id===id})[0];
  switch(act){
    case"close":closeSheet();break;
    case"som":unlockAudio();ding();draw();break;
    case"testsom":unlockAudio();ding();draw();break;
    case"novoprod":if(!A.cats.length){toast("Crie uma categoria primeiro.");catsSheet();break}prodSheet(null);break;
    case"edit":prodSheet(id);break;
    case"disp":updateDoc(doc(db,COL_PRODUTOS,id),{disponivel:pr.disponivel===false});break;
    case"star":updateDoc(doc(db,COL_PRODUTOS,id),{maisPedido:!pr.maisPedido});break;
    case"del":A.confirmDel=id;draw();break;
    case"del2":deleteDoc(doc(db,COL_PRODUTOS,id)).then(function(){A.confirmDel=null;toast("Produto excluído")});break;
    case"up":moveProd(id,-1);break;
    case"down":moveProd(id,1);break;
    case"rmimg":A.edit.img="";$("#ph").textContent="Sem foto";break;
    case"saveprod":saveProd();break;
    case"cats":catsSheet();break;
    case"addcat":{var n=$("#c-new").value.trim();if(!n)break;addDoc(collection(db,COL_CATEGORIAS),{nome:n,ordem:A.cats.reduce(function(m,c){return Math.max(m,c.ordem||0)},0)+1}).then(function(){setTimeout(catsSheet,150)});break}
    case"cup":case"cdn":{var cid=a.closest("[data-cid]").dataset.cid,i=A.cats.map(function(c){return c.id}).indexOf(cid),j=i+(act==="cup"?-1:1),c1=A.cats[i],c2=A.cats[j];if(!c2)break;var o1=c1.ordem||0,o2=c2.ordem||0;if(o1===o2)o2=o1+(act==="cup"?-1:1);Promise.all([updateDoc(doc(db,COL_CATEGORIAS,c1.id),{ordem:o2}),updateDoc(doc(db,COL_CATEGORIAS,c2.id),{ordem:o1})]).then(function(){setTimeout(catsSheet,150)});break}
    case"cdel":A.confirmDel="c"+a.closest("[data-cid]").dataset.cid;catsSheet();break;
    case"cdel2":{var cd=a.closest("[data-cid]").dataset.cid;if(A.prods.some(function(p){return p.categoriaId===cd})){toast("Mova ou exclua os produtos desta categoria antes.");A.confirmDel=null;catsSheet();break}deleteDoc(doc(db,COL_CATEGORIAS,cd)).then(function(){A.confirmDel=null;setTimeout(catsSheet,150)});break}
    case"addfaixa":$("#faixas").insertAdjacentHTML("beforeend",faixaRow("",""));break;
    case"rmfaixa":a.closest(".frow").remove();break;
    case"geoloja":navigator.geolocation?navigator.geolocation.getCurrentPosition(function(p){newLoc={lat:p.coords.latitude,lng:p.coords.longitude};toast("Localização capturada. Toque em Salvar ajustes.")},function(){toast("Não foi possível obter a localização.")},{enableHighAccuracy:true,timeout:15000}):toast("Sem suporte a localização.");break;
    case"saveaj":saveAj();break;
  }
});
document.addEventListener("change",function(e){
  if(e.target.id==="p-file"&&e.target.files[0]){shrink(e.target.files[0],function(u){A.edit.img=u;$("#ph").innerHTML='<img src="'+u+'" alt="">'})}
  if(e.target.id==="p-copao")$("#copao-box").hidden=!e.target.checked;
});
document.addEventListener("focusout",function(e){
  var n=e.target.dataset&&e.target.dataset.cname;
  if(n){var v=e.target.value.trim();if(v)updateDoc(doc(db,COL_CATEGORIAS,n),{nome:v})}
});
$("#scrim").addEventListener("click",closeSheet);

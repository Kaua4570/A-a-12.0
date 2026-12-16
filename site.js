import { db, WHATSAPP_LOJA_PADRAO, COL_PRODUTOS, COL_CATEGORIAS, COL_PEDIDOS } from "./firebase-config.js";
import { collection, doc, onSnapshot, query, orderBy, addDoc, runTransaction, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { calcularDistanciaKm, calcularTaxa } from "./entrega.js";
var $=function(s,r){return (r||document).querySelector(s)};
var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var brl=function(v){return v.toLocaleString("pt-BR",{style:"currency",currency:"BRL"})};
var esc=function(s){return String(s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})};

/* ---------- ilustrações dos produtos (SVG próprio, sem fotos) ---------- */
function art(t,c1,c2){
  c1=c1||"#b32020";c2=c2||"#f2c84b";
  var s="";
  if(t==="can")s='<rect x="14" y="10" width="20" height="46" rx="4" fill="'+c1+'"/><rect x="14" y="10" width="20" height="7" rx="3" fill="#cfd4d8"/><rect x="14" y="50" width="20" height="6" rx="3" fill="#cfd4d8"/><rect x="14" y="26" width="20" height="14" fill="'+c2+'"/><rect x="17" y="14" width="3" height="38" rx="1.5" fill="#fff" opacity=".25"/>';
  else if(t==="energy")s='<rect x="16" y="8" width="16" height="50" rx="4" fill="'+c1+'"/><rect x="16" y="8" width="16" height="6" rx="3" fill="#cfd4d8"/><path d="M26 22l-6 10h5l-2 9 7-12h-5z" fill="'+c2+'"/><rect x="18.5" y="12" width="2.5" height="42" rx="1.2" fill="#fff" opacity=".22"/>';
  else if(t==="lneck")s='<rect x="21" y="3" width="6" height="4" rx="1" fill="#d4af37"/><path d="M21.5 7h5v14c0 4 6 7 6 14v22a3 3 0 0 1-3 3h-11a3 3 0 0 1-3-3V35c0-7 6-10 6-14z" fill="'+c1+'"/><rect x="16.5" y="38" width="15" height="12" fill="'+c2+'"/><rect x="19" y="30" width="2.5" height="26" rx="1.2" fill="#fff" opacity=".25"/>';
  else if(t==="liquor")s='<rect x="19" y="3" width="10" height="6" rx="1.5" fill="#222"/><path d="M20 9h8v6c0 3 8 5 8 12v30a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4V27c0-7 8-9 8-12z" fill="'+c1+'"/><rect x="13" y="32" width="22" height="18" rx="2" fill="'+c2+'"/><rect x="16" y="20" width="3" height="34" rx="1.5" fill="#fff" opacity=".22"/>';
  else if(t==="wine")s='<rect x="21" y="2" width="6" height="7" rx="1.5" fill="#8b1c2b"/><path d="M21.5 9h5v14c0 4 6 7 6 14v20a4 4 0 0 1-4 4h-9a4 4 0 0 1-4-4V37c0-7 6-10 6-14z" fill="'+c1+'"/><rect x="16.5" y="40" width="15" height="14" rx="1.5" fill="'+c2+'"/><rect x="19" y="26" width="2.5" height="28" rx="1.2" fill="#fff" opacity=".2"/>';
  else if(t==="pet")s='<rect x="19.5" y="3" width="9" height="6" rx="2" fill="'+c2+'"/><path d="M20 9h8v5c0 3 7 5 7 11v31a4 4 0 0 1-4 4H17a4 4 0 0 1-4-4V25c0-6 7-8 7-11z" fill="'+c1+'" opacity=".95"/><rect x="13" y="31" width="22" height="14" fill="'+c2+'" opacity=".95"/><path d="M13 38q5.5-4 11 0t11 0" stroke="#fff" stroke-width="1.6" fill="none" opacity=".7"/>';
  else if(t==="water")s='<rect x="20" y="4" width="8" height="5" rx="2" fill="#2b8fb5"/><path d="M20 9h8v5c0 3 6 5 6 10v32a4 4 0 0 1-4 4H18a4 4 0 0 1-4-4V24c0-5 6-7 6-10z" fill="#bfe6f5" opacity=".9"/><rect x="14" y="30" width="20" height="12" fill="#2b8fb5"/><path d="M24 33c-2 3-2.8 4.2-2.8 5.2a2.8 2.8 0 0 0 5.6 0c0-1-.8-2.2-2.8-5.2z" fill="#fff"/>';
  else if(t==="ice")s='<path d="M12 16h24l2 40a3 3 0 0 1-3 3H13a3 3 0 0 1-3-3z" fill="#b9e4f7"/><path d="M12 16h24l1 6H11z" fill="#8fd3f4"/><g stroke="#2b7fa5" stroke-width="2" stroke-linecap="round"><path d="M24 30v16M16.5 34l15 8M31.5 34l-15 8"/></g><text x="24" y="54" font-size="6" font-weight="800" text-anchor="middle" fill="#2b7fa5" font-family="Manrope,sans-serif">ICE</text>';
  else if(t==="coal")s='<path d="M11 14h26l2 42a3 3 0 0 1-3 3H12a3 3 0 0 1-3-3z" fill="#2c2c2c"/><path d="M11 14h26l1 6H10z" fill="#444"/><path d="M24 28c5 5 6 8 6 11a6 6 0 0 1-12 0c0-2 1-4 3-6 0 2 1 3 2 3 0-3 0-5 1-8z" fill="#ff7a21"/><path d="M24 36c2 2 2.6 3.2 2.6 4.4a2.6 2.6 0 0 1-5.2 0c0-1 .6-2 1.6-3z" fill="#ffd23f"/>';
  else if(t==="cups")s='<g fill="'+c1+'"><path d="M8 18h14l-2 36H10z"/><path d="M17 14h14l-2 40H19z" opacity=".85"/><path d="M26 18h14l-2 36H28z"/></g><rect x="8" y="26" width="13" height="5" fill="'+c2+'"/><rect x="27" y="26" width="13" height="5" fill="'+c2+'"/>';
  else if(t==="combo")s='<g transform="translate(-2 6) scale(.78)">'+art("can","#b32020","#f2c84b").replace(/<svg[^>]*>|<\/svg>/g,"")+'</g><g transform="translate(14 0) scale(.9)">'+art("liquor","#7a4a12","#e8c35a").replace(/<svg[^>]*>|<\/svg>/g,"")+'</g><g transform="translate(18 10) scale(.78)">'+art("energy","#1d5fb4","#f2c84b").replace(/<svg[^>]*>|<\/svg>/g,"")+'</g>';
  else if(t==="copao")s='<path d="M12 12h24l-3 44a3 3 0 0 1-3 3H18a3 3 0 0 1-3-3z" fill="#e9d6a0" opacity=".35" stroke="#e9d6a0" stroke-width="1.6"/><path d="M13.5 26h21l-1.5 30a3 3 0 0 1-3 3H18a3 3 0 0 1-3-3z" fill="#d4af37" opacity=".9"/><g fill="#fff" opacity=".85"><rect x="17" y="18" width="7" height="7" rx="1.5" transform="rotate(-12 20 21)"/><rect x="25" y="14" width="7" height="7" rx="1.5" transform="rotate(10 28 17)"/></g><path d="M30 4l-6 24" stroke="#7bbf6a" stroke-width="2.4" stroke-linecap="round"/>';
  return '<svg viewBox="0 0 48 64" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">'+s+'</svg>';
}

/* ====== Disk Dourado — site do cliente (novo visual) ======
   Usa o mesmo Firebase do site atual: categorias, produtos, pedidos e config/loja.
   Arquivos que ele importa: firebase-config.js e entrega.js (os que você já tem). */
var sheetOpen=null;
var CATS=[],P=[],BY={},CFG={},ready={cat:false,prod:false,cfg:false},loadErr=false;
function linhas(t){return String(t||"").split("\n").map(function(l){return l.trim()}).filter(Boolean)}
function num(v){var n=parseFloat(String(v==null?"":v).replace(/\./g,"").replace(",","."));return isNaN(n)?0:n}
function parseCopao(d){
  var faixas=linhas(d.copaoBebidas).map(function(l){var p=l.split(":");return{preco:num(p[0]),bebidas:(p[1]||"").split(";").map(function(x){return x.trim()}).filter(Boolean)}}).filter(function(f){return f.preco>0&&f.bebidas.length});
  var en=[{nome:"Da casa",extra:0}].concat(linhas(d.copaoEnergeticos).map(function(l){var p=l.split("=");return{nome:p[0].trim(),extra:num(p[1])}}));
  return{faixas:faixas,gelos:linhas(d.copaoGelos),en:en};
}
function artFor(n){
  n=String(n).toLowerCase();
  if(/gelo/.test(n))return["ice"];if(/carv/.test(n))return["coal"];if(/copo/.test(n))return["cups","#e8e1c8","#d4af37"];
  if(/[áa]gua/.test(n))return["water"];if(/energ|red bull|monster|tnt/.test(n))return["energy","#1d5fb4","#f2c84b"];
  if(/vinho|espumante|champ/.test(n))return["wine","#3b0f1c","#c8211f"];
  if(/refri|coca|guaran|pepsi|fanta|sprite|suco|2 ?l/.test(n))return["pet","#2a0d0d","#c8211f"];
  if(/lata/.test(n))return["can","#c8211f","#f2c84b"];
  if(/long|heineken|stella|corona|budweiser|original|brahma|skol|cerveja/.test(n))return["lneck","#7a4a12","#e8c35a"];
  return["liquor","#7a4a12","#e8c35a"];
}
function normProd(id,d){
  var pr=d.temPopup?(d.opcoesPreco||[]).map(Number).filter(function(v){return v>0}):[],rot=d.opcoesRotulo||[];
  var o=pr.length?pr.map(function(p,i){return{n:rot[i]||("Opção "+(i+1)),s:"",p:p}}):[{n:"Unidade",s:"",p:Number(d.preco)||0}];
  var cp=d.temCopao?parseCopao(d):null;
  return{id:id,c:d.categoriaId||"_",n:d.nome||"Produto",v:d.volume||"",img:d.imagemUrl||"",a:artFor(d.nome||""),o:o,disp:d.disponivel!==false,star:!!d.maisPedido,ord:Number(d.ordem)||0,copao:cp&&cp.faixas.length?cp:null};
}
function pic(p){return p.img?'<img src="'+esc(p.img)+'" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:inherit">':art.apply(null,p.a)}
function catList(){
  var out=CATS.filter(function(c){return P.some(function(p){return p.c===c.id})});
  if(P.some(function(p){return !CATS.some(function(c){return c.id===p.c})}))out.push({id:"_",n:"Outros",s:""});
  return out;
}
function prodsOf(cid){return P.filter(function(p){return cid==="_"?!CATS.some(function(c){return c.id===p.c}):p.c===cid})}

/* ---------- estado ---------- */
var S={tab:"home",cart:{},order:null,q:"",loc:null,geoMsg:"",
  form:{tipo:"Entrega",rua:"",bairro:"",compl:"",nome:"",tel:"",pag:"PIX",troco:"",obs:"",maior:false}};
var PAG={Retirada:[["PIX","Pix"],["Pagar no balcão","Pagar no balcão"]],Entrega:[["PIX","Pix"],["Dinheiro","Dinheiro"],["Cartão","Cartão na entrega"]]};
function lineKey(id,oi,extra){return id+"|"+oi+(extra?"|"+extra:"")}
function addLine(l,qty){var k=l.key;if(S.cart[k])S.cart[k].qty+=qty;else S.cart[k]=Object.assign({qty:qty},l);if(S.cart[k].qty<=0)delete S.cart[k]}
function lines(){return Object.keys(S.cart).map(function(k){return S.cart[k]})}
function count(){return lines().reduce(function(a,l){return a+l.qty},0)}
function sub(){return lines().reduce(function(a,l){return a+l.qty*l.price},0)}
function qtyOf(id){return lines().filter(function(l){return l.id===id}).reduce(function(a,l){return a+l.qty},0)}
function minimo(){return Number(CFG.pedidoMinimo)||0}
function aberta(){return CFG.aberta!==false}
function kmCli(){var l=CFG.lojaLocalizacao;if(!l||!S.loc)return null;return calcularDistanciaKm(l.lat,l.lng,S.loc.lat,S.loc.lng)}
function foraArea(){var km=kmCli(),max=Number(CFG.distanciaMaxima)||0;return km!=null&&max>0&&km>max}
function freight(){if(S.form.tipo!=="Entrega")return 0;var km=kmCli();return km==null?0:calcularTaxa(km,CFG)}
function total(){return sub()+freight()}
function taxaDe(){
  if(CFG.taxaZeroAtiva)return"Grátis";
  var fx=(CFG.faixasEntrega||[]).map(function(f){return Number(f.preco)||0});
  var m=fx.length?Math.min.apply(null,fx):0;m=Math.max(m,Number(CFG.taxaMinima)||0);
  return m?brl(m):"Grátis";
}

/* ---------- início ---------- */
function rowHTML(p){
  var o=p.o[0],multi=p.o.length>1,q=qtyOf(p.id);
  var min=p.o.reduce(function(a,x){return Math.min(a,x.p)},p.o[0].p);
  var price=multi||p.copao?'<span class="from">a partir de</span><span class="price">'+brl(p.copao?p.copao.faixas.reduce(function(a,f){return Math.min(a,f.preco)},1e9):min)+'</span>':'<span class="price">'+brl(o.p)+'</span>';
  var ctl;
  if(!p.disp)ctl='<span class="badge" style="background:var(--surface2);color:var(--muted)">Esgotado</span>';
  else if(!multi&&!p.copao&&q>0)ctl='<div class="step" data-prod="'+p.id+'"><button data-act="dec" aria-label="Tirar um">−</button><span>'+q+'</span><button data-act="inc" aria-label="Adicionar mais um">+</button></div>';
  else ctl='<button class="plus" data-act="add" aria-label="Adicionar '+esc(p.n)+'">'+(q>0?'<span class="q">'+q+'</span>':'')+'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg></button>';
  var vol=p.v||(multi?p.o.map(function(x){return x.n.toLowerCase()}).join(", "):"");
  return '<div class="row'+(p.disp?'':' sold')+'" data-id="'+p.id+'"><span class="tile">'+pic(p)+'</span><div class="info"><div class="nm">'+esc(p.n)+'</div><div class="vol">'+esc(vol)+'</div><div class="pr">'+price+'</div></div><div class="ctl">'+ctl+'</div></div>';
}
function flashCard(p){
  var o=p.o[0],multi=p.o.length>1||p.copao;
  return '<div class="fcard" data-id="'+p.id+'"><span class="tile">'+pic(p)+'</span><b>'+esc(p.n)+'</b>'+(multi?'<span class="from" style="font-size:11.5px;color:var(--muted)">a partir de</span>':'<span class="old" style="visibility:hidden">.</span>')+'<span class="price">'+brl(p.copao?p.copao.faixas.reduce(function(a,f){return Math.min(a,f.preco)},1e9):Math.min.apply(null,p.o.map(function(x){return x.p})))+'</span><button class="addmini" data-act="add">'+(p.copao?'Montar':'Adicionar')+'</button></div>';
}
function homeHTML(){
  var cl=catList();
  var cats=cl.map(function(c,i){return '<button class="chip'+(i===0?' on':'')+'" data-cat="'+c.id+'">'+esc(c.n)+'</button>'}).join("");
  var secs=cl.map(function(c){
    return '<section class="cat-sec" id="cat-'+c.id+'"><h2>'+esc(c.n)+'</h2>'+prodsOf(c.id).map(function(p){
      return p.copao&&p.disp?'<button class="copao-card" data-act="copao" data-id="'+p.id+'"><span style="width:44px;flex:none">'+(p.img?'<img src="'+esc(p.img)+'" alt="" style="width:44px;height:44px;border-radius:12px;object-fit:cover">':art("copao"))+'</span><span><b>'+esc(p.n)+'</b><small>Escolha o copão, a bebida, o gelo e o energético</small></span><span class="go">Montar</span></button>':rowHTML(p);
    }).join("")+'</section>';
  }).join("");
  var stars=P.filter(function(p){return p.star&&p.disp}).slice(0,8);
  var st=aberta();
  var info=st?"Aberto agora":"Fechado no momento";
  return '<header class="top pad"><div class="brand"><img class="logo" src="logo.png" alt="Disk Dourado"><div style="min-width:0"><h1>Disk Dourado</h1><div class="status"><i class="dot" style="'+(st?'':'background:var(--danger);box-shadow:0 0 0 3px rgba(229,83,61,.2)')+'"></i>'+info+' · Gelada na sua porta</div></div></div>'+
   '<div class="specs"><div class="spec"><b>'+esc(CFG.tempoEntrega||"30–50 min")+'</b><span>Entrega</span></div><div class="spec"><b>'+taxaDe()+'</b><span>Taxa a partir de</span></div><div class="spec"><b>'+(minimo()?brl(minimo()):"Sem mínimo")+'</b><span>Pedido mínimo</span></div></div>'+
   (CFG.taxaZeroAtiva?'<div class="perk">Entrega grátis hoje</div>':'<div class="perk">A taxa de entrega é calculada pela distância até você</div>')+
   (st?'':'<div class="closed"><b>A loja está fechada agora.</b> Você pode ver o cardápio à vontade, mas só envia pedidos quando abrir.</div>')+
   (CFG.aviso?'<div class="aviso">'+esc(CFG.aviso)+'</div>':'')+
   (S.order?trackBanner():'')+'</header>'+
   (ready.prod?'':'<div class="empty pad"><b>Carregando o cardápio...</b>Só um instante.</div>')+
   (loadErr?'<div class="empty pad"><b>Não foi possível carregar o cardápio</b>Confira a internet e abra de novo.</div>':'')+
   (stars.length?'<div class="pad"><div class="sec-h"><h2>Mais pedidos</h2></div><div class="flash">'+stars.map(flashCard).join("")+'</div></div>':'')+
   (cl.length?'<div class="cats-wrap pad"><div class="cats" id="cats">'+cats+'</div></div>':'')+'<div class="pad">'+secs+'</div>';
}
function trackBanner(){
  var o=S.order,fin=o.stage<0||o.stage>=STAGES(o).length-1;
  return '<button class="track-banner" data-tab="orders">'+(fin?'<span style="font-size:20px">'+(o.stage<0?'!':'✓')+'</span>':'<i class="spin"></i>')+'<span><b>Pedido #'+o.num+' · '+esc(o.stage<0?"Pedido recusado":STAGES(o)[o.stage].t)+'</b><small>Toque para acompanhar</small></span><span class="sp">›</span></button>';
}

/* ---------- busca ---------- */
function searchHTML(){
  var chips=catList().slice(0,6).map(function(c){return '<button class="chip" data-q="'+esc(c.n.split(" ")[0])+'">'+esc(c.n)+'</button>'}).join("");
  return '<div class="pad"><h1 class="search-h">Buscar</h1><label class="sbox"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input id="q" type="search" placeholder="Buscar skol, vinho, gelo, whisky..." value="'+esc(S.q)+'" autocomplete="off"></label><div class="shortcuts">'+chips+'</div><div id="results"></div></div>';
}
function results(){
  var q=S.q.trim(),box=$("#results");if(!box)return;
  if(!q){box.innerHTML='<div class="empty"><b>O que vai ser hoje?</b>Digite o nome da bebida ou toque numa categoria.</div>';return}
  var norm=function(s){return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"")},nq=norm(q);
  var list=P.filter(function(p){var c=CATS.filter(function(x){return x.id===p.c})[0];return norm(p.n+" "+(c?c.n:"")+" "+p.v).indexOf(nq)>-1});
  box.innerHTML=list.length?list.map(rowHTML).join(""):'<div class="empty"><b>Nada encontrado</b>Tente outro nome, como "cerveja" ou "gelo".</div>';
}
var FIG=function(x,y,col,extra){return '<g transform="translate('+x+' '+y+')"><circle cx="0" cy="-22" r="6" fill="#e8b98a"/><path d="M-6 -17h12l1 18h-14z" fill="'+col+'"/><rect x="-5" y="0" width="4" height="14" rx="1.5" fill="#2b2b2b"/><rect x="1" y="0" width="4" height="14" rx="1.5" fill="#2b2b2b"/>'+(extra||'')+'</g>'};
function shop(x,y,w,h){
  return '<g><rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="3" fill="#2a2619" stroke="#d4af37" stroke-width="1.5"/>'+
   '<path d="M'+(x-4)+' '+y+'h'+(w+8)+'v10h-'+(w+8)+'z" fill="#d4af37"/>'+
   [0,1,2,3,4,5].map(function(i){return '<rect x="'+(x-4+i*(w+8)/6)+'" y="'+y+'" width="'+((w+8)/12)+'" height="10" fill="#17140a"/>'}).join("")+
   '<rect x="'+(x+8)+'" y="'+(y+18)+'" width="'+(w*.34)+'" height="'+(h-18)+'" rx="2" fill="#17140a"/>'+
   '<rect x="'+(x+w*.5)+'" y="'+(y+18)+'" width="'+(w*.4)+'" height="'+(h*.34)+'" rx="2" fill="#f0cd5a" opacity=".85"/>'+
   '<text x="'+(x+w/2)+'" y="'+(y-5)+'" font-size="9" font-weight="800" text-anchor="middle" fill="#d4af37" font-family="Playfair Display,serif">DD</text></g>';
}
function scene(n){
  var ground='<rect x="0" y="100" width="220" height="20" fill="var(--ground)"/>';
  var W='<svg viewBox="0 0 220 120" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Animação do andamento do pedido">';
  var s="";
  if(n===1){
    s=ground+shop(138,52,66,48)+
     '<circle class="sc-ring" cx="171" cy="76" r="26" fill="none" stroke="#d4af37" stroke-width="2"/>'+
     '<rect x="22" y="58" width="22" height="40" rx="5" fill="#0c0b08" stroke="#d4af37" stroke-width="1.6"/><rect x="26" y="64" width="14" height="22" rx="2" fill="#d4af37" opacity=".85"/><circle cx="33" cy="92" r="1.8" fill="#d4af37"/>'+
     '<g class="sc-ticket"><g transform="translate(44 56)"><rect width="16" height="20" rx="2" fill="#fff8e0" stroke="#d4af37" stroke-width="1"/><path d="M3 5h10M3 9h10M3 13h6" stroke="#b08a1a" stroke-width="1.4" stroke-linecap="round"/></g></g>';
  }else if(n===2){
    s=ground+'<rect x="20" y="62" width="180" height="38" rx="4" fill="#2a2619" stroke="#d4af37" stroke-width="1.4"/><rect x="14" y="58" width="192" height="8" rx="3" fill="#d4af37"/>'+
     FIG(70,58,"#d4af37")+
     '<rect x="118" y="44" width="38" height="14" rx="3" fill="#17140a" stroke="#d4af37" stroke-width="1.2"/><rect x="122" y="47" width="14" height="6" rx="1" fill="#4caf6a"/><rect x="128" y="58" width="26" height="4" fill="#d4af37"/>'+
     '<g class="sc-arm"><rect x="96" y="66" width="22" height="5" rx="2.5" fill="#e8b98a" transform="rotate(-10 96 70)"/></g>'+
     '<rect x="92" y="54" width="22" height="9" rx="2" fill="#fff8e0"/><path d="M96 57h14" stroke="#b08a1a" stroke-width="1.4"/>'+
     '<g class="sc-pop"><circle cx="150" cy="30" r="14" fill="#4caf6a"/><path d="M143 30l5 5 9-10" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>';
  }else if(n===3){
    s=ground+'<rect x="22" y="78" width="90" height="6" rx="2" fill="#6b4a1a"/><rect x="28" y="84" width="4" height="16" fill="#6b4a1a"/><rect x="102" y="84" width="4" height="16" fill="#6b4a1a"/>'+
     FIG(46,78,"#d4af37")+
     '<g transform="translate(122 62)"><path d="M0 8h66l-5 30H5z" fill="#e8f4fa"/><path d="M0 8h66l-1 6H1z" fill="#b9e4f7"/><g fill="#8fd3f4"><rect x="10" y="16" width="9" height="9" rx="1.5"/><rect x="24" y="18" width="9" height="9" rx="1.5"/><rect x="40" y="16" width="9" height="9" rx="1.5"/><rect x="50" y="22" width="8" height="8" rx="1.5"/></g></g>'+
     '<g class="sc-bottle"><g transform="translate(62 46)"><rect x="-3" y="0" width="6" height="26" rx="2" fill="#c8211f"/><rect x="-1.5" y="-5" width="3" height="6" fill="#c8211f"/><rect x="-3" y="10" width="6" height="8" fill="#f2c84b"/></g></g>'+
     '<path class="sc-twinkle" d="M150 40l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#8fd3f4"/><path class="sc-twinkle" d="M172 34l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5z" fill="#fff"/><path class="sc-twinkle" d="M190 48l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5z" fill="#8fd3f4"/>';
  }else if(n===4){
    var bg="";for(var i=0;i<6;i++){var bx=i*110/2.0;bg+='<rect x="'+(10+i*55)+'" y="'+(52-((i*13)%18))+'" width="34" height="'+(48+((i*13)%18))+'" fill="#2a2619" opacity=".75"/><rect x="'+(16+i*55)+'" y="'+(60-((i*13)%18))+'" width="6" height="7" fill="#f0cd5a" opacity=".6"/><rect x="'+(26+i*55)+'" y="'+(60-((i*13)%18))+'" width="6" height="7" fill="#f0cd5a" opacity=".4"/>'}
    s='<g class="sc-bg">'+bg+'</g>'+ground+'<line x1="0" y1="110" x2="220" y2="110" stroke="#d4af37" stroke-width="2" stroke-dasharray="12 12" class="sc-road" opacity=".7"/>'+
     '<g class="sc-speed" opacity="0"><path d="M60 78h22M52 88h26" stroke="#d4af37" stroke-width="2" stroke-linecap="round"/></g>'+
     '<g class="sc-speed" style="animation-delay:.3s" opacity="0"><path d="M56 70h18M64 96h20" stroke="#d4af37" stroke-width="2" stroke-linecap="round"/></g>'+
     '<g class="sc-bike"><g transform="translate(100 0)">'+
     '<rect x="-18" y="54" width="22" height="18" rx="3" fill="#d4af37"/><text x="-7" y="67" font-size="9" font-weight="800" text-anchor="middle" fill="#17140a" font-family="Playfair Display,serif">DD</text>'+
     '<path d="M8 90l10-18h22l6 18z" fill="#c8211f"/><rect x="14" y="70" width="26" height="6" rx="3" fill="#2b2b2b"/><path d="M42 74l8-14" stroke="#2b2b2b" stroke-width="3" stroke-linecap="round"/><path d="M47 60h8" stroke="#2b2b2b" stroke-width="3" stroke-linecap="round"/>'+
     '<circle cx="22" cy="46" r="6" fill="#e8b98a"/><path d="M16 42a7 7 0 0 1 14 0z" fill="#d4af37"/><path d="M15 52h14l3 18H12z" fill="#d4af37"/><path d="M28 56l16 6" stroke="#d4af37" stroke-width="4" stroke-linecap="round"/><path d="M16 70l10 8 4 12" stroke="#2b2b2b" stroke-width="4" stroke-linecap="round" fill="none"/></g>'+
     '<g transform="translate(112 98)"><g class="sc-wheel"><circle r="10" fill="#111" stroke="#555" stroke-width="2.5"/><path d="M-8 0h16M0 -8v16" stroke="#777" stroke-width="1.5"/></g></g><g transform="translate(150 98)"><g class="sc-wheel"><circle r="10" fill="#111" stroke="#555" stroke-width="2.5"/><path d="M-8 0h16M0 -8v16" stroke="#777" stroke-width="1.5"/></g></g></g>';
    s=s.replace('<g class="sc-bike"><g transform="translate(100 0)">','<g class="sc-bike"><g transform="translate(100 0)">');
  }else{
    s=ground+'<g transform="translate(150 0)"><rect x="0" y="48" width="58" height="52" fill="#2a2619" stroke="#d4af37" stroke-width="1.4"/><path d="M-6 48l35-26 35 26z" fill="#d4af37"/><rect x="20" y="64" width="18" height="36" rx="2" fill="#17140a"/><circle cx="34" cy="82" r="1.6" fill="#d4af37"/><rect x="44" y="58" width="10" height="10" rx="1.5" fill="#f0cd5a" opacity=".8"/></g>'+
     FIG(172,100,"#6a5acd")+
     '<g class="sc-bob">'+FIG(96,100,"#d4af37")+'</g>'+
     '<g class="sc-bag"><g transform="translate(106 66)"><rect width="16" height="18" rx="2" fill="#d4af37"/><path d="M4 0v-4h8v4" stroke="#17140a" stroke-width="1.6" fill="none"/><text x="8" y="13" font-size="7" font-weight="800" text-anchor="middle" fill="#17140a" font-family="Playfair Display,serif">DD</text></g></g>'+
     '<g transform="translate(24 100)"><g transform="scale(.7)"><path d="M0 -4h26l6 4z" fill="#c8211f"/><circle cx="4" cy="2" r="7" fill="#111" stroke="#555" stroke-width="2"/><circle cx="30" cy="2" r="7" fill="#111" stroke="#555" stroke-width="2"/></g></g>'+
     '<g class="sc-heart"><path d="M184 54c-4-6-12 0-6 7l6 5 6-5c6-7-2-13-6-7z" transform="translate(-2 -6)" fill="#e5533d"/></g>';
  }
  return W+'<rect width="220" height="120" fill="var(--sky)"/>'+s+'</svg>';
}
function eta(o){
  var d=new Date(o.t0+35*60e3), d2=new Date(o.t0+50*60e3);
  var f=function(x){return x.toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"})};
  return f(d)+" – "+f(d2);
}
/* voo do produto até a sacola */
function fly(srcEl){
  renderBar();
  var tgt=$("#cartbar .ic"),svg=srcEl&&srcEl.querySelector("svg,img");
  if(!tgt||!svg||matchMedia("(prefers-reduced-motion: reduce)").matches){bump();return}
  var a=svg.getBoundingClientRect(),b=tgt.getBoundingClientRect();
  var el=document.createElement("div");el.className="fly";el.innerHTML=svg.outerHTML;
  var w=Math.max(a.width,28),h=Math.max(a.height,36);
  el.style.cssText="left:"+a.left+"px;top:"+a.top+"px;width:"+w+"px;height:"+h+"px";
  document.body.appendChild(el);
  var x0=a.left,y0=a.top,x1=b.left+b.width/2-w*.2,y1=b.top+b.height/2-h*.2;
  var cx=(x0+x1)/2,cy=Math.min(y0,y1)-90,t0=performance.now(),D=650;
  (function step(t){
    var k=Math.min(1,(t-t0)/D),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
    var x=(1-e)*(1-e)*x0+2*(1-e)*e*cx+e*e*x1,y=(1-e)*(1-e)*y0+2*(1-e)*e*cy+e*e*y1;
    var sc=1-.7*e;
    el.style.transform="translate("+(x-x0)+"px,"+(y-y0)+"px) scale("+sc+") rotate("+(e*340)+"deg)";
    if(k<1)requestAnimationFrame(step);else{el.remove();bump()}
  })(t0);
}

/* ---------- sheets ---------- */
function openSheet(html,tall){
  var sh=$("#sheet");sh.className="sheet"+(tall?" tall":"");sh.innerHTML=html;
  $("#scrim").classList.add("on");requestAnimationFrame(function(){sh.classList.add("on")});
  document.body.style.overflow="hidden";
}
function closeSheet(){
  $("#sheet").classList.remove("on");$("#scrim").classList.remove("on");
  document.body.style.overflow="";sheetOpen=null;
}
var optSel={};
function optSheet(id){
  var p=BY[id];sheetOpen={t:"opt",id:id};optSel={i:0,q:1};
  drawOpt();
}
function drawOpt(){
  var p=BY[sheetOpen.id],o=p.o[optSel.i];
  var html='<div class="sh-head"><h2>'+esc(p.n)+'</h2><button class="x" data-act="close" aria-label="Fechar">✕</button></div><div class="sh-body"><div class="hero-tile">'+pic(p)+'</div><div class="vol" style="color:var(--muted);font-size:13px;margin-bottom:10px">'+esc(p.v)+'</div>'+
   p.o.map(function(x,i){
     var per=x.s.indexOf("un")>-1&&parseInt(x.s)>1?'<small>'+brl(x.p/parseInt(x.s))+' por unidade</small>':'<small>'+esc(x.s)+'</small>';
     return '<button class="opt'+(i===optSel.i?' on':'')+'" data-oi="'+i+'"><span class="rd"></span><span class="t"><b>'+esc(x.n)+(x.s&&x.n!==x.s?' · '+esc(x.s):'')+'</b>'+per+'</span><span class="p">'+(x.o?'<span class="old" style="display:block;font-weight:500">'+brl(x.o)+'</span>':'')+brl(x.p)+'</span></button>';
   }).join("")+
   '<div class="qtyrow"><b>Quantidade</b><div class="step"><button data-act="qdec" aria-label="Menos">−</button><span>'+optSel.q+'</span><button data-act="qinc" aria-label="Mais">+</button></div></div></div>'+
   '<div class="sh-foot"><button class="btn" data-act="addopt"><span>Adicionar</span><span>'+brl(o.p*optSel.q)+'</span></button></div>';
  var sh=$("#sheet");
  if($("#sheet").classList.contains("on")){sh.innerHTML=html}else{openSheet(html)}
}
/* ---------- acompanhamento do pedido (ao vivo, pelo status que o painel grava) ---------- */
function STAGES(o){
  var ent=o.tipo==="Entrega";
  var a=[
   {t:"Pedido enviado",d:"A loja recebeu o seu pedido.",sc:1},
   {t:"Pedido aceito",d:"A loja confirmou e começou a separar.",sc:2},
   {t:"Separando e gelando",d:"Estamos separando as bebidas e gelando tudo.",sc:3}];
  if(ent){a.push({t:"Saiu para entrega",d:"O entregador está a caminho.",sc:4});a.push({t:"Entregue",d:"Bom proveito! Beba com moderação.",sc:5})}
  else a.push({t:"Pedido pronto",d:"Pode retirar no balcão. Beba com moderação.",sc:2});
  return a;
}
function stageOf(status,tipo){
  var last=(tipo==="Entrega"?5:4)-1;
  if(status==="Cancelado")return -1;
  if(status==="Finalizado")return last;
  if(status==="Saiu para Entrega")return 3;
  if(status==="Em Preparo")return 2;
  return 0;
}
function ordersHTML(){
  var o=S.order,h='<div class="pad"><div class="t-h"><h1>Pedidos</h1></div>';
  if(!o){h+='<div class="empty"><b>Nenhum pedido em andamento</b>Quando você fizer um pedido, o andamento aparece aqui, etapa por etapa.</div></div>';return h}
  var st=STAGES(o),ent=o.tipo==="Entrega",itens=o.items||[];
  var sum='<div class="ord-sum"><h3>Pedido #'+o.num+' · '+(ent?'Entrega':'Retirada na loja')+'</h3>'+itens.map(function(l){return '<div><span>'+l.qtd+'× '+esc(l.nome)+'</span><span>'+brl(l.qtd*l.preco)+'</span></div>'}).join("")+(ent?'<div><span>Entrega</span><span>'+(o.frete?brl(o.frete):'Grátis')+'</span></div>':'')+'<div class="t"><span>Total · '+esc(o.pag)+'</span><span>'+brl(o.total)+'</span></div></div>';
  if(o.stage<0){
    h+='<div class="cancel"><b>Pedido recusado</b><p>'+esc(o.motivo||"A loja não conseguiu atender este pedido.")+'</p><button class="btn" data-act="newo" style="margin-top:12px;justify-content:center">Fazer novo pedido</button></div>'+sum+'</div>';return h;
  }
  var cur=st[o.stage],fin=o.stage>=st.length-1;
  h+='<div class="t-card"><div class="scene" id="scene">'+scene(cur.sc)+'</div><div class="t-now">'+(fin?'<span style="width:22px;height:22px;border-radius:50%;background:var(--ok);color:#fff;display:grid;place-items:center;font-size:13px">✓</span>':'<i class="spin" style="color:var(--gold)"></i>')+'<div><b>'+esc(cur.t)+'</b><small>'+esc(cur.d)+'</small></div>'+(fin?'':'<div class="eta">Previsão<br><b>'+eta(o)+'</b></div>')+'</div><ul class="tl">'+
   st.map(function(s,i){
     var cls=i<o.stage?"done":i===o.stage?(fin?"done":"now"):"todo";
     var nd=cls==="done"?'<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg>':cls==="now"?'<i class="spin"></i>':'';
     var tm=o.times[i]?new Date(o.times[i]).toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"}):"";
     return '<li class="'+cls+'"><span class="nd">'+nd+'</span><div><b>'+esc(s.t)+'</b><small>'+esc(s.d)+'</small></div><span class="tm">'+tm+'</span></li>';
   }).join("")+'</ul></div>';
  if(o.pag==="PIX"&&CFG.chavePix&&!fin)h+='<div class="pix-card"><b>Pagamento por Pix</b><div class="chave">'+esc(CFG.chavePix)+'</div><button class="btn ghost" data-act="copy" style="margin-top:8px">Copiar chave</button></div>';
  h+='<a class="btn wa" href="'+esc(waLink(o))+'" target="_blank" rel="noopener" style="margin-top:12px;justify-content:center;text-decoration:none">Falar com a loja no WhatsApp</a>';
  h+=sum+(fin?'<button class="btn" data-act="newo" style="margin-top:14px;justify-content:center;width:100%">Fazer novo pedido</button>':'')+'</div>';
  return h;
}
function waLink(o){
  var n=String(CFG.whatsapp||WHATSAPP_LOJA_PADRAO||"").replace(/\D/g,"");if(n&&n.length<=11)n="55"+n;
  var t="Olá! Fiz o pedido #"+o.num+" ("+o.tipo+"). Total "+brl(o.total)+" · "+o.pag+".";
  return "https://wa.me/"+n+"?text="+encodeURIComponent(t);
}
var orderUnsub=null;
function watchOrder(id){
  if(orderUnsub)orderUnsub();
  orderUnsub=onSnapshot(doc(db,COL_PEDIDOS,id),function(s){
    if(!s.exists()){S.order=null;try{localStorage.removeItem("dd_pedido")}catch(e){}render();return}
    var d=s.data(),prev=S.order,st=stageOf(d.status,d.tipoEntrega);
    var o={id:id,num:d.numeroPedido,tipo:d.tipoEntrega,items:d.itens||[],total:d.total||0,frete:d.taxaEntrega||0,pag:d.pagamento||"",stage:st,motivo:d.motivoCancelamento||"",
      t0:d.criadoEm&&d.criadoEm.toMillis?d.criadoEm.toMillis():Date.now(),times:prev&&prev.id===id?prev.times:{}};
    if(!o.times[0])o.times[0]=o.t0;
    if(st>0&&!o.times[st]){o.times[st]=Date.now();if(st>=2&&!o.times[1])o.times[1]=o.times[st]}
    S.order=o;
    if(prev&&prev.id===id&&prev.stage!==st){
      if(st<0)toast("Seu pedido foi recusado.");else toast(STAGES(o)[st].t);
      if(navigator.vibrate)try{navigator.vibrate(120)}catch(e){}
    }
    if(!sheetOpen&&!(document.activeElement&&/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)))render();
  },function(){});
}

/* ---------- render ---------- */
function render(){
  var v=$("#view"),sy=window.scrollY;
  if(S.tab==="home")v.innerHTML=homeHTML();
  else if(S.tab==="search"){v.innerHTML=searchHTML();results()}
  else v.innerHTML=ordersHTML();
  $$(".tab").forEach(function(t){t.classList.toggle("on",t.dataset.tab===S.tab)});
  $("#tbdot").hidden=!(S.order&&S.order.stage>=0&&S.order.stage<STAGES(S.order).length-1);
  renderBar();window.scrollTo(0,sy);
}
function renderBar(){
  var b=$("#cartbar"),n=count();
  if(!n){b.hidden=true;return}
  b.hidden=false;
  var falta=minimo()-sub();
  b.innerHTML='<span class="ic"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 8h14l-1.2 11a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg><span class="n">'+n+'</span></span><span class="lbl">Ver sacola<small>'+(falta>0?'Faltam '+brl(falta)+' para o mínimo da entrega':'Toque para finalizar')+'</small></span><span class="tot">'+brl(sub())+'</span>';
}
function bump(){var b=$("#cartbar");b.classList.remove("bump");void b.offsetWidth;b.classList.add("bump")}
function toast(t){var el=$("#toast");el.textContent=t;el.classList.add("on");clearTimeout(toast.t);toast.t=setTimeout(function(){el.classList.remove("on")},2400)}

/* ---------- copão (monta pelas regras do produto: faixas, bebidas, gelos, energéticos) ---------- */
function copaoSheet(id){sheetOpen={t:"copao",id:id};optSel={faixa:0,bebida:0,gelo:-1,geloTxt:"",energ:0};drawCopao()}
function semEn(b){return /\(sem energ[ée]tico\)/i.test(b||"")}
function limpa(b){return String(b).replace(/\s*\(sem energ[ée]tico\)/i,"")}
function copaoTotal(p){var c=p.copao,f=c.faixas[optSel.faixa];return f.preco+(semEn(f.bebidas[optSel.bebida])?0:(c.en[optSel.energ]||c.en[0]).extra)}
function drawCopao(){
  var p=BY[sheetOpen.id],c=p.copao,f=c.faixas[optSel.faixa],se=semEn(f.bebidas[optSel.bebida]);
  var op=function(g,i,t,pr,on){return '<button class="opt'+(on?' on':'')+'" data-cg="'+g+'" data-ci="'+i+'"><span class="rd"></span><span class="t"><b>'+esc(t)+'</b></span><span class="p">'+pr+'</span></button>'};
  var html='<div class="sh-head"><h2>'+esc(p.n)+'</h2><button class="x" data-act="close" aria-label="Fechar">✕</button></div><div class="sh-body"><div class="hero-tile">'+(p.img?'<img src="'+esc(p.img)+'" alt="" style="height:100%;width:100%;object-fit:cover;border-radius:18px">':art("copao"))+'</div>'+
   '<div class="grp-h"><b>Qual copão?</b><span class="req">Obrigatório</span></div>'+c.faixas.map(function(x,i){return op("faixa",i,brl(x.preco),x.bebidas.length+(x.bebidas.length===1?" opção":" opções"),optSel.faixa===i)}).join("")+
   '<div class="grp-h"><b>Qual bebida?</b><span class="req">Obrigatório</span></div>'+f.bebidas.map(function(b,i){return op("bebida",i,limpa(b),"",optSel.bebida===i)}).join("")+
   '<div class="grp-h"><b>Qual gelo?</b>'+(c.gelos.length?'<span class="req">Obrigatório</span>':'<small>Opcional</small>')+'</div>'+
   (c.gelos.length?c.gelos.map(function(g,i){return op("gelo",i,g,"",optSel.gelo===i)}).join(""):'<label class="fld" style="margin-top:0"><span>Escreva o sabor</span><input id="copao-gelo" maxlength="40" value="'+esc(optSel.geloTxt)+'"></label>')+
   (se?'':'<div class="grp-h"><b>Energético</b><small>Escolha 1</small></div>'+c.en.map(function(e,i){return op("energ",i,e.nome,e.extra?'+ '+brl(e.extra):'Grátis',optSel.energ===i)}).join(""))+
   '<div class="msg err" id="copao-err"></div></div><div class="sh-foot"><button class="btn" data-act="addcopao"><span>Adicionar</span><span>'+brl(copaoTotal(p))+'</span></button></div>';
  var sh=$("#sheet");
  if(sh.classList.contains("on")){var st=$(".sh-body",sh).scrollTop;sh.innerHTML=html;$(".sh-body",sh).scrollTop=st}else openSheet(html);
}

/* ---------- sacola e finalização ---------- */
var step="cart";
function cartSheet(s){step=s||"cart";sheetOpen={t:"cart",tall:true};drawCart()}
function readForm(){
  var g=function(i){var e=$(i);return e?e.value:null},f=S.form;
  ["rua","bairro","compl","nome","tel","troco","obs"].forEach(function(k){var v=g("#f-"+k);if(v!==null)f[k]=v});
  var m=$("#f-maior");if(m)f.maior=m.checked;
}
function drawCart(){
  var ls=lines(),f=S.form,html,s=sub();
  if(!ls.length&&step==="cart"){
    html='<div class="sh-head"><h2>Sua sacola</h2><button class="x" data-act="close" aria-label="Fechar">✕</button></div><div class="sh-body"><div class="empty"><b>Sacola vazia</b>Adicione bebidas e elas aparecem aqui.</div></div>';
  }else if(step==="cart"){
    var sug=P.filter(function(p){return p.disp&&!p.copao&&p.o.length===1&&/gelo|carv|copo|energ|red bull|monster/i.test(p.n)&&!ls.some(function(l){return l.id===p.id})}).slice(0,4);
    var falta=minimo()-s;
    html='<div class="sh-head"><h2>Sua sacola</h2><button class="x" data-act="close" aria-label="Fechar">✕</button></div><div class="sh-body">'+
     ls.map(function(l){var p=BY[l.id];return '<div class="crow" data-key="'+esc(l.key)+'"><span class="tile">'+(p?pic(p):'')+'</span><div class="info"><b>'+esc(l.name)+'</b><small>'+esc(l.sub)+'</small><div class="price">'+brl(l.price*l.qty)+'</div></div><div class="step"><button data-act="cdec" aria-label="Tirar um">−</button><span>'+l.qty+'</span><button data-act="cinc" aria-label="Adicionar mais um">+</button></div></div>'}).join("")+
     (minimo()?'<div class="ship"><p>'+(falta>0?'Faltam <b style="color:var(--gold-text)">'+brl(falta)+'</b> para o pedido mínimo de entrega ('+brl(minimo())+')':'Pedido mínimo da entrega atingido.')+'</p><div class="bar"><i style="width:'+Math.min(100,s/minimo()*100)+'%"></i></div></div>':'')+
     (sug.length?'<div class="sec-h" style="margin:16px 0 8px"><h2 style="font-size:17px">Leve mais</h2></div><div class="more">'+sug.map(function(p){return '<div class="mini" data-id="'+p.id+'"><span class="tile">'+pic(p)+'</span><b>'+esc(p.n)+'</b><span class="price">'+brl(p.o[0].p)+'</span><button class="addmini" data-act="addmore">Adicionar</button></div>'}).join("")+'</div>':'')+
     '<div class="sum"><div class="t"><span>Subtotal</span><span>'+brl(s)+'</span></div></div></div>'+
     '<div class="sh-foot"><button class="btn" data-act="tocheck"><span>Continuar</span><span>'+brl(s)+'</span></button></div>';
  }else{
    var ent=f.tipo==="Entrega",km=kmCli(),fr=freight(),tot=total();
    html='<div class="sh-head"><button class="x" data-act="toback" aria-label="Voltar">‹</button><h2>Finalizar pedido</h2><button class="x" data-act="close" aria-label="Fechar">✕</button></div><div class="sh-body">'+
     '<div class="seg"><button data-tipo="Entrega" class="'+(ent?'on':'')+'">Entrega</button><button data-tipo="Retirada" class="'+(!ent?'on':'')+'">Retirar na loja</button></div>'+
     (ent?'<button class="chip" style="margin-top:12px" data-act="geo">'+(S.loc?'Localização enviada ✓ (tocar para atualizar)':'Enviar minha localização')+'</button><div class="msg '+(foraArea()?'err':'ok')+'" id="geomsg">'+(S.geoMsg||(km!=null?'Distância: '+km.toFixed(1).replace(".",",")+' km · taxa '+brl(fr):'A localização calcula a taxa e leva o entregador até você.'))+'</div>'+
       '<label class="fld"><span>Rua e número</span><input id="f-rua" value="'+esc(f.rua)+'" autocomplete="street-address"></label><label class="fld"><span>Bairro</span><input id="f-bairro" value="'+esc(f.bairro)+'"></label><label class="fld"><span>Complemento (opcional)</span><input id="f-compl" value="'+esc(f.compl)+'"></label>':'<p class="msg" style="margin-top:12px">Retire no balcão da loja. Você acompanha o pedido por aqui.</p>')+
     '<label class="fld"><span>Seu nome</span><input id="f-nome" value="'+esc(f.nome)+'" autocomplete="name"></label><label class="fld"><span>Telefone com DDD</span><input id="f-tel" value="'+esc(f.tel)+'" inputmode="tel" autocomplete="tel"></label>'+
     '<div class="grp-h"><b>Pagamento</b></div>'+PAG[f.tipo].map(function(x){return '<button class="opt'+(f.pag===x[0]?' on':'')+'" data-pag="'+esc(x[0])+'"><span class="rd"></span><span class="t"><b>'+x[1]+'</b></span></button>'}).join("")+
     (f.pag==="Dinheiro"?'<label class="fld"><span>Troco para quanto?</span><input id="f-troco" value="'+esc(f.troco)+'" inputmode="decimal" placeholder="Ex.: 100"></label>':'')+
     (f.pag==="PIX"?'<div class="msg">A chave Pix aparece na tela do pedido, depois de enviar.</div>':'')+
     '<label class="fld"><span>Observações (opcional)</span><input id="f-obs" value="'+esc(f.obs)+'"></label>'+
     '<label class="chk"><input type="checkbox" id="f-maior"'+(f.maior?' checked':'')+'><span>Declaro ter 18 anos ou mais e apresentar documento na entrega.</span></label><div class="msg err" id="errmsg"></div>'+
     '<div class="sum"><div><span>Produtos</span><span>'+brl(s)+'</span></div>'+(ent?'<div><span>Entrega</span><span>'+(km==null?'informe a localização':(fr?brl(fr):'Grátis'))+'</span></div>':'')+'<div class="t"><span>Total</span><span>'+brl(tot)+'</span></div></div></div>'+
     '<div class="sh-foot"><button class="btn" data-act="place"'+(aberta()?'':' disabled')+'><span>'+(aberta()?'Enviar pedido':'Loja fechada')+'</span><span>'+brl(tot)+'</span></button></div>';
  }
  var sh=$("#sheet");
  if(sh.classList.contains("on")){var bd=$(".sh-body",sh),st=bd?bd.scrollTop:0;sh.innerHTML=html;var nb=$(".sh-body",sh);if(nb)nb.scrollTop=st}else openSheet(html,true);
}
function proximoNumero(){
  var ref=doc(db,"config","loja");
  return runTransaction(db,function(tx){return tx.get(ref).then(function(snap){
    var usados=(snap.exists()&&snap.data().numerosUsados)||[],n;
    do{n=Math.floor(Math.random()*900)+100}while(usados.indexOf(n)>-1);
    tx.set(ref,{numerosUsados:usados.slice(-199).concat([n])},{merge:true});return n;
  })});
}
function setErr(t){var e=$("#errmsg");if(e)e.textContent=t}
function place(){
  readForm();var f=S.form,ent=f.tipo==="Entrega",err="";
  if(!aberta())err="A loja está fechada no momento.";
  else if(f.nome.trim().length<2)err="Informe o seu nome.";
  else if(f.tel.replace(/\D/g,"").length<10)err="Informe o telefone com DDD.";
  else if(ent&&!S.loc)err="Toque em “Enviar minha localização” para calcular a entrega.";
  else if(ent&&foraArea())err="A distribuidora não está atuando com entrega para a sua região.";
  else if(ent&&minimo()>sub())err="Pedido mínimo para entrega: "+brl(minimo())+". Faltam "+brl(minimo()-sub())+".";
  else if(ent&&f.rua.trim().length<3)err="Informe a rua e o número.";
  else if(!f.maior)err="Confirme que você tem 18 anos ou mais.";
  if(err)return setErr(err);
  var btn=$('[data-act="place"]');btn.disabled=true;btn.firstElementChild.textContent="Enviando...";
  var km=kmCli(),taxa=freight();
  var pedido={cliente:f.nome.trim(),telefone:f.tel.trim(),tipoEntrega:f.tipo,
    endereco:ent?[f.rua,f.bairro,f.compl].map(function(x){return x.trim()}).filter(Boolean).join(", "):"Retirada no balcão",
    localizacao:ent?S.loc:null,distanciaKm:km,taxaEntrega:taxa,pagamento:f.pag,troco:f.pag==="Dinheiro"?f.troco.trim():"",observacoes:f.obs.trim(),
    itens:lines().map(function(l){return{produtoId:l.id,nome:l.name+(l.sub?" ("+l.sub+")":""),preco:l.price,qtd:l.qty}}),
    total:total(),status:"Pendente",criadoEm:serverTimestamp()};
  proximoNumero().then(function(n){pedido.numeroPedido=n;return addDoc(collection(db,COL_PEDIDOS),pedido)}).then(function(ref){
    try{localStorage.setItem("dd_pedido",JSON.stringify({id:ref.id,ts:Date.now()}))}catch(e){}
    S.cart={};S.loc=null;S.geoMsg="";S.form.obs="";S.form.troco="";S.form.maior=false;
    closeSheet();S.tab="orders";window.scrollTo(0,0);watchOrder(ref.id);render();
    toast("Pedido #"+pedido.numeroPedido+" enviado!");
  }).catch(function(e){console.error("Erro ao salvar pedido:",e);btn.disabled=false;btn.firstElementChild.textContent="Enviar pedido";setErr("Não foi possível enviar o pedido. Tente novamente.")});
}
function geo(){
  var m=$("#geomsg");
  if(!navigator.geolocation){if(m){m.textContent="Este aparelho não permite localização.";m.className="msg err"}return}
  if(m){m.textContent="Buscando a sua localização...";m.className="msg"}
  navigator.geolocation.getCurrentPosition(function(p){
    S.loc={lat:p.coords.latitude,lng:p.coords.longitude};S.geoMsg="";readForm();drawCart();
  },function(){S.geoMsg="Não foi possível obter a localização. Libere o acesso no navegador e tente de novo.";readForm();drawCart();var g=$("#geomsg");if(g)g.className="msg err"},{enableHighAccuracy:true,timeout:15000});
}

/* ---------- eventos ---------- */
function addProd(id,btn){
  var p=BY[id];if(!p||!p.disp)return;
  if(p.copao){copaoSheet(id);return}
  if(p.o.length>1){sheetOpen={t:"opt",id:id};optSel={i:0,q:1};drawOpt();return}
  var o=p.o[0];
  addLine({key:lineKey(id,0),id:id,name:p.n,sub:p.v,price:o.p},1);
  var src=btn.closest(".row,.fcard,.mini");
  rerenderRow(id);fly(src&&src.querySelector(".tile"));
}
function rerenderRow(id){
  $$('.row[data-id="'+id+'"]').forEach(function(r){var tmp=document.createElement("div");tmp.innerHTML=rowHTML(BY[id]);r.replaceWith(tmp.firstChild)});
  renderBar();
}
document.addEventListener("click",function(e){
  var t=e.target;
  var tab=t.closest("[data-tab]");
  if(tab&&tab.dataset.tab){S.tab=tab.dataset.tab;window.scrollTo(0,0);render();return}
  var cat=t.closest("[data-cat]");
  if(cat){var el=$("#cat-"+cat.dataset.cat);if(el)el.scrollIntoView({behavior:"smooth",block:"start"});return}
  var qchip=t.closest("[data-q]");
  if(qchip){S.q=qchip.dataset.q;var i=$("#q");if(i)i.value=S.q;results();return}
  var oi=t.closest("[data-oi]");
  if(oi){optSel.i=+oi.dataset.oi;drawOpt();return}
  var cg=t.closest("[data-cg]");
  if(cg){var g=cg.dataset.cg,ci=+cg.dataset.ci;
    if(g==="faixa"){optSel.faixa=ci;optSel.bebida=0}else optSel[g]=ci;
    if(g==="bebida"||g==="faixa")optSel.energ=0;drawCopao();return}
  var tp=t.closest("[data-tipo]");
  if(tp){readForm();S.form.tipo=tp.dataset.tipo;if(!PAG[S.form.tipo].some(function(x){return x[0]===S.form.pag}))S.form.pag="PIX";drawCart();return}
  var pg=t.closest("[data-pag]");
  if(pg){readForm();S.form.pag=pg.dataset.pag;drawCart();return}
  var a=t.closest("[data-act]");if(!a)return;
  var act=a.dataset.act,row=a.closest("[data-id]"),id=(row&&row.dataset.id)||a.dataset.id;
  switch(act){
    case"add":addProd(id,a);break;
    case"addmore":{var p=BY[id],o=p.o[0];addLine({key:lineKey(id,0),id:id,name:p.n,sub:p.v,price:o.p},1);drawCart();renderBar();bump();break}
    case"inc":{var p2=BY[a.closest(".step").dataset.prod];addLine({key:lineKey(p2.id,0),id:p2.id,name:p2.n,sub:p2.v,price:p2.o[0].p},1);rerenderRow(p2.id);bump();break}
    case"dec":{var q=a.closest(".step").dataset.prod;addLine({key:lineKey(q,0),id:q,name:BY[q].n,sub:"",price:0},-1);rerenderRow(q);break}
    case"copao":if(BY[id]&&BY[id].disp)copaoSheet(id);break;
    case"close":closeSheet();break;
    case"qinc":optSel.q++;drawOpt();break;
    case"qdec":optSel.q=Math.max(1,optSel.q-1);drawOpt();break;
    case"addopt":{var pr=BY[sheetOpen.id],op=pr.o[optSel.i],qq=optSel.q;
      addLine({key:lineKey(pr.id,optSel.i),id:pr.id,name:pr.n,sub:(pr.v?pr.v+" · ":"")+op.n,price:op.p},qq);
      closeSheetThenFly($(".hero-tile"),pr.id);break}
    case"addcopao":{
      var pc=BY[sheetOpen.id],c=pc.copao,fx=c.faixas[optSel.faixa],be=fx.bebidas[optSel.bebida],se=semEn(be),ge;
      if(c.gelos.length){if(optSel.gelo<0){$("#copao-err").textContent="Escolha o gelo.";break}ge=c.gelos[optSel.gelo]}
      else{var gi=$("#copao-gelo");ge=gi?gi.value.trim():"";optSel.geloTxt=ge}
      var en=se?null:c.en[optSel.energ];
      var sb=[ge?"Gelo: "+ge:"",en&&en.nome!=="Da casa"?"Energético: "+en.nome:(se?"":"Energético da casa")].filter(Boolean).join(" · ");
      addLine({key:lineKey(pc.id,0,[optSel.faixa,optSel.bebida,ge,optSel.energ].join("-")),id:pc.id,name:pc.n+" "+brl(fx.preco)+": "+limpa(be),sub:sb,price:copaoTotal(pc)},1);
      closeSheetThenFly($(".hero-tile"),null);break}
    case"cinc":{var k=a.closest("[data-key]").dataset.key;S.cart[k].qty++;drawCart();renderBar();break}
    case"cdec":{var k2=a.closest("[data-key]").dataset.key;S.cart[k2].qty--;if(S.cart[k2].qty<=0)delete S.cart[k2];if(!count())step="cart";drawCart();renderBar();break}
    case"tocheck":step="check";drawCart();break;
    case"toback":readForm();step="cart";drawCart();break;
    case"geo":readForm();geo();break;
    case"place":place();break;
    case"copy":{var t2=CFG.chavePix||"";try{navigator.clipboard.writeText(t2).then(function(){toast("Chave Pix copiada")},function(){toast("Copie a chave manualmente")})}catch(e){toast("Copie a chave manualmente")}break}
    case"newo":S.order=null;try{localStorage.removeItem("dd_pedido")}catch(e){}if(orderUnsub){orderUnsub();orderUnsub=null}S.tab="home";render();break;
  }
});
$("#cartbar").addEventListener("click",function(){cartSheet("cart")});
$("#scrim").addEventListener("click",closeSheet);
document.addEventListener("keydown",function(e){if(e.key==="Escape"&&sheetOpen)closeSheet()});
document.addEventListener("input",function(e){if(e.target.id==="q"){S.q=e.target.value;results()}});
window.addEventListener("scroll",function(){
  if(S.tab!=="home")return;
  var cl=catList();if(!cl.length)return;var cur=cl[0].id;
  cl.forEach(function(c){var el=$("#cat-"+c.id);if(el&&el.getBoundingClientRect().top<90)cur=c.id});
  $$(".cats .chip").forEach(function(ch){var on=ch.dataset.cat===cur;if(on&&!ch.classList.contains("on")){var box=$("#cats");if(box)box.scrollTo({left:ch.offsetLeft-16,behavior:"smooth"})}ch.classList.toggle("on",on)});
},{passive:true});

/* maioridade */
var gate=$("#gate"),ok=false;
try{ok=sessionStorage.getItem("dd18")==="1"}catch(e){}
gate.hidden=ok;
$("#gate-yes").addEventListener("click",function(){try{sessionStorage.setItem("dd18","1")}catch(e){}gate.hidden=true});
$("#gate-no").addEventListener("click",function(){$("#gate-msg").hidden=false});

/* ---------- Firebase ao vivo ---------- */
function refresh(){
  if(sheetOpen)return renderBar();
  var ae=document.activeElement;if(ae&&/INPUT|SELECT|TEXTAREA/.test(ae.tagName))return;
  render();
}
var fail=function(e){console.error(e);loadErr=true;refresh()};
onSnapshot(query(collection(db,COL_CATEGORIAS),orderBy("ordem")),function(s){CATS=s.docs.map(function(d){return{id:d.id,n:d.data().nome||"Categoria",s:""}});ready.cat=true;refresh()},fail);
onSnapshot(collection(db,COL_PRODUTOS),function(s){P=s.docs.map(function(d){return normProd(d.id,d.data())}).sort(function(a,b){return a.ord-b.ord});BY={};P.forEach(function(p){BY[p.id]=p});ready.prod=true;refresh()},fail);
onSnapshot(doc(db,"config","loja"),function(s){CFG=s.exists()?s.data():{};ready.cfg=true;refresh()},fail);
try{var sv=JSON.parse(localStorage.getItem("dd_pedido")||"null");if(sv&&sv.id&&Date.now()-sv.ts<24*3600e3)watchOrder(sv.id)}catch(e){}
render();

function closeSheetThenFly(srcEl,id){
  var svg=srcEl&&srcEl.querySelector("svg,img");
  var rect=svg?svg.getBoundingClientRect():null,html=svg?svg.outerHTML:null;
  closeSheet();render();
  setTimeout(function(){
    renderBar();
    var tgt=$("#cartbar .ic");
    if(!rect||!tgt||matchMedia("(prefers-reduced-motion: reduce)").matches){bump();toast("Adicionado à sacola");return}
    var tmp=document.createElement("div");tmp.innerHTML=html;
    var fakeSrc={querySelector:function(){return{getBoundingClientRect:function(){return rect},outerHTML:html}}};
    fly(fakeSrc);toast("Adicionado à sacola");
  },120);
}

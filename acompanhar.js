// Botão "Meu pedido": o cliente acompanha o andamento em tempo real.
// Some 2 h depois do pedido, ou 30 min depois de finalizado (o que vier primeiro).
import { db, COL_PEDIDOS } from "./firebase-config.js";
import { doc, onSnapshot } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const CHAVE = "diskdourado_pedido";
const DUAS_HORAS = 2 * 60 * 60 * 1000;
const TRINTA_MIN = 30 * 60 * 1000;

let pedido = null; // { id, numero, tipo, criado, status, finalizado }
let parar = null;

const botao = document.getElementById("acompanhar-botao");
const painel = document.getElementById("acompanhar-painel");

function guardar(){
  try{ pedido ? localStorage.setItem(CHAVE, JSON.stringify(pedido)) : localStorage.removeItem(CHAVE); }
  catch(e){ /* sem armazenamento: o acompanhamento vale só enquanto a página estiver aberta */ }
}
const venceu = () => Date.now() >= Math.min(pedido.criado + DUAS_HORAS, pedido.finalizado ? pedido.finalizado + TRINTA_MIN : Infinity);

function encerrar(){
  parar?.();
  parar = pedido = null;
  guardar();
  botao.hidden = painel.hidden = true;
}

function desenhar(){
  if (!pedido) return;
  if (venceu()) return encerrar();
  const entrega = pedido.tipo === "Entrega";
  const passos = entrega
    ? [["Pendente","A loja recebeu"], ["Em Preparo","A loja está preparando"], ["Saiu para Entrega","Saiu para entrega"], ["Finalizado","Entregue"]]
    : [["Pendente","A loja recebeu"], ["Em Preparo","A loja está preparando"], ["Finalizado","Retirado"]];
  const atual = Math.max(0, passos.findIndex(([s]) => s === pedido.status));
  const cancelado = pedido.status === "Cancelado";

  botao.hidden = false;
  botao.textContent = `${cancelado ? "❌" : pedido.status === "Finalizado" ? "✅" : entrega && atual === 2 ? "🛵" : "🧾"} Pedido #${pedido.numero}`;
  painel.innerHTML = `<strong>Pedido #${Number(pedido.numero)}</strong>` + (cancelado
    ? `<p>Este pedido foi cancelado. Fale com a loja.</p>`
    : `<ol>${passos.map(([, texto], i) => `<li class="${i <= atual ? "feito" : ""} ${i === atual ? "atual" : ""}">${texto}</li>`).join("")}</ol>`);
}

function escutar(){
  parar?.();
  parar = onSnapshot(doc(db, COL_PEDIDOS, pedido.id), (snap) => {
    if (!pedido) return;
    if (!snap.exists()) return encerrar();
    const d = snap.data();
    pedido.status = d.entregueEm ? "Finalizado" : d.status;
    if (pedido.status === "Finalizado" || pedido.status === "Cancelado"){
      pedido.finalizado = Date.parse(d.entregueEm || d.finalizadoEm) || pedido.finalizado || Date.now();
    } else delete pedido.finalizado;
    guardar();
    desenhar();
  }, (err) => console.error("Erro ao acompanhar o pedido:", err));
}

export function acompanharPedido(id, numero, tipo){
  pedido = { id, numero, tipo, criado: Date.now(), status: "Pendente" };
  guardar();
  painel.hidden = true;
  desenhar();
  escutar();
}

botao.addEventListener("click", () => painel.hidden = !painel.hidden);
setInterval(desenhar, 30000);
document.addEventListener("visibilitychange", desenhar);

try{ pedido = JSON.parse(localStorage.getItem(CHAVE)); } catch(e){ pedido = null; }
if (pedido){
  if (venceu()) encerrar();
  else { desenhar(); escutar(); }
}

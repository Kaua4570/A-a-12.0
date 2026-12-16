// ============================================================
// CONFIGURAÇÃO — DISK DOURADO
// ============================================================
// Este arquivo é importado por app.js e admin.js.
//
// PASSO A PASSO PARA CONFIGURAR (leia o README.md para mais detalhes):
// 1. Crie um projeto gratuito em https://console.firebase.google.com
// 2. No projeto, ative:
//      - Firestore Database (modo produção)
// 3. Vá em "Configurações do projeto" > "Geral" > "Seus apps" > ícone Web (</>)
// 4. Copie o objeto "firebaseConfig" gerado e cole no lugar do objeto abaixo.
// 5. Troque o número de WhatsApp e a senha do admin.
//
// ⚠️ Este projeto NÃO usa Firebase Storage — roda 100% no plano gratuito
// (Spark), que não tem cobrança por armazenamento de arquivo. As fotos dos
// produtos são salvas como texto Base64 (comprimido) direto nos documentos
// do Firestore, no campo "imagemUrl".
// ============================================================

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// 🔑 Configuração do SEU projeto Firebase (cardapio-digital-cafbe)
const firebaseConfig = {
  apiKey: "AIzaSyDhHSNJXAGOkFMZBkCImSGh7KpiDwtc3Z0",
  authDomain: "cardapio-digital-cafbe.firebaseapp.com",
  projectId: "cardapio-digital-cafbe",
  storageBucket: "cardapio-digital-cafbe.firebasestorage.app",
  messagingSenderId: "547002618865",
  appId: "1:547002618865:web:af7fed29ccc81ead782a50"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);

// 📱 Número de WhatsApp da loja, formato internacional só com números
// (55 + DDD + número). Ex: (11) 99999-9999 => "5511999999999"
export const WHATSAPP_LOJA_PADRAO = "5562998520150"; // número encontrado no seu backup — troque se necessário

// 🔐 Senha de acesso ao painel do dono.
// Atenção: isso é uma trava simples de acesso, NÃO é segurança real.
// Qualquer pessoa que veja o código-fonte pode ler essa senha.
// Para proteção de verdade, configure Firebase Authentication + regras
// do Firestore (explicado no README.md).
export const ADMIN_SENHA = "diskdourado2026"; // <-- TROQUE AQUI

// Nomes das coleções no Firestore (não precisa mexer)
export const COL_PRODUTOS = "produtos";
export const COL_CATEGORIAS = "categorias";
export const COL_PEDIDOS = "pedidos";
export const DOC_CONFIG_LOJA = "config/loja";

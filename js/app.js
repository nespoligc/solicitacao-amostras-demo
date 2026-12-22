import { estadoInicial } from "./dados.js";
import * as regras from "./regras.js";
import { telaEntrada, telaInterna, listaItens, linhasEstoque, resumo } from "./telas.js";

const app = document.getElementById("app");
const aviso = document.getElementById("aviso");
const uiInicial = () => ({
  tela: "entrada", perfil: "tecnico", aba: "novo", tecnico: 0, tecnicoHistorico: 0,
  tipo: "Todos", busca: "", filtro: "aguardando", motivo: 0, carrinho: {},
});

let estado = estadoInicial();
let ui = uiInicial();
let relogioAviso;

function desenhar() {
  app.innerHTML = ui.tela === "entrada" ? telaEntrada() : telaInterna(estado, ui);
}

function avisar(texto) {
  aviso.textContent = texto;
  aviso.classList.add("visivel");
  clearTimeout(relogioAviso);
  relogioAviso = setTimeout(() => aviso.classList.remove("visivel"), 5000);
}

function irPara(mudancas) {
  ui = { ...ui, tela: "interna", tipo: "Todos", busca: "", ...mudancas };
  desenhar();
  scrollTo(0, 0);
}

function mudarCarrinho(item, diferenca) {
  const quantidade = Math.min(20, Math.max(0, (ui.carrinho[item] ?? 0) + diferenca));
  const { [item]: _, ...outros } = ui.carrinho;
  ui.carrinho = quantidade ? { ...outros, [item]: quantidade } : outros;
  atualizarLista();
  document.getElementById("resumo").innerHTML = resumo(estado, ui);
}

/** Redesenha só a lista, para a busca não perder o foco. */
function atualizarLista() {
  const conteudo = ui.aba === "estoque" ? linhasEstoque : listaItens;
  document.getElementById("lista").innerHTML = conteudo(estado, ui);
}

const ACOES = {
  entrar: () => irPara({ perfil: "tecnico", aba: "novo", tecnico: Number(document.getElementById("tecnico").value) }),
  sair: () => { ui = uiInicial(); desenhar(); },
  recomecar: () => { estado = estadoInicial(); ui = uiInicial(); desenhar(); avisar("Tudo voltou ao começo."); },
  aba: ({ valor }) => irPara({ aba: valor }),
  perfil: ({ valor }) => irPara({
    perfil: valor,
    aba: valor === "tecnico" ? "meus" : "solicitacoes",
    filtro: valor === "equipe" ? "andamento" : "aguardando",
  }),
  filtro: ({ valor }) => { ui.filtro = valor; desenhar(); },
  tecnicoHistorico: ({ valor }) => { ui.tecnicoHistorico = Number(valor); desenhar(); },
  tipo: ({ valor }) => { ui.tipo = valor; ui.busca = ""; desenhar(); },
  mais: ({ valor }) => mudarCarrinho(valor, 1),
  menos: ({ valor }) => mudarCarrinho(valor, -1),

  enviarPedido() {
    const id = estado.proximoId;
    estado = regras.criarPedido(estado, {
      tecnico: ui.tecnico,
      motivo: document.getElementById("motivo").selectedOptions[0].text,
      itens: Object.entries(ui.carrinho).map(([item, quantidade]) => ({ item: Number(item), quantidade })),
    });
    irPara({ aba: "meus", carrinho: {}, motivo: 0 });
    avisar(`Pedido ${id} enviado. Troque para Diretoria, no topo, e aprove.`);
  },
  aprovar({ id }) {
    estado = regras.aprovar(estado, id);
    const falta = regras.aguardaFabrica(estado.pedidos.find((p) => p.id === id));
    desenhar();
    avisar(falta
      ? `Pedido ${id} aprovado. O que falta vem da fábrica. Troque para Equipe para continuar.`
      : `Pedido ${id} aprovado e reservado. Troque para Equipe para enviar.`);
  },
  recusar({ id }) {
    estado = regras.recusar(estado, id);
    desenhar();
    avisar(`Pedido ${id} recusado. O estoque não mudou.`);
  },
  receber({ id, valor }) {
    const item = Number(valor);
    const antes = estado.itens[item].estoque;
    estado = regras.receberDaFabrica(estado, id, item);
    desenhar();
    avisar(`Entraram ${estado.itens[item].estoque - antes} unidades. O pedido ${id} foi reservado e sobraram ${regras.livres(estado, item)} livres.`);
  },
  separar({ id }) {
    estado = regras.separar(estado, id);
    desenhar();
    avisar(`Pedido ${id} separado.`);
  },
  enviar({ id }) {
    estado = regras.enviar(estado, id);
    desenhar();
    avisar(`Pedido ${id} enviado. A baixa já aparece no Estoque da Sala.`);
  },
};

document.addEventListener("click", (evento) => {
  const botao = evento.target.closest("[data-acao]");
  if (!botao) return;
  const { acao, valor, id } = botao.dataset;
  ACOES[acao]({ valor, id: Number(id) });
  // O redesenho troca os botões; devolve o foco para quem usa teclado.
  if (!botao.isConnected) {
    const seletor = `[data-acao="${acao}"]` + (valor ? `[data-valor="${valor}"]` : "") + (id ? `[data-id="${id}"]` : "");
    document.querySelector(seletor)?.focus({ preventScroll: true });
  }
});

document.addEventListener("input", (evento) => {
  if (evento.target.id === "busca") {
    ui.busca = evento.target.value;
    atualizarLista();
  }
  if (evento.target.id === "motivo") ui.motivo = evento.target.selectedIndex;
});

document.addEventListener("submit", (evento) => {
  evento.preventDefault();
  const dados = new FormData(evento.target);
  const item = Number(dados.get("item"));
  const quantidade = Number(dados.get("quantidade"));
  estado = regras.registrarEntrada(estado, { item, quantidade, origem: dados.get("origem") });
  desenhar();
  avisar(`Entraram ${quantidade} de ${estado.itens[item].nome}.`);
});

desenhar();

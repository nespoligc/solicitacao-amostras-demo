// Funções que recebem os dados e devolvem HTML. Os textos vêm todos de dados.js.
import { TECNICOS, TIPOS, MOTIVOS } from "./dados.js";
import { livres, reservadas, aguardaFabrica, pedidosAnteriores } from "./regras.js";

const ETAPAS = [["pendente", "Solicitado"], ["aprovado", "Aprovado"], ["separado", "Separado"], ["enviado", "Enviado"]];
const STATUS = {
  pendente: ["Aguardando aprovação", "amarelo"],
  aprovado: ["Aprovado", "azul"],
  separado: ["Separado na sala", "azul"],
  enviado: ["Enviado", "verde"],
  recusado: ["Recusado", "cinza"],
};
const FILTROS = {
  aguardando: ["Aguardando", ["pendente"]],
  andamento: ["Em andamento", ["aprovado", "separado"]],
  encerrados: ["Encerrados", ["enviado", "recusado"]],
};

const seta = (d = "M4 10h12m-5-5 5 5-5 5") =>
  `<span class="seta"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="${d}"/></svg></span>`;
const selo = (texto, cor) => `<span class="selo ${cor}">${texto}</span>`;
const quando = (dias) => (dias === 0 ? "hoje" : dias === 1 ? "ontem" : `há ${dias} dias`);
const opcoes = (textos, atual) => textos.map((texto, i) =>
  `<option value="${i}"${i === atual ? " selected" : ""}>${texto}</option>`).join("");
const nomeItem = (item) => `${item.nome} <small>${item.detalhe}</small>`;
const botaoPrincipal = (texto, atributos) =>
  `<button class="principal" ${atributos}><span>${texto}</span>${seta()}</button>`;
const pilulas = (acao, lista, atual) => `<div class="pilulas">${lista.map(([valor, texto]) =>
  `<button data-acao="${acao}" data-valor="${valor}" aria-pressed="${valor === atual}">${texto}</button>`).join("")}</div>`;

// ---------- Entrada ----------

export function telaEntrada() {
  return `
  <div class="pagina">
    <header class="cabecalho">
      ${marca("Área do técnico")}
      <span class="chip">Demonstração</span>
    </header>
    <div class="entrada">
      <section class="abertura">
        <p class="etiqueta">Start Química · Comercial Institucional</p>
        <h1>Amostras para seus testes, <em>sem complicação</em></h1>
        <p>Peça amostras e peças para testes e prospecções nos seus clientes e acompanhe a aprovação e o envio, tudo pelo celular.</p>
      </section>
      <section>
        <div class="cartao acesso">
          <p class="etiqueta">Acesso do técnico</p>
          <h2>Bem-vindo!</h2>
          <p class="suave">Escolha um dos nomes fictícios para conhecer o sistema. Aqui não há senha.</p>
          <label class="campo">Seu nome
            <select id="tecnico">${opcoes(TECNICOS.map((t) => t.nome), 0)}</select>
          </label>
          ${botaoPrincipal("Entrar", 'data-acao="entrar"')}
          <p class="rodape-cartao">Demonstração para portfólio. É técnico da Start? Use o endereço que a equipe Institucional passou.</p>
        </div>
        <button class="outro-acesso" data-acao="perfil" data-valor="diretoria">
          <span><small>Não é técnico?</small>Equipe Institucional e diretoria</span>
          ${seta("M6 14 14 6M7 6h7v7")}
        </button>
      </section>
    </div>
  </div>`;
}

function marca(subtitulo) {
  return `<div class="marca"><img src="img/logo-start.png" alt="Start" width="84" height="34"><div>Amostras<small>${subtitulo}</small></div></div>`;
}

// ---------- Estrutura das telas internas ----------

const ABAS = {
  tecnico: [["novo", "Novo pedido"], ["meus", "Meus pedidos"]],
  equipe: [["solicitacoes", "Solicitações"], ["estoque", "Estoque da Sala"], ["historico", "Histórico"]],
};

export function telaInterna(estado, ui) {
  const tecnico = ui.perfil === "tecnico";
  const conteudo = { novo, meus, solicitacoes, estoque, historico }[ui.aba];
  const subtitulo = { tecnico: "Área do técnico", diretoria: "Diretoria", equipe: "Equipe Institucional" }[ui.perfil];
  return `
  <div class="barra-demo">
    <span>Demonstração. Ver como</span>
    ${pilulas("perfil", [["tecnico", "Técnico"], ["diretoria", "Diretoria"], ["equipe", "Equipe"]], ui.perfil)}
    <button class="link" data-acao="recomecar">Recomeçar</button>
  </div>
  <div class="pagina">
    <header class="cabecalho">
      ${marca(subtitulo)}
      <nav class="abas">${ABAS[tecnico ? "tecnico" : "equipe"].map(([id, texto]) =>
        `<button data-acao="aba" data-valor="${id}" ${id === ui.aba ? 'aria-current="page"' : ""}>${texto}</button>`).join("")}</nav>
      <button class="chip" data-acao="sair">Sair</button>
    </header>
    <main>${conteudo(estado, ui)}</main>
  </div>`;
}

const titulo = (etiqueta, texto, apoio) => `
  <div class="titulo"><p class="etiqueta">${etiqueta}</p><h1>${texto}</h1><p class="suave">${apoio}</p></div>`;

// ---------- Técnico ----------

function novo(estado, ui) {
  const { nome, regiao } = TECNICOS[ui.tecnico];
  return `
  ${titulo(regiao, `Olá, ${nome.split(" ")[0]}`, "Escolha os itens. O que já está na sala sai mais rápido.")}
  <div class="duas-colunas">
    <section>
      <div class="ferramentas">
        ${pilulas("tipo", [["Todos", "Todos"], ...TIPOS.map((t) => [t, t])], ui.tipo)}
        <input type="search" id="busca" placeholder="Buscar item" aria-label="Buscar item">
      </div>
      <div id="lista" class="itens">${listaItens(estado, ui)}</div>
    </section>
    <aside class="cartao resumo" id="resumo">${resumo(estado, ui)}</aside>
  </div>`;
}

export function filtrarItens(estado, ui) {
  const busca = ui.busca.trim().toLowerCase();
  return estado.itens
    .map((item, i) => ({ ...item, i }))
    .filter((item) => (ui.tipo === "Todos" || item.tipo === ui.tipo) && item.nome.toLowerCase().includes(busca));
}

export function listaItens(estado, ui) {
  return filtrarItens(estado, ui).map((item) => {
    const saldo = livres(estado, item.i);
    const quantidade = ui.carrinho[item.i] ?? 0;
    return `
    <article class="cartao item${quantidade ? " escolhido" : ""}">
      <div><b>${nomeItem(item)}</b>${saldo ? selo(`Na sala: ${saldo}`, "verde") : selo("Sem estoque na sala", "laranja")}</div>
      <div class="contador">
        <button data-acao="menos" data-valor="${item.i}" aria-label="Diminuir ${item.nome}" ${quantidade ? "" : "disabled"}>−</button>
        <output>${quantidade}</output>
        <button data-acao="mais" data-valor="${item.i}" aria-label="Aumentar ${item.nome}">+</button>
      </div>
      ${quantidade > saldo ? '<p class="suave">Pode pedir mesmo assim. A equipe traz uma caixa da fábrica e envia quando chegar.</p>' : ""}
    </article>`;
  }).join("") || '<p class="vazio">Nenhum item encontrado.</p>';
}

export function resumo(estado, ui) {
  const escolhidos = Object.entries(ui.carrinho);
  return `
    <h2>Seu pedido</h2>
    ${escolhidos.length
      ? `<ul class="linhas">${escolhidos.map(([i, q]) => `<li><span>${nomeItem(estado.itens[i])}</span><b>${q}</b></li>`).join("")}</ul>`
      : '<p class="suave">Nenhum item escolhido ainda.</p>'}
    <label class="campo">Para quê <select id="motivo">${opcoes(MOTIVOS, ui.motivo)}</select></label>
    ${botaoPrincipal("Enviar pedido", `data-acao="enviarPedido" ${escolhidos.length ? "" : "disabled"}`)}`;
}

function meus(estado, ui) {
  const lista = estado.pedidos.filter((p) => p.tecnico === ui.tecnico).reverse();
  return `
  ${titulo(TECNICOS[ui.tecnico].nome, "Meus pedidos", "O andamento aparece aqui, sem precisar perguntar no grupo.")}
  <div class="pedidos">${lista.map((p) => cartaoPedido(estado, p)).join("") || '<p class="vazio">Você ainda não fez pedidos.</p>'}</div>`;
}

// ---------- Pedido ----------

function andamento(pedido) {
  if (pedido.status === "recusado") return "";
  const atual = ETAPAS.findIndex(([status]) => status === pedido.status);
  return `<ol class="andamento">${ETAPAS.map(([, texto], i) =>
    `<li class="${i <= atual ? "feito" : ""}"${i === atual ? ' aria-current="step"' : ""}>${texto}</li>`).join("")}</ol>`;
}

function situacaoItem(estado, pedido, linha) {
  if (linha.situacao === "reservado") return selo("Reservado", "verde");
  if (linha.situacao === "fabrica") return selo("Aguardando fábrica", "laranja");
  if (linha.situacao !== "pendente") return "";
  return livres(estado, linha.item) >= linha.quantidade ? selo("Tem na sala", "verde") : selo("Falta na sala", "laranja");
}

function cartaoPedido(estado, pedido, perfil) {
  const tecnico = TECNICOS[pedido.tecnico];
  const [texto, cor] = STATUS[pedido.status];
  const linhas = pedido.itens.map((linha) => {
    const antes = perfil ? pedidosAnteriores(estado, pedido, linha.item) : 0;
    return `
    <li>
      <span><b>${linha.quantidade} ×</b> ${nomeItem(estado.itens[linha.item])}</span>
      <span>${antes ? selo(`${antes + 1}ª vez que pede`, "amarelo") : ""} ${situacaoItem(estado, pedido, linha)}</span>
    </li>`;
  });
  return `
  <article class="cartao pedido">
    <header>
      <div><h2>${perfil ? tecnico.nome : `Pedido ${pedido.id}`}</h2>
      <p class="suave">${perfil ? `Pedido ${pedido.id} · ${tecnico.regiao} · ` : ""}${pedido.motivo} · ${quando(pedido.dias)}</p></div>
      ${selo(texto, cor)}
    </header>
    ${andamento(pedido)}
    <ul class="linhas">${linhas.join("")}</ul>
    ${perfil ? acoesPedido(estado, pedido, perfil) : ""}
  </article>`;
}

function acoesPedido(estado, pedido, perfil) {
  if (perfil === "historico") return "";
  const botao = (acao, texto, classe = "", extra = "") =>
    `<button class="acao ${classe}" data-acao="${acao}" data-id="${pedido.id}" ${extra}>${texto}</button>`;
  const espera = (texto) => `<p class="suave acoes">${texto}</p>`;

  if (pedido.status === "pendente") {
    return perfil === "diretoria"
      ? `<div class="acoes">${botao("aprovar", "Aprovar")}${botao("recusar", "Recusar", "clara")}</div>`
      : espera("Aguardando a decisão da diretoria.");
  }
  if (!["aprovado", "separado"].includes(pedido.status)) return "";
  if (perfil === "diretoria") return espera("Com a equipe de envio.");
  if (aguardaFabrica(pedido)) {
    return `<div class="acoes">${pedido.itens.filter((l) => l.situacao === "fabrica").map((l) =>
      botao("receber", `Chegou a caixa: ${estado.itens[l.item].nome}`, "", `data-valor="${l.item}"`)).join("")}</div>`;
  }
  return `<div class="acoes">${pedido.status === "aprovado"
    ? botao("separar", "Marcar como separado") : botao("enviar", "Marcar como enviado")}</div>`;
}

// ---------- Equipe e diretoria ----------

function solicitacoes(estado, ui) {
  const doFiltro = (id) => estado.pedidos.filter((p) => FILTROS[id][1].includes(p.status));
  const lista = doFiltro(ui.filtro).reverse();
  return `
  ${titulo("Pedidos dos técnicos", "Solicitações", ui.perfil === "diretoria"
    ? "Confira o estoque e o histórico de quem pediu antes de decidir."
    : "Separe o que está na sala e registre o que chega da fábrica.")}
  ${pilulas("filtro", Object.entries(FILTROS).map(([id, [texto]]) => [id, `${texto} <b>${doFiltro(id).length}</b>`]), ui.filtro)}
  <div class="pedidos">${lista.map((p) => cartaoPedido(estado, p, ui.perfil)).join("") || '<p class="vazio">Nada por aqui agora.</p>'}</div>`;
}

export function linhasEstoque(estado, ui) {
  return filtrarItens(estado, ui).map((item) => {
    const saldo = livres(estado, item.i);
    const cor = saldo === 0 ? "laranja" : saldo <= 2 ? "amarelo" : "verde";
    return `
    <tr>
      <th scope="row">${nomeItem(item)}</th><td>${item.tipo}</td><td>${item.estoque}</td>
      <td>${reservadas(estado, item.i)}</td><td>${selo(saldo || "0, pedir caixa", cor)}</td><td class="suave">${item.ultima}</td>
    </tr>`;
  }).join("") || '<tr><td colspan="6">Nenhum item encontrado.</td></tr>';
}

function estoque(estado, ui) {
  return `
  ${titulo("Itens guardados para envio", "Estoque da Sala", "Disponível é o que está na sala menos o que já foi reservado para pedidos aprovados.")}
  <div class="duas-colunas">
    <section>
      <div class="ferramentas">
        ${pilulas("tipo", [["Todos", "Todos"], ...TIPOS.map((t) => [t, t])], ui.tipo)}
        <input type="search" id="busca" placeholder="Buscar item" aria-label="Buscar item">
      </div>
      <div class="cartao tabela"><table>
        <thead><tr><th>Item</th><th>Tipo</th><th>Na sala</th><th>Reservado</th><th>Disponível</th><th>Última movimentação</th></tr></thead>
        <tbody id="lista">${linhasEstoque(estado, ui)}</tbody>
      </table></div>
    </section>
    <form class="cartao resumo" id="entrada">
      <h2>Registrar entrada</h2>
      <label class="campo">Item <select name="item">${opcoes(estado.itens.map((i) => `${i.nome}, ${i.detalhe}`))}</select></label>
      <label class="campo">Quantidade <input name="quantidade" type="number" min="1" max="99" value="4" required></label>
      <label class="campo">Origem <select name="origem"><option>Fábrica</option><option>Sobra de caixa</option><option>Ajuste</option></select></label>
      ${botaoPrincipal("Salvar entrada", 'type="submit"')}
    </form>
  </div>`;
}

function historico(estado, ui) {
  const lista = estado.pedidos.filter((p) => p.tecnico === ui.tecnicoHistorico).reverse();
  const totais = TECNICOS.map((_, i) => estado.pedidos.filter((p) => p.tecnico === i).length);
  return `
  ${titulo("Quem pediu, o quê e quantas vezes", "Histórico", "Escolha um técnico para ver os pedidos e os itens repetidos.")}
  <div class="tecnicos">${TECNICOS.map((t, i) => `
    <button class="cartao" data-acao="tecnicoHistorico" data-valor="${i}" aria-pressed="${i === ui.tecnicoHistorico}">
      <strong>${totais[i]}</strong><span>${t.nome}<small>${t.regiao}</small></span>
    </button>`).join("")}</div>
  <div class="pedidos">${lista.map((p) => cartaoPedido(estado, p, "historico")).join("")}</div>`;
}

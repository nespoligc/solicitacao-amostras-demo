// Regras de pedido e estoque, sem nada de tela. Cada ação recebe o estado e
// devolve um estado novo, o que permite testar tudo com `npm test`.
//
//   pendente ──aprovar──> aprovado ──separar──> separado ──enviar──> enviado
//       └──recusar──> recusado
//
// Ao aprovar, cada item do pedido é reservado ou, se faltar, pedido à fábrica.

/** Unidades que ainda estão na sala, mas já têm dono. */
export function reservadas(estado, item) {
  return estado.pedidos
    .flatMap((pedido) => pedido.itens)
    .filter((linha) => linha.item === item && linha.situacao === "reservado")
    .reduce((total, linha) => total + linha.quantidade, 0);
}

/** Unidades que um novo pedido pode usar. */
export function livres(estado, item) {
  return estado.itens[item].estoque - reservadas(estado, item);
}

export function aguardaFabrica(pedido) {
  return pedido.itens.some((linha) => linha.situacao === "fabrica");
}

function buscar(estado, id, status) {
  const pedido = estado.pedidos.find((p) => p.id === id);
  if (!pedido) throw new Error(`Pedido ${id} não existe`);
  if (pedido.status !== status) throw new Error(`Pedido ${id} está ${pedido.status}, não ${status}`);
  return pedido;
}

function trocarPedido(estado, novo) {
  return { ...estado, pedidos: estado.pedidos.map((p) => (p.id === novo.id ? novo : p)) };
}

function movimentar(estado, item, quantidade, ultima) {
  return {
    ...estado,
    itens: estado.itens.map((dados, i) =>
      i === item ? { ...dados, estoque: dados.estoque + quantidade, ultima } : dados),
  };
}

function validarQuantidade(quantidade) {
  if (!Number.isInteger(quantidade) || quantidade < 1) {
    throw new Error("A quantidade precisa ser um número inteiro maior que zero");
  }
}

export function criarPedido(estado, { tecnico, motivo, itens }) {
  if (!itens.length) throw new Error("O pedido precisa de pelo menos um item");
  for (const { item, quantidade } of itens) {
    if (!estado.itens[item]) throw new Error("Item não existe");
    validarQuantidade(quantidade);
  }
  const pedido = {
    id: estado.proximoId, tecnico, motivo, dias: 0, status: "pendente",
    itens: itens.map((linha) => ({ ...linha, situacao: "pendente" })),
  };
  return { ...estado, proximoId: estado.proximoId + 1, pedidos: [...estado.pedidos, pedido] };
}

export function aprovar(estado, id) {
  const pedido = buscar(estado, id, "pendente");
  const itens = pedido.itens.map((linha) => ({
    ...linha,
    situacao: livres(estado, linha.item) >= linha.quantidade ? "reservado" : "fabrica",
  }));
  return trocarPedido(estado, { ...pedido, status: "aprovado", itens });
}

export function recusar(estado, id) {
  const pedido = buscar(estado, id, "pendente");
  const itens = pedido.itens.map((linha) => ({ ...linha, situacao: "recusado" }));
  return trocarPedido(estado, { ...pedido, status: "recusado", itens });
}

/** A fábrica só manda caixa fechada: o que sobra do pedido vira estoque. */
export function receberDaFabrica(estado, id, item) {
  const pedido = buscar(estado, id, "aprovado");
  const linha = pedido.itens.find((l) => l.item === item && l.situacao === "fabrica");
  if (!linha) throw new Error(`O pedido ${id} não espera esse item`);

  const { porCaixa } = estado.itens[item];
  const falta = Math.max(0, linha.quantidade - livres(estado, item));
  const chegou = Math.ceil(falta / porCaixa) * porCaixa;
  const itens = pedido.itens.map((l) => (l === linha ? { ...l, situacao: "reservado" } : l));

  const comEstoque = chegou
    ? movimentar(estado, item, chegou, `+${chegou} da fábrica`)
    : estado;
  return trocarPedido(comEstoque, { ...pedido, itens });
}

export function separar(estado, id) {
  const pedido = buscar(estado, id, "aprovado");
  if (aguardaFabrica(pedido)) throw new Error(`O pedido ${id} ainda espera a fábrica`);
  return trocarPedido(estado, { ...pedido, status: "separado" });
}

/** Só aqui a quantidade sai do estoque. */
export function enviar(estado, id) {
  const pedido = buscar(estado, id, "separado");
  const itens = pedido.itens.map((linha) => ({ ...linha, situacao: "enviado" }));
  const comBaixa = pedido.itens.reduce(
    (atual, { item, quantidade }) => movimentar(atual, item, -quantidade, `−${quantidade} no pedido ${id}`),
    estado,
  );
  return trocarPedido(comBaixa, { ...pedido, status: "enviado", itens });
}

export function registrarEntrada(estado, { item, quantidade, origem }) {
  validarQuantidade(quantidade);
  return movimentar(estado, item, quantidade, `+${quantidade}, ${origem.toLowerCase()}`);
}

/** Quantas vezes o técnico já tinha pedido este item antes deste pedido. */
export function pedidosAnteriores(estado, pedido, item) {
  return estado.pedidos.filter((p) =>
    p.id < pedido.id && p.tecnico === pedido.tecnico && p.itens.some((l) => l.item === item)).length;
}

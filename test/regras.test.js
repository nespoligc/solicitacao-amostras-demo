import test from "node:test";
import assert from "node:assert/strict";
import { estadoInicial } from "../js/dados.js";
import {
  livres, reservadas, pedidosAnteriores, criarPedido, aprovar, recusar,
  receberDaFabrica, separar, enviar, registrarEntrada,
} from "../js/regras.js";

const base = (...estoques) => ({
  proximoId: 1,
  itens: estoques.map((estoque) => ({ nome: "Item", tipo: "Amostras", estoque, porCaixa: 4 })),
  pedidos: [],
});
const pedir = (estado, quantidades, tecnico = 0) => criarPedido(estado, {
  tecnico, motivo: "Treinamento", itens: quantidades.map((quantidade, item) => ({ item, quantidade })),
});
const pedido = (estado, id) => estado.pedidos.find((p) => p.id === id);
const situacoes = (estado, id) => pedido(estado, id).itens.map((l) => l.situacao);

test("aprovar reserva o item sem dar baixa", () => {
  const e = aprovar(pedir(base(5), [2]), 1);
  assert.equal(e.itens[0].estoque, 5);
  assert.equal(reservadas(e, 0), 2);
  assert.equal(livres(e, 0), 3);
});

test("enviar dá baixa e encerra a reserva", () => {
  const e = enviar(separar(aprovar(pedir(base(5, 3), [2, 1]), 1), 1), 1);
  assert.deepEqual(e.itens.map((i) => i.estoque), [3, 2]);
  assert.equal(reservadas(e, 0), 0);
});

test("recusar não mexe no estoque", () => {
  const e = recusar(pedir(base(5), [2]), 1);
  assert.equal(pedido(e, 1).status, "recusado");
  assert.equal(livres(e, 0), 5);
});

test("dois pedidos não contam com a mesma unidade", () => {
  const e = aprovar(aprovar(pedir(pedir(base(3), [2]), [2], 1), 1), 2);
  assert.deepEqual(situacoes(e, 1), ["reservado"]);
  assert.deepEqual(situacoes(e, 2), ["fabrica"]);
});

test("no mesmo pedido, só o item que falta vai para a fábrica", () => {
  const e = aprovar(pedir(base(5, 0), [1, 1]), 1);
  assert.deepEqual(situacoes(e, 1), ["reservado", "fabrica"]);
  assert.throws(() => separar(e, 1));
});

test("a fábrica manda caixas fechadas e a sobra vira estoque", () => {
  const e = receberDaFabrica(aprovar(pedir(base(1), [6]), 1), 1, 0); // faltam 5: 2 caixas de 4
  assert.equal(e.itens[0].estoque, 9);
  assert.equal(livres(e, 0), 3);
});

test("não permite pular etapas", () => {
  const e = pedir(base(5), [1]);
  assert.throws(() => separar(e, 1));
  assert.throws(() => enviar(aprovar(e, 1), 1));
  assert.throws(() => aprovar(aprovar(e, 1), 1));
  assert.throws(() => aprovar(e, 99));
});

test("recusa pedido vazio e quantidade inválida", () => {
  assert.throws(() => pedir(base(5), []));
  for (const q of [0, -1, 1.5, NaN]) {
    assert.throws(() => pedir(base(5), [q]));
    assert.throws(() => registrarEntrada(base(5), { item: 0, quantidade: q, origem: "Fábrica" }));
  }
});

test("conta os pedidos anteriores do mesmo técnico", () => {
  const e = pedir(pedir(pedir(base(5), [1], 0), [1], 1), [1], 0);
  assert.equal(pedidosAnteriores(e, pedido(e, 3), 0), 1);
  assert.equal(pedidosAnteriores(e, pedido(e, 2), 0), 0);
});

test("as ações não alteram o estado recebido", () => {
  const e = pedir(base(5), [1]);
  const copia = structuredClone(e);
  enviar(separar(aprovar(e, 1), 1), 1);
  assert.deepEqual(e, copia);
});

test("os dados de exemplo começam com saldo coerente", () => {
  const e = estadoInicial();
  e.itens.forEach((_, i) => assert.ok(livres(e, i) >= 0));
});

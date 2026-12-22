// Dados fictícios. Nenhum nome, código, região ou quantidade vem do sistema real.

export const TECNICOS = [
  { nome: "Ana Lima", regiao: "Região Norte" },
  { nome: "Bruno Dias", regiao: "Região Sul" },
  { nome: "Carla Reis", regiao: "Região Leste" },
  { nome: "Diego Alves", regiao: "Região Oeste" },
];

export const TIPOS = ["Amostras", "Peças", "Banners", "Camisetas"];

export const MOTIVOS = ["Teste em cliente", "Prospecção", "Treinamento", "Evento", "Manutenção"];

const ITENS = [
  { nome: "Detergente neutro", detalhe: "Bombona 5 L", tipo: "Amostras", estoque: 9, porCaixa: 4 },
  { nome: "Desinfetante floral", detalhe: "Bombona 5 L", tipo: "Amostras", estoque: 1, porCaixa: 4 },
  { nome: "Limpador multiuso", detalhe: "Frasco 1 L", tipo: "Amostras", estoque: 14, porCaixa: 12 },
  { nome: "Desengraxante", detalhe: "Bombona 5 L", tipo: "Amostras", estoque: 0, porCaixa: 4 },
  { nome: "Shampoo automotivo", detalhe: "Frasco 2 L", tipo: "Amostras", estoque: 5, porCaixa: 6 },
  { nome: "Bico dosador", detalhe: "Unidade", tipo: "Peças", estoque: 6, porCaixa: 10 },
  { nome: "Mangueira de diluidor", detalhe: "Unidade", tipo: "Peças", estoque: 3, porCaixa: 5 },
  { nome: "Banner de linha", detalhe: "Unidade", tipo: "Banners", estoque: 3, porCaixa: 5 },
  { nome: "Camiseta", detalhe: "Tamanho M", tipo: "Camisetas", estoque: 8, porCaixa: 10 },
];

// [id, técnico, dias atrás, motivo, status, [[item, quantidade, situação], ...]]
const PEDIDOS = [
  [101, 0, 21, "Teste em cliente", "enviado", [[0, 2, "enviado"]]],
  [102, 1, 18, "Manutenção", "enviado", [[5, 1, "enviado"]]],
  [103, 2, 15, "Evento", "enviado", [[2, 3, "enviado"], [7, 1, "enviado"]]],
  [104, 3, 12, "Prospecção", "recusado", [[2, 6, "recusado"]]],
  [105, 1, 9, "Teste em cliente", "enviado", [[4, 1, "enviado"]]],
  [106, 0, 6, "Treinamento", "enviado", [[8, 2, "enviado"]]],
  [107, 2, 2, "Teste em cliente", "aprovado", [[0, 2, "reservado"], [3, 1, "fabrica"]]],
  [108, 3, 1, "Evento", "separado", [[7, 1, "reservado"]]],
  [109, 1, 0, "Manutenção", "pendente", [[5, 2, "pendente"]]],
  [110, 0, 0, "Prospecção", "pendente", [[1, 1, "pendente"], [4, 1, "pendente"]]],
];

export function estadoInicial() {
  return {
    proximoId: 111,
    itens: ITENS.map((item) => ({ ...item, ultima: "Inventário" })),
    pedidos: PEDIDOS.map(([id, tecnico, dias, motivo, status, itens]) => ({
      id, tecnico, dias, motivo, status,
      itens: itens.map(([item, quantidade, situacao]) => ({ item, quantidade, situacao })),
    })),
  };
}

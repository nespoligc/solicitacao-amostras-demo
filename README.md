# Solicitação de amostras e controle de estoque

Estudo de caso de um sistema interno que desenvolvi no meu estágio na Start Química (junho de 2026 – atual), fabricante de produtos de limpeza de Uberlândia (MG) com mais de 2.500 produtos no portfólio. Inclui uma demonstração que você pode usar no navegador.

**[Abrir a demonstração](https://nespoligc.github.io/solicitacao-amostras-demo/)** · [Read in English](README.en.md)

![Tela de entrada da demonstração](docs/entrada.png)

> O sistema real é privado. Escrevi o código deste repositório só para a demonstração, seguindo o visual do original. Nomes, itens e quantidades são fictícios. A marca Start pertence à Start Química.

## O problema

Os técnicos pediam amostras e peças pelo WhatsApp, com o nome dos itens e sem o código. A equipe montava o pedido no sistema, mandava para o grupo em que os diretores aprovavam ou recusavam e avisava o técnico. Depois disso, ele não tinha mais como saber da situação. O estoque da sala ficava em uma planilha manual.

## A solução

Um site para mais de 40 técnicos, a diretoria e a equipe. Comecei em 30/11/2026, e ele está no ar desde 18/12/2026:

1. **O técnico pede** e vê quantas unidades existem na sala.
2. **A diretoria aprova ou recusa**, consultando o histórico de quem pediu.
3. **A equipe separa e envia**, e o estoque é atualizado sozinho.

| Técnico monta o pedido | Diretoria decide |
| --- | --- |
| ![Lista de itens com o saldo da sala e o resumo do pedido](docs/novo-pedido.png) | ![Pedidos aguardando aprovação, com aviso de item repetido](docs/aprovacao.png) |

## O que mudou para cada pessoa

| Quem | Antes | Com o site |
| --- | --- | --- |
| Técnico | Mandava os itens por WhatsApp e não sabia mais do pedido | Procura pelo nome, vê o que há na sala e acompanha cada etapa |
| Diretoria | Aprovava em um grupo de mensagens | Vê o pedido, o orçamento e as diferenças entre os dois |
| Equipe | Procurava os códigos e controlava o estoque em planilha | Recebe os itens com código, separados por tipo de envio, e o estoque se atualiza |

## O que eu fiz

- O site de solicitações: telas, banco de dados, perfis de acesso, aprovação, estoque e histórico.
- O painel que reúne os sites internos da equipe e pode ser instalado no celular como aplicativo.
- A busca em 480 produtos e 156 peças, que aceita abreviação, sinônimo e erro de digitação.
- A leitura do PDF do orçamento, que compara os itens com o pedido.
- O adiantamento de viagem, com sugestão da ordem das cidades e do gasto com combustível.
- O levantamento do que era necessário, em reuniões com a diretoria, a supervisão e a equipe de envio.
- Um script em Python que publica as alterações na versão de teste.

Usei IA (Claude) como ferramenta de desenvolvimento.

Meu colega Luis criou a automação local que complementa o sistema e os outros dois sites reunidos no painel.

## Tecnologias do sistema real

| Parte | Tecnologia |
| --- | --- |
| Interface | HTML, CSS e JavaScript |
| Servidor | Cloudflare Pages Functions |
| Integrações | APIs de mapa (openrouteservice) e de e-mail (Resend) |
| Banco de dados | Cloudflare D1 (SQL) |
| Versões | GitHub, com uma branch de teste e outra de produção |
| Publicação | Script em Python |

## Decisões que valem destacar

**Reservar antes de dar baixa.** Aprovar um pedido reserva o item, mas ele só sai do estoque no envio. Assim, dois pedidos não contam com a mesma unidade.

**Caixa fechada.** Quando falta um item, a fábrica manda a caixa inteira. O sistema separa o pedido e registra a sobra como estoque.

**Teste separado da produção.** A versão de teste tem o próprio banco, então dá para experimentar sem afetar pedidos reais.

**Espaço limitado no banco.** Os PDFs ocupavam mais espaço que os registros. A solução foi apagar só os arquivos de pedidos antigos já encerrados e manter o histórico.

## Sobre esta demonstração

No topo da tela dá para trocar entre técnico, diretoria e equipe e acompanhar o mesmo pedido até o envio. É JavaScript puro, sem servidor nem banco, e tudo volta ao início ao recarregar. As regras ficam separadas da tela, o que permite testá-las isoladamente.

```
index.html            página
css/estilo.css        visual
js/regras.js          regras de pedido e estoque
js/telas.js           montagem das telas
js/app.js             navegação e ações
js/dados.js           dados fictícios
test/regras.test.js   testes das regras
```

A busca avançada, a leitura de PDF e o adiantamento de viagem existem só no sistema real.

Para rodar (Node.js 20 ou mais recente):

```bash
npm start   # abre um servidor local
npm test    # roda os testes
```

## Autor

Gabriel Nespoli, estudante de Ciência da Computação na Faculdade Anhanguera de Uberlândia (agosto de 2024 – meio de 2028, previsto).
[github.com/nespoligc](https://github.com/nespoligc)

# Sample requests and stock control

Case study of an internal system I built during my internship at Start Química (June 2026 – present), a cleaning products manufacturer in Uberlândia, Brazil, with more than 2,500 products. It includes a demo you can use in the browser.

**[Open the demo](https://nespoligc.github.io/solicitacao-amostras-demo/)** (in Portuguese) · [Ler em português](README.md)

![Demo start screen](docs/entrada.png)

> The real system is private. I wrote the code in this repository just for the demo, following the look of the original. Names, items and quantities are fictional. The Start brand belongs to Start Química.

## The problem

Technicians requested samples and parts over WhatsApp, giving item names without codes. The team entered the request in the system, sent it to the group where directors approved or declined it, and told the technician. After that, they had no way to follow it. Stock lived in a manual spreadsheet.

## The solution

A website for more than 40 technicians, the directors and the team. I started it on 30 November 2026, and it went live on 18 December 2026:

1. **The technician makes a request** and sees how many units are in stock.
2. **A director approves or declines it**, with the requester's history at hand.
3. **The team packs and ships it**, and stock updates by itself.

| The technician builds a request | A director decides |
| --- | --- |
| ![Item list with stock levels and request summary](docs/novo-pedido.png) | ![Requests awaiting approval, with a repeated item notice](docs/aprovacao.png) |

## What changed for each person

| Who | Before | With the site |
| --- | --- | --- |
| Technician | Sent items over WhatsApp and lost track of the request | Searches by name, sees what is in stock and follows each step |
| Directors | Approved in a group chat | See the request, the quote and any differences between them |
| Team | Looked up codes and kept stock in a spreadsheet | Gets items with codes, split by shipping type, and stock updates itself |

## What I did

- The request site: screens, database, access roles, approval, stock and history.
- The hub that brings the team's internal sites together and installs on a phone like an app.
- Search across 480 products and 156 parts that accepts abbreviations, synonyms and typos.
- Reading of the quote PDF, which compares its items with the request.
- Travel advances, with a suggested city order and fuel cost.
- Requirements gathering, in meetings with directors, the supervisor and the shipping team.
- A Python script that publishes changes to the test version.

I used AI (Claude) as a development tool.

My colleague Luis built the local automation that complements the system, and the other two sites in the hub.

## Technologies in the real system

| Part | Technology |
| --- | --- |
| Interface | HTML, CSS and JavaScript |
| Server | Cloudflare Pages Functions |
| Integrations | Map (openrouteservice) and email (Resend) APIs |
| Database | Cloudflare D1 (SQL) |
| Versioning | GitHub, with separate test and production branches |
| Publishing | Python script |

## Decisions worth noting

**Reserve first, deduct later.** Approval reserves the item, but it only leaves stock when shipped. Two requests can never count on the same unit.

**Full boxes only.** When an item runs out, the factory sends a whole box. The system sets the request aside and records the rest as stock.

**Testing kept apart from production.** The test version has its own database, so experiments never touch real requests.

**Limited database space.** PDFs took up more room than the records. The fix was to delete only the files of old, closed requests and keep the history.

## About this demo

The bar at the top switches between technician, director and team, so you can follow one request until it ships. It is plain JavaScript, with no server or database, and resets on reload. The rules in `js/regras.js` are separate from the interface, so they can be tested on their own.

The advanced search, PDF reading and travel advances exist only in the real system.

With Node.js 20 or later:

```bash
npm start   # starts a local server
npm test    # runs the tests
```

## Author

Gabriel Nespoli, Computer Science student at Faculdade Anhanguera de Uberlândia, Brazil (August 2024 – mid-2028, expected).
[github.com/nespoligc](https://github.com/nespoligc)

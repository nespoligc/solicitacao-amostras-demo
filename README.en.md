# Sample requests and stock control

Case study of an internal system I built at Start Química, a Brazilian chemical company, with a demo you can use in the browser.

**[Open the demo](https://nespoligc.github.io/solicitacao-amostras-demo/)** (in Portuguese) · [Ler em português](README.md)

![Demo start screen](docs/entrada.png)

> The real system is private. I wrote the code in this repository just for the demo, following the look of the original. Names, items and quantities are fictional. The Start brand belongs to Start Química.

## The problem

Field technicians requested samples, parts and materials over WhatsApp. Stock lived in a manual spreadsheet, and checking on a request meant asking in the group chat. There was no easy way to look up who had already requested what.

## The solution

A website that works on the technician's phone and on the team's computers:

1. **The technician makes a request** and sees how many units are in stock.
2. **A director approves or declines it**, with the requester's history at hand.
3. **The team packs and ships it**, and stock updates by itself.

| The technician builds a request | A director decides |
| --- | --- |
| ![Item list with stock levels and request summary](docs/novo-pedido.png) | ![Requests awaiting approval, with a repeated item notice](docs/aprovacao.png) |

## What I did

- The request site: screens, database, access roles, approval, stock and history.
- The hub that brings the team's internal sites together and installs on a phone like an app.
- Requirements gathering, in meetings with directors, the supervisor and the shipping team.
- A Python script that publishes changes to the test version.

I used AI (Claude) as a development tool.

My colleague Luis built the local automation that complements the system, and the other two sites in the hub.

## Technologies in the real system

| Part | Technology |
| --- | --- |
| Interface | HTML, CSS and JavaScript |
| Hosting | Cloudflare Pages |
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

With Node.js 20 or later:

```bash
npm start   # starts a local server
npm test    # runs the tests
```

## Author

Gabriel Nespoli, programming student in Uberlândia, Brazil, looking for a full stack internship.
[github.com/nespoligc](https://github.com/nespoligc)

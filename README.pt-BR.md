# Fintech / Vue 3

[Read in English](./README.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE) ![Free](https://img.shields.io/badge/price-free-brightgreen)

App de banco digital + cripto em Vue 3 + Tailwind: landing do produto e área autenticada com dashboard (patrimônio, entradas/saídas, gastos por categoria), contas e carteira, cartões (físico/virtual), transações com filtros, transferir/pagar (wizard Pix/TED/boleto/cripto) e investimentos/mercado cripto. i18n pt-BR/en/es, PWA, dark mode.

## Destaques

- Dashboard: patrimônio, entradas/saídas e gastos por categoria
- Contas, carteira e cartões (físico/virtual) com fatura
- Transferir/pagar: wizard Pix/TED/boleto/cripto + comprovante
- Investimentos e mercado cripto com sparklines
- i18n pt-BR/en/es, PWA, dark mode

## Telas em destaque

- Dashboard: Patrimônio e gráficos
- Cartões: Físico/virtual e fatura
- Transferir: Wizard Pix/TED/cripto
- Investimentos: Portfólio e mercado cripto

## Stack

- Vue 3
- TypeScript
- Vite 6
- Tailwind CSS v4
- Pinia
- Vue Router 4
- ApexCharts
- VeeValidate

## Requisitos

- Node.js 20 ou mais novo, com npm

## Como rodar

```bash
npm install
npm run dev
```

O servidor de desenvolvimento mostra a URL local para abrir.

Conta de demonstração:

- `cliente@banco.com` / `demo123`

## Build de produção

```bash
npm run build
```

Gera o pacote de produção em `dist/`; para conferir localmente, `npm run preview`. Qualquer hospedagem estática serve; para as rotas no cliente, redirecione caminhos desconhecidos para `index.html`.

## Estrutura do projeto

```
src/
├── assets/  styles
├── components/  app, fin, layout, ui
├── composables/
├── data/
├── i18n/  locales
├── lib/
├── router/
├── stores/
├── views/  app, public
```

## Outras tecnologias

Este template também existe em outras 4 tecnologias, com as mesmas telas e a mesma identidade visual. Todas são gratuitas:

- React 19: https://github.com/danilo62x/fintech-react
- Angular 19: https://github.com/danilo62x/fintech-angular
- Laravel 11: https://github.com/danilo62x/fintech-laravel
- HTML estático: https://github.com/danilo62x/fintech-html

Mais templates gratuitos (painéis admin, sistemas por segmento e apps Flutter): https://github.com/danilo62x?tab=repositories

## Licença

[MIT](./LICENSE), copyright 2026 Danilo Quinelato.

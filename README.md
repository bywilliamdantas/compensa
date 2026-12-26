# Compensa

App de celular para comparar preços de supermercado. Fotografe a etiqueta, a prateleira, o encarte ou o cupom: a IA lê produto e preço, o app calcula por quilo, litro ou unidade e compara com o que já foi guardado.

## Telas

- **Analisar**: foto ou digitação, veredito, correção dos dados, comparador de embalagens.
- **Preços**: produtos agrupados por tipo, preço em cada mercado, histórico e posição dos mercados.
- **Lista**: total da compra em cada mercado, orçamento, carrinho e cópia para WhatsApp.
- **Claudia**: assessora de compras por IA, que consulta só os preços e a lista guardados.

## Arquivos

- `index.html`: telas e cálculos. O veredito e os totais são contas do próprio app, sem IA.
- `nuvem.js`: ligação com o Firebase (login, Firestore com cópia offline, IA).
- `firebase-config.js`: configuração pública do Firebase, chave de site do reCAPTCHA e modelos de IA. Não são senhas.
- `firestore.rules`: modelo das regras, publicadas no console do Firebase com o e-mail do responsável.
- `sw.js` e `manifest.webmanifest`: instalação e abertura sem internet.

## Configuração do Firebase

1. Crie o projeto (plano Spark) e registre um app Web. Copie os dados para `firebase-config.js`.
2. Authentication: ative o Google e inclua o domínio do GitHub Pages em Domínios autorizados.
3. Firestore: crie o banco e publique `firestore.rules`, trocando `EMAIL_DO_RESPONSAVEL`.
4. AI Services > AI Logic: ative com a Gemini Developer API.
5. App Check: registre o app Web com reCAPTCHA Enterprise e copie a chave de site para `RECAPTCHA`.

## Dados

Este repositório guarda **só o código**.

| Coleção | Conteúdo |
|---|---|
| `produtos` | `nome`, `marca`, `grupo`, `cat`, `qtd`, `un` e `precos` (até 80): `m` mercado, `v` valor, `d` data, `promo`, `va` e `min` do atacado |
| `mercados` | `nome` |
| `lista` | `nome`, `p` (produto), `q`, `ok`, `t` |
| `config/geral` | `orc` orçamento, `onde` mercado da compra |
| `acessos` | E-mails liberados pelo responsável |

Ao mudar arquivos do app, aumente a versão `C` em `sw.js`.

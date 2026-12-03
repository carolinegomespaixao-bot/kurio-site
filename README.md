# Site da Kurió Soul

Site de uma página feito em HTML, CSS e JS puro. Não precisa instalar nada.

```
kurio-site/
├── index.html               ← textos e estrutura
├── assets/site.css          ← visual (cores e fontes do manual de marca)
├── assets/site.js           ← CONFIGURAÇÃO: WhatsApp, leads, serviços, depoimentos
├── assets/efeitos.css/.js   ← biblioteca de efeitos (skill efeitos-sites)
├── assets/img/              ← logo e fotos
├── assets/clientes/         ← logos dos clientes
├── assets/video/            ← vídeos curtos dos bastidores (MP4 leve, sem som)
├── assets/data/reels.json   ← lista dos Reels que aparecem no site
```

## O que editar com mais frequência

- **Depoimentos:** em `assets/site.js`, preencha a lista `DEPOIMENTOS`. A seção aparece sozinha quando há pelo menos um. Para usar print de WhatsApp, salve a imagem em `assets/depoimentos/`.
- **Reels:** edite `assets/data/reels.json`. Cada item tem o `shortcode` (o código do link, ex.: `instagram.com/reel/`**`DgRDDpKsMM9`**) e um `titulo`. Aparecem até 8, na ordem da lista. Os Reels escritos no `index.html` só aparecem se esse arquivo sumir.
- **Logos de clientes:** coloque o arquivo em `assets/clientes/` e copie um bloco `logo-dot` no `index.html`. `--bg` é a cor do círculo e `--s` o tamanho do logo dentro dele (ex.: 80%).
- **"Você se reconhece?":** as frases, as respostas e os serviços sugeridos ficam na lista `DORES` em `assets/site.js`.
- **Fotos:** só fotos suas (sem clientes), em `assets/img/`.
- **Postou um Reels novo?** Copie o código do link (o que vem depois de `/reel/`) e acrescente no topo de `assets/data/reels.json`, com um título curto. Os 8 primeiros aparecem no site.

## Ligar o formulário à Central Kurió (grátis, uns 5 minutos)

O site fica no GitHub e a Central roda no seu Mac, então o pedido passa por uma Planilha Google no meio do caminho:
site → planilha → Central (a Central busca os pedidos novos a cada 5 minutos e sempre que você abre).

1. Crie uma Planilha Google nova (ex.: "Leads do site Kurió").
2. Menu **Extensões → Apps Script**. Apague o que estiver lá e cole o conteúdo de
   `financeiro-kurio/scripts/site-leads-apps-script.gs` (ele já tem a chave secreta, por isso não fica na pasta do site). Salve.
3. **Implantar → Nova implantação → tipo "App da Web"**. Executar como: **Eu**. Quem pode acessar: **Qualquer pessoa**.
4. Autorize com a sua conta Google e copie a **URL do app da Web** (termina em `/exec`).
5. Cole essa URL em dois lugares:
   - `assets/site.js` → `const LEADS_URL = "";`
   - `financeiro-kurio/data/site-leads.json` → campo `"url"`
6. Reinicie a Central (feche a janela do Terminal e abra de novo pelo ícone).

Cada pedido entra em **Agência → Leads** como "Novo" e "Quente", com fonte "Site kuriosoul.com", os serviços que a pessoa marcou e uma mensagem pronta para o WhatsApp. Você também recebe um e-mail.
Enquanto `LEADS_URL` estiver vazio, o formulário abre o WhatsApp com os dados preenchidos.

## Serviços do "Monte o seu plano"

Ficam na lista `SERVICOS` em `assets/site.js`. Para esconder um serviço, mude para `ativo: false`. Para destacar um lançamento com a etiqueta "novo", acrescente `novo: true`.

## Publicar no GitHub Pages (grátis)

1. Crie um repositório no GitHub (ex.: `kurio-site`) e envie o conteúdo desta pasta.
2. No repositório: **Settings → Pages → Source: Deploy from a branch → main / (root)**.
3. Em poucos minutos o site fica em `https://SEU-USUARIO.github.io/kurio-site/`.

### Usar o domínio kuriosoul.com

1. Em **Settings → Pages → Custom domain**, digite `kuriosoul.com` e salve (isso cria um arquivo `CNAME`).
2. No painel onde o domínio foi comprado, configure o DNS:
   - 4 registros **A** para `@`: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - 1 registro **CNAME** para `www` apontando para `SEU-USUARIO.github.io`
3. Depois que o DNS propagar, marque **Enforce HTTPS**.

Antes de trocar o DNS, confira onde o site atual está hospedado para não perder nada (e-mail no domínio, por exemplo).

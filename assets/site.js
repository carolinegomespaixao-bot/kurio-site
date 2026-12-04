/* Kurió Soul · comportamento do site */
(() => {
  /* ============ CONFIGURAÇÃO (edite aqui) ============ */

  // Número do WhatsApp (só dígitos, com 55 + DDD)
  const WHATSAPP = "5511982639723";

  // URL do Google Apps Script que grava os leads na planilha.
  // Veja o passo a passo no README.md. Enquanto estiver vazio,
  // o formulário manda os dados direto para o seu WhatsApp.
  const LEADS_URL = "https://script.google.com/macros/s/AKfycbyhki6Kt46lobOXLT9KYLfiKfod7_o0s3bb_HTM_II4_OFR4q0nZjrQFWXTQzbk1fgCNw/exec";

  // Depoimentos. A seção só aparece quando houver pelo menos um.
  // Use apenas depoimentos reais, com autorização do cliente.
  // Exemplo:
  // { texto: "…", nome: "Nome", negocio: "Cozinha Cura", foto: "assets/clientes/cozinha-cura.png" },
  // Para usar um print de conversa: { print: "assets/depoimentos/print1.jpg", nome: "…", negocio: "…" }
  const DEPOIMENTOS = [];

  // Serviços do "Monte o seu plano". Para destacar um serviço recém-lançado, acrescente novo: true (aparece a etiqueta "novo").
  // Para tirar um serviço do site, apague a linha ou mude para ativo: false.
  // link: ["página.html", "texto"] mostra um link pequeno embaixo do serviço (fora do botão de escolher).
  const SERVICOS = [
    { grupo: "Conteúdo", cor: "oliva", ico: "📷", itens: [
      { id: "gestao", nome: "Gestão do Instagram", desc: "Calendário, posts, legendas e stories todo mês, com relatório.", ativo: true },
      { id: "reels", nome: "Vídeos e Reels", desc: "Vou até o seu negócio, gravo e edito.", ativo: true },
      { id: "edicao", nome: "Edição dos seus vídeos", desc: "Você grava com o meu roteiro. Eu edito, faço capa e legenda e posto, se você quiser. 4 Reels por mês.", ativo: true, novo: true },
      { id: "roteiros", nome: "Roteiros de Reels", desc: "Ideias e falas prontas para você gravar.", ativo: true },
      { id: "fotos", nome: "Fotos do negócio", desc: "Espaço, produtos e equipe com cara de marca.", ativo: true },
    ]},
    { grupo: "Design", cor: "malva", ico: "🌱", itens: [
      { id: "posts", nome: "Posts e carrosséis", desc: "Peças bonitas, no padrão da sua marca.", ativo: true },
      { id: "logo", nome: "Criação de logo", desc: "Um logo que funciona no perfil e na fachada.", ativo: true },
      { id: "identidade", nome: "Identidade visual completa", desc: "Logo, cores, fontes e manual da marca.", ativo: true },
      { id: "bio", nome: "Cardápio ou catálogo digital", desc: "Um link na bio com o que você vende.", ativo: true },
    ]},
    { grupo: "Estratégia", cor: "mostarda", ico: "💼", itens: [
      { id: "plano-redes", nome: "Um mês estratégico", desc: "Plano de 30 dias para o seu Instagram, feito depois de olhar o seu perfil.", link: ["plano.html", "ver como funciona"], ativo: true },
      { id: "plano-negocio", nome: "Plano para o negócio", desc: "Objetivos, desafios e caminhos para crescer.", ativo: true },
      { id: "mentoria", nome: "Mentoria de Instagram", desc: "Aulas 1 a 1 para você aprender a cuidar do seu perfil.", ativo: true },
      { id: "equipe", nome: "Treinamento da equipe", desc: "Sua equipe gravando bons vídeos no celular.", ativo: true },
    ]},
    { grupo: "Ser encontrado", cor: "grafite", ico: "📍", itens: [
      { id: "trafego", nome: "Tráfego pago", desc: "Anúncios no Instagram e TikTok, com ajuste toda semana.", ativo: true },
      { id: "google", nome: "Google Meu Negócio", desc: "Perfil completo no Google Maps, com fotos e avaliações.", ativo: true },
      { id: "site", nome: "Site ou página de vendas", desc: "Uma página simples que transforma visita em contato.", ativo: true },
      { id: "parcerias", nome: "Parcerias e influenciadores", desc: "Collabs com criadores e negócios da sua região.", ativo: true },
    ]},
    { grupo: "Eventos", cor: "ferrugem", ico: "🤝", itens: [
      { id: "cobertura", nome: "Cobertura de eventos", desc: "Stories ao vivo e Reels depois do evento.", ativo: true },
      { id: "producao-evento", nome: "Produção de eventos", desc: "Do planejamento à execução, com a cara da sua marca.", ativo: true },
    ]},
  ];

  // "Você se reconhece?": cada frase aponta os serviços que resolvem (ids da lista SERVICOS)
  const DORES = [
    { txt: "Posto quando sobra tempo, sem frequência", resp: "Falta constância. Com calendário e conteúdo pronto, o perfil não para.", servicos: ["gestao", "roteiros"] },
    { txt: "Não sei o que postar", resp: "Falta um plano. Quando você sabe para quem fala, as ideias aparecem.", servicos: ["plano-redes", "roteiros"] },
    { txt: "Tenho seguidores, mas pouca gente compra", resp: "O conteúdo atrai, mas não convida. Dá para ajustar a mensagem e anunciar para quem compra.", servicos: ["plano-redes", "trafego"] },
    { txt: "Meus vídeos não engajam", resp: "Os primeiros segundos decidem tudo. Gancho, ritmo e edição fazem a pessoa ficar.", servicos: ["reels", "edicao"] },
    { txt: "Meu perfil não mostra o que eu faço de verdade", resp: "As pessoas compram o que veem. Fotos e posts com cara de marca mostram o seu valor.", servicos: ["fotos", "posts"] },
    { txt: "Quase ninguém me encontra", resp: "Antes de crescer, é preciso ser achado: Google, busca do Instagram e anúncio local.", servicos: ["google", "trafego"] },
    { txt: "Não tenho tempo pra cuidar disso", resp: "Esse é o trabalho da Kurió. Você aprova, eu faço o resto.", servicos: ["gestao"] },
    { txt: "Minha marca parece amadora", resp: "Uma identidade bem feita muda a primeira impressão em segundos.", servicos: ["identidade", "posts"] },
  ];

  /* =================================================== */

  const reduz = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const esc = (s) => String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const waLink = (texto) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`;

  // ---------- Monte o seu plano ----------
  const escolhidos = new Set();
  const nomeDe = {};
  const grid = document.getElementById("svc-grid");
  if (grid) {
    grid.innerHTML = SERVICOS.map((g, gi) => {
      const itens = g.itens.filter((i) => i.ativo !== false);
      if (!itens.length) return "";
      itens.forEach((i) => (nomeDe[i.id] = i.nome));
      return `
      <article class="svc taped c-${g.cor}" data-drop style="--d:${gi * 90}ms">
        <header class="svc-h"><span class="svc-ico" aria-hidden="true">${g.ico}</span><h3>${esc(g.grupo)}</h3></header>
        <ul class="svc-list">${itens.map((i) => `
          <li><button class="pick" type="button" aria-pressed="false" data-id="${esc(i.id)}">
            <span class="pick-box" aria-hidden="true"></span>
            <span class="pick-txt"><b>${esc(i.nome)}${i.novo ? ' <em class="tag-novo">novo</em>' : ""}</b><small>${esc(i.desc)}</small></span>
          </button>${i.link ? `<a class="svc-link" href="${esc(i.link[0])}">${esc(i.link[1])} →</a>` : ""}</li>`).join("")}
        </ul>
      </article>`;
    }).join("") + `
      <article class="svc svc-cta" data-drop style="--d:${SERVICOS.length * 90}ms">
        <p class="hand">não sabe por onde começar?</p>
        <h3>Começa pela análise grátis.</h3>
        <p>Eu olho o seu perfil e te digo qual serviço faz mais diferença agora.</p>
        <a class="btn btn-dark" href="#analise">Quero minha análise</a>
      </article>`;
  }

  const tray = document.getElementById("tray");
  const trayN = document.getElementById("tray-n");
  const trayLabel = document.getElementById("tray-label");
  const trayWa = document.getElementById("tray-wa");
  const pickedList = document.getElementById("picked-list");
  const listaTxt = () => [...escolhidos].map((id) => nomeDe[id]).join(", ");

  function atualizarEscolhas(bump) {
    const n = escolhidos.size;
    if (tray) {
      tray.hidden = n === 0;
      trayN.textContent = n;
      trayLabel.textContent = n === 1 ? "serviço escolhido" : "serviços escolhidos";
      trayWa.href = waLink(`Oi, Kurió! Vim pelo site e quero uma proposta para: ${listaTxt()}.`);
      if (bump && !reduz) { trayN.classList.remove("bump"); void trayN.offsetWidth; trayN.classList.add("bump"); }
    }
    if (pickedList) {
      pickedList.innerHTML = n
        ? [...escolhidos].map((id) => `<span class="chip">${esc(nomeDe[id])}</span>`).join("") + ' <a href="#servicos">editar</a>'
        : 'Nenhum escolhido ainda. <a href="#servicos">Escolher serviços</a>';
    }
  }
  grid && grid.addEventListener("click", (e) => {
    const b = e.target.closest(".pick");
    if (!b) return;
    const on = b.getAttribute("aria-pressed") !== "true";
    b.setAttribute("aria-pressed", String(on));
    on ? escolhidos.add(b.dataset.id) : escolhidos.delete(b.dataset.id);
    if (!reduz) { b.classList.remove("squash"); void b.offsetWidth; b.classList.add("squash"); }
    atualizarEscolhas(true);
  });
  // marcar/desmarcar um serviço por código
  function marcar(id, on) {
    const b = grid && grid.querySelector(`.pick[data-id="${id}"]`);
    if (!b) return;
    b.setAttribute("aria-pressed", String(on));
    on ? escolhidos.add(id) : escolhidos.delete(id);
  }

  // ---------- Você se reconhece? ----------
  const painList = document.getElementById("pain-list");
  const painOut = document.getElementById("pain-out");
  const dorMarcada = new Set();
  if (painList && painOut) {
    painList.innerHTML = DORES.map((d, i) => `<button class="pain" type="button" aria-pressed="false" data-i="${i}">${esc(d.txt)}</button>`).join("");
    const render = () => {
      if (!dorMarcada.size) { painOut.innerHTML = '<p class="pain-empty">Marque ao lado o que acontece com você. A resposta aparece aqui.</p>'; return; }
      const dores = [...dorMarcada].map((i) => DORES[i]);
      const ids = [...new Set(dores.flatMap((d) => d.servicos))].filter((id) => nomeDe[id]);
      painOut.innerHTML = `
        <ul class="pain-resp">${dores.map((d) => `<li>${esc(d.resp)}</li>`).join("")}</ul>
        <p class="pain-k">O que resolve isso</p>
        <p class="pain-chips">${ids.map((id) => `<span class="chip">${esc(nomeDe[id])}</span>`).join("")}</p>
        <div class="pain-ctas">
          <button class="btn btn-dark" type="button" id="pain-go" data-ids="${ids.join(",")}">Montar meu pacote com isso</button>
          <a class="btn btn-ghost" href="#analise">Pedir análise grátis</a>
        </div>`;
      if (!reduz) { painOut.classList.remove("flash"); void painOut.offsetWidth; painOut.classList.add("flash"); }
    };
    painList.addEventListener("click", (e) => {
      const b = e.target.closest(".pain");
      if (!b) return;
      const on = b.getAttribute("aria-pressed") !== "true";
      b.setAttribute("aria-pressed", String(on));
      on ? dorMarcada.add(+b.dataset.i) : dorMarcada.delete(+b.dataset.i);
      if (!reduz) { b.classList.remove("squash"); void b.offsetWidth; b.classList.add("squash"); }
      render();
    });
    painOut.addEventListener("click", (e) => {
      const go = e.target.closest("#pain-go");
      if (!go) return;
      go.dataset.ids.split(",").filter(Boolean).forEach((id) => marcar(id, true));
      atualizarEscolhas(true);
      document.getElementById("servicos").scrollIntoView({ behavior: reduz ? "auto" : "smooth" });
    });
  }

  // a bandeja some quando o formulário está na tela
  const leadSec = document.getElementById("analise");
  if (tray && leadSec) new IntersectionObserver(([e]) => tray.classList.toggle("away", e.isIntersecting), { threshold: 0.15 }).observe(leadSec);
  const clear = document.getElementById("tray-clear");
  clear && clear.addEventListener("click", () => {
    [...escolhidos].forEach((id) => marcar(id, false));
    atualizarEscolhas();
  });

  // ---------- Animações de entrada (fita, carimbo, cápsulas) ----------
  const entra = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("in");
      entra.unobserve(e.target);
    });
  }, { threshold: 0.18, rootMargin: "0px 0px -8% 0px" });
  // Vídeos dos bastidores: tocam só quando aparecem na tela.
  const vids = document.querySelectorAll(".strip video");
  if (vids.length && !reduz) {
    const vio = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.preload = "auto"; e.target.play().catch(() => {}); } else e.target.pause();
    }), { threshold: 0.3 });
    vids.forEach((v) => vio.observe(v));
  }

  // Home e logo: sempre voltam ao começo da página.
  document.querySelectorAll('a[href="#topo"]').forEach((a) =>
    a.addEventListener("click", (ev) => {
      ev.preventDefault();
      window.scrollTo({ top: 0, behavior: reduz ? "auto" : "smooth" });
      history.replaceState(null, "", location.pathname + location.search);
    })
  );

  // Frase final: separa as palavras para elas entrarem uma a uma.
  const ft = document.getElementById("final-title");
  if (ft) {
    ft.setAttribute("aria-label", ft.textContent.replace(/\s+/g, " ").trim());
    let n = 0;
    const partir = (no) => {
      [...no.childNodes].forEach((c) => {
        if (c.nodeType === 3) {
          const frag = document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach((t) => {
            if (!t) return;
            if (/^\s+$/.test(t)) { frag.append(t); return; }
            const w = document.createElement("span");
            w.className = "w"; w.textContent = t; w.setAttribute("aria-hidden", "true");
            w.style.setProperty("--i", n++);
            w.style.setProperty("--wr", (n % 2 ? 5 : -4) + "deg");
            frag.append(w);
          });
          c.replaceWith(frag);
        } else if (c.nodeType === 1 && c.classList.contains("scribble")) {
          partir(c);
        } else if (c.nodeType === 1 && c.classList.contains("final-cap")) {
          c.setAttribute("aria-hidden", "true");
        }
      });
    };
    partir(ft);
    ft.style.setProperty("--n", n);
  }
  const observar = () => document.querySelectorAll("[data-drop]:not(.in), .sec-head .capsule:not(.in), .stamp:not(.in), .trail:not(.in), #final-title:not(.in)").forEach((el) => entra.observe(el));
  observar();

  // faixa de fita acompanha a rolagem
  const band = document.querySelector(".tape-band");
  const strip = document.getElementById("strip");
  let tick = false;
  const onFrame = () => {
    tick = false;
    const vh = innerHeight;
    if (band) {
      const r = band.getBoundingClientRect();
      const p = Math.max(-1, Math.min(1, (r.top + r.height / 2 - vh / 2) / vh));
      band.style.setProperty("--band-r", (-2 + p * 2.2).toFixed(2) + "deg");
    }
    if (strip) {
      const r = strip.getBoundingClientRect();
      const p = (r.top + r.height / 2 - vh / 2) / vh;
      strip.style.setProperty("--strip-x", (p * 120).toFixed(1) + "px");
    }
  };
  if (!reduz) addEventListener("scroll", () => { if (!tick) { tick = true; requestAnimationFrame(onFrame); } }, { passive: true });
  onFrame();

  // menu com borda ao rolar
  const nav = document.querySelector(".nav");
  const onScroll = () => nav && nav.classList.toggle("scrolled", window.scrollY > 10);
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // ano no rodapé
  const ano = document.getElementById("ano");
  if (ano) ano.textContent = new Date().getFullYear();

  // ---------- Reels ----------
  // Se existir assets/data/reels.json (gerado pela automação do GitHub), mostra os Reels mais recentes.
  const reels = document.getElementById("reels");
  const montarReels = (lista) => {
    const cores = ["oliva", "mostarda", "ferrugem", "malva", "grafite"];
    const mais = reels.querySelector(".reel-more");
    reels.querySelectorAll("article.reel").forEach((a) => a.remove());
    lista.slice(0, 8).forEach((r, i) => {
      const code = String(r.shortcode || "").replace(/[^A-Za-z0-9_-]/g, "");
      if (!code) return;
      const a = document.createElement("article");
      a.className = "reel";
      a.innerHTML = `<p class="reel-tag"><span class="dot" style="--c:var(--${cores[i % cores.length]})"></span>${esc(r.titulo || "@kurio.soul")}</p>
        <div class="reel-frame"><iframe data-src="https://www.instagram.com/reel/${code}/embed" title="${esc(r.titulo || "Reels da Kurió")}" loading="lazy" scrolling="no"></iframe></div>
        <a class="reel-link" href="https://www.instagram.com/reel/${code}/" target="_blank" rel="noopener">ver no Instagram ↗</a>`;
      reels.insertBefore(a, mais);
    });
  };
  const carregarFrames = () => {
    const frames = reels.querySelectorAll(".reel-frame iframe[data-src]");
    if (!("IntersectionObserver" in window)) return frames.forEach((f) => (f.src = f.dataset.src));
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.src = e.target.dataset.src;
        e.target.removeAttribute("data-src");
        io.unobserve(e.target);
      });
    }, { rootMargin: "300px 600px" });
    frames.forEach((f) => io.observe(f));
  };
  if (reels) {
    fetch("assets/data/reels.json", { cache: "no-cache" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (d && Array.isArray(d.reels) && d.reels.length) montarReels(d.reels); })
      .catch(() => {})
      .finally(carregarFrames);
  }


  document.querySelectorAll("[data-scroll]").forEach((b) =>
    b.addEventListener("click", () => {
      const card = reels.querySelector(".reel");
      const step = card ? card.getBoundingClientRect().width + 22 : 360;
      reels.scrollBy({ left: step * Number(b.dataset.scroll), behavior: "smooth" });
    })
  );

  // ---------- Depoimentos ----------
  const tSec = document.getElementById("depoimentos");
  const tGrid = document.getElementById("t-grid");
  if (tSec && tGrid && DEPOIMENTOS.length) {
    tGrid.innerHTML = DEPOIMENTOS.map((d) => `
      <figure class="t-card taped${d.print ? " print" : ""}" data-fx="reveal">
        ${d.print ? `<img class="print" src="${esc(d.print)}" alt="Print do depoimento de ${esc(d.nome)}" loading="lazy">` : `<blockquote>${esc(d.texto)}</blockquote>`}
        <figcaption>${d.foto ? `<img src="${esc(d.foto)}" alt="" loading="lazy">` : ""}<div><b>${esc(d.nome)}</b><span>${esc(d.negocio)}</span></div></figcaption>
      </figure>`).join("");
    tSec.hidden = false;
    if (window.FX && FX.init) FX.init(tSec);
    observar();
  }

  // ---------- Formulário da análise grátis ----------
  const form = document.getElementById("lead-form");
  if (!form) return;
  const msg = form.querySelector(".form-msg");
  const tel = form.elements.whatsapp;
  const ig = form.elements.instagram;

  // máscara de telefone (11) 9 0000-0000
  tel.addEventListener("input", () => {
    let d = tel.value.replace(/\D/g, "").slice(0, 11);
    let out = d;
    if (d.length > 2) out = `(${d.slice(0, 2)}) ${d.slice(2)}`;
    if (d.length > 3) out = `(${d.slice(0, 2)}) ${d.slice(2, 3)} ${d.slice(3)}`;
    if (d.length > 7) out = `(${d.slice(0, 2)}) ${d.slice(2, 3)} ${d.slice(3, 7)}-${d.slice(7)}`;
    tel.value = out;
  });
  ig.addEventListener("blur", () => {
    const v = ig.value.trim().replace(/^https?:\/\/(www\.)?instagram\.com\//i, "").replace(/\/.*$/, "").replace(/^@+/, "");
    ig.value = v ? "@" + v : "";
  });

  form.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    msg.textContent = "";
    msg.className = "form-msg";

    const nome = form.elements.nome.value.trim();
    const insta = ig.value.trim();
    const fone = tel.value.replace(/\D/g, "");
    const seg = form.elements.segmento.value;
    const negocio = form.elements.negocio.value.trim();
    const servicos = listaTxt();
    const ok = form.elements.consentimento.checked;

    [form.elements.nome, ig, tel].forEach((i) => i.removeAttribute("aria-invalid"));
    let erro = "";
    if (!nome) { erro = "Me conta o seu nome."; form.elements.nome.setAttribute("aria-invalid", "true"); }
    else if (insta.length < 2) { erro = "Coloca o @ do Instagram do seu negócio."; ig.setAttribute("aria-invalid", "true"); }
    else if (fone.length < 10) { erro = "Confere o seu WhatsApp com DDD."; tel.setAttribute("aria-invalid", "true"); }
    else if (!ok) { erro = "Marca a autorização para eu poder te chamar no WhatsApp."; }
    if (erro) { msg.textContent = erro; msg.classList.add("err"); return; }

    const texto = `Oi, Kurió! Quero a análise grátis do meu Instagram.\n\nNome: ${nome}\nInstagram: ${insta}\nWhatsApp: ${tel.value}${negocio ? `\nNegócio: ${negocio}` : ""}${seg ? `\nTipo: ${seg}` : ""}${servicos ? `\nTenho interesse em: ${servicos}` : ""}`;
    const btn = form.querySelector("button[type=submit]");
    btn.disabled = true;
    btn.querySelector("span").textContent = "Enviando…";

    let gravou = false;
    if (LEADS_URL) {
      try {
        const body = new URLSearchParams({ nome, negocio, instagram: insta, whatsapp: tel.value, segmento: seg, servicos, origem: location.href });
        await fetch(LEADS_URL, { method: "POST", mode: "no-cors", body });
        gravou = true;
      } catch (e) { gravou = false; }
    }

    if (gravou) {
      form.innerHTML = `
        <div class="form-ok">
          <p class="hand">recebido!</p>
          <p class="form-k">Obrigada, ${esc(nome.split(" ")[0])}.</p>
          <p>Em breve eu te chamo no WhatsApp com a análise do ${esc(insta)}.</p>
          <a class="btn btn-dark" href="${waLink(texto)}" target="_blank" rel="noopener">Quer adiantar? Me chama no WhatsApp</a>
        </div>`;
    } else {
      // sem planilha configurada (ou falhou): segue pelo WhatsApp
      window.open(waLink(texto), "_blank", "noopener");
      btn.disabled = false;
      btn.querySelector("span").textContent = "Quero minha análise grátis";
      msg.textContent = "Abrimos o WhatsApp com seus dados. É só tocar em enviar.";
    }
  });
})();

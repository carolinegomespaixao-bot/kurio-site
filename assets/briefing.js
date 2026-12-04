// Briefing do "Um mês estratégico para o seu Instagram" (página briefing.html, fora do menu).
// Envia para o mesmo Apps Script dos leads (tipo=briefing). Se trocar a URL, troque também em assets/site.js.
(() => {
  const LEADS_URL = "https://script.google.com/macros/s/AKfycbyhki6Kt46lobOXLT9KYLfiKfod7_o0s3bb_HTM_II4_OFR4q0nZjrQFWXTQzbk1fgCNw/exec";
  const WHATSAPP = "5511982639723";
  const form = document.getElementById("brief-form");
  if (!form) return;
  const msg = form.querySelector(".form-msg");
  const tel = form.elements.whatsapp;
  const ig = form.elements.instagram;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  // e-mail vindo da página de obrigado da plataforma (?email=...)
  const q = new URLSearchParams(location.search);
  if (q.get("email")) form.elements.email.value = q.get("email");
  if (q.get("nome")) form.elements.nome.value = q.get("nome");

  // ?plano=edicao → "Estratégia + edição" (assinatura de R$ 450/mês): mostra as perguntas da edição
  const edicao = q.get("plano") === "edicao";
  if (edicao) {
    form.elements.plano.value = "Estratégia + edição";
    document.getElementById("brief-edicao").hidden = false;
    form.querySelector(".n-marca").textContent = "5";
    document.getElementById("brief-produto").textContent = "Um mês estratégico + edição dos seus vídeos";
    document.getElementById("brief-prazo").innerHTML = "O plano fica pronto em até <b>5 dias úteis</b> depois que você enviar. Na entrega, a gente combina a primeira leva de vídeos.";
  }

  tel.addEventListener("input", () => {
    const d = tel.value.replace(/\D/g, "").slice(0, 11);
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

  const MSG = {
    email: "Coloca o e-mail que você usou na compra.",
    nome: "Me conta o seu nome.",
    whatsapp: "Confere o seu WhatsApp com DDD.",
    negocio: "Qual é o nome do negócio?",
    instagram: "Coloca o @ do Instagram do negócio.",
    segmento: "Escolhe o tipo de negócio.",
    vende: "Me conta o que você vende.",
    publico: "Me conta quem mais compra de você.",
    diferencial: "Me conta por que as pessoas escolhem você.",
    objetivo: "Escolhe o que você mais quer neste mês.",
    frequencia: "Escolhe quantos posts por semana você consegue.",
    video: "Me conta como você se sente com vídeo.",
    aparece: "Escolhe quem pode aparecer nos vídeos.",
    tom: "Escolhe o jeito de falar do negócio.",
    dia_videos: "Escolhe o dia da semana para me mandar os vídeos.",
    postagem: "Me conta quem vai postar os Reels prontos.",
    consentimento: "Marca a autorização para eu usar as respostas no seu plano.",
  };

  form.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    msg.textContent = "";
    msg.className = "form-msg";
    form.querySelectorAll("[aria-invalid]").forEach((i) => i.removeAttribute("aria-invalid"));

    const dados = {};
    new FormData(form).forEach((v, k) => { dados[k] = String(v).trim(); });
    let erro = "", campo = null;
    for (const k of Object.keys(MSG)) {
      if (!edicao && (k === "dia_videos" || k === "postagem")) continue;
      const el = form.elements[k];
      let vazio = !dados[k];
      if (k === "whatsapp") vazio = (dados.whatsapp || "").replace(/\D/g, "").length < 10;
      if (k === "email") vazio = !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(dados.email || "");
      if (k === "instagram") vazio = (dados.instagram || "").length < 2;
      if (vazio) { erro = MSG[k]; campo = el; break; }
    }
    if (erro) {
      msg.textContent = erro; msg.classList.add("err");
      const alvo = campo && (campo.length ? campo[0] : campo);
      if (alvo && alvo.setAttribute) { alvo.setAttribute("aria-invalid", "true"); alvo.focus({ preventScroll: true }); alvo.scrollIntoView({ block: "center", behavior: "smooth" }); }
      return;
    }

    const btn = form.querySelector("button[type=submit]");
    btn.disabled = true;
    btn.querySelector("span").textContent = "Enviando…";
    delete dados.consentimento;
    let gravou = false;
    try {
      await fetch(LEADS_URL, { method: "POST", mode: "no-cors", body: new URLSearchParams({ tipo: "briefing", ...dados, origem: location.href }) });
      gravou = true;
    } catch (e) { gravou = false; }

    const primeiro = esc(dados.nome.split(" ")[0]);
    if (gravou) {
      form.innerHTML = `
        <div class="form-ok">
          <p class="hand">recebido!</p>
          <p class="form-k">Obrigada, ${primeiro}.</p>
          <p>Já vou olhar o ${esc(dados.instagram)}. O seu plano chega no seu WhatsApp em até 5 dias úteis.</p>
          <a class="btn btn-dark" href="./">Voltar para o site</a>
        </div>`;
      window.scrollTo({ top: form.getBoundingClientRect().top + scrollY - 120, behavior: "smooth" });
    } else {
      const texto = "Oi, Kurió! Comprei o Um mês estratégico (" + dados.plano + ") e tentei mandar o briefing pelo site, mas não foi. Meu e-mail da compra: " + dados.email;
      msg.innerHTML = `Não consegui enviar agora. <a href="https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}" target="_blank" rel="noopener">Me chama no WhatsApp</a> que a gente resolve.`;
      msg.classList.add("err");
      btn.disabled = false;
      btn.querySelector("span").textContent = "Enviar e começar meu plano";
    }
  });
})();

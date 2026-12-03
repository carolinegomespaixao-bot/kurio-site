/* =========================================================
   efeitos.js — biblioteca de efeitos para sites (sem dependências)
   Uso: <script src="efeitos.js" defer></script>
   Inicia sozinho no DOMContentLoaded. Para conteúdo inserido depois
   (React, Vue, AJAX): chame FX.init(elementoRaiz).
   Cada efeito respeita prefers-reduced-motion e pausa fora da tela.
   ========================================================= */
(function () {
  "use strict";

  const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = () => window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const cssVar = (el, name, fallback) => (getComputedStyle(el).getPropertyValue(name).trim() || fallback);
  const done = new WeakSet();

  /* ---------- helpers ---------- */

  // Observa entrada na tela e adiciona .is-in (uma vez, ou sempre com data-fx-repeat)
  const inObserver = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting) {
        e.target.classList.add("is-in");
        e.target.dispatchEvent(new CustomEvent("fx:in"));
        if (!e.target.hasAttribute("data-fx-repeat")) inObserver.unobserve(e.target);
      } else if (e.target.hasAttribute("data-fx-repeat")) {
        e.target.classList.remove("is-in");
      }
    }
  }, { threshold: 0.18, rootMargin: "0px 0px -6% 0px" });

  // Visibilidade para pausar animações caras (canvas, rAF)
  function onVisible(el, cb) {
    const io = new IntersectionObserver(([e]) => cb(e.isIntersecting), { rootMargin: "100px" });
    io.observe(el);
    return io;
  }

  // Divide texto em palavras (.fx-word) e/ou letras (.fx-char), preservando acessibilidade
  function split(el, mode) {
    if (el.dataset.fxSplit) return;
    const text = el.textContent;
    el.dataset.fxSplit = mode;
    el.setAttribute("aria-label", text.trim());
    el.textContent = "";
    let i = 0;
    const words = text.trim().split(/(\s+)/);
    for (const w of words) {
      if (/^\s+$/.test(w)) { el.appendChild(document.createTextNode(" ")); continue; }
      const word = document.createElement("span");
      word.className = "fx-word";
      word.setAttribute("aria-hidden", "true");
      if (mode === "words") {
        word.textContent = w;
        word.style.setProperty("--fx-i", i++);
      } else {
        for (const ch of w) {
          const c = document.createElement("span");
          c.className = "fx-char";
          c.textContent = ch;
          c.style.setProperty("--fx-i", i++);
          if (mode === "chars-mask") {
            const m = document.createElement("span");
            m.className = "fx-mask";
            m.appendChild(c);
            word.appendChild(m);
          } else word.appendChild(c);
        }
      }
      el.appendChild(word);
    }
  }

  // Loop de rolagem único compartilhado (um rAF para todos os efeitos de scroll)
  const scrollTasks = new Set();
  let ticking = false;
  function runScroll() {
    ticking = false;
    for (const t of scrollTasks) t();
  }
  function requestScroll() {
    if (!ticking) { ticking = true; requestAnimationFrame(runScroll); }
  }
  window.addEventListener("scroll", requestScroll, { passive: true });
  window.addEventListener("resize", requestScroll);

  // Progresso 0→1 de um elemento alto atravessando a tela
  function stickyProgress(el) {
    const r = el.getBoundingClientRect();
    const total = r.height - window.innerHeight;
    return total > 0 ? clamp(-r.top / total, 0, 1) : 0;
  }
  // Progresso 0→1 de um elemento passando pela tela (entra embaixo → sai em cima)
  function passProgress(el, start = 1, end = 0.25) {
    const r = el.getBoundingClientRect();
    const vh = window.innerHeight;
    return clamp((vh * start - r.top) / (vh * (start - end)), 0, 1);
  }

  /* =========================================================
     EFEITOS
     ========================================================= */
  const FX = {};

  /* ----- TEXTO ----- */
  FX.words = (el) => { split(el, "words"); inObserver.observe(el); };
  FX.cut = (el) => { split(el, "chars-mask"); inObserver.observe(el); };
  FX.underline = (el) => inObserver.observe(el);

  FX.rotate = (el) => {
    const items = [...el.children];
    if (items.length < 2) return;
    let idx = 0;
    items[0].classList.add("is-active");
    el.setAttribute("aria-live", "polite");
    const fit = () => { el.style.width = items[idx].offsetWidth + "px"; };
    fit();
    if (document.fonts) document.fonts.ready.then(fit);
    window.addEventListener("resize", fit);
    if (reduced()) return;
    const ms = +(el.dataset.fxInterval || 2200);
    let timer;
    const step = () => {
      const cur = items[idx];
      idx = (idx + 1) % items.length;
      const nxt = items[idx];
      cur.classList.remove("is-active");
      cur.classList.add("is-leaving");
      nxt.classList.remove("is-leaving");
      nxt.classList.add("is-active");
      fit();
      setTimeout(() => cur.classList.remove("is-leaving"), 700);
    };
    onVisible(el, (v) => { clearInterval(timer); if (v) timer = setInterval(step, ms); });
  };

  FX.scramble = (el) => {
    const final = el.textContent;
    const glyphs = el.dataset.fxGlyphs || "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+=?";
    el.setAttribute("aria-label", final);
    let raf;
    const play = () => {
      if (reduced()) return;
      cancelAnimationFrame(raf);
      const start = performance.now();
      const dur = +(el.dataset.fxDuration || 900);
      const frame = (now) => {
        const p = clamp((now - start) / dur, 0, 1);
        let out = "";
        for (let i = 0; i < final.length; i++) {
          const ch = final[i];
          if (ch === " " || i / final.length < p) out += ch;
          else out += glyphs[(Math.random() * glyphs.length) | 0];
        }
        el.textContent = out;
        if (p < 1) raf = requestAnimationFrame(frame);
      };
      raf = requestAnimationFrame(frame);
    };
    el.addEventListener("fx:in", play);
    if (el.dataset.fxTrigger !== "view") el.addEventListener("mouseenter", play);
    inObserver.observe(el);
  };

  FX["scroll-fill"] = (el) => {
    split(el, "words");
    const words = [...el.querySelectorAll(".fx-word")];
    if (reduced()) return;
    scrollTasks.add(() => {
      const p = passProgress(el, 0.85, 0.15) * words.length;
      words.forEach((w, i) => w.style.setProperty("--p", clamp(p - i, 0, 1)));
    });
    requestScroll();
  };

  FX.proximity = (el) => {
    split(el, "chars");
    if (reduced() || !finePointer()) return;
    const chars = [...el.querySelectorAll(".fx-char")];
    const radius = +(el.dataset.fxRadius || 140);
    const max = +(el.dataset.fxScale || 1.5);
    let raf;
    window.addEventListener("pointermove", (e) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        for (const c of chars) {
          const r = c.getBoundingClientRect();
          const d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
          const t = clamp(1 - d / radius, 0, 1);
          c.style.setProperty("--s", (1 + (max - 1) * t * t).toFixed(3));
        }
      });
    }, { passive: true });
  };

  /* ----- ROLAGEM ----- */
  FX.reveal = (el) => {
    // escalona irmãos automaticamente
    if (!el.style.getPropertyValue("--fx-i")) {
      const sibs = [...el.parentElement.children].filter((s) => s.dataset.fx === "reveal");
      el.style.setProperty("--fx-i", sibs.indexOf(el));
    }
    inObserver.observe(el);
  };

  FX.fan = (el) => {
    const kids = [...el.children];
    el.style.setProperty("--fx-n", kids.length);
    kids.forEach((k, i) => k.style.setProperty("--fx-i", i));
    inObserver.observe(el);
  };

  FX.expand = (el) => {
    const media = el.querySelector(".fx-expand-media");
    if (!media || reduced()) return;
    scrollTasks.add(() => {
      const p = stickyProgress(el);
      media.style.setProperty("--p", (1 - Math.pow(1 - clamp(p * 1.4, 0, 1), 3)).toFixed(4));
      el.style.setProperty("--p", p.toFixed(4));
    });
    requestScroll();
  };

  FX.horizontal = (el) => {
    const track = el.querySelector(".fx-h-track");
    if (!track || reduced()) return;
    const size = () => { el.style.height = (track.scrollWidth - window.innerWidth + window.innerHeight) + "px"; };
    size();
    window.addEventListener("resize", size);
    new ResizeObserver(size).observe(track);
    scrollTasks.add(() => {
      const p = stickyProgress(el);
      track.style.transform = `translate3d(${-p * (track.scrollWidth - window.innerWidth)}px,0,0)`;
    });
    requestScroll();
  };

  FX.iris = (el) => {
    if (reduced()) return;
    scrollTasks.add(() => el.style.setProperty("--p", passProgress(el, 1, 0.3).toFixed(4)));
    requestScroll();
  };

  FX.parallax = (el) => {
    if (reduced()) return;
    const layers = [...el.querySelectorAll("[data-fx-speed]")];
    scrollTasks.add(() => {
      const r = el.getBoundingClientRect();
      const center = r.top + r.height / 2 - window.innerHeight / 2;
      for (const l of layers) l.style.transform = `translate3d(0,${(-center * +l.dataset.fxSpeed).toFixed(1)}px,0)`;
    });
    requestScroll();
  };

  FX.progress = (el) => {
    scrollTasks.add(() => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      el.style.setProperty("--p", h > 0 ? (window.scrollY / h).toFixed(4) : 0);
    });
    requestScroll();
  };

  /* ----- INTERAÇÃO ----- */
  function trackPointer(el, area = el) {
    area.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", e.clientX - r.left + "px");
      el.style.setProperty("--my", e.clientY - r.top + "px");
    }, { passive: true });
  }
  FX.grid = (el) => { if (finePointer()) trackPointer(el); };
  FX.spotlight = (el) => {
    // um grupo de cartões: o holofote acompanha o mouse em todos ao mesmo tempo
    const group = el.closest("[data-fx-group]") || el;
    if (finePointer()) trackPointer(el, group);
  };

  FX.tilt = (el) => {
    if (reduced() || !finePointer()) return;
    const max = +(el.dataset.fxMax || 10);
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      el.classList.add("is-hover");
      el.style.setProperty("--ry", ((x - 0.5) * 2 * max).toFixed(2) + "deg");
      el.style.setProperty("--rx", ((0.5 - y) * 2 * max).toFixed(2) + "deg");
      el.style.setProperty("--gx", x * 100 + "%");
      el.style.setProperty("--gy", y * 100 + "%");
    });
    el.addEventListener("pointerleave", () => {
      el.classList.remove("is-hover");
      el.style.setProperty("--rx", "0deg");
      el.style.setProperty("--ry", "0deg");
    });
  };

  FX.magnetic = (el) => {
    if (reduced() || !finePointer()) return;
    const strength = +(el.dataset.fxStrength || 0.35);
    const inner = el.firstElementChild;
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      el.style.transform = `translate(${dx * strength}px,${dy * strength}px)`;
      if (inner) inner.style.transform = `translate(${dx * strength * 0.4}px,${dy * strength * 0.4}px)`;
    });
    el.addEventListener("pointerleave", () => {
      el.style.transform = "";
      if (inner) inner.style.transform = "";
    });
  };

  FX.marquee = (el) => {
    if (el.querySelector(".fx-marquee-track")) return;
    const track = document.createElement("div");
    track.className = "fx-marquee-track";
    while (el.firstChild) track.appendChild(el.firstChild);
    el.appendChild(track);
    const clone = track.cloneNode(true);
    clone.setAttribute("aria-hidden", "true");
    el.appendChild(clone);
    if (el.dataset.fxSpeed) el.style.setProperty("--fx-speed", el.dataset.fxSpeed);
  };

  FX.cursor = () => {
    if (reduced() || !finePointer() || document.querySelector(".fx-cursor")) return;
    const ring = document.createElement("div"); ring.className = "fx-cursor";
    const dot = document.createElement("div"); dot.className = "fx-cursor-dot";
    document.body.append(ring, dot);
    let x = innerWidth / 2, y = innerHeight / 2, rx = x, ry = y;
    window.addEventListener("pointermove", (e) => {
      x = e.clientX; y = e.clientY;
      dot.style.transform = `translate(${x}px,${y}px)`;
      ring.classList.toggle("is-hover", !!e.target.closest("a,button,[data-fx-hover]"));
    }, { passive: true });
    const loop = () => {
      rx = lerp(rx, x, 0.16); ry = lerp(ry, y, 0.16);
      ring.style.transform = `translate(${rx}px,${ry}px)`;
      requestAnimationFrame(loop);
    };
    loop();
  };

  /* ----- GALERIAS ----- */
  FX.ring = (el) => {
    const ring = document.createElement("div");
    ring.className = "fx-ring";
    const kids = [...el.children];
    kids.forEach((k, i) => { k.style.setProperty("--fx-i", i); ring.appendChild(k); });
    ring.style.setProperty("--fx-n", kids.length);
    el.appendChild(ring);
    let angle = 0, vel = reduced() ? 0 : 0.12, dragging = false, lastX = 0, running = false;
    const auto = reduced() ? 0 : 0.12;
    const loop = () => {
      if (!running) return;
      if (!dragging) { vel = lerp(vel, auto, 0.02); angle += vel; }
      ring.style.transform = `rotateY(${angle}deg)`;
      requestAnimationFrame(loop);
    };
    onVisible(el, (v) => { running = v; if (v) requestAnimationFrame(loop); });
    el.addEventListener("pointerdown", (e) => { dragging = true; lastX = e.clientX; el.setPointerCapture(e.pointerId); el.style.cursor = "grabbing"; });
    el.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastX; lastX = e.clientX;
      vel = dx * 0.25; angle += vel;
      if (!running) ring.style.transform = `rotateY(${angle}deg)`;
    });
    const up = () => { dragging = false; el.style.cursor = ""; };
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
  };

  /* ----- FUNDOS EM CANVAS ----- */
  function makeCanvas(el) {
    const c = document.createElement("canvas");
    c.className = "fx-canvas";
    c.setAttribute("aria-hidden", "true");
    el.prepend(c);
    return c;
  }
  function hexToRgb(hex) {
    const probe = document.createElement("span");
    probe.style.color = hex;
    document.body.appendChild(probe);
    const m = getComputedStyle(probe).color.match(/[\d.]+/g) || [0, 0, 0];
    probe.remove();
    return m.slice(0, 3).map((n) => +n / 255);
  }

  // Shader WebGL — presets: silk (seda fluida), mesh (gradiente líquido), waves (linhas de luz)
  FX.shader = (el) => {
    const canvas = makeCanvas(el);
    const gl = canvas.getContext("webgl", { premultipliedAlpha: false, antialias: false });
    if (!gl) { el.dataset.fx = "aurora"; return; } // fallback CSS
    const preset = { silk: 0, mesh: 1, waves: 2 }[el.dataset.fxPreset || "silk"] ?? 0;
    const vs = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
    const fs = `precision highp float;
uniform vec2 r;uniform float t;uniform vec3 c1,c2,c3,bg;uniform int mode;uniform vec2 m;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}
void main(){
  vec2 uv=gl_FragCoord.xy/r;vec2 p=(gl_FragCoord.xy-.5*r)/r.y;
  vec3 col;
  if(mode==0){
    vec2 q=vec2(fbm(p*1.6+t*.05),fbm(p*1.6-t*.04+3.1));
    vec2 w=vec2(fbm(p*1.2+q*2.2+t*.06+1.7),fbm(p*1.2+q*2.2-t*.05+8.3));
    float f=fbm(p*1.4+w*2.5+(m-.5)*.4);
    float folds=sin(f*14.+w.x*6.-t*.4)*.5+.5;
    col=mix(bg,c1,smoothstep(.25,.85,f));
    col=mix(col,c2,smoothstep(.45,.95,w.y)*.75);
    col+=c3*pow(folds,8.)*.35*f;
  } else if(mode==1){
    vec2 q=p+vec2(sin(t*.13+p.y*2.),cos(t*.11+p.x*2.))*.35;
    float a=fbm(q*1.1+t*.03),b=fbm(q*1.3-t*.04+5.);
    col=mix(bg,c1,smoothstep(.2,.8,a));
    col=mix(col,c2,smoothstep(.35,.85,b)*.85);
    col=mix(col,c3,smoothstep(.55,.95,a*b*1.8)*.7);
  } else {
    col=bg;
    for(int i=0;i<6;i++){float fi=float(i);
      float y=.5+.18*sin(uv.x*(3.+fi*.7)+t*(.3+fi*.07)+fi*1.3)+.08*fbm(vec2(uv.x*3.,t*.2+fi));
      float d=abs(uv.y-y);
      vec3 c=mix(c1,c2,fi/5.);c=mix(c,c3,.5+.5*sin(t*.2+fi));
      col+=c*(.0025/(d+.002))*.55;}
  }
  col+=(h(gl_FragCoord.xy+t)-.5)*.035;
  gl_FragColor=vec4(col,1.);
}`;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { canvas.remove(); el.dataset.fx = "aurora"; return; }
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = (n) => gl.getUniformLocation(prog, n);
    const setColors = () => {
      gl.uniform3fv(U("c1"), hexToRgb(cssVar(el, "--fx-accent", "#7c5cff")));
      gl.uniform3fv(U("c2"), hexToRgb(cssVar(el, "--fx-accent-2", "#22d3ee")));
      gl.uniform3fv(U("c3"), hexToRgb(cssVar(el, "--fx-accent-3", "#f472b6")));
      gl.uniform3fv(U("bg"), hexToRgb(cssVar(el, "--fx-bg", "#07070c")));
    };
    setColors();
    gl.uniform1i(U("mode"), preset);
    const scale = Math.min(window.devicePixelRatio || 1, 1.5) * +(el.dataset.fxQuality || 0.6);
    const resize = () => {
      canvas.width = Math.max(1, el.clientWidth * scale | 0);
      canvas.height = Math.max(1, el.clientHeight * scale | 0);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(U("r"), canvas.width, canvas.height);
    };
    new ResizeObserver(resize).observe(el);
    resize();
    let mx = 0.5, my = 0.5, tmx = 0.5, tmy = 0.5;
    el.addEventListener("pointermove", (e) => { const r = el.getBoundingClientRect(); tmx = (e.clientX - r.left) / r.width; tmy = 1 - (e.clientY - r.top) / r.height; }, { passive: true });
    const speed = +(el.dataset.fxSpeed || 1);
    let running = false, t0 = performance.now() - 20000;
    const draw = (now) => {
      mx = lerp(mx, tmx, 0.04); my = lerp(my, tmy, 0.04);
      gl.uniform1f(U("t"), ((now - t0) / 1000) * speed);
      gl.uniform2f(U("m"), mx, my);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (running) requestAnimationFrame(draw);
    };
    if (reduced()) { requestAnimationFrame(draw); return; } // um quadro estático
    onVisible(el, (v) => { const was = running; running = v; if (v && !was) requestAnimationFrame(draw); });
    el.fxRefresh = setColors;
  };

  // Esfera / onda / anel de partículas 3D que reage ao mouse
  FX.particles = (el) => {
    const canvas = makeCanvas(el);
    const ctx = canvas.getContext("2d");
    const shape = el.dataset.fxShape || "sphere";
    const N = +(el.dataset.fxCount || (innerWidth < 700 ? 1400 : 2200));
    const pts = [];
    for (let i = 0; i < N; i++) {
      let x, y, z;
      if (shape === "wave") {
        const gx = (i % 60) / 59 - 0.5, gz = Math.floor(i / 60) / (N / 60) - 0.5;
        x = gx * 2.6; z = gz * 2.6; y = 0;
      } else if (shape === "ring") {
        const a = Math.random() * Math.PI * 2, b = Math.random() * Math.PI * 2, R = 0.9, rr = 0.28 * Math.sqrt(Math.random());
        x = (R + rr * Math.cos(b)) * Math.cos(a); z = (R + rr * Math.cos(b)) * Math.sin(a); y = rr * Math.sin(b);
      } else {
        const phi = Math.acos(1 - 2 * (i + 0.5) / N), th = Math.PI * (1 + Math.sqrt(5)) * i;
        x = Math.cos(th) * Math.sin(phi); y = Math.sin(th) * Math.sin(phi); z = Math.cos(phi);
      }
      pts.push({ x, y, z, ox: x, oy: y, oz: z, s: Math.random() });
    }
    let W = 0, H = 0, dpr = Math.min(devicePixelRatio || 1, 2);
    const resize = () => { W = el.clientWidth; H = el.clientHeight; canvas.width = W * dpr; canvas.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    new ResizeObserver(resize).observe(el);
    resize();
    const c1 = cssVar(el, "--fx-accent", "#7c5cff"), c2 = cssVar(el, "--fx-accent-2", "#22d3ee");
    let mx = 0, my = 0, tmx = 0, tmy = 0, px = -9999, py = -9999;
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      px = e.clientX - r.left; py = e.clientY - r.top;
      tmx = (px / W - 0.5) * 2; tmy = (py / H - 0.5) * 2;
    }, { passive: true });
    el.addEventListener("pointerleave", () => { px = py = -9999; tmx = tmy = 0; });
    let running = false, t = 0;
    const frame = () => {
      t += reduced() ? 0 : 0.006;
      mx = lerp(mx, tmx, 0.05); my = lerp(my, tmy, 0.05);
      ctx.clearRect(0, 0, W, H);
      const ry = t * 0.9 + mx * 0.6, rx = (shape === "wave" ? 0.9 : 0.25) + my * 0.4;
      const cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx);
      const R = Math.min(W, H) * (shape === "wave" ? 0.42 : 0.36);
      const ccx = W * +(el.dataset.fxX || 0.5), ccy = H * +(el.dataset.fxY || 0.5);
      for (const p of pts) {
        let x = p.ox, y = p.oy, z = p.oz;
        if (shape === "wave") y = Math.sin(x * 3 + t * 6) * 0.12 + Math.cos(z * 4 + t * 5) * 0.1;
        else { const k = 1 + Math.sin(t * 3 + p.s * 6.28) * 0.02; x *= k; y *= k; z *= k; }
        let X = x * cy - z * sy, Z = x * sy + z * cy;
        let Y = y * cx - Z * sx; Z = y * sx + Z * cx;
        const persp = 2.2 / (2.2 + Z);
        let sxp = ccx + X * R * persp, syp = ccy + Y * R * persp;
        const dx = sxp - px, dy = syp - py, d = Math.hypot(dx, dy);
        if (d < 110) { const f = (1 - d / 110) * 28; sxp += (dx / d) * f; syp += (dy / d) * f; }
        const depth = clamp((1 - Z) / 2, 0, 1);
        ctx.globalAlpha = 0.18 + depth * 0.8;
        ctx.fillStyle = p.s > 0.5 ? c1 : c2;
        const size = (0.6 + depth * 1.6) * persp;
        ctx.fillRect(sxp - size / 2, syp - size / 2, size, size);
      }
      ctx.globalAlpha = 1;
      if (running) requestAnimationFrame(frame);
    };
    if (reduced()) { requestAnimationFrame(frame); return; }
    onVisible(el, (v) => { const was = running; running = v; if (v && !was) requestAnimationFrame(frame); });
  };

  // Linhas fluindo em SVG (background-paths)
  FX.paths = (el) => {
    const NS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "fx-canvas");
    svg.setAttribute("viewBox", "0 0 696 316");
    svg.setAttribute("preserveAspectRatio", "xMidYMid slice");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("fill", "none");
    const n = +(el.dataset.fxCount || 28);
    for (const dir of [1, -1]) {
      for (let i = 0; i < n; i++) {
        const k = i / (n - 1);
        const y0 = 316 * (dir > 0 ? 0.15 + k * 0.75 : 0.9 - k * 0.75);
        const amp = 60 + k * 90;
        const y1 = y0 + amp * dir, y2 = y0 - amp * 0.8 * dir, y3 = y0 + 40 * dir;
        const d = `M-40 ${y0.toFixed(1)}C180 ${y1.toFixed(1)} 460 ${y2.toFixed(1)} 740 ${y3.toFixed(1)}`;
        const path = document.createElementNS(NS, "path");
        path.setAttribute("d", d);
        path.setAttribute("stroke", "currentColor");
        path.setAttribute("stroke-width", (0.5 + k * 0.9).toFixed(2));
        path.setAttribute("stroke-opacity", (0.1 + k * 0.35).toFixed(3));
        path.setAttribute("pathLength", "1");
        if (!reduced()) {
          path.style.strokeDasharray = "0.55 0.45";
          path.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: -0 }], { duration: 9000 + Math.random() * 9000, iterations: Infinity, delay: -Math.random() * 9000 });
        }
        svg.appendChild(path);
      }
    }
    el.prepend(svg);
  };

  /* =========================================================
     INICIALIZAÇÃO
     ========================================================= */
  function init(root = document) {
    const nodes = root.querySelectorAll ? [...root.querySelectorAll("[data-fx]")] : [];
    if (root.dataset && root.dataset.fx) nodes.unshift(root);
    for (const el of nodes) {
      if (done.has(el)) continue;
      const fn = FX[el.dataset.fx];
      done.add(el);
      if (fn) { try { fn(el); } catch (err) { console.warn("[efeitos] falhou:", el.dataset.fx, err); } }
    }
    if (document.body && document.body.hasAttribute("data-fx-cursor")) FX.cursor();
  }

  window.FX = { init, effects: FX, split };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => init());
  else init();
})();

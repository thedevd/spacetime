(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  $("#year").textContent = new Date().getFullYear();

  /* ---------- Starfield + energy streaks ---------- */
  const sky = $("#starfield");
  const ctx = sky.getContext("2d");
  let W, H, stars = [], streaks = [];
  const DPR = Math.min(window.devicePixelRatio || 1, 2);
  function resizeSky() {
    W = sky.width = innerWidth * DPR;
    H = sky.height = innerHeight * DPR;
    sky.style.width = innerWidth + "px";
    sky.style.height = innerHeight + "px";
    const n = Math.min(220, Math.floor((innerWidth * innerHeight) / 7000));
    stars = Array.from({ length: n }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      r: (Math.random() * 1.3 + 0.2) * DPR, a: Math.random(), s: Math.random() * 0.02 + 0.003,
      z: Math.random() * 0.6 + 0.2,
    }));
  }
  function spawnStreak() {
    const colors = ["0,245,212", "58,134,255", "155,93,229"];
    streaks.push({
      x: Math.random() * W * 1.2, y: -20, len: (Math.random() * 120 + 80) * DPR,
      v: (Math.random() * 6 + 6) * DPR, c: colors[(Math.random() * 3) | 0], life: 1,
    });
  }
  let scrollY = 0;
  function drawSky() {
    ctx.clearRect(0, 0, W, H);
    for (const s of stars) {
      s.a += s.s;
      const alpha = 0.35 + Math.abs(Math.sin(s.a)) * 0.65;
      const y = (s.y - scrollY * s.z * DPR * 0.3) % H;
      ctx.beginPath();
      ctx.arc(s.x, y < 0 ? y + H : y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(220,230,255,${alpha * 0.8})`;
      ctx.fill();
    }
    if (Math.random() < 0.012) spawnStreak();
    streaks = streaks.filter((st) => st.life > 0 && st.y < H + 200);
    for (const st of streaks) {
      st.x -= st.v * 0.6; st.y += st.v; st.life -= 0.008;
      const g = ctx.createLinearGradient(st.x, st.y, st.x + st.len * 0.6, st.y - st.len);
      g.addColorStop(0, `rgba(${st.c},${st.life})`);
      g.addColorStop(1, `rgba(${st.c},0)`);
      ctx.strokeStyle = g; ctx.lineWidth = 1.6 * DPR;
      ctx.beginPath(); ctx.moveTo(st.x, st.y); ctx.lineTo(st.x + st.len * 0.6, st.y - st.len); ctx.stroke();
    }
    if (!reduceMotion) requestAnimationFrame(drawSky);
  }
  resizeSky();
  addEventListener("resize", resizeSky);
  drawSky();

  /* ---------- Cursor glow ---------- */
  const glow = $(".cursor-glow");
  if (matchMedia("(pointer:fine)").matches) {
    addEventListener("pointermove", (e) => { glow.style.left = e.clientX + "px"; glow.style.top = e.clientY + "px"; });
  } else glow.remove();

  /* ---------- Nav ---------- */
  const nav = $("#nav"), burger = $("#burger"), links = $("#navLinks");
  addEventListener("scroll", () => {
    scrollY = window.scrollY;
    nav.classList.toggle("scrolled", scrollY > 30);
  }, { passive: true });
  burger.addEventListener("click", () => {
    const open = links.classList.toggle("open");
    burger.classList.toggle("open", open);
    burger.setAttribute("aria-expanded", open);
  });
  $$("a", links).forEach((a) => a.addEventListener("click", () => {
    links.classList.remove("open"); burger.classList.remove("open"); burger.setAttribute("aria-expanded", false);
  }));
  const sections = $$("main section[id]");
  const spyParent = { intelligence: "energy", approach: "roadmap" };
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) {
        const targetId = spyParent[en.target.id] || en.target.id;
        $$(".nav-links a").forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + targetId));
      }
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  sections.forEach((s) => spy.observe(s));

  /* ---------- Reveal on scroll ---------- */
  const revealer = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) {
        en.target.classList.add("in");
        revealer.unobserve(en.target);
      }
    });
  }, { threshold: 0.12 });
  $$(".reveal").forEach((el) => {
    const sibs = [...el.parentElement.children].filter((c) => c.classList.contains("reveal"));
    el.style.transitionDelay = Math.min(sibs.indexOf(el) * 90, 450) + "ms";
    revealer.observe(el);
  });

  /* ---------- Tilt + spotlight cards ---------- */
  $$(".tilt").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      card.style.setProperty("--mx", x * 100 + "%");
      card.style.setProperty("--my", y * 100 + "%");
      card.style.transform = `perspective(900px) rotateY(${(x - 0.5) * 10}deg) rotateX(${(0.5 - y) * 10}deg) translateY(-4px)`;
    });
    card.addEventListener("pointerleave", () => (card.style.transform = ""));
  });

  /* ---------- Product tabs ---------- */
  const products = {
    ac: {
      tag: "Homes · Workplaces · Destinations", title: "AC Charging", screen: "AC", h: 280, y: 40,
      desc: "Wall and pedestal-mount AC charging designed for everyday electric mobility — with smart scheduling, user authentication and load management for homes, offices, hospitality and residential communities.",
      specs: [["Typical use", "Overnight & long-dwell"], ["Mounting", "Wall or pedestal"], ["Smart features", "Scheduling · Access control"], ["Connectivity", "Networked & app-ready"]],
    },
    dc: {
      tag: "Commercial · Fleets · Public", title: "DC Fast Charging", screen: "DC", h: 310, y: 20,
      desc: "DC fast charging for locations where time matters — commercial sites, fleet depots and public charging points — built around efficient power electronics and remote monitoring.",
      specs: [["Typical use", "Fast top-ups & fleets"], ["Connectors", "Standard EV connectors"], ["Core technology", "Power electronics"], ["Management", "Remote monitoring"]],
    },
    solutions: {
      tag: "End-to-end · Integrated", title: "Charging Solutions", screen: "⚡", h: 250, y: 70,
      desc: "Complete charging solutions that go beyond the charger: site assessment, system design, installation and commissioning, ongoing support — and readiness to integrate solar and energy storage.",
      specs: [["Planning", "Site & load assessment"], ["Delivery", "Installation & commissioning"], ["Support", "Maintenance & technical help"], ["Future-ready", "Solar & storage integration"]],
    },
  };
  const tabs = $$(".tab"), indicator = $(".tab-indicator"), info = $(".product-info");
  function moveIndicator(t) { indicator.style.left = t.offsetLeft + "px"; indicator.style.width = t.offsetWidth + "px"; }
  function renderProduct(key, animate = true) {
    const p = products[key];
    const apply = () => {
      $("#pTag").textContent = p.tag; $("#pTitle").textContent = p.title; $("#pDesc").textContent = p.desc;
      $("#pSpecs").innerHTML = p.specs.map(([k, v]) => `<div class="spec"><small>${k}</small><b>${v}</b></div>`).join("");
      $("#pScreen").textContent = p.screen;
      const body = $("#pBody"); body.setAttribute("height", p.h); body.setAttribute("y", p.y);
      info.classList.remove("swap");
    };
    if (animate) { info.classList.add("swap"); setTimeout(apply, 250); } else apply();
  }
  tabs.forEach((t) => t.addEventListener("click", () => {
    tabs.forEach((x) => { x.classList.toggle("active", x === t); x.setAttribute("aria-selected", x === t); });
    moveIndicator(t); renderProduct(t.dataset.tab);
  }));
  renderProduct("ac", false);
  const placeIndicator = () => moveIndicator($(".tab.active"));
  addEventListener("resize", placeIndicator);
  document.fonts?.ready.then(placeIndicator);
  placeIndicator();

  /* ---------- Simulated concept values (illustrative only) ---------- */
  const live = {
    ev: [30, 55, 0], solar: [24, 44, 0], soc: [55, 80, 0], grid: [4, 16, 0],
  };
  setInterval(() => {
    $$("[data-live]").forEach((el) => {
      const [min, max, dec] = live[el.dataset.live];
      const cur = parseFloat(el.textContent) || min;
      const next = Math.max(min, Math.min(max, cur + (Math.random() - 0.45) * (max - min) * 0.12));
      el.textContent = next.toFixed(dec);
    });
  }, 1800);

  /* ---------- Load chart (canvas) ---------- */
  const chart = $("#loadChart"), cctx = chart.getContext("2d");
  const pts = 48;
  const series = {
    solar: Array.from({ length: pts }, (_, i) => Math.max(0, Math.sin(((i - 12) / 24) * Math.PI)) * 0.55),
    grid: Array.from({ length: pts }, (_, i) => 0.18 + 0.12 * Math.sin(i / 5) + (i > 34 && i < 44 ? 0.2 : 0)),
    batt: Array.from({ length: pts }, (_, i) => (i > 34 && i < 44 ? 0.22 : 0.05) + 0.03 * Math.cos(i / 3)),
  };
  let progress = 0, chartStarted = false;
  function drawChart() {
    const w = (chart.width = chart.clientWidth * DPR), h = (chart.height = 220 * DPR);
    cctx.clearRect(0, 0, w, h);
    cctx.strokeStyle = "rgba(255,255,255,.06)"; cctx.lineWidth = 1;
    for (let i = 1; i < 5; i++) { const y = (h / 5) * i; cctx.beginPath(); cctx.moveTo(0, y); cctx.lineTo(w, y); cctx.stroke(); }
    const n = Math.max(2, Math.floor(pts * progress));
    const X = (i) => (i / (pts - 1)) * w;
    const layers = [["grid", "58,134,255"], ["solar", "255,190,11"], ["batt", "0,245,212"]];
    const base = new Array(pts).fill(0);
    layers.forEach(([k, c]) => {
      const top = series[k].map((v, i) => base[i] + v);
      cctx.beginPath(); cctx.moveTo(X(0), h - base[0] * h);
      for (let i = 0; i < n; i++) cctx.lineTo(X(i), h - top[i] * h * 0.95);
      for (let i = n - 1; i >= 0; i--) cctx.lineTo(X(i), h - base[i] * h * 0.95);
      cctx.closePath();
      const g = cctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, `rgba(${c},.55)`); g.addColorStop(1, `rgba(${c},.08)`);
      cctx.fillStyle = g; cctx.fill();
      cctx.beginPath();
      for (let i = 0; i < n; i++) cctx[i ? "lineTo" : "moveTo"](X(i), h - top[i] * h * 0.95);
      cctx.strokeStyle = `rgb(${c})`; cctx.lineWidth = 2 * DPR; cctx.stroke();
      top.forEach((v, i) => (base[i] = v));
    });
    if (progress < 1) { progress = Math.min(1, progress + 0.015); requestAnimationFrame(drawChart); }
  }
  const dash = $(".dashboard");
  new IntersectionObserver((entries, obs) => {
    if (entries[0].isIntersecting && !chartStarted) {
      chartStarted = true; dash.classList.add("in");
      if (reduceMotion) progress = 1;
      drawChart(); obs.disconnect();
    }
  }, { threshold: 0.25 }).observe(dash);
  addEventListener("resize", () => chartStarted && drawChart());

  /* ---------- Map dark-mode toggle ---------- */
  const mapCard = $("#mapCard"), mapToggle = $("#mapThemeToggle");
  if (mapCard && mapToggle) {
    mapToggle.addEventListener("click", () => {
      const dark = mapCard.classList.toggle("is-dark");
      mapToggle.setAttribute("aria-pressed", dark);
      mapToggle.textContent = dark ? "Dark map" : "Standard map";
    });
  }

  /* ---------- Contact form (static: opens mail client) ---------- */
  const form = $("#contactForm"), note = $("#formNote");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    let ok = true;
    ["name", "email", "interest"].forEach((id) => {
      const el = $("#" + id), valid = el.checkValidity() && el.value.trim() !== "";
      el.parentElement.classList.toggle("invalid", !valid);
      ok = ok && valid;
    });
    if (!ok) { note.style.color = "#ff5f7e"; note.textContent = "Please fill in your name, a valid email and your interest."; return; }
    const d = Object.fromEntries(new FormData(form));
    const body = `Name: ${d.name}\nEmail: ${d.email}\nInterest: ${d.interest}\n\n${d.message || ""}`;
    window.location.href = `mailto:spacetime.aitech@gmail.com?subject=${encodeURIComponent("Enquiry: " + d.interest)}&body=${encodeURIComponent(body)}`;
    note.style.color = ""; note.textContent = "Thanks! Your email client is opening — we'll be in touch soon ⚡";
    form.reset();
  });
})();

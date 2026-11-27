/* =========================================================
   24 nuits, 24 chansons — logique du jeu
   (aucune modification nécessaire ici : les chansons et
   réponses se changent dans answers.js)
   ========================================================= */
(() => {
  "use strict";

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pad = (n) => String(n).padStart(2, "0");

  /* ---------------- Mode test ---------------- */
  const params = new URLSearchParams(location.search);
  try {
    if (params.get("test") === "1") sessionStorage.setItem("avent-test", "1");
    if (params.get("test") === "0") sessionStorage.removeItem("avent-test");
  } catch (e) { /* ignore */ }
  let TEST = false;
  try { TEST = sessionStorage.getItem("avent-test") === "1" || params.get("test") === "1"; } catch (e) { TEST = params.get("test") === "1"; }

  const KEY = CONFIG.storageKey + (TEST ? "-test" : "");
  const MAX = CONFIG.maxAttempts || 8;
  const BASE_POINTS = [2, 2, 2, 1];
  const MAX_DAY = BASE_POINTS.reduce((a, b) => a + b, 0); // 7
  const LABELS = ["Artiste", "Titre", "Paroles", "Bonus culture"];
  const DOOR_ORDER = [7, 15, 2, 21, 11, 4, 18, 9, 24, 13, 1, 20, 6, 16, 10, 3, 22, 12, 8, 19, 5, 14, 23, 17];
  const dayData = (n) => DAYS.find((d) => d.day === n);

  /* ---------------- Sauvegarde ---------------- */
  let memoryStore = null;
  function load() {
    try { const raw = localStorage.getItem(KEY); return raw ? JSON.parse(raw) : null; }
    catch (e) { return memoryStore; }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); }
    catch (e) { memoryStore = JSON.parse(JSON.stringify(state)); }
  }
  let state = load() || { days: {}, seenRules: false };
  if (!state.days) state.days = {};

  function dayState(n) {
    if (!state.days[n]) {
      state.days[n] = {
        q: 0,
        status: ["pending", "pending", "pending", "pending"],
        hint: [false, false, false, false],
        attempts: [MAX, MAX, MAX, MAX],
        blanks: [],
        done: false,
      };
    }
    return state.days[n];
  }
  const pointsFor = (ds, i) => (ds && ds.status[i] === "correct" ? Math.max(0, BASE_POINTS[i] - (ds.hint[i] ? 1 : 0)) : 0);
  const dayTotal = (ds) => (ds ? [0, 1, 2, 3].reduce((s, i) => s + pointsFor(ds, i), 0) : 0);
  const grandTotal = () => DAYS.reduce((s, d) => s + dayTotal(state.days[d.day]), 0);

  /* ---------------- Comparaison des réponses ---------------- */
  function normalize(s) {
    return String(s || "")
      .normalize("NFD").replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/œ/g, "oe").replace(/æ/g, "ae").replace(/&/g, "and")
      .replace(/[^a-z0-9]/g, "");
  }
  function lev(a, b) {
    if (a === b) return 0;
    const m = a.length, n = b.length;
    if (!m) return n; if (!n) return m;
    let prev = Array.from({ length: n + 1 }, (_, j) => j);
    for (let i = 1; i <= m; i++) {
      const cur = [i];
      for (let j = 1; j <= n; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      }
      prev = cur;
    }
    return prev[n];
  }
  const stripThe = (s) => (s.startsWith("the") && s.length > 5 ? s.slice(3) : s);
  function isMatch(input, answers) {
    const raw = normalize(input);
    if (!raw) return false;
    const inputs = new Set([raw, stripThe(raw)]);
    for (const ans of answers) {
      const c0 = normalize(ans);
      if (!c0) continue;
      for (const c of new Set([c0, stripThe(c0)])) {
        const tol = c.length >= 10 ? 2 : c.length >= 5 ? 1 : 0;
        for (const x of inputs) if (x === c || lev(x, c) <= tol) return true;
      }
    }
    return false;
  }
  function mask(answer) {
    return String(answer).split(/\s+/).map((w) => {
      let first = true;
      return Array.from(w).map((ch) => {
        if (/[\p{L}\p{N}]/u.test(ch)) {
          if (first) { first = false; return ch.toUpperCase(); }
          return "_";
        }
        return ch;
      }).join(" ");
    }).join("   ");
  }

  /* ---------------- Paroles à trous ---------------- */
  function parseLyrics(text) {
    const parts = String(text).split(/\[([^\]]+)\]/);
    const segs = [];
    parts.forEach((p, i) => segs.push(i % 2 ? { blank: p } : { text: p }));
    return segs;
  }
  const blanksOf = (d) => parseLyrics(d.lyrics).filter((s) => s.blank).map((s) => s.blank);
  const textHtml = (t) => esc(t).replace(/\n/g, "<br>");
  function lyricsFilledHtml(d) {
    return parseLyrics(d.lyrics).map((s) => (s.blank ? `<em>${esc(s.blank)}</em>` : textHtml(s.text))).join("");
  }

  /* ---------------- Dates ---------------- */
  function isOpen(n) {
    if (TEST) return true;
    const now = new Date();
    return now >= new Date(CONFIG.year, 11, n, 0, 0, 0);
  }
  function todayNum() {
    const now = new Date();
    return now.getFullYear() === CONFIG.year && now.getMonth() === 11 && now.getDate() <= 24 ? now.getDate() : null;
  }

  /* ---------------- UI utilitaires ---------------- */
  let toastTimer = null;
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 2800);
  }
  function show(viewId) {
    $$(".view").forEach((v) => v.classList.add("hidden"));
    const v = $("#" + viewId);
    v.classList.remove("hidden");
    v.style.animation = "none"; void v.offsetWidth; v.style.animation = "";
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  // bouton en deux temps (sans boîte de dialogue du navigateur)
  function twoStep(btn, confirmLabel, action) {
    const label = btn.textContent;
    let armed = false, timer = null;
    btn.addEventListener("click", () => {
      if (!armed) {
        armed = true; btn.textContent = confirmLabel; btn.classList.add("btn-warn");
        timer = setTimeout(() => { armed = false; btn.textContent = label; btn.classList.remove("btn-warn"); }, 3500);
        return;
      }
      clearTimeout(timer); action();
    });
  }
  function makeSnow() {
    const box = $("#snow");
    const count = window.innerWidth < 600 ? 26 : 50;
    for (let i = 0; i < count; i++) {
      const f = document.createElement("i");
      const size = Math.random() * 2.5 + 1;
      f.style.left = Math.random() * 100 + "vw";
      f.style.width = f.style.height = size + "px";
      f.style.opacity = (Math.random() * 0.5 + 0.2).toFixed(2);
      f.style.animationDuration = (Math.random() * 14 + 12).toFixed(1) + "s";
      f.style.animationDelay = (-Math.random() * 20).toFixed(1) + "s";
      f.style.setProperty("--drift", (Math.random() * 80 - 40).toFixed(0) + "px");
      box.appendChild(f);
    }
  }

  /* =========================================================
     LECTEUR SPOTIFY (caché, piloté par le site)
     ========================================================= */
  const Player = {
    ctrl: null, current: null, target: null, loadedAt: 0,
    isPlaying: false, wantPlaying: false, remixMode: false,
    lastPos: 0, duration: 0, failed: false, pendingPlay: false,

    init() {
      window.onSpotifyIframeApiReady = (IFrameAPI) => {
        const first = this.target || DAYS[0].spotify;
        IFrameAPI.createController($("#spotify-embed"), { width: 300, height: 80, uri: "spotify:track:" + first }, (ctrl) => {
          this.ctrl = ctrl; this.current = first; this.loadedAt = Date.now();
          ctrl.addListener("playback_update", (e) => this.onUpdate(e));
          if (this.target && this.target !== this.current) this.prepare(this.target);
          if (this.pendingPlay) { this.pendingPlay = false; setTimeout(() => this.play(), 600); }
          this.refresh();
        });
      };
      setTimeout(() => { if (!this.ctrl) { this.failed = true; this.refresh(); } }, 12000);
    },
    prepare(id) {
      this.target = id;
      if (!this.ctrl) return;
      if (this.current !== id) {
        try { this.ctrl.loadUri("spotify:track:" + id); } catch (e) { /* ignore */ }
        this.current = id; this.loadedAt = Date.now();
        this.isPlaying = false; this.lastPos = 0; this.duration = 0;
        this.refresh();
      }
    },
    play() {
      this.wantPlaying = true;
      if (!this.ctrl) { this.pendingPlay = true; this.refresh("Le lecteur se prépare…"); return; }
      if (this.target && this.current !== this.target) this.prepare(this.target);
      const go = () => {
        try { this.lastPos > 0 ? this.ctrl.resume() : this.ctrl.play(); } catch (e) { /* ignore */ }
      };
      const wait = Math.max(0, 700 - (Date.now() - this.loadedAt));
      wait ? setTimeout(go, wait) : go();
      // optimiste : l'interface réagit tout de suite
      this.isPlaying = true; this.refresh();
    },
    pause() {
      this.wantPlaying = false;
      if (this.ctrl) { try { this.ctrl.pause(); } catch (e) { /* ignore */ } }
      this.isPlaying = false; this.refresh();
    },
    toggle() { this.isPlaying ? this.pause() : this.play(); },
    onUpdate(e) {
      const d = (e && e.data) || {};
      const ended = d.isPaused && this.duration > 0 && this.lastPos >= this.duration - 1500;
      if (!d.isBuffering) this.isPlaying = !d.isPaused;
      if (typeof d.duration === "number" && d.duration > 0) this.duration = d.duration;
      if (typeof d.position === "number") this.lastPos = d.position;
      // Lecture en boucle : la musique continue tant que la joueuse répond
      if (ended && this.wantPlaying && !this.remixMode) {
        this.lastPos = 0;
        try { this.ctrl.seek(0); setTimeout(() => { try { this.ctrl.resume(); } catch (err) { /* ignore */ } }, 250); } catch (err) { /* ignore */ }
        this.isPlaying = true;
      }
      this.refresh();
    },
    // pour le remix : charge un morceau et le lance à un instant donné
    jump(id, offsetSec) {
      if (!this.ctrl) return;
      try {
        this.ctrl.loadUri("spotify:track:" + id);
        this.current = id; this.loadedAt = Date.now(); this.lastPos = 0;
        setTimeout(() => { try { this.ctrl.play(); } catch (e) { /* ignore */ } }, 650);
        if (offsetSec) setTimeout(() => { try { this.ctrl.seek(offsetSec); } catch (e) { /* ignore */ } }, 1300);
      } catch (e) { /* ignore */ }
    },
    refresh(msg) {
      const vinyl = $("#vinyl"), btn = $("#play-btn"), status = $("#player-status");
      if (!vinyl) return;
      vinyl.classList.toggle("playing", this.isPlaying);
      btn.classList.toggle("playing", this.isPlaying);
      btn.textContent = this.isPlaying ? "❚❚ Pause" : "▶ Écouter";
      if (msg) status.textContent = msg;
      else if (this.failed && !this.ctrl) status.textContent = "Le lecteur Spotify ne répond pas. Essaie le lien juste en dessous.";
      else status.textContent = this.isPlaying ? "Ça tourne… réponds sans te presser." : (this.lastPos > 0 ? "En pause." : "Lance la musique, puis réponds.");
    },
  };

  function openRescue(id) {
    Player.pause();
    const box = $("#rescue");
    box.classList.remove("hidden");
    $("#rescue-frame").innerHTML =
      `<iframe src="https://open.spotify.com/embed/track/${esc(id)}?utm_source=generator&theme=0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy" title="Lecteur de secours"></iframe>`;
  }
  function closeRescue() {
    $("#rescue").classList.add("hidden");
    $("#rescue-frame").innerHTML = "";
  }

  /* =========================================================
     CALENDRIER
     ========================================================= */
  function renderCalendar() {
    const wrap = $("#doors");
    wrap.innerHTML = "";
    const tn = todayNum();
    DOOR_ORDER.forEach((n, idx) => {
      const ds = state.days[n];
      const open = isOpen(n);
      const el = document.createElement("button");
      el.className = "door";
      el.style.animationDelay = idx * 35 + "ms";
      let sub;
      if (!open) { el.classList.add("locked"); sub = `${n} déc.`; }
      else if (ds && ds.done) { el.classList.add("done"); sub = `${dayTotal(ds)} / ${MAX_DAY}`; }
      else if (ds && (ds.q > 0 || ds.status.some((s) => s !== "pending") || ds.attempts.some((a) => a < MAX))) { el.classList.add("open", "progress"); sub = "en cours"; }
      else { el.classList.add("open"); sub = "ouvrir"; }
      if (open && n === tn && !(ds && ds.done)) el.classList.add("today");
      el.innerHTML = `<span class="num">${n}</span><span class="sub">${sub}</span>`;
      el.setAttribute("aria-label", `Case ${n}`);
      el.addEventListener("click", () => {
        if (!isOpen(n)) { toast(`Patience… cette case s'ouvre le ${n} décembre ✦`); return; }
        openDay(n);
      });
      wrap.appendChild(el);
    });
    const d24 = state.days[24];
    $("#finale-cta").classList.toggle("hidden", !(d24 && d24.done));
  }

  /* =========================================================
     JOUR
     ========================================================= */
  let current = null;

  function openDay(n) {
    current = n;
    dayState(n); save();
    $("#day-num").textContent = pad(n);
    closeRescue();
    Player.prepare(dayData(n).spotify);
    show("view-day");
    renderDay();
  }

  function renderSteps(ds) {
    $$("#steps li").forEach((li, i) => {
      li.className = "";
      if (ds.status[i] === "correct") li.classList.add("ok");
      else if (ds.status[i] !== "pending") li.classList.add("ko");
      if (!ds.done && i === ds.q) li.classList.add("active");
    });
    $("#day-score").textContent = `${dayTotal(ds)} pt${dayTotal(ds) > 1 ? "s" : ""}`;
  }

  function renderDay() {
    const ds = dayState(current);
    renderSteps(ds);
    const playerVisible = !ds.done;
    $(".player-card").classList.toggle("hidden", !playerVisible);
    $("#steps").classList.toggle("hidden", !playerVisible);
    if (!playerVisible) closeRescue();
    if (ds.done) return renderRecap();
    if (ds.status[ds.q] !== "pending") return renderReveal(ds.q);
    renderQuestion(ds.q);
  }

  function renderQuestion(i) {
    const d = dayData(current), ds = dayState(current);
    const card = $("#q-card");
    const pts = BASE_POINTS[i];
    let body = "";
    if (i === 2) {
      const blanks = blanksOf(d);
      if (ds.blanks.length !== blanks.length) ds.blanks = blanks.map(() => false);
      let k = 0;
      const html = parseLyrics(d.lyrics).map((s) => {
        if (!s.blank) return textHtml(s.text);
        const idx = k++;
        const w = Math.max(4, s.blank.length + 1);
        if (ds.blanks[idx]) return `<input class="blank ok" data-b="${idx}" value="${esc(s.blank)}" disabled style="width:${w}ch">`;
        return `<input class="blank" data-b="${idx}" autocomplete="off" autocapitalize="off" spellcheck="false" style="width:${w}ch" aria-label="Mot manquant ${idx + 1}">`;
      }).join("");
      body = `<p class="q-text">Complète les paroles</p><p class="lyrics">${html}</p>`;
    } else {
      const prompt = i === 0 ? "Qui chante ?" : i === 1 ? "Quel est le titre de la chanson ?" : esc(d.culture.q);
      body = `<p class="q-text ${i === 3 ? "culture" : ""}">${prompt}</p>
        <input class="answer-input" id="answer" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Ta réponse…">`;
    }
    const hintNote = i === 3 ? "(le bonus ne rapportera alors plus de point)" : "";
    card.innerHTML = `
      <div class="q-kicker"><p class="eyebrow">${LABELS[i]}</p><span class="q-points">${pts} point${pts > 1 ? "s" : ""}</span></div>
      ${body}
      <div class="hint-slot"></div>
      <div class="attempts" id="attempts"></div>
      <div class="feedback" id="feedback"></div>
      <div class="q-actions">
        <button class="btn btn-rose" id="submit">Valider</button>
        <span class="grow"></span>
        <button class="btn btn-ghost" id="hint-btn" ${ds.hint[i] ? "disabled" : ""}>Indice (−1 pt)</button>
        <button class="btn btn-ghost" id="skip-btn">Passer</button>
      </div>`;
    card.style.animation = "none"; void card.offsetWidth; card.style.animation = "";
    renderAttempts(ds.attempts[i]);
    if (ds.hint[i]) renderHint(i, hintNote);

    $("#submit").addEventListener("click", () => submit(i));
    $$("input", card).forEach((inp) => inp.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); submit(i); } }));
    twoStep($("#hint-btn"), "Sûre ? −1 point", () => {
      ds.hint[i] = true; save();
      $("#hint-btn").disabled = true; $("#hint-btn").textContent = "Indice utilisé"; $("#hint-btn").classList.remove("btn-warn");
      renderHint(i, hintNote); renderSteps(ds);
    });
    twoStep($("#skip-btn"), "Vraiment passer ?", () => resolve(i, "skipped"));
    const firstInput = $("input:not([disabled])", card);
    if (firstInput && window.matchMedia("(pointer:fine)").matches) firstInput.focus();
  }

  function renderAttempts(left) {
    const el = $("#attempts");
    if (!el) return;
    let dots = "";
    for (let k = 0; k < MAX; k++) dots += `<i class="${k < left ? "" : "used"}"></i>`;
    el.innerHTML = dots + `<span>${left} essai${left > 1 ? "s" : ""}</span>`;
  }

  function renderHint(i, note) {
    const d = dayData(current), ds = dayState(current);
    let txt;
    if (i === 0) txt = mask(d.artist);
    else if (i === 1) txt = mask(d.title);
    else if (i === 3) txt = mask(d.culture.a);
    else txt = blanksOf(d).map((b, k) => (ds.blanks[k] ? "✓" : mask(b))).join("  ·  ");
    $(".hint-slot").innerHTML = `<div class="hint-box"><small>Indice ${note || ""}</small>${esc(txt)}</div>`;
  }

  function feedback(msg, kind) {
    const f = $("#feedback");
    f.textContent = msg; f.className = "feedback " + (kind || "");
  }
  function shake(el) { el.classList.remove("shake"); void el.offsetWidth; el.classList.add("shake"); }

  function submit(i) {
    const d = dayData(current), ds = dayState(current);
    if (ds.status[i] !== "pending") return;
    if (i === 2) {
      const blanks = blanksOf(d);
      const inputs = $$(".blank:not([disabled])");
      if (!inputs.some((inp) => normalize(inp.value))) { feedback("Écris au moins un mot ✎", "ko"); return; }
      let newly = 0;
      inputs.forEach((inp) => {
        const k = +inp.dataset.b;
        if (isMatch(inp.value, [blanks[k]])) {
          ds.blanks[k] = true; newly++;
          inp.value = blanks[k]; inp.disabled = true; inp.classList.add("ok");
        } else if (normalize(inp.value)) shake(inp);
      });
      if (ds.blanks.every(Boolean)) { save(); return resolve(i, "correct"); }
      ds.attempts[i]--; save();
      if (ds.attempts[i] <= 0) return resolve(i, "failed");
      renderAttempts(ds.attempts[i]);
      if (ds.hint[i]) renderHint(i);
      feedback(newly ? `Bien, ${newly > 1 ? "des mots sont bons" : "un mot est bon"} ! Il en manque encore…` : "Pas tout à fait… écoute encore.", newly ? "ok" : "ko");
      const next = $(".blank:not([disabled])"); if (next) next.focus();
      return;
    }
    const inp = $("#answer");
    if (!normalize(inp.value)) { feedback("Écris une réponse ✎", "ko"); return; }
    const answers = i === 0 ? [d.artist, ...(d.artistAlt || [])] : i === 1 ? [d.title, ...(d.titleAlt || [])] : [d.culture.a, ...(d.culture.alt || [])];
    if (isMatch(inp.value, answers)) return resolve(i, "correct");
    ds.attempts[i]--; save();
    if (ds.attempts[i] <= 0) return resolve(i, "failed");
    renderAttempts(ds.attempts[i]);
    shake(inp); inp.select();
    const msgs = ["Non… mais tu chauffes peut-être.", "Pas ça. Ferme les yeux et réécoute.", "Raté, essaie encore.", "Toujours pas… courage.", "Hmm, non."];
    feedback(msgs[(MAX - ds.attempts[i] - 1) % msgs.length], "ko");
  }

  function resolve(i, status) {
    const ds = dayState(current);
    ds.status[i] = status; save();
    renderSteps(ds);
    renderReveal(i);
  }

  function renderReveal(i) {
    const d = dayData(current), ds = dayState(current);
    const st = ds.status[i];
    const pts = pointsFor(ds, i);
    const verdict = st === "correct" ? `Bien joué ! +${pts} pt${pts > 1 ? "s" : ""}` : st === "failed" ? "Plus d'essais…" : "Question passée";
    let answer = "";
    if (i === 0) answer = `<p class="answer">${esc(d.artist)}</p>`;
    if (i === 1) answer = `<p class="answer"><em>${esc(d.title)}</em></p>`;
    if (i === 2) answer = `<p class="lyrics" style="text-align:center">${lyricsFilledHtml(d)}</p>`;
    if (i === 3) answer = `<p class="answer">${esc(d.culture.a)}</p><p class="fact">${esc(d.culture.fact)}</p>`;
    const nextLabel = i < 3 ? "Question suivante →" : "Voir le récap de la nuit ✦";
    $("#q-card").innerHTML = `
      <div class="reveal">
        <p class="eyebrow">${LABELS[i]} · la réponse</p>
        <p class="verdict ${st === "correct" ? "ok" : "ko"}">${verdict}</p>
        ${answer}
        <button class="btn btn-rose" id="next-btn">${nextLabel}</button>
      </div>`;
    $("#next-btn").addEventListener("click", () => {
      if (i < 3) ds.q = i + 1;
      else { ds.done = true; ds.finishedAt = Date.now(); }
      save();
      renderDay();
    });
  }

  function renderRecap() {
    const d = dayData(current), ds = dayState(current);
    Player.pause();
    closeRescue();
    const row = (k, v, i) => `<div class="recap-row"><span class="k">${k}</span><span class="v">${v}<span class="pts">${pointsFor(ds, i)}/${BASE_POINTS[i]}</span></span></div>`;
    const tot = dayTotal(ds);
    const mood = tot === MAX_DAY ? "Parfait. Rien à dire." : tot >= 5 ? "Très belle nuit." : tot >= 3 ? "Pas mal du tout." : "Demain sera meilleur ✦";
    $("#q-card").innerHTML = `
      <div class="recap-head">
        <p class="eyebrow">Nuit ${pad(current)} terminée</p>
        <p class="big-score">${tot}<small> / ${MAX_DAY}</small></p>
        <p class="verdict" style="font-family:var(--hand);font-size:1.5rem;margin:0;color:var(--rose)">${mood}</p>
      </div>
      <div class="recap-rows">
        ${row("Artiste", esc(d.artist), 0)}
        ${row("Titre", `<em>${esc(d.title)}</em>`, 1)}
        ${row("Paroles", blanksOf(d).map(esc).join(" · "), 2)}
        ${row("Bonus", esc(d.culture.a), 3)}
      </div>
      <p class="recap-fact"><strong>Le saviez-vous ?</strong> ${esc(d.culture.fact)}</p>
      <p class="eyebrow" style="text-align:center">La chanson de la nuit</p>
      <div class="embed-wrap"><iframe src="https://open.spotify.com/embed/track/${esc(d.spotify)}?utm_source=generator&theme=0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy" title="${esc(d.title)}"></iframe></div>
      <div class="recap-actions">
        <button class="btn" id="recap-back">← Retour au calendrier</button>
        ${current === 24 ? `<button class="btn btn-gold" id="recap-finale">✦ Le grand final</button>` : ""}
      </div>`;
    $("#recap-back").addEventListener("click", backToCalendar);
    const f = $("#recap-finale"); if (f) f.addEventListener("click", openFinale);
  }

  function backToCalendar() {
    Player.pause();
    closeRescue();
    current = null;
    renderCalendar();
    show("view-calendar");
  }

  /* =========================================================
     FINAL
     ========================================================= */
  function openFinale() {
    Player.pause();
    closeRescue();
    const total = grandTotal(), max = DAYS.length * MAX_DAY;
    $("#total-score").textContent = total;
    $("#total-max").textContent = max;
    const r = total / max;
    $("#total-verdict").textContent =
      r >= 0.9 ? "Légendaire. Une vraie encyclopédie musicale." :
      r >= 0.7 ? "Impressionnant, tes oreilles ne mentent pas." :
      r >= 0.5 ? "Très joli parcours !" :
      r >= 0.3 ? "Pas mal du tout… et quelle playlist." : "L'important, c'était la playlist ✦";
    $("#recap-list").innerHTML = DAYS.map((d) => {
      const ds = state.days[d.day];
      return `<div class="recap-item"><span class="d">${d.day}</span><span class="t"><b>${esc(d.title)}</b><span>${esc(d.artist)}</span></span><span class="s">${ds && ds.done ? dayTotal(ds) + "/" + MAX_DAY : "—"}</span></div>`;
    }).join("");
    // compteur animé
    const el = $("#total-score"); let k = 0; const steps = 40;
    const tick = () => { k++; el.textContent = Math.round((total * k) / steps); if (k < steps) requestAnimationFrame(tick); };
    tick();
    show("view-finale");
  }

  /* =========================================================
     REMIX — mini film génératif + enchaînement des 24 extraits
     ========================================================= */
  const Remix = (() => {
    const INTRO = 5, SEG = 6.5, OUTRO = 10;
    const PALETTES = [
      ["#2a0f1c", "#0b0a14", "#e8b4b8"], ["#101a2e", "#07070d", "#c9a45c"], ["#2b1630", "#0a070c", "#ff6f8a"],
      ["#13252a", "#060a0c", "#e3c88a"], ["#331a14", "#0a0605", "#f3e9dc"], ["#1d1433", "#07060d", "#e8b4b8"],
    ];
    let canvas, ctx, W, H, DPR, raf = null, t0 = 0, running = false, lastSeg = -2, flash = 0;
    let bokeh = [], flakes = [], noiseFrames = [];

    function setup() {
      canvas = $("#remix-canvas"); ctx = canvas.getContext("2d");
      resize(); window.addEventListener("resize", resize);
      bokeh = Array.from({ length: 34 }, () => ({ x: Math.random(), y: Math.random(), r: Math.random() * 0.09 + 0.02, s: Math.random() * 0.02 + 0.005, p: Math.random() * 6.28, a: Math.random() * 0.12 + 0.04 }));
      flakes = Array.from({ length: 140 }, () => ({ x: Math.random(), y: Math.random(), r: Math.random() * 1.8 + 0.4, v: Math.random() * 0.05 + 0.02, d: Math.random() * 6.28 }));
      noiseFrames = Array.from({ length: 4 }, () => {
        const c = document.createElement("canvas"); c.width = c.height = 160;
        const g = c.getContext("2d"), img = g.createImageData(160, 160);
        for (let p = 0; p < img.data.length; p += 4) { const v = Math.random() * 255; img.data[p] = img.data[p + 1] = img.data[p + 2] = v; img.data[p + 3] = 255; }
        g.putImageData(img, 0, 0); return c;
      });
    }
    function resize() {
      if (!canvas) return;
      DPR = Math.min(window.devicePixelRatio || 1, 2);
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * DPR; canvas.height = H * DPR;
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    }
    const ease = (x) => (x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x));
    const env = (lt, len, fi = 0.7, fo = 0.7) => Math.min(ease(lt / fi), ease((len - lt) / fo));
    function hexA(hex, a) {
      const n = parseInt(hex.slice(1), 16);
      return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
    }

    function drawBackground(pal, t) {
      const g = ctx.createRadialGradient(W * (0.3 + 0.1 * Math.sin(t * 0.2)), H * 0.35, 0, W * 0.5, H * 0.5, Math.max(W, H) * 0.9);
      g.addColorStop(0, pal[0]); g.addColorStop(1, pal[1]);
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = "lighter";
      const m = Math.min(W, H);
      for (const b of bokeh) {
        const x = ((b.x + Math.sin(t * b.s * 6 + b.p) * 0.04) % 1) * W;
        const y = ((b.y - t * b.s * 0.6 + 10) % 1) * H;
        const r = b.r * m;
        const gg = ctx.createRadialGradient(x, y, 0, x, y, r);
        gg.addColorStop(0, hexA(pal[2], b.a)); gg.addColorStop(1, hexA(pal[2], 0));
        ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill();
      }
      // fuite de lumière (light leak)
      const lx = W * (0.5 + 0.6 * Math.sin(t * 0.13));
      const lg = ctx.createRadialGradient(lx, H * 0.1, 0, lx, H * 0.1, m * 0.8);
      lg.addColorStop(0, "rgba(255,150,110,0.10)"); lg.addColorStop(1, "rgba(255,150,110,0)");
      ctx.fillStyle = lg; ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = "source-over";
    }
    function drawSnow(t) {
      ctx.fillStyle = "rgba(243,233,220,0.7)";
      for (const f of flakes) {
        const y = ((f.y + t * f.v) % 1) * H;
        const x = ((f.x + Math.sin(t * 0.5 + f.d) * 0.01) % 1) * W;
        ctx.globalAlpha = 0.25 + f.r / 4;
        ctx.beginPath(); ctx.arc(x, y, f.r, 0, 6.283); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    function drawVinyl(cx, cy, r, ang, accent, label, alpha) {
      ctx.save(); ctx.globalAlpha = alpha; ctx.translate(cx, cy); ctx.rotate(ang);
      ctx.fillStyle = "#0b0b0b"; ctx.beginPath(); ctx.arc(0, 0, r, 0, 6.283); ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.05)"; ctx.lineWidth = 1;
      for (let k = r * 0.38; k < r * 0.97; k += 3) { ctx.beginPath(); ctx.arc(0, 0, k, 0, 6.283); ctx.stroke(); }
      ctx.fillStyle = "rgba(255,255,255,0.07)";
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r, -0.5, -0.2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r, 2.6, 2.85); ctx.fill();
      const lg = ctx.createRadialGradient(-r * 0.1, -r * 0.1, 0, 0, 0, r * 0.34);
      lg.addColorStop(0, accent); lg.addColorStop(1, "#4a1626");
      ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(0, 0, r * 0.34, 0, 6.283); ctx.fill();
      ctx.fillStyle = "#f3e9dc"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.font = `italic ${Math.round(r * 0.16)}px "Playfair Display", Georgia, serif`;
      ctx.fillText(label, 0, -r * 0.15);
      ctx.fillStyle = "#050505"; ctx.beginPath(); ctx.arc(0, 0, r * 0.03, 0, 6.283); ctx.fill();
      ctx.restore();
    }
    function wrapLines(text, maxW) {
      const words = text.split(" "); const lines = []; let line = "";
      for (const w of words) { const test = line ? line + " " + w : w; if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = w; } else line = test; }
      if (line) lines.push(line); return lines;
    }
    function drawCentered(lines, x, y, lh) { lines.forEach((l, k) => ctx.fillText(l, x, y + k * lh)); }
    function drawOverlay(t) {
      // grain
      const nf = noiseFrames[Math.abs(Math.floor(t * 24)) % noiseFrames.length];
      ctx.globalAlpha = 0.07; ctx.globalCompositeOperation = "overlay";
      ctx.fillStyle = ctx.createPattern(nf, "repeat");
      ctx.save(); ctx.translate((Math.random() * 160) | 0, (Math.random() * 160) | 0); ctx.fillRect(-160, -160, W + 320, H + 320); ctx.restore();
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
      // vignette
      const v = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.max(W, H) * 0.75);
      v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,0.75)");
      ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
      // bandes cinéma
      const bar = H * 0.065; ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, bar); ctx.fillRect(0, H - bar, W, bar);
      // flash de coupe
      if (flash > 0) { ctx.fillStyle = `rgba(255,240,230,${flash})`; ctx.fillRect(0, 0, W, H); }
    }

    function frame(now) {
      if (!running) return;
      const t = Math.max(0, (now - t0) / 1000);
      const total = INTRO + DAYS.length * SEG + OUTRO;
      const segIdx = t < INTRO ? -1 : Math.min(DAYS.length, Math.floor((t - INTRO) / SEG));
      const portrait = H > W;
      const m = Math.min(W, H);

      if (segIdx !== lastSeg) {
        lastSeg = segIdx;
        flash = segIdx >= 0 ? 0.28 : 0;
        if (segIdx >= 0 && segIdx < DAYS.length) Player.jump(DAYS[segIdx].spotify, 12);
        if (segIdx === DAYS.length) setTimeout(() => Player.pause(), OUTRO * 1000 - 1500);
      }
      flash = Math.max(0, flash - 0.02);

      const pal = PALETTES[(segIdx < 0 ? 0 : segIdx) % PALETTES.length];
      drawBackground(pal, t);
      drawSnow(t);
      ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";

      if (segIdx === -1) {
        const a1 = env(t - 0.3, 4.4), a2 = env(t - 1.6, 3.2);
        ctx.fillStyle = `rgba(243,233,220,${a1})`;
        ctx.font = `400 ${Math.round(m * 0.1)}px "Playfair Display", Georgia, serif`;
        ctx.fillText("24 nuits.", W / 2, H * 0.44);
        ctx.fillStyle = `rgba(232,180,184,${a2})`;
        ctx.font = `italic 400 ${Math.round(m * 0.1)}px "Playfair Display", Georgia, serif`;
        ctx.fillText("24 chansons.", W / 2, H * 0.44 + m * 0.12);
        ctx.fillStyle = `rgba(201,164,92,${a2})`;
        ctx.font = `500 ${Math.round(m * 0.05)}px "Caveat", cursive`;
        ctx.fillText(`le remix de ${CONFIG.playerName}`, W / 2, H * 0.44 + m * 0.21);
      } else if (segIdx < DAYS.length) {
        const d = DAYS[segIdx];
        const lt = t - INTRO - segIdx * SEG;
        const a = env(lt, SEG, 0.6, 0.6);
        const pAccent = pal[2];
        const vr = portrait ? m * 0.3 : m * 0.32;
        const vx = portrait ? W / 2 : W * 0.7, vy = portrait ? H * 0.33 : H * 0.5;
        drawVinyl(vx + (1 - a) * 40, vy, vr, t * 2.2, pAccent, pad(d.day), a);
        const tx = portrait ? W / 2 : W * 0.33;
        let ty = portrait ? H * 0.66 : H * 0.42;
        ctx.textAlign = "center";
        const rise = (1 - ease(lt / 0.9)) * 18;
        ctx.fillStyle = `rgba(201,164,92,${a})`;
        ctx.font = `500 ${Math.round(m * 0.028)}px Inter, sans-serif`;
        ctx.fillText(`N U I T   ${pad(d.day)}`, tx, ty + rise);
        ty += m * 0.09;
        ctx.fillStyle = `rgba(243,233,220,${a})`;
        ctx.font = `italic 400 ${Math.round(m * (portrait ? 0.085 : 0.075))}px "Playfair Display", Georgia, serif`;
        const lines = wrapLines(d.title, portrait ? W * 0.86 : W * 0.5);
        drawCentered(lines, tx, ty + rise * 1.4, m * 0.085);
        ty += lines.length * m * 0.085 + m * 0.01;
        ctx.fillStyle = `rgba(232,180,184,${a * ease((lt - 0.4) / 0.8)})`;
        ctx.font = `500 ${Math.round(m * 0.032)}px Inter, sans-serif`;
        ctx.fillText(d.artist.toUpperCase().split("").join(" "), tx, ty);
        // barre de progression des 24 nuits
        const bw = Math.min(W * 0.6, 480), bx = (W - bw) / 2, by = H - H * 0.065 - 18;
        for (let k = 0; k < DAYS.length; k++) {
          ctx.fillStyle = k < segIdx ? "rgba(201,164,92,.8)" : k === segIdx ? "rgba(232,180,184,1)" : "rgba(243,233,220,.18)";
          ctx.fillRect(bx + (k * bw) / DAYS.length + 1, by, bw / DAYS.length - 2, 2);
        }
      } else {
        const lt = t - INTRO - DAYS.length * SEG;
        const a = env(lt, OUTRO + 50, 1.2, 1);
        drawVinyl(W / 2, H * 0.34, m * 0.18, t * 1.2, "#e8b4b8", "✦", a * 0.9);
        ctx.fillStyle = `rgba(243,233,220,${a})`;
        ctx.font = `italic 400 ${Math.round(m * 0.06)}px "Playfair Display", Georgia, serif`;
        drawCentered(wrapLines(CONFIG.finalMessage, W * 0.82), W / 2, H * 0.62, m * 0.07);
        const a2 = ease((lt - 1.5) / 1.2);
        ctx.fillStyle = `rgba(201,164,92,${a2})`;
        ctx.font = `500 ${Math.round(m * 0.055)}px "Caveat", cursive`;
        ctx.fillText(`score final : ${grandTotal()} / ${DAYS.length * MAX_DAY}`, W / 2, H * 0.62 + m * 0.2);
        if (lt > OUTRO + 3) { /* reste sur l'image finale */ }
      }
      drawOverlay(t);
      if (t < total + 600) raf = requestAnimationFrame(frame);
    }

    function start() {
      $("#remix").classList.remove("hidden");
      if (!canvas) setup(); else resize();
      Player.remixMode = true; Player.wantPlaying = false;
      running = true; lastSeg = -2; flash = 0;
      const el = $("#remix");
      try { if (el.requestFullscreen) el.requestFullscreen().catch(() => {}); } catch (e) { /* ignore */ }
      const begin = () => { t0 = performance.now(); raf = requestAnimationFrame(frame); };
      (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(begin);
    }
    function stop() {
      running = false; cancelAnimationFrame(raf);
      Player.remixMode = false; Player.pause();
      $("#remix").classList.add("hidden");
      try { if (document.fullscreenElement) document.exitFullscreen(); } catch (e) { /* ignore */ }
    }
    return { start, stop };
  })();

  /* =========================================================
     MODE TEST : outils
     ========================================================= */
  function fillTest() {
    for (let n = 1; n <= 23; n++) {
      const ds = dayState(n);
      ds.status = [0, 1, 2, 3].map(() => (Math.random() < 0.7 ? "correct" : Math.random() < 0.5 ? "failed" : "skipped"));
      ds.hint = [0, 1, 2, 3].map(() => Math.random() < 0.2);
      ds.q = 3; ds.done = true;
    }
    save(); renderCalendar(); toast("Jours 1 à 23 remplis au hasard (test).");
  }

  /* =========================================================
     DÉMARRAGE
     ========================================================= */
  function init() {
    $("#year").textContent = CONFIG.year;
    $("#player-name").textContent = CONFIG.playerName;
    makeSnow();
    renderCalendar();

    $("#play-btn").addEventListener("click", () => Player.toggle());
    $("#rescue-btn").addEventListener("click", () => current && openRescue(dayData(current).spotify));
    $("#back-to-cal").addEventListener("click", backToCalendar);
    $("#back-from-finale").addEventListener("click", backToCalendar);
    $("#go-finale").addEventListener("click", openFinale);
    $("#launch-remix").addEventListener("click", () => Remix.start());
    $("#remix-close").addEventListener("click", () => Remix.stop());
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("#remix").classList.contains("hidden")) Remix.stop(); });

    const modal = $("#modal");
    const openRules = () => modal.classList.remove("hidden");
    const closeRules = () => { modal.classList.add("hidden"); state.seenRules = true; save(); };
    $("#show-rules").addEventListener("click", openRules);
    $("#close-modal").addEventListener("click", closeRules);
    modal.addEventListener("click", (e) => { if (e.target === modal) closeRules(); });
    if (!state.seenRules) openRules();

    if (TEST) {
      const b = $("#test-banner"); b.classList.remove("hidden");
      b.addEventListener("click", (e) => {
        const a = e.target.dataset.test;
        if (a === "fill") fillTest();
        if (a === "finale") openFinale();
        if (a === "reset") { state = { days: {}, seenRules: true }; save(); backToCalendar(); toast("Progression de test effacée."); }
        if (a === "exit") { try { sessionStorage.removeItem("avent-test"); } catch (err) { /* ignore */ } location.href = location.pathname; }
      });
    }
    // exposé pour les tests automatiques
    window.__avent = { normalize, isMatch, mask, state: () => state, openDay, openFinale };
  }

  // branché tout de suite : le script Spotify peut arriver avant la fin du chargement
  Player.init();
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", init) : init();
})();

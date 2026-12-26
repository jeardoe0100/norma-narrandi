(function() {
  const { useState, useEffect, useMemo, useRef, useCallback, createContext, useContext, memo } = React;
  const CATS = Engine.CATS, { total, avgOf, rated } = Engine, GENRES = window.GENRES;
  const Ctx = createContext(null), use = () => useContext(Ctx);
  const today = () => {
    const d = /* @__PURE__ */ new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  };
  const nice = (s) => {
    if (!s) return "";
    const [y, m, d] = s.split("-").map(Number);
    return new Date(y, m - 1, d).toLocaleDateString(void 0, { month: "short", day: "numeric", year: "numeric" });
  };
  const outOn = (b) => b.out && b.out > today() ? "Out " + (([y, m, d]) => new Date(y, m - 1, d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }))(b.out.split("-").map(Number)) : "";
  const many = (n, w, ws) => n + " " + (n === 1 ? w : ws || w + "s");
  const big = (n) => n >= 1e6 ? (n / 1e6).toFixed(1) + "M" : n >= 1e3 ? Math.round(n / 1e3) + "k" : String(n);
  const band = (t) => BANDS.find((b) => t >= b[0])[1];
  const STATUS = [["want", "To read"], ["reading", "Reading"], ["read", "Read"], ["dnf", "Stopped"]];
  const SNAME = Object.fromEntries(STATUS);
  const KEEP = ["id", "gid", "t", "s", "k", "a", "y", "p", "avg", "cnt", "g", "x", "sim", "cov", "ol", "src", "out", "img", "ap"];
  const slim = (b) => {
    const o = {};
    for (const k of KEEP) if (b[k] !== void 0 && b[k] !== "" && b[k] !== false) o[k] = b[k];
    o.g = b.g || [];
    o.a = b.a || "Unknown author";
    return o;
  };
  const score = (b) => rated(b.r) ? total(b.r) : b.quick ? b.quick * 10 : 0;
  const DEFAULT_PREFS = { genres: { Erotica: "less" }, weights: {} };
  const Covers = (() => {
    const subs = /* @__PURE__ */ new Set(), KEY = "nn-covers-v1";
    let map = null, found = {}, chain = Promise.resolve(), asked = {}, good = 0, miss = 0;
    try {
      found = JSON.parse(localStorage.getItem(KEY)) || {};
    } catch (e) {
    }
    const tell = () => subs.forEach((f2) => f2());
    const live = Lookup.live, ol = (n) => "https://covers.openlibrary.org/b/id/" + n + "-M.jpg";
    return {
      live,
      load(m) {
        map = m || {};
        tell();
      },
      sub(f2) {
        subs.add(f2);
        return () => subs.delete(f2);
      },
      ready: () => !!map,
      list(b) {
        if (!live) return [];
        const o = [];
        if (b.cov) o.push(ol(b.cov));
        const c = map && b.gid && map[b.gid];
        if (c && !(miss >= 8 && !good)) {
          const [t, i] = c.split("/");
          o.push("https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/" + t + "l/" + (i || b.gid) + ".jpg");
        }
        for (const u of [b.img, found[b.id]]) if (typeof u === "string") {
          if (Lookup.IMG.test(u)) o.push(u);
        } else if (u) o.push(ol(u));
        return o;
      },
      mark(u, ok) {
        if (/gr-assets/.test(u)) ok ? good++ : miss++;
      },
      // One search at a time, spaced out, and each answer is remembered.
      find(b) {
        if (!live || asked[b.id] || found[b.id] !== void 0 || b.ol && !b.cov && !(b.y >= 2018)) return;
        asked[b.id] = 1;
        chain = chain.then(async () => {
          try {
            const n = await Lookup.cover(b);
            found[b.id] = n;
            try {
              localStorage.setItem(KEY, JSON.stringify(found));
            } catch (e) {
            }
            if (n) tell();
          } catch (e) {
          }
          await new Promise((r) => setTimeout(r, 350));
        });
      }
    };
  })();
  const Art = memo(function Art2({ kind, ink, cls }) {
    return /* @__PURE__ */ React.createElement("svg", { className: "art " + (cls || ""), viewBox: "0 0 100 100", preserveAspectRatio: "xMidYMid slice", "aria-hidden": "true", dangerouslySetInnerHTML: { __html: Fun.art(kind, ink) } });
  }, (a, b) => a.kind === b.kind && a.ink[0] === b.ink[0] && a.ink[1] === b.ink[1]);
  const Cover = memo(function Cover2({ b }) {
    const [, tick] = useState(0), [bad, setBad] = useState([]), box = useRef();
    useEffect(() => Covers.sub(() => tick((x) => x + 1)), []);
    const ink = useMemo(() => Fun.cloth(b), [b.id]);
    const src = Covers.list(b).find((u) => !bad.includes(u)), need = Covers.live && Covers.ready() && !src;
    useEffect(() => {
      if (!need || !box.current) return;
      const io = new IntersectionObserver((e) => {
        if (e.some((x) => x.isIntersecting)) {
          io.disconnect();
          Covers.find(b);
        }
      }, { rootMargin: "300px" });
      io.observe(box.current);
      return () => io.disconnect();
    }, [need, b.id]);
    const fail = () => {
      Covers.mark(src, false);
      setBad((x) => [...x, src]);
    };
    return /* @__PURE__ */ React.createElement("span", { className: "cv", ref: box, style: { "--c": ink[0], "--t": ink[4] } }, /* @__PURE__ */ React.createElement(Art, { kind: Fun.motif(b.t), ink }), /* @__PURE__ */ React.createElement("b", null, b.t), /* @__PURE__ */ React.createElement("i", null, b.a.split(",")[0]), src && /* @__PURE__ */ React.createElement("img", { key: src, src, alt: "", loading: "lazy", decoding: "async", referrerPolicy: "no-referrer", onError: fail, onLoad: (e) => e.target.naturalWidth < 40 ? fail() : Covers.mark(src, true) }));
  });
  const Top = ({ title, right }) => /* @__PURE__ */ React.createElement("header", { className: "top" }, /* @__PURE__ */ React.createElement("h1", null, title), right);
  const HUE = { characters: "#ff9fc5", relationships: "#ff5c38", communication: "#86c9ff", prose: "#fff3dc", world: "#b9e05c", tropes: "#ffc233", plot: "#ff8a3d", pacing: "#8fe0c2", payoff: "#b8a2ff", impact: "#4fb8a2" };
  const Bar = ({ name, v, max = 5, show, hue }) => /* @__PURE__ */ React.createElement("div", { className: "bar" }, /* @__PURE__ */ React.createElement("span", null, name), /* @__PURE__ */ React.createElement("u", null, /* @__PURE__ */ React.createElement("i", { style: { background: hue, width: Math.max(0, v / max * 100) + "%" } })), /* @__PURE__ */ React.createElement("b", null, show ?? v.toFixed(1)));
  const Seg = ({ opts, value, onPick, label }) => /* @__PURE__ */ React.createElement("div", { className: "seg", role: "group", "aria-label": label }, opts.map(([v, n]) => /* @__PURE__ */ React.createElement("button", { key: v, "aria-pressed": value === v, onClick: () => onPick(v) }, n)));
  function usePull(el, away, min, off) {
    const s = useRef(null);
    const to = (y, ease) => {
      const n = el.current;
      if (!n) return;
      n.style.animation = "none";
      n.style.transition = ease ? "transform .2s ease-out" : "none";
      n.style.transform = y ? "translateY(" + y + ")" : "";
    };
    const end = (ok) => () => {
      const g = s.current;
      s.current = null;
      if (!g) return;
      const now = Date.now(), p = g.pts.find((q) => now - q[0] < 110) || [now, g.d], v = (g.d - p[1]) / Math.max(16, now - p[0]);
      if (ok && (g.d > min && v > -0.2 || g.d > 20 && v > 0.25)) {
        to(off, true);
        el.current && el.current.parentNode.classList.add("going");
        setTimeout(away, 180);
      } else to("", true);
    };
    return { onPointerDown: (e) => {
      if (e.button || e.target.closest("button,a,input")) return;
      s.current = { y: e.clientY, d: 0, pts: [[Date.now(), 0]] };
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch (_) {
      }
    }, onPointerMove: (e) => {
      const g = s.current;
      if (!g) return;
      g.d = Math.max(0, e.clientY - g.y);
      g.pts.push([Date.now(), g.d]);
      if (g.pts.length > 40) g.pts.shift();
      to(g.d + "px");
    }, onPointerUp: end(true), onPointerCancel: end(false) };
  }
  function Toast({ t, done }) {
    const r = useRef(), pull = usePull(r, done, 26, "220px");
    return /* @__PURE__ */ React.createElement("div", { className: "toast", role: "status", ref: r, ...pull }, /* @__PURE__ */ React.createElement("span", null, t.m), t.undo && /* @__PURE__ */ React.createElement("button", { onClick: () => {
      t.undo();
      done();
    } }, t.label || "Undo"));
  }
  function Sheet({ title, onClose, onAll, children, bare: bare2 }) {
    const r = useRef(), pull = usePull(r, onAll || onClose, 110, "105%");
    useEffect(() => {
      const old = document.activeElement;
      r.current.focus();
      const k = (e) => {
        if (e.key === "Escape") {
          e.stopPropagation();
          onClose();
        }
      };
      const n = r.current;
      n.addEventListener("keydown", k);
      return () => {
        n.removeEventListener("keydown", k);
        old && old.focus && old.focus({ preventScroll: true });
      };
    }, []);
    return /* @__PURE__ */ React.createElement("div", { className: "veil", onClick: (e) => e.target === e.currentTarget && onClose() }, /* @__PURE__ */ React.createElement("section", { className: "sheet", role: "dialog", "aria-modal": "true", "aria-label": title, tabIndex: -1, ref: r }, /* @__PURE__ */ React.createElement("div", { className: "shead" + (bare2 ? " bare" : ""), ...pull }, /* @__PURE__ */ React.createElement("i", { className: "grab", "aria-hidden": "true" }), /* @__PURE__ */ React.createElement("b", null, title), /* @__PURE__ */ React.createElement("button", { className: "btn", onClick: onClose }, "Done")), /* @__PURE__ */ React.createElement("div", { className: "sbody" }, children)));
  }
  const sername = (b) => Series.names(b).map((s) => s.n + (s.k ? " #" + s.k : "")).join(" and ");
  const meta = (b, bare2) => [bare2 ? "" : sername(b), b.y ? b.y < 0 ? -b.y + " BC" : b.y : "", b.p && b.p + " pages"].filter(Boolean).join(" · ");
  const LEVEL = ["#ff5c38", "#ff8a3d", "#ffc233", "#b9e05c", "#8fe0c2"];
  const BITS = ["#ff5c38", "#ffc233", "#ff9fc5", "#86c9ff", "#b9e05c", "#b8a2ff"];
  const Confetti = () => /* @__PURE__ */ React.createElement("div", { className: "conf", "aria-hidden": "true" }, Array.from({ length: 34 }, (_, i) => /* @__PURE__ */ React.createElement("i", { key: i, style: { left: i * 29.7 % 100 + "%", background: BITS[i % 6], animationDelay: i * 37 % 40 / 100 + "s", "--x": i * 53 % 60 - 30 + "px", "--r": i * 97 % 720 - 360 + "deg" } })));
  const NAME = (c) => RUBRIC.find((x) => x.id === c).name;
  function Desk({ b }) {
    const { saveRating, rubric, openCat } = use();
    const r = b.r || {}, [on, setOn] = useState(null), box = useRef(), last = useRef("");
    const at = (e) => {
      const g = box.current.getBoundingClientRect(), i = Math.max(0, Math.min(9, Math.floor((e.clientX - g.left) / g.width * 10))), y = e.clientY - g.top - 26, v2 = y > 220 + 14 ? 0 : Math.max(1, Math.min(5, 5 - Math.floor(y / 44))), c2 = CATS[i];
      f = (e.clientX - g.left) / g.width * 10 - i;
      if (y > 250 && e.type === "pointerdown" || e.type === "pointermove" && (f < 0.14 || f > 0.86)) return;
      setOn(c2);
      if (last.current === c2 + v2) return;
      last.current = c2 + v2;
      if ((r[c2] || 0) !== v2) saveRating(b, c2, v2 || null);
    };
    const c = on || CATS.find((c2) => !r[c2]) || CATS[0], x = rubric.find((x2) => x2.id === c), v = r[c];
    return /* @__PURE__ */ React.createElement("div", { className: "col", style: { paddingTop: 16 } }, /* @__PURE__ */ React.createElement("p", { className: "sm soft" }, "Drag across the desk. Pull a fader to the floor to clear it."), /* @__PURE__ */ React.createElement("div", { className: "desk", ref: box, onPointerDown: (e) => {
      last.current = "";
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch (_) {
      }
      at(e);
    }, onPointerMove: (e) => {
      if (e.buttons || e.pointerType === "touch" && e.pressure > 0) at(e);
    } }, CATS.map((c2) => /* @__PURE__ */ React.createElement("div", { key: c2, role: "slider", tabIndex: 0, "aria-label": NAME(c2), "aria-valuemin": 0, "aria-valuemax": 5, "aria-valuenow": r[c2] || 0, onFocus: () => setOn(c2), onKeyDown: (e) => {
      const d = /Up|Right/.test(e.key) ? 1 : /Down|Left/.test(e.key) ? -1 : 0;
      if (!d) return;
      e.preventDefault();
      saveRating(b, c2, Math.max(0, Math.min(5, (r[c2] || 0) + d)) || null);
    } }, /* @__PURE__ */ React.createElement("b", null, r[c2] || "–"), [5, 4, 3, 2, 1].map((i) => /* @__PURE__ */ React.createElement("u", { key: i, style: r[c2] >= i ? { background: HUE[c2] } : null })), /* @__PURE__ */ React.createElement("span", { style: on === c2 ? { color: HUE[c2] } : null }, NAME(c2))))), /* @__PURE__ */ React.createElement("div", { className: "say" }, /* @__PURE__ */ React.createElement("h3", { style: { color: HUE[c] } }, x.name, v ? " " + v : ""), /* @__PURE__ */ React.createElement("p", { className: v ? "" : "soft" }, v ? x.levels[v - 1] : x.ask)), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("button", { className: "link sm", onClick: () => openCat(c) }, "What counts as ", x.name.toLowerCase(), "?")));
  }
  const draft = () => ls("play", null);
  function Modes({ b, mode }) {
    const { setPlay, books } = use(), d = draft(), same = d && d.id === b.id && d.mode === mode && (d.moves || Object.keys(d.ans || {})).length > 0, others = books.filter((x) => x.id !== b.id && rated(x.r) >= 3).length;
    return /* @__PURE__ */ React.createElement("div", { className: "panel", style: { marginTop: 18 } }, mode === "quiz" ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("h3", null, "Answer questions, get a score"), /* @__PURE__ */ React.createElement("p", null, "The questions are picked for this book from its genres, its length, where it sits in a series and other books you have scored. Answers are shuffled, so you can't aim for a number."), /* @__PURE__ */ React.createElement("div", { className: "row" }, same && /* @__PURE__ */ React.createElement("button", { className: "btn pri", onClick: () => setPlay({ b, mode, n: d.n, resume: d }) }, "Carry on"), /* @__PURE__ */ React.createElement("button", { className: "btn" + (same ? "" : " pri"), onClick: () => setPlay({ b, mode, n: 10 }) }, "10 questions"), /* @__PURE__ */ React.createElement("button", { className: "btn", onClick: () => setPlay({ b, mode, n: 20 }) }, "20 questions"))) : /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("h3", null, "Put it up against your shelf"), /* @__PURE__ */ React.createElement("p", null, others < 2 ? "This one compares the book with others you have scored. Score " + many(2 - others, "more book") + " another way first." : "For each category, choose which of two books did it better. Two or three taps settle where this one belongs."), others >= 2 && /* @__PURE__ */ React.createElement("div", { className: "row" }, same && /* @__PURE__ */ React.createElement("button", { className: "btn pri", onClick: () => setPlay({ b, mode, resume: d }) }, "Carry on"), /* @__PURE__ */ React.createElement("button", { className: "btn" + (same ? "" : " pri"), onClick: () => setPlay({ b, mode }) }, same ? "Start over" : "Start"))));
  }
  function Rate({ b }) {
    const { saveRating, rubric, books, openCat } = use(), [mode, setMode] = useUI("ratemode", "tap");
    const r = b.r || {}, n = rated(r), t = total(r);
    const [open, setOpen] = useState(null);
    const was = useRef(n), [won, setWon] = useState(null);
    useEffect(() => {
      if (n === 10 && was.current < 10) {
        const o = books.filter((x) => rated(x.r) >= 3), me = o.filter((x) => x.id !== b.id && total(x.r) > t).length + 1;
        setWon({ p: me, of: o.length });
      } else if (n < 10) setWon(null);
      was.current = n;
    }, [n]);
    return /* @__PURE__ */ React.createElement("section", { className: "rate" }, won && /* @__PURE__ */ React.createElement(Confetti, null), /* @__PURE__ */ React.createElement("div", { className: "tot" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h2", null, "Your rating"), /* @__PURE__ */ React.createElement("p", { className: "sm soft" }, n === 0 ? "Four ways to do it. Switch any time." : n < 10 ? n + " of 10 rated" + (n >= 3 ? ", scaled to 50" : "") : band(t))), /* @__PURE__ */ React.createElement("div", { className: "big" }, t || "–", /* @__PURE__ */ React.createElement("small", null, " / 50"))), /* @__PURE__ */ React.createElement("div", { style: { marginTop: 16 } }, /* @__PURE__ */ React.createElement(Seg, { label: "How to rate", opts: [["tap", "Tap"], ["desk", "Mixer"], ["quiz", "Quiz"], ["vs", "Versus"]], value: mode, onPick: setMode })), mode === "desk" && /* @__PURE__ */ React.createElement(Desk, { b }), (mode === "quiz" || mode === "vs") && /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(Modes, { b, mode }), n > 0 && /* @__PURE__ */ React.createElement("div", { style: { marginTop: 16 } }, CATS.map((c) => /* @__PURE__ */ React.createElement(Bar, { key: c, name: NAME(c), v: r[c] || 0, hue: HUE[c], show: r[c] ? String(r[c]) : "–" })))), mode === "tap" && rubric.map((c) => {
      const v = r[c.id];
      return /* @__PURE__ */ React.createElement("div", { className: "cat", key: c.id }, /* @__PURE__ */ React.createElement("div", { className: "row sp", style: { flexWrap: "nowrap" } }, /* @__PURE__ */ React.createElement("h3", null, c.name), /* @__PURE__ */ React.createElement("button", { className: "link sm", "aria-expanded": open === c.id, onClick: () => setOpen(open === c.id ? null : c.id) }, open === c.id ? "Hide levels" : "See levels")), /* @__PURE__ */ React.createElement("div", { className: "five", role: "radiogroup", "aria-label": c.name }, [1, 2, 3, 4, 5].map((i) => /* @__PURE__ */ React.createElement("button", { key: i, role: "radio", "aria-checked": v === i, "aria-label": i + ": " + c.levels[i - 1], className: v > i ? "on" : "", style: { "--h": LEVEL[v - 1] }, onClick: () => saveRating(b, c.id, v === i ? null : i) }, i))), open === c.id ? /* @__PURE__ */ React.createElement("div", { className: "lv" }, c.levels.map((l, i) => /* @__PURE__ */ React.createElement(React.Fragment, { key: i }, /* @__PURE__ */ React.createElement("b", null, i + 1), /* @__PURE__ */ React.createElement("span", null, l))), /* @__PURE__ */ React.createElement("span", null), /* @__PURE__ */ React.createElement("button", { className: "link", onClick: () => openCat(c.id) }, "Read the full guide to ", c.name.toLowerCase())) : /* @__PURE__ */ React.createElement("p", { className: v ? "" : "soft it" }, v ? c.levels[v - 1] : c.ask));
    }), won && /* @__PURE__ */ React.createElement("div", { className: "won", role: "status" }, /* @__PURE__ */ React.createElement("b", null, t), /* @__PURE__ */ React.createElement("p", null, band(t), ". ", won.of > 1 ? won.p === 1 ? "That makes it your number one of " + won.of + " scored books." : "It lands at number " + won.p + " of your " + won.of + " scored books." : "Your first full score.")), mode === "tap" && n > 0 && n < 10 && /* @__PURE__ */ React.createElement("p", { className: "sm soft", style: { marginTop: 12 } }, "Leave a category blank if it doesn't apply, such as tropes in a history book. Tap a number again to clear it."));
  }
  function replay(b, books, moves) {
    const used = {}, done = {}, n = moves.length;
    let k = 0;
    for (const c of CATS) {
      let lo = 1, hi = 5;
      for (; ; ) {
        if (lo >= hi) {
          done[c] = Math.max(1, Math.min(5, lo));
          break;
        }
        let a = null, x = null;
        for (const l of [1, 2, 3, 4, 5].filter((l2) => l2 >= lo && l2 <= hi).sort((p, q) => Math.abs(p - (lo + hi) / 2) - Math.abs(q - (lo + hi) / 2))) {
          x = Quiz.rival(b, books, c, used, l);
          if (x) {
            a = l;
            break;
          }
        }
        if (k >= n) return { done, cur: { c, lo, hi, a, x } };
        const m = moves[k++];
        if (m === "skip") {
          done[c] = 0;
          break;
        }
        if (typeof m === "number") {
          done[c] = m;
          break;
        }
        if (m === "even") {
          done[c] = a;
          break;
        }
        if (m === "up") {
          if (a >= hi) {
            done[c] = a;
            break;
          }
          lo = a + 1;
        } else {
          if (a <= lo) {
            done[c] = lo;
            break;
          }
          hi = a - 1;
        }
      }
    }
    return { done, cur: null };
  }
  function Play({ p, onClose }) {
    const { lib, books, rubric, saveMany, openCat } = use();
    const b = lib[p.b.id] || p.b, d = p.resume, [seed] = useState(() => d && d.seed || String(Date.now())), r = useRef(), pool = useMemo(() => books.filter((x) => x.id !== b.id && rated(x.r) >= 3), []);
    const qs = useMemo(() => p.mode === "quiz" ? Quiz.build(b, pool, p.n, seed) : [], []), [ans, setAns] = useState(d && d.ans || {}), [i, setI] = useState(d && d.i || 0), [mv, setMv] = useState(d && d.moves || []), [fix, setFix] = useState(null), [hit, setHit] = useState(null);
    const vs = p.mode === "vs" ? replay(b, pool, mv) : null, over = vs ? !vs.cur : i >= qs.length, c = over ? null : vs ? vs.cur.c : qs[i].c;
    useEffect(() => {
      r.current.focus();
    }, []);
    useEffect(() => {
      r.current.scrollTop = 0;
    }, [i, mv.length]);
    useEffect(() => keepUI("play", { id: b.id, mode: p.mode, n: p.n, seed, ans, i, moves: vs ? mv : void 0 }), [ans, i, mv]);
    const g = over ? vs ? Object.fromEntries(CATS.filter((c2) => vs.done[c2]).map((c2) => [c2, { v: vs.done[c2] }])) : Quiz.grade(qs, ans) : null, val = (c2) => fix && fix[c2] !== void 0 ? fix[c2] : g && g[c2] ? g[c2].v : 0;
    const back = () => {
      setFix(null);
      vs ? setMv(mv.slice(0, -1)) : setI(Math.max(0, i - 1));
    }, pick = (q2, v, k) => {
      if (hit !== null) return;
      setHit(k);
      setAns({ ...ans, [q2.id]: v });
      setTimeout(() => {
        setHit(null);
        setI(i + 1);
      }, 200);
    };
    const done = over ? 1 : vs ? CATS.indexOf(c) / 10 : i / qs.length, q = vs || over ? null : qs[i], T = Quiz.short(b);
    const save = () => {
      const o = {};
      CATS.forEach((c2) => {
        if (val(c2)) o[c2] = val(c2);
      });
      keepUI("play", null);
      saveMany(b, o);
      onClose();
    };
    const fin = over ? Object.fromEntries(CATS.map((c2) => [c2, val(c2)]).filter((x) => x[1])) : {}, tot = total(fin);
    return /* @__PURE__ */ React.createElement("div", { className: "play", ref: r, tabIndex: -1, role: "dialog", "aria-modal": "true", "aria-label": "Rate " + b.t, style: over ? null : { "--h": HUE[c], "--t": "#12251c" }, onKeyDown: (e) => {
      if (e.key === "Escape") onClose();
    } }, !over && /* @__PURE__ */ React.createElement("div", { className: "pbar", role: "progressbar", "aria-valuenow": Math.round(done * 100) }, /* @__PURE__ */ React.createElement("i", { style: { width: Math.max(3, done * 100) + "%" } })), /* @__PURE__ */ React.createElement("div", { className: "sctl" }, /* @__PURE__ */ React.createElement("button", { disabled: vs ? !mv.length : !i, style: { opacity: (vs ? mv.length : i) ? 1 : 0.35 }, onClick: back }, "Back"), /* @__PURE__ */ React.createElement("button", { onClick: onClose }, over ? "Leave without saving" : "Finish later")), over ? /* @__PURE__ */ React.createElement("div", { className: "res" }, /* @__PURE__ */ React.createElement(Confetti, null), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h2", null, T, " scores"), /* @__PURE__ */ React.createElement("p", { className: "big" }, tot || "–", /* @__PURE__ */ React.createElement("small", null, " / 50")), /* @__PURE__ */ React.createElement("p", { className: "soft" }, tot ? band(tot) + ". " : "", "Anything feel off? Nudge it before you save.")), /* @__PURE__ */ React.createElement("div", null, rubric.map((c2) => {
      const v = val(c2.id), was = b.r && b.r[c2.id];
      return /* @__PURE__ */ React.createElement("div", { className: "rrow", key: c2.id }, /* @__PURE__ */ React.createElement("h3", null, /* @__PURE__ */ React.createElement("i", { className: "dot", style: { background: HUE[c2.id] } }), c2.name), /* @__PURE__ */ React.createElement("div", { className: "step" }, /* @__PURE__ */ React.createElement("button", { "aria-label": "Lower " + c2.name, disabled: v < 1, onClick: () => setFix({ ...fix, [c2.id]: v - 1 }) }, "−"), /* @__PURE__ */ React.createElement("b", null, v || "–"), /* @__PURE__ */ React.createElement("button", { "aria-label": "Raise " + c2.name, disabled: v > 4, onClick: () => setFix({ ...fix, [c2.id]: v + 1 }) }, "+")), /* @__PURE__ */ React.createElement("p", { className: "sm soft" }, v ? c2.levels[v - 1] : "Left blank. The other scores are scaled up.", g[c2.id] && g[c2.id].close && (!fix || fix[c2.id] === void 0) ? " It was a close call with " + (v - 1) + "." : "", was && was !== v ? " It was " + was + " before." : ""));
    })), /* @__PURE__ */ React.createElement("div", { className: "row", style: { paddingBottom: 20 } }, /* @__PURE__ */ React.createElement("button", { className: "btn pri", disabled: !tot, onClick: save }, "Save these scores"), /* @__PURE__ */ React.createElement("button", { className: "btn", onClick: () => {
      setFix(null);
      setAns({});
      setMv([]);
      setI(0);
    } }, "Start over"))) : vs ? /* @__PURE__ */ React.createElement("div", { className: "qn", key: mv.length }, /* @__PURE__ */ React.createElement("p", { className: "kind" }, NAME(c)), vs.cur.x ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("h2", null, "Which had ", Quiz.THING[c], "?"), /* @__PURE__ */ React.createElement("div", { className: "duel" }, [[b, "up"], [vs.cur.x, "down"]].map(([x, m]) => /* @__PURE__ */ React.createElement("button", { key: m, onClick: () => setMv([...mv, m]) }, /* @__PURE__ */ React.createElement(Cover, { b: x }), /* @__PURE__ */ React.createElement("span", null, Quiz.short(x))))), /* @__PURE__ */ React.createElement("div", { className: "qa" }, /* @__PURE__ */ React.createElement("button", { style: { textAlign: "center" }, onClick: () => setMv([...mv, "even"]) }, "About even"))) : /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("h2", null, "Nothing on your shelf to compare. Which fits ", T, " best?"), /* @__PURE__ */ React.createElement("div", { className: "qa" }, [1, 2, 3, 4, 5].filter((l) => l >= vs.cur.lo && l <= vs.cur.hi).map((l) => /* @__PURE__ */ React.createElement("button", { key: l, onClick: () => setMv([...mv, l]) }, rubric.find((x) => x.id === c).levels[l - 1])))), /* @__PURE__ */ React.createElement("button", { className: "link", onClick: () => setMv([...mv, "skip"]) }, "Doesn't apply to this book")) : /* @__PURE__ */ React.createElement("div", { className: "qn", key: i }, /* @__PURE__ */ React.createElement("p", { className: "kind" }, NAME(c), " · ", i + 1, " of ", qs.length), /* @__PURE__ */ React.createElement("h2", null, q.q), q.vs && /* @__PURE__ */ React.createElement("div", { className: "duel sm" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement(Cover, { b })), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement(Cover, { b: q.vs }))), /* @__PURE__ */ React.createElement("div", { className: "qa" }, q.o.map((o, k) => /* @__PURE__ */ React.createElement("button", { key: k, className: hit === k || hit === null && ans[q.id] === o.v && !q.vs ? "on" : "", onClick: () => pick(q, o.v, k) }, o.a))), /* @__PURE__ */ React.createElement("button", { className: "link", onClick: () => pick(q, 0, 9) }, "Doesn't apply to this book")));
  }
  const Chev = () => /* @__PURE__ */ React.createElement("svg", { viewBox: "0 0 8 13", "aria-hidden": "true" }, /* @__PURE__ */ React.createElement("path", { d: "M1.500 1.500l5 5-5 5", fill: "none", stroke: "currentColor", strokeWidth: "2.200", strokeLinecap: "round", strokeLinejoin: "round" }));
  function BookSheet({ b0 }) {
    const { lib, eng, prefs, signals, put, patch, takeOff, close, open, P, say, feedback, store } = use();
    const [more, setMore] = useState({});
    const mine = !!lib[b0.id], b = mine ? { ...slim(b0), ...lib[b0.id] } : { ...slim(b0), ...more }, fact = { ...more, ...b };
    useEffect(() => {
      setMore({});
      if (!b0.ap && !String(b0.id).startsWith("l") && !b0.ol) return;
      let on = true;
      Lookup.info({ ...b0, core: -1 }).then((x) => on && setMore(x)).catch(() => {
      });
      return () => {
        on = false;
      };
    }, [b0.id]);
    const [about, setAbout] = useState(b.about ? { text: b.about, from: b.aboutFrom } : b0.d ? { text: b0.d, from: "Apple Books" } : null), [busy, setBusy] = useState(false), [err, setErr] = useState("");
    const [can, setCan] = useState(false);
    const top = useRef();
    useEffect(() => {
      top.current && top.current.scrollIntoView({ block: "end" });
      Lookup.canAsk().then(setCan);
    }, [b0.id]);
    const pred = useMemo(() => rated(b.r) >= 3 ? null : eng.predict(P, b), [P, b.id, rated(b.r) >= 3]);
    const like = useMemo(() => eng.similar(b, 10, (x) => !lib[x.id] && !(x.k > 1)), [b.id]);
    const doAbout = async () => {
      setBusy(true);
      setErr("");
      try {
        const r = await Lookup.about(b);
        setAbout(r);
        if (mine && r.text) patch(b, { about: r.text, aboutFrom: r.from, ...r.cov ? { cov: r.cov } : {} });
      } catch (e) {
        setErr(e.code === "rate_limited" ? "Too many requests right now. Try again in a minute." : "Could not get a description. Try again.");
      }
      setBusy(false);
    };
    const set = (s) => {
      if (b.status === s) return;
      const x = { status: s };
      if (s === "read" && !b.finished) x.finished = today();
      if (s === "reading" && !b.started) x.started = today();
      patch(b, x);
    };
    const pg0 = useRef(b.page || null);
    const ink = Fun.cloth(b);
    const world = useMemo(() => Worlds.of(b), [b.id]);
    return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("div", { ref: top, className: "bhead", style: { background: ink[0], color: ink[4] } }, /* @__PURE__ */ React.createElement(Art, { kind: Fun.motif(b.t + "h"), ink }), /* @__PURE__ */ React.createElement(Cover, { b }), /* @__PURE__ */ React.createElement("div", { className: "col", style: { gap: 6 } }, /* @__PURE__ */ React.createElement("h2", null, b.t), /* @__PURE__ */ React.createElement("div", { className: "who" }, Series.authors(b).map((x) => x.real ? /* @__PURE__ */ React.createElement("button", { key: x.a, className: "serl", "aria-label": "See every book by " + x.a, onClick: () => open({ type: "author", a: x.a }, true) }, x.a, /* @__PURE__ */ React.createElement(Chev, null)) : /* @__PURE__ */ React.createElement("span", { key: x.a }, x.a))), Series.names(b).map((s) => /* @__PURE__ */ React.createElement("button", { key: s.n, className: "serl", "aria-label": "See every book in " + s.n, onClick: () => open({ type: "series", b, s }, true) }, s.n, s.k ? " #" + s.k : "", /* @__PURE__ */ React.createElement(Chev, null))), world && !Series.names(b).some((s) => inWorld(world, s)) && /* @__PURE__ */ React.createElement("button", { className: "serl", "aria-label": "Reading order for " + world.name, onClick: () => open({ type: "series", b, s: { n: world.name }, w: world.id }, true) }, world.name, /* @__PURE__ */ React.createElement(Chev, null)), outOn(fact) && /* @__PURE__ */ React.createElement("p", null, /* @__PURE__ */ React.createElement("b", null, outOn(fact))), /* @__PURE__ */ React.createElement("p", { className: "sm soft" }, meta({ ...b, p: b.p || more.p, ...outOn(fact) ? { y: 0 } : {} }, true)), b.cnt > 0 && /* @__PURE__ */ React.createElement("p", { className: "sm soft" }, "Readers' average ", b.avg.toFixed(2), " of 5, from ", big(b.cnt), " ratings"), b.src && /* @__PURE__ */ React.createElement("p", { className: "sm soft" }, b.src))), b.g.length > 0 && /* @__PURE__ */ React.createElement("div", { className: "chips wrapc" }, b.g.map((g) => /* @__PURE__ */ React.createElement("span", { className: "tag", key: g }, g))), /* @__PURE__ */ React.createElement("div", { className: "col" }, /* @__PURE__ */ React.createElement(Seg, { label: "Shelf", opts: STATUS, value: b.status, onPick: set }), /* @__PURE__ */ React.createElement("div", { className: "row" }, /* @__PURE__ */ React.createElement("button", { className: "btn", "aria-pressed": !!b.owned, onClick: () => b.owned && !b.status && !rated(b.r) ? takeOff([b], "owned") : patch(b, { owned: !b.owned }) }, b.owned ? "I own it" : "Mark as owned"), /* @__PURE__ */ React.createElement("button", { className: "btn", "aria-pressed": !!b.fav, onClick: () => patch(b, { fav: !b.fav }) }, b.fav ? "Favorite" : "Mark as favorite"), mine && (b.status || rated(b.r) > 0 || !b.owned) && /* @__PURE__ */ React.createElement("button", { className: "btn bad", onClick: () => takeOff([b], b.status || "library") }, "Remove from ", b.status ? SNAME[b.status] : "library")), b.status === "reading" && /* @__PURE__ */ React.createElement("div", { className: "two" }, /* @__PURE__ */ React.createElement("label", { className: "f" }, "Page I'm on", /* @__PURE__ */ React.createElement("input", { type: "number", inputMode: "numeric", min: "0", value: b.page ?? "", onChange: (e) => {
      const v = e.target.value === "" ? null : Math.max(0, +e.target.value);
      const was = pg0.current ?? (b.started === today() ? 0 : null);
      if (v && was !== null) logPages(store, b.id, was, v);
      patch(b, { page: v });
    } })), /* @__PURE__ */ React.createElement("label", { className: "f" }, "Total pages", /* @__PURE__ */ React.createElement("input", { type: "number", inputMode: "numeric", min: "0", value: b.p || "", onChange: (e) => patch(b, { p: +e.target.value || 0 }) }))), b.status === "reading" && b.p > 0 && b.page > 0 && /* @__PURE__ */ React.createElement("div", { className: "bar", style: { gridTemplateColumns: "minmax(0,1fr) 54px" } }, /* @__PURE__ */ React.createElement("u", null, /* @__PURE__ */ React.createElement("i", { style: { width: Math.min(100, b.page / b.p * 100) + "%" } })), /* @__PURE__ */ React.createElement("b", null, Math.min(100, Math.round(b.page / b.p * 100)), "%")), b.status === "reading" && /* @__PURE__ */ React.createElement(Timer, { b }), b.status === "read" && /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("label", { className: "f" }, "Finished on", /* @__PURE__ */ React.createElement("input", { type: "date", value: b.finished || "", onChange: (e) => patch(b, { finished: e.target.value }) })), /* @__PURE__ */ React.createElement("div", { className: "row" }, /* @__PURE__ */ React.createElement("button", { className: "btn", onClick: () => {
      patch(b, { past: [...b.past || [], { f: b.finished || "", s: score(b) || 0 }], status: "reading", started: today(), page: null, finished: "" });
      say("Back on your Reading shelf. Your score stays until you change it");
    } }, "Read it again"))), b.past && b.past.length > 0 && /* @__PURE__ */ React.createElement("p", { className: "sm soft" }, "Read ", many(b.past.length, "time"), " before", b.past.some((x) => x.f) ? ": " + b.past.filter((x) => x.f).map((x) => nice(x.f)).join(", ") : "", ".")), /* @__PURE__ */ React.createElement(Circle, { b, mine: lib[b.id] }), pred && /* @__PURE__ */ React.createElement("section", { className: "panel" }, /* @__PURE__ */ React.createElement("div", { className: "row sp" }, /* @__PURE__ */ React.createElement("h3", null, "Estimated for you"), /* @__PURE__ */ React.createElement("span", { className: "est" }, pred.total, /* @__PURE__ */ React.createElement("small", null, " / 50"))), /* @__PURE__ */ React.createElement("p", { className: "sm soft" }, "From how you scored the most similar books on your shelves."), /* @__PURE__ */ React.createElement("div", null, CATS.map((c) => /* @__PURE__ */ React.createElement(Bar, { key: c, name: RUBRIC.find((x) => x.id === c).name, v: pred.cats[c], hue: HUE[c] })))), about && about.text ? /* @__PURE__ */ React.createElement("section", { className: "col" }, /* @__PURE__ */ React.createElement("h3", null, "About this book"), /* @__PURE__ */ React.createElement("p", { style: { whiteSpace: "pre-line" } }, about.text), /* @__PURE__ */ React.createElement("p", { className: "sm soft" }, about.from)) : about ? /* @__PURE__ */ React.createElement("p", { className: "soft" }, "No description found for this book.") : can && /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("button", { className: "btn", disabled: busy, onClick: doAbout }, busy ? "Looking it up" : "What is it about?"), err && /* @__PURE__ */ React.createElement("p", { className: "sm", role: "alert", style: { color: "var(--bad)", marginTop: 8 } }, err)), b.status === "read" || b.status === "dnf" || b.status === "reading" || rated(b.r) > 0 ? /* @__PURE__ */ React.createElement(Rate, { b }) : /* @__PURE__ */ React.createElement("button", { className: "btn pri", onClick: () => set("read") }, "I've read this. Rate it"), b.predAtRating && rated(b.r) >= 3 && /* @__PURE__ */ React.createElement("p", { className: "soft" }, "The app estimated ", b.predAtRating, " before you rated it. You gave it ", total(b.r), "."), mine && /* @__PURE__ */ React.createElement(Tags, { b }), mine && /* @__PURE__ */ React.createElement("label", { className: "f" }, "Notes", /* @__PURE__ */ React.createElement("textarea", { value: b.notes || "", placeholder: "Favorite scenes, who lent it to you, why it worked", onChange: (e) => patch(b, { notes: e.target.value }) })), !mine && /* @__PURE__ */ React.createElement("div", { className: "row" }, /* @__PURE__ */ React.createElement("button", { className: "btn", onClick: () => feedback(b, 1) }, "More like this"), /* @__PURE__ */ React.createElement("button", { className: "btn", onClick: () => open({ type: "no", b }) }, "Not for me")), like.length > 0 && /* @__PURE__ */ React.createElement("section", { className: "col" }, /* @__PURE__ */ React.createElement("h3", null, "Readers of this also rate highly"), /* @__PURE__ */ React.createElement("div", { className: "strip" }, like.map((x) => /* @__PURE__ */ React.createElement("button", { key: x.id, onClick: () => open({ type: "book", b: x }, true) }, /* @__PURE__ */ React.createElement(Cover, { b: x }), /* @__PURE__ */ React.createElement("span", null, x.t))))), /* @__PURE__ */ React.createElement("div", { className: "row sp sm" }, /* @__PURE__ */ React.createElement("a", { href: "https://openlibrary.org/search?q=" + encodeURIComponent(b.t + " " + b.a.split(",")[0]), target: "_blank", rel: "noopener" }, "Open Library"), +fact.ap > 0 && /* @__PURE__ */ React.createElement("a", { href: "https://books.apple.com/us/book/id" + +fact.ap, target: "_blank", rel: "noopener" }, "Apple Books"), b.gid && /* @__PURE__ */ React.createElement("a", { href: "https://www.goodreads.com/book/show/" + b.gid, target: "_blank", rel: "noopener" }, "Goodreads page")));
  }
  const serMemo = /* @__PURE__ */ new Map();
  function VolRow({ x, here, next, plain, first }) {
    const { eng, lib, P, open, patch } = use();
    const m = lib[x.b.id], sc = m && score(m), e = !sc && (m || {}).status !== "read" && eng.predict(P, x.b), num = x.k > 0 && !plain ? String(x.k) : "";
    return /* @__PURE__ */ React.createElement("div", { className: "vol" + (here ? " here" : "") + (plain ? " plain" : "") }, !plain && /* @__PURE__ */ React.createElement("b", { className: num.length > 2 ? "long" : "" }, num), /* @__PURE__ */ React.createElement("button", { onClick: () => open({ type: "book", b: m || x.b }, true), "aria-label": "Open " + (x.show || x.b.t) }, /* @__PURE__ */ React.createElement(Cover, { b: x.b })), /* @__PURE__ */ React.createElement("button", { onClick: () => open({ type: "book", b: m || x.b }, true) }, /* @__PURE__ */ React.createElement("h3", null, x.show || x.b.t), x.sub && /* @__PURE__ */ React.createElement("p", { className: "sm" }, x.sub), /* @__PURE__ */ React.createElement("p", { className: "sm soft" }, [x.y || (x.b.y ? x.b.y < 0 ? -x.b.y + " BC" : x.b.y : "No release date"), x.b.p > 0 && x.b.p + " pages"].filter(Boolean).join(" · ")), x.note && /* @__PURE__ */ React.createElement("p", { className: "sm soft" }, x.note), next ? /* @__PURE__ */ React.createElement("p", { className: "sm gold" }, /* @__PURE__ */ React.createElement("b", null, first ? "Start here" : "Next up", e ? (first ? ", est. " : ", estimated ") + e.total : "")) : e ? /* @__PURE__ */ React.createElement("p", { className: "sm soft" }, "Estimated ", e.total, " of 50") : null), m ? sc ? /* @__PURE__ */ React.createElement("span", { className: "est", style: { fontSize: 24 } }, sc) : /* @__PURE__ */ React.createElement("span", { className: "sm gold" }, SNAME[m.status] || "Owned") : x.b.y ? /* @__PURE__ */ React.createElement("button", { className: "btn", "aria-label": "Save " + x.b.t, onClick: () => patch(x.b, { status: "want" }) }, "Save") : /* @__PURE__ */ React.createElement("span", null));
  }
  const autMemo = /* @__PURE__ */ new Map();
  function AuthorSheet({ a }) {
    const { eng, lib, P, open } = use();
    const key = Series.akey(a), [web, setWeb] = useState(autMemo.get(key) || null), [by, setBy] = useUI("authorsort", "series");
    useEffect(() => {
      if (web || !Lookup.live) return;
      let on = true;
      Lookup.author(a).then((l) => {
        autMemo.set(key, l);
        on && setWeb(l);
      }).catch(() => {
      });
      return () => {
        on = false;
      };
    }, [key]);
    const S = useMemo(() => Series.author(eng, a, lib), [eng, lib, key]), ink = Fun.INKS[Object.keys(Fun.INKS)[Fun.hash(key) % 11]];
    const mine = S.all.map((x) => lib[x.b.id]).filter(Boolean), read = mine.filter((b) => b.status === "read"), sc = mine.map(score).filter(Boolean), avg = sc.length ? Math.round(sc.reduce((p, q) => p + q, 0) / sc.length) : 0;
    const more = useMemo(() => {
      const T = new Set(S.all.concat(S.extra).map((x) => Series.title(x.b)));
      return (web || []).filter((b) => {
        const t = Series.title(b);
        return !T.has(t) && !eng.match(b.t, b.a) && T.add(t);
      }).sort((x, y) => (y.y || 0) - (x.y || 0)).slice(0, 30);
    }, [web, S]);
    const flat = useMemo(() => by === "year" ? S.all.slice().sort((x, y) => (y.b.y || 0) - (x.b.y || 0)) : by === "best" ? S.all.map((x) => {
      const m = lib[x.b.id];
      return [x, m && score(m) || (eng.predict(P, x.b) || { total: (x.b.avg || 3) * 8 }).total];
    }).sort((x, y) => y[1] - x[1] || (y[0].b.cnt || 0) - (x[0].b.cnt || 0)).map((x) => x[0]) : null, [by, S, P]);
    const [lim, setLim] = useState(40);
    return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("div", { className: "mhead", style: { background: ink[0], color: ink[4], minHeight: 230 } }, /* @__PURE__ */ React.createElement(Art, { kind: ["eye", "sun", "petals", "moon"][Fun.hash(a) % 4], ink }), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h2", null, a), /* @__PURE__ */ React.createElement("p", null, many(S.all.length, "book")))), /* @__PURE__ */ React.createElement("p", { className: "soft" }, read.length ? "You have read " + read.length + (avg ? " and score this author " + avg + " of 50 on average." : ".") : mine.length ? many(mine.length, "book") + " on your shelves, none finished yet." : "You have not read this author yet."), S.all.length > 2 && /* @__PURE__ */ React.createElement(Seg, { label: "Order", opts: [["series", "By series"], ["year", "Newest"], ["best", "Best for you"]], value: by, onPick: setBy }), flat ? /* @__PURE__ */ React.createElement("section", null, flat.slice(0, lim).map((x) => /* @__PURE__ */ React.createElement(VolRow, { key: x.b.id, x, plain: true })), flat.length > lim && /* @__PURE__ */ React.createElement("button", { className: "btn", style: { marginTop: 16 }, onClick: () => setLim(lim + 60) }, "Show more")) : /* @__PURE__ */ React.createElement(React.Fragment, null, S.groups.map((g) => /* @__PURE__ */ React.createElement("section", { className: "grp", key: g.name }, /* @__PURE__ */ React.createElement("button", { className: "serh", "aria-label": "Open the series " + g.name, onClick: () => open({ type: "series", b: g.b, s: g.s }, true) }, /* @__PURE__ */ React.createElement("h2", null, g.name), /* @__PURE__ */ React.createElement(Chev, null)), /* @__PURE__ */ React.createElement("div", null, g.list.map((x) => /* @__PURE__ */ React.createElement(VolRow, { key: x.b.id, x }))))), S.solo.length > 0 && /* @__PURE__ */ React.createElement("section", { className: "grp" }, S.groups.length > 0 && /* @__PURE__ */ React.createElement("h2", { style: { margin: "8px 0" } }, S.groups.length ? "Other books" : ""), /* @__PURE__ */ React.createElement("div", null, S.solo.slice(0, lim).map((x) => /* @__PURE__ */ React.createElement(VolRow, { key: x.b.id, x, plain: true }))), S.solo.length > lim && /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("button", { className: "btn", onClick: () => setLim(lim + 60) }, "Show more")))), more.length > 0 && /* @__PURE__ */ React.createElement("section", { className: "grp" }, /* @__PURE__ */ React.createElement("h2", { style: { marginBottom: 8 } }, "Also on Open Library"), /* @__PURE__ */ React.createElement("div", null, more.map((b) => /* @__PURE__ */ React.createElement(VolRow, { key: b.id, x: { b, k: 0 }, plain: true })))), S.extra.length > 0 && /* @__PURE__ */ React.createElement("details", null, /* @__PURE__ */ React.createElement("summary", null, /* @__PURE__ */ React.createElement("h3", null, "Box sets and other editions")), /* @__PURE__ */ React.createElement("div", null, S.extra.slice(0, 40).map((x) => /* @__PURE__ */ React.createElement(VolRow, { key: x.b.id, x, plain: true })))));
  }
  const inWorld = (w, s) => {
    const k = Series.norm(s.n);
    return Series.norm(w.name) === k || new Set(w.rows.map((r) => r.s)).size === 1;
  };
  function WorldSheet({ w, b, scope }) {
    const { eng, lib, open, put, store, say } = use();
    const kinds = Worlds.orders(w), [pick, setBy] = useUI("worldsort", "rec"), by = kinds.some((k) => k[0] === pick) ? pick : "rec", nextRef = useRef(null);
    const O = useMemo(() => Worlds.order(eng, w, by, lib), [eng, w, by, lib]), ink = Fun.INKS[Object.keys(Fun.INKS)[Fun.hash(w.id) % 11]], st = (x) => (lib[x.b.id] || {}).status, all = [...O.list, ...O.rest];
    const read = all.filter((x) => st(x) === "read").length, begun = all.some((x) => ["read", "reading"].includes(st(x))), next = O.list.find((x) => !["read", "reading", "dnf"].includes(st(x))), left = all.filter((x) => !lib[x.b.id]);
    const saveAll = () => {
      left.forEach((x) => put("books", x.b.id, { ...slim(x.b), status: "want", added: Date.now() }));
      const ids = left.map((x) => x.b.id);
      say(many(ids.length, "book") + " saved to your to-read shelf", () => ids.forEach((i) => store.del("books", i)));
    };
    const one = new Set(w.rows.map((r) => r.s)).size === 1, row = (x, n) => /* @__PURE__ */ React.createElement(VolRow, { key: x.i, x: { b: x.b, k: n, y: x.y, note: x.note, show: /[^\u0000-\u024f\u2000-\u206f]/.test(x.b.t) || /^(Krew|Miecz|Czas|Chrzest|Wie|Pani)/.test(x.b.t) ? x.t[0] : "", sub: one || by === "set" ? "" : x.s + (x.k >= 1 && x.k % 1 === 0 ? " #" + x.k : "") }, plain: !n, here: !!b && x.b.id === b.id, next: next === x, first: !begun });
    const groups = [];
    if (by === "set") for (const x of O.list) {
      const g = groups[groups.length - 1];
      g && g.s === x.s ? g.l.push(x) : groups.push({ s: x.s, l: [x] });
    }
    const cell = (x, n) => next === x ? /* @__PURE__ */ React.createElement("div", { ref: nextRef, key: x.i }, row(x, n)) : row(x, n);
    return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("div", { className: "mhead", style: { background: ink[0], color: ink[4], minHeight: 230 } }, /* @__PURE__ */ React.createElement(Art, { kind: ["stack", "steps", "pillars"][Fun.hash(w.id) % 3], ink }), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h2", null, w.name), /* @__PURE__ */ React.createElement("p", null, /* @__PURE__ */ React.createElement("button", { className: "in", onClick: () => open({ type: "author", a: w.by[0] }, true) }, w.by[0]), " · ", many(all.length, "book")))), scope, /* @__PURE__ */ React.createElement("section", { className: "col" }, /* @__PURE__ */ React.createElement("div", { className: "chips wrapc", role: "group", "aria-label": "Reading order" }, kinds.map(([k, n]) => /* @__PURE__ */ React.createElement("button", { key: k, className: "btn", "aria-pressed": by === k, onClick: () => setBy(k) }, n))), /* @__PURE__ */ React.createElement("p", { className: "soft", role: "status" }, O.why), /* @__PURE__ */ React.createElement("div", { className: "pips", "aria-hidden": "true" }, O.list.slice(0, 60).map((x) => /* @__PURE__ */ React.createElement("i", { key: x.i, className: st(x) || "" }))), /* @__PURE__ */ React.createElement("div", { className: "row sp" }, /* @__PURE__ */ React.createElement("p", { className: "soft" }, read === all.length ? "You have read all of it." : read ? "You have read " + read + " of " + all.length + "." : "You have not finished any of these yet."), next && O.list.indexOf(next) > 4 && /* @__PURE__ */ React.createElement("button", { className: "btn", onClick: () => nextRef.current && nextRef.current.scrollIntoView({ block: "center" }) }, "Go to next up"))), by === "set" ? groups.map((g) => /* @__PURE__ */ React.createElement("section", { className: "grp", key: g.s }, /* @__PURE__ */ React.createElement("h2", null, g.s), /* @__PURE__ */ React.createElement("div", null, g.l.map((x) => cell(x, x.k >= 1 && x.k % 1 === 0 ? x.k : 0))))) : /* @__PURE__ */ React.createElement("section", null, O.list.map((x, i) => cell(x, i + 1))), O.rest.length > 0 && /* @__PURE__ */ React.createElement("section", null, /* @__PURE__ */ React.createElement("h2", { style: { marginBottom: 6 } }, "Read any time"), O.rest.map((x) => row(x, 0))), left.length > 1 && /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("button", { className: "btn", onClick: saveAll }, "Save ", left.length === all.length ? "all " + left.length : "the other " + left.length, " to read")));
  }
  function SeriesSheet({ b, s, w }) {
    const [scope, setScope] = useUI("serscope", "world");
    const W = useMemo(() => w ? Worlds.get(w) : Worlds.of(b), [w, b]);
    if (!W) return /* @__PURE__ */ React.createElement(OneSeries, { b, s });
    const pick = w ? null : /* @__PURE__ */ React.createElement(Seg, { label: "Show", opts: [["world", inWorld(W, s) ? "Reading orders" : W.name], ["one", inWorld(W, s) ? "Every edition" : s.n]], value: scope, onPick: setScope });
    return w || scope === "world" ? /* @__PURE__ */ React.createElement(WorldSheet, { w: W, b, scope: pick }) : /* @__PURE__ */ React.createElement(OneSeries, { b, s, scope: pick });
  }
  function OneSeries({ b, s, scope }) {
    const { eng, lib, P, open, put, patch, store, say } = use();
    const key = Series.norm(s.n) + "|" + b.a;
    const [web, setWeb] = useState(serMemo.get(key) || null);
    useEffect(() => {
      if (web || !Lookup.live) return;
      let on = true;
      Lookup.series(s.n, b.a.split(",")[0]).then((l) => {
        l = l.map((x) => {
          const hit = eng.match(x.b.t, x.b.a);
          return hit ? { ...x, b: hit } : x;
        });
        serMemo.set(key, l);
        on && setWeb(l);
      }).catch(() => {
      });
      return () => {
        on = false;
      };
    }, [key]);
    const S = useMemo(() => Series.build(eng, b, s, lib, [...Series.later(eng, s, b), ...web || []]), [eng, web, lib, key]);
    const ink = Fun.INKS[Object.keys(Fun.INKS)[Fun.hash(S.key) % 11]], of = (x) => lib[x.b.id], st = (x) => (of(x) || {}).status, all = [...S.list, ...S.loose], read = S.list.filter((x) => st(x) === "read").length, whole = S.list.filter((x) => x.k % 1 === 0);
    const far = Math.max(0, ...S.list.filter((x) => ["read", "reading"].includes(st(x))).map((x) => x.k)), next = read || far ? S.list.find((x) => x.k > far && !["read", "reading", "dnf"].includes(st(x))) : null, left = S.list.filter((x) => !of(x) && x.b.y > 0);
    const saveAll = () => {
      left.forEach((x) => put("books", x.b.id, { ...slim(x.b), status: "want", added: Date.now() }));
      const ids = left.map((x) => x.b.id);
      say(many(ids.length, "book") + " saved to your to-read shelf", () => ids.forEach((i) => store.del("books", i)));
    };
    const rows = [];
    let gi = 0;
    for (const x of S.list) {
      const g = [];
      while (gi < S.gaps.length && S.gaps[gi] < x.k) g.push(S.gaps[gi++]);
      if (g.length) rows.push({ g });
      rows.push(x);
    }
    const Vol = (x) => /* @__PURE__ */ React.createElement(VolRow, { key: x.b.id, x, here: x.b.id === b.id, next: next && next.b.id === x.b.id });
    return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("div", { className: "mhead", style: { background: ink[0], color: ink[4], minHeight: 230 } }, /* @__PURE__ */ React.createElement(Art, { kind: ["stack", "steps", "pillars"][Fun.hash(S.name) % 3], ink }), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h2", null, S.name), /* @__PURE__ */ React.createElement("p", null, Series.authors(b)[0] && Series.authors(b)[0].real ? /* @__PURE__ */ React.createElement("button", { className: "in", onClick: () => open({ type: "author", a: Series.authors(b)[0].a }, true) }, Series.authors(b)[0].a) : b.a.split(",")[0], " · ", many(all.length, "book")))), scope, S.list.length > 1 && /* @__PURE__ */ React.createElement("section", { className: "col" }, /* @__PURE__ */ React.createElement("div", { className: "pips", "aria-hidden": "true" }, (whole.length > 1 ? whole : S.list).slice(0, 60).map((x) => /* @__PURE__ */ React.createElement("i", { key: x.b.id, className: st(x) || "" }))), /* @__PURE__ */ React.createElement("p", { className: "soft" }, read === S.list.length ? "You have read all of it." : read ? "You have read " + read + " of " + S.list.length + "." : "You have not finished any of these yet."), left.length > 1 && /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("button", { className: "btn", onClick: saveAll }, "Save ", left.length === S.list.length ? "all " + left.length : "the other " + left.length, " to read"))), /* @__PURE__ */ React.createElement("section", null, rows.map((x, i) => x.g ? /* @__PURE__ */ React.createElement("p", { className: "gap sm soft", key: "g" + i }, x.g.length === 1 ? "Book " + x.g[0] + " is" : "Books " + (x.g.length > 2 && x.g[x.g.length - 1] - x.g[0] === x.g.length - 1 ? x.g[0] + " to " + x.g[x.g.length - 1] : x.g.slice(0, -1).join(", ") + " and " + x.g[x.g.length - 1]) + " are", " missing from the app's catalogue. Find can look for ", x.g.length === 1 ? "it" : "them", ".") : Vol(x))), S.loose.length > 0 && /* @__PURE__ */ React.createElement("section", null, S.list.length > 0 && /* @__PURE__ */ React.createElement("h2", { style: { marginBottom: 6 } }, "Prequels and extras"), S.loose.map(Vol)), S.extra.length > 0 && /* @__PURE__ */ React.createElement("details", null, /* @__PURE__ */ React.createElement("summary", null, /* @__PURE__ */ React.createElement("h3", null, "Box sets and other editions")), /* @__PURE__ */ React.createElement("div", null, S.extra.slice(0, 20).map((x) => Vol({ ...x, k: 0 })))));
  }
  function NoSheet({ b }) {
    const { feedback, close, setGenre, prefs } = use();
    const [why, setWhy] = useState([]);
    const tog = (w) => setWhy((x) => x.includes(w) ? x.filter((y) => y !== w) : [...x, w]);
    const gs = b.g.filter((g) => !["Contemporary", "Nonfiction"].includes(g) || b.g.length < 3), pick = why.filter((w) => w[0] === "g").map((w) => w.slice(2));
    return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("div", { style: { display: "grid", gridTemplateColumns: "64px minmax(0,1fr)", gap: 14, alignItems: "center" } }, /* @__PURE__ */ React.createElement(Cover, { b }), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h2", null, b.t), /* @__PURE__ */ React.createElement("p", { className: "soft" }, b.a))), /* @__PURE__ */ React.createElement("div", { className: "col" }, /* @__PURE__ */ React.createElement("h3", null, "What put you off?"), /* @__PURE__ */ React.createElement("p", { className: "soft sm" }, "Pick any that fit. The more you tell it, the less it guesses."), /* @__PURE__ */ React.createElement("div", { className: "chips wrapc" }, gs.map((g) => /* @__PURE__ */ React.createElement("button", { key: g, className: "btn", "aria-pressed": why.includes("g:" + g), onClick: () => tog("g:" + g) }, g)), /* @__PURE__ */ React.createElement("button", { className: "btn", "aria-pressed": why.includes("a"), onClick: () => tog("a") }, "This author"))), /* @__PURE__ */ React.createElement("button", { className: "btn pri", onClick: () => {
      feedback(b, -1, why);
      close();
    } }, why.length ? "Show me less of that" : "Just this book"), pick.map((g) => prefs.genres[g] !== "never" && /* @__PURE__ */ React.createElement("button", { key: g, className: "btn bad", onClick: () => {
      feedback(b, -1, why);
      setGenre(g, "never");
      close();
    } }, "Never suggest ", g, " again")));
  }
  function Starter({ n0 = 8 }) {
    const { eng, lib, quickAdd, signals } = use();
    const [n, setN] = useState(n0);
    const first = useMemo(() => eng.recommend([], [], DEFAULT_PREFS, { n: 48 }).list.map((x) => x.b), [eng]);
    const [done, setDone] = useState({});
    const rows = first.filter((b) => !lib[b.id] || done[b.id]).slice(0, n);
    return /* @__PURE__ */ React.createElement("section", { className: "col" }, /* @__PURE__ */ React.createElement("h2", null, "Which of these have you read?"), /* @__PURE__ */ React.createElement("p", { className: "soft" }, "A quick verdict is enough to start. You can score any of them in full later. Skip the ones you haven't read."), /* @__PURE__ */ React.createElement("div", { className: "list" }, rows.map((b) => /* @__PURE__ */ React.createElement("div", { className: "start", key: b.id }, /* @__PURE__ */ React.createElement(Cover, { b }), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h3", null, b.t), /* @__PURE__ */ React.createElement("p", { className: "sm soft" }, b.a.split(",")[0])), /* @__PURE__ */ React.createElement(Seg, { label: "Verdict on " + b.t, opts: [[5, "Loved it"], [3, "It was OK"], [1, "Not for me"]], value: lib[b.id] && lib[b.id].quick, onPick: (v) => {
      setDone((d) => ({ ...d, [b.id]: 1 }));
      quickAdd(b, v);
    } })))), n < first.length && /* @__PURE__ */ React.createElement("button", { className: "btn", onClick: () => setN(n + 8) }, "Show more books"));
  }
  const Spine = ({ b, onClick }) => {
    const k = Fun.cloth(b), h = Fun.hash(b.t), s = score(b);
    return /* @__PURE__ */ React.createElement("button", { onClick, "aria-label": b.t + " by " + b.a + (s ? ", " + s + " of 50" : ""), style: { background: k[0], color: k[4], width: Math.max(32, Math.min(66, 22 + (b.p || 300) / 22)), height: 142 + h % 5 * 8, "--b": k[1] } }, /* @__PURE__ */ React.createElement("b", null, b.t.split(/[:(]/)[0]), s > 0 && /* @__PURE__ */ React.createElement("i", { style: { background: k[4], color: k[0] } }, s));
  };
  const SORTS = [["score", "Total score"], ...RUBRIC.map((c) => ["c:" + c.id, c.name]), ["finished", "Date finished"], ["added", "Date added"], ["t", "Title"], ["a", "Author"], ["y", "Year published"], ["p", "Length"]];
  const ls = (k, d) => {
    try {
      return JSON.parse(localStorage.getItem("nn-ui-" + k)) ?? d;
    } catch (e) {
      return d;
    }
  };
  function useUI(k, d) {
    const [v, s] = useState(() => ls(k, d));
    return [v, (x) => {
      s(x);
      try {
        localStorage.setItem("nn-ui-" + k, JSON.stringify(x));
      } catch (e) {
      }
    }];
  }
  function Library() {
    const { books, open, go, takeOff, moveTo } = use();
    const [edit, setEdit] = useState(null);
    const tog = (id) => setEdit((e) => {
      const n = new Set(e);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });
    const pk = (b) => edit ? { className: "pickable", "aria-pressed": edit.has(b.id), onClick: () => tog(b.id) } : { onClick: () => open({ type: "book", b }) };
    const [shelf0, setShelf] = useUI("shelf", "read"), [sort, setSort] = useUI("sort", "score"), [up, setUp] = useUI("up", false), [view, setView] = useUI("view", "covers"), [g, setG] = useState(""), [q, setQ] = useState(""), [lim, setLim] = useState(120);
    const on = { read: (b) => b.status === "read", reading: (b) => b.status === "reading", want: (b) => b.status === "want", owned: (b) => b.owned, dnf: (b) => b.status === "dnf" };
    const mineTags = tagsOf(books);
    for (const x of mineTags) on["t:" + x] = (b) => (b.tags || []).includes(x);
    const shelf = on[shelf0] ? shelf0 : "read";
    const base = books.filter(on[shelf]), cat = sort.startsWith("c:") ? sort.slice(2) : null;
    const gs = useMemo(() => [...new Set(base.flatMap((b) => b.g))].sort(), [books, shelf]);
    const val = (b) => cat ? b.r && b.r[cat] || 0 : sort === "score" ? score(b) : sort === "t" ? b.t.replace(/^(the|a|an) /i, "").toLowerCase() : sort === "a" ? b.a.split(",")[0].split(" ").pop().toLowerCase() : b[sort] || 0;
    const list = base.filter((b) => (!g || b.g.includes(g)) && (!q || (b.t + " " + b.a + " " + (b.s || "")).toLowerCase().includes(q.toLowerCase()))).sort((x, y) => {
      const a = val(x), b = val(y);
      const e = (v) => v === 0 || v === "";
      if (e(a) !== e(b)) return e(a) ? 1 : -1;
      const txt = sort === "t" || sort === "a";
      const d = a < b ? -1 : a > b ? 1 : cat ? score(x) - score(y) : 0;
      return (txt ? 1 : -1) * (up ? -1 : 1) * d || x.t.localeCompare(y.t);
    });
    const tabs = [["read", "Read"], ["reading", "Reading"], ["want", "To read"], ["owned", "Owned"], ["dnf", "Stopped"], ...mineTags.map((x) => ["t:" + x, x])];
    if (!books.length) return /* @__PURE__ */ React.createElement("div", { className: "wrap" }, /* @__PURE__ */ React.createElement(Top, { title: "Library" }), /* @__PURE__ */ React.createElement("p", null, "Your shelves are empty. Look up a book to rate it in full, or start with a few quick verdicts below."), /* @__PURE__ */ React.createElement("button", { className: "btn pri", onClick: () => go("find") }, "Look up a book"), /* @__PURE__ */ React.createElement(Starter, null));
    const pts = (b) => cat ? b.r && b.r[cat] ? /* @__PURE__ */ React.createElement(React.Fragment, null, b.r[cat], /* @__PURE__ */ React.createElement("small", null, " / 5")) : null : score(b) ? /* @__PURE__ */ React.createElement(React.Fragment, null, score(b), /* @__PURE__ */ React.createElement("small", null, " ", rated(b.r) ? "/ 50" : "quick")) : null;
    return /* @__PURE__ */ React.createElement("div", { className: "wrap" }, /* @__PURE__ */ React.createElement(Top, { title: "Library", right: base.length > 0 && /* @__PURE__ */ React.createElement("button", { className: "btn", "aria-pressed": !!edit, onClick: () => setEdit(edit ? null : /* @__PURE__ */ new Set()) }, edit ? "Done" : "Edit") }), /* @__PURE__ */ React.createElement("div", { className: "col" }, /* @__PURE__ */ React.createElement("div", { className: "chips", role: "group", "aria-label": "Shelf" }, tabs.map(([k, n]) => /* @__PURE__ */ React.createElement("button", { key: k, className: "btn", "aria-pressed": shelf === k, onClick: () => {
      setShelf(k);
      setG("");
      setEdit(null);
    } }, n, " ", books.filter(on[k]).length))), base.length > 0 && /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("div", { className: "two" }, /* @__PURE__ */ React.createElement("label", { className: "f" }, "Sort by", /* @__PURE__ */ React.createElement("select", { value: sort, onChange: (e) => setSort(e.target.value) }, SORTS.map(([k, n]) => /* @__PURE__ */ React.createElement("option", { key: k, value: k }, n)))), /* @__PURE__ */ React.createElement("label", { className: "f" }, "Genre", /* @__PURE__ */ React.createElement("select", { value: g, onChange: (e) => setG(e.target.value) }, /* @__PURE__ */ React.createElement("option", { value: "" }, "All genres"), gs.map((x) => /* @__PURE__ */ React.createElement("option", { key: x }, x))))), /* @__PURE__ */ React.createElement("div", { className: "row sp", style: { flexWrap: "nowrap" } }, /* @__PURE__ */ React.createElement("button", { className: "btn", onClick: () => setUp(!up) }, sort === "t" || sort === "a" ? up ? "Z to A" : "A to Z" : sort === "finished" || sort === "added" || sort === "y" ? up ? "Oldest first" : "Newest first" : sort === "p" ? up ? "Shortest first" : "Longest first" : up ? "Lowest first" : "Highest first"), /* @__PURE__ */ React.createElement("div", { style: { width: 212 } }, /* @__PURE__ */ React.createElement(Seg, { label: "View", opts: [["covers", "Covers"], ["spines", "Spines"], ["list", "List"]], value: view, onPick: setView }))), base.length > 12 && /* @__PURE__ */ React.createElement("input", { id: "libq", type: "search", "aria-label": "Filter this shelf", placeholder: "Filter this shelf", value: q, onChange: (e) => setQ(e.target.value) }))), !base.length ? /* @__PURE__ */ React.createElement("p", { className: "soft" }, { read: "Nothing here yet. Finished books land on this shelf.", reading: "Nothing on the go. Set a book to Reading and track your page here.", want: "Save books here from Find or For you.", owned: "Mark a book as owned from its page and it appears here.", dnf: "Books you gave up on. They teach the suggestions too." }[shelf]) : view === "spines" && !edit ? /* @__PURE__ */ React.createElement("div", { className: "spines" }, list.slice(0, lim).map((b) => /* @__PURE__ */ React.createElement(Spine, { key: b.id, b, onClick: () => open({ type: "book", b }) }))) : view !== "list" ? /* @__PURE__ */ React.createElement("div", { className: "shelf" }, list.slice(0, lim).map((b) => /* @__PURE__ */ React.createElement("button", { key: b.id, ...pk(b), "aria-label": b.t + (score(b) ? ", " + score(b) + " of 50" : "") }, edit && /* @__PURE__ */ React.createElement("span", { className: "tick" }), /* @__PURE__ */ React.createElement(Cover, { b }), pts(b) ? /* @__PURE__ */ React.createElement("span", { className: "sc" }, pts(b)) : /* @__PURE__ */ React.createElement("span", { className: "sm soft" }, b.status === "reading" && b.p && b.page ? Math.min(100, Math.round(b.page / b.p * 100)) + "%" : b.status === "read" ? "Not rated" : "")))) : /* @__PURE__ */ React.createElement("div", { className: "list" }, list.slice(0, lim).map((b) => {
      const k = pk(b);
      return /* @__PURE__ */ React.createElement("button", { key: b.id, ...k, className: "item " + (k.className || "") }, edit && /* @__PURE__ */ React.createElement("span", { className: "tick" }), /* @__PURE__ */ React.createElement(Cover, { b }), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h3", null, b.t), /* @__PURE__ */ React.createElement("p", { className: "sm soft" }, b.a.split(",")[0], sort === "finished" && b.finished ? " · " + nice(b.finished) : sort === "y" && b.y ? " · " + b.y : sort === "p" && b.p ? " · " + b.p + " pages" : "")), pts(b) ? /* @__PURE__ */ React.createElement("span", { className: "n" }, pts(b)) : /* @__PURE__ */ React.createElement("span", { className: "sm soft" }, shelf === "owned" || shelf[1] === ":" ? SNAME[b.status] || "" : "Not rated"));
    })), list.length > lim && /* @__PURE__ */ React.createElement("button", { className: "btn", onClick: () => setLim(lim + 120) }, "Show more"), edit && /* @__PURE__ */ React.createElement("div", { className: "editbar" }, /* @__PURE__ */ React.createElement("p", { role: "status" }, edit.size ? many(edit.size, "book") + " picked" : "Tap the books you want to remove or move"), edit.size > 0 && (() => {
      const l = base.filter((b) => edit.has(b.id));
      return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("button", { className: "btn bad", onClick: () => {
        takeOff(l, shelf);
        setEdit(null);
      } }, "Remove"), /* @__PURE__ */ React.createElement("select", { "aria-label": "Move to another shelf", value: "", onChange: (e) => {
        moveTo(l, e.target.value);
        setEdit(null);
      } }, /* @__PURE__ */ React.createElement("option", { value: "" }, "Move to"), STATUS.filter((x) => x[0] !== shelf).map(([k, n]) => /* @__PURE__ */ React.createElement("option", { key: k, value: k }, n))));
    })()));
  }
  function Row({ b, note }) {
    const { lib, open, patch } = use();
    const m = lib[b.id];
    return /* @__PURE__ */ React.createElement("div", { className: "item" }, /* @__PURE__ */ React.createElement("button", { onClick: () => open({ type: "book", b }), "aria-label": "Open " + b.t }, /* @__PURE__ */ React.createElement(Cover, { b })), /* @__PURE__ */ React.createElement("button", { onClick: () => open({ type: "book", b }) }, /* @__PURE__ */ React.createElement("h3", null, b.t), /* @__PURE__ */ React.createElement("p", { className: "sm soft" }, b.a, !outOn(b) && b.y ? " · " + b.y : ""), outOn(b) ? /* @__PURE__ */ React.createElement("p", { className: "sm gold" }, /* @__PURE__ */ React.createElement("b", null, outOn(b))) : note ? /* @__PURE__ */ React.createElement("p", { className: "sm soft" }, note) : null), m ? /* @__PURE__ */ React.createElement("span", { className: "sm gold" }, SNAME[m.status] || "Owned") : /* @__PURE__ */ React.createElement("button", { className: "btn", "aria-label": "Add " + b.t + " to your to-read shelf", onClick: () => patch(b, { status: "want" }) }, "Save"));
  }
  const KNOWN = ["Sarah J. Maas", "Brandon Sanderson", "Rebecca Yarros", "Emily Henry", "Stephen King", "Freida McFadden", "Holly Black", "V.E. Schwab"];
  const myAuthors = (books) => {
    const w = {};
    for (const b of books) {
      if (b.priv || b.status === "dnf") continue;
      const a = Series.authors(b)[0];
      if (!a || !a.real) continue;
      const s = score(b);
      w[a.a] = (w[a.a] || 0) + (s ? Math.max(0, s - 25) / 10 : 0.5) + (b.fav ? 1 : 0);
    }
    return Object.entries(w).filter((x) => x[1] > 0).sort((x, y) => y[1] - x[1]).slice(0, 8).map((x) => x[0]);
  };
  function Fresh() {
    const { eng, full, books } = use();
    const mine = useMemo(() => myAuthors(books), []), who = mine.length > 2 ? mine : KNOWN, key = who.join("|"), old = ls("newbooks", null), [l, setL] = useState(old && old.key === key ? old.l : null), [all, setAll] = useState(false);
    useEffect(() => {
      if (!Lookup.live || !full || old && old.key === key && old.day === today()) return;
      let on = true;
      Lookup.upcoming(who, eng).then((x) => {
        if (!on || !x.length) return;
        const s = x.slice(0, 40).map((b) => ({ ...slim(b), d: b.d, core: -1 }));
        keepUI("newbooks", { key, day: today(), l: s });
        setL(s);
      }).catch(() => {
      });
      return () => {
        on = false;
      };
    }, [full, key]);
    const t = today(), soon = (l || []).filter((b) => b.out > t), now = (l || []).filter((b) => b.out <= t).reverse();
    if (!soon.length && !now.length) return null;
    const n = all ? 99 : 4;
    return /* @__PURE__ */ React.createElement("section", { className: "col" }, /* @__PURE__ */ React.createElement("h2", null, "Coming soon and new"), /* @__PURE__ */ React.createElement("p", { className: "soft" }, mine.length > 2 ? "From authors on your shelves." : "From popular authors. Once your shelves have a few authors, it follows yours.", " Dates come from Apple Books and can move."), /* @__PURE__ */ React.createElement("div", { className: "list" }, soon.slice(0, n).map((b) => /* @__PURE__ */ React.createElement(Row, { key: b.id, b })), now.slice(0, n).map((b) => /* @__PURE__ */ React.createElement(Row, { key: b.id, b, note: "Came out " + nice(b.out) }))), !all && (soon.length > 4 || now.length > 4) && /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("button", { className: "btn", onClick: () => setAll(true) }, "Show all ", soon.length + now.length)));
  }
  function WorldRow({ w }) {
    const { eng, lib, open } = use();
    const l = useMemo(() => Worlds.order(eng, w, "rec", lib).list.slice(0, 1), [eng, w]);
    return /* @__PURE__ */ React.createElement("div", { className: "item" }, /* @__PURE__ */ React.createElement("button", { onClick: () => open({ type: "series", b: null, s: { n: w.name }, w: w.id }), "aria-label": "Reading order for " + w.name }, /* @__PURE__ */ React.createElement(Cover, { b: l[0].b })), /* @__PURE__ */ React.createElement("button", { onClick: () => open({ type: "series", b: null, s: { n: w.name }, w: w.id }) }, /* @__PURE__ */ React.createElement("h3", null, w.name), /* @__PURE__ */ React.createElement("p", { className: "sm soft" }, w.by[0], " · ", many(w.rows.length, "book"))), /* @__PURE__ */ React.createElement("button", { className: "btn pri", onClick: () => open({ type: "series", b: null, s: { n: w.name }, w: w.id }) }, "Reading order"));
  }
  function Find() {
    const { eng, full, open, books } = use();
    const [q, setQ] = useState(""), [dq, setDq] = useState(""), [web, setWeb] = useState(null), [busy, setBusy] = useState(false), [err, setErr] = useState(""), [can, setCan] = useState(false), [g, setG] = useState("");
    const run = useRef(0);
    useEffect(() => {
      Lookup.canAsk().then(setCan);
    }, []);
    useEffect(() => {
      setWeb(null);
      setErr("");
      run.current++;
      setBusy(false);
      const t = setTimeout(() => setDq(q.trim()), 160);
      let t2;
      if (Lookup.live && q.trim().length > 2) t2 = setTimeout(() => look(q.trim()), 650);
      return () => {
        clearTimeout(t);
        clearTimeout(t2);
      };
    }, [q]);
    const res = useMemo(() => dq.length > 1 ? eng.search(dq, 30) : [], [dq, eng]);
    const browse = useMemo(() => g ? eng.recommend([], [], DEFAULT_PREFS, { genre: g, n: 24 }).list.map((x) => x.b) : [], [g, eng]);
    const look = async (s) => {
      const me = ++run.current;
      setBusy(true);
      setErr("");
      try {
        const r = await Lookup.search(s, eng);
        if (me === run.current) setWeb(r);
      } catch (e) {
        if (me === run.current) setErr(e.code === "rate_limited" ? "Too many lookups right now. Try again in a minute." : Lookup.live ? "The book search did not answer. Check your connection and try again." : "The web lookup did not work. Try again, or add the book by hand.");
      }
      if (me === run.current) setBusy(false);
    };
    const kb = (b) => Lookup.keyOf(b.t, b.a), have = new Set(res.flatMap((b) => [kb(b), "~" + eng.key(b)])), own = useMemo(() => new Map(books.map((b) => [kb(b), b])), [books]), extra = (web || []).filter((b) => !have.has(kb(b)) && (b.y >= 2018 || !have.has("~" + eng.key(b)))).map((b) => {
      const m = own.get(kb(b));
      return m && m.id !== b.id ? m : b;
    });
    return /* @__PURE__ */ React.createElement("div", { className: "wrap" }, /* @__PURE__ */ React.createElement(Top, { title: "Find", right: Lookup.live && navigator.mediaDevices ? /* @__PURE__ */ React.createElement("button", { className: "btn", onClick: () => open({ type: "scan" }) }, "Scan barcode") : null }), /* @__PURE__ */ React.createElement("input", { id: "findq", type: "search", autoComplete: "off", autoCorrect: "off", enterKeyHint: "search", "aria-label": "Search by title, author or series", placeholder: "Title, author or series", value: q, onChange: (e) => setQ(e.target.value), onKeyDown: (e) => e.key === "Enter" && e.target.blur() }), dq.length > 1 ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("div", { className: "list" }, Worlds.find(dq).map((w) => /* @__PURE__ */ React.createElement(WorldRow, { key: w.id, w })), res.map((b) => /* @__PURE__ */ React.createElement(Row, { key: b.id, b }))), !res.length && !Worlds.find(dq).length && /* @__PURE__ */ React.createElement("p", { className: "soft" }, full ? "Not in the built-in catalogue." : "Still loading the rest of the catalogue."), extra.length > 0 && /* @__PURE__ */ React.createElement("section", null, /* @__PURE__ */ React.createElement("h2", null, "From the web"), /* @__PURE__ */ React.createElement("div", { className: "list" }, extra.map((b) => /* @__PURE__ */ React.createElement(Row, { key: b.id, b })))), web && !extra.length && !busy && /* @__PURE__ */ React.createElement("p", { className: "soft" }, Lookup.live ? "Nothing more on Open Library or Apple Books." : "Nothing else found on the web."), err && /* @__PURE__ */ React.createElement("p", { role: "alert", style: { color: "var(--bad)" } }, err), /* @__PURE__ */ React.createElement("section", { className: "panel" }, /* @__PURE__ */ React.createElement("h3", null, "Not the one you want?"), /* @__PURE__ */ React.createElement("p", { className: "soft sm" }, "The built-in catalogue has about 30,000 books, mostly from before 2020. Newer and upcoming ones come from Open Library and Apple Books."), can && (!Lookup.live || err) && /* @__PURE__ */ React.createElement("button", { className: "btn pri", disabled: busy, onClick: () => look(q.trim()) }, busy ? "Searching the web" : "Look it up on the web"), Lookup.live && busy && /* @__PURE__ */ React.createElement("p", { className: "soft" }, "Looking for newer books"), /* @__PURE__ */ React.createElement("button", { className: "btn", onClick: () => open({ type: "add", t: q }) }, "Add it by hand"))) : /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(Fresh, null), /* @__PURE__ */ React.createElement("section", { className: "col" }, /* @__PURE__ */ React.createElement("h2", null, "Reading orders"), /* @__PURE__ */ React.createElement("p", { className: "soft" }, "Series that share a world, and the best order to read them in."), /* @__PURE__ */ React.createElement("div", { className: "chips" }, Worlds.all.map((w) => /* @__PURE__ */ React.createElement("button", { key: w.id, className: "btn", onClick: () => open({ type: "series", b: null, s: { n: w.name }, w: w.id }) }, w.name.replace(/^The /, ""))))), /* @__PURE__ */ React.createElement("section", { className: "col" }, /* @__PURE__ */ React.createElement("h2", null, "Browse by genre"), /* @__PURE__ */ React.createElement("div", { className: "chips wrapc" }, GENRES.filter((x) => x !== "Erotica" && x !== "Dark").slice(0, g ? 99 : 99).map((x) => /* @__PURE__ */ React.createElement("button", { key: x, className: "btn", "aria-pressed": g === x, onClick: () => setG(g === x ? "" : x) }, x))), g && /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("h2", { id: "gres" }, "Well loved in ", g.toLowerCase()), /* @__PURE__ */ React.createElement("div", { className: "list" }, browse.map((b) => /* @__PURE__ */ React.createElement(Row, { key: b.id, b })))))));
  }
  function AddSheet({ t }) {
    const { open, eng } = use();
    const [f2, setF] = useState({ t: t || "", a: "", y: "", p: "", g: [] });
    const s = (k) => (e) => setF({ ...f2, [k]: e.target.value });
    const add = (e) => {
      e.preventDefault();
      if (!f2.t.trim() || !f2.a.trim()) return;
      const b = { t: f2.t.trim(), a: f2.a.trim(), y: +f2.y || 0, p: +f2.p || 0, g: f2.g, s: "", k: 0, avg: 0, cnt: 0, core: -1, src: "Added by hand" };
      b.id = "m" + Date.now().toString(36);
      open({ type: "book", b }, true);
    };
    return /* @__PURE__ */ React.createElement("form", { className: "col", onSubmit: add }, /* @__PURE__ */ React.createElement("label", { className: "f" }, "Title", /* @__PURE__ */ React.createElement("input", { required: true, value: f2.t, onChange: s("t") })), /* @__PURE__ */ React.createElement("label", { className: "f" }, "Author", /* @__PURE__ */ React.createElement("input", { required: true, value: f2.a, onChange: s("a") })), /* @__PURE__ */ React.createElement("div", { className: "two" }, /* @__PURE__ */ React.createElement("label", { className: "f" }, "Year", /* @__PURE__ */ React.createElement("input", { inputMode: "numeric", value: f2.y, onChange: s("y") })), /* @__PURE__ */ React.createElement("label", { className: "f" }, "Pages", /* @__PURE__ */ React.createElement("input", { inputMode: "numeric", value: f2.p, onChange: s("p") }))), /* @__PURE__ */ React.createElement("p", { className: "soft sm" }, "Genres help the suggestions learn from it."), /* @__PURE__ */ React.createElement("div", { className: "chips wrapc" }, GENRES.map((g) => /* @__PURE__ */ React.createElement("button", { type: "button", key: g, className: "btn", "aria-pressed": f2.g.includes(g), onClick: () => setF({ ...f2, g: f2.g.includes(g) ? f2.g.filter((x) => x !== g) : [...f2.g, g] }) }, g))), /* @__PURE__ */ React.createElement("button", { className: "btn pri" }, "Next: pick a shelf"));
  }
  const dkey = (n) => {
    const d = /* @__PURE__ */ new Date();
    d.setDate(d.getDate() - n);
    return Fun.ymd(d);
  };
  const doneIn = (books, y) => books.reduce((s, b) => s + (b.status === "read" && (b.finished || "").startsWith(y) ? 1 : 0) + (b.past || []).filter((p) => (p.f || "").startsWith(y)).length, 0);
  const pagesOf = (x) => x ? Object.values(x.pg || {}).reduce((s, v) => s + Math.max(0, v[1] - v[0]), 0) : 0;
  const daysOf = (store) => (store.meta.log || {}).days || {};
  const active = (x) => !!x && ((x.m || 0) >= 1 || pagesOf(x) > 0);
  const streak = (D) => {
    let n = 0, i = active(D[dkey(0)]) ? 0 : 1;
    while (active(D[dkey(i)])) {
      n++;
      i++;
    }
    return n;
  };
  const bestRun = (D) => {
    let b = 0, r = 0, p = 0;
    for (const k of Object.keys(D).filter((k2) => active(D[k2])).sort()) {
      const [y, m, d] = k.split("-").map(Number), t = Date.UTC(y, m - 1, d) / 864e5;
      r = t === p + 1 ? r + 1 : 1;
      p = t;
      b = Math.max(b, r);
    }
    return b;
  };
  const monthPages = (store, books, mo) => {
    const a = Object.entries(daysOf(store)).filter(([k]) => k.startsWith(mo)).reduce((s, [, v]) => s + pagesOf(v), 0), b = books.filter((b2) => b2.status === "read" && (b2.finished || "").startsWith(mo)).reduce((s, b2) => s + (b2.p || 0), 0);
    return Math.max(a, b);
  };
  function logDay(store, f2) {
    const L = store.meta.log || {}, D = { ...L.days || {} }, k = dkey(0);
    D[k] = f2({ m: 0, ...D[k] || {}, pg: { ...(D[k] || {}).pg || {} } });
    const ks = Object.keys(D).sort();
    while (ks.length > 800) delete D[ks.shift()];
    store.put("meta", "log", { days: D });
  }
  const logPages = (store, id, from, to) => logDay(store, (d) => {
    const o = d.pg[id];
    d.pg[id] = [o ? Math.min(o[0], from) : from, to];
    return d;
  });
  const clock = (s) => {
    const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60;
    return (h ? h + ":" + String(m).padStart(2, "0") : m) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
  };
  const speed = (D) => {
    let m = 0, p = 0;
    for (const k in D) {
      const x = D[k];
      if (x.m >= 3 && x.tp > 0) {
        m += x.m;
        p += x.tp;
      }
    }
    return m > 20 && p > 10 ? p / m : 0;
  };
  function Timer({ b }) {
    const { store, patch, say } = use();
    const [t, setT] = useState(() => ls("timer", null)), [, tick] = useState(0), [end, setEnd] = useState(null);
    const mine = t && t.id === b.id;
    useEffect(() => {
      if (!mine || end) return;
      const i = setInterval(() => tick((x) => x + 1), 1e3);
      return () => clearInterval(i);
    }, [mine, end]);
    const start = () => {
      const x = { id: b.id, at: Date.now(), from: b.page || 0 };
      keepUI("timer", x);
      setT(x);
      if (!b.started) patch(b, { started: today() });
    }, clear = () => {
      keepUI("timer", null);
      setT(null);
      setEnd(null);
    };
    const rate = speed(daysOf(store)), left = rate && b.p > 0 ? Math.max(0, b.p - (b.page || 0)) / rate : 0, sec = mine ? (Date.now() - t.at) / 1e3 : 0;
    if (end) return /* @__PURE__ */ React.createElement("div", { className: "panel" }, /* @__PURE__ */ React.createElement("h3", null, end.m, " ", end.m === 1 ? "minute" : "minutes", " of reading"), /* @__PURE__ */ React.createElement("label", { className: "f" }, "What page are you on now?", /* @__PURE__ */ React.createElement("input", { id: "tpage", type: "number", inputMode: "numeric", value: end.page, onChange: (e) => setEnd({ ...end, page: e.target.value }) })), /* @__PURE__ */ React.createElement("div", { className: "row" }, /* @__PURE__ */ React.createElement("button", { className: "btn pri", onClick: () => {
      const to = Math.max(0, +end.page || 0), got = Math.max(0, to - t.from);
      logDay(store, (d) => {
        d.m = (d.m || 0) + end.m;
        if (got) {
          const o = d.pg[b.id];
          d.pg[b.id] = [o ? Math.min(o[0], t.from) : t.from, to];
          d.tp = (d.tp || 0) + got;
        }
        return d;
      });
      if (to) patch(b, { page: to });
      clear();
      say(got ? many(got, "page") + " in " + many(end.m, "minute") : many(end.m, "minute") + " logged");
    } }, "Save session"), /* @__PURE__ */ React.createElement("button", { className: "btn", onClick: clear }, "Throw away")));
    return /* @__PURE__ */ React.createElement("div", { className: "timer" + (mine ? " on" : "") }, /* @__PURE__ */ React.createElement("div", null, mine ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("b", null, clock(sec)), /* @__PURE__ */ React.createElement("span", null, "Reading since page ", t.from)) : /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("h3", null, "Reading now?"), /* @__PURE__ */ React.createElement("span", null, left ? "About " + (left >= 60 ? Math.floor(left / 60) + " h " : "") + Math.round(left % 60) + " min left at your pace" : "Time a session to build your streak"))), mine ? /* @__PURE__ */ React.createElement("button", { className: "btn dark", onClick: () => setEnd({ m: Math.max(1, Math.min(600, Math.round(sec / 60))), page: b.page || "" }) }, "Stop") : /* @__PURE__ */ React.createElement("button", { className: "btn pri", onClick: start }, t ? "Switch timer here" : "Start timer"));
  }
  function Goal({ small }) {
    const { books, store } = use();
    const y = today().slice(0, 4), G = store.meta.goal || {}, n = G["y" + y] || 0, done = doneIn(books, y), last = doneIn(books, String(y - 1)), [ed, setEd] = useState(null);
    const now = /* @__PURE__ */ new Date(), day = (Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - Date.UTC(now.getFullYear(), 0, 1)) / 864e5 + 1, exp = n * day / 365, diff = Math.floor(done - exp);
    const put = (v) => {
      store.put("meta", "goal", { ...G, ["y" + y]: v });
      setEd(null);
    };
    if (ed !== null || !n) return small && !n && ed === null ? null : /* @__PURE__ */ React.createElement("section", { className: "goal" }, /* @__PURE__ */ React.createElement("h2", null, n ? "Change your goal" : "How many books in " + y + "?"), /* @__PURE__ */ React.createElement("div", { className: "step big" }, /* @__PURE__ */ React.createElement("button", { "aria-label": "Fewer", onClick: () => setEd(Math.max(1, (ed ?? Math.max(12, done)) - 1)) }, "−"), /* @__PURE__ */ React.createElement("b", null, ed ?? Math.max(12, done)), /* @__PURE__ */ React.createElement("button", { "aria-label": "More", onClick: () => setEd((ed ?? Math.max(12, done)) + 1) }, "+")), /* @__PURE__ */ React.createElement("p", null, done ? "You have finished " + done + " so far" : "Nothing finished yet this year", last ? ", and " + last + " last year" : "", "."), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("button", { className: "btn dark", onClick: () => put(ed ?? Math.max(12, done)) }, "Set goal")));
    const p = Math.min(1, done / n);
    return /* @__PURE__ */ React.createElement("section", { className: "goal row2" }, /* @__PURE__ */ React.createElement("svg", { viewBox: "0 0 100 100", "aria-hidden": "true" }, /* @__PURE__ */ React.createElement("circle", { cx: "50", cy: "50", r: "41", fill: "none", stroke: "#12251c2e", strokeWidth: "13" }), /* @__PURE__ */ React.createElement("circle", { cx: "50", cy: "50", r: "41", fill: "none", stroke: "#12251c", strokeWidth: "13", strokeLinecap: "round", strokeDasharray: p * 257.6 + " 400", transform: "rotate(-90 50 50)" })), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h2", null, done, " of ", n), /* @__PURE__ */ React.createElement("p", null, done >= n ? "Goal met. Everything from here is a bonus." : diff >= 1 ? many(diff, "book") + " ahead of schedule" : diff <= -1 ? many(-diff, "book") + " behind, " + many(n - done, "book") + " to go" : "Right on schedule"), !small && /* @__PURE__ */ React.createElement("button", { className: "link", onClick: () => setEd(n) }, "Change goal")));
  }
  function Streak({ small }) {
    const { store } = use();
    const D = daysOf(store), n = streak(D), any = Object.keys(D).length;
    if (small && !n) return null;
    const wk = Array.from({ length: small ? 7 : 35 }, (_, i) => dkey((small ? 6 : 34) - i)), top = Math.max(20, ...wk.map((k) => pagesOf(D[k]) || (D[k] || {}).m || 0));
    return /* @__PURE__ */ React.createElement("section", { className: "streak" + (small ? " sm2" : "") }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h2", null, n ? many(n, "day") + " in a row" : "Start a streak"), /* @__PURE__ */ React.createElement("p", { className: "sm soft" }, n ? (active(D[dkey(0)]) ? "Today is in. " : "Read today to keep it going. ") + (small ? "" : "Your best is " + many(bestRun(D), "day") + ".") : any ? "Your best is " + many(bestRun(D), "day") + ". Read today to start again." : "Set your page or run the timer on a book you are reading.")), /* @__PURE__ */ React.createElement("div", { className: "heat", "aria-hidden": "true" }, wk.map((k) => {
      const v = pagesOf(D[k]) || (D[k] || {}).m || 0;
      return /* @__PURE__ */ React.createElement("i", { key: k, style: v ? { background: "#ffc233", opacity: 0.35 + 0.65 * Math.min(1, v / top) } : null });
    })));
  }
  const tagsOf = (books) => [...new Set(books.flatMap((b) => b.tags || []))].sort((a, b) => a.localeCompare(b));
  function Tags({ b }) {
    const { books, patch } = use();
    const all = tagsOf(books), on = b.tags || [], [t, setT] = useState(null);
    const tog = (x) => patch(b, { tags: on.includes(x) ? on.filter((y) => y !== x) : [...on, x].slice(0, 20) });
    const add = (e) => {
      e.preventDefault();
      const x = t.trim().replace(/\s+/g, " ").slice(0, 30);
      if (x && !on.some((y) => y.toLowerCase() === x.toLowerCase())) tog(all.find((y) => y.toLowerCase() === x.toLowerCase()) || x);
      setT(null);
    };
    return /* @__PURE__ */ React.createElement("section", { className: "col" }, /* @__PURE__ */ React.createElement("h3", null, "Your shelves"), /* @__PURE__ */ React.createElement("div", { className: "chips wrapc" }, all.map((x) => /* @__PURE__ */ React.createElement("button", { key: x, className: "btn", "aria-pressed": on.includes(x), onClick: () => tog(x) }, x)), t === null && /* @__PURE__ */ React.createElement("button", { className: "btn", onClick: () => setT("") }, "New shelf")), t !== null && /* @__PURE__ */ React.createElement("form", { className: "row", style: { flexWrap: "nowrap" }, onSubmit: add }, /* @__PURE__ */ React.createElement("input", { id: "newtag", autoFocus: true, "aria-label": "Shelf name", placeholder: "Beach reads", value: t, onChange: (e) => setT(e.target.value) }), /* @__PURE__ */ React.createElement("button", { className: "btn pri" }, "Add")));
  }
  let zx;
  const loadZX = () => zx || (zx = new Promise((r, j) => {
    const s = document.createElement("script");
    s.src = "vendor/zxing.js";
    s.onload = () => r(window.ZXing);
    s.onerror = () => {
      zx = null;
      j(new Error("The scanner did not load. Check your connection."));
    };
    document.head.appendChild(s);
  }));
  function ScanSheet() {
    const { eng, open } = use();
    const v = useRef(), [msg, setMsg] = useState("Starting the camera"), [busy, setBusy] = useState(false), [isbn, setIsbn] = useState(""), live = useRef(true), rd = useRef(null);
    const look = async (code) => {
      setBusy(true);
      setMsg("Found " + code + ". Looking it up");
      try {
        const b = await Lookup.isbn(code, eng);
        if (!live.current) return;
        if (b) {
          open({ type: "book", b }, true);
          return;
        }
        setMsg("No book found with the number " + code + ". Try Find by title.");
      } catch (e) {
        setMsg("Could not look that up. Check your connection.");
      }
      setBusy(false);
    };
    const start = async () => {
      try {
        const Z = await loadZX();
        const st = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: "environment", width: { ideal: 1280 }, height: { ideal: 720 } } });
        if (!live.current) {
          st.getTracks().forEach((t2) => t2.stop());
          return;
        }
        const el = v.current;
        el.srcObject = st;
        await el.play().catch(() => {
        });
        const h = /* @__PURE__ */ new Map([[Z.DecodeHintType.POSSIBLE_FORMATS, [Z.BarcodeFormat.EAN_13]], [Z.DecodeHintType.TRY_HARDER, true]]), r = new Z.MultiFormatReader();
        r.setHints(h);
        const cv = document.createElement("canvas"), x = cv.getContext("2d", { willReadFrequently: true });
        let t;
        rd.current = { reset() {
          clearTimeout(t);
          st.getTracks().forEach((t2) => t2.stop());
        } };
        setMsg("Point it at the barcode on the back cover");
        const step = () => {
          if (!live.current) return;
          const W = el.videoWidth, H = el.videoHeight;
          if (W) {
            const w = Math.round(W * 0.9), hh = Math.round(H * 0.5), k = Math.min(1, 1e3 / w);
            cv.width = Math.round(w * k);
            cv.height = Math.round(hh * k);
            x.drawImage(el, (W - w) / 2, (H - hh) / 2, w, hh, 0, 0, cv.width, cv.height);
            const d = x.getImageData(0, 0, cv.width, cv.height).data, g = new Uint8ClampedArray(d.length / 4);
            for (let i = 0; i < g.length; i++) g[i] = d[i * 4] * 77 + d[i * 4 + 1] * 150 + d[i * 4 + 2] * 29 >> 8;
            try {
              const c = r.decode(new Z.BinaryBitmap(new Z.HybridBinarizer(new Z.RGBLuminanceSource(g, cv.width, cv.height)))).getText();
              if (/^97[89]\d{10}$/.test(c)) {
                rd.current.reset();
                look(c);
                return;
              }
              setMsg("That barcode is not a book number. Look for the one starting 978.");
            } catch (e) {
            }
          }
          t = setTimeout(step, 180);
        };
        step();
      } catch (e) {
        setMsg(e.name === "NotAllowedError" ? "The camera is blocked for this app. Type the number under the barcode instead." : e.message && /scanner/.test(e.message) ? e.message : "No camera here. Type the number under the barcode instead.");
      }
    };
    useEffect(() => {
      live.current = true;
      start();
      return () => {
        live.current = false;
        rd.current && rd.current.reset();
      };
    }, []);
    return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("div", { className: "cam" }, /* @__PURE__ */ React.createElement("video", { ref: v, muted: true, playsInline: true }), /* @__PURE__ */ React.createElement("i", null)), /* @__PURE__ */ React.createElement("p", { role: "status", style: { textAlign: "center", fontWeight: 600 } }, msg), /* @__PURE__ */ React.createElement("form", { className: "row", style: { flexWrap: "nowrap" }, onSubmit: (e) => {
      e.preventDefault();
      const c = isbn.replace(/[^\dXx]/g, "");
      if (c.length === 13 || c.length === 10) look(c);
      else setMsg("A book number has 10 or 13 digits.");
    } }, /* @__PURE__ */ React.createElement("input", { id: "isbn", inputMode: "numeric", "aria-label": "Book number", placeholder: "978...", value: isbn, onChange: (e) => setIsbn(e.target.value) }), /* @__PURE__ */ React.createElement("button", { className: "btn pri", disabled: busy }, "Look up")));
  }
  const part = () => {
    const h = (/* @__PURE__ */ new Date()).getHours();
    return h < 5 ? "late night" : h < 12 ? "morning" : h < 17 ? "afternoon" : h < 21 ? "evening" : "night";
  };
  const dayName = () => (/* @__PURE__ */ new Date()).toLocaleDateString("en-US", { weekday: "long" });
  const keepUI = (k, x) => {
    try {
      localStorage.setItem("nn-ui-" + k, JSON.stringify(x));
    } catch (e) {
    }
  };
  function useDaily() {
    const { eng, full, books, signals, P } = use(), day = today(), [d, setD] = useState(() => {
      const x = ls("today", null);
      return x && x.day === day && Array.isArray(x.mixes) ? x : null;
    });
    const make = (salt) => {
      const K = Fun.context(eng, books, signals, P), x = { day, n: P.ev.length, mixes: Fun.mixes(K, day, salt), pick: d && d.day === day && salt ? d.pick : Fun.daily(K, day), blind: Fun.blind(K, day) };
      setD(x);
      keepUI("today", x);
    };
    useEffect(() => {
      if (!full || d && d.day === day && Math.abs(P.ev.length - d.n) < 3) return;
      const t = setTimeout(() => make(""), 40);
      return () => clearTimeout(t);
    }, [full, day]);
    return [full ? d : null, make];
  }
  const Tile = ({ ink, motif, name, sub, onClick, wide }) => /* @__PURE__ */ React.createElement("button", { className: "tile" + (wide ? " wide" : ""), style: { background: ink[0], color: ink[4] }, onClick }, /* @__PURE__ */ React.createElement(Art, { kind: motif, ink }), /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("b", null, name), /* @__PURE__ */ React.createElement("i", null, sub)));
  const Head = ({ t, s, right }) => /* @__PURE__ */ React.createElement("div", { className: "row sp", style: { flexWrap: "nowrap", alignItems: "end" } }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h2", null, t), s && /* @__PURE__ */ React.createElement("p", { className: "soft sm" }, s)), right);
  const Strip = ({ children, cls }) => /* @__PURE__ */ React.createElement("div", { className: "strip " + (cls || "") }, children);
  function Pick({ ids }) {
    const { eng, lib, signals, prefs, P, open, patch } = use();
    const b = ids.map((i) => lib[i] || eng.byId.get(i)).find((b2) => b2 && !signals.some((f2) => f2.b.id === b2.id && f2.v === -1) && !b2.g.some((g) => prefs.genres[g] === "never"));
    const r = useMemo(() => b && { b, pred: eng.predict(P, b), because: eng.because(P, b) }, [b && b.id, P]);
    if (!b) return null;
    const ink = Fun.cloth(b), m = lib[b.id];
    return /* @__PURE__ */ React.createElement("section", { className: "pick", style: { background: ink[0], color: ink[4] } }, /* @__PURE__ */ React.createElement(Art, { kind: Fun.motif(b.t + "p"), ink }), /* @__PURE__ */ React.createElement("button", { className: "pk", onClick: () => open({ type: "book", b }), "aria-label": "Open " + b.t }, /* @__PURE__ */ React.createElement(Cover, { b })), /* @__PURE__ */ React.createElement("div", { className: "ptxt" }, /* @__PURE__ */ React.createElement("p", { className: "sm" }, /* @__PURE__ */ React.createElement("b", null, dayName(), "'s pick")), /* @__PURE__ */ React.createElement("h2", null, b.t), /* @__PURE__ */ React.createElement("p", null, b.a.split(",")[0], r.pred ? " · you might give it " + r.pred.total : ""), /* @__PURE__ */ React.createElement("div", { className: "sm" }, /* @__PURE__ */ React.createElement(Why, { r: { ...r, pred: null } })), /* @__PURE__ */ React.createElement("div", { className: "row" }, m ? /* @__PURE__ */ React.createElement("span", { className: "btn still" }, "On your ", (SNAME[m.status] || "owned").toLowerCase(), " shelf") : /* @__PURE__ */ React.createElement("button", { className: "btn", style: { background: ink[4], color: ink[0], borderColor: ink[4] }, onClick: () => patch(b, { status: "want", via: "rec", predWhenSaved: r.pred ? r.pred.total : void 0 }) }, "Want to read"), !m && /* @__PURE__ */ React.createElement("button", { className: "btn", style: { borderColor: "currentColor" }, onClick: () => open({ type: "no", b }) }, "Not for me"))));
  }
  function Blind({ ids }) {
    const { eng, lib, signals, P, open, patch, feedback } = use();
    const [i, setI] = useState(0), [un, setUn] = useState(false);
    const gone = (x) => lib[x] || signals.some((f2) => f2.b.id === x);
    const l = useMemo(() => ids.filter((x) => !gone(x) && eng.byId.get(x)), [ids]);
    const b = l.length ? eng.byId.get(l[i % l.length]) : null;
    const pr = useMemo(() => b && eng.predict(P, b), [b && b.id]);
    if (!b) return null;
    const top = pr && CATS.slice().sort((x, y) => pr.cats[y] - pr.cats[x])[0], dec = b.y < 1900 ? "Written before 1900" : "From the " + Math.floor(b.y / 10) * 10 + "s", next = () => {
      setUn(false);
      setI(i + 1);
    }, m = lib[b.id];
    return /* @__PURE__ */ React.createElement("section", { className: "blind" }, /* @__PURE__ */ React.createElement("h2", null, "Blind date with a book"), /* @__PURE__ */ React.createElement("div", { className: "bd" }, /* @__PURE__ */ React.createElement("div", { className: "wrapb" + (un ? " un" : "") }, un ? /* @__PURE__ */ React.createElement("button", { onClick: () => open({ type: "book", b }), "aria-label": "Open " + b.t }, /* @__PURE__ */ React.createElement(Cover, { b })) : /* @__PURE__ */ React.createElement("button", { className: "paper", onClick: () => setUn(true), "aria-label": "Unwrap the book" }, /* @__PURE__ */ React.createElement("svg", { viewBox: "0 0 100 150", "aria-hidden": "true" }, /* @__PURE__ */ React.createElement("path", { d: "M0 0h100v150H0z", fill: "#c99a62" }), /* @__PURE__ */ React.createElement("path", { d: "M0 0l50 26L100 0M0 150l50-26 50 26", fill: "none", stroke: "#a97a45", strokeWidth: "1.5" }), /* @__PURE__ */ React.createElement("path", { d: "M50 0v150M0 62h100", stroke: "#fff3dc", strokeWidth: "3" }), /* @__PURE__ */ React.createElement("path", { d: "M50 62c-22-22-34-8-22 0s22 0 22 0 12-22 24-12-2 14-24 12c-8 12-14 18-18 26M50 62c8 12 12 18 20 24", fill: "none", stroke: "#fff3dc", strokeWidth: "3", strokeLinecap: "round" }), /* @__PURE__ */ React.createElement("circle", { cx: "50", cy: "62", r: "4", fill: "#ff5c38" })))), un ? /* @__PURE__ */ React.createElement("div", { className: "col", style: { gap: 6 } }, /* @__PURE__ */ React.createElement("h3", null, b.t), /* @__PURE__ */ React.createElement("p", { className: "sm" }, b.a.split(",")[0], pr ? " · estimated " + pr.total + " of 50" : "")) : /* @__PURE__ */ React.createElement("ul", null, [b.g.filter((g) => g !== "Contemporary").slice(0, 2).map((g, j) => j ? Fun.low(g) : g).join(", "), dec, b.p < 250 ? "You could finish it this weekend" : b.p > 600 ? "A long commitment, " + b.p + " pages" : "A comfortable " + b.p + " pages", top ? "Strong on " + RUBRIC.find((x) => x.id === top).name.toLowerCase() : "Readers give it " + b.avg.toFixed(1) + " of 5"].filter(Boolean).map((x) => /* @__PURE__ */ React.createElement("li", { key: x }, x)))), /* @__PURE__ */ React.createElement("div", { className: "row" }, un ? /* @__PURE__ */ React.createElement(React.Fragment, null, m ? /* @__PURE__ */ React.createElement("span", { className: "btn still" }, "Saved") : /* @__PURE__ */ React.createElement("button", { className: "btn dark", onClick: () => patch(b, { status: "want", via: "blind" }) }, "Second date"), /* @__PURE__ */ React.createElement("button", { className: "btn line", onClick: () => {
      if (!m) feedback(b, -1);
      next();
    } }, m ? "Meet another" : "No spark")) : /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("button", { className: "btn dark", onClick: () => setUn(true) }, "Unwrap it"), /* @__PURE__ */ React.createElement("button", { className: "btn line", onClick: next }, "Someone else"))));
  }
  const FINK = ["sunny", "rose", "ice", "leaf", "fire", "lilac", "mint", "fog"];
  const Fact = ({ f: f2, i, cls }) => {
    const { open, lib } = use(), k = Fun.INKS[FINK[i % 8]], X = f2.b ? "button" : "div";
    return /* @__PURE__ */ React.createElement(X, { className: "fact " + (cls || ""), style: { background: k[0], color: k[4] }, ...f2.b ? { onClick: () => open({ type: "book", b: lib[f2.b.id] || f2.b }) } : {} }, /* @__PURE__ */ React.createElement("b", null, f2.fig), /* @__PURE__ */ React.createElement("span", null, f2.text));
  };
  function MixSheet({ m }) {
    const { eng, lib, signals, P, open, patch, store, say } = use();
    const kept = (store.meta.mixes || {}).list || [], has = kept.some((x) => x.id === m.id && x.ids.join() === m.ids.join());
    const l = m.ids.map((i) => lib[i] || eng.byId.get(i)).filter((b) => b && !signals.some((f2) => f2.b.id === b.id && f2.v === -1)), pr = useMemo(() => Object.fromEntries(l.map((b) => [b.id, eng.predict(P, b)])), [m.id]);
    const keep = () => store.put("meta", "mixes", { list: has ? kept.filter((x) => !(x.id === m.id && x.ids.join() === m.ids.join())) : [{ ...m }, ...kept].slice(0, 30) });
    return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("div", { className: "mhead", style: { background: m.ink[0], color: m.ink[4] } }, /* @__PURE__ */ React.createElement(Art, { kind: m.motif, ink: m.ink }), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h2", null, m.name), /* @__PURE__ */ React.createElement("p", null, m.sub))), /* @__PURE__ */ React.createElement("div", { className: "row" }, /* @__PURE__ */ React.createElement("button", { className: "btn pri", onClick: () => l.length && open({ type: "book", b: l[Math.random() * l.length | 0] }) }, "Pick one for me"), /* @__PURE__ */ React.createElement("button", { className: "btn", "aria-pressed": has, onClick: () => {
      keep();
      if (!has) say("Kept. Find it under Your kept mixes");
    } }, has ? "Kept" : "Keep this mix")), /* @__PURE__ */ React.createElement("div", { className: "list" }, l.map((b) => {
      const x = lib[b.id], e = pr[b.id];
      return /* @__PURE__ */ React.createElement("div", { className: "item", key: b.id }, /* @__PURE__ */ React.createElement("button", { onClick: () => open({ type: "book", b }), "aria-label": "Open " + b.t }, /* @__PURE__ */ React.createElement(Cover, { b })), /* @__PURE__ */ React.createElement("button", { onClick: () => open({ type: "book", b }) }, /* @__PURE__ */ React.createElement("h3", null, b.t), /* @__PURE__ */ React.createElement("p", { className: "sm soft" }, b.a.split(",")[0], b.y > 0 ? " · " + b.y : "", b.p ? " · " + b.p + " pages" : ""), e && !(x && score(x)) && /* @__PURE__ */ React.createElement("p", { className: "sm gold" }, "Estimated ", e.total, " of 50")), x ? /* @__PURE__ */ React.createElement("span", { className: "sm gold" }, SNAME[x.status] || "Owned") : /* @__PURE__ */ React.createElement("button", { className: "btn", "aria-label": "Save " + b.t, onClick: () => patch(b, { status: "want", via: "mix" }) }, "Save"));
    })), !l.length && /* @__PURE__ */ React.createElement("p", { className: "soft" }, "Nothing left in this mix."));
  }
  function MakeSheet() {
    const { eng, books, signals, P, open } = use();
    const [o, setO] = useState({ moods: [], len: "any", era: "any", cat: "" }), [err, setErr] = useState("");
    const K = useMemo(() => Fun.context(eng, books, signals, P), []);
    const tog = (m) => setO({ ...o, moods: o.moods.includes(m) ? o.moods.filter((x) => x !== m) : [...o.moods, m].slice(-3) });
    const go = () => {
      const m = Fun.custom(K, o, String(Date.now()));
      if (m.ids.length < 3) setErr("Too few books fit all of that. Loosen one of the choices.");
      else {
        setErr("");
        open({ type: "mix", m }, true);
      }
    };
    return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("section", { className: "col" }, /* @__PURE__ */ React.createElement("h2", null, "What are you in the mood for?"), /* @__PURE__ */ React.createElement("p", { className: "soft sm" }, "Pick up to three. They are combined, so dark and funny means both."), /* @__PURE__ */ React.createElement("div", { className: "moods" }, Object.keys(Fun.MOODS).map((m, i) => /* @__PURE__ */ React.createElement("button", { key: m, "aria-pressed": o.moods.includes(m), style: { "--h": BITS[i % 6] }, onClick: () => tog(m) }, m)))), /* @__PURE__ */ React.createElement("section", { className: "col" }, /* @__PURE__ */ React.createElement("h3", null, "How long?"), /* @__PURE__ */ React.createElement(Seg, { label: "Length", opts: Object.entries(Fun.LENGTHS).map(([k, v]) => [k, v[0]]), value: o.len, onPick: (v) => setO({ ...o, len: v }) })), /* @__PURE__ */ React.createElement("section", { className: "col" }, /* @__PURE__ */ React.createElement("h3", null, "From when?"), /* @__PURE__ */ React.createElement(Seg, { label: "Era", opts: Object.entries(Fun.ERAS).map(([k, v]) => [k, v[0]]), value: o.era, onPick: (v) => setO({ ...o, era: v }) })), P.R.length >= 3 && /* @__PURE__ */ React.createElement("label", { className: "f" }, "It has to nail", /* @__PURE__ */ React.createElement("select", { value: o.cat, onChange: (e) => setO({ ...o, cat: e.target.value }) }, /* @__PURE__ */ React.createElement("option", { value: "" }, "Nothing in particular"), RUBRIC.map((c) => /* @__PURE__ */ React.createElement("option", { key: c.id, value: c.id }, c.name)))), err && /* @__PURE__ */ React.createElement("p", { role: "alert", style: { color: "var(--bad)" } }, err), /* @__PURE__ */ React.createElement("button", { className: "btn pri", onClick: go }, "Make my mix"));
  }
  function FaceSheet() {
    const { eng, books, signals, P, open, patch, lib } = use();
    const start = () => ({ l: Fun.faceoff(Fun.context(eng, books, signals, P), String(Math.random())), w: [], i: 0 });
    const [s, setS] = useState(start);
    const bk = (i) => eng.byId.get(i), done = s.l.length === 1, champ = done && bk(s.l[0]);
    const win = (id) => {
      const w = [...s.w, id];
      setS(s.i + 2 >= s.l.length ? { l: w, w: [], i: 0 } : { ...s, w, i: s.i + 2 });
    };
    if (s.l.length < 1 || s.l.length % 2 && !done) return /* @__PURE__ */ React.createElement("p", null, "Not enough suggestions for a face-off yet.");
    if (done) return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(Confetti, null), /* @__PURE__ */ React.createElement("div", { className: "champ" }, /* @__PURE__ */ React.createElement("h2", null, "Your next book is"), /* @__PURE__ */ React.createElement("button", { onClick: () => open({ type: "book", b: champ }), "aria-label": "Open " + champ.t }, /* @__PURE__ */ React.createElement(Cover, { b: champ })), /* @__PURE__ */ React.createElement("h2", null, champ.t), /* @__PURE__ */ React.createElement("p", { className: "soft" }, champ.a.split(",")[0], ". It beat seven others to get here.")), /* @__PURE__ */ React.createElement("div", { className: "row", style: { justifyContent: "center" } }, lib[champ.id] ? /* @__PURE__ */ React.createElement("span", { className: "btn still" }, "On your shelf") : /* @__PURE__ */ React.createElement("button", { className: "btn pri", onClick: () => patch(champ, { status: "want", via: "face" }) }, "Want to read"), /* @__PURE__ */ React.createElement("button", { className: "btn", onClick: () => setS(start()) }, "Play again")));
    return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("div", { style: { textAlign: "center" } }, /* @__PURE__ */ React.createElement("h2", null, s.l.length === 2 ? "The final" : s.l.length === 4 ? "Semi-finals" : "Which would you rather read?"), /* @__PURE__ */ React.createElement("p", { className: "soft sm" }, s.l.length === 2 ? "One of these is your next book" : "Tap the winner. Match " + (s.i / 2 + 1) + " of " + s.l.length / 2)), /* @__PURE__ */ React.createElement("div", { className: "face", key: s.l.length + "-" + s.i }, [s.l[s.i], s.l[s.i + 1]].map((id) => {
      const b = bk(id);
      return /* @__PURE__ */ React.createElement("button", { key: id, onClick: () => win(id) }, /* @__PURE__ */ React.createElement(Cover, { b }), /* @__PURE__ */ React.createElement("h3", null, b.t), /* @__PURE__ */ React.createElement("p", { className: "sm soft" }, b.a.split(",")[0]), /* @__PURE__ */ React.createElement("p", { className: "sm soft" }, b.g.slice(0, 2).join(", "), b.p ? " · " + b.p + " pages" : ""));
    })));
  }
  function Hub() {
    const { books, eng, lib, open, go, store, setStory, setPlay, P } = use();
    const un = useMemo(() => books.filter((b) => b.status === "read" && rated(b.r) < 3).sort((x, y) => (y.finished || "").localeCompare(x.finished || "") || (y.added || 0) - (x.added || 0))[0], [books]);
    const [d, make] = useDaily(), day = today();
    const now = books.filter((b) => b.status === "reading"), kept = (store.meta.mixes || {}).list || [], ps = useMemo(() => Fun.periods(books, day), [books, day]), fs = useMemo(() => Fun.shuffle(Fun.facts(books), day), [books, day]);
    const yr = ps.find((p) => p.year), pr = yr || ps[0];
    const C = useCloud(), gifts = C.home ? C.home.inbox.filter((r) => r.st === "new") : [], tm = ls("timer", null), tb = tm && lib[tm.id];
    return /* @__PURE__ */ React.createElement(React.Fragment, null, gifts.length > 0 && /* @__PURE__ */ React.createElement("button", { className: "recap gifts", onClick: () => go("friends") }, /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("b", null, gifts.length === 1 ? nm(gifts[0].from) + " sent you a book" : gifts.length + " books from friends"), /* @__PURE__ */ React.createElement("i", null, gifts.length === 1 ? gifts[0].b.t : "Tap to unwrap")), /* @__PURE__ */ React.createElement(Cover, { b: { ...gifts[0].b, g: gifts[0].b.g || [] } })), tb && /* @__PURE__ */ React.createElement("button", { className: "nowr", onClick: () => open({ type: "book", b: tb }) }, /* @__PURE__ */ React.createElement(Cover, { b: tb }), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h3", null, "Timer running"), /* @__PURE__ */ React.createElement("p", { className: "sm soft" }, tb.t, ". Tap to stop it"))), d ? /* @__PURE__ */ React.createElement(Pick, { ids: d.pick }) : /* @__PURE__ */ React.createElement("section", { className: "pick wait" }, /* @__PURE__ */ React.createElement("p", { className: "soft" }, "Stacking today's picks")), now.length > 0 && /* @__PURE__ */ React.createElement("section", { className: "col" }, /* @__PURE__ */ React.createElement("h2", null, "Keep reading"), now.slice(0, 3).map((b) => {
      const k = b.p && b.page ? Math.min(100, Math.round(b.page / b.p * 100)) : 0;
      return /* @__PURE__ */ React.createElement("button", { key: b.id, className: "nowr", onClick: () => open({ type: "book", b }) }, /* @__PURE__ */ React.createElement(Cover, { b }), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h3", null, b.t), /* @__PURE__ */ React.createElement("div", { className: "bar", style: { gridTemplateColumns: "minmax(0,1fr) auto" } }, /* @__PURE__ */ React.createElement("u", null, /* @__PURE__ */ React.createElement("i", { style: { width: k + "%" } })), /* @__PURE__ */ React.createElement("span", { className: "sm soft" }, b.p && b.page ? Math.max(0, b.p - b.page) + " pages left" : "Set your page"))));
    })), d && /* @__PURE__ */ React.createElement("section", { className: "col" }, /* @__PURE__ */ React.createElement(Head, { t: "Made for you today", s: "New ones every morning", right: /* @__PURE__ */ React.createElement("button", { className: "btn", onClick: () => make(String(Date.now())) }, "Reshuffle") }), /* @__PURE__ */ React.createElement(Strip, { cls: "tiles" }, d.mixes.map((m) => /* @__PURE__ */ React.createElement(Tile, { key: m.id, ...m, onClick: () => open({ type: "mix", m }) })))), /* @__PURE__ */ React.createElement("div", { className: "pairs" }, /* @__PURE__ */ React.createElement(Goal, { small: true }), /* @__PURE__ */ React.createElement(Streak, { small: true })), pr && /* @__PURE__ */ React.createElement("button", { className: "recap", onClick: () => setStory(pr) }, /* @__PURE__ */ React.createElement(Art, { kind: "pillars", ink: Fun.INKS.fire }), /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("b", null, pr.title), /* @__PURE__ */ React.createElement("i", null, many(pr.books.length, "book"), ", told in a minute. Tap to play")), /* @__PURE__ */ React.createElement("svg", { viewBox: "0 0 40 40", "aria-hidden": "true" }, /* @__PURE__ */ React.createElement("circle", { cx: "20", cy: "20", r: "20", fill: "#fff3dc" }), /* @__PURE__ */ React.createElement("path", { d: "M15.500 11.500v17l14-8.500z", fill: "#12251c" }))), /* @__PURE__ */ React.createElement("section", { className: "duo" }, /* @__PURE__ */ React.createElement(Tile, { ink: Fun.INKS.lilac, motif: "grid", name: "Make a mix", sub: "Choose a mood, a length, an era", onClick: () => d && open({ type: "make" }) }), /* @__PURE__ */ React.createElement(Tile, { ink: Fun.INKS.pool, motif: "twins", name: "Face-off", sub: "Eight books enter, one gets read", onClick: () => d && open({ type: "face" }) })), un && /* @__PURE__ */ React.createElement("section", { className: "nowr", style: { gridTemplateColumns: "64px minmax(0,1fr)" } }, /* @__PURE__ */ React.createElement("button", { onClick: () => open({ type: "book", b: un }), "aria-label": "Open " + un.t }, /* @__PURE__ */ React.createElement(Cover, { b: un })), /* @__PURE__ */ React.createElement("div", { className: "col", style: { gap: 8 } }, /* @__PURE__ */ React.createElement("h3", null, "How was ", Quiz.short(un), "?"), /* @__PURE__ */ React.createElement("p", { className: "sm soft" }, "Ten questions picked for this book turn into a full score."), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("button", { className: "btn pri", onClick: () => setPlay({ b: un, mode: "quiz", n: 10 }) }, "Take the quiz")))), d && d.blind.length > 0 && /* @__PURE__ */ React.createElement(Blind, { ids: d.blind }), fs.length > 0 && /* @__PURE__ */ React.createElement("section", { className: "col" }, /* @__PURE__ */ React.createElement("h2", null, "Something about you"), /* @__PURE__ */ React.createElement(Fact, { f: fs[0], i: Fun.hash(day), cls: "one" })), kept.length > 0 && /* @__PURE__ */ React.createElement("section", { className: "col" }, /* @__PURE__ */ React.createElement("h2", null, "Your kept mixes"), /* @__PURE__ */ React.createElement(Strip, { cls: "tiles" }, kept.map((m, i) => /* @__PURE__ */ React.createElement(Tile, { key: m.id + i, ...m, onClick: () => open({ type: "mix", m }) })))));
  }
  function Why({ r }) {
    const b = r.because;
    if (r.b.why) return /* @__PURE__ */ React.createElement("p", null, r.b.why);
    const w = b.book && (score(b.book) ? "You gave " + b.book.t + " " + score(b.book) : b.why === "more" ? "You asked for more like " + b.book.t : b.why === "want" ? "You saved " + b.book.t : b.why === "reading" ? "You're reading " + b.book.t : "You have " + b.book.t);
    let c = "";
    if (r.pred) {
      const s = CATS.map((k) => [k, r.pred.cats[k]]).sort((x, y) => y[1] - x[1])[0];
      if (s[1] >= 3.8) c = " Likely strongest for you: " + RUBRIC.find((x) => x.id === s[0]).name.toLowerCase() + ".";
    }
    return /* @__PURE__ */ React.createElement("p", null, w ? w + (b.genres.length ? ", and you lean toward " + b.genres.map(Fun.low).join(" and ") + "." : ".") : b.genres.length ? "You lean toward " + b.genres.map(Fun.low).join(" and ") + "." : "Widely loved. A good test of your taste.", c);
  }
  function Rec({ r, onAct }) {
    const { open, patch } = use();
    const b = r.b;
    return /* @__PURE__ */ React.createElement("article", { className: "rec" }, /* @__PURE__ */ React.createElement("button", { onClick: () => open({ type: "book", b }), "aria-label": "Open " + b.t }, /* @__PURE__ */ React.createElement(Cover, { b })), /* @__PURE__ */ React.createElement("div", { className: "col", style: { gap: 7, alignContent: "start" } }, /* @__PURE__ */ React.createElement("button", { onClick: () => open({ type: "book", b }) }, /* @__PURE__ */ React.createElement("h3", null, b.t)), /* @__PURE__ */ React.createElement("p", { className: "sm soft" }, b.a.split(",")[0], meta(b) ? " · " + meta(b) : ""), r.pred && /* @__PURE__ */ React.createElement("p", { className: "est" }, r.pred.total, /* @__PURE__ */ React.createElement("small", null, " / 50, estimated")), r.stretch && /* @__PURE__ */ React.createElement("p", { className: "gold sm" }, /* @__PURE__ */ React.createElement("b", null, "A stretch, to test your range")), /* @__PURE__ */ React.createElement("div", { className: "sm" }, /* @__PURE__ */ React.createElement(Why, { r }))), /* @__PURE__ */ React.createElement("div", { className: "acts" }, /* @__PURE__ */ React.createElement("button", { className: "btn pri", onClick: () => {
      onAct(b.id);
      patch(b, { status: "want", via: "rec", predWhenSaved: r.pred ? r.pred.total : void 0 });
    } }, "Want to read"), /* @__PURE__ */ React.createElement("button", { className: "btn", onClick: () => {
      onAct(b.id);
      patch(b, { status: "read" });
      open({ type: "book", b });
    } }, "Read it"), /* @__PURE__ */ React.createElement("button", { className: "btn", onClick: () => {
      onAct(b.id);
      open({ type: "no", b });
    } }, "Not for me")));
  }
  function ForYou() {
    const { books, signals, prefs, eng, lib, fresh, setFresh, P, open, tasteFor } = use();
    const [g, setG] = useState(""), [mp, setMp] = useState(0), [n, setN] = useState(18), [busy, setBusy] = useState(false), [err, setErr] = useState(""), [can, setCan] = useState(false);
    useEffect(() => {
      Lookup.canAsk().then(setCan);
    }, []);
    const lite = JSON.stringify([books.map((b) => [b.id, b.status, b.r, b.quick, b.fav, b.owned]), signals.map((f2) => [f2.b.id, f2.v, f2.why]), prefs]);
    const R = useMemo(() => eng.recommend(books, signals, prefs, { genre: g || void 0, maxPages: mp || void 0, n: 60 }), [lite, eng, g, mp]);
    const pin = useRef({ k: "", ids: [] }), seen = useRef(/* @__PURE__ */ new Map());
    const fk = g + "|" + mp;
    if (pin.current.k !== fk) pin.current = { k: fk, ids: [] };
    const gone = (id) => lib[id] || signals.some((f2) => f2.b.id === id), bad = (b) => b.g.some((x) => prefs.genres[x] === "never");
    R.list.forEach((x) => seen.current.set(x.b.id, x));
    const head = pin.current.ids.filter((id) => !gone(id)).map((id) => R.list.find((x) => x.b.id === id) || seen.current.get(id)).filter((x) => x && !bad(x.b));
    const list = [...head, ...R.list.filter((x) => !head.some((h) => h.b.id === x.b.id))].slice(0, n);
    const act = (id) => {
      const i = list.findIndex((x) => x.b.id === id);
      if (i >= 0) pin.current = { k: fk, ids: list.slice(0, i).map((x) => x.b.id) };
    };
    const nR = P.R.length, nE = P.ev.length, no = signals.filter((f2) => f2.v === -1).length;
    const fr = (fresh.books || []).filter((b) => !gone(b.id) && !bad(b)).map((b) => ({ b, pred: eng.predict(P, b), because: { genres: [] } }));
    const more = async () => {
      setBusy(true);
      setErr("");
      try {
        const r = await Lookup.fresh(tasteFor(), eng);
        let l = r.filter((b) => !gone(b.id) && !bad(b));
        if (Lookup.live) {
          const s = (b) => {
            const p = eng.predict(P, b);
            return (p ? p.total / 10 : 3) + b.avg * 0.5 + b.g.reduce((q, x) => q + (P.G.a[x] || 0), 0);
          };
          l = l.sort((x, y) => s(y) - s(x)).slice(0, 10);
        }
        setFresh({ at: Date.now(), books: l.map((b) => ({ ...slim(b), why: b.why || "" })) });
        if (!l.length) setErr("Nothing new turned up this time.");
      } catch (e) {
        setErr(e.code === "rate_limited" ? "Too many requests right now. Try again in a minute." : "Could not look for newer books. Try again.");
      }
      setBusy(false);
    };
    const hi = /* @__PURE__ */ React.createElement(Top, { title: dayName() + " " + part() });
    if (!nE) return /* @__PURE__ */ React.createElement("div", { className: "wrap" }, hi, /* @__PURE__ */ React.createElement("p", null, "Mixes, daily picks and a recap of your year all grow out of the books you've read. Three quick verdicts make a difference. Ten make it personal."), /* @__PURE__ */ React.createElement(Starter, { n0: 6 }), /* @__PURE__ */ React.createElement(Hub, null));
    return /* @__PURE__ */ React.createElement("div", { className: "wrap" }, hi, /* @__PURE__ */ React.createElement(Hub, null), /* @__PURE__ */ React.createElement("section", { className: "col" }, /* @__PURE__ */ React.createElement("h2", null, "All your suggestions"), /* @__PURE__ */ React.createElement("p", { className: "soft" }, nR < 3 ? "Early days: learning from " + many(nE, "signal") + ". Score " + many(3 - nR, "more book") + " in full to see estimates out of 50." : "Learning from " + many(nR, "full rating") + (no ? " and " + many(no, "pass").replace("passs", "passes") : "") + ". Every choice changes this list."), /* @__PURE__ */ React.createElement("div", { className: "two" }, /* @__PURE__ */ React.createElement("label", { className: "f" }, "Genre", /* @__PURE__ */ React.createElement("select", { value: g, onChange: (e) => setG(e.target.value) }, /* @__PURE__ */ React.createElement("option", { value: "" }, "Any genre"), GENRES.filter((x) => prefs.genres[x] !== "never").map((x) => /* @__PURE__ */ React.createElement("option", { key: x }, x)))), /* @__PURE__ */ React.createElement("label", { className: "f" }, "Length", /* @__PURE__ */ React.createElement("select", { value: mp, onChange: (e) => setMp(+e.target.value) }, /* @__PURE__ */ React.createElement("option", { value: "0" }, "Any length"), /* @__PURE__ */ React.createElement("option", { value: "250" }, "Under 250 pages"), /* @__PURE__ */ React.createElement("option", { value: "400" }, "Under 400 pages"), /* @__PURE__ */ React.createElement("option", { value: "600" }, "Under 600 pages"))))), R.next.length > 0 && !g && !mp && /* @__PURE__ */ React.createElement("section", { className: "col" }, /* @__PURE__ */ React.createElement("h2", null, "Next in your series"), /* @__PURE__ */ React.createElement("div", { className: "strip" }, R.next.map((x) => /* @__PURE__ */ React.createElement("button", { key: x.b.id, onClick: () => open({ type: "book", b: x.b }) }, /* @__PURE__ */ React.createElement(Cover, { b: x.b }), /* @__PURE__ */ React.createElement("span", null, x.b.t))))), /* @__PURE__ */ React.createElement("section", { style: { marginTop: -12 } }, list.length ? list.map((r) => /* @__PURE__ */ React.createElement(Rec, { key: r.b.id, r, onAct: act })) : /* @__PURE__ */ React.createElement("p", { className: "soft" }, "Nothing fits those filters. Try another genre or length.")), n < 60 && R.list.length > n && /* @__PURE__ */ React.createElement("button", { className: "btn", onClick: () => setN(n + 14) }, "Show more"), can && /* @__PURE__ */ React.createElement("section", { className: "panel" }, /* @__PURE__ */ React.createElement("h2", null, "Newer books"), /* @__PURE__ */ React.createElement("p", { className: "soft sm" }, Lookup.live ? "Recent releases from Open Library in the genres you like." : "The built-in catalogue thins out after 2019. Claude can search the web for recent releases that fit your ratings."), /* @__PURE__ */ React.createElement("button", { className: "btn pri", disabled: busy, onClick: more }, busy ? "Searching, this can take a minute" : fr.length ? "Find different ones" : "Find newer books for me"), err && /* @__PURE__ */ React.createElement("p", { role: "alert", style: { color: "var(--bad)" } }, err), fr.map((r) => /* @__PURE__ */ React.createElement(Rec, { key: r.b.id, r, onAct: () => {
    } }))));
  }
  const useCloud = () => {
    const [, f2] = useState(0);
    useEffect(() => Cloud.on(() => f2((x) => x + 1)), []);
    return Cloud;
  };
  const INKL = Object.values(Fun.INKS), CHEER = ["", "Loved it too", "Adding this", "Brave choice", "No way", "Told you so", "Finally"];
  const Av = ({ f: f2, s = 46 }) => {
    const k = INKL[(f2.ink || 0) % 11];
    return /* @__PURE__ */ React.createElement("span", { className: "av", "aria-hidden": "true", style: { background: k[0], color: k[4], width: s, height: s, fontSize: s * 0.46 } }, [...f2.name || "?"][0].toUpperCase());
  };
  const ago = (t) => {
    const m = (Date.now() - t) / 6e4;
    return m < 2 ? "just now" : m < 60 ? Math.round(m) + " min ago" : m < 1440 ? Math.round(m / 60) + " h ago" : m < 2880 ? "yesterday" : m < 20160 ? Math.round(m / 1440) + " days ago" : new Date(t).toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };
  const tone = (f2) => {
    const k = INKL[((f2 || {}).ink || 0) % 11];
    return parseInt(k[0].slice(1, 3), 16) * 0.3 + parseInt(k[0].slice(3, 5), 16) * 0.59 + parseInt(k[0].slice(5, 7), 16) * 0.11 < 125 ? k[1] : k[0];
  };
  const codeOf = (c) => c ? c.slice(0, 4) + "-" + c.slice(4) : "";
  const person = (uid) => {
    const h = Cloud.home;
    return h && (h.me.uid === uid ? h.me : h.friends.find((f2) => f2.uid === uid) || h.others[uid]) || { uid, name: "Someone", ink: 0 };
  };
  const isMe = (uid) => Cloud.me && Cloud.me.uid === uid, nm = (uid) => isMe(uid) ? "You" : person(uid).name;
  const news = () => {
    const h = Cloud.home;
    if (!h) return 0;
    const t = ls("fseen", 0);
    return h.inbox.filter((r) => r.st === "new").length + Object.keys(h.fresh).length + h.sent.filter((r) => r.sc && (r.up || 0) > t).length + h.buddies.reduce((s, d) => s + d.talk.filter((c) => !isMe(c.by) && c.at > t).length, 0);
  };
  function Go({ run, children, cls, busy = "One moment", ...p }) {
    const { say } = use();
    const [w, setW] = useState(false), on = useRef(true);
    useEffect(() => () => {
      on.current = false;
    }, []);
    return /* @__PURE__ */ React.createElement("button", { ...p, className: "btn " + (cls || ""), disabled: w || p.disabled, onClick: async () => {
      setW(true);
      try {
        await run();
      } catch (e) {
        say(e.message);
      }
      if (on.current) setW(false);
    } }, w ? busy : children);
  }
  const inviteText = (c) => "Join me on Norma Narrandi, our book app.\n\n1. Open " + location.origin + "/#join-" + c + " in Safari\n2. Tap Share, then Add to Home Screen\n3. Open it from the new icon, go to Friends and enter my code: " + codeOf(c);
  function InviteSheet() {
    const C = useCloud(), { say } = use();
    const c = C.me.code, [code, setCode] = useState("");
    const send = async () => {
      if (navigator.share) {
        try {
          await navigator.share({ text: inviteText(c) });
          return;
        } catch (e) {
          if (e.name === "AbortError") return;
        }
      }
      try {
        await navigator.clipboard.writeText(inviteText(c));
        say("Invite copied. Paste it into a message");
      } catch (e) {
        say("Your code is " + codeOf(c));
      }
    };
    return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("section", { className: "bigcode" }, /* @__PURE__ */ React.createElement("p", null, "Your friend code"), /* @__PURE__ */ React.createElement("b", null, codeOf(c)), /* @__PURE__ */ React.createElement("button", { className: "btn dark", onClick: send }, "Send an invite")), /* @__PURE__ */ React.createElement("p", { className: "soft" }, "Anyone with this code can join and becomes your friend. If it gets around, make a new one."), /* @__PURE__ */ React.createElement("section", { className: "col" }, /* @__PURE__ */ React.createElement("h2", null, "Have a friend's code?"), /* @__PURE__ */ React.createElement("label", { className: "f" }, "Their code", /* @__PURE__ */ React.createElement("input", { id: "addcode", value: code, autoCapitalize: "characters", autoComplete: "off", autoCorrect: "off", placeholder: "ABCD-EFGH", onChange: (e) => setCode(e.target.value) })), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement(Go, { cls: "pri", disabled: code.replace(/\W/g, "").length < 8, run: async () => {
      const r = await Cloud.act("add", { code });
      setCode("");
      say("You and " + r.name + " are friends");
    } }, "Add friend"))));
  }
  function Join() {
    const { say, books } = use(), C = useCloud(), was = C.was();
    const [f2, setF] = useState({ name: "", code: ls("invite", "") || "", ink: Math.random() * 11 | 0 }), [key, setKey] = useState(was && was.key || ""), [mode, setMode] = useState(was ? "in" : "new"), [err, setErr] = useState("");
    const web = /iPhone|iPad/.test(navigator.userAgent) && !matchMedia("(display-mode:standalone)").matches && !navigator.standalone;
    const run = (fn) => async () => {
      setErr("");
      try {
        await fn();
      } catch (e) {
        setErr(e.message);
      }
    };
    return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("section", { className: "pick hello", style: { background: Fun.INKS.rose[0], color: Fun.INKS.rose[4] } }, /* @__PURE__ */ React.createElement(Art, { kind: "twins", ink: Fun.INKS.rose }), /* @__PURE__ */ React.createElement("div", { className: "ptxt" }, /* @__PURE__ */ React.createElement("h2", null, "Reading is better with friends"), /* @__PURE__ */ React.createElement("p", null, "Send each other books, see how your taste lines up, read together, and guess each other's scores."))), web && /* @__PURE__ */ React.createElement("p", { className: "panel" }, /* @__PURE__ */ React.createElement("b", null, "Do this from the Home Screen app."), " Safari and the Home Screen icon keep separate libraries. Tap Share, then Add to Home Screen, open it from the new icon and come back to Friends."), /* @__PURE__ */ React.createElement(Seg, { label: "Account", opts: [["new", "New here"], ["in", "I have an account"]], value: mode, onPick: (m) => {
      setMode(m);
      setErr("");
    } }), mode === "new" ? /* @__PURE__ */ React.createElement("section", { className: "col" }, /* @__PURE__ */ React.createElement("label", { className: "f" }, "Your name", /* @__PURE__ */ React.createElement("input", { id: "jname", maxLength: 24, autoComplete: "nickname", placeholder: "What friends call you", value: f2.name, onChange: (e) => setF({ ...f2, name: e.target.value }) })), /* @__PURE__ */ React.createElement("div", { className: "inks", role: "radiogroup", "aria-label": "Your color" }, INKL.map((k, i) => /* @__PURE__ */ React.createElement("button", { key: i, role: "radio", "aria-checked": f2.ink === i, "aria-label": "Color " + (i + 1), style: { background: k[0], color: k[4] }, onClick: () => setF({ ...f2, ink: i }) }, [...f2.name || "A"][0].toUpperCase()))), /* @__PURE__ */ React.createElement("label", { className: "f" }, "A friend's code", /* @__PURE__ */ React.createElement("input", { id: "jcode", autoCapitalize: "characters", autoComplete: "off", autoCorrect: "off", placeholder: "Leave blank if you are the first one here", value: f2.code, onChange: (e) => setF({ ...f2, code: e.target.value }) })), /* @__PURE__ */ React.createElement("p", { className: "sm soft" }, "Joining saves your library to the friends server, so it's backed up and follows you to a new phone. Friends see your books, scores and progress. They never see your notes, your own shelves or any book you hide."), err && /* @__PURE__ */ React.createElement("p", { role: "alert", style: { color: "var(--bad)" } }, err), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement(Go, { cls: "pri", busy: "Joining", disabled: f2.name.trim().length < 2, run: run(async () => {
      await Cloud.join(f2);
      keepUI("invite", "");
      say("Welcome, " + f2.name.trim());
    }) }, "Join"))) : /* @__PURE__ */ React.createElement("section", { className: "col" }, /* @__PURE__ */ React.createElement("label", { className: "f" }, "Account key", /* @__PURE__ */ React.createElement("input", { id: "jkey", autoCapitalize: "characters", autoComplete: "off", autoCorrect: "off", placeholder: "XXXXX-XXXXX-XXXXX-XXXXX", value: key, onChange: (e) => setKey(e.target.value) })), /* @__PURE__ */ React.createElement("p", { className: "sm soft" }, "You'll find it on your other phone under Friends, then Account. Books from both places are combined."), err && /* @__PURE__ */ React.createElement("p", { role: "alert", style: { color: "var(--bad)" } }, err), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement(Go, { cls: "pri", busy: "Signing in", disabled: key.replace(/\W/g, "").length < 20, run: run(async () => {
      await Cloud.signin(key);
      say("Signed in. Your library is up to date");
    }) }, "Sign in"))));
  }
  const how = (r) => {
    const w = nm(r.to);
    if (r.sc) {
      const d = r.guess ? Math.abs(r.guess - r.sc) : 0;
      return w + " gave it " + r.sc + "." + (r.guess ? " You guessed " + r.guess + (d === 0 ? ". Spot on!" : ", " + d + " off.") : "");
    }
    return { new: w + " hasn't answered yet", want: w + " saved it", no: "Not for " + w, reading: w + " is reading it now", read: w + " has read it", dnf: w + " stopped reading it" }[r.st] || "";
  };
  function Inbox({ r }) {
    const { eng, P, lib, open, patch, say } = use();
    const f2 = person(r.from), b = { ...r.b, g: r.b.g || [] }, m = lib[b.id], e = eng.predict(P, b), k = Fun.cloth(b);
    return /* @__PURE__ */ React.createElement("section", { className: "gift", style: { background: k[0], color: k[4] } }, /* @__PURE__ */ React.createElement("button", { className: "gc", onClick: () => open({ type: "book", b }), "aria-label": "Open " + b.t }, /* @__PURE__ */ React.createElement(Cover, { b })), /* @__PURE__ */ React.createElement("div", { className: "col", style: { gap: 8 } }, /* @__PURE__ */ React.createElement("p", { className: "sm row", style: { gap: 8, flexWrap: "nowrap" } }, /* @__PURE__ */ React.createElement(Av, { f: f2, s: 28 }), /* @__PURE__ */ React.createElement("b", null, f2.name, " thinks you'd love this")), /* @__PURE__ */ React.createElement("h2", null, b.t), /* @__PURE__ */ React.createElement("p", { className: "sm" }, b.a.split(",")[0], e ? " · you might give it " + e.total : ""), r.note && /* @__PURE__ */ React.createElement("p", { className: "note" }, r.note)), /* @__PURE__ */ React.createElement("div", { className: "row" }, /* @__PURE__ */ React.createElement(Go, { style: { background: k[4], color: k[0], borderColor: k[4] }, run: async () => {
      if (!m) patch(b, { status: "want", via: "friend" });
      await Cloud.act("reply", { id: r.id, st: "want" });
      say("Saved. " + f2.name + " will see that");
    } }, "Want to read"), /* @__PURE__ */ React.createElement("button", { className: "btn line", onClick: () => {
      Cloud.act("reply", { id: r.id, st: "read" }).catch(() => {
      });
      open({ type: "book", b });
    } }, "Read it"), /* @__PURE__ */ React.createElement(Go, { cls: "line", run: () => Cloud.act("reply", { id: r.id, st: "no" }) }, "Not for me")));
  }
  function Friends() {
    const C = useCloud(), { open, lib, eng, P, books, signals, prefs, store } = use();
    const h = C.home;
    useEffect(() => {
      if (C.me) {
        C.refresh();
        const s0 = setTimeout(() => keepUI("fseen", Date.now()), 3e3);
        const t = setInterval(() => document.visibilityState === "visible" && C.refresh(), 4e4);
        return () => {
          clearInterval(t);
          clearTimeout(s0);
          keepUI("fseen", Date.now());
          if (Cloud.home && Object.keys(Cloud.home.fresh).length) Cloud.call("hello").then(() => Cloud.refresh(), () => {
          });
        };
      }
      C.status();
    }, [!!C.me]);
    useEffect(() => {
      if (h) (async () => {
        for (const f2 of h.friends.slice(0, 12)) try {
          await C.lib(f2.uid);
        } catch (e) {
        }
      })();
    }, [h && h.friends.map((f2) => f2.uid).join()]);
    const me = useMemo(() => Social.side(eng, books, signals, prefs), [eng, books, signals, prefs]), M = useMemo(() => Object.fromEntries(Object.entries(C.libs).map(([u, l]) => [u, Social.match(me, Social.side(eng, l.books))])), [me, C.v]);
    if (!C.can) return /* @__PURE__ */ React.createElement("div", { className: "wrap" }, /* @__PURE__ */ React.createElement(Top, { title: "Friends" }), /* @__PURE__ */ React.createElement("p", null, "Friends works in the Home Screen app from ", "norma-narrandi.vercel.app", "."));
    if (!C.me) return /* @__PURE__ */ React.createElement("div", { className: "wrap" }, /* @__PURE__ */ React.createElement(Top, { title: "Friends" }), C.ready === null ? /* @__PURE__ */ React.createElement("p", { className: "soft" }, "Checking the friends server") : C.ready ? /* @__PURE__ */ React.createElement(Join, null) : /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("section", { className: "pick hello", style: { background: Fun.INKS.rose[0], color: Fun.INKS.rose[4] } }, /* @__PURE__ */ React.createElement(Art, { kind: "twins", ink: Fun.INKS.rose }), /* @__PURE__ */ React.createElement("div", { className: "ptxt" }, /* @__PURE__ */ React.createElement("h2", null, C.offline ? "You are offline" : "Friends is nearly ready"), /* @__PURE__ */ React.createElement("p", null, C.offline ? "Connect to the internet to join your friends." : "The app is waiting for its database. Once that is connected in Vercel, you can join here."))), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("button", { className: "btn", onClick: () => C.status() }, "Check again"))));
    if (!h) return /* @__PURE__ */ React.createElement("div", { className: "wrap" }, /* @__PURE__ */ React.createElement(Top, { title: "Friends" }), /* @__PURE__ */ React.createElement("p", { className: "soft" }, C.err || "Finding your friends"), C.err && /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("button", { className: "btn", onClick: () => C.refresh() }, "Try again")));
    const inn = h.inbox.filter((r) => r.st === "new"), later = h.inbox.filter((r) => r.st !== "new"), mo = today().slice(0, 7), board = [{ ...h.me, card: Cloud.card && Cloud.card() }, ...h.friends].map((f2) => ({ f: f2, p: f2.card && f2.card.mo === mo ? f2.card.pages || 0 : 0 })).sort((x, y) => y.p - x.p), top = Math.max(1, board[0].p), hits = h.sent.filter((r) => r.sc >= 38).length;
    return /* @__PURE__ */ React.createElement("div", { className: "wrap" }, /* @__PURE__ */ React.createElement(Top, { title: "Friends", right: /* @__PURE__ */ React.createElement("button", { className: "btn", onClick: () => open({ type: "invite" }) }, "Invite") }), Object.keys(h.fresh).length > 0 && /* @__PURE__ */ React.createElement("p", { className: "panel" }, Object.keys(h.fresh).map(nm).join(" and "), " joined you here."), inn.map((r) => /* @__PURE__ */ React.createElement(Inbox, { key: r.id, r })), h.friends.length ? /* @__PURE__ */ React.createElement("section", { className: "col" }, /* @__PURE__ */ React.createElement(Strip, { cls: "people" }, h.friends.map((f2) => {
      const m = M[f2.uid], now = f2.card && f2.card.now && f2.card.now[0];
      return /* @__PURE__ */ React.createElement("button", { key: f2.uid, onClick: () => open({ type: "friend", uid: f2.uid }), style: { background: INKL[f2.ink % 11][0], color: INKL[f2.ink % 11][4] } }, /* @__PURE__ */ React.createElement(Av, { f: f2, s: 54 }), /* @__PURE__ */ React.createElement("b", null, f2.name), /* @__PURE__ */ React.createElement("span", null, m ? m.pct === null ? "New here" : m.pct + "% match" : "Tap to compare"), /* @__PURE__ */ React.createElement("i", null, now ? "Reading " + now.t.split(/[:(]/)[0] : f2.card && f2.card.type ? f2.card.type : ""));
    }))) : /* @__PURE__ */ React.createElement("section", { className: "bigcode" }, /* @__PURE__ */ React.createElement("p", null, "Your friend code"), /* @__PURE__ */ React.createElement("b", null, codeOf(C.me.code)), /* @__PURE__ */ React.createElement("button", { className: "btn dark", onClick: () => open({ type: "invite" }) }, "Invite your first friend")), h.buddies.length > 0 && /* @__PURE__ */ React.createElement("section", { className: "col" }, /* @__PURE__ */ React.createElement("h2", null, "Reading together"), h.buddies.map((d) => /* @__PURE__ */ React.createElement("button", { className: "buddy", key: d.id, onClick: () => open({ type: "buddy", id: d.id }) }, /* @__PURE__ */ React.createElement(Cover, { b: { ...d.b, g: d.b.g || [] } }), /* @__PURE__ */ React.createElement("div", { className: "col", style: { gap: 8 } }, /* @__PURE__ */ React.createElement("h3", null, d.b.t), /* @__PURE__ */ React.createElement(Race, { d }))))), h.friends.length > 0 && /* @__PURE__ */ React.createElement("section", { className: "col" }, /* @__PURE__ */ React.createElement(Head, { t: "Pages this month", s: board[0].p ? nm(board[0].f.uid) + (isMe(board[0].f.uid) ? " are" : " is") + " in front" : "Nobody is on the board yet" }), /* @__PURE__ */ React.createElement("div", null, board.slice(0, 8).map(({ f: f2, p }) => /* @__PURE__ */ React.createElement("div", { className: "prow", key: f2.uid }, /* @__PURE__ */ React.createElement(Av, { f: f2, s: 32 }), /* @__PURE__ */ React.createElement("span", null, nm(f2.uid)), /* @__PURE__ */ React.createElement("u", null, /* @__PURE__ */ React.createElement("i", { style: { width: p / top * 100 + "%", background: tone(f2) } })), /* @__PURE__ */ React.createElement("b", null, Fun.num(p)))))), h.feed.length > 0 && /* @__PURE__ */ React.createElement("section", { className: "col" }, /* @__PURE__ */ React.createElement("h2", null, "What everyone's reading"), /* @__PURE__ */ React.createElement("div", null, h.feed.filter((x) => !isMe(x.uid) || x.re.length).slice(0, 25).map((x) => /* @__PURE__ */ React.createElement(News, { key: x.uid + x.id, x })))), h.sent.length > 0 && /* @__PURE__ */ React.createElement("section", { className: "col" }, /* @__PURE__ */ React.createElement(Head, { t: "Books you sent", s: hits ? hits + (hits === 1 ? " was a hit" : " were hits") + " at 38 or more" : "You get told when they score it" }), /* @__PURE__ */ React.createElement("div", { className: "list" }, h.sent.slice(0, 12).map((r) => /* @__PURE__ */ React.createElement("button", { className: "item", key: r.id, style: { gridTemplateColumns: "48px minmax(0,1fr)" }, onClick: () => open({ type: "book", b: { ...r.b, g: r.b.g || [] } }) }, /* @__PURE__ */ React.createElement(Cover, { b: { ...r.b, g: r.b.g || [] } }), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h3", null, r.b.t), /* @__PURE__ */ React.createElement("p", { className: "sm " + (r.sc ? "gold" : "soft") }, how(r)), r.re && /* @__PURE__ */ React.createElement("p", { className: "sm" }, r.re)))))), later.length > 0 && /* @__PURE__ */ React.createElement("details", null, /* @__PURE__ */ React.createElement("summary", null, /* @__PURE__ */ React.createElement("h3", null, "Sent to you before")), /* @__PURE__ */ React.createElement("div", { className: "list" }, later.slice(0, 20).map((r) => /* @__PURE__ */ React.createElement("button", { className: "item", key: r.id, style: { gridTemplateColumns: "48px minmax(0,1fr)" }, onClick: () => open({ type: "book", b: { ...r.b, g: r.b.g || [] } }) }, /* @__PURE__ */ React.createElement(Cover, { b: { ...r.b, g: r.b.g || [] } }), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h3", null, r.b.t), /* @__PURE__ */ React.createElement("p", { className: "sm soft" }, "From ", nm(r.from), r.sc ? ", you gave it " + r.sc : "")))))), /* @__PURE__ */ React.createElement("div", { className: "row sp" }, /* @__PURE__ */ React.createElement("p", { className: "sm soft" }, C.err ? C.err : C.pending ? C.pending + " changes waiting to sync" : C.at ? "Library synced " + ago(C.at) : ""), /* @__PURE__ */ React.createElement("button", { className: "link", onClick: () => open({ type: "account" }) }, "Account")));
  }
  function News({ x }) {
    const { open } = use();
    const [pick, setPick] = useState(false);
    const b = { ...x.b, g: x.b.g || [] }, mine = x.re.find((r) => isMe(r.by)), me = isMe(x.uid);
    return /* @__PURE__ */ React.createElement("div", { className: "news" }, /* @__PURE__ */ React.createElement("button", { onClick: () => me ? open({ type: "book", b }) : open({ type: "friend", uid: x.uid }), "aria-label": "Open " + (me ? b.t : nm(x.uid)) }, /* @__PURE__ */ React.createElement(Av, { f: person(x.uid), s: 40 })), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("button", { onClick: () => open({ type: "book", b }) }, /* @__PURE__ */ React.createElement("p", null, /* @__PURE__ */ React.createElement("b", null, nm(x.uid)), " ", x.k === "score" ? "gave" : x.k === "finish" ? "finished" : "started", " ", /* @__PURE__ */ React.createElement("b", null, b.t), x.k === "score" && /* @__PURE__ */ React.createElement(React.Fragment, null, " ", /* @__PURE__ */ React.createElement("b", { className: "gold" }, x.sc))), /* @__PURE__ */ React.createElement("p", { className: "sm soft" }, ago(x.at))), x.re.length > 0 && /* @__PURE__ */ React.createElement("p", { className: "sm" }, x.re.map((r) => nm(r.by) + ": " + (CHEER[r.r] || "")).join(" · ")), !me && (pick ? /* @__PURE__ */ React.createElement("div", { className: "cheers" }, CHEER.slice(1).map((c, i) => /* @__PURE__ */ React.createElement("button", { key: c, "aria-pressed": !!mine && mine.r === i + 1, onClick: () => {
      setPick(false);
      Cloud.act("react", { uid: x.uid, id: x.id, r: mine && mine.r === i + 1 ? 0 : i + 1 }).catch(() => {
      });
    } }, c))) : /* @__PURE__ */ React.createElement("button", { className: "link sm", onClick: () => setPick(true) }, mine ? "Change reply" : "Reply"))), /* @__PURE__ */ React.createElement("button", { onClick: () => open({ type: "book", b }), "aria-label": "Open " + b.t }, /* @__PURE__ */ React.createElement(Cover, { b })));
  }
  const Race = ({ d }) => /* @__PURE__ */ React.createElement("div", { className: "race" }, d.who.map((u) => {
    const p = (d.pr[u] || {}).p || 0, f2 = person(u);
    return /* @__PURE__ */ React.createElement("div", { key: u }, /* @__PURE__ */ React.createElement("span", null, nm(u)), /* @__PURE__ */ React.createElement("u", null, /* @__PURE__ */ React.createElement("i", { style: { width: p + "%", background: tone(f2) } })), /* @__PURE__ */ React.createElement("b", null, p, "%"));
  }));
  function useLib(uid) {
    const C = useCloud(), [err, setErr] = useState("");
    useEffect(() => {
      C.lib(uid).catch((e) => setErr(e.message));
    }, [uid]);
    return [C.libs[uid], err];
  }
  function FriendSheet({ uid }) {
    const { eng, books, signals, prefs, open, close, say } = use();
    const C = useCloud(), f2 = person(uid), [L, err] = useLib(uid), [sure, setSure] = useState(false), [all, setAll] = useState(false);
    const S = useMemo(() => {
      if (!L) return null;
      const A = Social.side(eng, books, signals, prefs), B = Social.side(eng, L.books);
      return { A, B, m: Social.match(A, B), b: Social.borrow(eng, A, B), t: Fun.type(L.books) };
    }, [L, books, eng, prefs]);
    const k = INKL[f2.ink % 11], cm = S && CATS.map((c) => {
      const x = S.B.P.R.map((b) => b.r[c]).filter(Boolean);
      return [c, x.length ? x.reduce((a, b) => a + b) / x.length : 0];
    });
    if (!S) return /* @__PURE__ */ React.createElement("p", { className: "soft" }, err || "Opening " + f2.name + "'s shelves");
    const m = S.m, now = L.books.filter((b) => b.status === "reading"), read = L.books.filter((b) => b.status === "read"), best = L.books.filter((b) => score(b)).sort((x, y) => score(y) - score(x));
    return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("section", { className: "type fr", style: { background: k[0], color: k[4] } }, S.B.P.R.length ? /* @__PURE__ */ React.createElement(Flower, { cm }) : /* @__PURE__ */ React.createElement(Av, { f: f2, s: 120 }), /* @__PURE__ */ React.createElement("h2", null, f2.name), L.books.length > 2 && /* @__PURE__ */ React.createElement("p", null, /* @__PURE__ */ React.createElement("b", null, S.t.name)), /* @__PURE__ */ React.createElement("p", null, many(read.length, "book"), " read", f2.seen ? ", last here " + ago(f2.seen) : "")), m.pct === null ? /* @__PURE__ */ React.createElement("p", { className: "panel" }, books.length < 3 ? "Add a few more books and you can compare taste with " + f2.name + "." : f2.name + " has only just started, so there is nothing to compare yet. Send a recommendation to help.") : /* @__PURE__ */ React.createElement("section", { className: "match" }, /* @__PURE__ */ React.createElement("b", null, m.pct, /* @__PURE__ */ React.createElement("small", null, "%")), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h2", null, Social.say(m.pct)), /* @__PURE__ */ React.createElement("p", { className: "sm" }, m.sure ? "From " + m.n + " books you have both scored, and your genres." : m.n ? "An early guess from " + many(m.n, "shared book") + " and your genres." : "A guess from genres alone. You haven't scored any of the same books yet.", m.both.length ? " You both like " + m.both.slice(0, 2).map(Fun.low).join(" and ") + "." : ""))), /* @__PURE__ */ React.createElement("section", { className: "duo" }, /* @__PURE__ */ React.createElement(Tile, { ink: Fun.INKS.lilac, motif: "twins", name: "Mix for two", sub: "Books new to both of you", onClick: () => open({ type: "mix", m: Social.blend(eng, S.A, S.B, today() + uid, f2.name) }, true) }), /* @__PURE__ */ React.createElement(Tile, { ink: Fun.INKS.sunny, motif: "eye", name: "Know " + f2.name + "?", sub: "Guess five of their scores", onClick: () => S.B.P.R.length < 3 ? say(f2.name + " needs to score three books first") : open({ type: "know", uid }, true) })), now.length > 0 && /* @__PURE__ */ React.createElement("section", { className: "col" }, /* @__PURE__ */ React.createElement("h2", null, "Reading now"), now.map((b) => /* @__PURE__ */ React.createElement("button", { key: b.id, className: "nowr", onClick: () => open({ type: "book", b: bare(b) }, true) }, /* @__PURE__ */ React.createElement(Cover, { b }), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h3", null, b.t), /* @__PURE__ */ React.createElement("div", { className: "bar", style: { gridTemplateColumns: "minmax(0,1fr) auto" } }, /* @__PURE__ */ React.createElement("u", null, /* @__PURE__ */ React.createElement("i", { style: { width: (b.p && b.page ? Math.min(100, b.page / b.p * 100) : 0) + "%" } })), /* @__PURE__ */ React.createElement("span", { className: "sm soft" }, b.p && b.page ? Math.round(b.page / b.p * 100) + "%" : "")))))), m.shared.length > 0 && /* @__PURE__ */ React.createElement("section", { className: "col" }, /* @__PURE__ */ React.createElement(Head, { t: "You've both scored", s: m.n > 1 && m.clash.d >= 6 ? "Biggest argument: " + m.clash.b.t : m.agree ? "You agree most on " + m.agree.b.t : "" }), /* @__PURE__ */ React.createElement("div", { className: "list" }, m.shared.slice(0, all ? 99 : 6).map((x) => /* @__PURE__ */ React.createElement("button", { key: x.b.id, className: "item both", onClick: () => open({ type: "duo2", b: x.b, uid }, true) }, /* @__PURE__ */ React.createElement(Cover, { b: x.b }), /* @__PURE__ */ React.createElement("h3", null, x.b.t), /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("b", null, x.a), /* @__PURE__ */ React.createElement("i", null, "you")), /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("b", null, x.z), /* @__PURE__ */ React.createElement("i", null, f2.name))))), m.shared.length > 6 && !all && /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("button", { className: "btn", onClick: () => setAll(true) }, "Show all ", m.shared.length))), S.b.length > 0 && /* @__PURE__ */ React.createElement("section", { className: "col" }, /* @__PURE__ */ React.createElement(Head, { t: "Steal from " + f2.name, s: "Their favorites you haven't read, best bet first" }), /* @__PURE__ */ React.createElement(Strip, null, S.b.map((x) => /* @__PURE__ */ React.createElement("button", { key: x.b.id, onClick: () => open({ type: "book", b: bare(x.b) }, true) }, /* @__PURE__ */ React.createElement(Cover, { b: x.b }), /* @__PURE__ */ React.createElement("span", null, x.b.t), /* @__PURE__ */ React.createElement("span", { className: "gold" }, f2.name, " ", x.z || "loved it", x.e ? ", you " + x.e + "?" : ""))))), best.length > 0 && /* @__PURE__ */ React.createElement("section", { className: "col" }, /* @__PURE__ */ React.createElement("h2", null, f2.name, "'s top shelf"), /* @__PURE__ */ React.createElement(Strip, null, best.slice(0, 15).map((b) => /* @__PURE__ */ React.createElement("button", { key: b.id, onClick: () => open({ type: "book", b: bare(b) }, true) }, /* @__PURE__ */ React.createElement(Cover, { b }), /* @__PURE__ */ React.createElement("span", { className: "gold" }, score(b), " of 50"))))), /* @__PURE__ */ React.createElement("div", null, sure ? /* @__PURE__ */ React.createElement("div", { className: "row" }, /* @__PURE__ */ React.createElement(Go, { cls: "bad", run: async () => {
      await Cloud.act("unfriend", { uid });
      close();
    } }, "Yes, remove ", f2.name), /* @__PURE__ */ React.createElement("button", { className: "btn", onClick: () => setSure(false) }, "Keep")) : /* @__PURE__ */ React.createElement("button", { className: "link sm", onClick: () => setSure(true) }, "Remove friend")));
  }
  const bare = (b) => slim(b);
  function Duo2({ b, uid }) {
    const { lib } = use(), f2 = person(uid), [L] = useLib(uid);
    const a = lib[b.id], z = L && L.books.find((x) => x.id === b.id);
    if (!a || !z) return /* @__PURE__ */ React.createElement("p", { className: "soft" }, "Loading");
    const full = CATS.filter((c) => a.r && a.r[c] && z.r[c]), gap = full.slice().sort((x, y) => Math.abs(a.r[y] - z.r[y]) - Math.abs(a.r[x] - z.r[x]))[0], same = full.filter((c) => a.r[c] === z.r[c]).length, k = tone(f2);
    return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("section", { className: "vsh" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("b", null, score(a) || "–"), /* @__PURE__ */ React.createElement("span", null, "You")), /* @__PURE__ */ React.createElement(Cover, { b }), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("b", { style: { color: k } }, score(z) || "–"), /* @__PURE__ */ React.createElement("span", null, f2.name))), full.length ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("p", null, Math.abs(a.r[gap] - z.r[gap]) > 1 ? "You split over " + NAME(gap).toLowerCase() + ": you said " + a.r[gap] + ", " + f2.name + " said " + z.r[gap] + "." : "You see this one almost the same way.", same ? " You gave the same score in " + many(same, "category", "categories") + "." : ""), /* @__PURE__ */ React.createElement("div", { className: "dots" }, full.map((c) => /* @__PURE__ */ React.createElement("div", { key: c }, /* @__PURE__ */ React.createElement("span", null, NAME(c)), /* @__PURE__ */ React.createElement("u", null, [1, 2, 3, 4, 5].map((i) => /* @__PURE__ */ React.createElement("i", { key: i })), /* @__PURE__ */ React.createElement("em", { style: { left: (z.r[c] - 1) * 25 + "%", background: k } }), /* @__PURE__ */ React.createElement("em", { className: "me", style: { left: (a.r[c] - 1) * 25 + "%" } }))))), /* @__PURE__ */ React.createElement("p", { className: "sm soft" }, "Gold ring is you, the colored dot is ", f2.name, ".")) : /* @__PURE__ */ React.createElement("p", { className: "soft" }, "Score it in full, both of you, to compare category by category."));
  }
  function Know({ uid }) {
    const f2 = person(uid), [L] = useLib(uid), [seed, setSeed] = useState(() => String(Math.random())), [i, setI] = useState(0), [g, setG] = useState(30), [shown, setShown] = useState(false), [off, setOff] = useState([]);
    const q = useMemo(() => L ? Social.quiz({ books: L.books }, seed) : [], [!!L, seed]);
    if (!q.length) return /* @__PURE__ */ React.createElement("p", { className: "soft" }, "Loading");
    if (i >= q.length) {
      const s = off.reduce((a2, b2) => a2 + b2, 0), a = s / q.length, w = a <= 3 ? "You could write their reviews" : a <= 6 ? "You know " + f2.name + " well" : a <= 10 ? "Getting there" : "Who is this person?";
      return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(Confetti, null), /* @__PURE__ */ React.createElement("div", { className: "champ" }, /* @__PURE__ */ React.createElement("p", { className: "est", style: { fontSize: 80 } }, a.toFixed(1)), /* @__PURE__ */ React.createElement("p", null, "points off on average"), /* @__PURE__ */ React.createElement("h2", null, w)), /* @__PURE__ */ React.createElement("div", { className: "row", style: { justifyContent: "center" } }, /* @__PURE__ */ React.createElement("button", { className: "btn pri", onClick: () => {
        setSeed(String(Math.random()));
        setI(0);
        setOff([]);
        setShown(false);
        setG(30);
      } }, "Play again")));
    }
    const b = q[i], z = total(b.r), d = Math.abs(z - g);
    return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("div", { className: "champ", key: i }, /* @__PURE__ */ React.createElement("p", { className: "soft" }, i + 1, " of ", q.length), /* @__PURE__ */ React.createElement("div", { style: { width: 140 } }, /* @__PURE__ */ React.createElement(Cover, { b })), /* @__PURE__ */ React.createElement("h2", null, "What did ", f2.name, " give it?"), /* @__PURE__ */ React.createElement("p", { className: "soft" }, b.t), /* @__PURE__ */ React.createElement("p", { className: "est", style: { fontSize: 64 } }, g)), /* @__PURE__ */ React.createElement("input", { type: "range", className: "rng", "aria-label": "Your guess", min: "10", max: "50", value: g, disabled: shown, onChange: (e) => setG(+e.target.value) }), shown ? /* @__PURE__ */ React.createElement("div", { className: "won" }, /* @__PURE__ */ React.createElement("b", null, z), /* @__PURE__ */ React.createElement("p", null, d === 0 ? "Exactly right!" : d <= 3 ? "So close, " + d + " off." : d + " off. " + (z > g ? f2.name + " liked it more than you thought." : f2.name + " was harsher than you thought."))) : null, /* @__PURE__ */ React.createElement("button", { className: "btn pri", onClick: () => {
      if (!shown) {
        setShown(true);
        setOff([...off, d]);
      } else {
        setShown(false);
        setG(30);
        setI(i + 1);
      }
    } }, shown ? i + 1 < q.length ? "Next book" : "See how you did" : "Lock it in"));
  }
  function People({ on, set, note }) {
    const h = Cloud.home;
    return /* @__PURE__ */ React.createElement("div", { className: "ppl", role: "group", "aria-label": "Friends" }, h.friends.map((f2) => /* @__PURE__ */ React.createElement("button", { key: f2.uid, "aria-pressed": on.includes(f2.uid), onClick: () => set(on.includes(f2.uid) ? on.filter((x) => x !== f2.uid) : [...on, f2.uid]) }, /* @__PURE__ */ React.createElement(Av, { f: f2, s: 50 }), /* @__PURE__ */ React.createElement("span", null, f2.name), note && /* @__PURE__ */ React.createElement("i", null, note(f2)))));
  }
  function RecSheet({ b }) {
    const { eng, close, say } = use(), C = useCloud();
    const [on, setOn] = useState([]), [note, setNote] = useState(""), [g, setG] = useState(40), [play, setPlay2] = useState(true);
    const h = C.home;
    useEffect(() => {
      if (h) h.friends.forEach((f2) => C.lib(f2.uid).catch(() => {
      }));
    }, []);
    const info = useMemo(() => Object.fromEntries(h ? h.friends.map((f2) => {
      const L = C.libs[f2.uid], x = L && L.books.find((y) => y.id === b.id), e = L && !x && eng.predict(Social.side(eng, L.books).P, b);
      return [f2.uid, { x, e: e && e.total }];
    }) : []), [C.v]);
    if (!h || !h.friends.length) return /* @__PURE__ */ React.createElement("p", null, "Add a friend first, then you can send them books.");
    return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("div", { className: "nowr" }, /* @__PURE__ */ React.createElement(Cover, { b }), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h3", null, b.t), /* @__PURE__ */ React.createElement("p", { className: "sm soft" }, b.a.split(",")[0]))), /* @__PURE__ */ React.createElement("section", { className: "col" }, /* @__PURE__ */ React.createElement("h2", null, "Who needs this book?"), /* @__PURE__ */ React.createElement(People, { on, set: setOn, note: (f2) => {
      const i = info[f2.uid] || {};
      return i.x ? score(i.x) ? "Gave it " + score(i.x) : i.x.status === "want" ? "On their list" : i.x.status === "reading" ? "Reading it" : "Has it" : i.e ? "Might give it " + i.e : "";
    } })), /* @__PURE__ */ React.createElement("label", { className: "f" }, "Say why", /* @__PURE__ */ React.createElement("textarea", { id: "recnote", maxLength: 280, placeholder: "The ending. Trust me.", value: note, onChange: (e) => setNote(e.target.value) })), /* @__PURE__ */ React.createElement("section", { className: "panel" }, /* @__PURE__ */ React.createElement("div", { className: "row sp", style: { flexWrap: "nowrap" } }, /* @__PURE__ */ React.createElement("h3", null, "Guess their score"), /* @__PURE__ */ React.createElement("button", { className: "btn", "aria-pressed": play, onClick: () => setPlay2(!play) }, play ? "On" : "Off")), play && /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("p", { className: "est", style: { textAlign: "center", fontSize: 52 } }, g), /* @__PURE__ */ React.createElement("input", { type: "range", className: "rng", "aria-label": "Guess their score", min: "10", max: "50", value: g, onChange: (e) => setG(+e.target.value) }), /* @__PURE__ */ React.createElement("p", { className: "sm soft" }, "They don't see your guess. You find out how close you were when they score it."))), /* @__PURE__ */ React.createElement(Go, { cls: "pri", busy: "Sending", disabled: !on.length, run: async () => {
      await Cloud.act("recommend", { to: on, b: slim(b), note, guess: play ? g : 0 });
      say("Sent to " + on.map(nm).join(" and "));
      close();
    } }, on.length ? "Send to " + (on.length === 1 ? nm(on[0]) : on.length + " friends") : "Pick a friend"));
  }
  function BuddyNew({ b }) {
    const { close, say, patch, lib } = use(), [on, setOn] = useState([]);
    const h = Cloud.home;
    if (!h || !h.friends.length) return /* @__PURE__ */ React.createElement("p", null, "Add a friend first, then you can read together.");
    return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("div", { className: "nowr" }, /* @__PURE__ */ React.createElement(Cover, { b }), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h3", null, b.t), /* @__PURE__ */ React.createElement("p", { className: "sm soft" }, b.a.split(",")[0]))), /* @__PURE__ */ React.createElement("section", { className: "col" }, /* @__PURE__ */ React.createElement("h2", null, "Read it with"), /* @__PURE__ */ React.createElement(People, { on, set: setOn })), /* @__PURE__ */ React.createElement("p", { className: "soft" }, "You'll see how far everyone is. Notes you leave stay locked for anyone who hasn't reached that point, so nobody gets spoiled."), /* @__PURE__ */ React.createElement(Go, { cls: "pri", disabled: !on.length, run: async () => {
      await Cloud.act("buddy", { b: slim(b), who: on });
      if (!lib[b.id] || lib[b.id].status === "want") patch(b, { status: "reading", started: today() });
      say("Buddy read started");
      close();
    } }, "Start reading together"));
  }
  function BuddySheet({ id }) {
    const C = useCloud(), { open, close, lib, patch } = use();
    const d = C.home && C.home.buddies.find((x) => x.id === id), [t, setT] = useState(""), [sure, setSure] = useState(false);
    const at = d ? (d.pr[C.me.uid] || {}).p || 0 : 0, [p, setP] = useState(null);
    if (!d) return /* @__PURE__ */ React.createElement("p", { className: "soft" }, "This buddy read has ended.");
    const b = { ...d.b, g: d.b.g || [] }, m = lib[b.id], v = p === null ? at : p;
    return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("button", { className: "nowr", onClick: () => open({ type: "book", b }, true) }, /* @__PURE__ */ React.createElement(Cover, { b }), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h3", null, b.t), /* @__PURE__ */ React.createElement("p", { className: "sm soft" }, b.a.split(",")[0]))), /* @__PURE__ */ React.createElement(Race, { d }), /* @__PURE__ */ React.createElement("section", { className: "panel" }, /* @__PURE__ */ React.createElement("h3", null, "How far are you?"), /* @__PURE__ */ React.createElement("p", { className: "est", style: { textAlign: "center", fontSize: 46 } }, v, "%"), /* @__PURE__ */ React.createElement("input", { type: "range", className: "rng", "aria-label": "How far are you", min: "0", max: "100", value: v, onChange: (e) => setP(+e.target.value) }), p !== null && p !== at && /* @__PURE__ */ React.createElement(Go, { cls: "pri", run: async () => {
      if (m && m.p > 0 && m.status === "reading" && p < 100) patch(m, { page: Math.round(p / 100 * m.p) });
      await Cloud.act("progress", { id, p });
      setP(null);
    } }, "Update to ", p, "%")), /* @__PURE__ */ React.createElement("section", { className: "col" }, /* @__PURE__ */ React.createElement("h2", null, "Notes along the way"), /* @__PURE__ */ React.createElement("label", { className: "f" }, "Leave a note at ", at, "%", /* @__PURE__ */ React.createElement("textarea", { id: "bnote", maxLength: 600, placeholder: "I do not trust him", value: t, onChange: (e) => setT(e.target.value) })), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement(Go, { cls: "pri", disabled: !t.trim(), run: async () => {
      await Cloud.act("say", { id, t });
      setT("");
    } }, "Leave note")), /* @__PURE__ */ React.createElement("div", null, d.talk.slice().sort((x, y) => y.p - x.p || y.at - x.at).map((c) => /* @__PURE__ */ React.createElement("div", { className: "bnote" + (c.locked ? " lock" : ""), key: c.id }, /* @__PURE__ */ React.createElement("b", null, c.p, "%"), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("p", { className: "sm" }, /* @__PURE__ */ React.createElement("b", null, nm(c.by)), " ", /* @__PURE__ */ React.createElement("span", { className: "soft" }, ago(c.at))), /* @__PURE__ */ React.createElement("p", null, c.locked ? "Locked until you reach " + c.p + "%" : c.t), isMe(c.by) && /* @__PURE__ */ React.createElement("button", { className: "link sm", onClick: () => Cloud.act("unsay", { id, c: c.id }).catch(() => {
    }) }, "Delete"))))), !d.talk.length && /* @__PURE__ */ React.createElement("p", { className: "soft" }, "No notes yet.")), /* @__PURE__ */ React.createElement("div", null, sure ? /* @__PURE__ */ React.createElement("div", { className: "row" }, /* @__PURE__ */ React.createElement(Go, { cls: "bad", run: async () => {
      await Cloud.act("leave", { id });
      close();
    } }, "Yes, leave"), /* @__PURE__ */ React.createElement("button", { className: "btn", onClick: () => setSure(false) }, "Stay")) : /* @__PURE__ */ React.createElement("button", { className: "link sm", onClick: () => setSure(true) }, "Leave this buddy read")));
  }
  function Account() {
    const C = useCloud(), { say, close } = use();
    const [name, setName] = useState(C.me ? C.me.name : ""), [ink, setInk] = useState(C.home ? C.home.me.ink : 0), [ask, setAsk] = useState("");
    if (!C.me) return null;
    const copy = async (t, w) => {
      try {
        await navigator.clipboard.writeText(t);
        say(w + " copied");
      } catch (e) {
        say(t);
      }
    };
    return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("section", { className: "col" }, /* @__PURE__ */ React.createElement("h2", null, "You"), /* @__PURE__ */ React.createElement("label", { className: "f" }, "Name", /* @__PURE__ */ React.createElement("input", { id: "aname", maxLength: 24, value: name, onChange: (e) => setName(e.target.value) })), /* @__PURE__ */ React.createElement("div", { className: "inks", role: "radiogroup", "aria-label": "Your color" }, INKL.map((k, i) => /* @__PURE__ */ React.createElement("button", { key: i, role: "radio", "aria-checked": ink === i, "aria-label": "Color " + (i + 1), style: { background: k[0], color: k[4] }, onClick: () => setInk(i) }, [...name || "A"][0].toUpperCase()))), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement(Go, { cls: "pri", disabled: name.trim().length < 2, run: async () => {
      await Cloud.act("rename", { name, ink });
      say("Saved");
    } }, "Save"))), /* @__PURE__ */ React.createElement("section", { className: "panel" }, /* @__PURE__ */ React.createElement("h2", null, "Account key"), /* @__PURE__ */ React.createElement("p", { className: "keyx" }, C.me.key || "Shown on the phone you joined with"), /* @__PURE__ */ React.createElement("p", { className: "sm soft" }, "This is the only way back in on a new phone. There is no email and no reset, so keep it in your passwords or Notes. Don't share it: it opens your account."), C.me.key && /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("button", { className: "btn", onClick: () => copy(C.me.key, "Key") }, "Copy key"))), /* @__PURE__ */ React.createElement("section", { className: "col" }, /* @__PURE__ */ React.createElement("h2", null, "Friend code"), /* @__PURE__ */ React.createElement("p", { className: "keyx" }, codeOf(C.me.code)), /* @__PURE__ */ React.createElement("div", { className: "row" }, /* @__PURE__ */ React.createElement("button", { className: "btn", onClick: () => copy(codeOf(C.me.code), "Code") }, "Copy code"), /* @__PURE__ */ React.createElement(Go, { run: async () => {
      await Cloud.act("newcode");
      say("New code made. The old one no longer works");
    } }, "Make a new code"))), /* @__PURE__ */ React.createElement("section", { className: "col" }, /* @__PURE__ */ React.createElement("h2", null, "Leaving"), /* @__PURE__ */ React.createElement("div", { className: "row" }, ask ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(Go, { cls: "bad", run: async () => {
      await Cloud.out(ask === "erase");
      close();
      say(ask === "erase" ? "Account deleted. Your library is still on this phone" : "Signed out. Your library is still on this phone");
    } }, ask === "erase" ? "Yes, delete my account" : "Yes, sign out"), /* @__PURE__ */ React.createElement("button", { className: "btn", onClick: () => setAsk("") }, "Cancel")) : /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("button", { className: "btn", onClick: () => setAsk("out") }, "Sign out"), /* @__PURE__ */ React.createElement("button", { className: "btn bad", onClick: () => setAsk("erase") }, "Delete account"))), /* @__PURE__ */ React.createElement("p", { className: "sm soft" }, ask === "out" && !C.me.key ? "You have no key on this phone, so you could not get back in." : "Either way, your books stay on this phone.")));
  }
  function Circle({ b, mine }) {
    const { open, patch, go } = use(), C = useCloud(), [who, setWho] = useState(null);
    const n = C.home ? C.home.friends.length : 0;
    useEffect(() => {
      let on = true;
      if (C.me && n) C.call("who", { id: b.id }).then((r) => on && setWho(r.who), () => {
      });
      return () => {
        on = false;
      };
    }, [b.id, n]);
    if (!C.can || !C.me || !C.home) return null;
    if (!n) return null;
    return /* @__PURE__ */ React.createElement("section", { className: "circle" }, who && who.length > 0 && /* @__PURE__ */ React.createElement("div", { className: "row", style: { gap: 8 } }, who.map((w) => {
      const f2 = person(w.uid), s = score(w);
      return /* @__PURE__ */ React.createElement("button", { key: w.uid, className: "fchip", onClick: () => s && mine && score(mine) ? open({ type: "duo2", b, uid: w.uid }, true) : open({ type: "friend", uid: w.uid }, true) }, /* @__PURE__ */ React.createElement(Av, { f: f2, s: 30 }), /* @__PURE__ */ React.createElement("span", null, f2.name, " ", /* @__PURE__ */ React.createElement("b", null, s || (w.status ? SNAME[w.status].toLowerCase() : "owns it"))));
    })), /* @__PURE__ */ React.createElement("div", { className: "row" }, /* @__PURE__ */ React.createElement("button", { className: "btn pri", onClick: () => open({ type: "rec", b }, true) }, "Recommend to a friend"), /* @__PURE__ */ React.createElement("button", { className: "btn", onClick: () => open({ type: "buddynew", b }, true) }, "Read together")), mine && /* @__PURE__ */ React.createElement("button", { className: "link sm", onClick: () => patch(b, { priv: !mine.priv }) }, mine.priv ? "Hidden from friends. Show it" : "Hide this book from friends"));
  }
  const Flower = ({ cm }) => /* @__PURE__ */ React.createElement("svg", { className: "flower", viewBox: "-100 -100 200 200", "aria-hidden": "true" }, cm.map(([c, v], i) => {
    const l = v ? 22 + (v - 1) * 18 : 14;
    return /* @__PURE__ */ React.createElement("ellipse", { key: c, cx: "0", cy: -12 - l / 2, rx: "15", ry: l / 2 + 4, fill: HUE[c], stroke: "#12251c", strokeWidth: "2.5", transform: "rotate(" + i * 36 + ")" });
  }), /* @__PURE__ */ React.createElement("circle", { r: "15", fill: "#12251c" }), /* @__PURE__ */ React.createElement("circle", { r: "6.500", fill: "#fff3dc" }));
  const typeLine = (t) => t.cat ? "When a book wins you over, " + RUBRIC.find((x) => x.id === t.cat).name.toLowerCase() + " is usually why" + (t.lo ? ": your favorites average " + t.hi.toFixed(1) + " for it, the rest " + t.lo.toFixed(1) : "") + ". " + RUBRIC.find((x) => x.id === t.second).name + " comes second." : "Score " + many(t.need, "more book") + " in full to find out what kind of reader you are.";
  function Me() {
    const { books, P, open, go, setStory, say, setPic } = use();
    const day = today(), R = P.R, t = useMemo(() => Fun.type(books), [books]), fs = useMemo(() => Fun.shuffle(Fun.facts(books), day), [books, day]), tr = useMemo(() => Fun.traits(books), [books]), st = useMemo(() => Fun.stamps(books), [books]), ps = useMemo(() => Fun.periods(books, day), [books, day]);
    const cm = CATS.map((c) => {
      const x = R.map((b) => b.r[c]).filter(Boolean);
      return [c, x.length ? x.reduce((a, b) => a + b) / x.length : 0];
    });
    const chk = books.filter((b) => b.predAtRating && rated(b.r) >= 3).sort((x, y) => (y.ratedAt || 0) - (x.ratedAt || 0)), off = (l) => l.reduce((s, b) => s + Math.abs(b.predAtRating - total(b.r)), 0) / l.length;
    const bands = BANDS.map(([m, n], i) => [n, R.filter((b) => {
      const t2 = total(b.r);
      return t2 >= m && (i === 0 || t2 < BANDS[i - 1][0]);
    }).length]);
    if (!books.length) return /* @__PURE__ */ React.createElement("div", { className: "col" }, /* @__PURE__ */ React.createElement("p", null, "This page fills in as you rate: what kind of reader you are, odd facts about your shelves, and a recap of your year."), /* @__PURE__ */ React.createElement("button", { className: "btn pri", onClick: () => go("find") }, "Rate your first book"));
    return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("section", { className: "type", style: { background: t.ink[0], color: t.ink[4] } }, R.length ? /* @__PURE__ */ React.createElement(Flower, { cm }) : /* @__PURE__ */ React.createElement(Art, { kind: t.motif, ink: t.ink, cls: "flower" }), /* @__PURE__ */ React.createElement("p", { className: "sm" }, /* @__PURE__ */ React.createElement("b", null, "You are")), /* @__PURE__ */ React.createElement("h2", null, t.name), /* @__PURE__ */ React.createElement("p", null, typeLine(t)), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("button", { className: "btn", style: { background: t.ink[4], color: t.ink[0], borderColor: t.ink[4] }, onClick: () => share({ ink: t.ink, motif: t.motif, small: "I am", title: t.name, lines: [typeLine(t).split(". ")[0].replace("wins you over", "wins me over").replace("your favorites", "my favorites") + "."] }, setPic) }, "Share card"))), /* @__PURE__ */ React.createElement(Goal, null), /* @__PURE__ */ React.createElement(Streak, null), ps.length > 0 ? /* @__PURE__ */ React.createElement("section", { className: "col" }, /* @__PURE__ */ React.createElement("h2", null, "Your recaps"), /* @__PURE__ */ React.createElement(Strip, { cls: "tiles" }, ps.map((p, i) => /* @__PURE__ */ React.createElement(Tile, { key: p.id, ink: [Fun.INKS.fire, Fun.INKS.sea, Fun.INKS.leaf, Fun.INKS.rose][i % 4], motif: ["pillars", "waves", "sun", "moon"][i % 4], name: p.label, sub: many(p.books.length, "book") + (p.sofar ? " so far" : ""), onClick: () => setStory(p) })))) : /* @__PURE__ */ React.createElement("p", { className: "soft" }, "Your recap opens at three finished books."), fs.length > 0 && /* @__PURE__ */ React.createElement("section", { className: "col" }, /* @__PURE__ */ React.createElement("h2", null, "Facts about you"), /* @__PURE__ */ React.createElement(Strip, { cls: "facts" }, fs.map((f2, i) => /* @__PURE__ */ React.createElement(Fact, { key: f2.k, f: f2, i })))), tr.length > 0 && /* @__PURE__ */ React.createElement("section", { className: "col" }, /* @__PURE__ */ React.createElement("h2", null, "Where you sit"), /* @__PURE__ */ React.createElement("div", { className: "traits" }, tr.map(([a, b, v, s], i) => /* @__PURE__ */ React.createElement("div", { key: a }, /* @__PURE__ */ React.createElement("p", null, /* @__PURE__ */ React.createElement("b", null, a), /* @__PURE__ */ React.createElement("b", null, b)), /* @__PURE__ */ React.createElement("u", null, /* @__PURE__ */ React.createElement("i", { style: { left: v * 100 + "%", background: BITS[i % 6] } })), /* @__PURE__ */ React.createElement("p", { className: "sm soft" }, s))))), R.length > 0 && /* @__PURE__ */ React.createElement("section", { className: "col" }, /* @__PURE__ */ React.createElement("h2", null, "How you score each category"), /* @__PURE__ */ React.createElement("div", null, cm.slice().sort((x, y) => y[1] - x[1]).map(([c, v]) => /* @__PURE__ */ React.createElement(Bar, { key: c, name: RUBRIC.find((x) => x.id === c).name, v, hue: HUE[c], show: v ? void 0 : "–" })))), /* @__PURE__ */ React.createElement("section", { className: "col" }, /* @__PURE__ */ React.createElement(Head, { t: "Stamp card", s: st.filter((x) => x.done).length + " of " + st.length + " collected" }), /* @__PURE__ */ React.createElement("div", { className: "stamps" }, st.map((x, i) => /* @__PURE__ */ React.createElement("div", { key: x.id, className: x.done ? "on" : "", style: { "--h": x.ink, "--r": i * 37 % 11 - 5 + "deg" } }, /* @__PURE__ */ React.createElement("svg", { viewBox: "0 0 100 100", "aria-hidden": "true" }, /* @__PURE__ */ React.createElement("circle", { cx: "50", cy: "50", r: "45", className: "o" }), /* @__PURE__ */ React.createElement("circle", { cx: "50", cy: "50", r: "38", className: "o t" }), /* @__PURE__ */ React.createElement("g", { transform: "translate(22 22) scale(.56)", dangerouslySetInnerHTML: { __html: Fun.ART[STAMP[x.id]]("var(--h)", "var(--h2)", "var(--h)") } })), /* @__PURE__ */ React.createElement("b", null, x.name), /* @__PURE__ */ React.createElement("span", null, x.done ? x.how : x.how + (x.need > 1 ? " (" + x.have + " of " + x.need + ")" : "")))))), R.length > 1 && /* @__PURE__ */ React.createElement("section", { className: "col" }, /* @__PURE__ */ React.createElement("h2", null, "Where your ratings land"), /* @__PURE__ */ React.createElement("div", null, bands.map(([n, c], i) => /* @__PURE__ */ React.createElement(Bar, { key: n, name: n, v: c, hue: LEVEL[4 - i], max: Math.max(1, ...bands.map((b) => b[1])), show: String(c) })))), chk.length > 0 && /* @__PURE__ */ React.createElement("section", { className: "col" }, /* @__PURE__ */ React.createElement("h2", null, "How close are the estimates?"), /* @__PURE__ */ React.createElement("p", null, "Off by ", off(chk).toFixed(1), " points on average over ", many(chk.length, "book"), ".", chk.length >= 8 ? " Last five: " + off(chk.slice(0, 5)).toFixed(1) + ". First five: " + off(chk.slice(-5)).toFixed(1) + "." : ""), /* @__PURE__ */ React.createElement("div", { className: "list" }, chk.slice(0, 5).map((b) => /* @__PURE__ */ React.createElement("button", { className: "item", key: b.id, style: { gridTemplateColumns: "minmax(0,1fr) auto" }, onClick: () => open({ type: "book", b }) }, /* @__PURE__ */ React.createElement("h3", null, b.t), /* @__PURE__ */ React.createElement("span", { className: "sm soft" }, "guessed ", b.predAtRating, ", you gave ", total(b.r)))))));
  }
  const STAMP = { first: "sun", ten: "stack", fifty: "rings", brick: "pillars", old: "clock", hop: "dots", rare: "deep", series: "steps", top: "peaks", against: "stray", quit: "door", mind: "eye" };
  async function share(o, setPic) {
    try {
      await Promise.all(["92px Caprasimo", "600 40px Figtree"].map((f3) => document.fonts.load(f3)));
      const W = 1080, H = 1920, c = document.createElement("canvas");
      c.width = W;
      c.height = H;
      const x = c.getContext("2d"), k = o.ink;
      x.fillStyle = k[0];
      x.fillRect(0, 0, W, H);
      const im = new Image();
      await new Promise((r, j) => {
        im.onload = r;
        im.onerror = j;
        im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="880" height="880" viewBox="0 0 100 100">' + Fun.art(o.motif, k) + "</svg>");
      });
      x.save();
      x.beginPath();
      x.rect(0, 0, W, 900);
      x.clip();
      x.drawImage(im, 100, 20, 880, 880);
      x.restore();
      const wrap = (t, f3, y2, lh) => {
        x.font = f3;
        x.fillStyle = k[4];
        let l = "";
        for (const w of t.split(" ")) {
          if (x.measureText(l + w).width > W - 180 && l) {
            x.fillText(l.trim(), 90, y2);
            y2 += lh;
            l = "";
          }
          l += w + " ";
        }
        x.fillText(l.trim(), 90, y2);
        return y2 + lh;
      };
      let y = 1030;
      if (o.small) y = wrap(o.small, "600 44px Figtree, sans-serif", y, 90);
      y = wrap(o.title, "100px Caprasimo, Georgia, serif", y + 20, 108) + 10;
      for (const l of o.lines) y = wrap(l, "500 44px Figtree, sans-serif", y, 60) + 14;
      x.font = "44px Caprasimo, Georgia, serif";
      x.fillText("Norma Narrandi", 90, H - 90);
      const blob = await new Promise((r) => c.toBlob(r, "image/png")), f2 = new File([blob], "norma-narrandi.png", { type: "image/png" });
      if (navigator.canShare && navigator.canShare({ files: [f2] })) {
        try {
          await navigator.share({ files: [f2] });
          return;
        } catch (e) {
          if (e.name === "AbortError") return;
        }
      }
      setPic(c.toDataURL("image/png"));
    } catch (e) {
      setPic("");
    }
  }
  const Pic = ({ src, onClose }) => /* @__PURE__ */ React.createElement("div", { className: "picv", role: "dialog", "aria-modal": "true", "aria-label": "Share picture", onClick: onClose }, src ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("img", { src, alt: "Your share card" }), /* @__PURE__ */ React.createElement("p", null, "Press and hold the picture to save it.")) : /* @__PURE__ */ React.createElement("p", null, "The picture could not be made on this device."), /* @__PURE__ */ React.createElement("button", { className: "btn pri", onClick: onClose }, "Close"));
  function Slide({ s, p }) {
    const { lib, setPic } = use(), k = s.ink, T = (x) => /* @__PURE__ */ React.createElement("h2", { className: "rise" }, x);
    if (s.k === "open") return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(Art, { kind: s.motif, ink: k, cls: "sart" }), /* @__PURE__ */ React.createElement("div", { className: "slow" }, /* @__PURE__ */ React.createElement("h2", { className: "huge rise" }, p.title), /* @__PURE__ */ React.createElement("p", { className: "rise d1" }, p.sofar ? "Everything you have finished so far." : "Everything you finished, in order of how much it matters.")));
    if (s.k === "count") {
      const l = s.books.slice(0, 18), mx = Math.max(...l.map((b) => b.p || 250));
      return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h2", { className: "huge rise" }, Fun.num(s.n), " books"), s.pages > 0 && /* @__PURE__ */ React.createElement("p", { className: "rise d1" }, Fun.num(s.pages), " pages, or about ", s.hours, " hours of reading. Stacked up, they stand ", s.tall, " tall.")), /* @__PURE__ */ React.createElement("div", { className: "pile" }, l.map((b, i) => {
        const c = Fun.cloth(b);
        return /* @__PURE__ */ React.createElement("i", { key: b.id, style: { background: c[0], color: c[4], width: 52 + (b.p || 250) / mx * 40 + "%", marginLeft: Fun.hash(b.t) % 9 + "%", animationDelay: 0.25 + (l.length - i) * 0.06 + "s" } }, b.t.split(/[:(]/)[0]);
      })));
    }
    if (s.k === "months") {
      const m = Math.max(...s.m);
      return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("div", null, T(s.best + " was your month"), /* @__PURE__ */ React.createElement("p", { className: "rise d1" }, many(m, "book"), " finished, more than any other.")), /* @__PURE__ */ React.createElement("div", { className: "months" }, s.m.map((n, i) => /* @__PURE__ */ React.createElement("div", { key: i }, /* @__PURE__ */ React.createElement("b", null, n || ""), /* @__PURE__ */ React.createElement("i", { style: { height: n / m * 100 + "%", background: n === m ? k[2] : k[1], animationDelay: i * 0.05 + "s" } }), /* @__PURE__ */ React.createElement("span", null, "JFMAMJJASOND"[i])))));
    }
    if (s.k === "genres") return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("div", null, T("Mostly " + Fun.low(s.g[0][0])), /* @__PURE__ */ React.createElement("p", { className: "rise d1" }, s.g[0][1], " of your ", many(s.of, "book"), " are shelved under it. Your top ", s.g.length < 5 ? s.g.length : "five", ":")), /* @__PURE__ */ React.createElement("ol", { className: "rank" }, s.g.map(([g, n], i) => /* @__PURE__ */ React.createElement("li", { key: g, className: "rise", style: { animationDelay: 0.2 + i * 0.12 + "s", fontSize: 44 - i * 5 } }, g, /* @__PURE__ */ React.createElement("span", null, n)))));
    if (s.k === "author") return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(Art, { kind: s.motif, ink: k, cls: "sart" }), /* @__PURE__ */ React.createElement("div", { className: "slow" }, s.n > 1 ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("p", { className: "rise" }, /* @__PURE__ */ React.createElement("b", null, "Your author")), /* @__PURE__ */ React.createElement("h2", { className: "huge rise" }, s.name), /* @__PURE__ */ React.createElement("p", { className: "rise d1" }, s.n, " books: ", s.books.map((b) => b.t.split(/[:(]/)[0].trim()).join(", "), ".")) : /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("h2", { className: "huge rise" }, s.all, " authors"), /* @__PURE__ */ React.createElement("p", { className: "rise d1" }, "One book each. You did not go back to anybody."))));
    if (s.k === "super") return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("div", null, T("The extremes")), /* @__PURE__ */ React.createElement("div", { className: "sup" }, s.list.map(([n, b, v], i) => /* @__PURE__ */ React.createElement("div", { key: n, className: "rise", style: { animationDelay: i * 0.12 + "s" } }, /* @__PURE__ */ React.createElement(Cover, { b }), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("p", null, /* @__PURE__ */ React.createElement("b", null, n)), /* @__PURE__ */ React.createElement("h3", null, b.t), /* @__PURE__ */ React.createElement("p", null, v))))));
    if (s.k === "against") return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("div", { className: "solo rise" }, /* @__PURE__ */ React.createElement(Cover, { b: s.b })), /* @__PURE__ */ React.createElement("div", { className: "slow" }, T("You were not having it"), /* @__PURE__ */ React.createElement("p", { className: "rise d1" }, "Other readers give ", s.b.t, " ", s.b.avg.toFixed(1), " out of 5. You gave it ", score(s.b), " out of 50.")));
    if (s.k === "top") return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("div", null, T("Your top " + (s.list.length < 5 ? s.list.length : "five"))), /* @__PURE__ */ React.createElement("div", { className: "top5" }, /* @__PURE__ */ React.createElement("div", { className: "rise" }, /* @__PURE__ */ React.createElement(Cover, { b: s.list[0] })), /* @__PURE__ */ React.createElement("ol", null, s.list.map((b, i) => /* @__PURE__ */ React.createElement("li", { key: b.id, className: "rise", style: { animationDelay: 0.15 + (s.list.length - i) * 0.14 + "s" } }, /* @__PURE__ */ React.createElement("b", null, i + 1), /* @__PURE__ */ React.createElement("span", null, b.t), /* @__PURE__ */ React.createElement("b", null, score(b)))))));
    if (s.k === "type") return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(Art, { kind: s.t.motif, ink: k, cls: "sart" }), /* @__PURE__ */ React.createElement("div", { className: "slow" }, /* @__PURE__ */ React.createElement("p", { className: "rise" }, /* @__PURE__ */ React.createElement("b", null, "Your ", p.label === "All time" ? "all-time" : p.label, " reader type")), /* @__PURE__ */ React.createElement("h2", { className: "huge rise" }, s.t.name), /* @__PURE__ */ React.createElement("p", { className: "rise d1" }, typeLine(s.t))));
    return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("div", null, T(s.title)), /* @__PURE__ */ React.createElement("dl", { className: "rise d1" }, /* @__PURE__ */ React.createElement("dt", null, "Books"), /* @__PURE__ */ React.createElement("dd", null, s.n), s.pages > 0 && /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("dt", null, "Pages"), /* @__PURE__ */ React.createElement("dd", null, Fun.num(s.pages))), s.top && /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("dt", null, "Book of the ", p.year ? "year" : "lot"), /* @__PURE__ */ React.createElement("dd", null, s.top.t)), s.g.length > 0 && /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("dt", null, "Top genres"), /* @__PURE__ */ React.createElement("dd", null, s.g.join(", "))), /* @__PURE__ */ React.createElement("dt", null, "Reader type"), /* @__PURE__ */ React.createElement("dd", null, s.t.name)), /* @__PURE__ */ React.createElement("div", { className: "row stop" }, /* @__PURE__ */ React.createElement("button", { className: "btn dark", onClick: () => share({ ink: Fun.INKS.fire, motif: "stack", title: s.title, lines: [Fun.num(s.n) + " books, " + Fun.num(s.pages) + " pages", ...s.top ? ["Favorite: " + s.top.t] : [], ...s.g.length ? ["Mostly " + s.g.map(Fun.low).join(", ")] : [], s.t.name] }, setPic) }, "Share this")));
  }
  function Story({ p, onClose }) {
    const S = useMemo(() => Fun.recap(p), [p]), [i, setI] = useState(0), [hold, setHold] = useState(false), [pause, setPause] = useState(false), r = useRef(), dn = useRef(0);
    const s = S[i], go = (d) => setI((x) => Math.max(0, Math.min(S.length - 1, x + d)));
    useEffect(() => {
      const old = document.activeElement;
      r.current.focus();
      return () => old && old.focus && old.focus({ preventScroll: true });
    }, []);
    return /* @__PURE__ */ React.createElement("div", { className: "story" + (hold || pause ? " hold" : ""), ref: r, tabIndex: -1, role: "dialog", "aria-modal": "true", "aria-label": p.title, style: { background: s.ink[0], color: s.ink[4], "--a": s.ink[1], "--k": s.ink[4] }, onKeyDown: (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    } }, /* @__PURE__ */ React.createElement("div", { className: "prog" }, S.map((_, j) => /* @__PURE__ */ React.createElement("u", { key: j }, /* @__PURE__ */ React.createElement("i", { className: j < i ? "full" : j === i && i < S.length - 1 ? "run" : j === i ? "full" : "", onAnimationEnd: () => go(1) })))), /* @__PURE__ */ React.createElement("div", { className: "sctl" }, /* @__PURE__ */ React.createElement("button", { onClick: () => setPause(!pause) }, pause ? "Play" : "Pause"), /* @__PURE__ */ React.createElement("button", { onClick: onClose }, "Close")), /* @__PURE__ */ React.createElement("div", { className: "slide", key: i, "aria-live": "polite", onPointerDown: () => {
      dn.current = Date.now();
      setHold(true);
    }, onPointerUp: () => setHold(false), onPointerCancel: () => setHold(false), onPointerLeave: () => setHold(false), onClick: (e) => {
      if (e.target.closest(".stop") || Date.now() - dn.current > 350) return;
      const b = r.current.getBoundingClientRect();
      go(e.clientX - b.left < b.width * 0.3 ? -1 : 1);
    } }, /* @__PURE__ */ React.createElement(Slide, { s, p })));
  }
  function Tune() {
    const { signals, prefs, setGenre, setWeight, P, eng, undoSignal } = use();
    const [all, setAll] = useState(false);
    const a = P.G.a, raw = useMemo(() => eng.genreTaste(P.ev, prefs, true).a, [P]);
    const gl = Object.keys({ ...a, ...prefs.genres }).sort((x, y) => (a[y] || 0) - (a[x] || 0)), short = gl.length > 11 ? [...gl.slice(0, 6), ...gl.slice(-5)] : gl, shown = all ? [...gl, ...GENRES.filter((g) => !gl.includes(g))] : short;
    const shift = useMemo(() => {
      const t = P.ev.map((e) => e.at).sort((x, y) => x - y);
      if (t.length < 8) return [];
      const cut = t[Math.max(0, t.length - Math.max(4, Math.round(t.length / 4))) - 1];
      const old = eng.genreTaste(P.ev.filter((e) => e.at <= cut), prefs, true).a;
      return Object.keys(raw).map((g) => [g, raw[g] - (old[g] || 0)]).filter((x) => Math.abs(x[1]) > 0.06).sort((x, y) => Math.abs(y[1]) - Math.abs(x[1])).slice(0, 4);
    }, [P]);
    const passes = signals.slice().sort((x, y) => y.at - x.at);
    return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("section", { className: "col" }, /* @__PURE__ */ React.createElement("h2", null, "What matters most to you"), /* @__PURE__ */ React.createElement("p", { className: "soft sm" }, "Changes which books get suggested. It never changes the scores you gave."), /* @__PURE__ */ React.createElement("div", null, RUBRIC.map((c) => /* @__PURE__ */ React.createElement("div", { className: "gen", style: { gridTemplateColumns: "minmax(0,1fr) 150px" }, key: c.id }, /* @__PURE__ */ React.createElement("span", null, c.name), /* @__PURE__ */ React.createElement("select", { "aria-label": c.name + " importance", value: prefs.weights[c.id] ?? 1, onChange: (e) => setWeight(c.id, +e.target.value) }, /* @__PURE__ */ React.createElement("option", { value: "2.5" }, "Matters a lot"), /* @__PURE__ */ React.createElement("option", { value: "1" }, "Normal"), /* @__PURE__ */ React.createElement("option", { value: "0.3" }, "Less")))))), /* @__PURE__ */ React.createElement("section", { className: "col" }, /* @__PURE__ */ React.createElement("h2", null, "Genres it thinks you like"), /* @__PURE__ */ React.createElement("p", { className: "soft sm" }, "Right of the line is a lean toward, left is a lean away. Overrule any of them."), /* @__PURE__ */ React.createElement("div", null, shown.map((g) => {
      const v = Math.max(-1, Math.min(1, a[g] || 0));
      return /* @__PURE__ */ React.createElement("div", { className: "gen", key: g }, /* @__PURE__ */ React.createElement("span", null, g), /* @__PURE__ */ React.createElement("div", { className: "div", role: "img", "aria-label": v > 0.05 ? "likes" : v < -0.05 ? "dislikes" : "neutral" }, /* @__PURE__ */ React.createElement("i", { className: v < 0 ? "neg" : "", style: v < 0 ? { right: "50%", width: -v * 50 + "%" } : { left: "50%", width: v * 50 + "%" } })), /* @__PURE__ */ React.createElement("select", { "aria-label": g + " rule", value: prefs.genres[g] || "", onChange: (e) => setGenre(g, e.target.value) }, /* @__PURE__ */ React.createElement("option", { value: "" }, "Learn"), /* @__PURE__ */ React.createElement("option", { value: "more" }, "More"), /* @__PURE__ */ React.createElement("option", { value: "less" }, "Less"), /* @__PURE__ */ React.createElement("option", { value: "never" }, "Never")));
    })), /* @__PURE__ */ React.createElement("button", { className: "btn", onClick: () => setAll(!all) }, all ? "Show fewer" : "Show every genre")), shift.length > 0 && /* @__PURE__ */ React.createElement("section", { className: "col" }, /* @__PURE__ */ React.createElement("h2", null, "What changed lately"), shift.map(([g, d]) => /* @__PURE__ */ React.createElement("p", { key: g }, d > 0 ? "Warming to " : "Cooling on ", /* @__PURE__ */ React.createElement("b", { className: d > 0 ? "gold" : "", style: d > 0 ? null : { color: "var(--bad)" } }, g.toLowerCase())))), passes.length > 0 && /* @__PURE__ */ React.createElement("section", { className: "col" }, /* @__PURE__ */ React.createElement("h2", null, "Your feedback on suggestions"), /* @__PURE__ */ React.createElement("div", { className: "list" }, passes.slice(0, 40).map((f2) => /* @__PURE__ */ React.createElement("div", { className: "item", style: { gridTemplateColumns: "minmax(0,1fr) auto" }, key: f2.b.id }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h3", null, f2.b.t), /* @__PURE__ */ React.createElement("p", { className: "sm soft" }, f2.v === 1 ? "More like this" : (f2.why || []).length ? "Less of: " + f2.why.map((w) => w === "a" ? f2.b.a.split(",")[0] : w.slice(2)).join(", ") : "Just this book")), /* @__PURE__ */ React.createElement("button", { className: "btn", onClick: () => undoSignal(f2.b.id) }, "Undo"))))));
  }
  const SUBS = [["me", "Profile"], ["tune", "Tuning"], ["guide", "Guide"], ["data", "Backup"]];
  function You() {
    const { sub, setSub } = use();
    return /* @__PURE__ */ React.createElement("div", { className: "wrap" }, /* @__PURE__ */ React.createElement(Top, { title: "You" }), /* @__PURE__ */ React.createElement(Seg, { label: "Section", opts: SUBS, value: sub, onPick: setSub }), sub === "tune" ? /* @__PURE__ */ React.createElement(Tune, null) : sub === "guide" ? /* @__PURE__ */ React.createElement(Guide, null) : sub === "data" ? /* @__PURE__ */ React.createElement(Data, null) : /* @__PURE__ */ React.createElement(Me, null));
  }
  const okMix = (m) => m && typeof m.id === "string" && typeof m.name === "string" && typeof m.sub === "string" && Fun.ART[m.motif] && Array.isArray(m.ink) && m.ink.length === 5 && m.ink.every((c) => /^#[0-9a-f]{6}$/i.test(c)) && Array.isArray(m.ids) && m.ids.every((i) => typeof i === "string");
  function csv(t) {
    const o = [];
    let r = [], c = "", q = false;
    for (let i = 0; i < t.length; i++) {
      const x = t[i];
      if (q) {
        if (x === '"') {
          if (t[i + 1] === '"') {
            c += '"';
            i++;
          } else q = false;
        } else c += x;
      } else if (x === '"') q = true;
      else if (x === ",") {
        r.push(c);
        c = "";
      } else if (x === "\n") {
        r.push(c.replace(/\r$/, ""));
        o.push(r);
        r = [];
        c = "";
      } else c += x;
    }
    if (c || r.length) {
      r.push(c);
      o.push(r);
    }
    return o;
  }
  function Data() {
    const { store, eng, say, putMany } = use();
    const [msg, setMsg] = useState(""), [txt, setTxt] = useState(""), [dl, setDl] = useState(null);
    useEffect(() => {
      window.claude && window.claude.use && window.claude.use("downloads").then(setDl, () => {
      });
    }, []);
    const dump = () => JSON.stringify({ app: "norma-narrandi", v: 1, at: today(), books: store.books, signals: store.signals, meta: { prefs: store.meta.prefs || DEFAULT_PREFS, ...store.meta.mixes ? { mixes: store.meta.mixes } : {}, ...store.meta.goal ? { goal: store.meta.goal } : {}, ...store.meta.log ? { log: store.meta.log } : {} } });
    const copy = async () => {
      const d = dump();
      if (window.ReactNativeWebView) {
        window.ReactNativeWebView.postMessage(JSON.stringify({ type: "share", data: d }));
        return;
      }
      try {
        await navigator.clipboard.writeText(d);
        setMsg("Copied. Paste it into Notes or into the iPhone app.");
      } catch (e) {
        setTxt(d);
        setMsg("Copying was blocked. Select the text below and copy it.");
      }
    };
    const load = (t) => {
      t = t.trim();
      if (!t) return;
      try {
        if (t[0] === "{") {
          const d = JSON.parse(t);
          if (d.app !== "norma-narrandi") throw 0;
          const bs = Object.values(d.books || {}).filter((b) => b && typeof b.id === "string" && /^[\w.-]{1,60}$/.test(b.id) && typeof b.t === "string" && typeof b.a === "string").map((b) => ({ ...b, g: (b.g || []).filter((g) => GENRES.includes(g)) }));
          putMany("books", bs.map((b) => [b.id, b]));
          putMany("signals", Object.entries(d.signals || {}).filter(([k, f2]) => /^[\w.-]{1,60}$/.test(k) && f2 && f2.b && f2.b.t && f2.b.a && Array.isArray(f2.b.g)));
          if (d.meta && d.meta.prefs) putMany("meta", [["prefs", d.meta.prefs]]);
          if (d.meta && d.meta.mixes && Array.isArray(d.meta.mixes.list)) putMany("meta", [["mixes", { list: d.meta.mixes.list.filter(okMix) }]]);
          for (const k of ["goal", "log"]) if (d.meta && d.meta[k] && typeof d.meta[k] === "object") putMany("meta", [[k, d.meta[k]]]);
          setMsg(many(bs.length, "book") + " restored.");
          setTxt("");
          return;
        }
        const rows = csv(t.replace(/^﻿/, "")), H = rows[0].map((x) => x.trim()), c = (n) => H.indexOf(n);
        if (c("Book Id") < 0 || c("Exclusive Shelf") < 0) throw 0;
        let seen = 0;
        const out = [];
        for (const r of rows.slice(1)) {
          if (!r[c("Title")]) continue;
          const gid = +r[c("Book Id")];
          const raw = r[c("Title")], m = raw.match(/^(.*?)\s*\((.*?),?\s*#([\d.]+)\)\s*$/), title = m ? m[1] : raw, au = (r[c("Author")] || "Unknown author").replace(/\s+/g, " ");
          const b = eng.byId.get("b" + gid) || eng.match(title, au) || { id: "b" + gid, gid, t: title, s: m ? m[2] : "", k: m ? +m[3] : 0, a: au, y: +r[c("Original Publication Year")] || 0, p: +r[c("Number of Pages")] || 0, avg: +r[c("Average Rating")] || 0, cnt: 0, g: [], src: "From your Goodreads file" };
          const d = (s) => s ? s.replace(/\//g, "-") : "", sh = r[c("Exclusive Shelf")], st = sh === "read" ? "read" : sh === "currently-reading" ? "reading" : sh === "to-read" ? "want" : "dnf", my = +r[c("My Rating")] || 0, add = d(r[c("Date Added")]);
          if (store.books[b.id]) {
            seen++;
            continue;
          }
          out.push([b.id, { ...slim(b), status: st, ...my ? { quick: my } : {}, finished: st === "read" ? d(r[c("Date Read")]) : "", owned: (+r[c("Owned Copies")] || 0) > 0, added: add ? (/* @__PURE__ */ new Date(add + "T12:00")).getTime() : Date.now() }]);
        }
        putMany("books", out);
        setMsg(many(out.length, "book") + " imported" + (seen ? ", " + seen + " already here" : "") + ". Your Goodreads stars count as quick verdicts until you score a book in full.");
        setTxt("");
      } catch (e) {
        setMsg("That isn't a backup from this app or a Goodreads library export.");
      }
    };
    return /* @__PURE__ */ React.createElement("section", { className: "panel" }, /* @__PURE__ */ React.createElement("div", { className: "row sp" }, /* @__PURE__ */ React.createElement("h2", null, "Import and backup"), window.claude && /* @__PURE__ */ React.createElement("claude-share", null)), /* @__PURE__ */ React.createElement("p", { className: "soft sm" }, store.mode === "cloud" ? "Your library is saved privately to your Claude account." : store.mode === "phone" ? "Your library is saved on this phone. Keep a backup." : Cloud.me ? "Your library is synced to your Friends account. A backup now and then is still a good habit." : "Your library is saved on this device only. Keep a backup."), /* @__PURE__ */ React.createElement("div", { className: "row" }, /* @__PURE__ */ React.createElement("button", { className: "btn", onClick: copy }, window.ReactNativeWebView ? "Share backup" : "Copy backup"), dl && /* @__PURE__ */ React.createElement("button", { className: "btn", onClick: () => dl.save({ filename: "norma-narrandi-backup.json", data: dump() }).catch(() => {
    }) }, "Save backup file")), /* @__PURE__ */ React.createElement("label", { className: "f" }, "Open a backup or a Goodreads export (.csv)", /* @__PURE__ */ React.createElement("input", { type: "file", accept: ".csv,.json,text/csv,application/json,text/plain", onChange: (e) => {
      const f2 = e.target.files[0];
      if (f2) f2.text().then(load);
      e.target.value = "";
    } })), /* @__PURE__ */ React.createElement("label", { className: "f" }, "Or paste a backup here", /* @__PURE__ */ React.createElement("textarea", { value: txt, onChange: (e) => setTxt(e.target.value), spellCheck: false })), /* @__PURE__ */ React.createElement("button", { className: "btn", disabled: !txt.trim(), onClick: () => load(txt) }, "Restore from pasted text"), /* @__PURE__ */ React.createElement("p", { role: "status" }, msg), /* @__PURE__ */ React.createElement("p", { className: "sm soft" }, "Book data: goodbooks-10k by Zygmunt Zając (CC BY-SA 4.0), its extended edition, and the Best Books Ever dataset by Lorena Casanova Lozano and Sergio Costa Planells. Newer books come from ", Lookup.live ? "Open Library and Apple Books" : "the web, through Claude", "."));
  }
  function CatSheet({ id }) {
    const { rubric, setRubric, books, open, openCat } = use();
    const c = rubric.find((x) => x.id === id), o = RUBRIC.find((x) => x.id === id), D = DEEP[id], f2 = Fun.FEEL[id], ink = Fun.INKS[f2[3]], i = CATS.indexOf(id), [ed, setEd] = useState(null);
    const mine = books.filter((b) => b.r && b.r[id]), avg = mine.length ? mine.reduce((s, b) => s + b.r[id], 0) / mine.length : 0, next = CATS[(i + 1) % 10], prev = CATS[(i + 9) % 10];
    if (ed) return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("h2", null, "Your wording for ", c.name.toLowerCase()), /* @__PURE__ */ React.createElement("div", { className: "col" }, /* @__PURE__ */ React.createElement("label", { className: "f" }, "What it covers", /* @__PURE__ */ React.createElement("textarea", { value: ed.def, onChange: (e) => setEd({ ...ed, def: e.target.value }) })), ed.levels.map((l, j) => /* @__PURE__ */ React.createElement("label", { className: "f", key: j }, "What earns a ", j + 1, /* @__PURE__ */ React.createElement("textarea", { value: l, onChange: (e) => setEd({ ...ed, levels: ed.levels.map((x, k) => k === j ? e.target.value : x) }) }))), /* @__PURE__ */ React.createElement("div", { className: "row" }, /* @__PURE__ */ React.createElement("button", { className: "btn pri", onClick: () => {
      setRubric(id, { def: ed.def, levels: ed.levels });
      setEd(null);
    } }, "Save wording"), /* @__PURE__ */ React.createElement("button", { className: "btn", onClick: () => setEd(null) }, "Cancel"), /* @__PURE__ */ React.createElement("button", { className: "link", onClick: () => {
      setRubric(id, null);
      setEd(null);
    } }, "Use the original"))));
    return /* @__PURE__ */ React.createElement("div", { className: "col", style: { gap: 26, "--h": HUE[id] } }, /* @__PURE__ */ React.createElement("div", { className: "mhead", style: { background: ink[0], color: ink[4] } }, /* @__PURE__ */ React.createElement(Art, { kind: f2[2], ink }), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h2", null, c.name), /* @__PURE__ */ React.createElement("p", null, c.ask))), /* @__PURE__ */ React.createElement("p", { style: { fontSize: 18 } }, c.def), /* @__PURE__ */ React.createElement("section", { className: "col" }, /* @__PURE__ */ React.createElement("h2", null, "What counts"), /* @__PURE__ */ React.createElement("ul", { className: "ticks" }, D.counts.map((x) => /* @__PURE__ */ React.createElement("li", { key: x }, x)))), /* @__PURE__ */ React.createElement("section", { className: "col" }, /* @__PURE__ */ React.createElement("h2", null, "What doesn't"), /* @__PURE__ */ React.createElement("p", null, D.not)), /* @__PURE__ */ React.createElement("section", null, /* @__PURE__ */ React.createElement("h2", { style: { marginBottom: 14 } }, "What earns each score"), [5, 4, 3, 2, 1].map((n) => {
      const l = mine.filter((b) => b.r[id] === n).sort((x, y) => score(y) - score(x)), own = c.levels[n - 1] !== o.levels[n - 1];
      return /* @__PURE__ */ React.createElement("div", { className: "lvl", key: n, style: { "--h": LEVEL[n - 1] } }, /* @__PURE__ */ React.createElement("b", null, n), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h3", null, c.levels[n - 1]), own ? /* @__PURE__ */ React.createElement("p", { className: "sm soft" }, "This is your own wording.") : /* @__PURE__ */ React.createElement("p", null, D.lv[n - 1]), l.length > 0 && /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("p", { className: "sm soft" }, "You gave ", many(l.length, "book"), " a ", n), /* @__PURE__ */ React.createElement("div", { className: "yours" }, l.slice(0, 5).map((b) => /* @__PURE__ */ React.createElement("button", { key: b.id, "aria-label": "Open " + b.t, onClick: () => {
        openCat(null);
        open({ type: "book", b });
      } }, /* @__PURE__ */ React.createElement(Cover, { b })))))));
    })), /* @__PURE__ */ React.createElement("section", { className: "fence" }, /* @__PURE__ */ React.createElement("h2", null, "On the fence?"), [0, 2].map((k) => /* @__PURE__ */ React.createElement("div", { key: k }, /* @__PURE__ */ React.createElement("h3", { style: { color: HUE[id] } }, D.edge[k]), /* @__PURE__ */ React.createElement("p", null, D.edge[k + 1])))), avg > 0 && /* @__PURE__ */ React.createElement("p", null, "You average ", /* @__PURE__ */ React.createElement("b", { className: "gold" }, avg.toFixed(1)), " for ", c.name.toLowerCase(), " over ", many(mine.length, "book"), "."), /* @__PURE__ */ React.createElement("div", { className: "row" }, /* @__PURE__ */ React.createElement("button", { className: "btn", onClick: () => openCat(prev) }, NAME(prev)), /* @__PURE__ */ React.createElement("button", { className: "btn pri", onClick: () => openCat(next) }, "Next: ", NAME(next))), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("button", { className: "link", onClick: () => setEd({ def: c.def, levels: [...c.levels] }) }, "Change the wording")));
  }
  function Guide() {
    const { rubric, openCat } = use();
    const [by, setBy] = useState("cat"), [n, setN] = useState(5);
    return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h2", null, "How grading works"), /* @__PURE__ */ React.createElement("p", { className: "soft" }, "Ten categories, 1 to 5 points each, 50 in all. Open one to see what it means and what earns every score.")), /* @__PURE__ */ React.createElement(Seg, { label: "Guide view", opts: [["cat", "By category"], ["score", "By score"]], value: by, onPick: setBy }), by === "cat" ? /* @__PURE__ */ React.createElement("section", { className: "cats" }, rubric.map((c) => {
      const f2 = Fun.FEEL[c.id];
      return /* @__PURE__ */ React.createElement(Tile, { key: c.id, ink: Fun.INKS[f2[3]], motif: f2[2], name: c.name, sub: "", onClick: () => openCat(c.id) });
    })) : /* @__PURE__ */ React.createElement("section", { className: "col" }, /* @__PURE__ */ React.createElement("div", { className: "five", role: "group", "aria-label": "Score" }, [1, 2, 3, 4, 5].map((i) => /* @__PURE__ */ React.createElement("button", { key: i, "aria-checked": n === i, role: "radio", style: { "--h": LEVEL[i - 1] }, onClick: () => setN(i) }, i))), /* @__PURE__ */ React.createElement("h2", null, "What a ", n, " looks like"), /* @__PURE__ */ React.createElement("div", null, rubric.map((c) => /* @__PURE__ */ React.createElement("div", { className: "lvl", key: c.id, style: { gridTemplateColumns: "minmax(0,1fr)" } }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h3", null, /* @__PURE__ */ React.createElement("i", { className: "dot", style: { background: HUE[c.id] } }), c.name), /* @__PURE__ */ React.createElement("p", null, c.levels[n - 1] === RUBRIC.find((x) => x.id === c.id).levels[n - 1] ? DEEP[c.id].lv[n - 1] : c.levels[n - 1])))))), /* @__PURE__ */ React.createElement("section", { className: "col" }, /* @__PURE__ */ React.createElement("h2", null, "What the total means"), /* @__PURE__ */ React.createElement("div", null, BANDS.map(([m, n2], i) => /* @__PURE__ */ React.createElement("div", { className: "gen", style: { gridTemplateColumns: "minmax(0,1fr) auto" }, key: n2 }, /* @__PURE__ */ React.createElement("span", null, n2), /* @__PURE__ */ React.createElement("span", { className: "serif", style: { fontSize: 20 } }, i === 4 ? "10 to 19" : m + " to " + (i ? BANDS[i - 1][0] - 1 : 50)))))), /* @__PURE__ */ React.createElement("section", { className: "col" }, /* @__PURE__ */ React.createElement("h2", null, "Keeping scores honest"), /* @__PURE__ */ React.createElement("p", null, "Start every category at 3. Move up or down only if you can name the scene that earned it."), /* @__PURE__ */ React.createElement("p", null, "Judge each category alone. A book can have a 2 for plot and a 5 for prose."), /* @__PURE__ */ React.createElement("p", null, "Save 5 for books you would use as the example. If everything is a 5, sorting stops working.")));
  }
  const ICON = { library: "M4 4h4v16H4zM8 4h4v16H8zM13.2 5.2l3.8-1 4 15-3.8 1z", find: "M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM15.5 15.5L21 21", "for-you": "M12 3l2.5 6 6.5.5-5 4.2 1.600 6.300L12 16.600 6.400 20 8 13.700 3 9.500 9.500 9z", friends: "M8.500 11.500a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM2 19.500c.6-3.400 3.200-5 6.500-5s5.900 1.600 6.500 5M16 11.500a3 3 0 1 0-1.500-5.600M17.500 14.700c2.400.4 4 1.900 4.500 4.800", taste: "M12 12a4.200 4.200 0 1 0 0-8.400 4.200 4.200 0 0 0 0 8.400zM4 20.500c.8-4 4-6 8-6s7.200 2 8 6" };
  const Badge = () => {
    useCloud();
    const n = news();
    return n ? /* @__PURE__ */ React.createElement("b", { className: "badge", "aria-label": n + " new" }, n > 9 ? "9+" : n) : null;
  };
  const TABS = [["for-you", "For you", ForYou], ["find", "Find", Find], ["library", "Library", Library], ["friends", "Friends", Friends], ["taste", "You", You]];
  const hash = () => {
    const h = location.hash.slice(1);
    if (h.startsWith("join-")) {
      keepUI("invite", h.slice(5).toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8));
      return "friends";
    }
    return h === "guide" ? "taste" : TABS.some((t) => t[0] === h) ? h : "for-you";
  };
  function App({ store }) {
    const [, tick] = useState(0), [eng, setEng] = useState(null), [full, setFull] = useState(false), [tab, setTab] = useState(hash), [stack, setStack] = useState([]), [toast, setToast] = useState(null), [fail, setFail] = useState(""), [slow, setSlow] = useState(false), [story, setStory] = useState(null), [play, setPlay] = useState(null), [cat, openCat] = useState(null), [pic, setPic] = useState(null), [sub, setSub] = useState(() => location.hash === "#guide" ? "guide" : "me");
    const main = useRef();
    useEffect(() => store.subscribe(() => tick((x2) => x2 + 1)), [store]);
    const say = useCallback((m, undo, label) => setToast({ m, undo, label, k: Date.now() }), []);
    useEffect(() => {
      const f2 = () => say("A new version is ready", () => location.reload(), "Reload");
      if (window.NN_UPDATED) f2();
      addEventListener("nn-update", f2);
      return () => removeEventListener("nn-update", f2);
    }, []);
    useEffect(() => {
      store.err = (m) => say(m);
    }, [store]);
    useEffect(() => {
      if (!toast) return;
      const t = setTimeout(() => setToast(null), toast.label ? 3e4 : toast.undo ? 7e3 : 4500);
      return () => clearTimeout(t);
    }, [toast]);
    useEffect(() => {
      const t = setTimeout(() => setSlow(true), 1e4);
      return () => clearTimeout(t);
    }, []);
    useEffect(() => {
      (async () => {
        const j = async (n) => window.NN_DATA ? window.NN_DATA[n] : (await fetch(n + ".json")).json();
        if (Lookup.live) j("covers").catch(() => ({})).then(Covers.load);
        try {
          const [a, f2] = await Promise.all([j("books"), j("factors")]);
          const c = a.map((r, i) => Engine.row(r, GENRES, i));
          setEng(Engine(c, f2));
          const m = await j("more");
          setEng(Engine(c.concat(m.map((r) => Engine.row(r, GENRES, -1))), f2));
          setFull(true);
        } catch (e) {
          setFail("The book catalogue did not load. Check your connection and reopen the app.");
        }
      })();
    }, []);
    const go = (t) => {
      setTab(t);
      try {
        history.replaceState(null, "", "#" + t);
      } catch (e) {
        location.hash = t;
      }
    };
    useEffect(() => {
      const f2 = () => {
        setTab(hash());
        if (location.hash === "#guide") setSub("guide");
      };
      addEventListener("hashchange", f2);
      return () => removeEventListener("hashchange", f2);
    }, []);
    useEffect(() => {
      main.current && (main.current.scrollTop = 0);
    }, [tab, sub]);
    const lib = store.books, books = useMemo(() => Object.values(lib), [lib]), signals = useMemo(() => Object.values(store.signals), [store.signals]);
    const prefs = useMemo(() => {
      const p = store.meta.prefs || DEFAULT_PREFS;
      return { ...p, genres: p.genres || {}, weights: p.weights || {} };
    }, [store.meta.prefs]);
    const P = useMemo(() => eng && store.ready ? eng.profile(books, signals, prefs) : null, [eng, books, signals, prefs, store.ready]);
    const rubric = useMemo(() => RUBRIC.map((c) => ({ ...c, ...(prefs.rubric || {})[c.id] || {} })), [prefs]);
    if (fail) return /* @__PURE__ */ React.createElement("div", { className: "boot" }, /* @__PURE__ */ React.createElement("h1", null, "Norma Narrandi"), /* @__PURE__ */ React.createElement("p", { role: "alert" }, fail));
    if (!eng || !store.ready || !P) return /* @__PURE__ */ React.createElement("div", { className: "boot" }, /* @__PURE__ */ React.createElement("h1", null, "Norma Narrandi"), /* @__PURE__ */ React.createElement("p", { className: "soft" }, store.dead ? "Your library could not be opened. Close the app and try again." : slow && !store.ready ? "Still trying to reach your saved library. Nothing is lost." : "Opening your library"));
    const now = () => Date.now(), cur = (b) => store.books[b.id] || { ...slim(b), added: now() };
    const drop = (id) => {
      if (store.signals[id]) store.del("signals", id);
    };
    const patch = (b, x2) => {
      const was = store.books[b.id];
      store.put("books", b.id, { ...cur(b), ...x2 });
      drop(b.id);
      if (!was && x2.status === "want") say("Saved to your to-read shelf", () => store.del("books", b.id));
    };
    const saveRating = (b, c, v2) => {
      const o = cur(b), r = { ...o.r || {} };
      if (v2) r[c] = v2;
      else delete r[c];
      const n = { ...o, r };
      if (!o.status || o.status === "want") {
        n.status = "read";
        n.finished = o.finished || today();
      }
      if (rated(r) >= 3 && !o.ratedAt) {
        n.ratedAt = now();
        const p = eng.predict(P, b);
        if (p) n.predAtRating = p.total;
      }
      store.put("books", b.id, n);
      drop(b.id);
    };
    const saveMany = (b, r) => {
      const o = cur(b), n = { ...o, r };
      if (!o.status || o.status === "want") {
        n.status = "read";
        n.finished = o.finished || today();
      }
      if (rated(r) >= 3 && !o.ratedAt) {
        n.ratedAt = now();
        const p = eng.predict(P, b);
        if (p) n.predAtRating = p.total;
      }
      store.put("books", b.id, n);
      drop(b.id);
      say("Saved. " + b.t + " scores " + total(r) + " of 50");
    };
    const quickAdd = (b, v2) => {
      const o = store.books[b.id];
      if (o && o.quick === v2 && !rated(o.r)) {
        store.del("books", b.id);
        return;
      }
      store.put("books", b.id, { ...cur(b), status: "read", quick: v2 });
    };
    const remove = (b) => {
      const o = store.books[b.id];
      store.del("books", b.id);
      say("Removed " + b.t, () => store.put("books", b.id, o));
    };
    const takeOff = (l, shelf) => {
      const old = l.map((b) => store.books[b.id]).filter(Boolean);
      if (!old.length) return;
      for (const b of old) {
        if (shelf[1] === ":") store.put("books", b.id, { ...b, tags: (b.tags || []).filter((x2) => x2 !== shelf.slice(2)) });
        else if (shelf === "owned" && b.status) {
          const n = { ...b };
          delete n.owned;
          store.put("books", b.id, n);
        } else if (shelf !== "owned" && b.owned) {
          const n = { ...b };
          for (const k of ["status", "r", "quick", "finished", "started", "page", "ratedAt", "predAtRating", "fav", "past"]) delete n[k];
          store.put("books", b.id, n);
        } else store.del("books", b.id);
      }
      const was = shelf !== "owned" && shelf[1] !== ":" && old.length === 1 && score(old[0]) ? " and its score" : "";
      say("Removed " + (old.length === 1 ? old[0].t + was : many(old.length, "book")) + (shelf[1] === ":" ? " from " + shelf.slice(2) : SNAME[shelf] || shelf === "owned" ? " from " + (SNAME[shelf] || "Owned") : ""), () => old.forEach((b) => store.put("books", b.id, b)));
    };
    const moveTo = (l, st) => {
      const old = l.map((b) => store.books[b.id]).filter(Boolean);
      old.forEach((b) => store.put("books", b.id, { ...b, status: st, ...st === "read" && !b.finished ? { finished: today() } : {}, ...st === "reading" && !b.started ? { started: today() } : {} }));
      say(many(old.length, "book") + " moved to " + SNAME[st], () => old.forEach((b) => store.put("books", b.id, b)));
    };
    const setPrefs = (p) => store.put("meta", "prefs", p);
    const setGenre = (g, m) => {
      const gs = { ...prefs.genres };
      if (m) gs[g] = m;
      else delete gs[g];
      setPrefs({ ...prefs, genres: gs });
      if (m === "never") say(g + " is off your suggestions", () => setGenre(g, prefs.genres[g]));
    };
    const feedback = (b, v2, why = []) => {
      store.put("signals", b.id, { b: slim(b), v: v2, why, at: now() });
      if (v2 === -1) {
        const all = [...signals.filter((f2) => f2.b.id !== b.id), { v: v2, why }];
        const g = why.filter((w) => w.startsWith("g:")).map((w) => w.slice(2)).find((g2) => !prefs.genres[g2] && all.filter((f2) => f2.v === -1 && (f2.why || []).includes("g:" + g2)).length >= 3);
        if (g) {
          setPrefs({ ...prefs, genres: { ...prefs.genres, [g]: "less" } });
          say("That's three passes on " + g + ", so it is turned down from now on", () => {
            store.del("signals", b.id);
            setPrefs(prefs);
          });
          return;
        }
      }
      say(v2 === 1 ? "You will see more like it" : why.length ? "Noted. Your suggestions have been picked again" : "Gone from your suggestions", () => store.del("signals", b.id));
    };
    const tasteFor = () => {
      const s = books.filter(score).sort((x2, y) => score(y) - score(x2)), f2 = (b) => ({ title: b.t, author: b.a.split(",")[0], score: score(b) + "/50", ...rated(b.r) >= 3 ? { categories: b.r } : {} }), a = P.G.a, G = Object.keys(a).sort((x2, y) => a[y] - a[x2]);
      return { genres: G.filter((g) => a[g] > 0 && !["Adventure", "Contemporary"].includes(g)), taste: { highest_rated: s.slice(0, 14).map(f2), lowest_rated: s.slice(-6).filter((b) => score(b) < 30).map(f2), likes_genres: G.filter((g) => a[g] > 0.1).slice(0, 8), dislikes_genres: G.filter((g) => a[g] < -0.05), avoid: Object.keys(prefs.genres).filter((g) => prefs.genres[g] === "never"), cares_most_about: CATS.filter((c) => (prefs.weights[c] || 1) > 1), passed_on: signals.filter((f3) => f3.v === -1).slice(-20).map((f3) => f3.b.t + (f3.why && f3.why.length ? " (" + f3.why.map((w) => w === "a" ? "author" : w.slice(2)).join(", ") + ")" : "")), have: books.map((b) => b.t).concat((store.meta.fresh && store.meta.fresh.books || []).map((b) => b.t)).slice(0, 250) } };
    };
    const open = (x2, push) => setStack((s) => x2.type === "no" ? [...s.filter((y) => y.type === "mix" || y.type === "face" || y.type === "series" || y.type === "author" || y.type === "friend"), x2] : push || s.length ? [...s, x2] : [x2]), close = () => setStack((s) => s.slice(0, -1));
    if (Cloud.can) Cloud.card = () => {
      const mo = today().slice(0, 7), y = mo.slice(0, 4);
      return { mo, pages: monthPages(store, books.filter((b) => !b.priv), mo), n: doneIn(books, y), type: books.length > 2 ? Fun.type(books.filter((b) => !b.priv)).name : "", now: books.filter((b) => b.status === "reading" && !b.priv).slice(0, 2).map((b) => ({ id: b.id, t: b.t, a: b.a })) };
    };
    const v = { setPlay, openCat, saveMany, setStory, setPic, sub, setSub, store, lib, books, signals, prefs, eng, full, P, rubric, open, close, go, say, patch, put: store.put, saveRating, quickAdd, remove, takeOff, moveTo, setGenre, feedback, undoSignal: (id) => store.del("signals", id), tasteFor, fresh: store.meta.fresh || {}, setFresh: (f2) => store.put("meta", "fresh", f2), setWeight: (c, w) => {
      const ws = { ...prefs.weights };
      if (w === 1) delete ws[c];
      else ws[c] = w;
      setPrefs({ ...prefs, weights: ws });
    }, setRubric: (c, x2) => {
      const r = { ...prefs.rubric || {} };
      if (x2) r[c] = x2;
      else delete r[c];
      setPrefs({ ...prefs, rubric: r });
    }, putMany: (k, l) => l.forEach(([id, d]) => store.put(k, id, d)) };
    const S = TABS.find((t) => t[0] === tab)[2], x = stack[stack.length - 1];
    return /* @__PURE__ */ React.createElement(Ctx.Provider, { value: v }, /* @__PURE__ */ React.createElement("div", { className: "app" }, /* @__PURE__ */ React.createElement("main", { ref: main, className: x || cat || play || story || pic !== null ? "held" : void 0 }, /* @__PURE__ */ React.createElement(S, { key: tab })), /* @__PURE__ */ React.createElement("nav", { "aria-label": "Main" }, TABS.map(([k, n]) => /* @__PURE__ */ React.createElement("button", { key: k, "aria-current": tab === k ? "page" : void 0, onClick: () => {
      setStack([]);
      tab === k ? main.current.scrollTo({ top: 0 }) : go(k);
    } }, /* @__PURE__ */ React.createElement("svg", { viewBox: "0 0 24 24", "aria-hidden": "true" }, /* @__PURE__ */ React.createElement("path", { d: ICON[k] })), n, k === "friends" && /* @__PURE__ */ React.createElement(Badge, null))))), x && /* @__PURE__ */ React.createElement(Sheet, { key: stack.length + (x.b ? x.b.id : x.m ? x.m.id : x.type) + x.type, title: x.w ? "Reading order" : x.type === "book" ? lib[x.b.id] ? SNAME[lib[x.b.id].status] || "Owned" : "Not on your shelves" : x.type === "no" ? "Not for me" : x.type === "mix" ? "Mix" : x.type === "make" ? "Make a mix" : x.type === "face" ? "Face-off" : x.type === "series" ? "Series" : x.type === "author" ? "Author" : { friend: "Friend", rec: "Recommend", duo2: "Side by side", buddy: "Reading together", buddynew: "Read together", know: "How well do you know them?", invite: "Invite", account: "Account", scan: "Scan a book" }[x.type] || "Add a book", bare: x.type === "mix" || x.type === "book" || x.type === "series" || x.type === "author", onClose: close, onAll: () => setStack([]) }, x.type === "book" ? /* @__PURE__ */ React.createElement(BookSheet, { b0: x.b }) : x.type === "no" ? /* @__PURE__ */ React.createElement(NoSheet, { b: x.b }) : x.type === "mix" ? /* @__PURE__ */ React.createElement(MixSheet, { m: x.m }) : x.type === "make" ? /* @__PURE__ */ React.createElement(MakeSheet, null) : x.type === "face" ? /* @__PURE__ */ React.createElement(FaceSheet, null) : x.type === "series" ? /* @__PURE__ */ React.createElement(SeriesSheet, { b: x.b, s: x.s, w: x.w }) : x.type === "author" ? /* @__PURE__ */ React.createElement(AuthorSheet, { a: x.a }) : x.type === "friend" ? /* @__PURE__ */ React.createElement(FriendSheet, { uid: x.uid }) : x.type === "rec" ? /* @__PURE__ */ React.createElement(RecSheet, { b: x.b }) : x.type === "duo2" ? /* @__PURE__ */ React.createElement(Duo2, { b: x.b, uid: x.uid }) : x.type === "buddy" ? /* @__PURE__ */ React.createElement(BuddySheet, { id: x.id }) : x.type === "buddynew" ? /* @__PURE__ */ React.createElement(BuddyNew, { b: x.b }) : x.type === "know" ? /* @__PURE__ */ React.createElement(Know, { uid: x.uid }) : x.type === "invite" ? /* @__PURE__ */ React.createElement(InviteSheet, null) : x.type === "account" ? /* @__PURE__ */ React.createElement(Account, null) : x.type === "scan" ? /* @__PURE__ */ React.createElement(ScanSheet, null) : /* @__PURE__ */ React.createElement(AddSheet, { t: x.t })), play && /* @__PURE__ */ React.createElement(Play, { p: play, onClose: () => setPlay(null) }), cat && /* @__PURE__ */ React.createElement(Sheet, { key: cat, title: "Grading guide", bare: true, onClose: () => openCat(null), onAll: () => {
      openCat(null);
      setStack([]);
    } }, /* @__PURE__ */ React.createElement(CatSheet, { id: cat })), story && /* @__PURE__ */ React.createElement(Story, { p: story, onClose: () => setStory(null) }), pic !== null && /* @__PURE__ */ React.createElement(Pic, { src: pic, onClose: () => setPic(null) }), toast && /* @__PURE__ */ React.createElement(Toast, { key: toast.k, t: toast, done: () => setToast(null) }));
  }
  openStore().then((s) => {
    Cloud.attach(s);
    return s;
  }).then((s) => ReactDOM.createRoot(document.getElementById("root")).render(/* @__PURE__ */ React.createElement(App, { store: s })));
})();

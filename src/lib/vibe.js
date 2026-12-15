// 이 발표의 공용 부품
//  · V.bg      배경(짙은 남색 + 보라/민트 빛 + 클린룸 바닥 격자)
//  · V.term    Claude Code 터미널 패널: 실제 세션 기록(Deck.session)을 시간에 맞춰 다시 보여 준다
//  · V.card    브라우저 창 카드: 데모에서 찍은 실제 화면
//  · V.bubble  말풍선(보라 = 나, 민트 = AI)
//  · V.wafers  3D 웨이퍼: 실제 CSV(Deck.lot)의 다이를 빈 색으로 칠한다
//  · V.habits  화면 아래 습관 9칸
(() => {
  const T = window.THREE;
  const { clamp, lerp, ease, prog } = Deck.util;
  const kit = Deck.kit;
  const { SANS, MONO } = kit;
  const V = {};

  V.C = { me: "#b69cff", ai: "#5fe3c0", amber: "#ffb35c", ink: "#eef1ff", dim: "#9aa0c4", red: "#ff5d6c", bg: "#05060d" };
  // 데모 뷰어의 빈 색(BIN_INFO 그대로)
  V.BIN = { 1: "#7fd08a", 2: "#0f4a96", 3: "#ec4647", 4: "#f2a600", 5: "#1fb5d6", 6: "#6a4ce2", 7: "#883300", 8: "#191919" };
  V.BIN_NAME = { 1: "PASS", 2: "Open", 3: "Short", 4: "Leakage", 5: "IDDQ", 6: "Function", 7: "Speed", 8: "Contact" };

  // ── 글자 줄바꿈 (한글은 글자 단위, 영문은 단어 단위 우선) ──────────────────
  V.wrap = (c, text, maxW) => {
    const out = [];
    for (const para of String(text).split("\n")) {
      if (!para) { out.push(""); continue; }
      let line = "";
      const tokens = para.match(/[A-Za-z0-9_./:@#%()+\-=<>'"`$~|\[\]{}*!?,;]+|\s+|./gu) || [];
      for (const tk of tokens) {
        const test = line + tk;
        if (c.measureText(test).width <= maxW || !line) { line = test; continue; }
        if (c.measureText(tk).width > maxW) { // 긴 토큰은 글자 단위로
          for (const ch of tk) { if (c.measureText(line + ch).width > maxW) { out.push(line); line = ch; } else line += ch; }
          continue;
        }
        out.push(line.replace(/\s+$/, "")); line = tk.replace(/^\s+/, "");
      }
      out.push(line);
    }
    return out;
  };
  // 글자 색 바꾸기(바뀔 때만 다시 그린다. Text.style은 매번 다시 래스터한다)
  V.recolor = (t, color) => { if (t._col !== color) { t._col = color; t.style({ color }); } return t; };
  // 마크다운 기호를 걷어 낸다(**굵게**, `코드`, 표 구분선)
  V.plain = (s) => String(s).replace(/\*\*(.+?)\*\*/g, "$1").replace(/`([^`]+)`/g, "$1").replace(/^\|?[-| :]+\|?$/gm, "").replace(/\n{3,}/g, "\n\n");

  // ── 배경 ───────────────────────────────────────────────────────────────
  // o: { k 밝기, grid 바닥 격자, warm 호박색, hue 0..1 (보라↔민트 비중), cx/cy 빛 중심 }
  V.bg = (ctx) => {
    const { T: T3, g } = ctx;
    const pass = ctx.pass(`${Deck.glsl.noise}
uniform vec4 uView; uniform float uK, uGrid, uWarm, uHue, uFloor; uniform vec2 uC;
void main(){
  vec2 p=vec2(uView.x+vUv.x*uView.z, uView.y+(1.-vUv.y)*uView.w);
  vec3 c=vec3(.004,.005,.012);
  vec2 q=(p-uC)/1080.;
  float t=uTime*.05;
  vec2 a=vec2(-.55+.08*sin(t*1.3), -.25+.06*cos(t)), b=vec2(.6+.07*cos(t*1.1), .3+.05*sin(t*1.7));
  vec3 vio=vec3(.10,.05,.25), min=vec3(.015,.16,.13), amb=vec3(.45,.21,.05);
  c+=vio*exp(-length((q-a)*vec2(1.,1.4))*2.2)*(.55+.45*(1.-uHue));
  c+=min*exp(-length((q-b)*vec2(1.,1.4))*2.4)*(.45+.55*uHue);
  c+=amb*exp(-length(q-vec2(0.,.55))*2.)*uWarm*.6;
  c*=.85+.3*fbm(q*2.2+t);
  // 클린룸 바닥 격자 (원근)
  if(uGrid>0.){
    float hy=uFloor;
    if(p.y>hy){
      float z=240./max(1.,p.y-hy+8.);
      vec2 w=vec2((p.x-960.)*z*.012, z*1.4-uTime*.12);
      vec2 f=abs(fract(w)-.5);
      float ln=max(1.-smoothstep(0.,.03*z+.012,f.x),1.-smoothstep(0.,.03*z+.012,f.y));
      float fade=exp(-z*.55)*smoothstep(hy,hy+60.,p.y);
      c+=mix(vec3(.25,.2,.6),vec3(.1,.55,.45),uHue)*ln*fade*uGrid*.5;
    }
  }
  c*=uK;
  o=vec4(c,1.);
}`, { uView: new T3.Vector4(), uK: 1, uGrid: 0, uWarm: 0, uHue: 0.5, uFloor: 760, uC: new T3.Vector2(960, 540) });
    return {
      pass,
      draw(hdr, s, o = {}) {
        const vw = g.view, u = pass.u;
        u.uView.value.set(vw.x0, vw.y0, vw.w, vw.h); u.uTime.value = s.time;
        u.uK.value = o.k ?? 1; u.uGrid.value = o.grid ?? 0; u.uWarm.value = o.warm ?? 0; u.uHue.value = o.hue ?? 0.5; u.uFloor.value = o.floor ?? 760;
        u.uC.value.set(o.cx ?? 960, o.cy ?? 540);
        pass.render(hdr);
      },
    };
  };

  // ── Claude Code 터미널 ────────────────────────────────────────────────
  // rows: [{ k: 'me'|'tool'|'res'|'ai'|'sys'|'img'|'gap'|'think', t }]
  // 시간 t(초)에 맞춰 사람 입력은 한 글자씩, 나머지는 한 줄씩 나타난다. 넘치면 아래로 따라 내려간다.
  V.term = (ctx, { w = 1120, h = 760, title = "~/wafer-viewer — claude", ppu = 1.5, size = 21, speed = 1 } = {}) => {
    const LH = Math.round(size * 1.55), PADX = 30, TOP = 58, BOT = 22;
    const meas = document.createElement("canvas").getContext("2d");
    let layout = [], total = 0;
    const font = (k) => (k === "me" ? `500 ${size}px ${MONO}` : k === "tool" ? `600 ${size}px ${MONO}` : k === "ai" ? `400 ${size}px ${MONO}` : `400 ${size - 1}px ${MONO}`);
    const set = (rows) => {
      layout = []; let t = 0.25;
      for (const r of rows) {
        if (r.k === "gap") { layout.push({ k: "gap", h: LH * 0.45, t0: t, t1: t }); continue; }
        if (r.k === "think") { const d = r.d ?? 1.2; layout.push({ k: "think", t: r.t || "생각하는 중…", h: LH, t0: t, t1: t + d, think: d }); t += d; continue; }
        meas.font = font(r.k === "sh" ? "me" : r.k);
        const ind = r.k === "res" ? 74 : r.k === "me" || r.k === "sh" ? 46 : r.k === "pre" ? 74 : 40;
        let text = r.t;
        if (r.k === "tool") text = r.t;
        const lines = (r.k === "pre" ? String(text).split("\n") : V.wrap(meas, text, w - PADX * 2 - ind - 14)).slice(0, r.max ?? (r.k === "res" ? 2 : 999));
        lines.forEach((ln, i) => {
          const typed = r.k === "me" || r.k === "sh";
          const d = typed ? Math.max(0.05, ln.length * 0.028 / speed) : (r.k === "ai" ? 0.045 : 0.11) / speed;
          layout.push({ k: r.k, t: ln, first: i === 0, last: i === lines.length - 1, ind, h: LH, t0: t, t1: t + d, typed, img: r.img, col: r.col });
          t += d;
        });
        t += r.k === "me" ? 0.35 : r.k === "tool" ? 0.05 : 0.02;
        if (r.pause) t += r.pause;
      }
      total = t;
    };
    const draw = (c, W, H, st) => {
      // 창
      c.save(); c.shadowColor = "rgba(0,0,0,.55)"; c.shadowBlur = 40; c.shadowOffsetY = 14;
      kit.rr(c, 8, 8, W - 16, H - 16, 16); c.fillStyle = "#0c0e17"; c.fill(); c.restore();
      c.save(); kit.rr(c, 8, 8, W - 16, H - 16, 16); c.clip();
      c.fillStyle = "#141725"; c.fillRect(8, 8, W - 16, 40);
      ["#ff5f57", "#febc2e", "#28c840"].forEach((col, i) => { c.fillStyle = col; c.beginPath(); c.arc(32 + i * 20, 28, 6, 0, 7); c.fill(); });
      c.fillStyle = "#8f95b8"; c.font = `500 16px ${MONO}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(title, W / 2, 29);
      // 내용
      const vis = layout.filter((r) => st.t >= r.t0);
      let ch = vis.reduce((a, r) => a + r.h, 0);
      const view = H - TOP - BOT;
      let y = TOP + 6 - Math.max(0, ch - view);
      c.textAlign = "left"; c.textBaseline = "alphabetic";
      let caret = null;
      for (const r of vis) {
        const yb = y + r.h * 0.72;
        if (y + r.h < TOP - 4) { y += r.h; continue; }
        if (r.k === "me") {
          c.fillStyle = "rgba(182,156,255,.10)"; c.fillRect(PADX - 6, y - 2, W - PADX * 2 + 12, r.h + 2);
          c.fillStyle = V.C.me; c.fillRect(PADX - 6, y - 2, 3, r.h + 2);
          if (r.first) { c.font = `700 ${size}px ${MONO}`; c.fillStyle = V.C.me; c.fillText(">", PADX + 8, yb); }
          const n = r.typed ? Math.floor(clamp((st.t - r.t0) / (r.t1 - r.t0)) * r.t.length) : r.t.length;
          c.font = font("me"); c.fillStyle = "#f1edff"; const s = r.t.slice(0, n); c.fillText(s, PADX + r.ind, yb);
          if (st.t < r.t1 + 0.4 && st.t >= r.t0) caret = [PADX + r.ind + c.measureText(s).width + 2, y + 4];
        } else if (r.k === "sh") {
          if (r.first) { c.font = `700 ${size}px ${MONO}`; c.fillStyle = "#7d84a8"; c.fillText("$", PADX + 8, yb); }
          const n = Math.floor(clamp((st.t - r.t0) / (r.t1 - r.t0)) * r.t.length);
          c.font = font("me"); c.fillStyle = "#ffffff"; const s = r.t.slice(0, n); c.fillText(s, PADX + r.ind, yb);
          if (st.t < r.t1 + 0.4 && st.t >= r.t0) caret = [PADX + r.ind + c.measureText(s).width + 2, y + 4];
        } else if (r.k === "pre") {
          c.font = `500 ${size - 2}px ${MONO}`; c.fillStyle = r.col || "#9fe8d2"; c.fillText(r.t, PADX + r.ind, yb);
        } else if (r.k === "tool") {
          if (r.first) { c.fillStyle = r.col || V.C.ai; c.beginPath(); c.arc(PADX + 12, yb - size * 0.32, 6, 0, 7); c.fill(); }
          const m = r.t.match(/^([A-Za-z]+)(\(.*)$/);
          if (m && r.first) { c.font = font("tool"); c.fillStyle = "#ffffff"; c.fillText(m[1], PADX + r.ind, yb); const x2 = PADX + r.ind + c.measureText(m[1]).width; c.font = font("res"); c.fillStyle = "#a7adcf"; c.fillText(m[2], x2, yb); }
          else { c.font = font("res"); c.fillStyle = "#a7adcf"; c.fillText(r.t, PADX + r.ind, yb); }
        } else if (r.k === "res") {
          c.font = font("res"); c.fillStyle = r.col || "#7d84a8";
          if (r.first) c.fillText("⎿", PADX + 44, yb);
          c.fillText(r.t, PADX + r.ind, yb);
        } else if (r.k === "ai") {
          if (r.first) { c.fillStyle = "#e9ebf7"; c.beginPath(); c.arc(PADX + 12, yb - size * 0.32, 5, 0, 7); c.fill(); }
          c.font = font("ai"); c.fillStyle = r.col || "#e3e6f5"; c.fillText(r.t, PADX + r.ind, yb);
        } else if (r.k === "sys") {
          c.font = font("sys"); c.fillStyle = r.col || "#6f76a0"; c.fillText(r.t, PADX + 4, yb);
        } else if (r.k === "img") {
          c.font = `600 ${size - 2}px ${MONO}`; const tw = c.measureText(r.t).width + 28;
          c.fillStyle = "rgba(182,156,255,.22)"; kit.rr(c, PADX + 40, y + 3, tw, r.h - 6, 7); c.fill();
          c.fillStyle = "#e7dcff"; c.fillText(r.t, PADX + 54, yb);
        } else if (r.k === "think") {
          const sp = "✻✳✶✢·"[Math.floor(st.t * 6) % 5];
          const on = st.t < r.t1;
          c.font = font("sys"); c.fillStyle = on ? V.C.amber : "#6f76a0";
          c.fillText(on ? `${sp} ${r.t}` : `✻ ${r.t.replace(/…$/, "")} 끝`, PADX + 4, yb);
        }
        y += r.h;
      }
      if (caret && Math.floor(st.t * 2.2) % 2 === 0) { c.fillStyle = "#f1edff"; c.fillRect(caret[0], caret[1], size * 0.55, LH - 8); }
      // 아래 입력줄
      c.fillStyle = "#0c0e17"; c.fillRect(8, H - BOT - 6, W - 16, BOT + 6);
      c.restore();
      c.strokeStyle = "rgba(150,160,220,.22)"; c.lineWidth = 1.5; kit.rr(c, 8.75, 8.75, W - 17.5, H - 17.5, 16); c.stroke();
    };
    const p = ctx.panel(w, h, { ppu, draw });
    let lastKey = "";
    return {
      p, set, get total() { return total; },
      // t초 시점의 모습으로 다시 그린다(바뀐 게 있을 때만)
      at(t) {
        let key = "";
        for (const r of layout) { if (t < r.t0) break; key += r.typed ? Math.floor(clamp((t - r.t0) / (r.t1 - r.t0)) * r.t.length) + "," : r.think ? (t < r.t1 ? Math.floor(t * 6) % 5 : "e") : "."; }
        key += Math.floor(t * 2.2) % 2;
        if (key !== lastKey) { lastKey = key; p.redraw(key, { t }); }
        return p;
      },
    };
  };

  // 세션 한 턴을 터미널 행으로: 프롬프트(타이핑) → 도구 호출 몇 개 → 답의 앞부분
  // o: { tools: 보여 줄 도구 수, reply: 답 줄 수, prompt: 프롬프트 대신 쓸 글, result: 도구 결과 보이기 }
  V.turn = (id) => Deck.session.turns.find((t) => t.id.startsWith(id));
  V.rows = (id, o = {}) => {
    const t = V.turn(id); if (!t) return [{ k: "sys", t: "(기록 없음 " + id + ")" }];
    const rows = [];
    if (t.image && o.image !== false) rows.push({ k: "img", t: "[이미지 #1] " + t.image });
    if (o.prompt !== false) rows.push({ k: "me", t: o.promptText || t.prompt, pause: 0.2 });
    if (o.think) rows.push({ k: "think", t: o.think, d: o.thinkD ?? 1.1 });
    const tools = o.toolPick ? o.toolPick.map((i) => t.tools[i]).filter(Boolean) : t.tools.slice(0, o.tools ?? 4);
    for (const tl of tools) {
      rows.push({ k: "tool", t: `${tl.n}(${tl.a})` });
      if (o.result !== false && tl.r) rows.push({ k: "res", t: tl.r, max: o.resMax ?? 1, col: tl.denied ? "#ff8f8f" : undefined });
    }
    if (o.more !== false && t.tools.length > tools.length) rows.push({ k: "sys", t: `   … 도구 ${t.tools.length - tools.length}번 더` });
    const rep = V.plain(o.replyText || t.reply).split("\n").filter((l) => l.trim() && !/^\|/.test(l));
    if (o.reply !== 0) rows.push({ k: "gap" }, { k: "ai", t: rep.slice(0, o.reply ?? 3).join("\n") });
    if (o.stats !== false) rows.push({ k: "gap" }, { k: "sys", t: `✻ ${t.sec}초 · 도구 ${t.tools.length}번 · $${t.cost.toFixed(2)}` });
    return rows;
  };

  // ── 브라우저 카드 (실제 화면) ───────────────────────────────────────────
  V.card = (ctx, id, { w = 1200, host = "wafer_viewer.html", ppu = 1.25, glow = null } = {}) => {
    const BAR = 40, AR = id.startsWith("avg") ? 10 / 16 : 9 / 16;
    const h = BAR + Math.round(w * AR);
    const p = ctx.panel(w + 40, h + 40, { ppu, draw: (c, W, H, im) => {
      c.save(); c.shadowColor = glow || "rgba(0,0,0,.6)"; c.shadowBlur = 30; c.shadowOffsetY = glow ? 0 : 10;
      kit.rr(c, 20, 20, w, h, 12); c.fillStyle = "#1b1e28"; c.fill(); c.restore();
      c.save(); kit.rr(c, 20, 20, w, h, 12); c.clip();
      c.fillStyle = "#232735"; c.fillRect(20, 20, w, BAR);
      ["#ff5f57", "#febc2e", "#28c840"].forEach((col, i) => { c.fillStyle = col; c.beginPath(); c.arc(42 + i * 19, 20 + BAR / 2, 5.5, 0, 7); c.fill(); });
      c.fillStyle = "#151823"; kit.rr(c, 20 + 110, 28, w - 220, BAR - 16, 8); c.fill();
      c.fillStyle = "#a1a8c6"; c.font = `500 15px ${MONO}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(host, 20 + w / 2, 20 + BAR / 2 + 1);
      if (im) c.drawImage(im, 20, 20 + BAR, w, h - BAR); else { c.fillStyle = "#333"; c.fillRect(20, 20 + BAR, w, h - BAR); }
      c.restore();
      c.strokeStyle = "rgba(255,255,255,.18)"; c.lineWidth = 1.5; kit.rr(c, 20.75, 20.75, w - 1.5, h - 1.5, 12); c.stroke();
    } });
    p.ready = kit.image(id).then((im) => p.redraw(id, im));
    p.cw = w; p.ch = h; p.bar = BAR;
    // 화면 안 좌표(원본 1920×1080 기준) → 카드 중심 cx,cy·배율 sc일 때의 논리 좌표
    p.map = (cx, cy, sc, ix, iy, iw = 1920, ih = 1080) => [cx + (-(w / 2) + (ix / iw) * w) * sc, cy + (-(h / 2) + BAR + (iy / ih) * (h - BAR)) * sc];
    return p;
  };

  // ── 문서 패널 (NOTES.md · CLAUDE.md · SKILL.md) ─────────────────────────
  // 마크다운 몇 가지만 흉내 낸다: # 제목, ## 소제목, - 목록, 1. 번호, ``` 코드, | 표(흐리게). **굵게**·`코드`는 글자만 남긴다.
  // p.show(n): 앞의 n줄까지 보인다(바뀔 때만 다시 그림). p.rows: 전체 줄 수
  V.doc = (ctx, text, { w = 820, h = 760, title = "NOTES.md", size = 20, ppu = 1.5, accent = V.C.ai, hi = null } = {}) => {
    const meas = document.createElement("canvas").getContext("2d");
    const PADX = 36, TOP = 72;
    const rows = [];
    let code = false;
    for (const raw of String(text).split("\n")) {
      if (/^```/.test(raw)) { code = !code; continue; }
      let L = { k: "p", t: raw, ind: 0, sz: size, wt: 400, fam: SANS, col: "#dfe3f5" };
      if (code) Object.assign(L, { k: "code", fam: MONO, col: "#ffd29a", sz: size - 3 });
      else if (/^---\s*$/.test(raw)) L.k = "hr";
      else if (/^# /.test(raw)) Object.assign(L, { k: "h1", t: raw.slice(2), sz: Math.round(size * 1.3), wt: 700, col: "#ffffff" });
      else if (/^##+ /.test(raw)) Object.assign(L, { k: "h2", t: raw.replace(/^##+ /, ""), sz: Math.round(size * 1.08), wt: 700, col: accent });
      else if (/^\s*\|/.test(raw)) { if (/^\s*\|[-| :]+\|?\s*$/.test(raw)) continue; Object.assign(L, { k: "tbl", fam: MONO, sz: size - 5, col: "#9aa0c4", t: raw.replace(/\s*\|\s*/g, "  ").trim() }); }
      else if (/^\s*[-*] /.test(raw)) { const m = raw.match(/^(\s*)[-*] (.*)$/); Object.assign(L, { k: "li", t: m[2], ind: 24 + m[1].length * 11 }); }
      else if (/^\s*\d+\. /.test(raw)) { const m = raw.match(/^(\s*)(\d+)\. (.*)$/); Object.assign(L, { k: "ol", t: m[2] + ". " + m[3], ind: m[1].length * 11 }); }
      else if (!raw.trim()) L.k = "gap";
      L.t = L.t.replace(/\*\*(.+?)\*\*/g, "$1").replace(/`([^`]+)`/g, "$1");
      if (L.k === "gap") { if (rows.length && rows[rows.length - 1].k !== "gap") rows.push({ k: "gap", h: size * 0.5 }); continue; }
      if (L.k === "hr") { rows.push({ k: "hr", h: size * 1.0 }); continue; }
      meas.font = `${L.wt} ${L.sz}px ${L.fam}`;
      const parts = L.k === "code" || L.k === "tbl" ? [L.t] : V.wrap(meas, L.t, w - PADX * 2 - L.ind - 6);
      parts.forEach((s, i) => rows.push({ ...L, t: s, first: i === 0, h: Math.round(L.sz * (L.k === "h1" ? 1.75 : L.k === "h2" ? 1.85 : 1.5)), hi: hi && hi.test(L.t) }));
    }
    const p = ctx.panel(w, h, { ppu, draw: (c, W, H, n) => {
      c.save(); c.shadowColor = "rgba(0,0,0,.55)"; c.shadowBlur = 36; c.shadowOffsetY = 12;
      kit.rr(c, 12, 12, W - 24, H - 24, 16); c.fillStyle = "#0d1020"; c.fill(); c.restore();
      c.save(); kit.rr(c, 12, 12, W - 24, H - 24, 16); c.clip();
      c.fillStyle = "#151a2e"; c.fillRect(12, 12, W - 24, 46);
      c.fillStyle = accent; c.beginPath(); c.arc(38, 35, 6, 0, 7); c.fill();
      c.font = `600 18px ${MONO}`; c.fillStyle = "#d3d8f2"; c.textBaseline = "middle"; c.textAlign = "left"; c.fillText(title, 56, 36);
      let y = TOP; c.textBaseline = "alphabetic";
      for (let i = 0; i < Math.min(n, rows.length); i++) {
        const r = rows[i];
        if (y > H - 24) break;
        if (r.k === "hr") { c.fillStyle = "rgba(255,255,255,.12)"; c.fillRect(PADX, y + r.h / 2, W - PADX * 2, 1.5); y += r.h; continue; }
        if (r.k === "gap") { y += r.h; continue; }
        if (r.k === "code") { c.fillStyle = "rgba(255,179,92,.07)"; c.fillRect(PADX - 10, y, W - PADX * 2 + 20, r.h); }
        if (r.hi) { c.fillStyle = "rgba(255,179,92,.16)"; c.fillRect(PADX - 12, y - 1, W - PADX * 2 + 24, r.h + 2); c.fillStyle = V.C.amber; c.fillRect(PADX - 12, y - 1, 4, r.h + 2); }
        const yb = y + r.h * 0.72;
        if (r.k === "li" && r.first) { c.fillStyle = r.hi ? V.C.amber : accent; c.beginPath(); c.arc(PADX + r.ind - 14, yb - r.sz * 0.33, 3.5, 0, 7); c.fill(); }
        c.font = `${r.wt} ${r.sz}px ${r.fam}`; c.fillStyle = r.hi ? "#ffffff" : r.col;
        c.fillText(r.t, PADX + r.ind, yb);
        y += r.h;
      }
      const gr = c.createLinearGradient(0, H - 100, 0, H - 12); gr.addColorStop(0, "rgba(13,16,32,0)"); gr.addColorStop(1, "rgba(13,16,32,1)");
      c.fillStyle = gr; c.fillRect(12, H - 100, W - 24, 88);
      c.restore();
      c.strokeStyle = "rgba(150,160,220,.24)"; c.lineWidth = 1.5; kit.rr(c, 12.75, 12.75, W - 25.5, H - 25.5, 16); c.stroke();
    } });
    p.rows = rows.length;
    // 강조한 첫 줄의 세로 위치(패널 위쪽 기준)
    { let y = TOP; for (const r of rows) { if (r.hi) { p.hiY = y + r.h / 2; break; } y += r.h; } }
    p.show = (n) => p.redraw("n" + Math.max(0, Math.floor(n)), Math.max(0, Math.floor(n)));
    return p;
  };

  // ── 말풍선 ─────────────────────────────────────────────────────────────
  V.bubble = (ctx, text, who = "me", { w = 760, size = 27, label } = {}) => {
    const meas = document.createElement("canvas").getContext("2d");
    meas.font = `500 ${size}px ${SANS}`;
    const lines = V.wrap(meas, text, w - 64);
    const LH = Math.round(size * 1.5), top = label ? 46 : 26;
    const h = top + lines.length * LH + 30;
    const col = who === "me" ? V.C.me : V.C.ai;
    const p = ctx.panel(w + 40, h + 40, { ppu: 2, draw: (c) => {
      c.save(); c.shadowColor = who === "me" ? "rgba(140,100,255,.35)" : "rgba(40,220,180,.3)"; c.shadowBlur = 26;
      kit.rr(c, 20, 20, w, h, 22); c.fillStyle = who === "me" ? "#1d1636" : "#0d2621"; c.fill(); c.restore();
      c.strokeStyle = col; c.globalAlpha = 0.55; c.lineWidth = 1.5; kit.rr(c, 20.75, 20.75, w - 1.5, h - 1.5, 22); c.stroke(); c.globalAlpha = 1;
      if (label) { c.font = `700 18px ${MONO}`; c.fillStyle = col; c.textBaseline = "alphabetic"; c.fillText(label, 50, 20 + 34); }
      c.font = `500 ${size}px ${SANS}`; c.fillStyle = "#f3f4fb"; c.textBaseline = "alphabetic";
      lines.forEach((ln, i) => c.fillText(ln, 52, 20 + top + LH * (i + 0.78)));
    } });
    p.redraw("b");
    p.bh = h + 40; p.bw = w + 40;
    return p;
  };

  // ── 3D 웨이퍼 ──────────────────────────────────────────────────────────
  // Deck.lot의 웨이퍼들을 한 장의 데이터 텍스처(29×29 격자를 옆으로 이어 붙임)로 만든다.
  // 순서: lot1 W01..W25 (0..24), check (25), lot2 W01..W25 (26..50)
  const N = 29;
  let atlas = null, waferList = [];
  V.atlas = () => {
    if (atlas) return atlas;
    const L = Deck.lot;
    waferList = [...L.lot1.wafers, ...L.check.wafers, ...L.lot2.wafers];
    const W = N * waferList.length, data = new Uint8Array(W * N * 4);
    waferList.forEach((wf, k) => {
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
        const v = +wf.g[r * N + c], i = ((N - 1 - r) * W + k * N + c) * 4; // 텍스처는 아래가 0
        data[i] = v * 28; data[i + 1] = 0; data[i + 2] = 0; data[i + 3] = 255;
      }
    });
    atlas = new T.DataTexture(data, W, N, T.RGBAFormat);
    atlas.minFilter = atlas.magFilter = T.NearestFilter; atlas.needsUpdate = true;
    return atlas;
  };
  V.waferIndex = (set, id) => (set === "lot1" ? id - 1 : set === "check" ? 25 : 25 + id);
  V.waferInfo = (k) => (V.atlas(), waferList[k]);

  const WVERT = `precision highp float; in vec3 position; in vec2 uv; uniform mat4 projectionMatrix, modelViewMatrix, modelMatrix; uniform vec3 cameraPosition;
    out vec2 vUv; out vec3 vW, vN; void main(){ vUv=uv; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vN=normalize(mat3(modelMatrix)*vec3(0.,0.,1.)); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;
  const WFRAG = `precision highp float; in vec2 vUv; in vec3 vW, vN; out vec4 o;
    uniform sampler2D tD; uniform float uK, uCount, uA, uPal, uFail, uPass, uSweep, uTime, uFocus, uSpec, uDieScale, uGrid, uLineK, uCenter;
    uniform vec3 uCam; uniform vec4 uLines[4];
    vec3 binC(float b){
      if(b<1.5) return vec3(.498,.816,.541); if(b<2.5) return vec3(.059,.29,.588); if(b<3.5) return vec3(.925,.275,.278); if(b<4.5) return vec3(.949,.651,0.);
      if(b<5.5) return vec3(.122,.71,.839); if(b<6.5) return vec3(.416,.298,.886); if(b<7.5) return vec3(.533,.2,0.); return vec3(.098);
    }
    vec3 lin(vec3 c){ return pow(c, vec3(2.2)); }
    float sdSeg(vec2 p, vec2 a, vec2 b){ vec2 pa=p-a, ba=b-a; float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.); return length(pa-ba*h); }
    void main(){
      vec2 q=vUv*2.-1.; float r=length(q);
      float aa=fwidth(r)*1.5;
      float m=1.-smoothstep(1.-aa,1.,r);
      m*=smoothstep(.03,.03+aa*2.,length(q-vec2(0.,-1.)));
      if(m<.001) discard;
      vec3 V=normalize(uCam-vW), N=normalize(vN);
      float facing=abs(dot(V,N));
      // 실리콘 + 박막 간섭색
      float th=.6+.2*sin(q.x*2.1+uTime*.2)+.35*r*r+.04*sin((q.x+q.y)*7.);
      vec3 irid=.5+.5*cos(6.2831*(th*vec3(1.,1.17,1.33)*1.6+vec3(0.,.33,.67)+(1.-facing)*.7));
      vec3 si=mix(vec3(.045,.05,.07), irid*.24, .3);
      // 다이
      vec2 dc=q*15.*uDieScale+uCenter; vec2 cell=floor(dc), f=fract(dc);
      vec3 col=si;
      if(cell.x>=0.&&cell.x<29.&&cell.y>=0.&&cell.y<29.){
        float b=floor(texture(tD, vec2((uK*29.+cell.x+.5)/(uCount*29.), (cell.y+.5)/29.)).r*255./28.+.5);
        if(b>.5){
          float street=smoothstep(.03,.08,f.x)*smoothstep(.03,.08,1.-f.x)*smoothstep(.03,.08,f.y)*smoothstep(.03,.08,1.-f.y);
          float pat=step(.5,fract(f.x*6.))*step(.2,f.y)*step(f.y,.8)*.12;
          vec3 dieSi=mix(vec3(.06,.07,.1), si, .45)*(1.3+pat);
          vec3 bc=lin(binC(b));
          float fail=step(1.5,b);
          // 검사 진행(위→아래 지그재그)
          float idx=(28.-cell.y)/29.+cell.x/29./29.;
          float tested=step(idx,uSweep);
          float foc=uFocus<.5?1.:(abs(b-uFocus)<.5?1.:.18);
          vec3 viewer=bc*(fail>.5?1.:.55);
          vec3 glow=fail>.5? bc*(1.6+2.4*uFail)*foc : mix(dieSi, bc*.45, uPass);
          vec3 dcol=mix(glow, viewer, uPal);
          dcol=mix(dieSi, dcol, tested);
          col=mix(si*.7, dcol, street);
          col*=1.-uGrid*(1.-street)*.0;
        }
      }
      // 스크래치 선(다이 좌표)
      if(uLineK>0.){
        vec2 dp=q*15.*uDieScale; dp.y=dp.y; float d=1e3;
        for(int i=0;i<4;i++){ if(uLines[i].x>-90.) d=min(d, sdSeg(dp, uLines[i].xy, uLines[i].zw)); }
        col=mix(col, vec3(4.,.25,.35), (1.-smoothstep(.12,.28,d))*uLineK);
        col+=vec3(1.5,.1,.2)*exp(-d*2.)*.5*uLineK;
      }
      // 반사광 띠 + 가장자리
      float streak=exp(-pow((q.x*.7+q.y*.7)-sin(uTime*.25+uK)*1.3,2.)*6.)*uSpec*(.35+.65*(1.-facing));
      col+=vec3(.9,.92,1.)*streak*.22;
      col+=vec3(.55,.6,.9)*smoothstep(.95,1.,r)*.5;
      o=vec4(col*m*uA, m*uA);
    }`;
  // 웨이퍼 메시 하나 (반지름 1, xy 평면). w.u로 유니폼을 조절한다.
  V.wafer = (k = 0) => {
    const tex = V.atlas();
    const mat = new T.RawShaderMaterial({
      glslVersion: T.GLSL3, vertexShader: WVERT, fragmentShader: WFRAG, transparent: true, side: T.DoubleSide, depthWrite: true,
      blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor,
      uniforms: {
        tD: { value: tex }, uK: { value: k }, uCount: { value: tex.image.width / N }, uA: { value: 1 }, uPal: { value: 0 }, uFail: { value: 0.5 }, uPass: { value: 0.15 },
        uSweep: { value: 2 }, uTime: { value: 0 }, uFocus: { value: 0 }, uSpec: { value: 1 }, uDieScale: { value: 1 }, uCenter: { value: 14.5 }, uGrid: { value: 0 }, uCam: { value: new T.Vector3() },
        uLines: { value: [0, 1, 2, 3].map(() => new T.Vector4(-99, -99, -99, -99)) }, uLineK: { value: 0 },
      },
    });
    const geo = new T.CircleGeometry(1, 160);
    const mesh = new T.Mesh(geo, mat);
    // 옆면(두께)
    const rim = new T.Mesh(new T.CylinderGeometry(1, 1, 0.025, 160, 1, true), new T.MeshBasicMaterial({ color: new T.Color(0.18, 0.19, 0.24) }));
    rim.rotation.x = Math.PI / 2; rim.position.z = -0.0125; mesh.add(rim);
    mesh.u = mat.uniforms;
    mesh.setWafer = (kk) => {
      mat.uniforms.uK.value = kk;
      const info = V.waferInfo(kk) || { lines: [] };
      const L = mat.uniforms.uLines.value;
      for (let i = 0; i < 4; i++) { const l = info.lines?.[i]; if (l) L[i].set(l[0], l[1], l[2], l[3]); else L[i].set(-99, -99, -99, -99); }
    };
    mesh.setWafer(k);
    mesh.sync = (s, cam) => { mat.uniforms.uTime.value = s.time; mat.uniforms.uCam.value.copy(cam.position); };
    return mesh;
  };


  // 랏 하나(25장)를 5×5로 늘어놓은 3D 장면. o: { a, enter 0..1, sweep, tilt, yaw, zoom, pal, fail, lineK, hi: [웨이퍼 번호…], hiK, cx, cy, spread }
  V.lotGrid = (ctx, set = "lot1") => {
    const { T: T3 } = ctx;
    const sc = new T3.Scene(), cam = ctx.camera(30);
    const grp = new T3.Group(); sc.add(grp);
    const n = set === "check" ? 1 : 25;
    const ms = Array.from({ length: n }, (_, i) => { const m = V.wafer(V.waferIndex(set, i + 1)); grp.add(m); return m; });
    return {
      sc, cam, grp, ms,
      pos(i, spread = 1) { const c = i % 5, r = Math.floor(i / 5); return [(c - 2) * 2.25 * spread, (2 - r) * 2.25 * spread]; },
      draw(hdr, s, o = {}) {
        const a = o.a ?? 1; if (a <= 0.001) return;
        cam.position.set(o.cx ?? 0, (o.cy ?? 0) - 0.5, o.zoom ?? 20); cam.lookAt(o.cx ?? 0, o.cy ?? 0, 0);
        grp.rotation.set(-(o.tilt ?? 0.55), o.yaw ?? 0, 0);
        ms.forEach((m, i) => {
          const [x, y] = this.pos(i, o.spread ?? 1);
          const d = Math.max(0, Math.min(1, (o.enter ?? 1) * 1.6 - i * 0.025));
          const e = ease.out3(d);
          m.position.set(x, y + (1 - e) * -3, (1 - e) * -6 + (o.lift?.[i] ?? 0));
          const hi = o.hi && o.hi.includes(i + 1);
          m.scale.setScalar((o.scale ?? 1) * (hi ? 1 + 0.12 * (o.hiK ?? 0) : 1));
          const u = m.u;
          u.uA.value = a * e * (o.hi && !hi ? 1 - 0.65 * (o.hiK ?? 0) : 1);
          u.uSweep.value = o.sweep ?? 2; u.uPal.value = o.pal ?? 0; u.uFail.value = o.fail ?? 0.5; u.uPass.value = o.pass ?? 0.15;
          u.uLineK.value = (o.lineK ?? 0) * (hi || !o.hi ? 1 : 0); u.uFocus.value = o.focus ?? 0; u.uSpec.value = o.spec ?? 1;
          m.rotation.z = (o.spin ?? 0) * (1 - e) * 2;
          m.sync(s, cam);
        });
        ctx.draw(sc, cam, hdr);
      },
      // 웨이퍼 i(0부터)의 화면 좌표
      screen(i, o = {}) { const m = ms[i]; m.updateWorldMatrix(true, false); const v = new T3.Vector3().setFromMatrixPosition(m.matrixWorld); return ctx.project(v, cam); },
    };
  };

  // ── 습관 9칸 (화면 아래) ────────────────────────────────────────────────
  V.habits = (ctx) => {
    const H = Deck.data.HABITS;
    const slots = H.map(() => ctx.shape("rect", { fill: "#ffffff", fillAlpha: 0.04, stroke: "#9aa0c4", strokeAlpha: 0.35, line: 1.2, radius: 10 }));
    const nums = H.map((h) => ctx.text(String(h.k), { size: 17, weight: 600, family: "mono", color: "#9aa0c4", align: "center", valign: "middle" }));
    const tags = H.map((h) => ctx.text(h.tag, { size: 17, weight: 600, color: "#ffffff", align: "center", valign: "middle" }));
    const X0 = 960 - 4 * 112, Y = 1028;
    return {
      // earned: 얻은 개수, focus: 지금 얻는 것(1..9, 깜박임 + 커짐), a: 전체 투명도, p: focus 진행(0..1)
      draw(s, earned, focus = 0, a = 1, p = 1) {
        if (a <= 0.01) return;
        H.forEach((h, i) => {
          const k = i + 1, x = X0 + i * 112, got = k <= earned || (k === focus && p > 0.5);
          const isF = k === focus, pop = isF ? ease.outBack(clamp(p * 1.5)) : 0;
          const w = 100 + pop * 8, hh = 34 + pop * 4;
          slots[i].style({ fill: got ? V.C.ai : "#ffffff", fillAlpha: got ? 0.16 + (isF ? 0.2 * (1 - p) : 0) : 0.035, stroke: got ? V.C.ai : "#9aa0c4", strokeAlpha: got ? 0.9 : 0.3, glow: isF ? 0.8 * (1 - clamp(p - 0.5) * 1.2) + 0.25 : got ? 0.12 : 0, glowColor: V.C.ai });
          slots[i].center(x, Y, w, hh).alpha(a);
          if (got) tags[i].at(x, Y + 1).show(a, { style: "fade" });
          else nums[i].at(x, Y + 1).show(a * 0.8, { style: "fade" });
        });
      },
    };
  };

  // ── 흐름도: 9단계를 네 묶음(시작하기 · 만들기 · 믿기 · 키우기)으로 가로로 잇는다 ─────────
  // draw(s, { a, p: 그려진 정도 0..1, hi: 강조할 단계 k, y, dot: 흐르는 빛 })
  V.flow = (ctx, { y = 560, size = 22 } = {}) => {
    const H = Deck.data.HABITS, P = Deck.data.PHASES;
    const GAP = 168, PG = 110;
    const xs = []; let x = 0;
    P.forEach((ph, pi) => { ph.ks.forEach((k, j) => { xs[k] = x; x += GAP; }); x += PG - GAP + GAP; });
    const span = xs[9], X0 = 960 - span / 2;
    const X = (k) => X0 + xs[k];
    const line = ctx.shape("line", { stroke: "#9aa0c4", strokeAlpha: 0.5, line: 2.5 });
    const lit = ctx.shape("line", { stroke: V.C.ai, strokeAlpha: 0.95, line: 3.5, glow: 0.8, glowColor: V.C.ai });
    const dot = ctx.shape("circle", { fill: "#ffffff", fillAlpha: 1, glow: 1.2, glowColor: V.C.ai });
    const node = H.map(() => ctx.shape("circle", { fill: "#0f1324", fillAlpha: 1, stroke: V.C.ai, strokeAlpha: 0.9, line: 2.5 }));
    const halo = H.map(() => ctx.shape("circle", { fill: null, stroke: V.C.amber, strokeAlpha: 0.9, line: 3 }));
    const num = H.map((h) => ctx.text(String(h.k), { size: size + 8, weight: 700, family: "mono", color: "#ffffff", align: "center", valign: "middle" }));
    const lab = H.map((h) => ctx.text(h.step, { size, weight: 600, leading: 1.3, color: "#e9ecfb", align: "center", valign: "top", maxWidth: GAP - 18 }));
    const tag = H.map((h) => ctx.text(h.tag, { size: size - 5, weight: 500, color: "#8f96c2", align: "center", valign: "top" }));
    const phT = P.map((p) => ctx.text(p.name, { size: size + 10, weight: 700, color: "#ffffff", align: "center", valign: "middle" }));
    const phS = P.map((p) => ctx.text(p.sub, { size: size - 4, weight: 500, color: "#aeb4d8", align: "center", valign: "middle" }));
    const phB = P.map(() => ctx.shape("line", { stroke: V.C.me, strokeAlpha: 0.7, line: 2 }));
    return {
      X,
      draw(s, { a = 1, p = 1, hi = 0, y: yy = y, dot: dk = 1, phases = 1 } = {}) {
        if (a <= 0.01) return;
        const x0 = X(1), x1 = X(9), R = 34;
        line.path([[x0, yy], [x1, yy]]).alpha(a);
        lit.path([[x0, yy], [x1, yy]], clamp(p)).alpha(a);
        H.forEach((h, i) => {
          const k = h.k, xk = X(k), q = clamp((p * 9.4 - i) * 1.5);
          node[i].style({ stroke: hi === k ? V.C.amber : V.C.ai });
          node[i].circle(xk, yy, R * ease.outBack(q)).alpha(a * (q > 0 ? 1 : 0));
          num[i].at(xk, yy + 1).show(a * q, { style: "fade" });
          lab[i].at(xk, yy + R + 18).show(a * q, { style: "fade" });
          tag[i].at(xk, yy + R + 18 + (lab[i].lines?.length > 1 ? size * 2.7 : size * 1.4)).show(a * q, { style: "fade" });
          const pul = (s.time * 0.9) % 1;
          halo[i].circle(xk, yy, R + 6 + pul * 26).alpha(hi === k ? a * (1 - pul) : 0);
        });
        P.forEach((ph, pi) => {
          const q = clamp(p * 9.4 - (ph.ks[0] - 1)) * phases;
          const xa = X(ph.ks[0]) - 60, xb = X(ph.ks[ph.ks.length - 1]) + 60, cx = (xa + xb) / 2;
          phB[pi].path([[xa, yy - 78], [xa, yy - 92], [xb, yy - 92], [xb, yy - 78]], q).alpha(a * q);
          phT[pi].at(cx, yy - 148).show(a * q, { style: "fade" });
          phS[pi].at(cx, yy - 112).show(a * q, { style: "fade" });
        });
        if (dk > 0) { const t = (s.time * 0.12) % 1; dot.circle(lerp(x0, x1, t * clamp(p)), yy, 7).alpha(a * dk * (p > 0.05 ? 1 : 0)); }
      },
    };
  };

  // ── 습관 제목 (왼쪽 위) ────────────────────────────────────────────────
  V.habitHead = (ctx, k, { x = 120, y = 132, size = 64 } = {}) => {
    const h = Deck.data.HABITS[k - 1];
    const kick = ctx.text(`흐름 ${k} / 9 · ${h.phase}`, { size: 22, weight: 600, family: "mono", color: V.C.ai, align: "left", valign: "middle", tracking: 0.06 });
    const title = ctx.text(h.title, { size, weight: 600, tracking: -0.035, color: "#ffffff", align: "left", valign: "middle" });
    const line = ctx.text(h.line, { size: 28, weight: 400, color: "#c3c8e6", align: "left", valign: "middle" });
    return {
      draw(p, out = 0, { dy = 0 } = {}) {
        kick.at(x, y - 58 + dy).show(p, { style: "fade", out });
        title.at(x, y + dy).show(p, { style: "rise", stagger: 0.25, out, outStyle: "blur" });
        line.at(x, y + 62 + dy).show(clamp(p * 1.2 - 0.2), { style: "fade", out });
      },
      title, line, kick,
    };
  };

  Deck.V = V;
})();

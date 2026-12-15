// 12 · 습관 7 — 한 세션엔 한 가지 일, 기억은 파일로.
// 실제 로그의 "대화 길이"(답할 때마다 다시 읽는 토큰): 세션 A 11턴 동안 2.7만 → 23만.
// NOTES.md에 적고 새 세션 B를 열자 2.9만으로 돌아왔는데, 이어서 할 일을 다섯 줄로 정확히 말한다(11초 · $0.16).
(() => {
  const { clamp, lerp, ease, prog } = Deck.util;
  const kit = Deck.kit, V = Deck.V;
  const man = (v) => (v / 10000).toFixed(1).replace(/\.0$/, "") + "만";

  Deck.scene({
    id: "h7-memory",
    title: "습관 7 · 기억은 파일로",
    bg: "#04050b",
    ink: "#ffffff",
    mood: 0.5,
    transition: "slide",
    beats: [
      { dur: 5.8, note: "여기까지가 세션 하나, 11번 주고받았습니다. 이 막대는 실제 로그에서 뽑은 '대화 길이'입니다. AI는 답할 때마다 앞의 대화를 전부 다시 읽습니다.\n첫 턴엔 2.7만 토큰. 열한 번째엔 23만 토큰. 여덟 배입니다.\n길어질수록 느려지고, 비싸지고, 앞에서 정한 걸 놓치기 쉬워집니다." },
      { dur: 5.0, note: "그래서 습관 7번. 한 세션엔 한 가지 일. 길어지면 적고 새로 엽니다.\n'새 세션의 너는 이 대화를 모르니까, 그 파일만 읽고 이어갈 수 있게 NOTES.md에 정리해줘.'\n만든 것, 정한 것, 하지 않기로 한 것, 남은 일. 파일 하나에 남았습니다." },
      { dur: 5.6, note: "새 세션. 'NOTES.md 읽고 이어서 하자. 다섯 줄로 알려줘.' 11초, 16센트.\n대화 길이는 2.9만으로 돌아왔는데, 어디까지 왔는지, 다음에 뭘 할지 정확히 압니다.\n'저장소가 /tmp 아래라 지워질 수 있다'는 걱정까지 이어받았습니다. 파일에 적어 뒀으니까요." },
      { dur: 3.0, note: "기억은 대화가 아니라 파일에 둡니다. 길어지면 적고, 새로 엽니다." },
    ],
    create(ctx) {
      const bg = V.bg(ctx);
      const habits = V.habits(ctx);
      const head = V.habitHead(ctx, 7, { y: 132 });
      const T = Deck.session.turns;
      const A = T.filter((t) => t.session === "A"), B0 = T.find((t) => t.session === "B");
      const t11 = V.turn("11"), t12 = V.turn("12");
      // 막대 그래프
      const X0 = 170, BW = 54, GAP = 18, BASE = 850, HM = 500, VM = 240000;
      const bx = (i) => X0 + i * (BW + GAP);
      const SEPX = bx(A.length) + 22, BBX = SEPX + 46;
      const colOf = (v) => { const k = clamp((v - 25000) / 200000); return k < 0.5 ? "#ffb35c" : k < 0.8 ? "#ff8a5c" : "#ff5d6c"; };
      const bars = A.map((t) => ctx.shape("rect", { fill: colOf(t.ctx), fillAlpha: 0.9, radius: 6 }));
      const vals = A.map((t) => ctx.text(man(t.ctx), { size: 19, weight: 600, family: "mono", color: "#e9ecfb", align: "center", valign: "middle" }));
      const nums = A.map((t, i) => ctx.text(String(i + 1), { size: 18, weight: 500, family: "mono", color: "#8f96c2", align: "center", valign: "middle" }));
      const bB = ctx.shape("rect", { fill: V.C.ai, fillAlpha: 0.95, radius: 6, glow: 0.9, glowColor: V.C.ai });
      const vB = ctx.text(man(B0.ctx), { size: 19, weight: 700, family: "mono", color: V.C.ai, align: "center", valign: "middle" });
      const nB = ctx.text("새 세션", { size: 18, weight: 600, color: V.C.ai, align: "center", valign: "middle" });
      const axis = ctx.shape("line", { stroke: "#9aa0c4", strokeAlpha: 0.45, line: 1.5 });
      const sep = ctx.shape("line", { stroke: "#ffffff", strokeAlpha: 0.4, line: 1.5, dash: 8 });
      const yl = ctx.text("대화 길이 · AI가 답할 때마다 다시 읽는 양 (토큰, 실제 로그)", { size: 22, weight: 500, color: "#aeb4d8", align: "left", valign: "middle" });
      const sA = ctx.text("세션 A · 같은 대화로 11번", { size: 20, weight: 500, color: "#8f96c2", align: "left", valign: "middle" });
      const big = ctx.text("8배", { size: 150, weight: 300, tracking: -0.04, color: V.C.amber, align: "center", valign: "middle", shadow: { blur: 30, alpha: 0.4 } });
      const bigS = ctx.text(`${man(A[0].ctx)} → ${man(A[A.length - 1].ctx)} 토큰`, { size: 34, weight: 600, family: "mono", color: "#ffffff", align: "center", valign: "middle" });
      const bigL = ["느려지고", "비싸지고", "앞에서 정한 걸 놓친다"].map((t) => ctx.text(t, { size: 30, weight: 500, color: "#d6dbf5", align: "center", valign: "middle" }));
      // NOTES.md
      const ask = V.bubble(ctx, t11.prompt, "me", { w: 720, size: 25, label: "나" });
      const notes = V.doc(ctx, Deck.session.files.notes11, { w: 700, h: 740, title: "NOTES.md", size: 19, hi: /최우선|위치 주의/ });
      const st11 = ctx.text(`${t11.sec}초 · $${t11.cost.toFixed(2)} · 커밋 15fdf91`, { size: 22, weight: 600, family: "mono", color: V.C.ai, align: "left", valign: "middle" });
      // 새 세션
      const term = V.term(ctx, { w: 760, h: 780, size: 18, speed: 1.5, title: "~/wafer-viewer — claude (새 세션)" });
      term.set([{ k: "sys", t: "✻ 새 세션 · 앞 대화 기록 없음" }, { k: "gap" }, ...V.rows("12", { tools: 1, reply: 5, resMax: 1 })]);
      const drop = ctx.text(`${man(A[A.length - 1].ctx)} → ${man(B0.ctx)}`, { size: 54, weight: 600, family: "mono", color: V.C.ai, align: "center", valign: "middle", shadow: { blur: 24, alpha: 0.5 } });
      const fin = ctx.text("길어지면 적고, 새로 연다", { size: 64, weight: 700, tracking: -0.03, color: "#ffffff", align: "center", valign: "middle", shadow: { blur: 24, alpha: 0.6 } });
      const finS = ctx.text("기억은 대화가 아니라 파일에", { size: 30, weight: 500, color: "#c3c8e6", align: "center", valign: "middle" });
      return {
        render(s, hdr) {
          const a0 = s.at(0), a1 = s.at(1), a2 = s.at(2), a3 = s.at(3);
          bg.draw(hdr, s, { k: 1, hue: 0.5, warm: 0.35 * prog(a0, 2.5, 2) * (1 - prog(a1, 0, 1)) });
          head.draw(prog(a0, 0, 1.0, ease.linear), prog(a3, 0, 0.5));
          const out = prog(a3, 0, 0.6);
          const ca = prog(a0, 0.3, 0.6) * (1 - out);
          axis.path([[X0 - 20, BASE], [BBX + BW + 20, BASE]]).alpha(ca);
          yl.at(X0 - 20, 300).show(ca * (1 - prog(a2, 0.9, 0.4)), { style: "fade" });
          sA.at(X0 - 20, BASE + 70).show(ca * prog(a0, 0.8, 0.6), { style: "fade" });
          A.forEach((t, i) => {
            const q = prog(a0, 0.6 + i * 0.28, 0.6, ease.out3);
            const hh = (t.ctx / VM) * HM * q, x = bx(i);
            bars[i].rect(x, BASE - hh, BW, Math.max(1, hh)).alpha(ca * (q > 0 ? 1 : 0) * (a2 >= 0 ? 0.55 + 0.45 * (1 - prog(a2, 0, 0.6)) : 1));
            vals[i].at(x + BW / 2, BASE - hh - 20).show(ca * prog(a0, 0.9 + i * 0.28, 0.4), { style: "fade" });
            nums[i].at(x + BW / 2, BASE + 26).show(ca, { style: "fade" });
            s.cue("b" + i, a0 > 0.6 + i * 0.28, "tick");
          });
          // 8배
          const bk = prog(a0, 3.9, 0.8, ease.out3) * (1 - prog(a1, 0, 0.5));
          big.at(1480, 420).show(bk, { style: "pop" });
          bigS.at(1480, 530).show(bk, { style: "fade" });
          bigL.forEach((t, i) => t.at(1480, 610 + i * 50).show(prog(a0, 4.5 + i * 0.3, 0.5) * (1 - prog(a1, 0, 0.5)), { style: "fade" }));
          s.cue("big", a0 > 3.9, "thud", { vol: 0.08 });
          // NOTES.md
          const qk = prog(a1, 0.2, 0.6, ease.out3) * (1 - prog(a1, 1.8, 0.5));
          ask.center(1440, 330 + (1 - qk) * 30, 1).alpha(qk);
          const nk = prog(a1, 1.8, 0.8, ease.out3) * (1 - prog(a2, 0, 0.6));
          notes.show(lerp(0, notes.rows, prog(a1, 2.0, 2.4, ease.linear)));
          notes.center(1460, 560 + (1 - nk) * 50, 1).alpha(nk);
          st11.at(1120, 960).show(prog(a1, 3.0, 0.5) * (1 - prog(a2, 0, 0.5)), { style: "fade" });
          s.cue("notes", a1 > 1.8, "whoosh", { vol: 0.05 });
          // 새 세션
          const tk = prog(a2, 0.3, 0.7, ease.out3) * (1 - out);
          if (a2 >= 0) term.at(Math.max(0, a2 - 0.6)).center(1480, 560 + (1 - tk) * 40, 1).alpha(tk);
          const g2 = prog(a2, 0.4, 0.9, ease.out3), hB = (B0.ctx / VM) * HM * g2;
          sep.path([[SEPX, BASE + 40], [SEPX, BASE - HM - 20]], prog(a2, 0, 0.6)).alpha(ca * prog(a2, 0, 0.3));
          bB.rect(BBX, BASE - hB, BW, Math.max(1, hB)).alpha(ca * (g2 > 0 ? 1 : 0));
          vB.at(BBX + BW / 2, BASE - hB - 20).show(ca * prog(a2, 0.9, 0.4), { style: "fade" });
          nB.at(BBX + BW / 2, BASE + 26).show(ca * prog(a2, 0.4, 0.4), { style: "fade" });
          drop.at(560, 296).show(prog(a2, 1.3, 0.8) * (1 - out), { style: "rise" });
          s.cue("new", a2 > 0.3, "chime", { note: 72, vol: 0.06 });
          fin.at(960, 470).show(prog(a3, 0.3, 1.0, ease.linear), { style: "rise", stagger: 0.25 });
          finS.at(960, 560).show(prog(a3, 0.9, 0.8), { style: "fade" });
          habits.draw(s, 6, 7, 1, prog(a3, 1.2, 1.0));
          s.cue("habit", a3 > 1.7, "chime", { note: 79, vol: 0.08 });
          return { bloom: 0.5, threshold: 0.8, knee: 0.6, exposure: 1.0, vignette: 0.42, grain: 0.035, contrast: 1.05, saturation: 1.05 };
        },
      };
    },
  });
})();

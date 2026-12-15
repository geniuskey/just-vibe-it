// 19 · 이 발표도 — 같은 방식으로 만들었다.
// 이 덱을 만들 때 보낸 실제 첫 메시지 → Claude가 되물은 질문 네 개와 실제로 고른 답
// (두 번째 질문에서는 Claude의 추천 「경품 추첨기」 대신 「웨이퍼 맵 뷰어」를 골랐다) → 이 덱 자체의 숫자(build.mjs가 센 것).
(() => {
  const { clamp, lerp, ease, prog } = Deck.util;
  const kit = Deck.kit, V = Deck.V;

  Deck.scene({
    id: "made",
    title: "이 발표도",
    bg: "#04050b",
    ink: "#ffffff",
    mood: 0.6,
    transition: "slide",
    beats: [
      { dur: 6.0, note: "사실 이 발표 자료도 같은 방식으로 만들었습니다. 제가 보낸 첫 메시지 그대로입니다.\n목표(1시간 세미나), 맥락(앞 발표 직후, 바이브 코딩이 낯선 분들), 제약(모션과 3D). 세 칸이 다 들어 있죠." },
      { dur: 6.4, note: "그리고 Claude가 바로 만들지 않고 질문 네 개를 먼저 했습니다. 습관 3번입니다.\n두 번째 질문 보세요. Claude는 경품 추첨기를 추천했는데, 저는 웨이퍼 맵 뷰어를 골랐습니다. 여러분이 매일 보는 거니까요.\nAI의 추천을 뒤집는 근거, 그게 도메인 지식입니다." },
      { dur: 3.6, note: "그렇게 나온 게 지금 보고 계신 이 화면입니다. 이 숫자들은 빌드할 때 이 발표가 스스로 센 겁니다." },
    ],
    create(ctx) {
      const bg = V.bg(ctx);
      const M = Deck.data.MADE;
      const first = V.bubble(ctx, M.first, "me", { w: 1300, size: 27, label: "나 · 이 발표를 만들 때 보낸 첫 메시지" });
      const qT = M.qs.map((q) => ctx.text(q.h, { size: 22, weight: 700, color: V.C.ai, align: "left", valign: "middle" }));
      const qQ = M.qs.map((q) => ctx.text(q.q, { size: 26, weight: 600, color: "#ffffff", align: "left", valign: "middle" }));
      const qBox = M.qs.map(() => ctx.shape("rect", { fill: "#0d2621", fillAlpha: 0.9, stroke: V.C.ai, strokeAlpha: 0.45, line: 1.5, radius: 20 }));
      const opt = M.qs.map((q) => q.opts.map((o, j) => ctx.text(o, { size: 22, weight: j === q.pick ? 700 : 500, color: j === q.pick ? "#ffffff" : "#8f96c2", align: "left", valign: "middle" })));
      const optB = M.qs.map((q) => q.opts.map((_, j) => ctx.shape("rect", { fill: j === q.pick ? V.C.me : "#ffffff", fillAlpha: j === q.pick ? 0.3 : 0.04, stroke: j === q.pick ? V.C.me : "#9aa0c4", strokeAlpha: j === q.pick ? 0.95 : 0.3, line: 1.5, radius: 12 })));
      const rec = ctx.text("Claude 추천", { size: 17, weight: 700, color: "#06120f", align: "center", valign: "middle" });
      const recB = ctx.shape("rect", { fill: V.C.amber, fillAlpha: 1, radius: 10 });
      const flip = ctx.text("추천을 뒤집은 근거 = 도메인", { size: 30, weight: 700, color: V.C.amber, align: "left", valign: "middle" });
      const ask = ctx.text("Claude가 만들기 전에 되물은 것", { size: 26, weight: 700, color: V.C.ai, align: "left", valign: "middle" });
      const B = Deck.build || {};
      const ST = [[B.scenes, "장면"], [B.files, "파일"], [B.lines, "줄"], [B.shaders, "셰이더"], [B.shots, "실제 캡처"]].filter(([v]) => v);
      const nums = ST.map(() => ctx.text("0", { size: 96, weight: 300, tracking: -0.04, color: "#ffffff", align: "center", valign: "middle" }));
      const labs = ST.map(([, l]) => ctx.text(l, { size: 26, weight: 600, color: V.C.ai, align: "center", valign: "middle" }));
      const fin = ctx.text("지금 보고 계신 이 화면도, 말로 만들었습니다", { size: 52, weight: 700, tracking: -0.03, color: "#ffffff", align: "center", valign: "middle", shadow: { blur: 24, alpha: 0.6 } });
      const mine = ctx.text("내가 직접 쓴 코드: 0줄", { size: 30, weight: 600, family: "mono", color: V.C.ai, align: "center", valign: "middle" });
      return {
        render(s, hdr) {
          const a0 = s.at(0), a1 = s.at(1), a2 = s.at(2);
          bg.draw(hdr, s, { k: 1, hue: 0.6 });
          const fk = prog(a0, 0.2, 0.8, ease.out3), up = prog(a1, 0, 0.9, ease.inOut3);
          first.center(960, lerp(500, 190, up) + (1 - fk) * 40, lerp(1, 0.62, up)).alpha(fk * (1 - prog(a2, 0, 0.5)) * (1 - up * 0.45));
          s.cue("first", a0 > 0.2, "swell", { vol: 0.06 });
          // 질문 네 개
          const p1 = 1 - prog(a2, 0, 0.5);
          ask.at(150, 360).show(prog(a1, 0.5, 0.5) * p1, { style: "fade" });
          M.qs.forEach((q, i) => {
            const k = prog(a1, 0.8 + i * 0.45, 0.6, ease.out3) * p1;
            const x = 150 + (i % 2) * 830, y = 410 + Math.floor(i / 2) * 270;
            qBox[i].rect(x, y + (1 - k) * 20, 790, 236).alpha(k);
            qT[i].at(x + 30, y + 36).show(k, { style: "fade" });
            qQ[i].at(x + 30, y + 78).show(k, { style: "fade" });
            let ox = x + 30;
            q.opts.forEach((o, j) => {
              const w = (opt[i][j].width || 200) + 36;
              const pk = j === q.pick ? prog(a1, 1.4 + i * 0.45, 0.4) : 0;
              optB[i][j].rect(ox, y + 130, w, 52).alpha(k * (j === q.pick ? 0.4 + 0.6 * pk : 1));
              opt[i][j].at(ox + 18, y + 157).show(k, { style: "fade" });
              if (q.rec !== undefined ? j === q.rec : false) { recB.center(ox + w / 2, y + 206, 120, 28).alpha(k); rec.at(ox + w / 2, y + 207).show(k, { style: "fade" }); }
              ox += w + 14;
            });
            s.cue("q" + i, a1 > 0.8 + i * 0.45, "ding", { note: 72 + i * 2, vol: 0.05 });
          });
          flip.at(980, 960).show(prog(a1, 3.6, 0.6) * p1, { style: "fade" });
          s.cue("flip", a1 > 3.6, "stamp", { vol: 0.07 });
          // 이 덱의 숫자
          fin.at(960, 330).show(prog(a2, 0.3, 1.0, ease.linear), { style: "rise", stagger: 0.25 });
          ST.forEach(([v], i) => {
            const q = prog(a2, 0.6 + i * 0.2, 1.4), x = 960 + (i - (ST.length - 1) / 2) * 320;
            nums[i].set(kit.num(kit.count(v, q))).at(x, 560).show(prog(a2, 0.6 + i * 0.2, 0.4), { style: "fade" });
            labs[i].at(x, 650).show(prog(a2, 0.8 + i * 0.2, 0.4), { style: "fade" });
          });
          mine.at(960, 780).show(prog(a2, 1.8, 0.6), { style: "fade" });
          return { bloom: 0.5, threshold: 0.8, knee: 0.6, exposure: 1.0, vignette: 0.42, grain: 0.035, contrast: 1.05, saturation: 1.05 };
        },
      };
    },
  });
})();

// 06 · 습관 2 — 시키기 전에 세 칸.
// 빈 폴더 세 곳에 「웨이퍼 맵 그려줘」 한 줄만 넣은 실제 결과 세 장: 300 mm · 다이 10×10 mm · 엣지 제외 3 mm · 웨이퍼 07 · 616개까지 똑같다.
// 그다음 실제로 보낸 두 번째 프롬프트를 목표 · 맥락 · 제약 세 칸으로 펼친다.
(() => {
  const { clamp, lerp, ease, prog } = Deck.util;
  const kit = Deck.kit, V = Deck.V;
  // 세 장에서 같은 값이 적힌 곳(원본 1600×1000 기준 사각형)
  const MARK = {
    avg1: [[22, 51, 304, 22], [234, 23, 42, 26], [688, 260, 50, 34]],
    avg2: [[366, 82, 296, 22], [694, 82, 66, 22], [364, 722, 54, 34]],
    avg3: [[418, 81, 340, 22], [630, 55, 94, 26], [604, 129, 54, 34]],
  };
  const SAME = ["300 mm", "다이 10×10 mm", "엣지 제외 3 mm", "웨이퍼 07", "다이 616개"];

  Deck.scene({
    id: "h2-three",
    title: "습관 2 · 세 칸",
    bg: "#04050b",
    ink: "#ffffff",
    mood: 0.52,
    transition: "slide",
    beats: [
      { dur: 4.0, note: "궁금해서 실험을 했습니다. 빈 폴더 세 곳에서 새 세션을 열고, 「웨이퍼 맵 그려줘」 한 줄만 넣었습니다.\n세 번 다 그럴듯한 웨이퍼 맵이 나옵니다. 1분도 안 걸립니다." },
      { dur: 4.4, note: "그런데 자세히 보면… 300mm, 다이 10×10, 엣지 제외 3mm, 웨이퍼 07번, 다이 616개. 세 번이 다 똑같습니다.\n앞에서 말한 '가장 흔한 답'이 이겁니다. 빈칸을 남기면 AI는 평균으로 채웁니다." },
      { dur: 6.0, note: "그래서 습관 2번. 시키기 전에 세 칸을 채웁니다. 목표, 맥락, 제약.\n실제로 보낸 두 번째 메시지입니다. 목표: 랏 25장을 한눈에. 맥락: 나는 테스트 엔지니어, 아침 회의 큰 화면, 보는 사람은 개발자가 아님. 제약: HTML 하나, 더블클릭, PASS 초록, 수율 크게." },
      { dur: 3.0, note: "세 칸이 채워지면 '평균'이 아니라 '내 것'이 나옵니다. 특히 맥락 칸. AI가 가장 모르는 게 이겁니다." },
    ],
    create(ctx) {
      const { T, g } = ctx;
      const bg = V.bg(ctx);
      const habits = V.habits(ctx);
      const head = V.habitHead(ctx, 2);
      const ids = ["avg1", "avg2", "avg3"];
      const cards = ids.map((id) => V.card(ctx, id, { w: 600, host: `빈 폴더 ${id.slice(3)} · wafer_map.html` }));
      const marks = ids.map((id) => MARK[id].map(() => ctx.shape("rect", { stroke: "#5fe3c0", strokeAlpha: 1, line: 2.5, radius: 5, glow: 0.9, glowColor: "#5fe3c0", fill: "#5fe3c0", fillAlpha: 0.12 })));
      const ask = ctx.text("> 웨이퍼 맵 그려줘", { size: 40, weight: 600, family: "mono", color: V.C.me, align: "center", valign: "middle" });
      const askS = ctx.text("빈 폴더 세 곳, 새 세션 세 번, 같은 한 줄", { size: 26, weight: 400, color: "#b9bfe0", align: "center", valign: "middle" });
      const cap = ids.map((id, i) => { const a = Deck.session.avg[i]; return ctx.text(`${a.sec}초 · $${a.cost.toFixed(2)}`, { size: 22, weight: 500, family: "mono", color: "#9aa0c4", align: "center", valign: "middle" }); });
      const sameH = ctx.text("세 번 다 똑같은 평균", { size: 54, weight: 700, tracking: -0.03, color: "#ffffff", align: "center", valign: "middle" });
      const sameT = SAME.map((t) => ctx.text(t, { size: 28, weight: 600, color: "#06120f", align: "center", valign: "middle" }));
      const sameB = SAME.map(() => ctx.shape("rect", { fill: "#5fe3c0", fillAlpha: 1, radius: 22, glow: 0.6, glowColor: "#5fe3c0" }));
      // 세 칸: 실제 두 번째 프롬프트
      const P2 = V.turn("02").prompt;
      const part = (k) => (P2.match(new RegExp(`\\[${k}\\]\\s*([^\\[]+)`)) || [, ""])[1].trim().split("\n")[0];
      const BOX = [["목표", part("목표"), V.C.me], ["맥락", part("맥락"), V.C.amber], ["제약", part("제약"), V.C.ai]];
      const bx = BOX.map(([, , c]) => ctx.shape("rect", { fill: c, fillAlpha: 0.08, stroke: c, strokeAlpha: 0.85, line: 2, radius: 24, glow: 0.15, glowColor: c }));
      const bl = BOX.map(([k, , c]) => ctx.text(k, { size: 44, weight: 700, color: c, align: "left", valign: "middle" }));
      const bt = BOX.map(([, t]) => ctx.text(t, { size: 27, weight: 500, leading: 1.5, color: "#f1f2fa", align: "left", valign: "top", maxWidth: 470 }));
      const tail = ctx.text("+ \"바로 만들지 말고 먼저 3줄 계획을 보여 줘. 불분명한 게 있으면 질문부터 해줘.\"", { size: 27, weight: 500, color: "#d8cffc", align: "center", valign: "middle" });
      const tailS = ctx.text("(이 한 줄은 습관 3번)", { size: 22, weight: 400, color: "#8f96c2", align: "center", valign: "middle" });
      const beams = BOX.map(() => ctx.shape("line", { stroke: "#ffffff", strokeAlpha: 0.6, line: 2, glow: 0.6, glowColor: "#ffffff" }));
      const fin = ctx.text("빈칸이 없으면, 평균 대신 \"내 것\"이 나온다", { size: 56, weight: 600, tracking: -0.03, color: "#ffffff", align: "center", valign: "middle", shadow: { blur: 24, alpha: 0.6 } });
      return {
        async init() { await Promise.all(cards.map((c) => c.ready)); },
        render(s, hdr) {
          const a0 = s.at(0), a1 = s.at(1), a2 = s.at(2), a3 = s.at(3);
          bg.draw(hdr, s, { k: 1, hue: 0.45 });
          // 세 장
          const outC = prog(a2, 0, 0.7, ease.in2);
          const merge = prog(a1, 2.4, 1.2, ease.inOut3);
          ask.at(960, 150).show(prog(a0, 0, 0.8, ease.linear) * (1 - prog(a1, 2.0, 0.5)), { style: "type" });
          askS.at(960, 205).show(prog(a0, 0.8, 0.8) * (1 - prog(a1, 0, 0.5)), { style: "fade" });
          ids.forEach((id, i) => {
            const p = prog(a0, 0.6 + i * 0.45, 0.9, ease.out3);
            const x = lerp([330, 960, 1590][i], 960 + (i - 1) * 60, merge), y = lerp(560, 600 + (i - 1) * 20, merge) + (1 - p) * 60;
            const sc = lerp(1, 0.95, merge), rot = lerp((i - 1) * 0.03, (i - 1) * 0.06, merge);
            cards[i].center(x, y, sc, rot * 0).alpha(p * (1 - outC));
            cap[i].at(x, y + 230).show(prog(a0, 1.2 + i * 0.45, 0.6) * (1 - prog(a1, 0, 0.5)), { style: "fade" });
            s.cue("c" + i, a0 > 0.6 + i * 0.45, "whoosh", { vol: 0.04 });
            // 같은 값 표시
            MARK[id].forEach((m, j) => {
              const q = prog(a1, 0.3 + j * 0.45 + i * 0.12, 0.5, ease.out3) * (1 - merge) * (1 - outC);
              const [mx, my] = cards[i].map(x, y, sc, m[0], m[1], 1600, 1000);
              const [mx2, my2] = cards[i].map(x, y, sc, m[0] + m[2], m[1] + m[3], 1600, 1000);
              marks[i][j].rect(mx - 4, my - 3, mx2 - mx + 8, my2 - my + 6).alpha(q);
            });
          });
          for (let j = 0; j < 3; j++) s.cue("m" + j, a1 > 0.3 + j * 0.45, "blip", { note: 76 + j * 2, vol: 0.05 });
          sameH.at(960, 160).show(prog(a1, 2.6, 0.9, ease.linear) * (1 - outC), { style: "rise", stagger: 0.3 });
          let x0 = 960 - (SAME.length - 1) * 150;
          SAME.forEach((_, i) => {
            const q = prog(a1, 2.9 + i * 0.15, 0.5, ease.out3) * (1 - outC);
            const x = 960 + (i - 2) * 300, y = 930;
            sameB[i].center(x, y, 270 * ease.outBack(clamp(q)), 52).alpha(q);
            sameT[i].at(x, y + 1).show(q, { style: "fade" });
          });
          s.cue("same", a1 > 2.6, "stamp", { vol: 0.07 });
          // 세 칸
          head.draw(prog(a2, 0.2, 1.0, ease.linear), prog(a3, 0, 0.5));
          BOX.forEach((_, i) => {
            const q = prog(a2, 0.8 + i * 0.6, 0.8, ease.out3), x = 200 + i * 540, y = 330;
            const out = prog(a3, 0, 0.6);
            bx[i].rect(x, y + (1 - q) * 40, 500, 360).alpha(q * (1 - out * 0.4));
            bl[i].at(x + 34, y + 52 + (1 - q) * 40).show(q, { style: "fade" });
            bt[i].at(x + 34, y + 100 + (1 - q) * 40).show(prog(a2, 1.0 + i * 0.6, 1.4, ease.linear), { style: "fade", by: "word", stagger: 0.6 });
            beams[i].path([[x + 250, y + 360], [960, 790]], prog(a3, 0, 0.7, ease.out3)).alpha(prog(a3, 0, 0.3) * (1 - prog(a3, 1.6, 0.6)));
            s.cue("b" + i, a2 > 0.8 + i * 0.6, "pop", { note: 64 + i * 5, vol: 0.06 });
          });
          tail.at(960, 760).show(prog(a2, 3.0, 1.0, ease.linear) * (1 - prog(a3, 0, 0.5)), { style: "fade" });
          tailS.at(960, 806).show(prog(a2, 3.6, 0.8) * (1 - prog(a3, 0, 0.5)), { style: "fade" });
          fin.at(960, 830).show(prog(a3, 0.5, 1.0, ease.linear), { style: "rise", stagger: 0.3 });
          habits.draw(s, 1, 2, a2 >= 0 ? 1 : 0.7, prog(a3, 1.0, 1.0));
          s.cue("habit", a3 > 1.5, "chime", { note: 79, vol: 0.08 });
          return { bloom: 0.5, threshold: 0.8, knee: 0.6, exposure: 1.0, vignette: 0.4, grain: 0.035, contrast: 1.05, saturation: 1.05 };
        },
      };
    },
  });
})();

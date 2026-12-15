// 16 · 되돌아보기 — 실제로 든 것.
// 버전 아홉 장(v1 → 최종)이 회전목마처럼 돌고, 실제 합계가 올라온다:
// 말 18번 · 도구 156번 · 약 27분 · 약 $9 · 세션 3개 · 커밋 7개 · 내가 쓴 코드 0줄.
(() => {
  const { clamp, lerp, ease, prog } = Deck.util;
  const kit = Deck.kit, V = Deck.V;
  const VERS = [["v1", "첫 결과"], ["v2", "맵 크게"], ["v3", "색 구분"], ["v4", "3D 실험"], ["v5", "되돌림"], ["fixed", "버그 수정"], ["v8", "패턴 판정"], ["lot2", "한 줄 명령"], ["final", "최종"]];

  Deck.scene({
    id: "recap",
    title: "되돌아보기",
    bg: "#04050b",
    ink: "#ffffff",
    mood: 0.65,
    transition: "dissolve",
    beats: [
      { dur: 6.0, note: "여기까지가 웨이퍼 맵 뷰어가 만들어진 과정 전부입니다. 버전이 아홉 번 바뀌었습니다.\n첫 결과, 맵 키우기, 색, 3D 실험, 되돌리기, 버그 수정, 패턴 판정, 한 줄 명령, 그리고 최종." },
      { dur: 6.0, note: "실제로 든 것. 제가 보낸 메시지 18개. Claude가 도구를 156번 썼고, 다 합쳐 27분, 9달러쯤. 세션 3개, 커밋 7개.\n그리고 제가 직접 쓴 코드는 0줄입니다." },
      { dur: 3.4, note: "코드는 한 줄도 안 썼지만, 18번 정했습니다. 무엇을 만들지, 어디가 이상한지, 무엇이 맞는 기준인지.\n그게 바이브 코딩에서 사람이 하는 일입니다." },
    ],
    create(ctx) {
      const bg = V.bg(ctx);
      const habits = V.habits(ctx);
      const T = Deck.session.turns;
      const sum = T.reduce((a, t) => ({ sec: a.sec + t.sec, cost: a.cost + t.cost, tools: a.tools + t.tools.length }), { sec: 0, cost: 0, tools: 0 });
      const STATS = [
        [T.length, "번", "내가 보낸 말"],
        [sum.tools, "번", "Claude가 쓴 도구"],
        [Math.round(sum.sec / 60), "분", "걸린 시간 (합계)"],
        [sum.cost, "$", "든 비용 (합계)"],
        [new Set(T.map((t) => t.session)).size, "개", "세션"],
        [Deck.session.files.gitlog.length, "개", "커밋"],
      ];
      const cards = VERS.map(([id]) => V.card(ctx, id, { w: 560, ppu: 1 }));
      const caps = VERS.map(([, c], i) => ctx.text(`${i + 1} · ${c}`, { size: 24, weight: 600, color: "#ffffff", align: "center", valign: "middle", shadow: { blur: 10, alpha: 0.8 } }));
      const title = ctx.text("아홉 번 바뀌었다", { size: 54, weight: 700, tracking: -0.03, color: "#ffffff", align: "center", valign: "middle", shadow: { blur: 24, alpha: 0.5 } });
      const nums = STATS.map(() => ctx.text("0", { size: 96, weight: 300, tracking: -0.04, color: "#ffffff", align: "center", valign: "middle" }));
      const labs = STATS.map(([, , l]) => ctx.text(l, { size: 24, weight: 500, color: "#b9bfe0", align: "center", valign: "middle" }));
      const plate = ctx.shape("rect", { fill: "#05060d", fillAlpha: 0.72, radius: 28, stroke: "#ffffff", strokeAlpha: 0.08, line: 1.5 });
      const zero = ctx.text("0", { size: 220, weight: 200, tracking: -0.05, color: V.C.ai, align: "center", valign: "middle", shadow: { blur: 40, alpha: 0.5 } });
      const zeroL = ctx.text("내가 직접 쓴 코드 (줄)", { size: 30, weight: 600, color: V.C.ai, align: "center", valign: "middle" });
      const fin = ctx.text("코드는 0줄. 대신 18번 정했다.", { size: 64, weight: 700, tracking: -0.03, color: "#ffffff", align: "center", valign: "middle", shadow: { blur: 24, alpha: 0.6 } });
      const finS = ctx.text("무엇을 만들지 · 어디가 이상한지 · 무엇이 맞는 기준인지", { size: 30, weight: 500, color: "#d6dbf5", align: "center", valign: "middle" });
      return {
        async init() { await Promise.all(cards.map((c) => c.ready)); },
        render(s, hdr) {
          const a0 = s.at(0), a1 = s.at(1), a2 = s.at(2);
          bg.draw(hdr, s, { k: 1, hue: 0.5, grid: 0.6, floor: 900 });
          // 회전목마
          const n = VERS.length, rot = s.time * 0.22 + 1.2;
          const dim = 1 - 0.65 * prog(a1, 0, 0.8);
          const ent = prog(a0, 0, 1.6, ease.out3);
          VERS.forEach((_, i) => {
            const th = rot + (i / n) * Math.PI * 2;
            const z = Math.cos(th), x = 960 + Math.sin(th) * 760 * ent, y = 540 + z * 70 - (1 - ent) * 60;
            const sc = 0.55 + 0.45 * (z * 0.5 + 0.5);
            const front = z * 0.5 + 0.5;
            cards[i].mesh.renderOrder = 4 + front;
            cards[i].center(x, y, sc, Math.sin(th) * -0.05).alpha(ent * (0.25 + 0.75 * front) * dim * (1 - prog(a2, 0, 0.5)));
            caps[i].at(x, y + 200 * sc + 20).show(ent * clamp(front * 2 - 1) * (1 - prog(a1, 0, 0.5)), { style: "fade" });
          });
          title.at(960, 140).show(prog(a0, 0.6, 1.0, ease.linear) * (1 - prog(a1, 0, 0.5)), { style: "rise", stagger: 0.2 });
          s.cue("in", a0 > 0, "whoosh", { vol: 0.06 });
          // 숫자
          const pk = prog(a1, 0.1, 0.6, ease.out3) * (1 - prog(a2, 0, 0.5));
          plate.center(960, 560, 1640, 840).alpha(pk);
          STATS.forEach(([v, u], i) => {
            const c = i % 3, r = Math.floor(i / 3), x = 520 + c * 440, y = 300 + r * 230;
            const q = prog(a1, 0.3 + i * 0.25, 1.4);
            const val = u === "$" ? "$" + (v * (1 - Math.pow(1 - clamp(q), 3))).toFixed(2) : kit.num(kit.count(v, q)) + u;
            nums[i].set(val).at(x, y).show(prog(a1, 0.3 + i * 0.25, 0.4) * (1 - prog(a2, 0, 0.5)), { style: "fade" });
            labs[i].at(x, y + 74).show(prog(a1, 0.5 + i * 0.25, 0.4) * (1 - prog(a2, 0, 0.5)), { style: "fade" });
            s.ticks("n" + i, Math.floor(clamp(q) * 12), "tick");
          });
          const zk = prog(a1, 2.6, 0.8, ease.out3) * (1 - prog(a2, 0, 0.5));
          zero.at(960, 770).show(zk, { style: "pop" }); zero.scale = 0.5 + 0.5 * zk;
          zeroL.at(960, 900).show(prog(a1, 3.0, 0.6) * (1 - prog(a2, 0, 0.5)), { style: "fade" });
          s.cue("zero", a1 > 2.6, "impact", { vol: 0.1 });
          fin.at(960, 480).show(prog(a2, 0.3, 1.0, ease.linear), { style: "rise", stagger: 0.25 });
          finS.at(960, 580).show(prog(a2, 1.0, 0.8), { style: "fade" });
          habits.draw(s, 9, 0, 0.5 * (1 - prog(a1, 0, 0.5)) + 0.5 * prog(a2, 0, 0.5));
          return { bloom: 0.55, threshold: 0.78, knee: 0.6, exposure: 1.0, vignette: 0.45, grain: 0.035, contrast: 1.05, saturation: 1.05 };
        },
      };
    },
  });
})();

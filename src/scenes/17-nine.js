// 17 · 흐름 정리 — 예제(웨이퍼 맵 뷰어)를 걷어 내고 흐름만 남긴다.
// 9단계 흐름도 + 네 묶음 한 줄 요약. 강조가 1단계부터 9단계까지 한 바퀴 돈다.
(() => {
  const { clamp, lerp, ease, prog } = Deck.util;
  const kit = Deck.kit, V = Deck.V;
  const SUM = [
    ["시작하기", "데이터 경계를 정하고, 빈칸 없이 시키고, 계획부터 받는다"],
    ["만들기", "한 번에 하나씩 콕 집어 고치고, 잘 되면 바로 저장"],
    ["믿기", "정답을 아는 값을 심고, 화면과 숫자로 받는다"],
    ["키우기", "기억은 파일로, 반복은 스킬로, 기준은 내가"],
  ];

  Deck.scene({
    id: "nine",
    title: "흐름 정리",
    bg: "#04050b",
    ink: "#ffffff",
    mood: 0.6,
    transition: "fade",
    beats: [
      { dur: 6.4, note: "웨이퍼를 걷어 내면 이 흐름만 남습니다.\n시작하기, 만들기, 믿기, 키우기. 아홉 단계.\n도구가 Claude Code든 다른 것이든, 만드는 게 웨이퍼 맵이든 보고서 자동화든 흐름은 같습니다." },
      { dur: 4.6, note: "이 장은 사진 찍어 두셔도 좋습니다. 다 외울 필요는 없습니다.\n막히면 지금 몇 단계에 있는지만 보시면 됩니다. 결과가 평균 같으면 2단계로, 고쳐도 고쳐도 엉뚱하면 3단계로, 불안하면 6단계로 돌아가면 됩니다." },
    ],
    create(ctx) {
      const bg = V.bg(ctx);
      const flow = V.flow(ctx, { y: 430 });
      const head = ctx.text("예제를 걷어 내면, 흐름만 남는다", { size: 52, weight: 700, tracking: -0.03, color: "#ffffff", align: "center", valign: "middle" });
      const box = SUM.map(() => ctx.shape("rect", { fill: "#0f1324", fillAlpha: 0.9, stroke: V.C.me, strokeAlpha: 0.4, line: 1.5, radius: 20 }));
      const bt = SUM.map(([t]) => ctx.text(t, { size: 30, weight: 700, color: V.C.me, align: "left", valign: "middle" }));
      const bs = SUM.map(([, t]) => ctx.text(t, { size: 24, weight: 500, leading: 1.45, color: "#e3e6f5", align: "left", valign: "top", maxWidth: 360 }));
      const back = ctx.text("막히면, 지금 몇 단계인지부터", { size: 32, weight: 600, color: V.C.amber, align: "center", valign: "middle" });
      return {
        render(s, hdr) {
          const a0 = s.at(0), a1 = s.at(1);
          bg.draw(hdr, s, { k: 1, hue: 0.5, grid: 0.5 });
          head.at(960, 120).show(prog(a0, 0, 1.0, ease.linear), { style: "rise", stagger: 0.2 });
          const p = prog(a0, 0.4, 2.6, ease.inOut2);
          const hi = a1 >= 0 ? 1 + (Math.floor(a1 * 2.2) % 9) : 0;
          flow.draw(s, { p, hi, y: 430 });
          for (let k = 1; k <= 9; k++) s.cue("n" + k, p * 9.4 > k - 1, "pop", { note: 60 + k * 2, vol: 0.045 });
          SUM.forEach((_, i) => {
            const q = prog(a0, 3.0 + i * 0.35, 0.6, ease.out3), x = 120 + i * 430;
            box[i].rect(x, 720 + (1 - q) * 20, 400, 210).alpha(q);
            bt[i].at(x + 28, 765 + (1 - q) * 20).show(q, { style: "fade" });
            bs[i].at(x + 28, 805 + (1 - q) * 20).show(q, { style: "fade" });
          });
          back.at(960, 1010).show(prog(a1, 0.6, 0.6), { style: "fade" });
          return { bloom: 0.45, threshold: 0.8, knee: 0.6, exposure: 1.0, vignette: 0.42, grain: 0.035, contrast: 1.05, saturation: 1.05 };
        },
      };
    },
  });
})();

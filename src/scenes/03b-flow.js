// 03b · 흐름 지도 — 오늘 보여 줄 바이브 코딩의 흐름 9단계(시작하기 · 만들기 · 믿기 · 키우기).
// 웨이퍼 맵 뷰어는 이 흐름을 처음부터 끝까지 한 번 돈 "예제"다. 실습은 없고, 흐름만 가져간다.
(() => {
  const { clamp, lerp, ease, prog } = Deck.util;
  const kit = Deck.kit, V = Deck.V;

  Deck.scene({
    id: "flow",
    title: "흐름 지도",
    bg: "#04050b",
    ink: "#ffffff",
    mood: 0.55,
    transition: "fade",
    beats: [
      { dur: 6.0, note: "그래서 오늘은 이 흐름을 보여 드리겠습니다. 바이브 코딩 한 번이 처음부터 끝까지 어떻게 흘러가는지, 9단계입니다.\n시작하기: 데이터 경계를 정하고, 세 칸으로 시키고, 계획부터 받습니다.\n만들기: 콕 집어 고치고, 잘 되면 커밋. 믿기: 증거로 확인. 키우기: 파일로 이어 가고, 규칙과 스킬로 굳히고, 내 기준을 넣습니다." },
      { dur: 4.6, note: "예제는 웨이퍼 맵 뷰어 하나입니다. 빈 폴더에서 시작해서 팀에 공유하기까지, 이 흐름을 한 바퀴 실제로 돈 기록입니다.\n반도체가 아니어도 됩니다. 웨이퍼 자리에 여러분이 매일 보는 표를 넣어서 들으시면 됩니다." },
      { dur: 3.4, note: "오늘 따라 하실 건 없습니다. 노트북은 덮으셔도 됩니다. 흐름만 가져가세요." },
    ],
    create(ctx) {
      const bg = V.bg(ctx);
      const flow = V.flow(ctx, { y: 470 });
      const kick = ctx.text("오늘의 지도", { size: 24, weight: 600, family: "mono", color: V.C.ai, align: "center", valign: "middle", tracking: 0.08 });
      const head = ctx.text("바이브 코딩의 흐름, 9단계", { size: 64, weight: 700, tracking: -0.035, color: "#ffffff", align: "center", valign: "middle" });
      const card = V.card(ctx, "final", { w: 620, host: "예제 · wafer_viewer.html", glow: "rgba(95,227,192,.4)" });
      const ex = ctx.text("예제: 웨이퍼 맵 뷰어", { size: 40, weight: 700, color: "#ffffff", align: "left", valign: "middle" });
      const exS = ["빈 폴더에서 팀 공유까지, 흐름 한 바퀴", "실제 기록 · 내가 보낸 말 18번 · 세션 3개", "웨이퍼 자리에 내가 매일 보는 표를 넣어 읽기"].map((t) => ctx.text(t, { size: 26, weight: 500, color: "#c3c8e6", align: "left", valign: "middle" }));
      const no = ctx.text("따라 하실 건 없습니다. 흐름만 가져가세요.", { size: 50, weight: 700, tracking: -0.03, color: "#ffffff", align: "center", valign: "middle", shadow: { blur: 24, alpha: 0.6 } });
      return {
        async init() { await card.ready; },
        render(s, hdr) {
          const a0 = s.at(0), a1 = s.at(1), a2 = s.at(2);
          bg.draw(hdr, s, { k: 1, hue: 0.5, grid: 0.6 });
          kick.at(960, 110).show(prog(a0, 0, 0.6), { style: "fade" });
          head.at(960, 175).show(prog(a0, 0.1, 1.0, ease.linear), { style: "rise", stagger: 0.2 });
          const p = prog(a0, 0.6, 4.4, ease.inOut2);
          flow.draw(s, { p, y: 470 });
          for (let k = 1; k <= 9; k++) s.cue("n" + k, p * 9.4 > k - 1, "pop", { note: 60 + k * 2, vol: 0.045 });
          // 예제
          const ck = prog(a1, 0.1, 0.8, ease.out3) * (1 - prog(a2, 0, 0.5));
          card.center(1260, 840 + (1 - ck) * 40, 0.62, 0.01).alpha(ck);
          ex.at(240, 760).show(prog(a1, 0.3, 0.7) * (1 - prog(a2, 0, 0.5)), { style: "fade" });
          exS.forEach((t, i) => t.at(240, 822 + i * 46).show(prog(a1, 0.7 + i * 0.3, 0.5) * (1 - prog(a2, 0, 0.5)), { style: "fade" }));
          s.cue("ex", a1 > 0.1, "whoosh", { vol: 0.05 });
          no.at(960, 850).show(prog(a2, 0.3, 1.0, ease.linear), { style: "rise", stagger: 0.25 });
          return { bloom: 0.5, threshold: 0.8, knee: 0.6, exposure: 1.0, vignette: 0.42, grain: 0.035, contrast: 1.05, saturation: 1.05 };
        },
      };
    },
  });
})();

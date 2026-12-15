// 21 · 끝 — QR 세 개(발표 자료 · 오늘 만든 뷰어 · 질문) → 감사합니다 · 출처.
// 뒤에는 W12(스크래치) 웨이퍼가 천천히 돈다.
(() => {
  const { clamp, lerp, ease, prog } = Deck.util;
  const kit = Deck.kit, V = Deck.V;

  Deck.scene({
    id: "end",
    title: "끝",
    bg: "#04050b",
    ink: "#ffffff",
    mood: 0.7,
    transition: "dissolve",
    hud: false,
    beats: [
      { dur: 3.4, note: "그래서, 어떻게 하는데요? 에 대한 제 답은 이것입니다. 말로 하되, 아홉 가지 습관으로.\n오늘 밤, 하나만 만들어 보세요." },
      { dur: 3.4, note: "발표 자료는 왼쪽, 오늘 만든 웨이퍼 맵 뷰어는 가운데, 질문은 오른쪽 QR로 받겠습니다.\n좋아요 많이 받은 질문부터 답하겠습니다." },
      { dur: 3.0, note: "들어 주셔서 감사합니다." },
    ],
    create(ctx) {
      const { T, g } = ctx;
      const bg = V.bg(ctx);
      const sc = new T.Scene(), cam = ctx.camera(32);
      const wf = V.wafer(V.waferIndex("lot1", 12)); sc.add(wf);
      wf.u.uFail.value = 0.8; wf.u.uDieScale.value = 1;
      const U = Deck.data.URL;
      const big = ctx.text("오늘 밤, 하나만 만들어 보세요", { size: 100, weight: 300, tracking: -0.045, color: "#ffffff", align: "center", valign: "middle", shadow: { blur: 30, alpha: 0.4 } });
      const Q = [[U.hub, "발표 자료 · 세미나"], [U.wafer, "오늘 만든 웨이퍼 맵 뷰어"], [U.live, "질문 · 실시간 Q&A"]];
      const qr = Q.map(([u]) => kit.qr(ctx, u, 250));
      const ql = Q.map(([, l]) => ctx.text(l, { size: 28, weight: 700, color: "#ffffff", align: "center", valign: "middle" }));
      const qu = Q.map(([u]) => ctx.text(u.replace(/^https:\/\//, "").replace(/\/$/, ""), { size: 20, weight: 500, family: "mono", color: "#bff3e4", align: "center", valign: "middle" }));
      const thanks = ctx.text("감사합니다", { size: 72, weight: 300, tracking: -0.03, color: "#ffffff", align: "center", valign: "middle" });
      const who = ctx.text("김의윤 (DSDN Edwin)", { size: 26, weight: 500, color: "#c3c8e6", align: "center", valign: "middle" });
      const credit = ctx.text("형식 영감: ‘The Last Boring Slide’ (claude.ai 공개 아티팩트)  ·  글꼴: Pretendard, Geist Mono (SIL OFL 1.1)  ·  three.js (MIT)  ·  웨이퍼 데이터는 모두 연습용 가짜 데이터  ·  이 발표는 바이브 코딩으로 만들었습니다", { size: 18, weight: 400, color: "#aab0d0", align: "center", valign: "middle" });
      return {
        async init() { qr.forEach((q) => q.redraw("q")); },
        render(s, hdr) {
          const a0 = s.at(0), a1 = s.at(1), a2 = s.at(2);
          bg.draw(hdr, s, { k: 1, hue: 0.5, grid: 0.5 });
          // 뒤의 웨이퍼
          const wk = prog(a0, 0, 2.0, ease.out2);
          wf.position.set(0, -4.6, -6); wf.scale.setScalar(6.0);
          wf.rotation.set(-1.15, 0, s.time * 0.04);
          wf.u.uA.value = wk * 0.18 * (1 - 0.5 * prog(a2, 0, 0.8)); wf.u.uSweep.value = lerp(0, 1.05, prog(a0, 0, 3.0, ease.linear)); wf.u.uLineK.value = 0.7 * wk;
          cam.position.set(0, 0, 14); cam.lookAt(0, 0, 0);
          wf.sync(s, cam); ctx.draw(sc, cam, hdr);
          const up = prog(a1, 0, 0.9, ease.inOut3);
          big.at(960, lerp(500, 150, up)); big.scale = lerp(1, 0.62, up);
          big.show(prog(a0, 0.3, 1.4, ease.linear), { style: "blur", stagger: 0.3 });
          Q.forEach((_, i) => {
            const q = prog(a1, 0.3 + i * 0.25, 0.8, ease.out3), x = 960 + (i - 1) * 520;
            qr[i].center(x, 450 + (1 - q) * 30, 1).alpha(q);
            ql[i].at(x, 615).show(q, { style: "fade" });
            qu[i].at(x, 655).show(q, { style: "fade" });
            s.cue("q" + i, a1 > 0.3 + i * 0.25, "ding", { note: 76 + i * 3, vol: 0.06 });
          });
          thanks.at(960, 810).show(prog(a2, 0.2, 1.0, ease.linear), { style: "rise", stagger: 0.3 });
          who.at(960, 880).show(prog(a2, 0.6, 0.8), { style: "fade" });
          credit.at(960, 1030).show(prog(a2, 0.9, 1.0, ease.linear), { style: "fade" });
          s.cue("big", a0 > 0.3, "swell", { vol: 0.08 });
          s.cue("thx", a2 > 0.2, "chime", { note: 72, vol: 0.08 });
          return { bloom: 0.5, threshold: 0.8, knee: 0.6, exposure: 1.0, vignette: 0.4, grain: 0.035, contrast: 1.05, saturation: 1.1 };
        },
      };
    },
  });
})();

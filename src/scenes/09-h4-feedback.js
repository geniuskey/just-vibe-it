// 09 · 습관 4 — 한 방은 없다: 좌표 + 증상 + 원하는 상태, 한 번에 하나.
// 실제 피드백 두 번: ① 캡처를 붙여 "맵이 숫자보다 작다" → v2  ② "Short와 Speed가 같은 빨강" → v3(갈색)
(() => {
  const { clamp, lerp, ease, prog } = Deck.util;
  const kit = Deck.kit, V = Deck.V;

  Deck.scene({
    id: "h4-feedback",
    title: "습관 4 · 콕 집어 하나씩",
    bg: "#04050b",
    ink: "#ffffff",
    mood: 0.55,
    transition: "slide",
    beats: [
      { dur: 5.6, note: "첫 결과가 한 번에 마음에 드는 일은 없습니다. 습관 4번, 콕 집어서 하나씩.\n저는 화면을 캡처해서 붙이고 이렇게 썼습니다. '첫 화면, 칸마다(좌표) 수율 숫자가 맵보다 커서 뒤쪽에서는 패턴이 안 보여(증상). 맵을 꽉 차게, 숫자는 작게(원하는 상태). 다른 건 그대로.'" },
      { dur: 3.6, note: "39초 뒤. 맵이 칸을 채우고 숫자가 작아졌습니다. 그리고 측정해서 알려 줍니다. 지름 148px에서 164px, 11%밖에 안 커졌다고. 더 키우려면 배치를 바꿔야 한다고 선택지도 줍니다." },
      { dur: 5.2, note: "두 번째 피드백은 색. '작은 맵에서 Short와 Speed가 같은 빨강으로 보여. W18이 어떤 빈인지 회의 때 헷갈릴 거야.'\n이유까지 말하면 AI가 기준을 압니다. Speed가 갈색이 됐고, 색 차이를 숫자로 다시 검증해서 16.2에서 21.8로 벌렸다고 보고합니다." },
      { dur: 3.0, note: "'다 별로야, 다시 해줘'는 슬롯머신입니다. 좌표, 증상, 원하는 상태. 한 번에 하나." },
    ],
    create(ctx) {
      const { T, g } = ctx;
      const bg = V.bg(ctx);
      const habits = V.habits(ctx);
      const head = V.habitHead(ctx, 4, { y: 132 });
      const v1 = V.card(ctx, "v1", { w: 1120 }), v2 = V.card(ctx, "v2", { w: 1120 }), v3d = V.card(ctx, "v3d", { w: 1120 });
      const f1 = V.turn("04"), f2 = V.turn("05");
      const chip = ctx.text("[이미지 #1] v1-첫화면.png", { size: 22, weight: 600, family: "mono", color: "#e7dcff", align: "left", valign: "middle" });
      const chipB = ctx.shape("rect", { fill: "#b69cff", fillAlpha: 0.22, radius: 8 });
      const pb1 = V.bubble(ctx, f1.prompt, "me", { w: 640, size: 26, label: "나" });
      const pb2 = V.bubble(ctx, f2.prompt, "me", { w: 640, size: 26, label: "나" });
      const ring = ctx.shape("circle", { fill: null, stroke: "#5fe3c0", strokeAlpha: 1, line: 3.5 });
      const box = ctx.shape("rect", { fill: null, stroke: "#ff5d6c", strokeAlpha: 1, line: 3, radius: 8 });
      const PARTS = [["좌표", "첫 화면, 칸마다", "#5fe3c0"], ["증상", "숫자가 맵보다 커서 뒤에선 패턴이 안 보임", "#ff8f99"], ["원하는 상태", "맵은 칸 높이 가득, 숫자는 작게", "#b69cff"]];
      const pk = PARTS.map(([k, , c]) => ctx.text(k, { size: 26, weight: 700, color: c, align: "left", valign: "middle" }));
      const pv = PARTS.map(([, v]) => ctx.text(v, { size: 26, weight: 500, color: "#ffffff", align: "left", valign: "middle" }));
      const plus = [0, 1].map(() => ctx.text("+", { size: 34, weight: 300, color: "#8f96c2", align: "center", valign: "middle" }));
      const res1 = ctx.text(`${f1.sec}초 뒤 · v2 · 맵 지름 148px → 164px (실측)`, { size: 26, weight: 600, family: "mono", color: V.C.ai, align: "left", valign: "middle" });
      const res1Bg = ctx.shape("rect", { fill: "#06120f", fillAlpha: 0.92, stroke: "#5fe3c0", strokeAlpha: 0.7, line: 1.5, radius: 32 });
      const sw = [["3 Short", "#ec4647"], ["7 Speed (전)", "#a8201a"], ["7 Speed (후)", "#883300"]];
      const swB = sw.map(([, c]) => ctx.shape("rect", { fill: c, fillAlpha: 1, radius: 10 }));
      const swT = sw.map(([t]) => ctx.text(t, { size: 22, weight: 600, color: "#ffffff", align: "center", valign: "middle" }));
      const de = ctx.text("색 차이(ΔE) 16.2 → 21.8 · 검증 스크립트로 다시 측정", { size: 24, weight: 500, color: "#cfd3ee", align: "left", valign: "middle" });
      const fin = ctx.text("좌표 + 증상 + 원하는 상태, 한 번에 하나", { size: 58, weight: 700, tracking: -0.03, color: "#ffffff", align: "center", valign: "middle", shadow: { blur: 24, alpha: 0.6 } });
      const slot = ctx.text("\"다 별로야, 다시 해줘\" = 슬롯머신", { size: 30, weight: 500, color: "#aeb4d8", align: "center", valign: "middle" });
      return {
        async init() { await Promise.all([v1.ready, v2.ready, v3d.ready]); },
        render(s, hdr) {
          const a0 = s.at(0), a1 = s.at(1), a2 = s.at(2), a3 = s.at(3);
          bg.draw(hdr, s, { k: 1, hue: 0.5 });
          // 카드 위치: 0~1은 왼쪽, 2는 W18 상세
          const ck = prog(a0, 0.4, 0.9, ease.out3);
          const zoom = prog(a1, 0.1, 1.2, ease.inOut3) * (1 - prog(a1, 2.4, 0.9, ease.inOut3));
          const cx = lerp(690, 1010, zoom), cy = lerp(580, 760, zoom), sc = lerp(1, 1.75, zoom);
          const out2 = prog(a2, 0, 0.6, ease.in2);
          head.draw(prog(a0, 0, 1.0, ease.linear), zoom + prog(a3, 0, 0.5));
          const swap = prog(a1, 0.1, 0.9);
          v1.center(cx, cy + (1 - ck) * 50, sc).alpha(ck * (1 - swap) * (1 - out2));
          v2.center(cx, cy, sc).alpha(swap * (1 - out2) * (1 - prog(a3, 0, 0.5)));
          // 표시: W03 칸(원본 1920×1080 기준 맵 중심 862,235 · 숫자 955~1105)
          const mk = prog(a0, 2.0, 0.6, ease.out3) * (1 - swap);
          const [rx, ry] = v1.map(cx, cy, sc, 862, 235), rr = 80 * (v1.cw / 1920) * sc;
          ring.circle(rx, ry, rr * ease.outBack(clamp(mk))).alpha(mk);
          const [bx0, by0] = v1.map(cx, cy, sc, 948, 208), [bx1, by1] = v1.map(cx, cy, sc, 1108, 270);
          box.rect(bx0, by0, (bx1 - bx0), (by1 - by0)).alpha(prog(a0, 2.5, 0.5) * (1 - swap));
          // 내 메시지
          const bk = prog(a0, 0.8, 0.7, ease.out3) * (1 - prog(a1, 0, 0.5));
          chipB.rect(1310, 250, 330, 40).alpha(bk); chip.at(1326, 271).show(bk, { style: "fade" });
          pb1.center(1560, 470 + (1 - bk) * 30, 1).alpha(bk);
          // 공식
          const fk = prog(a0, 3.2, 0.8, ease.out3) * (1 - prog(a1, 0, 0.5));
          let x = 150;
          PARTS.forEach((_, i) => {
            const q = prog(a0, 3.2 + i * 0.5, 0.6, ease.out3) * (fk > 0 ? 1 : 0) * (1 - prog(a1, 0, 0.5));
            pk[i].at(x, 950).show(q, { style: "fade" }); const w1 = pk[i].width || 80;
            pv[i].at(x + w1 + 14, 950).show(q, { style: "fade" }); const w2 = pv[i].width || 300;
            x += w1 + w2 + 40;
            if (i < 2) plus[i].at(x - 22, 950).show(q, { style: "fade" });
            x += 10;
            s.cue("pt" + i, a0 > 3.2 + i * 0.5, "tock", { vol: 0.05 });
          });
          res1Bg.center(960, 110, (res1.width || 900) + 60, 64).alpha(prog(a1, 1.0, 0.5) * zoom);
          res1.at(960 - (res1.width || 900) / 2, 111).show(prog(a1, 1.0, 0.5) * zoom, { style: "fade" });
          s.cue("v2", a1 > 0.1, "whoosh", { vol: 0.06 });
          // 두 번째: 색
          const ck2 = prog(a2, 0.5, 0.9, ease.out3);
          v3d.center(700, 600 + (1 - ck2) * 50, 1).alpha(ck2 * (1 - prog(a3, 0, 0.6)));
          const b2 = prog(a2, 0.2, 0.7, ease.out3) * (1 - prog(a3, 0, 0.5));
          pb2.center(1560, 420 + (1 - b2) * 30, 1).alpha(b2);
          sw.forEach((_, i) => {
            const q = prog(a2, 2.0 + i * 0.4, 0.5, ease.out3) * (1 - prog(a3, 0, 0.5));
            const xx = 1330 + i * 160, yy = 760;
            swB[i].center(xx, yy, 130 * ease.outBack(clamp(q)), 64).alpha(q * (i === 1 ? 0.55 : 1));
            swT[i].at(xx, yy + 58).show(q, { style: "fade" });
          });
          de.at(1270, 880).show(prog(a2, 3.2, 0.8) * (1 - prog(a3, 0, 0.5)), { style: "fade" });
          s.cue("col", a2 > 2.0, "pop", { note: 70, vol: 0.06 });
          fin.at(960, 470).show(prog(a3, 0.3, 1.0, ease.linear), { style: "rise", stagger: 0.25 });
          slot.at(960, 570).show(prog(a3, 1.0, 0.8), { style: "fade" });
          habits.draw(s, 3, 4, 1 - zoom, prog(a3, 1.4, 1.0));
          s.cue("habit", a3 > 1.9, "chime", { note: 79, vol: 0.08 });
          return { bloom: 0.45, threshold: 0.8, knee: 0.6, exposure: 1.0, vignette: 0.4, grain: 0.035, contrast: 1.05, saturation: 1.05 };
        },
      };
    },
  });
})();

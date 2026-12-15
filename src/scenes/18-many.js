// 18 · 이것저것 — 이 습관들로 퇴근 후에 만든 것들.
// 앞 발표(just-build-it)의 실제 프로젝트 이름들이 3D 구 위에 떠서 돌고, 실제 숫자(프로젝트 70개 · 커밋 4,816개 · 2025년 8월부터)가 올라온다.
(() => {
  const { clamp, lerp, ease, prog } = Deck.util;
  const kit = Deck.kit, V = Deck.V;

  Deck.scene({
    id: "many",
    title: "이것저것",
    bg: "#04050b",
    ink: "#ffffff",
    mood: 0.75,
    transition: "iris",
    beats: [
      { dur: 5.4, note: "저는 이 아홉 가지를 웨이퍼 맵에만 쓰지 않았습니다. 앞 발표에서 보여 드린 것들, 전부 같은 방식으로 만들었습니다." },
      { dur: 4.8, note: "2025년 8월부터 프로젝트 70개, 커밋 4,816개. 대부분 퇴근하고 나서입니다.\n( 개인 이야기: 가장 아끼는 프로젝트 하나와 그 이유 )" },
      { dur: 3.4, note: "전부 처음엔 말 한 줄이었습니다. '이거 귀찮은데, 만들어 볼까?'" },
    ],
    create(ctx) {
      const bg = V.bg(ctx);
      const B = Deck.data.BEFORE, NAMES = Deck.data.NAMES;
      const n = NAMES.length;
      const COLS = [V.C.ai, V.C.me, "#ffffff", V.C.amber];
      const tags = NAMES.map((t, i) => ctx.text(t, { size: 34, weight: 600, color: COLS[i % 4], align: "center", valign: "middle", shadow: { blur: 12, alpha: 0.6 } }));
      // 피보나치 구
      const P = NAMES.map((_, i) => { const y = 1 - (i + 0.5) / n * 2, r = Math.sqrt(1 - y * y), th = i * 2.39996; return [Math.cos(th) * r, y, Math.sin(th) * r]; });
      const lead = ctx.text("같은 아홉 가지로, 퇴근 후에", { size: 30, weight: 500, color: "#c3c8e6", align: "center", valign: "middle" });
      const STATS = [[B.projects, "개", "프로젝트"], [B.commits, "개", "커밋"]];
      const nums = STATS.map(() => ctx.text("0", { size: 140, weight: 300, tracking: -0.04, color: "#ffffff", align: "center", valign: "middle", shadow: { blur: 30, alpha: 0.6 } }));
      const labs = STATS.map(([, , l]) => ctx.text(l, { size: 30, weight: 600, color: V.C.ai, align: "center", valign: "middle" }));
      const since = ctx.text(`${B.since.replace("-", "년 ").replace(/^(\d+년 )0?(\d+)$/, "$1$2")}월부터`, { size: 30, weight: 500, color: "#c3c8e6", align: "center", valign: "middle" });
      const veil = ctx.shape("circle", { fill: "#05060d", fillAlpha: 0.7 });
      const fin = ctx.text("전부, 말 한 줄로 시작했다", { size: 72, weight: 700, tracking: -0.03, color: "#ffffff", align: "center", valign: "middle", shadow: { blur: 30, alpha: 0.6 } });
      return {
        render(s, hdr) {
          const a0 = s.at(0), a1 = s.at(1), a2 = s.at(2);
          bg.draw(hdr, s, { k: 1, hue: 0.5 });
          const ent = prog(a0, 0, 2.2, ease.out3);
          const ry = s.time * 0.18, rx = 0.32 + Math.sin(s.time * 0.1) * 0.08;
          const R = lerp(160, 430, ent) * (1 + 0.25 * prog(a2, 0, 1.2, ease.inOut2));
          const fade = 1 - 0.55 * prog(a1, 0, 0.8) - 0.3 * prog(a2, 0, 0.8);
          P.forEach(([x0, y0, z0], i) => {
            const x1 = x0 * Math.cos(ry) + z0 * Math.sin(ry), z1 = -x0 * Math.sin(ry) + z0 * Math.cos(ry);
            const y2 = y0 * Math.cos(rx) - z1 * Math.sin(rx), z2 = y0 * Math.sin(rx) + z1 * Math.cos(rx);
            const persp = 1 / (1.9 - z2 * 0.6);
            const X = 960 + x1 * R * 1.55 * persp * 1.4, Y = 520 + y2 * R * persp * 1.4;
            const depth = z2 * 0.5 + 0.5;
            tags[i].scale = (0.45 + 0.75 * depth) * persp * 1.5;
            tags[i].at(X, Y).show(prog(a0, 0.2 + (i % 18) * 0.06, 0.8) * (0.18 + 0.82 * depth) * fade, { style: "fade" });
          });
          s.cue("in", a0 > 0.2, "swell", { vol: 0.07 });
          lead.at(960, 120).show(prog(a0, 1.2, 0.8) * (1 - prog(a2, 0, 0.5)), { style: "fade" });
          // 숫자
          const vk = prog(a1, 0, 0.7) * (1 - prog(a2, 0, 0.5));
          veil.circle(960, 520, 560).alpha(vk * 0.9);
          STATS.forEach(([v, u], i) => {
            const q = prog(a1, 0.2 + i * 0.4, 1.6);
            const x = 960 + (i ? 230 : -260);
            nums[i].set(kit.num(kit.count(v, q)) + u).at(x, 470).show(prog(a1, 0.2 + i * 0.4, 0.4) * (1 - prog(a2, 0, 0.5)), { style: "fade" });
            labs[i].at(x, 580).show(prog(a1, 0.5 + i * 0.4, 0.4) * (1 - prog(a2, 0, 0.5)), { style: "fade" });
            s.ticks("n" + i, Math.floor(clamp(q) * 14), "tick");
          });
          since.at(960, 670).show(prog(a1, 1.4, 0.6) * (1 - prog(a2, 0, 0.5)), { style: "fade" });
          fin.at(960, 520).show(prog(a2, 0.3, 1.0, ease.linear), { style: "blur", stagger: 0.25 });
          return { bloom: 0.6, threshold: 0.72, knee: 0.6, exposure: 1.0, vignette: 0.45, grain: 0.035, contrast: 1.05, saturation: 1.1 };
        },
      };
    },
  });
})();

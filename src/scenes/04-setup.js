// 04 · 준비물 — 터미널 하나, 빈 폴더 하나, Claude Code. 빈 폴더에서 claude를 부르는 순간 화면이 깨어난다.
(() => {
  const { clamp, lerp, ease, prog } = Deck.util;
  const kit = Deck.kit, V = Deck.V;

  Deck.scene({
    id: "setup",
    title: "준비물",
    bg: "#04050b",
    ink: "#ffffff",
    mood: 0.45,
    transition: "wipe",
    beats: [
      { dur: 3.2, note: "준비물은 셋입니다. 터미널, 빈 폴더, 그리고 Claude Code.\n오늘 화면은 Claude Code 기준이지만, 회사에서는 회사가 허용한 도구와 계정이 먼저입니다." },
      { dur: 4.6, note: "폴더를 하나 만들고, 그 안에서 claude라고 치면 끝입니다. 설치는 한 줄이고요(사내 설치는 사내 안내를 따르세요).\n지금 이 폴더는 정말 비어 있습니다. 파일 0개에서 시작합니다." },
      { dur: 2.6, note: "여기서부터는 말로 합니다. 첫마디가 중요합니다." },
    ],
    create(ctx) {
      const { T, g } = ctx;
      const bg = V.bg(ctx);
      const term = V.term(ctx, { w: 1100, h: 560, title: "~ — zsh", size: 24 });
      term.set([
        { k: "sh", t: "mkdir wafer-viewer && cd wafer-viewer" },
        { k: "sh", t: "ls -a", pause: 0.1 },
        { k: "pre", t: ".   ..", col: "#8d93b8" },
        { k: "sys", t: "(빈 폴더. 파일 0개)" },
        { k: "gap" },
        { k: "sh", t: "claude", pause: 0.3 },
        { k: "gap" },
        { k: "sys", t: "✻ Claude Code — ~/wafer-viewer", col: "#5fe3c0" },
        { k: "sys", t: "  무엇을 만들까요?", col: "#9fe8d2" },
      ]);
      const ITEMS = [["터미널", "macOS 터미널 · Windows Terminal"], ["빈 폴더", "프로젝트 하나 = 폴더 하나"], ["Claude Code", "회사에서는 회사가 허용한 도구로"]];
      const it = ITEMS.map(([a]) => ctx.text(a, { size: 40, weight: 600, color: "#ffffff", align: "left", valign: "middle" }));
      const is = ITEMS.map(([, b]) => ctx.text(b, { size: 24, weight: 400, color: "#aeb4d8", align: "left", valign: "middle" }));
      const ic = ITEMS.map(() => ctx.shape("rect", { fill: "#5fe3c0", fillAlpha: 0.1, stroke: "#5fe3c0", strokeAlpha: 0.7, line: 1.5, radius: 14 }));
      const icn = ITEMS.map((_, i) => ctx.text(["$_", "▢", "✻"][i], { size: 30, weight: 700, family: "mono", color: V.C.ai, align: "center", valign: "middle" }));
      const head = ctx.text("준비물", { size: 30, weight: 600, color: V.C.ai, align: "left", valign: "middle", tracking: 0.04 });
      const say = ctx.text("이제, 말로 합니다", { size: 72, weight: 600, tracking: -0.04, color: "#ffffff", align: "center", valign: "middle", shadow: { blur: 30, alpha: 0.5 } });
      return {
        render(s, hdr) {
          const a0 = s.at(0), a1 = s.at(1), a2 = s.at(2);
          const wake = prog(a1, 3.2, 1.2, ease.out2);
          bg.draw(hdr, s, { k: 0.75 + 0.5 * wake, hue: 0.5 + 0.35 * wake, grid: 0.6 + 0.6 * wake, floor: 840 });
          head.at(120, 150).show(prog(a0, 0, 0.6), { style: "fade" });
          const side = prog(a1, 0, 1.0, ease.inOut3);
          ITEMS.forEach((_, i) => {
            const p = prog(a0, 0.3 + i * 0.4, 0.8, ease.out3);
            const x = lerp(120, 120, side), y = lerp(290 + i * 190, 300 + i * 150, side);
            const sc = lerp(1, 0.82, side);
            ic[i].center(x + 44, y, 88 * sc, 88 * sc).alpha(p);
            icn[i].at(x + 44, y + 2).show(p, { style: "fade" });
            it[i].at(x + 120, y - 18 * sc).show(p, { style: "rise", stagger: 0.2 });
            is[i].at(x + 120, y + 26 * sc).show(prog(a0, 0.5 + i * 0.4, 0.8), { style: "fade" });
            s.cue("it" + i, a0 > 0.3 + i * 0.4, "pop", { note: 64 + i * 5, vol: 0.05 });
          });
          // 터미널
          const tk = prog(a1, 0.1, 0.9, ease.out3) * (1 - prog(a2, 0, 0.6));
          if (a1 >= 0) term.at(Math.max(0, a1 - 0.3)).center(lerp(1300, 1180, tk), 520 + (1 - tk) * 40, 1).alpha(tk);
          s.ticks("type", a1 > 0 && a1 < 3.2 ? Math.floor(a1 * 14) : 0, "key");
          s.cue("wake", a1 > 3.2, "riser", { vol: 0.06 });
          say.at(960, 520).show(prog(a2, 0.3, 1.0, ease.linear), { style: "blur", stagger: 0.3 });
          for (const t of [...it, ...is, ...icn]) if (a2 > 0) t.show(1 - prog(a2, 0, 0.5), { style: "fade" });
          if (a2 > 0) ITEMS.forEach((_, i) => ic[i].alpha(1 - prog(a2, 0, 0.5)));
          return { bloom: 0.55 + wake * 0.25, threshold: 0.75, knee: 0.6, exposure: 1.0, vignette: 0.42, grain: 0.035, contrast: 1.05, saturation: 1.05 };
        },
      };
    },
  });
})();

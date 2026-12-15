// 20 · 오늘 밤 — 세 단계. 귀찮은 일 하나 → 가짜 데이터 + 세 칸 + "계획부터" → 커밋 · 증거 · NOTES.md
(() => {
  const { clamp, lerp, ease, prog } = Deck.util;
  const kit = Deck.kit, V = Deck.V;
  const STEPS = [
    ["귀찮은 일 하나", "매일 반복하는 것, 매주 손으로 옮기는 것.\n작을수록 좋습니다.", V.C.amber],
    ["가짜 데이터 + 세 칸", "목표 · 맥락 · 제약을 쓰고,\n\"바로 만들지 말고 계획부터\"", V.C.me],
    ["커밋 · 증거 · 기록", "잘 되면 \"커밋해줘\", 숫자로 확인,\n길어지면 NOTES.md에 적고 새 세션", V.C.ai],
  ];

  Deck.scene({
    id: "tonight",
    title: "오늘 밤",
    bg: "#04050b",
    ink: "#ffffff",
    mood: 0.7,
    transition: "fade",
    beats: [
      { dur: 6.4, note: "그래서, 어떻게 하는데요? 오늘 밤 이렇게 해 보세요.\n하나, 귀찮은 일 하나를 고릅니다. 작을수록 좋습니다.\n둘, 가짜 데이터로, 세 칸을 채워서, 계획부터 달라고 합니다.\n셋, 잘 되면 커밋, 증거로 확인, 길어지면 적고 새로." },
      { dur: 3.6, note: "완벽할 필요 없습니다. 내일 아침에 '어, 돌아가네' 하면 성공입니다." },
    ],
    create(ctx) {
      const bg = V.bg(ctx);
      const head = ctx.text("그래서, 오늘 밤", { size: 72, weight: 700, tracking: -0.04, color: "#ffffff", align: "center", valign: "middle", shadow: { blur: 30, alpha: 0.5 } });
      const box = STEPS.map(([, , c]) => ctx.shape("rect", { fill: c, fillAlpha: 0.07, stroke: c, strokeAlpha: 0.8, line: 2, radius: 28, glow: 0.25, glowColor: c }));
      const num = STEPS.map(([, , c], i) => ctx.text(String(i + 1), { size: 120, weight: 200, color: c, align: "center", valign: "middle" }));
      const ttl = STEPS.map(([t]) => ctx.text(t, { size: 38, weight: 700, color: "#ffffff", align: "center", valign: "middle" }));
      const sub = STEPS.map(([, t]) => ctx.text(t, { size: 25, weight: 500, leading: 1.5, color: "#c9cde8", align: "center", valign: "top" }));
      const arrows = [0, 1].map(() => ctx.shape("line", { stroke: "#ffffff", strokeAlpha: 0.5, line: 2.5, glow: 0.6, glowColor: "#ffffff" }));
      const fin = ctx.text("내일 아침 \"어, 돌아가네\" 하면 성공", { size: 56, weight: 700, tracking: -0.03, color: "#ffffff", align: "center", valign: "middle", shadow: { blur: 24, alpha: 0.6 } });
      return {
        render(s, hdr) {
          const a0 = s.at(0), a1 = s.at(1);
          bg.draw(hdr, s, { k: 1, hue: 0.4, warm: 0.3, grid: 0.6 });
          head.at(960, 170).show(prog(a0, 0, 1.0, ease.linear), { style: "rise", stagger: 0.2 });
          const up = prog(a1, 0, 0.8, ease.inOut3);
          STEPS.forEach((_, i) => {
            const q = prog(a0, 0.8 + i * 1.4, 0.8, ease.out3);
            const x = 400 + i * 560, y = lerp(560, 520, up) + (1 - q) * 50;
            box[i].center(x, y, 480, 470).alpha(q);
            num[i].at(x, y - 130).show(q, { style: "pop" });
            ttl[i].at(x, y - 10).show(q, { style: "fade" });
            sub[i].at(x, y + 50).show(prog(a0, 1.1 + i * 1.4, 0.7), { style: "fade" });
            if (i < 2) arrows[i].path([[x + 250, y], [x + 310, y]], prog(a0, 1.6 + i * 1.4, 0.5)).alpha(q);
            s.cue("s" + i, a0 > 0.8 + i * 1.4, "pop", { note: 64 + i * 5, vol: 0.07 });
          });
          fin.at(960, 900).show(prog(a1, 0.4, 1.0, ease.linear), { style: "rise", stagger: 0.25 });
          s.cue("fin", a1 > 0.4, "chime", { note: 76, vol: 0.07 });
          return { bloom: 0.5, threshold: 0.8, knee: 0.6, exposure: 1.0, vignette: 0.4, grain: 0.035, contrast: 1.05, saturation: 1.08 };
        },
      };
    },
  });
})();

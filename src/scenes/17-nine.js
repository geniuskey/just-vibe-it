// 17 · 아홉 가지 — 한 장으로 정리. 3×3 카드가 뒤집히며 나타나고, 빛이 한 번 쓸고 지나간다.
(() => {
  const { clamp, lerp, ease, prog } = Deck.util;
  const kit = Deck.kit, V = Deck.V;

  Deck.scene({
    id: "nine",
    title: "아홉 가지 습관",
    bg: "#04050b",
    ink: "#ffffff",
    mood: 0.6,
    transition: "fade",
    beats: [
      { dur: 7.0, note: "오늘 채운 아홉 칸을 한 장으로 모았습니다.\n데이터가 어디로 가는지, 세 칸, 계획부터, 콕 집어 하나씩, 커밋, 증거, 기억은 파일로, 규칙과 스킬, 그리고 도메인 지식." },
      { dur: 3.4, note: "이 장은 사진 찍어 두셔도 좋습니다. 다 외울 필요는 없습니다. 오늘 밤엔 2번, 3번, 5번 세 개만 써 보셔도 충분합니다." },
    ],
    create(ctx) {
      const bg = V.bg(ctx);
      const habits = V.habits(ctx);
      const H = Deck.data.HABITS;
      const CW = 540, CH = 220, X = [350, 960, 1570], Y = [280, 530, 780];
      const box = H.map(() => ctx.shape("rect", { fill: "#0f1324", fillAlpha: 0.92, stroke: V.C.ai, strokeAlpha: 0.35, line: 1.5, radius: 22, shadow: { y: 12, blur: 30, alpha: 0.4 } }));
      const shine = H.map(() => ctx.shape("rect", { fill: "#ffffff", fillAlpha: 0.08, radius: 22 }));
      const num = H.map((h) => ctx.text(String(h.k).padStart(2, "0"), { size: 30, weight: 700, family: "mono", color: V.C.ai, align: "left", valign: "middle" }));
      const tag = H.map((h) => ctx.text(h.tag, { size: 22, weight: 700, color: "#06120f", align: "center", valign: "middle" }));
      const tagB = H.map(() => ctx.shape("rect", { fill: V.C.ai, fillAlpha: 1, radius: 14 }));
      const ttl = H.map((h) => ctx.text(h.title, { size: 28, weight: 700, leading: 1.3, color: "#ffffff", align: "left", valign: "top", maxWidth: CW - 64 }));
      const line = H.map((h) => ctx.text(h.line, { size: 21, weight: 500, leading: 1.4, color: "#b9bfe0", align: "left", valign: "top", maxWidth: CW - 64 }));
      const head = ctx.text("바이브 코딩, 이렇게 합니다 · 아홉 가지 습관", { size: 44, weight: 700, tracking: -0.03, color: "#ffffff", align: "center", valign: "middle" });
      const pick = ctx.text("오늘 밤엔 2 · 3 · 5만 써도 충분", { size: 30, weight: 600, color: V.C.amber, align: "center", valign: "middle" });
      return {
        render(s, hdr) {
          const a0 = s.at(0), a1 = s.at(1);
          bg.draw(hdr, s, { k: 1, hue: 0.5, grid: 0.5 });
          head.at(960, 110).show(prog(a0, 0, 1.0, ease.linear), { style: "rise", stagger: 0.2 });
          const sweep = a1 >= 0 ? -400 + prog(a1, 0.2, 1.6, ease.inOut2) * 2800 : -1000;
          H.forEach((h, i) => {
            const c = i % 3, r = Math.floor(i / 3), x = X[c], y = Y[r];
            const q = prog(a0, 0.6 + i * 0.5, 0.7, ease.out3);
            const flip = ease.outBack(clamp(q), 1.4);
            const w = CW * Math.max(0.02, flip);
            const pick3 = a1 >= 0 && [2, 3, 5].includes(h.k) ? prog(a1, 1.6, 0.6) : 0;
            box[i].style({ strokeAlpha: 0.35 + 0.55 * pick3, glow: pick3 * 0.8, glowColor: V.C.amber, stroke: pick3 > 0 ? V.C.amber : V.C.ai });
            box[i].center(x, y, w, CH).alpha(clamp(q * 3));
            const tk = clamp(q * 2 - 1);
            num[i].at(x - CW / 2 + 32, y - CH / 2 + 40).show(tk, { style: "fade" });
            tagB[i].center(x + CW / 2 - 70, y - CH / 2 + 40, (tag[i].width || 60) + 30, 34).alpha(tk);
            tag[i].at(x + CW / 2 - 70, y - CH / 2 + 41).show(tk, { style: "fade" });
            ttl[i].at(x - CW / 2 + 32, y - CH / 2 + 70).show(tk, { style: "fade" });
            line[i].at(x - CW / 2 + 32, y - CH / 2 + 70 + (ttl[i].lines?.length > 1 ? 82 : 46)).show(tk * 0.95, { style: "fade" });
            const d = sweep - (x + (y - 540) * 0.6);
            shine[i].center(x, y, CW, CH).alpha(tk * Math.exp(-(d * d) / 60000) * 0.9);
            s.cue("c" + i, a0 > 0.6 + i * 0.5, "pop", { note: 60 + i * 2, vol: 0.05 });
          });
          pick.at(960, 940).show(prog(a1, 1.8, 0.6), { style: "fade" });
          habits.draw(s, 9, 0, 0.35);
          return { bloom: 0.45, threshold: 0.8, knee: 0.6, exposure: 1.0, vignette: 0.42, grain: 0.035, contrast: 1.05, saturation: 1.05 };
        },
      };
    },
  });
})();

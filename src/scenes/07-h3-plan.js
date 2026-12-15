// 07 · 습관 3 — 바로 만들게 하지 말고 계획부터, 모르면 묻게.
// 실제 답: 14초 동안 도구를 한 번도 쓰지 않고, 3줄 계획과 질문 세 개를 돌려준다. 내가 답하고 나서야 만든다.
(() => {
  const { clamp, lerp, ease, prog } = Deck.util;
  const kit = Deck.kit, V = Deck.V;

  Deck.scene({
    id: "h3-plan",
    title: "습관 3 · 계획부터",
    bg: "#04050b",
    ink: "#ffffff",
    mood: 0.5,
    transition: "fade",
    beats: [
      { dur: 3.6, note: "세 칸 끝에 한 줄을 붙였습니다. '바로 만들지 말고 먼저 3줄 계획을 보여 줘. 불분명한 게 있으면 질문부터 해줘.'\n습관 3번입니다. 답이 14초 만에 왔는데, 도구는 한 번도 안 썼습니다. 아직 아무것도 안 만들었다는 뜻입니다." },
      { dur: 4.4, note: "대신 계획 세 줄. HTML 하나에 끌어다 놓기, 5×5 격자, 누르면 크게. 제가 머릿속에 그린 것과 맞는지 여기서 확인합니다.\n만들고 나서 고치는 것보다 계획에서 고치는 게 열 배 쌉니다." },
      { dur: 5.4, note: "그리고 질문 세 개. 데이터를 어떻게 넣을지, 빈 이름이 있는지, 수율 기준선이 있는지.\n특히 두 번째, 세 번째는 제 업무를 모르면 절대 못 정하는 것들입니다. AI가 평균으로 채울 뻔한 빈칸을, 질문으로 돌려받은 겁니다." },
      { dur: 3.6, note: "저는 세 줄로 답했습니다. A로, 빈 이름은 이것, 90% 미만은 빨갛게. 이대로 만들어줘.\n질문을 받으면 이긴 겁니다." },
    ],
    create(ctx) {
      const { T, g } = ctx;
      const bg = V.bg(ctx);
      const habits = V.habits(ctx);
      const head = V.habitHead(ctx, 3, { y: 140 });
      const t2 = V.turn("02"), t3 = V.turn("03");
      const R = V.plain(t2.reply).split("\n").map((l) => l.trim()).filter(Boolean);
      const plan = R.filter((l) => /^[123]\.\s/.test(l)).slice(0, 3).map((l) => l.replace(/^(\d)\.\s*/, "$1  "));
      const qs = R.filter((l) => /^[123]\.\s/.test(l)).slice(3, 6).map((l) => l.replace(/^\d\.\s*/, "").split("?")[0] + "?");
      const meB = V.bubble(ctx, "바로 만들지 말고 먼저 3줄 계획을 보여 줘. 불분명한 게 있으면 질문부터 해줘.", "me", { w: 800, size: 28, label: "나" });
      const stat = ctx.text(`${t2.sec}초 · 도구 ${t2.tools.length}번 · 아직 파일 0개`, { size: 26, weight: 600, family: "mono", color: V.C.ai, align: "left", valign: "middle" });
      const planB = V.bubble(ctx, "계획 (3줄)\n" + plan.join("\n"), "ai", { w: 900, size: 24, label: "Claude" });
      const qB = qs.map((q, i) => V.bubble(ctx, `질문 ${i + 1}.  ${q}`, "ai", { w: 760, size: 27 }));
      const ans = V.bubble(ctx, t3.prompt, "me", { w: 760, size: 27, label: "나" });
      const win = ctx.text("질문을 받으면 이긴 것", { size: 60, weight: 700, tracking: -0.03, color: "#ffffff", align: "left", valign: "middle", shadow: { blur: 24, alpha: 0.5 } });
      const stamp = ctx.text("만들기 전에", { size: 24, weight: 600, color: V.C.amber, align: "left", valign: "middle" });
      return {
        render(s, hdr) {
          const a0 = s.at(0), a1 = s.at(1), a2 = s.at(2), a3 = s.at(3);
          bg.draw(hdr, s, { k: 1, hue: 0.55 });
          head.draw(prog(a0, 0, 1.0, ease.linear), prog(a1, 0, 0.5));
          const m0 = prog(a0, 0.6, 0.7, ease.out3), up = prog(a1, 0, 0.8, ease.inOut3);
          meB.center(lerp(1340, 1430, up), lerp(560, 230, up) + (1 - m0) * 30, lerp(1, 0.78, up)).alpha(m0 * (1 - prog(a2, 0, 0.5)));
          stat.at(1000, lerp(720, 0, 0) ).show(prog(a0, 1.6, 0.6) * (1 - prog(a1, 0, 0.4)), { style: "fade" });
          s.cue("stat", a0 > 1.6, "blip", { vol: 0.05 });
          // 계획
          const pk = prog(a1, 0.4, 0.8, ease.out3) * (1 - prog(a2, 0, 0.6));
          planB.center(760, 560 + (1 - pk) * 40, 1).alpha(pk);
          s.cue("plan", a1 > 0.4, "pop", { note: 69, vol: 0.06 });
          // 질문 3개
          qB.forEach((b, i) => {
            const q = prog(a2, 0.4 + i * 0.9, 0.7, ease.out3) * (1 - prog(a3, 0, 0.6) * 0.75);
            b.center(560 + i * 60, 300 + i * 190 + (1 - q) * 30, 1).alpha(q);
            s.cue("q" + i, a2 > 0.4 + i * 0.9, "ding", { note: 72 + i * 3, vol: 0.05 });
          });
          stamp.at(130, 230).show(prog(a2, 0.2, 0.6) * (1 - prog(a3, 0, 0.5)), { style: "fade" });
          // 내 답
          const ak = prog(a3, 0.2, 0.8, ease.out3);
          ans.center(1440, 640 + (1 - ak) * 40, 1).alpha(ak);
          win.at(130, 880).show(prog(a3, 1.2, 1.0, ease.linear), { style: "rise", stagger: 0.25 });
          habits.draw(s, 2, 3, 1, prog(a3, 1.8, 1.0));
          s.cue("habit", a3 > 2.3, "chime", { note: 79, vol: 0.08 });
          return { bloom: 0.45, threshold: 0.8, knee: 0.6, exposure: 1.0, vignette: 0.4, grain: 0.035, contrast: 1.05, saturation: 1.05 };
        },
      };
    },
  });
})();

// 14 · 습관 9 — 도구 사용법보다 내 도메인 지식 × AI.
// 실제 흐름: 우리 팀 판정 기준 세 줄 → 25장 모두 정답표와 일치 + Claude가 되물은 도메인 질문 세 개
// → 다음 랏(LOT0002)에서 Claude가 W04를 "스크래치인데 센터로도 잡힌 것 같다"고 짚음 → 내가 기준을 알려 주고 고침(센터 2장 → 1장).
(() => {
  const { clamp, lerp, ease, prog } = Deck.util;
  const kit = Deck.kit, V = Deck.V;
  const RULES = [
    ["스크래치", "불량 다이가 한 직선 위로 5개 이상 이어지면", V.C.red],
    ["엣지 링", "가장 바깥 두 줄의 불량률이 안쪽보다 3배 이상이면", V.C.amber],
    ["센터 클러스터", "중심에서 반경 3다이 안에 불량이 8개 이상이면", V.C.ai],
  ];
  const PAT = { edge: ["엣지 링", V.C.amber], scratch: ["스크래치", V.C.red], center: ["센터", V.C.ai] };
  const QS = [
    "엣지 링이나 센터로 잡힌 구역의 불량은 스크래치로 세지 않아도 될까요? 이 조건이 없으면 스크래치가 1장이 아니라 6장으로 나옵니다.",
    "바깥 불량이 5개 미만이면 엣지 링으로 보지 않아도 될까요?",
    "\"바깥 두 줄\"은 가로줄과 세로줄의 양 끝 두 다이씩으로 잡았는데, 팀에서도 이렇게 세나요?",
  ];

  Deck.scene({
    id: "h9-domain",
    title: "9단계 · 도메인 지식 × AI",
    bg: "#04050b",
    ink: "#ffffff",
    mood: 0.65,
    transition: "iris",
    beats: [
      { dur: 6.0, note: "이제 진짜 제 일에 쓸 기능입니다. 회의에서 제일 먼저 나오는 질문, '이거 무슨 패턴이야?'\n우리 팀이 보는 기준을 세 줄로 줬습니다. 스크래치, 엣지 링, 센터 클러스터.\n이 기준은 인터넷 어디에도 없습니다. 제 머릿속에, 우리 팀에 있습니다." },
      { dur: 6.0, note: "258초 뒤. 25장 모두 정답과 일치. 검산 파일에서는 아무것도 안 잡힘.\n그런데 더 중요한 건 이 질문들입니다. 링 구역의 불량을 스크래치에서 빼도 되나, 바깥 불량이 몇 개 미만이면 무시하나, '바깥 두 줄'은 어떻게 세나.\n이건 도메인을 아는 사람만 답할 수 있는 질문입니다. 저는 세 줄로 답했습니다." },
      { dur: 6.2, note: "새 세션, 새 랏. 한 줄로 맵을 뽑았더니 Claude가 먼저 짚습니다. 'W04는 대각선 불량만 뚜렷한데, 같은 스크래치가 센터로도 잡힌 것 같습니다.'\n맞습니다. 그건 스크래치입니다. '스크래치 선이 지나가는 다이는 센터 개수에서 빼는 게 우리 기준이야.'\n센터 2장이 1장이 됐습니다. 이 한 문장은 AI가 만들 수 없습니다. 제가 알고 있어야 합니다." },
      { dur: 4.4, note: "그래서 마지막 9단계, 내 기준 넣기. 도구 사용법은 금방 바뀝니다. 내 도메인 지식은 안 바뀝니다.\n기준을 아는 사람이 AI를 쓸 때, 더하기가 아니라 곱하기가 됩니다.\n(아홉 칸이 다 찼습니다.)" },
    ],
    create(ctx) {
      const bg = V.bg(ctx);
      const habits = V.habits(ctx);
      const head = V.habitHead(ctx, 9, { y: 132 });
      const t14 = V.turn("14"), t17 = V.turn("17");
      const g1 = V.lotGrid(ctx, "lot1"), g2 = V.lotGrid(ctx, "lot2");
      const L1 = Deck.lot.lot1.wafers, L2 = Deck.lot.lot2.wafers;
      const hi1 = L1.filter((w) => w.pat && w.pat.length).map((w) => w.id);
      const lab1 = hi1.map((id) => { const p = L1[id - 1].pat[0]; return ctx.text(PAT[p][0], { size: 22, weight: 700, color: PAT[p][1], align: "center", valign: "middle", shadow: { blur: 10, alpha: 0.8 } }); });
      // 규칙 카드
      const rB = RULES.map(([, , c]) => ctx.shape("rect", { fill: c, fillAlpha: 0.08, stroke: c, strokeAlpha: 0.8, line: 1.5, radius: 18 }));
      const rK = RULES.map(([k, , c]) => ctx.text(k, { size: 30, weight: 700, color: c, align: "left", valign: "middle" }));
      const rT = RULES.map(([, t]) => ctx.text(t, { size: 25, weight: 500, color: "#eef0fa", align: "left", valign: "middle" }));
      const team = ctx.text("우리 팀이 보는 기준", { size: 24, weight: 600, color: V.C.me, align: "left", valign: "middle" });
      // 결과 + 되물음
      const res = ctx.text(`${t14.sec}초 · 25장 모두 정답표와 일치 · 검산 파일은 패턴 없음`, { size: 24, weight: 600, family: "mono", color: V.C.ai, align: "left", valign: "middle" });
      const qh = ctx.text("Claude가 되물은 것", { size: 24, weight: 700, color: V.C.ai, align: "left", valign: "middle" });
      const qb = QS.map((q, i) => V.bubble(ctx, `${i + 1}. ${q}`, "ai", { w: 780, size: 24 }));
      const myA = V.bubble(ctx, V.turn("15").prompt.split("\n")[0], "me", { w: 780, size: 25, label: "나" });
      const only = ctx.text("도메인을 아는 사람만 답할 수 있는 질문", { size: 30, weight: 700, color: "#ffffff", align: "left", valign: "middle" });
      // W04
      const flag = V.bubble(ctx, "회의 전에 W04를 확인해 주세요. 캡처에서 W04는 중심을 지나는 대각선 불량만 뚜렷하고, W23처럼 중심에 뭉친 불량은 보이지 않습니다. 같은 스크래치가 센터 클러스터로도 잡힌 것 같습니다.", "ai", { w: 760, size: 24, label: "Claude · 새 세션, 새 랏(LOT0002)" });
      const fix = V.bubble(ctx, t17.prompt.split(". 판정")[0] + ".", "me", { w: 760, size: 25, label: "나" });
      const w04 = ctx.text("W04 · 스크래치? 센터?", { size: 24, weight: 700, color: V.C.red, align: "center", valign: "middle", shadow: { blur: 10, alpha: 0.8 } });
      const two = ctx.text("센터 2장 → 1장", { size: 44, weight: 700, color: "#ffffff", align: "left", valign: "middle" });
      const twoS = ctx.text(`${t17.sec}초 · 정답표·검산 그대로 · 커밋 3bd8078`, { size: 22, weight: 600, family: "mono", color: V.C.ai, align: "left", valign: "middle" });
      // 끝
      const big = ctx.text("도메인 지식 × AI", { size: 120, weight: 700, tracking: -0.04, color: "#ffffff", align: "center", valign: "middle", shadow: { blur: 34, alpha: 0.5 } });
      const bigS = ctx.text("기준을 아는 사람이 AI를 쓸 때, 곱셈이 된다", { size: 36, weight: 500, color: "#d6dbf5", align: "center", valign: "middle" });
      const N = 36;
      const sparks = Array.from({ length: N }, (_, i) => ctx.shape("circle", { fill: i % 3 ? V.C.ai : V.C.me, fillAlpha: 1, glow: 1, glowColor: i % 3 ? V.C.ai : V.C.me }));
      const ring = ctx.shape("circle", { fill: null, stroke: V.C.ai, strokeAlpha: 0.9, line: 2.5 });
      return {
        render(s, hdr) {
          const a0 = s.at(0), a1 = s.at(1), a2 = s.at(2), a3 = s.at(3);
          bg.draw(hdr, s, { k: 1, hue: 0.5, grid: 0.4 });
          head.draw(prog(a0, 0, 1.0, ease.linear), prog(a1, 0, 0.5));
          // LOT0001 그리드(오른쪽)
          const o1 = 1 - prog(a2, 0, 0.8), out = prog(a3, 0, 0.7);
          const hk = prog(a0, 2.6, 1.2);
          const G = { tilt: 0.5, yaw: Math.sin(s.time * 0.15) * 0.05, fail: 0.6, cx: -4.6, cy: 0.15, zoom: 23, scale: 0.84, spread: 0.84 };
          if (o1 * (1 - out) > 0.001) {
            g1.draw(hdr, s, { ...G, a: o1 * (1 - out) * (a1 >= 0 ? 0.75 : 1), enter: prog(a0, 0.4, 1.6, ease.linear), sweep: 2, hi: hi1, hiK: hk, lineK: prog(a0, 3.0, 1.0) });
            hi1.forEach((id, j) => { const [x, y] = g1.screen(id - 1); lab1[j].at(x, y - 62).show(prog(a0, 3.0 + j * 0.15, 0.5) * o1 * (1 - out) * (1 - prog(a1, 0, 0.5)), { style: "pop" }); });
          }
          s.cue("pat", a0 > 3.0, "shimmer", { vol: 0.06 });
          // LOT0002 그리드
          const o2 = prog(a2, 0.4, 1.0) * (1 - out);
          if (o2 > 0.001) {
            g2.draw(hdr, s, { ...G, a: o2, enter: prog(a2, 0.4, 1.4, ease.linear), sweep: 2, hi: [4], hiK: prog(a2, 1.4, 0.8), lineK: prog(a2, 1.6, 0.8) });
            const [x, y] = g2.screen(3);
            w04.at(x, y - 66).show(prog(a2, 1.8, 0.5) * (1 - prog(a2, 4.6, 0.5)) * (1 - out), { style: "pop" });
          }
          // 규칙 카드
          team.at(130, 330).show(prog(a0, 0.8, 0.5) * (1 - prog(a1, 0, 0.5)), { style: "fade" });
          RULES.forEach((_, i) => {
            const q = prog(a0, 1.0 + i * 0.5, 0.6, ease.out3) * (1 - prog(a1, 0, 0.5));
            const y = 380 + i * 150, x = 120 + (1 - q) * -30;
            rB[i].rect(x, y, 700, 126).alpha(q);
            rK[i].at(x + 30, y + 40).show(q, { style: "fade" });
            rT[i].at(x + 30, y + 88).show(q, { style: "fade" });
            s.cue("r" + i, a0 > 1.0 + i * 0.5, "pop", { note: 67 + i * 4, vol: 0.06 });
          });
          // 결과 + 질문
          const p1 = 1 - prog(a2, 0, 0.5);
          res.at(120, 150).show(prog(a1, 0.2, 0.5) * p1, { style: "fade" });
          qh.at(120, 232).show(prog(a1, 0.7, 0.5) * p1, { style: "fade" });
          qb.forEach((b, i) => {
            const q = prog(a1, 0.9 + i * 0.6, 0.6, ease.out3) * p1;
            b.center(530, 330 + i * 150 + (i === 0 ? 0 : 20) + (1 - q) * 20, 1).alpha(q * (a1 > 3.4 ? 0.6 : 1));
            s.cue("q" + i, a1 > 0.9 + i * 0.6, "ding", { note: 72 + i * 3, vol: 0.05 });
          });
          const mk = prog(a1, 3.4, 0.6, ease.out3) * p1;
          myA.center(560, 820 + (1 - mk) * 30, 1).alpha(mk);
          only.at(120, 960).show(prog(a1, 4.2, 0.8) * p1, { style: "fade" });
          // W04
          const fk = prog(a2, 1.9, 0.6, ease.out3) * (1 - out);
          flag.center(560, 340 + (1 - fk) * 30, 1).alpha(fk * (a2 > 3.6 ? 0.6 : 1));
          const xk = prog(a2, 3.4, 0.6, ease.out3) * (1 - out);
          fix.center(580, 600 + (1 - xk) * 30, 1).alpha(xk);
          two.at(200, 800).show(prog(a2, 4.6, 0.6) * (1 - out), { style: "pop" });
          twoS.at(200, 860).show(prog(a2, 5.0, 0.6) * (1 - out), { style: "fade" });
          s.cue("flag", a2 > 1.9, "ding", { note: 74, vol: 0.06 });
          s.cue("two", a2 > 4.6, "stamp", { vol: 0.08 });
          // 끝: 곱셈 + 아홉 칸
          big.at(960, 430).show(prog(a3, 0.4, 1.2, ease.linear), { style: "blur", stagger: 0.25 });
          bigS.at(960, 545).show(prog(a3, 1.2, 0.9), { style: "fade" });
          const done = prog(a3, 1.8, 1.0);
          habits.draw(s, 8, 9, 1, done);
          const bt = a3 - 2.3;
          if (bt > 0 && bt < 2.2) {
            for (let i = 0; i < N; i++) {
              const ang = (i / N) * Math.PI * 2 + i * 0.37, sp = 260 + (i % 5) * 70, tt = bt;
              const r = sp * (1 - Math.exp(-tt * 2.4));
              sparks[i].circle(960 + Math.cos(ang) * r * 1.6, 1028 + Math.sin(ang) * r * 0.55 - tt * 40, 5 * (1 - tt / 2.2)).alpha(1 - tt / 2.2);
            }
            ring.circle(960, 1028, 40 + bt * 520).alpha(Math.max(0, 0.8 - bt * 0.5));
          }
          s.cue("habit", a3 > 2.3, "chime", { note: 84, vol: 0.1 });
          s.cue("all", a3 > 2.35, "swell", { vol: 0.08 });
          return { bloom: 0.6, threshold: 0.75, knee: 0.6, exposure: 1.0, vignette: 0.42, grain: 0.035, contrast: 1.05, saturation: 1.08 };
        },
      };
    },
  });
})();

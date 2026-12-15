// 10 · 습관 5 — 잘 되면 바로 "커밋해줘". 세이브 포인트가 있으면 마음껏 실험한다.
// 실제 흐름: 커밋(2859514) → "3D로 바꿔줘"(v4) → "멋있긴 한데… 되돌려줘" → git restore(15초) → v5
(() => {
  const { clamp, lerp, ease, prog } = Deck.util;
  const kit = Deck.kit, V = Deck.V;
  // 꺾은선 위 t(0..1) 지점
  const along = (pts, t) => {
    const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
    let d = clamp(t) * seg.reduce((a, b) => a + b, 0);
    for (let i = 0; i < seg.length; i++) { if (d <= seg[i]) { const k = d / seg[i]; return [lerp(pts[i][0], pts[i + 1][0], k), lerp(pts[i][1], pts[i + 1][1], k)]; } d -= seg[i]; }
    return pts[pts.length - 1];
  };

  Deck.scene({
    id: "h5-commit",
    title: "습관 5 · 커밋",
    bg: "#04050b",
    ink: "#ffffff",
    mood: 0.55,
    transition: "fade",
    beats: [
      { dur: 4.4, note: "색까지 마음에 들었을 때 한 말. '좋아, 여기까지 마음에 들어. 지금 상태 커밋해줘.' 18초.\n커밋은 게임의 세이브 포인트입니다. git을 몰라도 됩니다. '커밋해줘' 한마디면 됩니다.\n(덧붙여, 커밋 작성자가 개인 메일로 들어갔다는 것도 먼저 알려 줬습니다. 화면에서는 가렸습니다.)" },
      { dur: 4.6, note: "세이브했으니 이제 마음껏 실험합니다. '웨이퍼를 3D로 보여 주면 멋있을 것 같아.' 86초 만에 이렇게 됐습니다.\n멋있죠. 그런데 Claude가 먼저 경고합니다. 세로가 42% 줄어서 위아래 불량이 덜 보인다고." },
      { dur: 4.2, note: "회의실에서 보니 정말 그랬습니다. '멋있긴 한데, 세로로 눌려서 스크래치랑 클러스터가 오히려 안 보여. 되돌려줘.'\n15초. git restore. 3D 코드는 한 줄도 안 남았습니다." },
      { dur: 3.0, note: "세이브 포인트가 있으니까 실패가 15초짜리가 됩니다. 실패가 싸면, 더 많이 시도합니다." },
    ],
    create(ctx) {
      const { T, g } = ctx;
      const bg = V.bg(ctx);
      const habits = V.habits(ctx);
      const head = V.habitHead(ctx, 5, { y: 132 });
      const t6 = V.turn("06"), t7 = V.turn("07"), t8 = V.turn("08");
      const v3 = V.card(ctx, "v3", { w: 1000 }), v4 = V.card(ctx, "v4", { w: 1000, glow: "rgba(182,156,255,.5)" }), v5 = V.card(ctx, "v5", { w: 1000 });
      const b6 = V.bubble(ctx, t6.prompt, "me", { w: 640, size: 28, label: "나" });
      const b7 = V.bubble(ctx, "그리고 하나 실험해 보자. 웨이퍼를 3D로 보여 주면 멋있을 것 같아. 첫 화면 맵들을 비스듬히 기울어진 입체 웨이퍼로 바꿔줘.", "me", { w: 640, size: 26, label: "나" });
      const warn = V.bubble(ctx, "세로 방향이 짧아집니다. 세로가 약 42% 줄어서… 위쪽·아래쪽 가장자리의 불량은 덜 눈에 띕니다.", "ai", { w: 640, size: 25, label: "Claude · 먼저 알려 준 것" });
      const b8 = V.bubble(ctx, t8.prompt, "me", { w: 640, size: 26, label: "나" });
      // 타임라인
      const LY = 920, X0 = 150, X1 = 1770;
      const main = ctx.shape("line", { stroke: "#9aa0c4", strokeAlpha: 0.5, line: 2.5 });
      const branch = ctx.shape("line", { stroke: V.C.me, strokeAlpha: 0.95, line: 3, dash: 10, glow: 0.7, glowColor: V.C.me });
      const node = ctx.shape("circle", { fill: V.C.ai, fillAlpha: 1, glow: 1.2, glowColor: V.C.ai });
      const nodeR = ctx.shape("circle", { stroke: V.C.ai, strokeAlpha: 0.8, line: 2 });
      const tip = ctx.shape("circle", { fill: V.C.me, fillAlpha: 1, glow: 1, glowColor: V.C.me });
      const hash = ctx.text("2859514", { size: 26, weight: 700, family: "mono", color: V.C.ai, align: "center", valign: "middle" });
      const msg = ctx.text("웨이퍼 맵 뷰어 첫 버전과 연습용 가짜 데이터 추가", { size: 22, weight: 500, color: "#d6dbf5", align: "left", valign: "middle" });
      const who = ctx.text("작성자: <이름> <메일> (가림)", { size: 18, weight: 500, family: "mono", color: "#8f96c2", align: "left", valign: "middle" });
      const save = ctx.text("세이브 포인트", { size: 22, weight: 700, color: "#06120f", align: "center", valign: "middle" });
      const saveB = ctx.shape("rect", { fill: V.C.ai, fillAlpha: 1, radius: 16 });
      const bl = ctx.text("3D 실험 · 커밋 안 함", { size: 22, weight: 600, color: V.C.me, align: "center", valign: "middle" });
      const rw = ctx.text("◀◀  git restore wafer_viewer.html", { size: 30, weight: 700, family: "mono", color: "#ffffff", align: "center", valign: "middle" });
      const st = [t6, t7, t8].map((t) => ctx.text(`${t.sec}초 · $${t.cost.toFixed(2)}`, { size: 22, weight: 600, family: "mono", color: "#9aa0c4", align: "left", valign: "middle" }));
      const fin = ctx.text("실패가 15초면, 더 많이 시도한다", { size: 60, weight: 700, tracking: -0.03, color: "#ffffff", align: "center", valign: "middle", shadow: { blur: 24, alpha: 0.6 } });
      const NX = 520, BX = 1290, BY = 866;
      return {
        async init() { await Promise.all([v3.ready, v4.ready, v5.ready]); },
        render(s, hdr) {
          const a0 = s.at(0), a1 = s.at(1), a2 = s.at(2), a3 = s.at(3);
          // 되감기 순간: 흔들림과 색수차
          const rwT = a2 >= 0 ? a2 - 1.2 : -1, rwK = rwT >= 0 ? Math.sin(Math.PI * clamp(rwT / 1.2)) : 0;
          bg.draw(hdr, s, { k: 1, hue: 0.5 });
          head.draw(prog(a0, 0, 1.0, ease.linear), prog(a1, 0, 0.5) * (1 - prog(a3, 0, 0.6)) + prog(a3, 0, 0.6) * 0);
          // 카드: v3 → v4 → v5
          const ck = prog(a0, 0.3, 0.9, ease.out3), cx = 640, cy = 548, CS = 0.92;
          const to4 = prog(a1, 0.6, 0.8, ease.inOut3), to5 = prog(rwT, 0.5, 0.6);
          const jit = rwK * Math.sin(s.time * 90) * 18;
          v3.center(cx, cy + (1 - ck) * 40, CS).alpha(ck * (1 - to4) * (1 - prog(a3, 0, 0.5)));
          v4.center(cx + jit, cy, CS * (1 + 0.02 * Math.sin(s.time * 2) * (1 - to5)), 0).alpha(to4 * (1 - to5) * (1 - prog(a3, 0, 0.5)));
          v5.center(cx, cy, CS).alpha(to5 * (1 - prog(a3, 0, 0.5)));
          s.cue("v4", a1 > 0.6, "shimmer", { vol: 0.06 });
          // 말풍선
          const k6 = prog(a0, 0.6, 0.6, ease.out3) * (1 - prog(a1, 0, 0.4));
          b6.center(1460, 360 + (1 - k6) * 30, 1).alpha(k6);
          st[0].at(1160, 470).show(prog(a0, 1.4, 0.5) * (1 - prog(a1, 0, 0.4)), { style: "fade" });
          const k7 = prog(a1, 0.1, 0.6, ease.out3) * (1 - prog(a2, 0, 0.4));
          b7.center(1460, 330 + (1 - k7) * 30, 1).alpha(k7);
          const kw = prog(a1, 2.0, 0.7, ease.out3) * (1 - prog(a2, 0, 0.4));
          warn.center(1460, 560 + (1 - kw) * 30, 1).alpha(kw);
          s.cue("warn", a1 > 2.0, "ding", { note: 74, vol: 0.05 });
          const k8 = prog(a2, 0.1, 0.6, ease.out3) * (1 - prog(a3, 0, 0.4));
          b8.center(1460, 360 + (1 - k8) * 30, 1).alpha(k8);
          st[2].at(1160, 500).show(prog(a2, 2.4, 0.5) * (1 - prog(a3, 0, 0.4)), { style: "fade" });
          rw.at(1460, 600).show(rwK, { style: "fade" });
          s.cue("rw", rwT > 0, "whoosh", { up: false, vol: 0.08 });
          // 타임라인
          const tl = prog(a0, 0.8, 1.0, ease.out3);
          main.path([[X0, LY], [X1, LY]], tl).alpha(0.9 * tl);
          const nk = prog(a0, 1.4, 0.5, ease.out3);
          node.circle(NX, LY, 12 * ease.outBack(clamp(nk))).alpha(nk);
          const pulse = (s.time * 0.8) % 1;
          nodeR.circle(NX, LY, 12 + pulse * 34).alpha(nk * (1 - pulse) * 0.8);
          s.cue("node", a0 > 1.4, "stamp", { vol: 0.08 });
          hash.at(NX, LY + 46).show(nk, { style: "fade" });
          msg.at(NX + 30, LY - 40).show(prog(a0, 1.8, 0.6) * (1 - prog(a1, 0, 0.4)), { style: "fade" });
          who.at(NX + 30, LY - 72).show(prog(a0, 2.2, 0.6) * (1 - prog(a1, 0, 0.4)), { style: "fade" });
          saveB.center(NX, LY - 52, 160, 36).alpha(prog(a1, 0, 0.5)); save.at(NX, LY - 51).show(prog(a1, 0, 0.5), { style: "fade" });
          // 실험 가지: 뻗었다가 되감기로 접힌다
          const grow = prog(a1, 0.3, 1.2, ease.out3) * (1 - prog(rwT, 0, 1.0, ease.inOut3));
          const pts = [[NX, LY], [NX + 170, LY - 6], [NX + 330, LY - 40], [NX + 480, BY], [BX, BY]];
          branch.path(pts, grow).alpha(grow > 0.01 ? 1 : 0).dashOffset(-s.time * 30);
          const tp = along(pts, grow);
          tip.circle(tp[0], tp[1], 9).alpha(grow > 0.02 ? 1 : 0);
          bl.at(BX, BY - 36).show(prog(a1, 1.2, 0.5) * (1 - prog(rwT, 0, 0.5)), { style: "fade" });
          fin.at(960, 470).show(prog(a3, 0.3, 1.0, ease.linear), { style: "rise", stagger: 0.25 });
          habits.draw(s, 4, 5, 1, prog(a3, 1.2, 1.0));
          s.cue("habit", a3 > 1.7, "chime", { note: 79, vol: 0.08 });
          return { bloom: 0.5, threshold: 0.8, knee: 0.6, exposure: 1.0, vignette: 0.42, grain: 0.035 + rwK * 0.08, ca: 0.1 + rwK * 2.2, contrast: 1.05, saturation: 1.05 - rwK * 0.4 };
        },
      };
    },
  });
})();

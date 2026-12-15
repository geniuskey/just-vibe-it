// 15 · 공유 — 올리기 전에 점검부터.
// 실제 흐름: "올리기 전에 커밋 기록까지 점검하고 docs/만 준비해줘. 실제로 올리지는 말고" →
// 비밀번호·키 0건, 회사 데이터 없음, 그런데 커밋 7개 모두 작성자 이름과 개인 메일 → 저장소 대신 docs/index.html 하나만.
(() => {
  const { clamp, lerp, ease, prog } = Deck.util;
  const kit = Deck.kit, V = Deck.V;
  const CHECK = [
    ["비밀번호 · 키", "흔한 형식으로 검색해 0건", 0],
    ["회사 랏 데이터", "없음. 연습용 LOT0001과 검산용 CHECK뿐", 0],
    ["개인 정보", "커밋 7개 모두 작성자 이름과 개인 메일", 1],
    ["내부 메모", "NOTES.md에 담당 업무, 팀 판정 기준", 1],
  ];
  const TREE = [
    ["wafer-viewer/", 0, 0], [".claude/skills/wafer-map/", 1, 0], ["CLAUDE.md", 1, 0], ["NOTES.md", 1, 0], ["generate_fake_data.py", 1, 0],
    ["wafer_lot_fake.csv", 1, 0], ["check_wafer.csv", 1, 0], ["wafer_viewer.html", 1, 0], ["docs/", 1, 0], ["index.html", 2, 1], ["(git 기록: 커밋 7개)", 1, 0],
  ];

  Deck.scene({
    id: "share",
    title: "공유 전 점검",
    bg: "#04050b",
    ink: "#ffffff",
    mood: 0.5,
    transition: "slide",
    beats: [
      { dur: 6.0, note: "이제 팀에 링크 하나로 공유하고 싶습니다. 그 전에 하나 더 시켰습니다. '올리기 전에 회사 데이터, 비밀번호, 개인 정보가 없는지 커밋 기록까지 점검해 줘. 실제로 올리지는 말고.'\n비밀번호 0건, 회사 데이터 없음. 그런데 커밋 7개 전부에 제 이름과 개인 메일이 들어 있다고 짚었습니다.\n습관 1번, '데이터가 어디로 가는지'가 마지막에 다시 나옵니다." },
      { dur: 4.6, note: "그래서 결론은, 저장소를 통째로 올리지 말고 docs/index.html 하나만.\n올리는 방법만 알려 주고, 업로드는 하지 않았습니다. 마지막 버튼은 사람이 누릅니다." },
      { dur: 4.4, note: "그렇게 올린 게 이 링크입니다. 오늘 본 그 뷰어, 연습용 데이터가 들어 있습니다. 직접 열어 보세요.\n(시간 여유가 있으면: 휴대폰으로 열어서 웨이퍼 하나를 눌러 보시라고 권합니다.)" },
    ],
    create(ctx) {
      const bg = V.bg(ctx);
      const habits = V.habits(ctx);
      const t18 = V.turn("18");
      const ask = V.bubble(ctx, "올리기 전에 저장소에 올라가면 안 되는 것(회사 데이터, 비밀번호·키, 개인 정보)이 없는지 커밋 기록까지 점검해 주고, 웹에 올릴 파일만 docs/ 폴더에 준비해줘. 실제로 올리지는 말고, 올리는 방법만 알려줘.", "me", { w: 1100, size: 25, label: "나" });
      // 커밋 7개 훑기
      const LOG = Deck.session.files.gitlog.slice().reverse();
      const rowsH = LOG.map((l) => ctx.text(l.slice(0, 7), { size: 22, weight: 700, family: "mono", color: V.C.ai, align: "left", valign: "middle" }));
      const rowsM = LOG.map((l) => ctx.text(l.slice(8), { size: 21, weight: 500, color: "#d6dbf5", align: "left", valign: "middle", maxWidth: 600 }));
      const rowsA = LOG.map(() => ctx.text("작성자  <이름> <개인 메일>", { size: 18, weight: 600, family: "mono", color: "#ffb35c", align: "left", valign: "middle" }));
      const rowBg = LOG.map(() => ctx.shape("rect", { fill: "#ffb35c", fillAlpha: 0.1, radius: 10 }));
      const scan = ctx.shape("rect", { fill: V.C.ai, fillAlpha: 0.12, stroke: V.C.ai, strokeAlpha: 0.9, line: 1.5, radius: 6, glow: 0.8, glowColor: V.C.ai });
      const logT = ctx.text("git log · 커밋 7개 전체", { size: 22, weight: 600, family: "mono", color: "#9aa0c4", align: "left", valign: "middle" });
      // 점검 결과
      const ck = CHECK.map(([k, v, w]) => [
        ctx.text(w ? "!" : "✓", { size: 30, weight: 800, color: w ? V.C.amber : V.C.ai, align: "center", valign: "middle" }),
        ctx.text(k, { size: 28, weight: 700, color: "#ffffff", align: "left", valign: "middle" }),
        ctx.text(v, { size: 23, weight: 500, color: w ? "#ffd7a8" : "#c3c8e6", align: "left", valign: "middle" }),
      ]);
      const ckB = CHECK.map(([, , w]) => ctx.shape("circle", { fill: w ? V.C.amber : V.C.ai, fillAlpha: 0.16, stroke: w ? V.C.amber : V.C.ai, strokeAlpha: 0.9, line: 2 }));
      // 결론: 폴더 나무
      const tr = TREE.map(([t, d, on]) => ctx.text(t, { size: on ? 30 : 26, weight: on ? 700 : 500, family: "mono", color: on ? V.C.ai : "#8f96c2", align: "left", valign: "middle" }));
      const trS = TREE.map(() => ctx.shape("line", { stroke: "#8f96c2", strokeAlpha: 0.6, line: 2 }));
      const glowB = ctx.shape("rect", { fill: V.C.ai, fillAlpha: 0.06, stroke: V.C.ai, strokeAlpha: 0.9, line: 2, radius: 12 });
      const concl = ctx.text("저장소 전체 대신, docs/index.html 하나만", { size: 46, weight: 700, tracking: -0.02, color: "#ffffff", align: "left", valign: "middle" });
      const concl2 = ctx.text("푸시나 업로드는 하지 않았습니다. 올리는 방법만.", { size: 28, weight: 500, color: "#c3c8e6", align: "left", valign: "middle" });
      const st = ctx.text(`${t18.sec}초 · 도구 ${t18.tools.length}번 · $${t18.cost.toFixed(2)}`, { size: 22, weight: 600, family: "mono", color: V.C.ai, align: "left", valign: "middle" });
      const human = ctx.text("마지막 버튼은 사람이 누른다", { size: 30, weight: 700, color: V.C.me, align: "left", valign: "middle" });
      // 링크
      const fin = V.card(ctx, "final", { w: 980, host: "웨이퍼 맵 뷰어 · 연습용 데이터", glow: "rgba(95,227,192,.45)" });
      const qr = kit.qr(ctx, Deck.data.URL.wafer, 300);
      const qL = ctx.text("오늘 만든 그 뷰어, 직접 열어 보세요", { size: 34, weight: 700, color: "#ffffff", align: "center", valign: "middle" });
      const qU = ctx.text(Deck.data.URL.wafer.replace(/^https:\/\//, ""), { size: 22, weight: 500, family: "mono", color: "#bff3e4", align: "center", valign: "middle" });
      return {
        async init() { await fin.ready; qr.redraw("q"); },
        render(s, hdr) {
          const a0 = s.at(0), a1 = s.at(1), a2 = s.at(2);
          bg.draw(hdr, s, { k: 1, hue: 0.45 });
          const p0 = 1 - prog(a1, 0, 0.5);
          const qk = prog(a0, 0.1, 0.6, ease.out3) * p0;
          ask.center(960, 150 + (1 - qk) * 20, 0.92).alpha(qk);
          // 커밋 훑기
          logT.at(120, 300).show(prog(a0, 0.8, 0.4) * p0, { style: "fade" });
          const scanT = prog(a0, 1.2, 2.2, ease.inOut2);
          LOG.forEach((_, i) => {
            const y = 350 + i * 86, q = prog(a0, 0.8 + i * 0.08, 0.4) * p0;
            const hit = scanT * LOG.length > i + 0.5 ? 1 : 0;
            rowBg[i].rect(100, y - 30, 780, 78).alpha(q * hit);
            rowsH[i].at(120, y - 6).show(q, { style: "fade" });
            rowsM[i].at(230, y - 6).show(q, { style: "fade" });
            rowsA[i].at(230, y + 26).show(q * hit, { style: "fade" });
            s.cue("hit" + i, hit && a0 > 1.2, "tick");
          });
          scan.rect(96, 350 - 34 + scanT * (LOG.length - 1) * 86, 788, 86).alpha(prog(a0, 1.2, 0.3) * (1 - prog(a0, 3.5, 0.4)) * p0);
          // 점검 결과
          CHECK.forEach((c, i) => {
            const y = 380 + i * 130, q = prog(a0, 3.4 + i * 0.4, 0.5, ease.out3) * p0;
            ckB[i].circle(1030, y, 28 * ease.outBack(clamp(q))).alpha(q);
            ck[i][0].at(1030, y + 1).show(q, { style: "fade" });
            ck[i][1].at(1080, y - 18).show(q, { style: "fade" });
            ck[i][2].at(1080, y + 22).show(q, { style: "fade" });
            s.cue("ck" + i, a0 > 3.4 + i * 0.4, c[2] ? "buzz" : "blip", { note: 79, vol: c[2] ? 0.04 : 0.05 });
          });
          // 결론
          const p1 = 1 - prog(a2, 0, 0.5);
          TREE.forEach(([t, d, on], i) => {
            const q = prog(a1, 0.2 + i * 0.07, 0.4) * p1, y = 250 + i * 64, x = 140 + d * 44;
            tr[i].at(x, y).show(q * (on ? 1 : 0.55), { style: "fade" });
            if (d) trS[i].path([[x - 26, y - 30], [x - 26, y], [x - 10, y]]).alpha(q * 0.5);
            if (on) glowB.rect(x - 16, y - 30, (tr[i].width || 200) + 32, 60).alpha(prog(a1, 1.2, 0.5) * p1);
          });
          concl.at(860, 420).show(prog(a1, 1.4, 0.9, ease.linear) * p1, { style: "rise", stagger: 0.2 });
          concl2.at(860, 500).show(prog(a1, 2.0, 0.6) * p1, { style: "fade" });
          st.at(860, 556).show(prog(a1, 2.4, 0.6) * p1, { style: "fade" });
          human.at(860, 680).show(prog(a1, 3.0, 0.6) * p1, { style: "fade" });
          s.cue("one", a1 > 1.2, "chime", { note: 76, vol: 0.06 });
          // 링크
          const fk = prog(a2, 0.2, 0.9, ease.out3);
          fin.center(700, 520 + (1 - fk) * 50, 1, -0.015).alpha(fk);
          const rk = prog(a2, 0.8, 0.8, ease.out3);
          qr.center(1520, 470 + (1 - rk) * 30, 1).alpha(rk);
          qL.at(1520, 690).show(prog(a2, 1.2, 0.6), { style: "fade" });
          qU.at(1520, 740).show(prog(a2, 1.5, 0.6), { style: "fade" });
          s.cue("qr", a2 > 0.8, "ding", { note: 79, vol: 0.07 });
          habits.draw(s, 9, 0, 0.6);
          return { bloom: 0.5, threshold: 0.8, knee: 0.6, exposure: 1.0, vignette: 0.42, grain: 0.035, contrast: 1.05, saturation: 1.05 };
        },
      };
    },
  });
})();

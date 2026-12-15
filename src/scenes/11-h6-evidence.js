// 11 · 습관 6 — "다 했어요" 대신 증거. 정답을 아는 값을 심고, 화면과 숫자로 받는다.
// 실제 흐름: 검산 웨이퍼(52개 중 Short 4 · Speed 2 → 88.5%)를 심고 증거를 요구 → 숫자 전부 맞음 + 버그 발견
// → 고쳐 달라고 하자 버그 두 개를 더 찾아 고치고 커밋(309초 · 도구 34번).
(() => {
  const { clamp, lerp, ease, prog } = Deck.util;
  const kit = Deck.kit, V = Deck.V;
  const ROWS = [["수율", "88.5%", "88.5% (칸·상세·랏 평균)"], ["1 PASS", "46", "46"], ["3 Short", "4", "4"], ["7 Speed", "2", "2"], ["나머지 빈", "0", "모두 0"], ["합계", "52", "52"], ["빨간 표시", "있어야 함", "칸 · 상세 · ▼ 90% 미만"]];

  Deck.scene({
    id: "h6-evidence",
    title: "6단계 · 증거",
    bg: "#04050b",
    ink: "#ffffff",
    mood: 0.6,
    transition: "slide",
    beats: [
      { dur: 5.0, note: "v1 때 Claude가 '직접 해 보지 못한 게 있다'고 했죠. 그래서 6단계. 정답을 아는 값을 심습니다.\n다이 52개짜리 검산 웨이퍼를 만들었습니다. Short 4개, Speed 2개. 그러면 수율은 46/52, 88.5%여야 합니다.\n그리고 이렇게 시켰습니다. '다 됐습니다 말고, 실제 화면 캡처랑 숫자로 보여 줘.'" },
      { dur: 5.0, note: "61초 뒤. 뷰어와 별개로 파이썬으로 직접 세고, 화면을 캡처하고, 화면 글자까지 뽑아서 비교한 표가 왔습니다. 전부 맞음." },
      { dur: 4.6, note: "그런데 여기서 반전. '확인하다가 화면 배치 버그를 하나 찾았습니다. 웨이퍼가 1장이면 맵이 칸 밖으로 넘쳐 나옵니다.'\n25장짜리로만 봤으면 절대 몰랐을 버그입니다. 증거를 요구했더니 버그가 나왔습니다." },
      { dur: 4.8, note: "'고쳐줘. 고친 다음 둘 다 다시 캡처해서 확인하고 커밋해줘.' 5분 동안 도구를 34번 썼습니다.\n고치다가 생긴 버그 두 개를 스스로 더 찾았습니다. 글자 넘침, 그리고 상세 맵이 868px에서 791px로 줄어든 것. 측정으로 찾았습니다.\n마우스를 올렸을 때 뜨는 정보도 8곳 확인해서 화면에 찍어 왔습니다." },
      { dur: 3.0, note: "'다 했어요'는 믿지 말고, 증거로 받으세요. 정답을 아는 값을 심으면 AI도 저도 거짓말을 못 합니다." },
    ],
    create(ctx) {
      const { T, g } = ctx;
      const bg = V.bg(ctx);
      const habits = V.habits(ctx);
      const head = V.habitHead(ctx, 6, { y: 132 });
      const t9 = V.turn("09"), t10 = V.turn("10");
      // 3D 검산 웨이퍼
      const sc = new T.Scene(), cam = ctx.camera(30);
      const wf = V.wafer(V.waferIndex("check")); sc.add(wf);
      wf.u.uPal.value = 1; wf.u.uFail.value = 1; wf.u.uPass.value = 0.35;
      const ask = V.bubble(ctx, "다이 52개 중에 불량 6개(3 Short 4개, 7 Speed 2개)라서 수율은 46/52 = 88.5%가 나와야 해. … 증거로 보여줘. '다 됐습니다' 말고 실제 화면 캡처랑 숫자로.", "me", { w: 700, size: 26, label: "나" });
      const key = ctx.text("정답지 (내가 심은 값)", { size: 22, weight: 700, color: V.C.amber, align: "left", valign: "middle" });
      const keyV = ctx.text("52개 · Short 4 · Speed 2  →  46/52 = 88.5%", { size: 34, weight: 600, color: "#ffffff", align: "left", valign: "middle" });
      const keyB = ctx.shape("rect", { fill: V.C.amber, fillAlpha: 0.08, stroke: V.C.amber, strokeAlpha: 0.7, line: 1.5, radius: 16 });
      // 비교표
      const th = ["항목", "기대값", "뷰어 표시", "결과"].map((t) => ctx.text(t, { size: 22, weight: 600, color: "#9aa0c4", align: "left", valign: "middle" }));
      const cells = ROWS.map((r) => r.map((t, j) => ctx.text(t, { size: 28, weight: j === 0 ? 600 : 500, family: j === 0 ? "sans" : "sans", color: j === 1 ? V.C.amber : "#f1f2fa", align: "left", valign: "middle" })));
      const ok = ROWS.map(() => ctx.text("맞음", { size: 26, weight: 700, color: V.C.ai, align: "left", valign: "middle" }));
      const okB = ROWS.map(() => ctx.shape("rect", { fill: V.C.ai, fillAlpha: 0.14, stroke: V.C.ai, strokeAlpha: 0.7, line: 1.2, radius: 14 }));
      const rowL = ROWS.map(() => ctx.shape("line", { stroke: "#ffffff", strokeAlpha: 0.1, line: 1 }));
      const st9 = ctx.text(`${t9.sec}초 · 도구 ${t9.tools.length}번 · 파이썬으로 따로 세고, 캡처하고, 화면 글자까지 뽑아 비교`, { size: 22, weight: 500, family: "mono", color: "#9aa0c4", align: "left", valign: "middle" });
      // 반전: 버그
      const bug = V.card(ctx, "bug", { w: 1060, glow: "rgba(255,93,108,.55)" });
      const bugR = ctx.shape("rect", { fill: null, stroke: V.C.red, strokeAlpha: 1, line: 5, radius: 6 });
      const twist = ctx.text("그런데", { size: 30, weight: 700, color: V.C.red, align: "left", valign: "middle" });
      const bq = ctx.text("“확인하다가 화면 배치 버그를 하나 찾았습니다.\n웨이퍼가 1장이면 맵이 칸 밖으로 넘쳐 나옵니다.”", { size: 34, weight: 600, leading: 1.45, color: "#ffffff", align: "left", valign: "top", maxWidth: 640 });
      const bs = ctx.text("25장짜리 랏으로만 봤으면 못 찾았을 버그", { size: 24, weight: 500, color: "#c3c8e6", align: "left", valign: "middle" });
      // 고침
      const fixed = V.card(ctx, "fixed", { w: 760 }), proof = V.card(ctx, "proof", { w: 760, glow: "rgba(95,227,192,.45)" });
      const fl = ["고친 것 (스스로 찾은 2개 포함)", "1  맵 넘침 · 검산 맵 883px → 227px, 칸 안으로", "2  수율 글자 넘침 · 처음 고친 버전 캡처에서 발견", "3  상세 맵 868px → 791px로 줄어듦 · 측정으로 발견", "+  마우스 정보 8곳 확인 → 화면 왼쪽 아래에 찍어 옴"]
        .map((t, i) => ctx.text(t, { size: i ? 24 : 26, weight: i ? 500 : 700, color: i ? "#eef0fa" : V.C.ai, align: "left", valign: "middle" }));
      const st10 = ctx.text(`${t10.sec}초 · 도구 ${t10.tools.length}번 · $${t10.cost.toFixed(2)} · 커밋 7cfc01c`, { size: 24, weight: 600, family: "mono", color: V.C.ai, align: "left", valign: "middle" });
      const fin = ctx.text("정답을 아는 값을 심고, 화면과 숫자로 받는다", { size: 58, weight: 700, tracking: -0.03, color: "#ffffff", align: "center", valign: "middle", shadow: { blur: 24, alpha: 0.6 } });
      return {
        async init() { await Promise.all([bug.ready, fixed.ready, proof.ready]); },
        render(s, hdr) {
          const a0 = s.at(0), a1 = s.at(1), a2 = s.at(2), a3 = s.at(3), a4 = s.at(4);
          bg.draw(hdr, s, { k: 1, hue: a2 >= 0 && a3 < 0 ? 0.15 : 0.5, warm: a2 >= 0 && a3 < 0 ? 0.6 * prog(a2, 0, 0.6) * (1 - prog(a3, 0, 0.6)) : 0 });
          head.draw(prog(a0, 0, 1.0, ease.linear), prog(a1, 0, 0.5));
          // 3D 웨이퍼: 0에 크게 → 1에서 왼쪽으로 작게
          const wk = prog(a0, 0.2, 1.2, ease.out3) * (1 - prog(a2, 0, 0.6));
          if (wk > 0.001) {
            const m = prog(a1, 0, 1.0, ease.inOut3);
            wf.position.set(lerp(-3.0, -5.0, m), lerp(-0.5, -0.2, m), 0); wf.scale.setScalar(lerp(3.0, 1.85, m));
            wf.rotation.set(lerp(-0.55, -0.35, m), lerp(0.35, 0.5, m), s.time * 0.03);
            wf.u.uA.value = wk; wf.u.uSweep.value = lerp(0, 1.05, prog(a0, 0.4, 1.8, ease.linear)); wf.u.uDieScale.value = 0.32; wf.u.uCenter.value = 14; // 검산 웨이퍼(8×8)는 칸 14가 중심
            cam.position.set(0, 0, 16); cam.lookAt(0, 0, 0);
            wf.sync(s, cam); ctx.draw(sc, cam, hdr);
          }
          const qk = prog(a0, 0.8, 0.7, ease.out3) * (1 - prog(a1, 0, 0.5));
          ask.center(1420, 400 + (1 - qk) * 30, 1).alpha(qk);
          const kk = prog(a0, 2.2, 0.7, ease.out3) * (1 - prog(a2, 0, 0.5));
          const ky = lerp(700, 220, prog(a1, 0, 0.9, ease.inOut3)), kx = lerp(1060, 740, prog(a1, 0, 0.9, ease.inOut3));
          keyB.rect(kx, ky - 50, 820, 120).alpha(kk);
          key.at(kx + 30, ky - 18).show(kk, { style: "fade" });
          keyV.at(kx + 30, ky + 28).show(kk, { style: "fade" });
          s.cue("key", a0 > 2.2, "stamp", { vol: 0.07 });
          // 비교표
          const tk = prog(a1, 0.6, 0.6) * (1 - prog(a2, 0, 0.5));
          const TX = [740, 960, 1150, 1560], TY = 380;
          th.forEach((t, j) => t.at(TX[j], TY).show(tk, { style: "fade" }));
          ROWS.forEach((r, i) => {
            const y = TY + 60 + i * 64, q = prog(a1, 0.8 + i * 0.28, 0.5, ease.out3) * (1 - prog(a2, 0, 0.5));
            rowL[i].path([[740, y + 32], [1720, y + 32]]).alpha(q);
            r.forEach((_, j) => cells[i][j].at(TX[j] + (1 - q) * 20, y).show(q, { style: "fade" }));
            const o = prog(a1, 1.1 + i * 0.28, 0.4, ease.out3) * (1 - prog(a2, 0, 0.5));
            okB[i].center(TX[3] + 40, y, 96 * ease.outBack(clamp(o)), 40).alpha(o);
            ok[i].at(TX[3] + 14, y + 1).show(o, { style: "fade" });
            s.cue("ok" + i, a1 > 1.1 + i * 0.28, "blip", { note: 79 + i, vol: 0.05 });
          });
          st9.at(740, 930).show(prog(a1, 3.2, 0.6) * (1 - prog(a2, 0, 0.4)), { style: "fade" });
          // 반전
          const bk = prog(a2, 0.5, 0.8, ease.out3) * (1 - prog(a3, 0, 0.6));
          const shake = Math.exp(-Math.max(0, a2 - 0.5) * 4) * Math.sin(s.time * 70) * 10 * (a2 > 0.5 ? 1 : 0);
          bug.center(620 + shake, 560, 1).alpha(bk);
          s.cue("bug", a2 > 0.5, "impact", { vol: 0.1 });
          // 넘친 맵 테두리 (원본 1600×900 기준 대략 맵 영역)
          const [rx0, ry0] = bug.map(620 + shake, 560, 1, 0, 70, 1600, 900), [rx1, ry1] = bug.map(620 + shake, 560, 1, 1020, 900, 1600, 900);
          const pul = 0.6 + 0.4 * Math.sin(s.time * 6);
          bugR.rect(rx0, ry0, rx1 - rx0, ry1 - ry0).alpha(bk * prog(a2, 1.2, 0.4) * pul);
          twist.at(1210, 330).show(prog(a2, 0, 0.5) * (1 - prog(a3, 0, 0.5)), { style: "fade" });
          bq.at(1210, 380).show(prog(a2, 0.9, 1.4, ease.linear) * (1 - prog(a3, 0, 0.5)), { style: "fade", by: "word", stagger: 0.6 });
          bs.at(1210, 600).show(prog(a2, 2.6, 0.6) * (1 - prog(a3, 0, 0.5)), { style: "fade" });
          // 고침
          const fk = prog(a3, 0.2, 0.8, ease.out3) * (1 - prog(a4, 0, 0.6));
          fixed.center(520, 430 + (1 - fk) * 40, 0.92, -0.02).alpha(fk);
          proof.center(700, 640 + (1 - fk) * 60, 0.92, 0.015).alpha(prog(a3, 0.6, 0.8, ease.out3) * (1 - prog(a4, 0, 0.6)));
          fl.forEach((t, i) => t.at(1150, 330 + i * 62).show(prog(a3, 0.6 + i * 0.4, 0.5) * (1 - prog(a4, 0, 0.5)), { style: "fade" }));
          st10.at(1150, 680).show(prog(a3, 2.8, 0.6) * (1 - prog(a4, 0, 0.5)), { style: "fade" });
          s.cue("fix", a3 > 0.2, "whoosh", { vol: 0.06 });
          fin.at(960, 470).show(prog(a4, 0.3, 1.0, ease.linear), { style: "rise", stagger: 0.25 });
          habits.draw(s, 5, 6, 1, prog(a4, 1.2, 1.0));
          s.cue("habit", a4 > 1.7, "chime", { note: 79, vol: 0.08 });
          return { bloom: 0.55, threshold: 0.75, knee: 0.6, exposure: 1.0, vignette: 0.42, grain: 0.035, ca: 0.1 + Math.abs(shake) * 0.05, contrast: 1.05, saturation: 1.05 };
        },
      };
    },
  });
})();

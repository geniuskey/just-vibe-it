// 05 · 습관 1 — 회사 데이터는 "어디로 가는지"부터.
// 내 PC → 회사 밖 서버로 흘러가는 데이터 꾸러미, 시리즈의 보안 약속 세 줄,
// 그리고 실제 첫 프롬프트(연습용 가짜 데이터) → 터미널에 그려 본 텍스트 맵 → 3D 웨이퍼 25장.
(() => {
  const { clamp, lerp, ease, prog } = Deck.util;
  const kit = Deck.kit, V = Deck.V;

  Deck.scene({
    id: "h1-data",
    title: "습관 1 · 데이터",
    bg: "#04050b",
    ink: "#ffffff",
    mood: 0.5,
    transition: "slide",
    beats: [
      { dur: 4.2, note: "첫마디 전에 습관 1번. 회사 데이터는 '어디로 가는지'부터 봅니다.\n프롬프트에 붙여 넣은 표, 끌어다 놓은 파일, 캡처 한 장… 올린 순간 이미 회사 밖 서버로 보낸 겁니다." },
      { dur: 4.6, note: "그래서 시리즈 내내 지키는 약속 세 줄입니다.\n회사 기밀·실데이터는 사내 승인 도구에서만, 애매하면 넣지 않는다. 키·비밀번호는 코드에도 대화에도 남기지 않는다. 그리고 회사 정책이 이 자료보다 우선한다." },
      { dur: 12.5, note: "그래서 제 첫마디는 이랬습니다. '회사 데이터는 아직 쓰지 않을 거니까, 연습용 가짜 데이터부터 만들어 줘.'\n보세요. 시키지도 않았는데 패턴이 제대로 들어갔는지 터미널에 글자로 웨이퍼를 그려서 스스로 확인합니다. 가운데 대각선, 이게 스크래치입니다." },
      { dur: 4.2, note: "37초 만에 웨이퍼 25장, 15,525행짜리 가짜 랏이 생겼습니다. 엣지 링 넉 장, 스크래치 한 장, 센터 클러스터 한 장.\n회사 데이터는 0행입니다. 이게 습관 1번입니다." },
    ],
    create(ctx) {
      const { T, g } = ctx;
      const bg = V.bg(ctx);
      const habits = V.habits(ctx);
      const head = V.habitHead(ctx, 1);
      const lot = V.lotGrid(ctx, "lot1");
      // 데이터 경로
      const boxL = ctx.shape("rect", { fill: "#b69cff", fillAlpha: 0.08, stroke: "#b69cff", strokeAlpha: 0.8, line: 2, radius: 22 });
      const boxR = ctx.shape("rect", { fill: "#ffb35c", fillAlpha: 0.07, stroke: "#ffb35c", strokeAlpha: 0.8, line: 2, radius: 22 });
      const fence = ctx.shape("line", { stroke: "#ff5d6c", strokeAlpha: 0.7, line: 2, dash: 12 });
      const fenceT = ctx.text("회사 경계", { size: 22, weight: 600, color: "#ff8f99", align: "center", valign: "middle" });
      const lL = ctx.text("내 PC", { size: 36, weight: 600, color: "#ffffff", align: "center", valign: "middle" });
      const lR = ctx.text("AI 서비스 서버", { size: 36, weight: 600, color: "#ffffff", align: "center", valign: "middle" });
      const sL = ctx.text("프롬프트 · 붙여 넣은 표 · 파일 · 캡처", { size: 22, weight: 400, color: "#c9c0f2", align: "center", valign: "middle" });
      const sR = ctx.text("회사 밖", { size: 22, weight: 500, color: "#ffd2a0", align: "center", valign: "middle" });
      const pk = Array.from({ length: 10 }, () => ctx.shape("rect", { fill: "#e6dcff", fillAlpha: 0.95, radius: 4, glow: 0.8, glowColor: "#b69cff" }));
      const big = ctx.text("올린 것 = 이미 보낸 것", { size: 58, weight: 700, tracking: -0.035, color: "#ffffff", align: "center", valign: "middle", shadow: { blur: 30, alpha: 0.5 } });
      const PROM = [
        "회사 기밀 · 실데이터는 사내 승인 도구에서만 — 애매하면 넣지 않는다",
        "API 키 · 비밀번호는 코드 · 대화 · 커밋에 남기지 않는다 — 새어 나갔다면 삭제가 아니라 재발급",
        "회사 정책이 이 자료보다 우선한다",
      ];
      const pr = PROM.map((t) => ctx.text(t, { size: 33, weight: 500, color: "#ffffff", align: "left", valign: "middle", maxWidth: 1500 }));
      const prn = PROM.map((_, i) => ctx.text(String(i + 1), { size: 28, weight: 700, family: "mono", color: "#ff8f99", align: "center", valign: "middle" }));
      const prc = PROM.map(() => ctx.shape("circle", { stroke: "#ff8f99", strokeAlpha: 0.8, line: 2 }));
      const prh = ctx.text("시리즈의 약속", { size: 26, weight: 600, color: "#ff8f99", align: "left", valign: "middle" });
      // 터미널: 실제 첫 턴
      const T1 = V.turn("01");
      const ascii = T1.tools[2].full.split("\n");
      const w12 = ascii.slice(ascii.indexOf("W 12") + 1, ascii.indexOf("W 18"));
      const term = V.term(ctx, { w: 1060, h: 900, size: 19, speed: 1.6 });
      term.set([
        { k: "me", t: T1.prompt, pause: 0.2 },
        { k: "think", t: "생각하는 중…", d: 0.9 },
        { k: "tool", t: `Write(${T1.tools[0].a})` },
        { k: "tool", t: `Bash(${T1.tools[1].a.split(" && ")[0]})` },
        { k: "res", t: "다이 수/웨이퍼: 621, 총 행 수: 15525 -> wafer_lot_fake.csv", max: 1 },
        { k: "gap" },
        { k: "ai", t: T1.notes[0] },
        { k: "tool", t: "Bash(python3 -c \"…패턴 웨이퍼를 글자로 그리기…\")" },
        { k: "res", t: "W 12", max: 1 },
        ...w12.map((l) => ({ k: "pre", t: l.replace(/\s+$/, ""), col: "#8ee0c8" })),
      ]);
      const quote = ctx.text("“회사 데이터는 아직 쓰지 않을 거니까,\n연습용 가짜 데이터부터”", { size: 40, weight: 600, leading: 1.45, color: "#e9e2ff", align: "left", valign: "middle" });
      const cap = ctx.text("37초 · 도구 3번 · 가짜 랏 15,525행", { size: 26, weight: 500, color: "#9fe8d2", align: "left", valign: "middle" });
      const fin = ctx.text("웨이퍼 25장. 회사 데이터는 0행.", { size: 52, weight: 600, tracking: -0.03, color: "#ffffff", align: "center", valign: "middle", shadow: { blur: 24, alpha: 0.6 } });
      return {
        render(s, hdr) {
          const a0 = s.at(0), a1 = s.at(1), a2 = s.at(2), a3 = s.at(3);
          bg.draw(hdr, s, { k: 1, hue: a2 >= 0 ? 0.7 : 0.3, warm: 0.4 * prog(a0, 0.5, 1) * (1 - prog(a2, 0, 1)), grid: a3 >= 0 ? 0.5 : 0 });
          // 3D 랏
          if (a3 >= 0) lot.draw(hdr, s, { a: 1, enter: prog(a3, 0, 2.0, ease.linear), sweep: lerp(0, 1.05, prog(a3, 0.4, 2.4, ease.linear)), tilt: 0.5, yaw: Math.sin(s.time * 0.15) * 0.06, fail: 0.6, spin: 1, cy: 0.15, zoom: 23, scale: 0.86, spread: 0.84 });
          const out0 = prog(a1, 0, 0.6) + prog(a2, 0, 0.5);
          head.draw(prog(a0, 0, 1.0, ease.linear), clamp(prog(a2, 0, 0.6)));
          // 데이터 경로 (0)
          const pa = prog(a0, 0.6, 0.8, ease.out3) * (1 - prog(a1, 0, 0.5));
          const LX = 520, RX = 1400, Y = 560;
          boxL.center(LX, Y, 360, 200).alpha(pa); boxR.center(RX, Y, 360, 200).alpha(pa);
          lL.at(LX, Y - 22).show(pa, { style: "fade" }); sL.at(LX, Y + 34).show(pa, { style: "fade" });
          lR.at(RX, Y - 22).show(pa, { style: "fade" }); sR.at(RX, Y + 34).show(pa, { style: "fade" });
          fence.path([[960, 420], [960, 700]]).alpha(pa * 0.9); fenceT.at(960, 400).show(pa, { style: "fade" });
          pk.forEach((p, i) => {
            const t = ((s.time * 0.45 + i / pk.length) % 1);
            const x = lerp(LX + 190, RX - 190, t), y = Y + Math.sin(t * Math.PI) * -46 + (i % 3 - 1) * 14;
            p.center(x, y, 18, 12).alpha(pa * Math.sin(t * Math.PI) * prog(a0, 1.2, 0.6));
          });
          big.at(960, 820).show(prog(a0, 1.8, 1.0, ease.linear) * (1 - prog(a1, 0, 0.5)), { style: "rise", stagger: 0.3 });
          s.cue("big", a0 > 1.8, "stamp", { vol: 0.07 });
          // 약속 세 줄 (1)
          const pb = 1 - prog(a2, 0, 0.5);
          prh.at(200, 330).show(prog(a1, 0.2, 0.6) * pb, { style: "fade" });
          PROM.forEach((_, i) => {
            const p = prog(a1, 0.5 + i * 0.9, 0.8, ease.out3) * pb, y = 430 + i * 140;
            prc[i].circle(220, y, 28 * ease.outBack(clamp(p))).alpha(p); prn[i].at(220, y + 1).show(p, { style: "fade" });
            pr[i].at(280, y).show(p, { style: "rise", stagger: 0.2, by: "word" });
            s.cue("p" + i, a1 > 0.5 + i * 0.9, "tock", { vol: 0.06 });
          });
          // 터미널 (2)
          const tk = prog(a2, 0.2, 0.8, ease.out3) * (1 - prog(a3, 0, 0.6, ease.in2));
          if (a2 >= 0) term.at(Math.max(0, a2 - 0.4)).center(1300, 560 + (1 - tk) * 30, 0.98).alpha(tk);
          quote.at(130, 420).show(prog(a2, 0.6, 1.0, ease.linear) * (1 - prog(a3, 0, 0.5)), { style: "rise", stagger: 0.2, by: "word" });
          cap.at(140, 600).show(prog(a2, 9.5, 0.8) * (1 - prog(a3, 0, 0.5)), { style: "fade" });
          s.ticks("type", a2 > 0.4 && a2 < 4.2 ? Math.floor(a2 * 12) : 0, "key");
          s.cue("ascii", a2 > 7.6, "shimmer", { vol: 0.05 });
          // 끝 (3)
          fin.at(960, 150).show(prog(a3, 1.2, 1.0, ease.linear), { style: "rise", stagger: 0.3 });
          s.cue("rise", a3 > 0.05, "swell", { vol: 0.07 });
          const hp = prog(a3, 2.4, 1.0);
          habits.draw(s, 0, 1, a3 >= 0 ? 1 : prog(a0, 0.5, 0.8) * 0.7, hp);
          s.cue("habit", a3 > 2.9, "chime", { note: 79, vol: 0.08 });
          return { bloom: 0.6, threshold: 0.7, knee: 0.6, exposure: 1.0, vignette: 0.42, grain: 0.035, ca: 0.15, contrast: 1.05, saturation: 1.08 };
        },
      };
    },
  });
})();

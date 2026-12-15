// 01 · 질문 — 실시간 Q&A 화면. 좋아요가 붙으며 질문들이 자리를 바꾸고,
// 맨 아래에서 치고 올라온 「그래서, 어떻게 하는데요?」가 커져서 이 발표의 제목이 된다.
(() => {
  const { clamp, lerp, ease, prog } = Deck.util;
  const kit = Deck.kit, V = Deck.V;
  // 예시 질문 (발표 때 실제로 올라온 질문으로 바꿔 읽어도 된다). [질문, 시작 좋아요, 끝 좋아요]
  const QS = [
    ["코딩을 하나도 몰라도 되나요?", 14, 21],
    ["회사 데이터를 넣어도 돼요?", 16, 24],
    ["프롬프트는 어떻게 써요?", 11, 17],
    ["AI가 틀리면 어떻게 알아요?", 8, 13],
    ["돈은 얼마나 들어요?", 6, 9],
    ["그래서, 어떻게 하는데요?", 3, 58],
  ];
  const KEY = 5;

  Deck.scene({
    id: "question",
    title: "그래서, 어떻게 하는데요?",
    bg: "#04050b",
    ink: "#ffffff",
    hud: false,
    mood: 0.35,
    transition: "fade",
    beats: [
      { dur: 5.0, note: "방금 Q&A에 올라온 질문들입니다. (실제로 올라온 질문으로 바꿔 읽기)\n코딩 몰라도 되냐, 회사 데이터 넣어도 되냐… 그런데 좋아요가 제일 빨리 붙는 질문이 있습니다." },
      { dur: 3.2, note: "「그래서, 어떻게 하는데요?」\n앞 시간에는 '이런 걸 만들었다'를 보여 드렸습니다. 이번 한 시간은 '어떻게'에 답하겠습니다." },
      { dur: 3.0, note: "원칙만 늘어놓지 않겠습니다. 빈 폴더에서 도구 하나를 실제로 만든 기록을 예제로, 바이브 코딩의 흐름을 보여 드리겠습니다.\n저는 김의윤입니다." },
    ],
    create(ctx) {
      const { T, g } = ctx;
      const bg = V.bg(ctx);
      // 뒤에서 천천히 도는 웨이퍼(3D)
      const sc = new T.Scene(), cam = ctx.camera(32);
      cam.position.set(0, 0, 7);
      const wf = V.wafer(V.waferIndex("lot1", 12));
      wf.u.uSweep.value = 2; wf.u.uFail.value = 0.9; wf.u.uDieScale.value = 1;
      sc.add(wf);

      const CW = 860, CH = 104;
      const cards = QS.map(([q], i) => ctx.panel(CW + 40, CH + 40, { ppu: 2, draw: (c, w, h, n, hot) => {
        c.save(); c.shadowColor = hot ? "rgba(150,120,255,.55)" : "rgba(0,0,0,.45)"; c.shadowBlur = hot ? 34 : 22; c.shadowOffsetY = hot ? 0 : 8;
        kit.rr(c, 20, 20, CW, CH, 20); c.fillStyle = hot ? "#1c1838" : "#121524"; c.fill(); c.restore();
        c.strokeStyle = hot ? "rgba(182,156,255,.8)" : "rgba(160,170,220,.18)"; c.lineWidth = 1.5; kit.rr(c, 20.75, 20.75, CW - 1.5, CH - 1.5, 20); c.stroke();
        c.font = `500 34px ${kit.SANS}`; c.fillStyle = "#f2f3fa"; c.textBaseline = "middle"; c.textAlign = "left";
        c.fillText(q, 60, 20 + CH / 2 + 1);
        // 좋아요
        c.font = `600 30px ${kit.MONO}`; c.textAlign = "right"; c.fillStyle = hot ? "#d9ccff" : "#9aa0c4";
        c.fillText(String(n), 20 + CW - 40, 20 + CH / 2 + 2);
        const hx = 20 + CW - 40 - c.measureText(String(n)).width - 34, hy = 20 + CH / 2;
        c.fillStyle = hot ? "#b69cff" : "#6d7398"; c.beginPath();
        c.moveTo(hx, hy + 10); c.bezierCurveTo(hx - 18, hy - 2, hx - 12, hy - 16, hx, hy - 7); c.bezierCurveTo(hx + 12, hy - 16, hx + 18, hy - 2, hx, hy + 10); c.fill();
      } }));
      const head = ctx.text("실시간 Q&A  ·  좋아요 순", { size: 24, weight: 600, color: "#8f96c2", align: "left", valign: "middle", tracking: 0.04 });
      const title = ctx.text("그래서, 어떻게 하는데요?", { size: 132, weight: 600, tracking: -0.045, color: "#ffffff", align: "center", valign: "middle", shadow: { blur: 40, alpha: 0.5 } });
      const sub = ctx.text("웨이퍼 맵 뷰어 하나를, 빈 폴더에서 공유까지. 실제로 만든 기록으로 답합니다.", { size: 34, weight: 400, color: "#cfd3ee", align: "center", valign: "middle" });
      const who = ctx.text("김의윤 (DSDN Edwin)", { size: 28, weight: 500, color: V.C.me, align: "center", valign: "middle", tracking: 0.02 });
      const line = ctx.shape("rect", { fill: "#b69cff", fillAlpha: 0.7, radius: 2 });

      const likes = (i, t) => {
        const [, a, b] = QS[i];
        if (i === KEY) return a + (b - a) * ease.inOut3(prog(t, 1.2, 3.4));
        return a + (b - a) * ease.out2(prog(t, 0.2 + i * 0.15, 3.6));
      };
      return {
        render(s, hdr) {
          const a0 = s.at(0), a1 = s.at(1), a2 = s.at(2);
          const t0 = a0 < 0 ? 0 : a0;
          bg.draw(hdr, s, { k: 0.8 + 0.4 * prog(a1, 0, 1), hue: 0.35 });
          // 웨이퍼: 제목이 생긴 뒤 뒤쪽에서 나타난다
          const wk = prog(a1, 0.6, 2.4, ease.out2);
          if (wk > 0) {
            wf.position.set(3.5, -1.9, -1.5); wf.scale.setScalar(2.5);
            wf.rotation.set(-1.0, 0.25, s.time * 0.05);
            wf.u.uA.value = wk * 0.42; wf.u.uSweep.value = lerp(0, 1.05, prog(a1, 0.6, 3.5, ease.linear)); wf.u.uLineK.value = prog(a2, 0.5, 1.5) * 0.8;
            wf.sync(s, cam); ctx.draw(sc, cam, hdr);
          }
          // 카드 목록: 좋아요가 많을수록 위로 (부드러운 순위)
          const L = QS.map((_, i) => likes(i, t0));
          const go = prog(a1, 0, 1.1, ease.inOut3);
          head.at(530, 186).show(prog(a0, 0, 0.8) * (1 - go), { style: "fade" });
          QS.forEach((_, i) => {
            let rank = 0; L.forEach((v, j) => { if (j !== i) rank += 1 / (1 + Math.exp(-(v - L[i]) * 1.6)); });
            const y = 280 + rank * 128, x = 960;
            const enter = prog(a0, 0.1 + i * 0.09, 0.7, ease.out3);
            const n = Math.round(L[i]);
            const hot = i === KEY && n > 30;
            cards[i].redraw(`${n}${hot}`, n, hot);
            if (i === KEY) {
              // 고른 질문: 가운데로 와서 커지고, 제목으로 바뀐다
              const cy = lerp(y, 540, go), sc2 = lerp(1, 1.5, go) + Math.sin(s.time * 3) * 0.004 * (1 - go);
              const fade = 1 - prog(a1, 0.55, 0.5, ease.in2);
              cards[i].center(x, cy + (1 - enter) * 40, sc2).alpha(enter * fade);
            } else {
              const away = go;
              cards[i].center(x + (i % 2 ? 1 : -1) * away * 140, y + (1 - enter) * 40 + away * 60, 1 - away * 0.06).alpha(enter * (1 - away));
            }
          });
          // 제목
          const tUp = prog(a2, 0, 1.0, ease.inOut3);
          title.at(960, lerp(540, 450, tUp)).show(prog(a1, 0.5, 1.2, ease.linear), { style: "blur", stagger: 0.35 });
          line.center(960, 560, 140 * prog(a2, 0.3, 0.8, ease.out3), 3).alpha(prog(a2, 0.3, 0.5));
          sub.at(960, 628).show(prog(a2, 0.5, 1.2, ease.linear), { style: "rise", stagger: 0.2, by: "word" });
          who.at(960, 712).show(prog(a2, 1.2, 1.0, ease.linear), { style: "fade" });
          // 소리
          s.ticks("likes", Math.round(L[KEY]) >> 2, "tick");
          s.cue("pick", a1 > 0.05, "whoosh", { vol: 0.07 });
          s.cue("title", a1 > 0.55, "swell", { vol: 0.09 });
          s.cue("who", a2 > 1.2, "chime", { note: 76, vol: 0.06 });
          const flash = Math.exp(-Math.max(0, (a1 - 0.6)) * 4) * (a1 > 0.6 ? 1 : 0);
          return { bloom: 0.55 + flash * 0.6, threshold: 0.75, knee: 0.6, exposure: 1.0 + flash * 0.25, vignette: 0.45, grain: 0.04, ca: 0.2, contrast: 1.05, saturation: 1.05 };
        },
      };
    },
  });
})();

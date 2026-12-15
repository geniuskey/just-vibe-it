// 08 · 첫 결과 — 에이전트 루프. 실제 도구 호출 18번이 고리(읽기 → 실행 → 확인)를 돌며 빛난다.
// 그 끝에 v1 화면(실제)이 열리고, Claude가 스스로 "직접 해 보지 못한 것"을 밝힌 문장이 남는다.
(() => {
  const { clamp, lerp, ease, prog } = Deck.util;
  const kit = Deck.kit, V = Deck.V;
  const kind = (t) => (t.n === "Read" && /png/.test(t.a) ? 2 : /Chrome/.test(t.a) ? 2 : t.n === "Skill" || t.n === "Read" || /palette|cat |sed -n|grep/.test(t.a) ? 0 : 1);
  const NODES = [["맥락 모으기", "스킬 · 문서 · 색 검증", "#b69cff"], ["실행", "쓰기 · 고치기 · 돌리기", "#ffb35c"], ["확인", "스스로 화면을 찍어 봄", "#5fe3c0"]];

  Deck.scene({
    id: "build",
    title: "첫 결과",
    bg: "#04050b",
    ink: "#ffffff",
    mood: 0.6,
    transition: "iris",
    beats: [
      { dur: 7.0, note: "'이대로 만들어줘' 다음 3분 동안 일어난 일입니다. 도구를 18번 썼습니다.\n색 고르는 스킬을 읽고, 색약까지 고려해 색을 검증하고, HTML을 쓰고, 크롬으로 직접 화면을 찍어서 눈으로 확인하고, 고치고.\n이 고리가 에이전트입니다. 챗봇은 답을 주고 끝나지만, 이건 확인될 때까지 돕니다." },
      { dur: 3.6, note: "그리고 나온 첫 화면. 랏 평균 수율, 90% 미만 다섯 장이 빨갛게, 엣지 링과 스크래치가 벌써 보입니다.\n여기까지 제가 한 건 메시지 세 개입니다." },
      { dur: 4.2, note: "제가 이 답에서 제일 좋았던 부분은 이 문장입니다. '끌어다 놓기와 마우스를 올렸을 때 뜨는 정보는 아직 실제로 해 보지 않았습니다. 회의 전에 한 번 직접 해 보세요.'\n뭘 확인했고 뭘 못 했는지 구분해서 말해 줍니다. 이걸 그냥 믿지 않고 증거로 받는 법은 조금 뒤 습관 6번에서." },
    ],
    create(ctx) {
      const { T, g } = ctx;
      const bg = V.bg(ctx);
      const habits = V.habits(ctx);
      const t3 = V.turn("03");
      const tools = t3.tools.map((t) => ({ ...t, k: kind(t) }));
      const CX = 960, CY = 520, R = 300;
      const ang = (k) => -Math.PI / 2 + k * (Math.PI * 2 / 3);
      const ring = ctx.shape("circle", { stroke: "#ffffff", strokeAlpha: 0.16, line: 2 });
      const arcs = [0, 1, 2].map((k) => ctx.shape("arc", { stroke: NODES[k][2], strokeAlpha: 0.9, line: 4, glow: 0.8, glowColor: NODES[k][2] }));
      const nodeC = NODES.map(([, , c]) => ctx.shape("circle", { fill: c, fillAlpha: 0.14, stroke: c, strokeAlpha: 0.9, line: 2, glow: 0.5, glowColor: c }));
      const nodeT = NODES.map(([a, , c]) => ctx.text(a, { size: 30, weight: 700, color: "#ffffff", align: "center", valign: "middle" }));
      const nodeS = NODES.map(([, b]) => ctx.text(b, { size: 20, weight: 400, color: "#c3c8e6", align: "center", valign: "middle" }));
      const orb = ctx.shape("circle", { fill: "#ffffff", fillAlpha: 1, glow: 1.2, glowColor: "#ffffff" });
      const feed = Array.from({ length: 7 }, () => ctx.text("-", { size: 21, weight: 500, family: "mono", color: "#cfd3ee", align: "left", valign: "middle" }));
      const dots = Array.from({ length: 7 }, () => ctx.shape("circle", { fill: "#5fe3c0", fillAlpha: 1 }));
      const count = ctx.text("0", { size: 120, weight: 300, tracking: -0.04, color: "#ffffff", align: "center", valign: "middle" });
      const countL = ctx.text("번째 도구", { size: 24, weight: 500, color: "#aeb4d8", align: "center", valign: "middle" });
      const stat = ctx.text(`${t3.sec}초 · 도구 ${t3.tools.length}번 · $${t3.cost.toFixed(2)}`, { size: 28, weight: 600, family: "mono", color: V.C.ai, align: "center", valign: "middle" });
      const v1 = V.card(ctx, "v1", { w: 1280, glow: "rgba(95,227,192,.45)" });
      const vlab = ctx.text("v1 · 실제 첫 화면", { size: 24, weight: 600, color: V.C.ai, align: "left", valign: "middle" });
      const honest = V.plain(t3.reply).split("\n").find((l) => /아직 실제로 해 보지 않았습니다/.test(l)) || "";
      const hq = ctx.text("“" + honest.replace(/^.*?(CSV를 끌어다)/, "$1").trim() + "”", { size: 34, weight: 500, leading: 1.5, color: "#ffffff", align: "left", valign: "middle", maxWidth: 1300 });
      const hl = ctx.text("Claude가 스스로 밝힌 것", { size: 24, weight: 600, color: V.C.amber, align: "left", valign: "middle" });
      const N = tools.length, TD = 5.4 / N;
      return {
        async init() { await v1.ready; },
        render(s, hdr) {
          const a0 = s.at(0), a1 = s.at(1), a2 = s.at(2);
          bg.draw(hdr, s, { k: 1, hue: 0.5, grid: 0.5, floor: 880 });
          const outR = prog(a1, 0, 0.7, ease.in2);
          const rk = prog(a0, 0, 0.9, ease.out3) * (1 - outR);
          ring.circle(CX, CY, R).alpha(rk);
          const t = a0 - 1.0, i = clamp(Math.floor(t / TD), -1, N - 1), lt = t - i * TD;
          // 지금 도구가 가는 마디
          const cur = i >= 0 ? tools[i] : null;
          const prevK = i > 0 ? tools[i - 1].k : 0;
          const from = ang(prevK), to = cur ? ang(cur.k) : from;
          let da = to - from; if (da <= 0) da += Math.PI * 2; if (cur && cur.k === prevK) da = Math.PI * 2;
          const tp = ease.inOut2(clamp(lt / (TD * 0.8)));
          const oa = from + da * (i >= 0 ? tp : 0);
          orb.circle(CX + Math.cos(oa) * R, CY + Math.sin(oa) * R, 9).alpha(rk * (i >= 0 && i < N ? 1 : 0.3));
          NODES.forEach((_, k) => {
            const a = ang(k), x = CX + Math.cos(a) * R, y = CY + Math.sin(a) * R;
            const hit = cur && cur.k === k ? Math.exp(-Math.max(0, lt - TD * 0.8) * 5) * (lt > TD * 0.8 ? 1 : 0) : 0;
            nodeC[k].circle(x, y, 74 + hit * 12).alpha(rk);
            nodeC[k].style({ glow: 0.4 + hit * 1.2 });
            nodeT[k].at(x, y - 8).show(rk, { style: "fade" });
            nodeS[k].at(x, y + 112).show(rk * 0.9, { style: "fade" });
            const used = tools.slice(0, i + 1).filter((tt) => tt.k === k).length;
            arcs[k].arc(x, y, 90, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (used / Math.max(1, tools.filter((tt) => tt.k === k).length))).alpha(rk * (used ? 1 : 0));
          });
          s.ticks("tool", i + 1, "tick");
          count.set(String(Math.max(0, i + 1))).at(CX, CY - 10).show(rk, { style: "fade" });
          countL.at(CX, CY + 62).show(rk, { style: "fade" });
          // 오른쪽 기록
          for (let j = 0; j < feed.length; j++) {
            const k = i - j;
            const tt = k >= 0 ? tools[k] : null;
            const a = tt ? rk * (j === 0 ? clamp(lt / 0.2) : 1) * (1 - j / feed.length) : 0;
            if (tt) feed[j].set(`${tt.n}(${tt.a.slice(0, 34)}${tt.a.length > 34 ? "…" : ""})`);
            feed[j].at(1350, 300 + j * 52).show(a, { style: "fade" });
            if (tt) (dots[j]._k !== tt.k ? (dots[j]._k = tt.k, dots[j].style({ fill: NODES[tt.k][2] })) : dots[j]).circle(1332, 300 + j * 52, 6).alpha(a);
          }
          stat.at(CX, 950).show(prog(a0, 6.4, 0.6) * (1 - outR), { style: "fade" });
          // v1
          const vk = prog(a1, 0.2, 1.0, ease.out3), up = prog(a2, 0, 0.9, ease.inOut3);
          v1.center(960, lerp(560, 420, up) + (1 - vk) * 80, lerp(lerp(0.7, 1, vk), 0.66, up)).alpha(vk);
          vlab.at(lerp(340, 540, up), lerp(130, 160, up)).show(vk * (1 - up), { style: "fade" });
          s.cue("v1", a1 > 0.2, "swell", { vol: 0.08 });
          hl.at(320, 830).show(prog(a2, 0.6, 0.6), { style: "fade" });
          hq.at(320, 900).show(prog(a2, 0.8, 1.6, ease.linear), { style: "fade", by: "word", stagger: 0.7 });
          habits.draw(s, 3, 0, 0.5 * (1 - rk));
          return { bloom: 0.65, threshold: 0.7, knee: 0.6, exposure: 1.0, vignette: 0.42, grain: 0.035, ca: 0.15, contrast: 1.05, saturation: 1.08 };
        },
      };
    },
  });
})();

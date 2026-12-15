// 13 · 습관 8 — 세 번 말한 건 CLAUDE.md로, 그다음엔 스킬로.
// 실제 흐름: 반복 설명 다섯 가지 → CLAUDE.md 9줄(28초) → 아침 네 단계 → wafer-map 스킬
// → 새 세션에서 한 줄("이번 랏 웨이퍼 맵 만들어줘")에 스킬이 스스로 불려 18초 · $0.16에 LOT0002 맵과 요약 세 줄.
(() => {
  const { clamp, lerp, ease, prog } = Deck.util;
  const kit = Deck.kit, V = Deck.V;
  const REP = ["회의용 가독성이 먼저", "HTML 파일 하나", "색 규칙", "확인은 화면 캡처와 숫자로", "회사 데이터는 넣지 않기"];
  const STEPS = ["형식 확인", "뷰어 HTML", "패턴 판정", "요약 세 줄"];

  Deck.scene({
    id: "h8-skill",
    title: "습관 8 · 규칙에서 스킬로",
    bg: "#04050b",
    ink: "#ffffff",
    mood: 0.55,
    transition: "fade",
    beats: [
      { dur: 5.4, note: "세션을 새로 열 때마다 같은 설명을 반복하게 됩니다. 회의용 가독성이 먼저, HTML 파일 하나, 색 규칙, 증거로 확인, 회사 데이터는 넣지 않기.\n두 번 이상 말한 건 CLAUDE.md로 보냅니다. 이 폴더에서 세션을 열면 자동으로 읽힙니다. 28초, 9줄." },
      { dur: 5.6, note: "그다음은 매일 하는 일. 새 랏 CSV를 받으면 형식 확인, HTML 만들기, 패턴 판정, 요약 세 줄.\n이 순서를 스킬로 만들어 달라고 했습니다. (참고로 실제 순서는 다음 장면의 판정 기준을 먼저 넣고 나서였습니다.)\n눈여겨볼 줄이 하나 있습니다. 'CSV는 회사 데이터일 수 있다. 내용을 열지 않는다.' 제가 CLAUDE.md에 적은 건 '회사 데이터는 넣지 않기'까지였는데, Claude가 스킬에 맞게 한 걸음 더 나가서 덧붙인 규칙입니다." },
      { dur: 5.8, note: "아침에 출근해서 새 랏을 받았다고 치고, 새 세션에서 딱 한 줄. '이번 랏 웨이퍼 맵 만들어줘.'\n스킬이 스스로 불려서 18초 만에 25장 맵과 회의용 요약 세 줄이 나옵니다. 16센트.\n스킬 이름을 말하지 않아도, 설명을 보고 알아서 꺼내 씁니다." },
      { dur: 3.0, note: "반복 설명은 규칙 파일로, 반복 작업은 스킬로. 결국 한 줄 명령이 됩니다." },
    ],
    create(ctx) {
      const bg = V.bg(ctx);
      const habits = V.habits(ctx);
      const head = V.habitHead(ctx, 8, { y: 132 });
      const t13 = V.turn("13"), t15 = V.turn("15"), t16 = V.turn("16");
      const F = Deck.session.files;
      // 반복 설명 조각들
      const chips = REP.map((t) => ctx.text(t, { size: 28, weight: 600, color: "#efeaff", align: "center", valign: "middle" }));
      const chipB = REP.map(() => ctx.shape("rect", { fill: V.C.me, fillAlpha: 0.16, stroke: V.C.me, strokeAlpha: 0.75, line: 1.5, radius: 26 }));
      const rep = ctx.text("세션마다 다시 하던 설명", { size: 24, weight: 600, color: V.C.me, align: "left", valign: "middle" });
      const SEED = REP.map((_, i) => [260 + (i % 2) * 330 + (i === 4 ? 160 : 0), 340 + i * 112]);
      const claude = V.doc(ctx, F.claude, { w: 860, h: 640, title: "CLAUDE.md", size: 20, accent: V.C.me });
      const st13 = ctx.text(`${t13.sec}초 · $${t13.cost.toFixed(2)} · 9줄 · 커밋 3144fa4`, { size: 22, weight: 600, family: "mono", color: V.C.ai, align: "left", valign: "middle" });
      const auto = ctx.text("이 폴더에서 세션을 열면 자동으로 읽힘", { size: 24, weight: 500, color: "#c3c8e6", align: "left", valign: "middle" });
      // 아침 네 단계 → 스킬
      const ask = V.bubble(ctx, "이제 매일 아침 할 일이 정해졌어. … 이 순서를 이 프로젝트의 스킬로 만들어서, 다음부터는 '이번 랏 웨이퍼 맵 만들어줘' 한 줄이면 되게 해줘.", "me", { w: 760, size: 25, label: "나" });
      const stB = STEPS.map(() => ctx.shape("rect", { fill: V.C.ai, fillAlpha: 0.1, stroke: V.C.ai, strokeAlpha: 0.8, line: 1.5, radius: 18, glow: 0.3, glowColor: V.C.ai }));
      const stT = STEPS.map((t, i) => ctx.text(`${i + 1}  ${t}`, { size: 28, weight: 600, color: "#ffffff", align: "center", valign: "middle" }));
      const arr = [0, 1, 2].map(() => ctx.text("→", { size: 30, weight: 400, color: "#8f96c2", align: "center", valign: "middle" }));
      // SKILL.md: 앞부분(무엇을 하는지)과 「지킬 것」만
      const body = F.skill.replace(/^---[\s\S]*?---\s*/, "");
      const skillTxt = body.split("\n- 사용자가")[0].trim() + "\n\n…\n\n## 지킬 것" + body.split("## 지킬 것")[1];
      const skill = V.doc(ctx, skillTxt, { w: 980, h: 620, title: ".claude/skills/wafer-map/SKILL.md", size: 18, hi: /회사 데이터일 수 있다/ });
      const own = ctx.text("← Claude가 스스로 덧붙인 줄", { size: 24, weight: 700, color: V.C.amber, align: "left", valign: "middle" });
      // 한 줄
      const term = V.term(ctx, { w: 900, h: 560, size: 19, speed: 1.4, title: "~/wafer-viewer — claude (새 세션 · 아침 상황)" });
      term.set(V.rows("16", { tools: 3, reply: 3, result: false }));
      const lot2 = V.card(ctx, "lot2", { w: 820, host: "LOT0002_wafer_map.html", glow: "rgba(95,227,192,.45)" });
      const vs = ctx.text(`내가 친 것: 한 줄  →  ${t16.sec}초 뒤 맵 25장 + 요약 세 줄`, { size: 30, weight: 600, family: "mono", color: V.C.ai, align: "left", valign: "middle" });
      const fin = ctx.text("반복 설명 → 규칙 파일 → 한 줄 명령", { size: 62, weight: 700, tracking: -0.03, color: "#ffffff", align: "center", valign: "middle", shadow: { blur: 24, alpha: 0.6 } });
      return {
        async init() { await lot2.ready; },
        render(s, hdr) {
          const a0 = s.at(0), a1 = s.at(1), a2 = s.at(2), a3 = s.at(3);
          bg.draw(hdr, s, { k: 1, hue: 0.55 });
          head.draw(prog(a0, 0, 1.0, ease.linear), prog(a1, 0, 0.5) + prog(a3, 0, 0.5) * 0);
          // 조각들이 날아가 CLAUDE.md가 된다
          const fly = prog(a0, 2.0, 1.1, ease.inOut3);
          rep.at(150, 290).show(prog(a0, 0.4, 0.5) * (1 - fly), { style: "fade" });
          REP.forEach((t, i) => {
            const q = prog(a0, 0.5 + i * 0.22, 0.5, ease.out3);
            const [sx, sy] = SEED[i], tx = 1340, ty = 420 + i * 40;
            const wob = Math.sin(s.time * 1.3 + i * 1.7) * 6 * (1 - fly);
            const x = lerp(sx, tx, fly), y = lerp(sy, ty, fly) + wob, k = 1 - fly * 0.7;
            const w = (chips[i].width || 300) + 56;
            chipB[i].center(x, y, w * k, 52 * k).alpha(q * (1 - prog(a0, 2.9, 0.3)));
            chips[i].at(x, y + 1).show(q * (1 - prog(a0, 2.6, 0.4)), { style: "fade" });
            chips[i].scale = k;
            s.cue("c" + i, a0 > 0.5 + i * 0.22, "pop", { note: 64 + i * 3, vol: 0.05 });
          });
          const ck = prog(a0, 2.8, 0.7, ease.out3) * (1 - prog(a1, 0, 0.6));
          claude.show(lerp(0, claude.rows, prog(a0, 2.9, 1.6, ease.linear)));
          claude.center(1340, 560 + (1 - ck) * 40, 1).alpha(ck);
          st13.at(150, 640).show(prog(a0, 3.6, 0.5) * (1 - prog(a1, 0, 0.4)), { style: "fade" });
          auto.at(150, 690).show(prog(a0, 4.0, 0.5) * (1 - prog(a1, 0, 0.4)), { style: "fade" });
          s.cue("doc", a0 > 2.8, "whoosh", { vol: 0.05 });
          // 네 단계 → 스킬
          const qk = prog(a1, 0.1, 0.6, ease.out3) * (1 - prog(a1, 2.0, 0.5));
          ask.center(960, 300 + (1 - qk) * 30, 1).alpha(qk);
          const fold = prog(a1, 1.9, 0.8, ease.inOut3);
          STEPS.forEach((_, i) => {
            const q = prog(a1, 0.6 + i * 0.3, 0.5, ease.out3) * (1 - prog(a1, 2.5, 0.3));
            const x = lerp(420 + i * 360, 960, fold), y = lerp(560, 300, fold);
            stB[i].center(x, y, 290 * (1 - fold * 0.5), 84).alpha(q);
            stT[i].at(x, y + 1).show(q * (1 - fold), { style: "fade" });
            if (i < 3) arr[i].at(420 + i * 360 + 180, 561).show(q * (1 - fold), { style: "fade" });
            s.cue("s" + i, a1 > 0.6 + i * 0.3, "blip", { note: 72 + i * 2, vol: 0.05 });
          });
          const sk = prog(a1, 2.4, 0.8, ease.out3) * (1 - prog(a2, 0, 0.6));
          skill.show(lerp(0, skill.rows, prog(a1, 2.5, 2.2, ease.linear)));
          skill.center(800, 600 + (1 - sk) * 40, 1).alpha(sk);
          own.at(1310, 600 - 310 + (skill.hiY || 310)).show(prog(a1, 4.4, 0.6) * (1 - prog(a2, 0, 0.5)), { style: "fade" });
          s.cue("own", a1 > 4.4, "ding", { note: 76, vol: 0.06 });
          // 한 줄
          const tk = prog(a2, 0.1, 0.6, ease.out3) * (1 - prog(a3, 0, 0.6));
          if (a2 >= 0) term.at(Math.max(0, a2 - 0.4)).center(560, 520 + (1 - tk) * 40, 1).alpha(tk);
          const lk = prog(a2, 2.6, 0.9, ease.out3) * (1 - prog(a3, 0, 0.6));
          lot2.center(1450, 470 + (1 - lk) * 50, 1, 0.01).alpha(lk);
          vs.at(1060, 860).show(prog(a2, 3.6, 0.6) * (1 - prog(a3, 0, 0.5)), { style: "fade" });
          s.cue("lot2", a2 > 2.6, "swell", { vol: 0.07 });
          fin.at(960, 470).show(prog(a3, 0.3, 1.0, ease.linear), { style: "rise", stagger: 0.25 });
          habits.draw(s, 7, 8, 1, prog(a3, 1.2, 1.0));
          s.cue("habit", a3 > 1.7, "chime", { note: 79, vol: 0.08 });
          return { bloom: 0.5, threshold: 0.8, knee: 0.6, exposure: 1.0, vignette: 0.42, grain: 0.035, contrast: 1.05, saturation: 1.05 };
        },
      };
    },
  });
})();

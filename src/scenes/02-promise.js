// 02 · 오늘의 약속 — 한 시간 뒤에 보게 될 완성품(실제 화면)이 3D 카드로 떠 있고,
// 규칙 세 줄(코드 0줄 · 전부 실제 기록 · 습관이 하나씩)과 빈 습관 칸 9개가 나타난다.
(() => {
  const { clamp, lerp, ease, prog } = Deck.util;
  const kit = Deck.kit, V = Deck.V;

  Deck.scene({
    id: "promise",
    title: "오늘의 약속",
    bg: "#04050b",
    ink: "#ffffff",
    mood: 0.42,
    transition: "zoom",
    beats: [
      { dur: 3.4, note: "한 시간 뒤에 이 화면을 보시게 됩니다. 랏 하나, 웨이퍼 25장, 불량 패턴까지 자동으로 짚어 주는 웨이퍼 맵 뷰어입니다.\n반도체가 아니어도 괜찮습니다. '매일 보는 표를 그림으로 바꾸는 도구'라고 생각하시면 됩니다." },
      { dur: 4.0, note: "약속 세 가지.\n하나, 저는 말만 했습니다. 코드는 한 줄도 직접 쓰지 않았습니다.\n둘, 앞으로 나오는 대화·도구 호출·화면은 전부 실제 기록입니다. 그날 밤 Claude Code에 그대로 시킨 결과입니다.\n셋, 그 과정을 바이브 코딩의 흐름 9단계로 나눠서 보여 드리겠습니다. 따라 하실 건 없습니다." },
      { dur: 3.0, note: "아래 아홉 칸이 오늘 볼 흐름입니다. 예제가 한 단계씩 지나갈 때마다 하나씩 켜집니다." },
    ],
    create(ctx) {
      const { T, g } = ctx;
      const bg = V.bg(ctx);
      const habits = V.habits(ctx);
      // 3D 카드(LDR에 그린다)
      const sc = new T.Scene(), cam = ctx.camera(30);
      cam.position.set(0, 0.2, 11);
      const CW = 6.4, CH = CW * (40 + 1080 / 1920 * 1600) / 1600;
      const cv = document.createElement("canvas"); cv.width = 1600; cv.height = Math.round(1600 * CH / CW);
      const tex = kit.tex(cv);
      const mat = kit.cardMat(tex, CW / CH), refl = kit.cardMat(tex, CW / CH);
      mat.uniforms.uGlowC.value.set(0.55, 0.45, 1.0);
      const card = new T.Mesh(kit.cardGeo(CW, CH), mat), mirror = new T.Mesh(kit.cardGeo(CW, CH), refl);
      refl.uniforms.uRefl.value = 1; mirror.scale.y = -1;
      const grp = new T.Group(); grp.add(card, mirror); sc.add(grp);

      const kick = ctx.text("한 시간 뒤", { size: 24, weight: 600, color: V.C.ai, align: "center", valign: "middle", tracking: 0.04 });
      const head = ctx.text("예제: 이 화면이 만들어지기까지", { size: 60, weight: 600, tracking: -0.035, color: "#ffffff", align: "center", valign: "middle" });
      const RULES = [
        ["말만 했습니다", "코드는 한 줄도 직접 쓰지 않았습니다"],
        ["전부 실제 기록", "대화 · 도구 호출 · 화면 모두 그날 밤 그대로"],
        ["흐름이 하나씩", "시작부터 공유까지, 9단계를 차례로"],
      ];
      const rn = RULES.map((_, i) => ctx.text(String(i + 1), { size: 30, weight: 700, family: "mono", color: V.C.me, align: "center", valign: "middle" }));
      const rt = RULES.map(([a]) => ctx.text(a, { size: 38, weight: 600, color: "#ffffff", align: "left", valign: "middle" }));
      const rs = RULES.map(([, b]) => ctx.text(b, { size: 25, weight: 400, color: "#b9bfe0", align: "left", valign: "middle" }));
      const ring = RULES.map(() => ctx.shape("circle", { stroke: V.C.me, strokeAlpha: 0.8, line: 2, fill: "#b69cff", fillAlpha: 0.08 }));
      const nine = ctx.text("이 예제로 흐름 9단계를 차례로 봅니다", { size: 26, weight: 500, color: "#cfd3ee", align: "center", valign: "middle" });
      let pose = { x: 0, y: 0, ry: 0, s: 1 };
      return {
        async init() {
          const im = await kit.image("final");
          const c = cv.getContext("2d");
          c.fillStyle = "#232735"; c.fillRect(0, 0, cv.width, cv.height);
          ["#ff5f57", "#febc2e", "#28c840"].forEach((col, i) => { c.fillStyle = col; c.beginPath(); c.arc(30 + i * 22, 20, 7, 0, 7); c.fill(); });
          c.fillStyle = "#a1a8c6"; c.font = `500 18px ${kit.MONO}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("wafer_viewer.html", cv.width / 2, 21);
          if (im) c.drawImage(im, 0, 40, cv.width, cv.height - 40);
          tex.needsUpdate = true;
        },
        render(s, hdr) {
          const a0 = s.at(0), a1 = s.at(1), a2 = s.at(2);
          bg.draw(hdr, s, { k: 1, hue: 0.5, grid: 0.8 * prog(a0, 0, 2), floor: 820 });
          const side = prog(a1, 0, 1.2, ease.inOut3);
          const enter = prog(a0, 0, 1.8, ease.out3);
          pose = { x: lerp(0, 1.9, side), y: lerp(-0.05, 0.55, side) - (1 - enter) * 1.2, ry: lerp(0.0, -0.32, side) + Math.sin(s.time * 0.35) * 0.05 + (1 - enter) * 0.6, s: lerp(1.05, 0.95, side) };
          kick.at(960, 82).show(prog(a0, 0.3, 0.8) * (1 - side), { style: "fade" });
          head.at(960, 140).show(prog(a0, 0.4, 1.0, ease.linear) * (1 - side), { style: "rise", stagger: 0.3 });
          RULES.forEach((_, i) => {
            const p = prog(a1, 0.6 + i * 0.55, 0.9, ease.out3), y = 300 + i * 170;
            ring[i].circle(150, y, 30 * ease.outBack(p)).alpha(p);
            rn[i].at(150, y + 1).show(p, { style: "fade" });
            rt[i].at(210, y - 22).show(p, { style: "rise", stagger: 0.2 });
            rs[i].at(210, y + 28).show(prog(a1, 0.85 + i * 0.55, 0.9), { style: "fade" });
            s.cue("r" + i, a1 > 0.6 + i * 0.55, "pop", { note: 67 + i * 4, vol: 0.06 });
          });
          habits.draw(s, 0, 0, prog(a2, 0, 0.8));
          nine.at(960, 975).show(prog(a2, 0.5, 0.8), { style: "fade" });
          s.cue("nine", a2 > 0.05, "shimmer", { vol: 0.06 });
          s.cue("in", a0 > 0.05, "swell", { vol: 0.06 });
          return { bloom: 0.5, threshold: 0.8, knee: 0.6, exposure: 1.0, vignette: 0.4, grain: 0.035, contrast: 1.05, saturation: 1.05 };
        },
        overlayDraw(s, ldr) {
          const a0 = s.at(0);
          if (a0 < 0) return;
          grp.position.set(pose.x, pose.y, 0); grp.rotation.set(0.04, pose.ry, 0); grp.scale.setScalar(pose.s);
          mirror.position.y = -CH - 0.12;
          mat.uniforms.uA.value = prog(a0, 0, 1.2); mat.uniforms.uGlow.value = 0.35 + 0.15 * Math.sin(s.time * 1.2);
          refl.uniforms.uA.value = prog(a0, 0, 1.2) * 0.7;
          ctx.draw(sc, cam, ldr);
        },
      };
    },
  });
})();

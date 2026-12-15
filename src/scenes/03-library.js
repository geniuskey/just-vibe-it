// 03 · 지능형 도서관 — 끝없는 서가 복도. AI는 '다음에 올 말'을 확률로 고른다.
// 「웨이퍼 맵 그려줘」 한 줄에 대한 답이 한 조각씩 만들어지며, 매번 가장 흔한 후보가 뽑힌다(확률은 예시).
(() => {
  const { clamp, lerp, ease, prog } = Deck.util;
  const kit = Deck.kit, V = Deck.V;
  // 예시 확률. 뽑힌 값(300 mm · 10×10 mm · 3 mm)은 실제로 세 번 물었을 때 세 번 다 나온 값이다(다음 장면).
  const STEPS = [
    { pick: "300 mm 웨이퍼", c: [["300 mm 웨이퍼", 0.46], ["200 mm 웨이퍼", 0.31], ["150 mm 웨이퍼", 0.09], ["450 mm 웨이퍼", 0.03]] },
    { pick: "다이 10×10 mm", c: [["다이 10×10 mm", 0.38], ["다이 5×5 mm", 0.21], ["다이 8×12 mm", 0.11], ["다이 20×20 mm", 0.06]] },
    { pick: "엣지 제외 3 mm", c: [["엣지 제외 3 mm", 0.44], ["엣지 제외 5 mm", 0.19], ["엣지 제외 없음", 0.14], ["엣지 제외 2 mm", 0.1]] },
  ];
  const SD = 1.9; // 한 단계 시간

  Deck.scene({
    id: "library",
    title: "지능형 도서관",
    bg: "#030409",
    ink: "#ffffff",
    mood: 0.5,
    transition: "dissolve",
    beats: [
      { dur: 3.6, note: "본론 전에 딱 하나만. AI가 뭘 하는 기계인지.\nAI는 역사상 가장 큰 도서관에서, 지금 문장 다음에 올 말을 확률로 골라 오는 사서입니다." },
      { dur: SD * 3 + 1.2, note: "「웨이퍼 맵 그려줘」라고만 하면, 사서는 답을 한 조각씩 만듭니다. 웨이퍼 크기는? 가장 흔한 300mm. 다이 크기는? 가장 흔한 10mm.\n(화면의 확률은 이해를 돕는 예시입니다.)" },
      { dur: 3.4, note: "그래서 빈칸으로 남긴 부분은 '가장 흔한 답', 즉 평균으로 채워집니다.\n평균이 나쁜 건 아닙니다. 그런데 제 웨이퍼는 평균이 아니죠. 이게 오늘 이야기 전체의 출발점입니다." },
    ],
    create(ctx) {
      const { T, g } = ctx;
      const hall = ctx.pass(`${Deck.glsl.noise}
uniform vec4 uView; uniform float uK, uSpeed, uFocus;
void main(){
  vec2 px=vec2(uView.x+vUv.x*uView.z, uView.y+(1.-vUv.y)*uView.w);
  vec2 p=(px-vec2(960.,470.))/540.;
  vec3 c=vec3(.004,.005,.012);
  float ax=abs(p.x), side=sign(p.x);
  c+=vec3(.08,.07,.2)*exp(-length(p*vec2(1.,1.6))*2.5);
  if(ax>.06){
    float z=.55/ax;
    float u=p.y*z;
    float w=z*3.+uTime*uSpeed;
    if(abs(u)<1.25){
      float rows=4.; float row=floor(u*rows); float fr=fract(u*rows);
      float plank=1.-smoothstep(0.,.05,fr);
      float bi=floor(w*7.+hash12(vec2(row,side))*7.); float bf=fract(w*7.+hash12(vec2(row,side))*7.);
      vec3 h=hash32(vec2(bi,row*3.+side*17.));
      float hgt=.55+.38*h.x;
      float book=smoothstep(.04,.1,bf)*smoothstep(.96,.9,bf)*step(.07,fr)*step(fr,hgt);
      vec3 bc=mix(vec3(.32,.22,.85),vec3(.12,.78,.62),h.y)*(.25+.6*h.z);
      float fog=exp(-z*.33);
      float lit=step(.965,h.z)*(.6+.4*sin(uTime*2.+h.x*30.));
      c+=bc*book*fog*.42+bc*book*lit*fog*2.6*uFocus;
      c+=vec3(.25,.22,.5)*plank*fog*.25;
    } else {
      float fl=exp(-z*.5)*.06; c+=vec3(.2,.16,.45)*fl*(1.-smoothstep(1.25,3.,abs(u)));
    }
  }
  c*=uK;
  o=vec4(c,1.);
}`, { uView: new T.Vector4(), uK: 1, uSpeed: 0.25, uFocus: 1 });
      const t1 = ctx.text("AI는 지능형 도서관의 사서", { size: 68, weight: 600, tracking: -0.04, color: "#ffffff", align: "center", valign: "middle", shadow: { blur: 30, alpha: 0.6 } });
      const t2 = ctx.text("지금 문장 다음에 올 말을, 확률로 골라 옵니다", { size: 32, weight: 400, color: "#cfd3ee", align: "center", valign: "middle" });
      const ask = ctx.text("> 웨이퍼 맵 그려줘", { size: 34, weight: 500, family: "mono", color: V.C.me, align: "left", valign: "middle" });
      const ans = ctx.text("…", { size: 40, weight: 600, color: "#ffffff", align: "left", valign: "middle" });
      const cand = [0, 1, 2, 3].map(() => ctx.text("-", { size: 30, weight: 500, color: "#e6e8f6", align: "left", valign: "middle" }));
      const pct = [0, 1, 2, 3].map(() => ctx.text("0%", { size: 24, weight: 600, family: "mono", color: "#9aa0c4", align: "right", valign: "middle" }));
      const bar = [0, 1, 2, 3].map(() => ctx.shape("rect", { fill: "#5fe3c0", fillAlpha: 0.8, radius: 5 }));
      const track = [0, 1, 2, 3].map(() => ctx.shape("rect", { fill: "#ffffff", fillAlpha: 0.06, radius: 5 }));
      const ex = ctx.text("확률은 예시", { size: 20, weight: 500, color: "#7c83ad", align: "right", valign: "middle" });
      const fin1 = ctx.text("빈칸은 \"가장 흔한 답\"으로 채워진다", { size: 64, weight: 600, tracking: -0.035, color: "#ffffff", align: "center", valign: "middle", shadow: { blur: 30, alpha: 0.6 } });
      const fin2 = ctx.text("평균이 나쁜 건 아니다. 다만 내 웨이퍼는 평균이 아니다.", { size: 32, weight: 400, color: "#cfd3ee", align: "center", valign: "middle" });
      return {
        render(s, hdr) {
          const vw = g.view, a0 = s.at(0), a1 = s.at(1), a2 = s.at(2);
          hall.u.uView.value.set(vw.x0, vw.y0, vw.w, vw.h); hall.u.uTime.value = s.time;
          hall.u.uK.value = prog(a0, 0, 2.2, ease.out2) * (1 - 0.72 * prog(a1, 0, 0.8) * (1 - prog(a2, 0, 0.8))) * (1 + 0.3 * prog(a2, 0, 1));
          hall.u.uSpeed.value = 0.22;
          hall.render(hdr);
          const out1 = prog(a1, 0, 0.6);
          t1.at(960, 470).show(prog(a0, 0.6, 1.2, ease.linear), { style: "blur", stagger: 0.3, out: out1 });
          t2.at(960, 560).show(prog(a0, 1.4, 1.0, ease.linear), { style: "fade", out: out1 });
          // 한 조각씩
          const out2 = prog(a2, 0, 0.6);
          const ak = prog(a1, 0.2, 0.6) * (1 - out2);
          ask.at(220, 300).show(ak, { style: "type" });
          let built = [];
          const t = a1 - 0.8;
          const k = clamp(Math.floor(t / SD), 0, 2), lt = t - k * SD;
          for (let i = 0; i < 3; i++) if (t > i * SD + SD * 0.72) built.push(STEPS[i].pick);
          if (built.length) ans.set(built.join(" · ")).at(220, 390).show(ak, { style: "fade" });
          const st = STEPS[k];
          st.c.forEach(([label, p], i) => {
            const y = 540 + i * 86, x = 220;
            const inP = t < 0 ? 0 : prog(lt, i * 0.08, 0.35, ease.out3);
            const fill = prog(lt, 0.25 + i * 0.05, 0.6, ease.out3);
            const chosen = i === 0 && lt > SD * 0.62;
            const leave = prog(lt, SD * 0.75, 0.25);
            const a = inP * (1 - leave) * ak;
            cand[i].set(label).at(x, y).show(a, { style: "fade" });
            V.recolor(cand[i], chosen ? V.C.ai : "#e6e8f6");
            track[i].rect(x + 360, y - 13, 760, 26).alpha(a);
            (bar[i]._c !== chosen ? (bar[i]._c = chosen, bar[i].style({ fill: chosen ? "#5fe3c0" : "#7b74c9", glow: chosen ? 0.8 : 0, glowColor: "#5fe3c0" })) : bar[i]).rect(x + 360, y - 13, 760 * p / 0.5 * fill, 26).alpha(a);
            pct[i].set(Math.round(p * 100 * fill) + "%").at(x + 1220, y + 1).show(a, { style: "fade" });
          });
          ex.at(1440, 900).show(ak * 0.9, { style: "fade" });
          for (let i = 0; i < 3; i++) s.cue("pick" + i, t > i * SD + SD * 0.62, "blip", { note: 72 + i * 3, vol: 0.06 });
          fin1.at(960, 470).show(prog(a2, 0.4, 1.0, ease.linear), { style: "rise", stagger: 0.25 });
          fin2.at(960, 560).show(prog(a2, 1.2, 1.0, ease.linear), { style: "fade" });
          s.cue("fin", a2 > 0.4, "chime", { note: 74, vol: 0.06 });
          return { bloom: 0.7, threshold: 0.6, knee: 0.6, exposure: 1.05, vignette: 0.5, grain: 0.045, ca: 0.25, contrast: 1.06, saturation: 1.1 };
        },
      };
    },
  });
})();

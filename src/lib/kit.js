// 장면들이 같이 쓰는 도구: 스크린샷 불러오기, 3D 카드 재질, 밤하늘(성운·별), QR, 숫자.
(() => {
  const T = window.THREE;
  const { rng, clamp } = Deck.util;
  const W = 960, H = 646;
  const kit = {};

  // ── 스크린샷 ─────────────────────────────────────────────────────────
  // 빌드하면 window.__SHOTS에 data URL로 들어간다. 개발 중에는 src/shots/*.jpg를 그대로 읽는다.
  const imgs = {};
  kit.shotURL = (id) => (window.__SHOTS && window.__SHOTS[id]) || `shots/${id}.jpg`;
  kit.image = (id) => imgs[id] || (imgs[id] = new Promise((res) => {
    const im = new Image();
    im.onload = () => res(im);
    im.onerror = () => { console.warn("스크린샷 없음", id); res(null); };
    im.src = kit.shotURL(id);
  }));

  kit.rr = (c, x, y, w, h, r) => {
    r = Math.min(r, w / 2, h / 2);
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  };
  const SANS = '"Pretendard Variable", Pretendard, "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';
  const MONO = '"Geist Mono", ui-monospace, Menlo, Consolas, monospace';
  kit.SANS = SANS; kit.MONO = MONO;

  // 캔버스 → 텍스처 (sRGB 값 그대로. LDR 겹레이어에 그릴 때 색이 바뀌지 않게)
  kit.tex = (cv, { mip = true } = {}) => {
    const t = new T.CanvasTexture(cv);
    t.colorSpace = T.NoColorSpace; t.anisotropy = 8;
    t.generateMipmaps = mip; t.minFilter = mip ? T.LinearMipmapLinearFilter : T.LinearFilter;
    return t;
  };

  // 3D 카드 재질: 둥근 모서리 · 그림자 · 테두리 빛 · 어둡게. 평면 크기는 카드의 (1+2*PAD)배, uv는 카드 안쪽이 0..1이 되게 펼친다.
  // LDR(톤 매핑 뒤)에 그린다 — 스크린샷 색을 그대로 보이게.
  kit.PAD = 0.12;
  kit.cardGeo = (w, h) => {
    const geo = new T.PlaneGeometry(w * (1 + 2 * kit.PAD), h * (1 + 2 * kit.PAD));
    const uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) - 0.5) * (1 + 2 * kit.PAD) + 0.5, (uv.getY(i) - 0.5) * (1 + 2 * kit.PAD) + 0.5);
    return geo;
  };
  kit.cardMat = (tex, aspect = W / H) => new T.RawShaderMaterial({
    glslVersion: T.GLSL3, transparent: true, depthTest: false, depthWrite: false, side: T.DoubleSide,
    blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneMinusSrcAlphaFactor,
    uniforms: { tA: { value: tex }, uA: { value: 1 }, uDim: { value: 0 }, uGlow: { value: 0 }, uGlowC: { value: new T.Vector3(0.6, 0.7, 1) }, uAsp: { value: aspect }, uShadow: { value: 0.55 }, uR: { value: 0.022 }, uTint: { value: new T.Vector3(1, 1, 1) }, uRefl: { value: 0 } },
    vertexShader: `precision highp float; in vec3 position; in vec2 uv; uniform mat4 projectionMatrix, modelViewMatrix; out vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `precision highp float; in vec2 vUv; out vec4 o; uniform sampler2D tA; uniform float uA, uDim, uGlow, uAsp, uShadow, uR, uRefl; uniform vec3 uGlowC, uTint;
      float box(vec2 p, vec2 b, float r){ vec2 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
      void main(){
        vec2 p=(vUv-.5)*vec2(uAsp,1.); vec2 b=vec2(uAsp,1.)*.5;
        float px=fwidth(p.y)*1.2;
        float d=box(p,b,uR);
        float a=1.-smoothstep(-px,px,d);
        float sh=(1.-smoothstep(-.02,.11,box(p-vec2(0.,-.03),b,uR+.04)))*uShadow;
        float gl=uGlow*exp(-max(d,0.)*28.);
        vec3 c=texture(tA,clamp(vUv,0.,1.)).rgb*uTint;
        float rim=1.-smoothstep(0.,px*2.5,abs(d)); c=mix(c,vec3(1.),rim*.18);
        c*=1.-uDim;
        vec3 rgb=c*a+uGlowC*gl*(1.-a);
        float al=a+max(sh,gl*.0)*(1.-a);
        // 반사(바닥에 비친 모습): 그림자 없이, 바닥에서 멀어질수록 흐려진다
        if(uRefl>0.){ float f=.3*exp(-clamp(vUv.y,0.,1.)*3.4)*uRefl; rgb=c*a*f; al=a*f; }
        o=vec4(rgb,al)*uA;
      }`,
  });

  // ── 밤하늘: 성운 + 별 (HDR, 선형) ─────────────────────────────────────
  kit.nebula = /* glsl */ `${Deck.glsl.noise}
uniform float uAspect, uLift, uWarm; uniform vec2 uDrift;
vec3 nebula(vec2 uv){
  vec2 p=(uv-.5)*vec2(uAspect,1.)+uDrift;
  float t=uTime*.012;
  vec2 q=p*1.15;
  vec2 w=vec2(fbm(q+vec2(0.,t)), fbm(q+vec2(5.2,1.3)-t));
  float n=fbm(q+1.7*w+vec2(t*.6,-t*.3));
  float n2=fbm(q*2.3-w*.9+9.1);
  float r0=length(p*vec2(.8,1.1));
  vec3 c=vec3(.0035,.0045,.010)+vec3(.010,.012,.030)*exp(-r0*1.6);
  float d=smoothstep(.44,1.02,n);
  vec3 neb=mix(vec3(.060,.080,.40), vec3(.30,.075,.46), smoothstep(.30,.85,n2));
  neb=mix(neb, vec3(.05,.20,.34), smoothstep(.62,.9,fbm(q*.7-4.))*.55);
  neb=mix(neb, vec3(.62,.30,.26), smoothstep(.70,1.05,n)*(.35+.65*uWarm));
  c+=neb*d*d*(.62+uLift);
  c*=mix(1.,.35,smoothstep(.50,.80,n2)*(1.-d));
  return c;
}`;
  kit.stars = (n = 1500, seed = 11) => {
    const r = rng(seed), pos = new Float32Array(n * 3), aux = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) {
      pos[i * 3] = -400 + r() * 2720; pos[i * 3 + 1] = -300 + r() * 1680; pos[i * 3 + 2] = 0;
      const big = r() < 0.04;
      aux[i * 4] = big ? 2.2 + r() * 2.2 : 0.7 + r() * 1.3;
      aux[i * 4 + 1] = r() * 6.28;
      aux[i * 4 + 2] = big ? 1.6 + r() * 2.5 : 0.15 + r() * 0.7;
      aux[i * 4 + 3] = 0.2 + r() * 0.8;
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.BufferAttribute(pos, 3));
    geo.setAttribute("aux", new T.BufferAttribute(aux, 4));
    const mat = new T.RawShaderMaterial({
      glslVersion: T.GLSL3, transparent: true, depthTest: false, depthWrite: false, blending: T.AdditiveBlending,
      uniforms: { uTime: { value: 0 }, uPpu: { value: 1 }, uShift: { value: new T.Vector2() }, uA: { value: 1 } },
      vertexShader: `precision highp float; in vec3 position; in vec4 aux; uniform mat4 projectionMatrix, modelViewMatrix; uniform float uTime, uPpu; uniform vec2 uShift;
        out float vB; void main(){ vec2 p=position.xy+uShift*aux.w; float tw=.6+.4*sin(uTime*(1.2+aux.w*2.)+aux.y); vB=aux.z*tw;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,0.,1.); gl_PointSize=max(1.,aux.x*uPpu*1.6); }`,
      fragmentShader: `precision highp float; in float vB; out vec4 o; uniform float uA; void main(){ vec2 d=gl_PointCoord-.5; float r=length(d)*2.; float a=exp(-r*r*5.)+.6*exp(-r*r*40.); o=vec4(vec3(.82,.86,1.)*vB*a*uA,1.); }`,
    });
    const pts = new T.Points(geo, mat); pts.frustumCulled = false;
    return pts;
  };

  // QR 코드 패널 (흰 바탕, 조용한 여백 포함). src/qr.js의 Deck.qr에서 행렬을 읽는다
  kit.qr = (ctx, url, size = 300) => ctx.panel(size, size, { ppu: 2, draw: (c, w, h) => {
    const rows = (Deck.qr || {})[url];
    c.fillStyle = "#ffffff"; kit.rr(c, 0, 0, w, h, w * 0.06); c.fill();
    if (!rows) { c.fillStyle = "#c00"; c.font = `600 20px ${SANS}`; c.fillText("QR 없음", 20, 40); return; }
    const n = rows.length, q = w / (n + 8);
    c.fillStyle = "#0b0d14";
    rows.forEach((r, y) => { for (let x = 0; x < n; x++) if (r[x] === "1") c.fillRect(Math.floor((x + 4) * q), Math.floor((y + 4) * q), Math.ceil(q), Math.ceil(q)); });
  } });

  // 숫자에 천 단위 쉼표
  kit.num = (v) => Math.round(v).toLocaleString("ko-KR");
  // 0..1 진행도로 숫자 세기(처음엔 빠르게, 끝에서 천천히)
  kit.count = (to, p) => Math.round(to * (1 - Math.pow(1 - clamp(p), 3)));

  Deck.kit = kit;
})();

// 데모에서 만든 실제 뷰어(session/wafer-viewer-live/wafer_viewer.html)를 헤드리스로 열어,
// 뷰어 자신의 계산(수율 · 패턴 판정)을 그대로 뽑아 src/lot.js에 쓴다. 덱의 3D 웨이퍼는 이 값으로 그린다.
import { launch } from "./cdp.mjs";
import { readFileSync, writeFileSync } from "node:fs";
const root = new URL("../session/", import.meta.url).pathname;
const page = root + "wafer-viewer-live/wafer_viewer.html";
const csvs = { lot1: root + "wafer-viewer-live/wafer_lot_fake.csv", check: root + "wafer-viewer-live/check_wafer.csv", lot2: root + "inbox/LOT0002.csv" };
const b = await launch({ width: 1600, height: 1000 });
const out = {};
try {
  await b.goto("file://" + page); await b.wait(1200);
  for (const [k, f] of Object.entries(csvs)) {
    const text = readFileSync(f, "utf8");
    out[k] = await b.eval(`(() => { loadText(${JSON.stringify(text)}, "x"); const L = lots[lotId];
      const N = 29, O = 14;
      return { lot: lotId, bounds: L.bounds, wafers: L.wafers.map(W => {
        const g = Array(N * N).fill("0"); for (const [x, y, bb] of W.list) g[(O - y) * N + (x + O)] = String(bb);
        const p = detectPatterns(W, L.bounds);
        return { id: W.id, y: +(100 * W.pass / W.total).toFixed(1), g: g.join(""), pat: p.names, lines: p.lines.map(l => [l.x1, l.y1, l.x2, l.y2]) };
      }) }; })()`);
  }
} finally { if (b.logs.length) console.log(b.logs.slice(0, 10).join("\n")); await b.close(); }
writeFileSync(new URL("../src/lot.js", import.meta.url), `// tools/lotdata.mjs가 만든 파일 — 데모 뷰어가 직접 계산한 값. g: 29×29 다이 격자(위→아래, 왼→오른), 0=다이 없음, 1=PASS, 2~8=불량 빈\nDeck.lot = ${JSON.stringify(out)};\n`);
for (const [k, v] of Object.entries(out)) console.log(k, v.wafers.length, v.wafers.filter((w) => w.pat.length).map((w) => w.id + ":" + w.pat.join("+")).join(" "));

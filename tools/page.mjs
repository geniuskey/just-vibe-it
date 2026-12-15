// 웹 페이지(파일) 하나를 헤드리스 Chrome으로 찍는다. 데모 세션의 결과물(웨이퍼 맵 뷰어) 스크린샷용.
// 사용: node tools/page.mjs <html 경로 또는 URL> <출력.png|jpg> [--w 1600 --h 1000 --dpr 1 --wait 1500 --eval "js"]
import { launch } from "./cdp.mjs";
const a = process.argv.slice(2);
const opt = { w: 1600, h: 1000, dpr: 1, wait: 1500, evals: [] };
const pos = [];
for (let i = 0; i < a.length; i++) {
  if (a[i] === "--w") opt.w = +a[++i]; else if (a[i] === "--h") opt.h = +a[++i];
  else if (a[i] === "--dpr") opt.dpr = +a[++i]; else if (a[i] === "--wait") opt.wait = +a[++i];
  else if (a[i] === "--eval") opt.evals.push(a[++i]); else pos.push(a[i]);
}
const [src, out] = pos;
const url = /^https?:|^file:/.test(src) ? src : "file://" + new URL(src, "file://" + process.cwd() + "/").pathname;
const b = await launch({ width: opt.w, height: opt.h });
try {
  await b.send("Emulation.setDeviceMetricsOverride", { width: opt.w, height: opt.h, deviceScaleFactor: opt.dpr, mobile: false });
  await b.goto(url);
  await b.wait(opt.wait);
  for (const e of opt.evals) { try { const r = await b.eval(e); if (r !== undefined) console.log("eval:", JSON.stringify(r).slice(0, 300)); } catch (err) { console.log("eval error:", err.message); } }
  if (opt.evals.length) await b.wait(600);
  await b.shot(out, { quality: 88 });
  console.log("saved", out);
} finally {
  if (b.logs.length) console.log("--- console ---\n" + b.logs.slice(0, 20).join("\n"));
  await b.close();
}

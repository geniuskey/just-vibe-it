// 데모 세션 기록(stream-json) → src/session.js (덱이 읽는 요약). 개인 정보·절대 경로는 가린다.
// 사용: node tools/session.mjs   (session/log/*.jsonl 을 읽는다)
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
const dir = new URL("../session/log/", import.meta.url);
const files = readdirSync(dir).filter((f) => /^\d\d-.*\.jsonl$/.test(f)).sort();
const SESS = { "01": "A", "02": "A", "03": "A", "04": "A", "05": "A", "06": "A", "07": "A", "08": "A", "09": "A", "10": "A", "11": "A", "12": "B", "13": "B", "14": "B", "15": "B", "16": "C", "17": "C", "18": "C" };
const clean0 = (s) => String(s)
  .replace(/\/private\/tmp\/claude-501\/s\/\d+\/scratchpad\/wafer-viewer\//g, "")
  .replace(/\/private\/tmp\/claude-501\/s\/\d+\/scratchpad\/wafer-viewer/g, ".")
  .replace(/\/private\/tmp\/claude-501\/s\/\d+\/scratchpad\//g, "~/")
  .replace(/\/private\/tmp\/claude-501\/bundled-skills\/[^ /]+\/[^ /]+\//g, "~/.claude/skills/")
  .replace(/\/tmp\/claude-501\//g, "/tmp/")
  .replace(/\/Users\/[^/\s]+\/[^\s'"]*/g, "~/…")
  .replace(/[\w.+-]+@[\w-]+\.(com|net|org)/g, "<메일>");
// 이름·회사처럼 저장소에 올리지 않을 가리기 규칙은 session/redact.json에 둔다 ([[패턴, 플래그, 바꿀 말], …]).
let REDACT = []; try { REDACT = JSON.parse(readFileSync(new URL("../session/redact.json", import.meta.url), "utf8")).map(([p, f, r]) => [new RegExp(p, f), r]); } catch {}
const clean = (s) => REDACT.reduce((a, [re, r]) => a.replace(re, r), clean0(s));
const short = (s, n) => { s = clean(s).replace(/\s+/g, " ").trim(); return s.length > n ? s.slice(0, n - 1) + "…" : s; };
const turns = []; let prevCost = { A: 0, B: 0, C: 0 };
for (const f of files) {
  const id = f.replace(".jsonl", ""), k = id.slice(0, 2), sess = SESS[k];
  const t = { id, session: sess, prompt: "", tools: [], notes: [], reply: "", sec: 0, cost: 0, turns: 0, denials: 0, ctx: 0 };
  for (const line of readFileSync(new URL(f, dir), "utf8").split("\n")) {
    let d; try { d = JSON.parse(line); } catch { continue; }
    if (d.type === "user" && !t.prompt && typeof d.message?.content === "string") t.prompt = clean(d.message.content);
    if (d.type === "user" && Array.isArray(d.message?.content)) for (const c of d.message.content) {
      if (c.type === "text" && !t.prompt) t.prompt = clean(c.text);
      if (c.type === "tool_result") { const last = t.tools[t.tools.length - 1]; if (last && !last.r) { const cc = c.content; const s = typeof cc === "string" ? cc : (cc || []).map((x) => x.text || (x.type === "image" ? "[이미지]" : "")).join(" "); last.r = short(s, 160); { const cl = clean(s); if (cl.split("\n").length > 6 && cl.length < 3000) last.full = cl; } if (/Permission for this tool use was denied/.test(s)) last.denied = true; } }
    }
    if (d.type === "assistant") for (const c of d.message.content) {
      if (c.type === "tool_use") {
        const i = c.input || {}; let a = i.command || i.file_path || i.skill || i.pattern || i.description || "";
        if (c.name === "Skill" && i.args) a = i.skill + " " + i.args;
        t.tools.push({ n: c.name, a: short(a, 140) });
      } else if (c.type === "text" && c.text.trim()) t.notes.push(clean(c.text));
    }
    // 대화 길이: 이 턴 마지막 응답이 읽은 토큰 수(입력 + 캐시)
    if (d.type === "assistant" && d.message?.usage) { const u = d.message.usage; const c = (u.input_tokens || 0) + (u.cache_read_input_tokens || 0) + (u.cache_creation_input_tokens || 0); if (c) t.ctx = c; }
    if (d.type === "result") { t.reply = clean(d.result || ""); t.turns = d.num_turns; t.denials = (d.permission_denials || []).length; t.cost = +(d.total_cost_usd - prevCost[sess]).toFixed(2); prevCost[sess] = d.total_cost_usd; }
    if (d.type === "turn-meta") t.sec = d.sec;
  }
  if (t.notes.length && t.notes[t.notes.length - 1] === t.reply) t.notes.pop();
  turns.push(t);
}
// 프롬프트: 스트림에는 이어 하기(resume) 턴의 입력이 안 남아서, Claude Code 세션 저장본(session/store/A|B|C.jsonl)에서 순서대로 읽는다
for (const S of ["A", "B", "C"]) {
  const ps = [];
  for (const line of readFileSync(new URL(`../session/store/${S}.jsonl`, import.meta.url), "utf8").split("\n")) {
    let d; try { d = JSON.parse(line); } catch { continue; }
    if (d.type !== "user" || d.isMeta || typeof d.message?.content !== "string") continue;
    const c = clean(d.message.content);
    if (ps[ps.length - 1] !== c) ps.push(c); // 사용 한도로 끊겼다 다시 보낸 같은 입력은 하나로
  }
  turns.filter((t) => t.session === S).forEach((t, i) => (t.prompt = ps[i] || t.prompt));
}
// 프롬프트 첫 줄이 캡처 경로면(드래그해서 붙인 이미지) 따로 뺀다
for (const t of turns) { const m = t.prompt.match(/^~\/capture\/(\S+\.png)\n/); if (m) { t.image = m[1]; t.prompt = t.prompt.slice(m[0].length); } }
const avg = ["avg1", "avg2", "avg3"].map((n) => { let r = {}; for (const line of readFileSync(new URL(n + ".jsonl", dir), "utf8").split("\n")) { try { const d = JSON.parse(line); if (d.type === "result") r = { sec: Math.round(d.duration_ms / 1000), cost: +d.total_cost_usd.toFixed(2), reply: clean(d.result).slice(0, 400) }; } catch {} } return r; });
// 데모가 만든 파일(최종본)
const live = (f) => { try { return clean(readFileSync(new URL("../session/wafer-viewer-live/" + f, import.meta.url), "utf8")); } catch { return ""; } };
const made = { claude: live("CLAUDE.md"), skill: live(".claude/skills/wafer-map/SKILL.md"), notes: live("NOTES.md"), notes11: (() => { try { return clean(readFileSync(new URL("../session/notes-15fdf91.md", import.meta.url), "utf8")); } catch { return ""; } })(), gitlog: ["2859514 웨이퍼 맵 뷰어 첫 버전과 연습용 가짜 데이터 추가", "7cfc01c 웨이퍼 수가 적을 때 맵이 칸 밖으로 넘치는 문제 수정, 검산 파일 추가", "15fdf91 다음 세션 인수인계용 NOTES.md 추가", "3144fa4 매번 지킬 규칙을 CLAUDE.md로 분리하고 NOTES.md는 진행 상황만 남김", "c797748 웨이퍼마다 스크래치·엣지 링·센터 클러스터를 판정해 표시하고 랏 요약 추가", "6a5065f 매일 아침 랏 CSV로 웨이퍼 맵과 요약을 만드는 wafer-map 스킬 추가", "3bd8078 스크래치 선이 지나가는 다이를 센터 클러스터 개수에서 제외"] };
writeFileSync(new URL("../src/session.js", import.meta.url), `// tools/session.mjs가 만든 파일 — 실제 Claude Code 세션 기록의 요약. 직접 고치지 말고 다시 만드세요.\nDeck.session = ${JSON.stringify({ turns, avg, files: made }, null, 1)};\n`);
const sum = turns.reduce((a, t) => ({ sec: a.sec + t.sec, cost: a.cost + t.cost, tools: a.tools + t.tools.length }), { sec: 0, cost: 0, tools: 0 });
console.log(turns.map((t) => `${t.id} ${t.session} ${t.sec}s $${t.cost} tools=${t.tools.length}${t.image ? " img=" + t.image : ""}`).join("\n"));
console.log("total", sum);

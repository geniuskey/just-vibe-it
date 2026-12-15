# 그래서, 어떻게 하는데요? (just-vibe-it)

「바이브 코딩, 어디까지 해봤니?」(just-build-it) 바로 다음에 하는 1시간 세미나 덱입니다.
"그래서 어떻게 바이브 코딩해야 하나요?"라는 질문에, 웨이퍼 맵 뷰어 하나를 처음부터 끝까지 말로 만든 **실제 기록**으로 답합니다.
그 과정에서 아홉 가지 습관을 하나씩 채웁니다.

- 덱: https://pages.euiyun.com/just-vibe-it/
- 데모가 만든 웨이퍼 맵 뷰어(연습용 가짜 데이터): https://pages.euiyun.com/just-vibe-it/wafer/

## 흐름 (21장면)

| | 장면 |
|---|---|
| 1–4 | 질문 → 약속 → AI는 "가장 흔한 답" → 준비 |
| 5–14 | 습관 1–9: 데이터 · 세 칸 · 계획 · (첫 결과) · 피드백 · 커밋 · 증거 · 기억 · 규칙과 스킬 · 도메인 |
| 15–21 | 공유 전 점검 · 되돌아보기 · 아홉 가지 · 이것저것 · 이 발표도 · 오늘 밤 · 끝 |

만드는 장면의 대화, 도구 호출, 시간, 비용, 스크린샷은 모두 Claude Code에 실제로 같은 순서로 시킨 결과입니다(18턴 · 세션 3개 · 커밋 7개).
웨이퍼 데이터는 모두 연습용 가짜 데이터입니다.

## 조작

- `→` / `Space` / `Enter`: 다음 · `←`: 이전 · `Home` / `End`: 처음 / 끝
- `W`: 발표자 창 · `N`: 노트 · `O`: 전체 보기 · `F`: 전체 화면 · `A`: 자동 진행 · `.`: 검은 화면 · `M` / `B`: 소리 / 배경음악 · `H`: 도움말
- 주소 끝에 `#/장면번호/비트` 를 붙이면 그 자리부터 시작합니다(예: `#/11/3`).

## 빌드

```
node build.mjs        # src/ → dist/index.html 한 파일(폰트·스크린샷 인라인) + dist/wafer/
```

`main`에 푸시하면 GitHub Actions(`.github/workflows/pages.yml`)가 빌드해서 GitHub Pages에 올립니다.

## 데이터 다시 만들기

원본 세션 기록(`session/`)은 개인 정보가 있어 저장소에 넣지 않습니다. 기록이 있는 컴퓨터에서만:

```
node tools/session.mjs   # session/log/*.jsonl → src/session.js (경로·이름·메일은 가림)
node tools/lotdata.mjs   # 데모 뷰어의 판정 결과 → src/lot.js
node tools/qr.mjs        # QR 코드 → src/qr.js
```

## 출처

- 형식 영감: ‘The Last Boring Slide’ (claude.ai 공개 아티팩트)
- 글꼴: Pretendard, Geist Mono (SIL OFL 1.1) · three.js (MIT) — `licenses/`

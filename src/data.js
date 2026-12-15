// 발표에 쓰는 사실 자료: 습관 9개, 이 덱을 만든 실제 첫 요청과 질문, 앞 발표(just-build-it)의 숫자.
// 데모 세션 기록은 session.js(tools/session.mjs), 웨이퍼 데이터는 lot.js(tools/lotdata.mjs)에 따로 있다.
(() => {
  // 흐름: 바이브 코딩 한 번의 흐름을 9단계로 (step: 단계 이름, phase: 네 묶음). 웨이퍼 맵 뷰어는 이 흐름의 예제다.
  // 시리즈 허브 '한 장 요약 9줄'을 이야기 순서로 다시 배열했다. k: 덱에서의 번호
  const HABITS = [
    { k: 1, step: "데이터 경계 정하기", phase: "시작하기", tag: "데이터", title: "회사 데이터는 \"어디로 가는지\"부터", line: "올린 것 = 이미 보낸 것. 연습은 가짜 데이터로", deck: "security" },
    { k: 2, step: "세 칸으로 시키기", phase: "시작하기", tag: "세 칸", title: "시키기 전에 세 칸: 목표 · 맥락 · 제약", line: "빈칸은 AI가 \"평균\"으로 채운다", deck: "prompt" },
    { k: 3, step: "계획 먼저 받기", phase: "시작하기", tag: "계획", title: "바로 만들게 하지 말고, 계획부터", line: "\"3줄 계획 먼저, 모르면 질문부터\"", deck: "prompt" },
    { k: 4, step: "콕 집어 고치기", phase: "만들기", tag: "피드백", title: "한 방은 없다: 콕 집어 하나씩", line: "좌표 + 증상 + 원하는 상태, 스크린샷 함께", deck: "prompt" },
    { k: 5, step: "잘 되면 커밋", phase: "만들기", tag: "커밋", title: "잘 되면 바로 \"커밋해줘\"", line: "세이브 포인트가 있으면 마음껏 실험한다", deck: "github" },
    { k: 6, step: "증거로 확인", phase: "믿기", tag: "증거", title: "\"다 했어요\" 대신 증거", line: "정답을 아는 값을 심고, 화면과 숫자로 받는다", deck: "verification" },
    { k: 7, step: "파일로 이어가기", phase: "키우기", tag: "기억", title: "한 세션엔 한 가지 일, 기억은 파일로", line: "길어지면 NOTES.md에 적고 새 세션", deck: "context" },
    { k: 8, step: "규칙·스킬로 굳히기", phase: "키우기", tag: "규칙", title: "세 번 말한 건 CLAUDE.md로, 그다음엔 스킬로", line: "반복 설명 → 규칙 파일 → 한 줄 명령", deck: "agent-skills" },
    { k: 9, step: "내 기준 넣기", phase: "키우기", tag: "도메인", title: "도구 사용법보다 내 도메인 지식 × AI", line: "기준을 아는 사람이 AI를 쓸 때 곱셈이 된다", deck: "intro" },
  ];

  // 이 발표를 만든 실제 대화 (2026-12-15). 첫 요청 원문과, Claude가 만들기 전에 먼저 물은 질문 4개, 그리고 고른 답.
  const MADE = {
    first: "내가 just-build-it 세미나자료를 만들었고, vibe-coding 세미나 프로젝트의 내용을 축약해서 1시간짜리 just-vibe-it 세미나를 만들려해. just-build-it 발표 직후 \"그래서 어떻게 바이브 코딩해야하는데요?\" 에 대한 답을 주려는 것이지. 이 또한 수많은 모션 이펙트, 애니메이션, 3D 효과들을 활용해서 바이브 코딩이 얼마나 멋지고 아름다운 것인지 보여주려해. 넌 나와의 개발 경험을 함께 했기에 내가 어떻게 개발하고 무엇을 중요하게 생각하는지 알것이야. 혹시 애매한게 있으면 내게 물어보고. 중요한 것은 바이브 코딩이 익숙하지 않은 사람들에게 나만큼이나 열정을 갖고 이것저것 만들어보는 경험을 해보라는 인사이트를 주는 것.",
    qs: [
      { h: "이야기 틀", q: "이야기 틀은 무엇으로 할까요?", opts: ["도구 하나 같이 만들기", "9곡 셋리스트", "습관별 독립 장면"], pick: 0 },
      { h: "만들 도구", q: "처음부터 끝까지 만들 도구는?", opts: ["송년회 경품 추첨기", "웨이퍼 맵 뷰어", "엑셀 → 실시간 대시보드"], pick: 1, rec: 0 },
      { h: "라이브 시연", q: "라이브로 만드는 구간을 넣을까요?", opts: ["덱 안에 모두 담기", "5분 라이브 구간 두기"], pick: 0 },
      { h: "제목", q: "제목은 무엇으로 할까요?", opts: ["그래서, 어떻게 하는데요?", "바이브 코딩, 이렇게 합니다", "Just Vibe It"], pick: 0 },
    ],
  };

  // 앞 발표(just-build-it)의 숫자: 2026-12-14에 ~/git/geniuskey 아래 저장소 git 기록에서 뽑은 것
  const BEFORE = { projects: 70, commits: 4816, since: "2025-08", afterHours: 3991 };
  // 앞 발표의 프로젝트 이름들 (이것저것 장면의 나무에 단다)
  const NAMES = ["KRenamer", "엑셀 MCP", "DevBrief", "서기", "일단적어", "FolderAI", "AgentGuard", "DashWall", "추첨 게임", "아케이드", "시계", "캘린더", "WORD.", "도구 모음", "SLOW", "풍경", "euiyun.com", "Books", "AI 교과서", "개념도감", "원소 도감", "물리 실험실", "통계", "AI 전시관", "갤러리", "천문관", "숨", "이라스토야 검색", "ROOMS", "news", "화면보호기", "Live Q&A", "취합", "콧퐁", "office", "BRAG", "화이트보드", "Glossary", "herdr 타이쿤", "운영 대시보드", "옵션인간", "HeyAlex", "IC Studio", "메모리 교과서", "이미지센서 교과서", "KLayout MCP", "AI-Ready Data", "WorkTwin", "BPMN Flow", "COMPASS", "바이브 코딩 세미나", "ko-skills", "개인정보 가이드", "학부모 자료집"];

  const URL = { hub: "https://vibe-coding.euiyun.com", live: "https://live.euiyun.com", wafer: "https://pages.euiyun.com/just-vibe-it/wafer/" };

  const PHASES = [
    { name: "시작하기", ks: [1, 2, 3], sub: "시키기 전에" },
    { name: "만들기", ks: [4, 5], sub: "고치고 저장" },
    { name: "믿기", ks: [6], sub: "증거로" },
    { name: "키우기", ks: [7, 8, 9], sub: "다음에도, 내 일로" },
  ];
  Deck.data = { PHASES, HABITS, MADE, BEFORE, NAMES, URL };
})();

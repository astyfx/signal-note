function syllabusView() {
  const schedule = plan.model();
  const dates = schedule.phases
    .map((phase, i) => {
      const span = schedule.phaseDates[i];
      return (
        "<li><strong>" +
        esc(phase.title) +
        "</strong><span>" +
        (span ? esc(span.first) + " ~ " + esc(span.last) : "완료") +
        "</span></li>"
      );
    })
    .join("");
  const totals =
    '<dl class="syllabus-totals"><div><dt>입문</dt><dd>' +
    primerUnits.length +
    "강</dd></div><div><dt>과목별 이론</dt><dd>" +
    lessons.length +
    "강</dd></div><div><dt>실전 모의고사</dt><dd>" +
    mockBank.length +
    "회</dd></div></dl>";
  const calendar =
    '<details class="syllabus-calendar"><summary>내 일정으로 보는 단계별 예상 기간</summary><p>주 ' +
    schedule.cfg.days.length +
    "일, 하루 " +
    schedule.cfg.minutes +
    "분 설정으로 남은 활동을 배치한 예상입니다.</p><ul>" +
    dates +
    '</ul><a href="#home">목표일·학습 시간 조정</a></details>';
  const firstDay = schedule.schedule[0]?.date;
  const nextWeek = firstDay ? schedule.schedule.filter(row =>
    Date.parse(row.date) - Date.parse(firstDay) < 7 * 86400000
  ) : [];
  const upcoming = nextWeek.length ? `<details class="syllabus-week"><summary>다음 학습일부터 7일간의 수업</summary>
    <p>현재 설정한 하루 ${schedule.cfg.minutes}분 기준입니다. 날짜를 따라 수업을 열면 진도가 학습 계획에도 기록됩니다.</p>
    ${nextWeek.map(row => `<section><h3><time datetime="${row.date}">${esc(row.date)}</time></h3>
    <ul>${row.tasks.map(task => `<li><button type="button" onclick="plan.start('${task.id}')" ${task.locked ? "disabled" : ""}>${esc(task.name)}</button> <small>${task.minutes}분</small></li>`).join("")}</ul></section>`).join("")}</details>` : "";
  const outline = [
    [
      "신호가 비트열이 되어 전송되는 과정을 설명하고 전송률·손실을 계산합니다.",
      "표본화 → 변조 → 오류 검출 → 선로·광손실",
      "푸리에 해석과 PDH·SDH 프레임 세부",
    ],
    [
      "장비의 입출력과 측정 단위를 읽고 주어진 조건에 맞는 설정을 고릅니다.",
      "안테나 → 광계측 → 무선 접속 → 전력 예산",
      "DSU·CSU와 방송·재난안전 단말 세부",
    ],
    [
      "주소와 패킷을 읽고 목적지까지 어느 경로로 전달될지 판단합니다.",
      "IP 주소 → LAN → 라우팅 → 전송 계층",
      "위성망과 MPLS·OTN 세부",
    ],
    [
      "로그·회선도·복구 기록에서 장애 범위를 좁히고 복구 결과를 검증합니다.",
      "가용도 → 백업 → 장애 대응 → 설비 인수",
      "운영체제별 서버 관리와 내진·항온항습 설비",
    ],
    [
      "컴퓨터의 처리 과정을 설명하고 설비 문제에 적용할 기준을 찾습니다.",
      "논리·메모리 → 운영체제 → 설계도서 → 설비 기준",
      "영상정보 관련 개별 법령 및 감리 배치 세부 요건",
    ],
  ];
  const itemLinks = (pairs) =>
    '<ol class="syllabus-links">' +
    pairs
      .map(
        ([name, url]) => '<li><a href="' + url + '">' + esc(name) + "</a></li>",
      )
      .join("") +
    "</ol>";
  const subjectsHTML = subjects
    .map((subject, i) => {
      const ids = listIds(i);
      return (
        '<section class="syllabus-unit"><h2>' +
        esc(subject) +
        "</h2><p>" +
        outline[i][0] +
        "</p><p><strong>학습 순서</strong> " +
        outline[i][1] +
        "</p><details><summary>강의 " +
        ids.length +
        "개 · " +
        ids.filter((id) => state.done.includes(id)).length +
        "개 완료</summary>" +
        itemLinks(ids.map((id) => [lessons[id][1], "#lessons/" + id])) +
        "</details><small>별도 보완 범위 · " +
        outline[i][2] +
        "</small></section>"
      );
    })
    .join("");
  return (
    '<article class="syllabus"><header><h1>학습 안내 · 실라버스</h1><p>입문에서 단위를 익히고 다섯 과목과 실기를 차례로 공부하세요. 오늘의 분량은 <a href="#home">학습 계획</a>에서 확인할 수 있습니다. 낯선 단어는 드래그하거나 길게 눌러 뜻을 확인하세요. 키보드로는 상단 용어집에서 검색할 수 있습니다.</p></header>' +
    totals +
    calendar + upcoming +
    '<section class="syllabus-unit"><h2>첫걸음</h2><p>계산기만 준비하세요. bit와 byte, 시간과 속도, 전력과 손실을 예제에 대입하고 같은 개념을 다른 조건에서 풀어봅니다.</p>' +
    itemLinks(primerUnits.map((u, i) => [u.title, "#primer/" + i])) +
    "</section>" +
    subjectsHTML +
    '<section class="syllabus-unit"><h2>평가와 실기</h2><p>강의 확인 문제를 풀고 묶음 회상과 과목 성취 점검을 진행합니다. 틀린 개념은 강의와 보충 문제로 돌아갑니다. 과목 성취 점검은 10문제 중 8문제 이상이 목표입니다. 실전 모의고사는 회차별 전용 100문제를 150분 동안 풉니다. 시험 중에는 용어 풀이가 꺼지며 제출 뒤 해설에서 다시 쓸 수 있습니다.</p><p>실기에서는 계산식·단위·판정 근거를 기록하고 광손실과 배선 인수 사례에 적용합니다. 필기·실기 모두 시험 대비용으로 만든 연습 활동입니다.</p><div class="syllabus-actions"><a href="#exam">필기 문제실</a><a href="#practice">실기 워크숍</a><a href="#archive">기출 자료실</a></div></section><section class="syllabus-unit"><h2>시험 범위와 원문</h2><p>이 과정은 2026~2028년 KCA 정보통신기사 출제기준에 맞춰 구성했습니다. 과목별 보완 범위도 함께 확인하세요. 필기는 과목마다 20문제씩 총 100문제, 실기는 정보통신실무 필답형이며 각각 150분입니다. 법령은 응시 시점에 시행되는 규정이 기준입니다.</p><a href="https://www.cq.or.kr/qh_cusgm10_002.do?bbscttNo=75" target="_blank" rel="noopener">KCA 출제기준 원문 ↗</a></section></article>'
  );
}

// New learners first work through a solved example, then transfer it to new numbers.
const primerUnits = [
  {
    title: "비트에서 전송 시간까지", minutes: 12,
    idea: "스위치 한 개의 꺼짐과 켜짐처럼 두 값을 구분하는 한 자리가 비트(bit)입니다. 비트 8개를 묶으면 1바이트(B)입니다. 1 MB는 100만 바이트, 1 Mbps는 초당 100만 비트입니다. 걸리는 시간을 구할 때는 파일 크기를 비트로 바꾼 뒤 초당 보내는 비트 수로 나눕니다.",
    example: "3 MB 파일은 3 × 8 = 24 Mbit입니다. 12 Mbps 회선에서는 첫 1초에 12 Mbit, 다음 1초에 나머지 12 Mbit를 보냅니다. 식으로 쓰면 24 Mbit ÷ 12 Mbit/s = 2초입니다. 실험에서 회선 속도만 두 배로 올려 보세요. 파일 크기가 그대로여도 필요한 시간은 절반이 됩니다. 이 계산에서는 헤더와 재전송을 생략합니다.",
    question: "제어 정보를 빼고 9 MB 파일을 24 Mbps 회선으로 보내면 몇 초가 걸릴까요?", unit: "초", answer: 3,
    hints: ["파일 크기와 회선 속도에서 B와 b를 찾아보세요.", "먼저 9 × 8로 Mbit를 구한 뒤 24로 나눠 보세요."], solution: "9 MB는 72 Mbit입니다. 72 Mbit ÷ 24 Mbit/s = 3초입니다."
  },
  {
    title: "패킷이 목적지까지 가는 길", minutes: 10,
    idea: "사진을 보낼 때 기기는 데이터를 나누고 목적지 IP 주소를 붙여 IP 패킷을 만듭니다. 중간 라우터는 목적지 IP 주소를 읽고 다음에 보낼 곳을 정합니다. 다음에 넘겨줄 장치와 최종 목적지 서버를 구별해 보세요. 공유기에 먼저 건네도 패킷이 가려는 곳은 서버입니다.",
    example: "노트북 → 공유기 → 통신사 라우터 → 서버를 그려 보세요. 화살표 하나가 직접 연결된 두 지점 사이의 한 구간입니다. 중간 라우터는 두 대이고 두 끝을 포함한 연결 구간은 세 개입니다. 장면에서 한 구간씩 이동하면서 장치 수와 화살표 수를 따로 세어 보세요.",
    question: "PC → 라우터 A → 라우터 B → 서버가 원래 경로입니다. A와 B 사이에 라우터 C와 D를 차례로 추가하면 PC부터 서버까지 연결 구간은 몇 개일까요?", unit: "구간", answer: 5,
    hints: ["A에서 B로 바로 가던 화살표를 A → C → D → B로 바꿔 보세요.", "PC의 출발 구간과 서버의 도착 구간도 포함하세요."], solution: "PC → A → C → D → B → 서버입니다. 중간 라우터가 네 대이고 화살표는 다섯 개입니다."
  },
  {
    title: "소리를 숫자로 기록하기", minutes: 12,
    idea: "마이크에 들어온 소리는 연속해서 변합니다. 일정한 간격으로 소리의 크기를 읽는 것이 표본화입니다. 읽은 값을 정해 둔 단계로 반올림하고 그 단계를 비트로 기록합니다. 표본화율은 1초에 몇 번 읽는지, 표본당 비트 수는 한 번 읽은 값을 몇 비트로 기록하는지 나타냅니다.",
    example: "채널 하나를 1초에 8,000번 읽고 한 번에 8비트씩 기록하면 매초 8,000 × 8 = 64,000비트가 생깁니다. 압축과 제어 정보를 빼면 64 kbps입니다. 파형 실험에서 표본화율을 바꾸면 점 간격이 달라집니다. 비트 수만 바꾸면 점의 개수는 그대로지만 표본 하나에 쓰는 데이터가 바뀝니다.",
    question: "좌·우 두 채널을 각각 초당 12,000번 읽고 표본 하나를 10비트로 기록합니다. 압축과 헤더를 제외하면 두 채널의 합산 전송률은 몇 kbps일까요?", unit: "kbps", answer: 240,
    hints: ["먼저 채널 하나에서 1초 동안 생기는 비트 수를 구하세요.", "채널 두 개의 비트 수를 합한 뒤 1,000으로 나누세요."], solution: "채널당 12,000 × 10 = 120,000 bit/s입니다. 두 채널을 더하면 240,000 bit/s = 240 kbps입니다."
  },
  {
    title: "케이블을 지나면 신호는 얼마나 줄까", minutes: 12,
    idea: "dBm은 어떤 지점의 전력을 1 mW와 비교한 값입니다. 0 dBm은 1 mW이고, 0보다 작은 dBm은 그보다 약한 전력입니다. dB는 경로를 따라 전력이 얼마나 커지거나 작아졌는지를 나타냅니다. 이득은 더하고 손실은 뺍니다.",
    example: "송신 지점이 0 dBm이고 케이블에서 3 dB를 잃으면 케이블 끝은 −3 dBm입니다. 여기서 커넥터 손실 1 dB를 더 빼면 수신 전력은 −4 dBm입니다. 실험에서 케이블 손실만 높이면서 송신 지점의 값과 수신 지점의 값을 각각 확인해 보세요.",
    question: "송신 전력 3 dBm, 케이블 손실 6 dB, 커넥터 손실 2 dB이면 수신 전력은 몇 dBm일까요?", unit: "dBm", answer: -5,
    hints: ["먼저 손실 두 개를 더하세요.", "송신 전력에서 총손실을 빼세요. 음수도 입력할 수 있습니다."], solution: "총손실은 8 dB입니다. 수신 전력은 3 − 8 = −5 dBm입니다."
  },
  {
    title: "네트워크 주소를 묶어 보기", minutes: 15,
    idea: "IPv4 주소는 32비트입니다. 주소 뒤의 /24는 앞 24비트를 네트워크 구분에 쓴다는 뜻입니다. 이 값을 프리픽스 길이라고 합니다. 같은 네트워크 안에서는 뒤의 8비트로 장치를 구별합니다. 남은 비트가 한 자리 늘면 만들 수 있는 주소는 두 배가 됩니다.",
    example: "/29라면 주소에서 바꿀 수 있는 비트가 32 − 29 = 3개입니다. 조합은 2 × 2 × 2 = 8개입니다. 일반적인 LAN에서는 네트워크 주소와 브로드캐스트 주소를 빼므로 장치에 할당할 주소는 6개입니다.",
    question: "일반적인 /28 IPv4 LAN에서 장치에 할당할 수 있는 주소는 몇 개일까요?", unit: "개", answer: 14,
    hints: ["32에서 28을 빼고 남는 자리 수를 구하세요.", "두 배씩 네 번 늘린 뒤 예약 주소 두 개를 빼세요."], solution: "남은 비트는 4개입니다. 전체 주소 2⁴ = 16개에서 두 개를 빼면 14개입니다."
  },
  {
    title: "계산을 실기 답안으로 쓰기", minutes: 14,
    idea: "실기 답안에는 식, 값을 넣은 계산 과정, 단위가 있는 결과를 순서대로 씁니다. 마지막에는 그 결과가 기준을 충족하는지 판단합니다. 최소 수신 전력은 이 값 이상이어야 한다는 기준입니다. 손실 허용치는 반대로 이 값보다 커지면 안 되는 최대 기준입니다.",
    example: "최소 수신 전력이 −20 dBm이고 측정값이 −17 dBm이라면 여유 = 측정 전력 − 최소 수신 전력 = −17 − (−20) = +3 dB입니다. −17 dBm은 −20 dBm보다 크므로 최소 기준을 충족합니다. 실험에서 측정값을 −20 dBm 아래로 내려 여유의 부호와 판정이 함께 바뀌는지 확인해 보세요.",
    question: "최소 수신 전력 −24 dBm, 측정값 −19 dBm일 때 전력 여유는 몇 dB일까요?", unit: "dB", answer: 5,
    hints: ["음수에서는 0에 가까운 값이 더 큽니다.", "−19에서 −24를 빼세요."], solution: "−19 − (−24) = 5 dB입니다. 두 dBm 값의 차이는 dB로 표시합니다."
  }
];

function openPrimer(id) {
  if (primerUnits[id]) location.hash = "#primer/" + id;
}
function primerView(i) {
  const u = primerUnits[i];
  const done = state.primerDone.includes(i);
  return `<article class="reader"><header class="lesson-masthead"><div class="lesson-meta"><a class="reader-back" href="#lessons">← 강의 목록</a><span>첫걸음 · ${i+1} / ${primerUnits.length} · 약 ${u.minutes}분</span></div><h1>${esc(u.title)}</h1></header><p class="lede">${esc(u.idea)}</p><div data-primer-media="${i}"></div><section class="worked"><h2>함께 풀기</h2><p>${esc(u.example)}</p></section><section><h2>혼자 풀기</h2><form onsubmit="gradePrimer(event,${i})"><label for="primer-answer">${esc(u.question)}</label><div class="tools"><input id="primer-answer" type="number" step="any" required aria-label="답 (${u.unit})"><span>${u.unit}</span><button type="submit" class="primary">답 확인</button></div></form>${u.hints.map((h,n)=>`<details><summary>힌트 ${n+1}</summary><p>${esc(h)}</p></details>`).join("")}<p role="status" id="primer-feedback">${done ? "완료한 첫걸음입니다. " + esc(u.solution) : ""}</p><div id="primer-next">${done ? primerNext(i) : ""}</div></section></article>`;
}
function primerNext(i) {
  if (!primerUnits[i + 1]) return btn("학습 계획으로", "go(0)");
  const upcoming =
    state.pathPlan?.active === "primer-" + i
      ? plan.upcomingDate("primer-" + (i + 1))
      : null;
  const advance = "advancePrimer(" + i + ")";
  if (!upcoming) return btn("다음 첫걸음 →", advance);
  return `<p>다음 첫걸음은 ${esc(upcoming)} 학습에 배정됐습니다.</p>${btn("다음 첫걸음 미리 학습하기 →", advance)}`;
}
function advancePrimer(i) {
  if (!primerUnits[i + 1]) return;
  if (state.pathPlan?.active === "primer-" + i) plan.start("primer-" + (i + 1));
  else openPrimer(i + 1);
}
function gradePrimer(event,i) {
  event.preventDefault();
  const field = document.getElementById("primer-answer");
  const u = primerUnits[i];
  const ok = field.valueAsNumber === u.answer;
  document.getElementById("primer-feedback").textContent = ok ? "정답입니다. " + u.solution : "다시 계산해 보세요. " + u.hints[0];
  if (ok) {
    if (!state.primerDone.includes(i)) state.primerDone.push(i);
    save();
    document.getElementById("primer-next").innerHTML = primerNext(i);
    // Update the current plan activity and its return link after grading.
    const bar = document.querySelector(".plan-return");
    if (bar) bar.outerHTML = planReturnBar();
  } else field.select();
}

const studyTerms = [
  ["PCM", "펄스 부호 변조. 연속 신호의 크기를 일정 간격으로 읽고 가까운 단계의 숫자로 바꿔 비트로 표현합니다."],
  ["SNR", "신호 대 잡음비. 원하는 신호 전력을 잡음 전력으로 나눈 비입니다. dB로 주어졌는지 확인하세요."],
  ["QAM", "직교 진폭 변조. 두 직교 성분의 크기를 조합해 한 심벌로 여러 비트를 보냅니다."],
  ["심벌", "송신기가 한 번에 선택해서 보내는 신호 상태입니다. 가능한 상태가 4가지면 한 심벌에 2비트를 담을 수 있습니다."],
  ["대역폭", "신호 또는 통신로가 사용하는 주파수 범위의 폭입니다. Hz 단위를 쓰며 전송률(bit/s)과 구분합니다."],
  ["임피던스", "교류 신호에서 전압과 전류의 비로 나타내는 값입니다. 선로와 부하의 임피던스가 맞지 않으면 신호 일부가 반사됩니다."],
  ["다중화", "한 전송로를 여러 신호가 공유하도록 시간, 주파수, 파장 등을 나누는 방식입니다."],
  ["VLAN", "같은 스위치 장비 안에서도 단말들을 서로 다른 논리적 LAN으로 나누는 기술입니다."],
  ["DHCP", "단말에 IP 주소, 기본 게이트웨이 등 통신에 필요한 설정을 자동으로 할당하는 프로토콜입니다."],
  ["DNS", "도메인 이름에 해당하는 IP 주소 같은 정보를 조회하는 체계입니다."],
  ["라우팅", "목적지 네트워크로 패킷을 보낼 경로를 정하는 과정입니다."],
  ["게이트웨이", "단말이 자기 네트워크 밖으로 패킷을 보낼 때 경유하는 출구입니다."],
  ["이더넷", "유선 LAN에서 프레임을 주고받는 데 쓰이는 표준 기술입니다."],
  ["프로토콜", "통신 당사자가 데이터를 어떤 형식과 순서로 주고받을지 정한 규칙입니다."],
  ["프레임", "링크 하나에서 데이터를 주고받는 단위입니다. 이더넷 프레임에는 출발지와 목적지의 MAC 주소가 들어갑니다."],
  ["지터", "패킷마다 전달에 걸리는 시간이 달라지는 정도입니다. 음성 통화에서는 재생이 끊기는 원인이 될 수 있습니다."],
  ["BER", "비트 오류율. 기준 비트열과 대조했을 때 서로 다른 비트 수를 비교한 전체 비트 수로 나눈 값입니다."],
  ["트래픽", "네트워크나 시스템이 처리하는 통신량입니다. 음성 회선 문제에서는 평균 점유량을 Erlang으로 나타내기도 합니다."],
  ["OTDR", "광섬유에 짧은 빛을 보내고 되돌아오는 신호를 시간에 따라 분석해 손실·반사 위치를 추정하는 계측기입니다."],
  ["감리", "공사가 설계도서와 관계 규정에 맞게 수행되는지 확인하는 업무입니다."],
  ["비트", "0 또는 1을 나타내는 정보 단위입니다. 1바이트는 8비트입니다."],
  ["게이트", "입력 비트 조합에 따라 출력 비트를 정하는 기본 논리 회로입니다."],
];
function lessonGlossary(title,body) {
  const text = title + " " + body;
  const terms = studyTerms.filter(([term]) => term === "게이트" ? /논리.?게이트|AND 게이트|OR 게이트/.test(text) : text.includes(term));
  if (!terms.length) return "";
  return '<details><summary>이 강의의 용어 풀이</summary><dl>' + terms.map(([term, meaning]) => '<dt><strong>' + esc(term) + '</strong></dt><dd>' + esc(meaning) + '</dd>').join("") + '</dl></details>';
}

// Read with the final lesson in each subject before the achievement check.
const subjectExtensions = [
  ["발진기를 증폭기와 구분하기", "입력을 끊어도 주기적인 신호가 지속되는 회로를 설계한다고 가정하세요. 증폭기 출력의 일부를 입력으로 되돌리는 피드백 경로와 원하는 주파수를 고르는 회로가 필요합니다. 원하는 주파수에서 루프 위상이 360°의 정수배가 되고, 정상 상태 루프 이득의 크기는 1이어야 합니다.", "정상 상태에서 한 바퀴 돌 때마다 신호 크기가 0.8배라면 어떻게 될까요?", "신호가 0.8, 0.64, 0.512배로 줄어 진동이 사라집니다. 실제 발진기는 기동 시 작은 잡음이 자라도록 하고, 진폭이 커지면 비선형 효과나 제어로 정상 상태 이득을 맞춥니다."],
  ["디지털 전용회선의 장치 읽기", "단말과 디지털 회선의 접점에서 DSU는 단말 쪽 데이터 형식을 회선 쪽 신호에 맞춥니다. CSU는 통신사업자의 디지털 회선을 종단하고 회선 감시나 루프백 시험을 지원합니다. 두 기능을 결합한 CSU/DSU 장비도 있습니다.", "사업자 측과 협의해 회선 경계에서 루프백 시험을 하는 이유는 무엇일까요?", "시험 신호를 경계 지점에서 되돌려 보아 해당 구간까지 왕복 전달이 가능한지 확인합니다. 돌아온 신호에 오류가 있으면 단말 응용 프로그램을 점검하기 전에 시험한 회선 구간과 장비 상태부터 좁힐 수 있습니다."],
  ["MPLS에서 라벨 따라가기", "망 입구 장비가 패킷의 전달 등급을 정하고 라벨을 붙입니다. 중간 장비는 들어온 라벨에 대응하는 출력 포트와 새 라벨을 찾아 바꿉니다. 출구 쪽에서 라벨을 제거한 뒤 다음 네트워크로 보냅니다.", "입구가 라벨 17을 붙이고 첫 중간 장비가 17을 31로 교체했습니다. 다음 장비는 어느 라벨을 보나요?", "다음 장비가 받는 라벨은 31입니다. 라벨의 의미는 인접 장비 사이에서 정해지므로 17이 목적지까지 계속 유지될 필요는 없습니다."],
  ["서버 장애를 관찰값으로 좁히기", "업무 서버에 접속할 수 없을 때는 단말 전체인지 일부인지, 이름 조회가 되는지, 실제 서버가 요청을 듣고 있는지 순서대로 범위를 줄입니다. Linux에서는 ss로 수신 대기 소켓을, 서비스 로그로 중단 시각을 볼 수 있습니다. Windows에서는 서비스 관리 도구와 이벤트 뷰어에서 대응되는 정보를 확인합니다.", "서버 이름은 정상 IP로 해석되고 같은 호스트의 다른 서비스도 작동합니다. 문제 서비스의 수신 대기 소켓만 보이지 않는다면 무엇부터 확인할까요?", "해당 서비스의 실행 상태, 설정한 포트, 시작 실패 로그를 확인합니다. 이 관찰만으로 서버 전체 회선이 끊겼다고 결론내릴 근거는 없습니다."],
  ["점검 데이터 전처리", "온도 센서 기록을 비교할 때는 장비 식별자, 단위와 시각 기준을 맞추고 중복·결측을 표시합니다. 측정에 실패한 칸과 실제 0은 다른 상태이므로 원본과 정제본을 구분해 보관합니다.", "섭씨 20, 누락, 22가 기록됐습니다. 유효한 관측값의 평균과 관측 건수는 얼마일까요?", "유효값 두 개의 평균은 21°C입니다. 보고서에는 유효 2건과 누락 1건을 함께 표시합니다. 누락을 임의로 0으로 대체하면 평균은 14°C로 왜곡됩니다."]
];
function subjectExtension(subject) {
  const [title,body,prompt,answer] = subjectExtensions[subject];
  return '<section class="worked"><small>과목 마무리 적용</small><h2>' + esc(title) + '</h2><p>' + esc(body) + '</p><h3>' + esc(prompt) + '</h3><details><summary>내 설명과 비교하기</summary><p>' + esc(answer) + '</p></details></section>';
}

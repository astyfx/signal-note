// Visualize the same continuous signal and sampled values on a common time axis.
function samplingLab() {
  return `<section class="signal-lab"><div><h2>표본화 실험</h2><p>입력 신호는 3 Hz입니다. 표본화 주파수를 바꿔 같은 1초 동안 파형이 어떻게 기록되는지 비교하세요.</p></div><label>표본화 주파수 <output id="fs-label">12 Hz</output><input aria-label="표본화 주파수" type="range" min="2" max="24" value="12" step="1" oninput="drawSignal(+this.value)"></label><svg id="scope" role="img" aria-label="1초간 원신호와 측정한 표본" viewBox="0 0 600 126"></svg><small>연속선은 원신호, 점은 측정값입니다. 가로축 0–1초.</small><p id="fs-feedback" aria-live="polite"></p></section>`;
}
function drawSignal(fs) {
  const chart = document.querySelector("#scope");
  if (!chart) return;
  const y = (t) => 63 - 44 * Math.cos(2 * Math.PI * 3 * t + 0.4),
    x = (t) => 10 + 580 * t;
  const points = Array.from(
    { length: 401 },
    (_, i) => x(i / 400) + "," + y(i / 400),
  ).join(" ");
  chart.innerHTML =
    '<path d="M10 63h580" stroke="#667e90"/><polyline fill="none" stroke="#99e0c4" stroke-width="2" points="' +
    points +
    '"/>' +
    Array.from(
      { length: fs + 1 },
      (_, i) =>
        '<circle fill="#ffce81" cx="' +
        x(i / fs) +
        '" cy="' +
        y(i / fs) +
        '" r="4"/>',
    ).join("");
  document.querySelector("#fs-label").textContent = fs + " Hz";
  const alias = Math.abs(3 - Math.round(3 / fs) * fs);
  document.querySelector("#fs-feedback").textContent =
    fs < 6
      ? "표본화율이 6 Hz보다 낮아 " + alias + " Hz 신호와 구별할 수 없습니다."
      : fs === 6
        ? "이론적인 경계값입니다. 위상에 따라 표본만으로 원래 진폭을 결정하기 어렵습니다."
        : "3 Hz 신호의 두 배를 넘겼습니다. 이상적인 대역 제한 조건에서 원신호를 복원할 수 있습니다.";
}

const conceptLabs = {
  3: {
    title: "광 링크 예산 계산대",
    prompt:
      "수신기 감도가 −20 dBm이고 예비 마진 3 dB가 필요합니다. 광섬유 길이를 늘리며 설계 조건을 만족하는 최대 거리를 찾으세요.",
    label: "선로 길이",
    unit: "km",
    min: 5,
    max: 80,
    start: 30,
    result(km) {
      const fiber = km * 0.25,
        rx = -2 - 2 - fiber,
        margin = rx + 20;
      return [
        ["광섬유 손실", fiber.toFixed(2) + " dB"],
        ["예상 수신 전력", rx.toFixed(2) + " dBm"],
        ["감도 대비 마진", margin.toFixed(2) + " dB"],
        "송신 −2 dBm에서 접속 손실 2 dB와 선로 손실 (거리 × 0.25 dB/km)을 뺍니다. " +
          (margin >= 3
            ? "필요 마진을 확보했습니다."
            : "마진이 부족합니다. 접속 손실을 줄이거나 선로 길이를 재검토하세요."),
      ];
    },
  },
  6: {
    title: "서브넷 설계대",
    prompt:
      "192.168.10.0/24를 같은 크기로 나눕니다. 각 부서에 호스트 28대가 필요할 때 만들 수 있는 부서망 수를 확인하세요.",
    label: "새 프리픽스 길이",
    unit: "비트",
    min: 24,
    max: 30,
    start: 26,
    result(n) {
      const size = 2 ** (32 - n);
      return [
        ["서브넷 수", 256 / size + "개"],
        ["망당 호스트", size - 2 + "대"],
        ["첫 망 주소 범위", ".0 – ." + (size - 1)],
        "첫 망에서 호스트에 할당할 수 있는 주소는 .1부터 ." +
          (size - 2) +
          "입니다. " +
          (size - 2 >= 28
            ? "부서당 28대를 수용합니다."
            : "부서당 28대를 수용할 수 없습니다."),
      ];
    },
  },
  9: {
    title: "장애 복구 시간 비교",
    prompt:
      "평균 정상 동작시간이 720시간인 서비스를 가정합니다. 목표 가용도 99.5%를 지키는 가장 긴 평균 수리시간을 한 시간 단위로 찾아보세요.",
    label: "평균 수리시간",
    unit: "시간",
    min: 1,
    max: 24,
    start: 4,
    result(t) {
      const a = 720 / (720 + t);
      return [
        ["가용도", (a * 100).toFixed(3) + "%"],
        ["예상 연간 중단", ((1 - a) * 8760).toFixed(1) + "시간"],
        ["목표 판정", a >= 0.995 ? "달성" : "미달"],
        "가용도 = 720 ÷ (720 + " +
          t +
          "). 같은 장애 빈도라면 수리 시간을 줄여 연간 중단 시간을 낮출 수 있습니다.",
      ];
    },
  },
  13: {
    title: "8비트 2의 보수 표현",
    prompt:
      "십진 값을 움직이며 부호 비트가 바뀌는 경계를 찾으세요. 같은 비트열을 부호 없이 읽은 값도 비교합니다.",
    label: "부호 있는 정수",
    unit: "",
    min: -128,
    max: 127,
    start: -2,
    result(n) {
      const v = (n + 256) % 256;
      return [
        ["상위 4비트", (v >> 4).toString(2).padStart(4, "0")],
        ["하위 4비트", (v & 15).toString(2).padStart(4, "0")],
        ["부호 없는 값", String(v)],
        n < 0
          ? "최상위 비트의 가중치를 −128로 읽으면 " +
            n +
            ", +128로 읽으면 " +
            v +
            "입니다."
          : "최상위 비트가 0이므로 두 해석이 같습니다.",
      ];
    },
  },
};
function labResult(i, n) {
  const values = conceptLabs[i].result(n);
  const summary = values.pop();
  return (
    '<dl class="row g-2 my-3">' +
    values
      .map(
        ([k, v]) =>
          '<div class="col-sm-4"><dt class="small text-secondary">' +
          esc(k) +
          '</dt><dd class="fs-5 fw-semibold">' +
          esc(v) +
          "</dd></div>",
      )
      .join("") +
    "</dl><p>" +
    esc(summary) +
    "</p>"
  );
}
function interactiveLesson(i) {
  if (i === 0 || i === 20) return samplingLab();
  const l = conceptLabs[i];
  if (!l) return "";
  return (
    '<section class="signal-lab"><h2>' +
    l.title +
    "</h2><p>" +
    l.prompt +
    '</p><label class="w-100">' +
    l.label +
    ' <output id="concept-value">' +
    l.start +
    " " +
    l.unit +
    '</output><input type="range" class="form-range" min="' +
    l.min +
    '" max="' +
    l.max +
    '" value="' +
    l.start +
    '" oninput="setConceptValue(' +
    i +
    ',+this.value)"></label><div aria-live="polite" id="concept-result">' +
    labResult(i, l.start) +
    "</div></section>"
  );
}
function setConceptValue(i, n) {
  document.querySelector("#concept-value").textContent =
    n + " " + conceptLabs[i].unit;
  document.querySelector("#concept-result").innerHTML = labResult(i, n);
}

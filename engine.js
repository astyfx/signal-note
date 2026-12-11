// A session stores question ids and the displayed option order so refreshes never change an answer.
const examEngine = (() => {
  const mockMinutes = 150;
  const mockCount = 20;
  let reviewSubject = -1;
  let inspectResult = false;
  let answerSheetSession = null;
  let answerFilter = "all";

  function mix(items) {
    const pool = [...items];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    return pool;
  }

  // 0..9999 are legacy lesson IDs. Independent question IDs stay stable when lessons grow.
  const independentBase = 10000;
  const mockBase = 20000;
  const roundSize = subjects.length * mockCount;

  function bankEntry(id) {
    if (id < mockBase) return assessmentBank[id - independentBase];
    const offset = id - mockBase;
    return mockBank[Math.floor(offset / roundSize)][offset % roundSize];
  }
  function lessonFor(id) {
    return id < independentBase ? id : bankEntry(id)[0];
  }
  function question(id) {
    if (id < independentBase) return lessons[id];
    const [lessonId, prompt, options, explanation] = bankEntry(id);
    const [subject, title] = lessons[lessonId];
    return [subject, title, null, prompt, options, explanation];
  }
  function independentPool(subject) {
    return assessmentBank
      .map((_, n) => n + independentBase)
      .filter((id) => subject < 0 || question(id)[0] === subject);
  }
  function pool(subject) {
    return lessons
      .map((_, id) => id)
      .filter((id) => subject === -1 || lessons[id][0] === subject);
  }

  function wrongIds() {
    const mockIds = mockBank.flatMap((rows, index) =>
      rows.map((_, i) => mockBase + index * roundSize + i),
    );
    return [...pool(-1), ...independentPool(-1), ...mockIds].filter(
      (id) => state.last?.[id] === false,
    );
  }

  async function newSession(type, ids, label, metadata) {
    const previous = state.examSession;
    if (previous) {
      if (
        !(await StudyUI.confirmAction(
          "새 풀이를 시작할까요?",
          "진행 중인 풀이가 종료됩니다.",
          "새로 시작",
        ))
      ) {
        go(2);
        return false;
      }
      if (state.examSession !== previous) return false;
    }
    const start = Date.now();
    state.examSession = {
      type,
      label,
      ...metadata,
      start,
      deadline: type === "mock" ? start + mockMinutes * 60000 : null,
      position: 0,
      ids,
      orders: ids.map(() => mix([0, 1, 2, 3])),
      answers: ids.map(() => null),
      checked: ids.map(() => false),
      marks: ids.map(() => false),
    };
    inspectResult = false;
    save();
    go(2);
    return true;
  }

  function practice(subject = -1, purpose = "practice") {
    const ids = mix(
      subject === -2
        ? wrongIds().filter(
            (id) => reviewSubject < 0 || question(id)[0] === reviewSubject,
          )
        : independentPool(subject),
    ).slice(0, 10);
    if (!ids.length) {
      go(5);
      return false;
    }
    return newSession(
      "practice",
      ids,
      subject === -2
        ? "오답 다시 풀기"
        : (subjects[subject] || "전 과목") +
          (purpose === "subject-check" ? " 성취 점검" : " 집중 연습"),
      { purpose: subject === -2 ? "review" : purpose },
    );
  }

  function roundHistory(round) {
    return (state.examHistory || []).filter(
      (entry) => entry.type === "mock" && entry.round === round,
    );
  }

  function mock(round = roundHistory(1).length ? 2 : 1) {
    if (round !== 1 && round !== 2) return false;
    if (round === 2 && !roundHistory(1).length) {
      go(2);
      return false;
    }
    if (state.examSession?.type === "mock" && state.examSession.round === round) {
      go(2);
      return true;
    }
    const ids = mockBank[round - 1].map(
      (_, i) => mockBase + (round - 1) * roundSize + i,
    );
    return newSession("mock", ids, round + "회 실전 모의고사", { round });
  }

  const answered = (value) => value !== null;
  const percent = (a, b) => (b ? Math.round((100 * a) / b) : 0);

  function expired(s) {
    return s?.deadline && s.deadline <= Date.now();
  }

  function remaining(s) {
    const seconds = Math.max(0, Math.ceil((s.deadline - Date.now()) / 1000));
    return [
      Math.floor(seconds / 3600),
      Math.floor(seconds / 60) % 60,
      seconds % 60,
    ]
      .map((n) => String(n).padStart(2, "0"))
      .join(":");
  }

  function record(s, i) {
    state.last ||= {};
    state.last[s.ids[i]] = s.answers[i] === 0;
  }

  function finish(reason) {
    const s = state.examSession;
    if (!s) return;
    const scores = subjects.map((_, subject) => ({
      subject,
      total: 0,
      correct: 0,
    }));
    const details = s.ids.map((id, i) => {
      const row = scores[question(id)[0]];
      row.total++;
      if (s.answers[i] === 0) row.correct++;
      record(s, i);
      return { id, answer: s.answers[i] };
    });
    const correct = scores.reduce((sum, row) => sum + row.correct, 0);
    const overall = percent(correct, details.length);
    const at = Date.now();
    const summary = {
      at,
      label: s.label,
      type: s.type,
      ...(s.purpose ? { purpose: s.purpose } : {}),
      ...(s.round ? { round: s.round } : {}),
      correct,
      total: details.length,
      percent: overall,
      passed:
        s.type === "mock"
          ? scores.every((r) => r.correct / r.total >= 0.4) &&
            correct / details.length >= 0.6
          : null,
      scores: scores.filter((row) => row.total),
      elapsed: Math.max(
        0,
        Math.round((Math.min(s.deadline || at, at) - s.start) / 1000),
      ),
      reason,
    };
    state.examHistory ||= [];
    state.examHistory.unshift(summary);
    state.examResult = { summary, details };
    if (s.round) {
      state.mockResults ||= {};
      state.mockResults[s.round] = state.examResult;
    }
    state.examSession = null;
    inspectResult = true;
    save();
  }

  async function submit() {
    const s = state.examSession;
    if (!s) return;
    if (expired(s)) {
      finish("timeout");
      render();
      return;
    }
    const empty = s.answers.filter((v) => !answered(v)).length;
    const confirmed = await StudyUI.confirmAction(
      "답안을 제출할까요?",
      empty
        ? "미응답 " + empty + "문제는 오답으로 처리됩니다."
        : "제출하면 과목별 점수와 해설을 확인할 수 있습니다.",
      "제출",
    );
    if (!confirmed || state.examSession !== s) return;
    finish(expired(s) ? "timeout" : "submitted");
    render();
  }

  function move(i) {
    const s = state.examSession;
    if (!s || i < 0 || i >= s.ids.length) return;
    s.position = i;
    save();
    repaintSession("exam-question", true);
  }

  function choose(a) {
    const s = state.examSession;
    if (!s || expired(s)) {
      if (s) finish("timeout");
      render();
      return;
    }
    if (s.type === "practice" && s.checked[s.position]) return;
    s.answers[s.position] = a;
    save();
    repaintSession("exam-choice-" + a);
  }

  function check() {
    const s = state.examSession;
    if (!s || s.type !== "practice" || !answered(s.answers[s.position])) return;
    s.checked[s.position] = true;
    record(s, s.position);
    save();
    repaintSession("exam-practice-feedback");
  }

  function mark() {
    const s = state.examSession;
    if (!s) return;
    s.marks[s.position] = !s.marks[s.position];
    save();
    repaintSession("exam-mark");
  }

  function repaintSession(focusId, revealCurrent = false) {
    const scroll = document.getElementById("exam-answer-grid")?.scrollTop || 0;
    render();
    const grid = document.getElementById("exam-answer-grid");
    if (grid) {
      grid.scrollTop = scroll;
      const current = revealCurrent && grid.querySelector("[aria-current=true]");
      if (current && current.offsetTop < grid.scrollTop)
        grid.scrollTop = current.offsetTop;
      else if (
        current &&
        current.offsetTop + current.offsetHeight > grid.scrollTop + grid.clientHeight
      )
        grid.scrollTop = current.offsetTop + current.offsetHeight - grid.clientHeight;
    }
    document.getElementById(focusId)?.focus({ preventScroll: !revealCurrent });
  }

  function filterAnswers(filter) {
    if (!state.examSession || !["all", "unanswered", "marked"].includes(filter))
      return;
    answerFilter = filter;
    repaintSession("exam-filter-" + filter);
  }

  function focusAnswerSheet() {
    const heading = document.getElementById("exam-sheet-title");
    heading?.focus({ preventScroll: true });
    heading?.scrollIntoView({ block: "start" });
  }

  function navigateAnswerGrid(event) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const grid = event.currentTarget;
    const cells = Array.from(grid.querySelectorAll("button"));
    const index = cells.indexOf(event.target);
    if (index < 0) return;
    const columns = getComputedStyle(grid).gridTemplateColumns.split(" ").length;
    const targets = {
      Home: 0,
      End: cells.length - 1,
      ArrowLeft: index - 1,
      ArrowRight: index + 1,
      ArrowUp: index - columns,
      ArrowDown: index + columns,
    };
    if (!Object.hasOwn(targets, event.key)) return;
    event.preventDefault();
    const next = cells[Math.max(0, Math.min(cells.length - 1, targets[event.key]))];
    grid.querySelector('[tabindex="0"]').tabIndex = -1;
    next.tabIndex = 0;
    next.focus();
  }

  function button(label, action, className = "", attrs = "") {
    return (
      '<button type="button" class="' +
      className +
      '" onclick="' +
      action +
      '" ' +
      attrs +
      ">" +
      label +
      "</button>"
    );
  }
  const act = (label, method, className = "", attrs = "") =>
    button(label, "examEngine." + method, className, attrs);

  function remediationLink(id) {
    const needsDifferentQuestion = id >= independentBase && id < mockBase;
    return button(
      "변형 문제로 보충",
      "beginExamRemediation(" + lessonFor(id) + "," + needsDifferentQuestion + ")",
    );
  }

  function resultView(result) {
    const { summary: r, details } = result;
    const misses = details.filter((d) => d.answer !== 0);
    const weakestSubjects = [...r.scores]
      .sort((a, b) => a.correct / a.total - b.correct / b.total)
      .map((row) => row.subject);
    const missedLessons = weakestSubjects.flatMap((subject) =>
      misses.filter((d) => question(d.id)[0] === subject).map((d) => lessonFor(d.id)),
    );
    const lessonIds = [...new Set(missedLessons)].slice(0, 5);
    const weakLessons = lessonIds.length
      ? '<section><h2>먼저 다시 볼 강의</h2><ul>' +
        lessonIds.map((id) =>
          "<li>" + button(esc(lessons[id][1]), "readLesson(" + id + ")") + "</li>",
        ).join("") + "</ul></section>"
      : "";
    return (
      '<h1>풀이 결과</h1><section class="exam-result"><p>' +
      esc(r.label) +
      (r.reason === "timeout" ? " · 시간 만료로 자동 제출" : "") +
      "</p><h2>" +
      r.percent +
      "점" +
      (r.type === "mock"
        ? " · " + (r.passed ? "합격 기준 충족" : "합격 기준 미달")
        : "") +
      "</h2><p>" +
      r.total +
      "문제 중 " +
      r.correct +
      "개 정답 · 풀이 시간 " +
      Math.floor(r.elapsed / 60) +
      "분 " +
      (r.elapsed % 60) +
      "초</p>" +
      r.scores
        .map(
          (row) =>
            '<div class="score-row"><strong>' +
            esc(subjects[row.subject]) +
            "</strong> <span>" +
            row.correct +
            " / " +
            row.total +
            " · " +
            percent(row.correct, row.total) +
            "점" +
            (r.type === "mock" && row.correct / row.total < 0.4
              ? " · 과락"
              : "") +
            "</span></div>",
        )
        .join("") +
      '</section><div class="row">' +
      act("문제 풀이 홈", "lobby()", "primary") +
      "</div>" + weakLessons + "<section><h2>문항별 해설</h2><p>다시 볼 문제 " +
      misses.length +
      "개</p>" +
      details
        .map((d, i) => {
          const l = question(d.id),
            opts = l[4].split("|");
          return (
            "<details><summary>" +
            (i + 1) +
            ". " +
            (d.answer === 0 ? "정답" : d.answer === null ? "미응답" : "오답") +
            " · " +
            esc(l[1]) +
            "</summary><p>" +
            esc(l[3]) +
            "</p><p>내 답 · " +
            esc(d.answer === null ? "미응답" : opts[d.answer]) +
            "</p><p>정답 · " +
            esc(opts[0]) +
            "</p><p>" +
            esc(l[5]) +
            "</p>" +
            button(
              "이론 강의 다시 읽기",
              "readLesson(" + lessonFor(d.id) + ")",
            ) +
            (d.answer === 0 ? "" : remediationLink(d.id)) +
            "</details>"
          );
        })
        .join("") +
      "</section>"
    );
  }

  function mockRoundActions(round) {
    const history = roundHistory(round);
    const canStart = round === 1 || roundHistory(1).length > 0;
    let status = canStart
      ? "아직 응시하지 않았습니다."
      : "1회 답안을 제출하면 시작할 수 있습니다.";
    if (history.length) status = "첫 응시 " + history.at(-1).percent + "점";
    if (history.length > 1) {
      status += " · 최근 " + history[0].percent + "점 · " + history.length + "회 제출";
    }
    return (
      "<div><h3>" + round + "회 실전 모의고사</h3><p>" + status +
      '</p><div class="row">' +
      act(
        round + (history.length ? "회 다시 풀기" : "회 시작"),
        "mock(" + round + ")",
        canStart ? "primary" : "",
        canStart ? "" : "disabled",
      ) +
      (state.mockResults?.[round]
        ? act(round + "회 결과와 해설", "showResult(" + round + ")")
        : "") +
      "</div></div>"
    );
  }

  function lobbyView() {
    return (
      activityHeader(
        2,
        "필기 문제실",
        "실전처럼 시간을 재거나 과목별 문제에 집중하세요.",
      ) +
      '<div class="exam-intro"><section class="mock-brief"><h2>실전 모의고사</h2><p>두 회차는 서로 다른 전용 문제로 구성됩니다. 제출하면 과목별 점수와 해설을 확인할 수 있습니다.</p><dl class="mock-facts"><div><dt>과목</dt><dd>' +
      subjects.length +
      "</dd></div><div><dt>문항</dt><dd>" +
      subjects.length * mockCount +
      "</dd></div><div><dt>제한 시간</dt><dd>" +
      mockMinutes +
      "<small>분</small></dd></div></dl>" +
      mockRoundActions(1) + mockRoundActions(2) +
      '</section><section class="practice-picker"><h2>집중 연습</h2><p>한 번에 최대 10문제씩 풀고 바로 해설을 확인하세요.</p><div class="practice-topics">' +
      act("전 과목 연습", "practice(-1)") +
      subjects
        .map((label, i) => act(esc(label), "practice(" + i + ")"))
        .join("") +
      "</div></section></div>" +
      calcDrillView() +
      (state.examResult
        ? "<section><h2>최근 풀이</h2><p>" +
          esc(state.examResult.summary.label) +
          " · " +
          state.examResult.summary.percent +
          "점</p>" +
          act("결과와 해설 보기", "showResult()") +
          "</section>"
        : "")
    );
  }

  // Numbers change between attempts; each worked solution uses the same variables as the prompt.
  const calculationFamilies = [
    {
      name: "PCM 비트율",
      unit: "kbps",
      make(n) {
        const f = [4, 8, 16, 32, 48][n % 5],
          b = [8, 12, 16, 24][Math.floor(n / 5) % 4];
        return [
          f +
            " kHz로 표본화한 채널 하나를 표본당 " +
            b +
            "비트로 부호화한다. 프레임 오버헤드를 제외한 PCM 비트율은?",
          f * b,
          f +
            " × " +
            b +
            " = " +
            f * b +
            " kbps. 초당 표본 수에 표본당 비트 수를 곱한다.",
        ];
      },
    },
    {
      name: "변조 속도",
      unit: "kbaud",
      make(n) {
        const bits = [2, 4, 6, 8][n % 4],
          baud = [12, 24, 48, 96, 120][Math.floor(n / 4) % 5];
        return [
          "부호화 오버헤드가 없는 " +
            2 ** bits +
            "-QAM 신호의 비트율은 " +
            bits * baud +
            " kbps이다. 심벌률은?",
          baud,
          "심벌당 " +
            bits +
            "비트이므로 " +
            bits * baud +
            " ÷ " +
            bits +
            " = " +
            baud +
            " kbaud.",
        ];
      },
    },
    {
      name: "샤논 용량",
      unit: "kbps",
      make(n) {
        const bw = [2, 4, 8, 16, 20][n % 5],
          b = [2, 3, 4, 5][Math.floor(n / 5) % 4];
        return [
          "대역폭 " +
            bw +
            " kHz, 선형 신호 대 잡음 전력비 " +
            (2 ** b - 1) +
            "인 가산 백색 가우스 잡음 채널의 이론적 최대 용량은?",
          bw * b,
          "C = B log₂(1 + S/N) = " +
            bw +
            " × " +
            b +
            " = " +
            bw * b +
            " kbps. 전력비가 dB로 주어지면 먼저 선형 값으로 바꾼다.",
        ];
      },
    },
    {
      name: "오류율",
      unit: "개",
      make(n) {
        const bits = [2, 4, 6, 8, 10][n % 5],
          r = [1, 2, 3, 4][Math.floor(n / 5) % 4];
        return [
          "전송한 " +
            bits +
            " Mbit의 관측 비트 오류율이 " +
            r +
            " × 10⁻⁵이다. 오류 비트 수는?",
          bits * r * 10,
          "오류 수 = 총 비트 수 × BER = " +
            bits +
            " × 10⁶ × " +
            r +
            " × 10⁻⁵ = " +
            bits * r * 10 +
            "개.",
        ];
      },
    },
    {
      name: "전파 지연",
      unit: "μs",
      make(n) {
        const km = ((n % 20) + 1) * 10;
        return [
          "전파 속도가 2 × 10⁸ m/s인 광섬유의 길이가 " +
            km +
            " km일 때 편도 전파 지연은?",
          km * 5,
          km +
            " × 1,000 ÷ (2 × 10⁸)초 = " +
            km * 5 +
            " μs. 프레임의 크기는 전파 지연에 영향을 주지 않는다.",
        ];
      },
    },
    {
      name: "프레임 전송",
      unit: "μs",
      make(n) {
        const size = [250, 500, 750, 1000, 1500][n % 5],
          rate = [10, 20, 50, 100][Math.floor(n / 5) % 4];
        return [
          size +
            "바이트를 " +
            rate +
            " Mbps 링크에 모두 밀어 넣는 데 걸리는 시간은?",
          (size * 8) / rate,
          size +
            " × 8 bit ÷ " +
            rate +
            " Mbit/s = " +
            (size * 8) / rate +
            " μs. 바이트를 비트로 환산한다.",
        ];
      },
    },
    {
      name: "배터리 용량",
      unit: "Ah",
      make(n) {
        const amps = [2, 4, 6, 8, 10][n % 5],
          hours = [2, 3, 4, 5][Math.floor(n / 5) % 4];
        return [
          "정전 시 " +
            amps +
            " A 부하를 " +
            hours +
            "시간 유지한다. 손실과 여유율을 무시한 최소 배터리 용량은?",
          amps * hours,
          amps +
            " A × " +
            hours +
            " h = " +
            amps * hours +
            " Ah. 전압까지 곱하면 에너지(Wh)가 된다.",
        ];
      },
    },
  ];

  function nextCalc(family) {
    const previous = state.calculation;
    const seed =
      (previous && previous.family === family
        ? previous.seed + 1 + Math.floor(Math.random() * 19)
        : Math.floor(Math.random() * 20)) % 20;
    state.calculation = { family, seed, input: "", checked: false };
    save();
    render();
  }
  function gradeCalc(event) {
    event.preventDefault();
    const c = state.calculation;
    if (!c || c.checked) return;
    c.input = event.target.elements.response.value;
    c.checked = true;
    save();
    render();
  }
  function calcDrillView() {
    const c = state.calculation;
    const f = c && calculationFamilies[c.family];
    const choices = calculationFamilies
      .map(
        (item, i) =>
          '<option value="' +
          i +
          '" ' +
          (f && c.family === i ? "selected" : "") +
          ">" +
          esc(item.name) +
          "</option>",
      )
      .join("");
    const picker =
      '<label>훈련 유형 <select onchange="examEngine.nextCalc(+this.value)"><option value="" disabled ' +
      (!f ? "selected" : "") +
      ">유형 선택</option>" +
      choices +
      "</select></label>";
    if (!f)
      return (
        '<section class="calc-training"><h2>계산 트레이닝' +
        "</h2><p>단위를 확인하고 직접 수치를 입력하세요. 유형마다 다른 조건으로 반복할 수 있습니다.</p>" +
        picker +
        "</section>"
      );
    const [prompt, expected, solution] = f.make(c.seed);
    return (
      '<section class="calc-training"><h2>계산 트레이닝' +
      "</h2>" +
      picker +
      "<h3>" +
      esc(prompt) +
      '</h3><form onsubmit="examEngine.gradeCalc(event)"><label>계산 결과 (' +
      f.unit +
      ')<input required type="number" step="any" name="response" ' +
      (c.checked ? "readonly" : "") +
      ' value="' +
      esc(c.input) +
      '"></label>' +
      (c.checked ? "" : '<button class="primary">풀이 확인</button>') +
      "</form>" +
      (c.checked
        ? '<div class="feedback" role="status"><strong>' +
          (Math.abs(Number(c.input) - expected) < 1e-8
            ? "정답입니다."
            : "다시 계산해 보세요.") +
          "</strong><p>" +
          esc(solution) +
          "</p>" +
          act("다른 조건으로 풀기", "nextCalc(" + c.family + ")") +
          "</div>"
        : "") +
      "</section>"
    );
  }

  function sessionView(s) {
    if (answerSheetSession !== s) {
      answerSheetSession = s;
      answerFilter = "all";
    }
    const i = s.position;
    const lesson = question(s.ids[i]);
    const options = lesson[4].split("|");
    const reveal = s.type === "practice" && s.checked[i];
    const total = s.ids.length;
    const count = s.answers.filter(answered).length;
    const marks = s.marks.filter(Boolean).length;
    const positions = s.ids
      .map((_, n) => n)
      .filter((n) =>
        answerFilter === "marked"
          ? s.marks[n]
          : answerFilter === "all" || !answered(s.answers[n]),
      );
    const tabStop = positions.includes(i) ? i : positions[0];
    const filters = [
      ["all", "전체", total],
      ["unanswered", "미응답", total - count],
      ["marked", "보류", marks],
    ];
    const cells = positions
      .map((n) => {
        const option = s.orders[n].indexOf(s.answers[n]) + 1;
        const marked = s.marks[n];
        const status = option ? "선택 " + option + "번" : "미응답";
        return act(
          `<span class="exam-cell-number">${n + 1}</span><span class="exam-cell-answer" aria-hidden="true">${option || "–"}</span>${marked ? '<span class="exam-cell-mark" aria-hidden="true">!</span>' : ""}`,
          "move(" + n + ")",
          "exam-answer-cell" + (option ? " is-answered" : ""),
          `tabindex="${n === tabStop ? 0 : -1}" aria-label="${n + 1}번 문항, ${status}${marked ? ", 보류" : ""}"${n === i ? ' aria-current="true"' : ""}`,
        );
      })
      .join("");
    return `<section class="exam-desk" aria-labelledby="exam-title">
      <header class="exam-desk-header">
        <h1 id="exam-title">${esc(s.label)}</h1>
        ${s.deadline ? `<div class="exam-desk-clock"><span>남은 시간</span><time id="exam-clock">${remaining(s)}</time></div>` : ""}
      </header>
      <div class="exam-desk-layout">
        <section class="exam-question" aria-labelledby="exam-question">
          <div class="exam-question-meta">
            <p><span class="exam-position">${String(i + 1).padStart(2, "0")} <small>/ ${total}</small></span><span>${esc(subjects[lesson[0]])}</span></p>
            ${act("보류", "mark()", "exam-mark", `id="exam-mark" aria-pressed="${Boolean(s.marks[i])}"`)}
          </div>
          <h2 tabindex="-1" id="exam-question" aria-label="${i + 1}번 문항. ${esc(lesson[3])}">${esc(lesson[3])}</h2>
          <fieldset class="exam-choices">
            <legend class="exam-sr-only">답안 선택</legend>
            ${s.orders[i]
              .map((a, n) => {
                const selected = s.answers[i] === a;
                const verdict = reveal && (a === 0 ? "correct" : selected ? "incorrect" : "");
                const annotation = verdict === "correct"
                  ? selected ? "내 답 · 정답" : "정답"
                  : verdict === "incorrect" ? "내 답 · 오답" : "";
                return `<label class="exam-answer-option"${verdict ? ' data-verdict="' + verdict + '"' : ""}>
                  <input id="exam-choice-${a}" type="radio" name="exam-choice" value="${a}" onchange="examEngine.choose(${a})" ${selected ? "checked" : ""} ${reveal ? "disabled" : ""}>
                  <span class="exam-option-number">${n + 1}</span>
                  <span>${esc(options[a])}${annotation ? `<small class="exam-choice-result">${annotation}</small>` : ""}</span>
                </label>`;
              })
              .join("")}
          </fieldset>
          ${reveal
            ? `<div id="exam-practice-feedback" class="feedback" role="status" tabindex="-1"><strong>${s.answers[i] === 0 ? "정답입니다" : "정답 · " + esc(options[0])}</strong><p>${esc(lesson[5])}</p></div>`
            : ""}
          <div class="exam-controls">
            ${i > 0 ? act("이전 문제", "move(" + (i - 1) + ")") : ""}
            ${s.type === "practice" && !reveal && answered(s.answers[i]) ? act("정답 확인", "check()", "primary") : ""}
            ${i + 1 < total ? act("다음 문제", "move(" + (i + 1) + ")") : ""}
            ${act("답안지 보기", "focusAnswerSheet()", "exam-sheet-jump")}
          </div>
        </section>
        <aside class="exam-answer-sheet" aria-labelledby="exam-sheet-title">
          <div class="exam-sheet-header">
            <h2 id="exam-sheet-title" tabindex="-1">답안지</h2>
            <span>응답 <strong>${count}</strong> / ${total}</span>
          </div>
          <progress class="answer-progress" aria-label="응답한 문항" max="${total}" value="${count}"></progress>
          <nav class="exam-sheet-filters" aria-label="답안지 문항 필터">
            ${filters.map(([key, label, size]) =>
              act(label + " " + size, "filterAnswers('" + key + "')", "",
                `id="exam-filter-${key}" aria-pressed="${answerFilter === key}" aria-controls="exam-answer-grid"`),
            ).join("")}
          </nav>
          ${cells ? '<p class="exam-sheet-key" id="exam-grid-help">큰 숫자는 문항, 작은 숫자는 선택지입니다. !는 보류이며, 방향키로 번호를 이동할 수 있습니다.</p>' : ""}
          <div class="exam-answer-grid" id="exam-answer-grid" role="group" aria-label="문항 번호"${cells ? ' aria-describedby="exam-grid-help"' : ""} onkeydown="examEngine.navigateAnswerGrid(event)">
            ${cells || `<p class="exam-sheet-empty" role="status">${answerFilter === "marked" ? "보류한 문항이 없습니다." : "모든 문항에 응답했습니다."}</p>`}
          </div>
          <div class="exam-sheet-submit">
            <small>답안과 위치가 자동 저장됩니다.</small>
            ${act("답안 제출", "submit()", "primary")}
          </div>
        </aside>
      </div>
    </section>`;
  }

  function view() {
    if (expired(state.examSession)) finish("timeout");
    if (state.examSession) return sessionView(state.examSession);
    const result = inspectResult === true
      ? state.examResult
      : inspectResult && state.mockResults?.[inspectResult];
    return result ? resultView(result) : lobbyView();
  }

  function review() {
    const ids = wrongIds().filter(
      (id) => reviewSubject < 0 || question(id)[0] === reviewSubject,
    );
    return (
      '<h1>오답 노트</h1><label>과목 <select onchange="examEngine.filterReview(+this.value)">' +
      ["전체 과목", ...subjects]
        .map(
          (s, i) =>
            '<option value="' +
            (i - 1) +
            '" ' +
            (reviewSubject === i - 1 ? "selected" : "") +
            ">" +
            esc(s) +
            "</option>",
        )
        .join("") +
      "</select></label>" +
      "<section><h2>다시 풀 문제 " +
      ids.length +
      "개</h2>" +
      (ids.length
        ? act("오답 다시 풀기", "practice(-2)", "primary")
        : "<p>틀린 문제와 제출 시 미응답한 문제가 여기에 모입니다.</p>" +
          act("집중 연습 시작", "practice(" + reviewSubject + ")")) +
      "</section>" +
      ids
        .map(
          (id) =>
            "<details><summary>" +
            esc(question(id)[1]) +
            "</summary><p>" +
            esc(question(id)[3]) +
            "</p><p>정답 · " +
            esc(question(id)[4].split("|")[0]) +
            "</p><p>" +
            esc(question(id)[5]) +
            "</p>" +
            button("이론 강의 다시 읽기", "readLesson(" + lessonFor(id) + ")") +
            remediationLink(id) +
            "</details>",
        )
        .join("")
    );
  }

  setInterval(() => {
    if (!state.examSession?.deadline) return;
    const clock = document.getElementById("exam-clock");
    if (expired(state.examSession)) {
      finish("timeout");
      render();
      return;
    }
    if (clock) clock.textContent = remaining(state.examSession);
  }, 1000);

  return {
    nextCalc,
    gradeCalc,
    practice,
    mock,
    move,
    choose,
    check,
    mark,
    filterAnswers,
    focusAnswerSheet,
    navigateAnswerGrid,
    submit,
    view,
    review,
    lobby() {
      inspectResult = false;
      render();
    },
    showResult(round) {
      inspectResult = round ?? true;
      render();
    },
    filterReview(i) {
      reviewSubject = i;
      render();
    },
  };
})();
function examView() {
  return examEngine.view();
}
function reviewView() {
  return examEngine.review();
}
function launchPractice(subjectIndex, purpose = "subject-check") {
  return examEngine.practice(subjectIndex, purpose);
}
function launchMock(round) {
  return examEngine.mock(round);
}

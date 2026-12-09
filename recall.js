// Schedule by the learner's local calendar day, so a reload or a time change never resets a review.
function studyDay(offset = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}
function dueLessons() {
  const tracked = new Set([
    ...state.done,
    ...Object.keys(state.recall || {}).map(Number),
  ]);
  return [...tracked].filter(
    (id) =>
      lessons[id] &&
      (!state.recall?.[id] || state.recall[id].due <= studyDay()),
  );
}
function recallQuestion({ id, useLessonQuestion }) {
  if (useLessonQuestion && lessons[id]) return [id, ...lessons[id].slice(3)];
  return assessmentBank.find(([lessonId]) => lessonId === id);
}
function openRecallRemediation(id, useLessonQuestion) {
  if (!lessons[id]) return;
  const current = state.recallRemediation;
  if (
    current?.id === id &&
    current.useLessonQuestion === useLessonQuestion &&
    current.stage !== "scheduled"
  )
    return;
  const queued = state.recallBacklog || [];
  const saved = queued.find(
    (item) => item.id === id && item.useLessonQuestion === useLessonQuestion,
  );
  state.recallBacklog = queued.filter((item) => item.id !== id);
  if (current && current.id !== id) state.recallBacklog.push(current);
  const item = recallQuestion({ id, useLessonQuestion });
  state.recallRemediation = saved || {
    id,
    useLessonQuestion,
    stage: "lesson",
    rotation: item ? Math.floor(Math.random() * item[2].split("|").length) : 0,
  };
  save();
}
function beginExamRemediation(lessonId, useLessonQuestion) {
  openRecallRemediation(lessonId, !!useLessonQuestion);
  go(5);
}
function rateRecall(id, remembered) {
  if (!dueLessons().includes(id)) return;
  if (!remembered) {
    openRecallRemediation(id, false);
    render();
    document.getElementById("recall-remediation")?.focus();
    return;
  }
  const intervals = [1, 3, 7, 14, 30];
  const previous = state.recall?.[id]?.level ?? -1;
  const level = Math.min(previous + 1, intervals.length - 1);
  state.recall ||= {};
  state.recall[id] = { level, due: studyDay(intervals[level]) };
  save();
  render();
}
function readRecallLesson() {
  const pending = state.recallRemediation;
  if (!lessons[pending?.id]) return;
  pending.stage = "question";
  save();
  readLesson(pending.id);
}
function recallReturnAction(id) {
  const pending = state.recallRemediation;
  return pending?.id === id && pending.stage === "question"
    ? btn("보충 문제 풀기", "go(5)", "primary")
    : "";
}
function answerRecallRemediation(choice) {
  const pending = state.recallRemediation;
  if (!pending || pending.stage !== "question" || pending.choice === 0) return;
  const item = recallQuestion(pending);
  if (!item?.[2].split("|")[choice]) return;
  pending.choice = choice;
  if (choice === 0) scheduleRecallRemediation();
  else {
    save();
    render();
    document.getElementById("recall-feedback")?.focus({ preventScroll: true });
  }
}
function scheduleRecallRemediation() {
  const pending = state.recallRemediation;
  if (!lessons[pending?.id] || pending.stage === "scheduled") return;
  pending.stage = "scheduled";
  pending.due = studyDay(1);
  state.recall ||= {};
  state.recall[pending.id] = { level: 0, due: pending.due };
  save();
  render();
  document.getElementById("recall-remediation")?.focus({ preventScroll: true });
}
function closeRecallRemediation() {
  if (state.recallRemediation?.stage !== "scheduled") return;
  const next = state.recallBacklog?.shift();
  if (next) state.recallRemediation = next;
  else delete state.recallRemediation;
  save();
  render();
  document.querySelector(".recall h2")?.scrollIntoView({ block: "nearest" });
}
function recallRemediation(pending) {
  const { id, stage, choice } = pending;
  const title = esc(lessons[id][1]);
  const item = recallQuestion(pending);
  if (stage === "scheduled") {
    const date = new Intl.DateTimeFormat("ko-KR", {
      month: "long",
      day: "numeric",
    }).format(new Date(pending.due + "T12:00:00"));
    return `<section class="recall" id="recall-remediation" tabindex="-1"><h2>${title} · 다음 복습</h2>${choice === 0 && item ? `<p>정답입니다. ${esc(item[3])}</p>` : ""}<p>${esc(date)}에 이 개념을 다시 복습합니다.</p>${btn("복습 목록으로", "closeRecallRemediation()", "primary")}</section>`;
  }
  const later = btn("다음 복습 때 다시 보기", "scheduleRecallRemediation()");
  const lesson = btn(
    "원강의 다시 보기",
    "readRecallLesson()",
    stage === "lesson" ? "primary" : "",
  );
  if (stage === "lesson" || !item) {
    return `<section class="recall" id="recall-remediation" tabindex="-1"><h2>${title} · 보충 학습</h2><p>${item ? "강의에서 개념을 확인하고 조건이 다른 문제를 풀어 보세요." : "강의에서 개념을 다시 확인해 보세요."}</p><div class="row">${lesson}${later}</div></section>`;
  }
  const options = item[2].split("|");
  const answers = options
    .map((_, i) => {
      const index = (i + pending.rotation) % options.length;
      return btn(
        esc(options[index]),
        "answerRecallRemediation(" + index + ")",
        choice === index ? "selected" : "",
      );
    })
    .join("");
  return `<section class="recall" id="recall-remediation" tabindex="-1"><h2>${title} · 보충 문제</h2><p>${esc(item[1])}</p><div class="answers">${answers}</div>${choice !== undefined ? '<p id="recall-feedback" tabindex="-1" role="status">문제의 조건과 강의의 핵심 개념을 다시 비교해 보세요.</p>' : ""}<div class="row">${lesson}${later}</div></section>`;
}
function reviewDesk() {
  const list = dueLessons(),
    id = list[0],
    entry = lessons[id];
  const pending = state.recallRemediation;
  const notes = Object.entries(state.notes || {}).filter(
    ([i, v]) => lessons[i] && v.trim(),
  );
  return (
    activityHeader(
      5,
      "복습 노트",
      "오늘 돌아온 개념, 틀렸던 문제와 내 메모를 다시 펼쳐보세요.",
      [
        [list.length, "오늘의 복습"],
        [notes.length, "강의 메모"],
      ],
    ) +
    (lessons[pending?.id]
      ? recallRemediation(pending)
      : entry
        ? `<section class="recall"><small>오늘 복습할 개념 · ${
            list.length
          }개</small><h2>${esc(entry[1])}</h2><p>${esc(
            entry[3],
          )}</p><details><summary>답을 떠올린 뒤 풀이 보기</summary><p>${esc(
            entry[5],
          )}</p><div class="row">${btn(
            "아직 헷갈려요",
            "rateRecall(" + id + ",false)",
          )}${btn(
            "기억했어요",
            "rateRecall(" + id + ",true)",
            "primary",
          )}</div></details></section>`
        : '<section class="recall"><h2>간격 복습</h2><p>' +
          (state.done.length || Object.keys(state.recall || {}).length
            ? "오늘 예정된 개념 복습을 마쳤습니다."
            : "강의를 완료하면 여기에서 기억을 점검할 수 있습니다.") +
          "</p></section>") +
    '<div class="review-columns"><section class="review-errors">' +
    reviewView().replace(
      "<h1>오답 노트</h1>",
      '<h2 class="section-title">필기 오답</h2>',
    ) +
    '</section><section class="review-memos"><h2>내 강의 메모</h2>' +
    (notes.length
      ? notes
          .map(
            ([i, v]) =>
              "<details><summary>" +
              esc(lessons[i][1]) +
              "</summary><p>" +
              esc(v) +
              "</p>" +
              btn("강의 열기", "readLesson(" + Number(i) + ")") +
              "</details>",
          )
          .join("")
      : "<p>이론 강의에서 작성한 메모가 여기에 모입니다.</p>") +
    "</section></div>"
  );
}

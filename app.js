const app = document.getElementById("app");
let studyView = null;
const key = "signal-note-2027/v1";
let state = {
  done: [],
  primerDone: [],
  last: {},
  logs: [],
  lab: 0,
  drafts: {},
  target: "",
  notes: {},
  marks: [],
  reader: 0,
};
try {
  Object.assign(state, JSON.parse(localStorage.getItem(key)) || {});
} catch {}
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(state));
  } catch {
    alert("기기에 저장할 수 없습니다. 브라우저 저장 공간을 확인하세요.");
  }
}
function esc(s) {
  return String(s).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
}
function btn(label, action, cls = "") {
  return (
    '<button class="' +
    cls +
    '" onclick="' +
    action +
    '">' +
    label +
    "</button>"
  );
}
const tabs = [
  "학습 계획",
  "이론 강의",
  "필기 문제실",
  "기출 자료실",
  "실기 워크숍",
  "복습 노트",
  "학습 안내",
];
const routes = ["home", "lessons", "exam", "archive", "practice", "review", "syllabus"];
let page = 0,
  topic = 0,
  reading = null,
  primerId = null,
  bookmarksOnly = false,
  term = "";
function go(i) {
  const hash =
    "#" + routes[i] + (i === 1 && reading !== null ? "/" + reading : "");
  if (location.hash !== hash) location.hash = hash;
  else route();
}
function route() {
  const [name, lessonId] = location.hash.slice(1).split("/");
  primerId =
    name === "primer" && /^\d+$/.test(lessonId) && primerUnits[+lessonId]
      ? +lessonId
      : null;
  page = primerId === null ? Math.max(0, routes.indexOf(name)) : 1;
  if (page === 1) {
    reading =
      primerId === null &&
      lessonId !== undefined &&
      /^\d+$/.test(lessonId) &&
      lessons[Number(lessonId)]
        ? Number(lessonId)
        : null;
    if (reading !== null) topic = lessons[reading][0];
  }
  render();
  window.scrollTo(0, 0);
}
function render() {
  document.getElementById("term-definition").hidden = true;
  const dictionary = document.getElementById("term-dictionary");
  if (dictionary.open && !glossaryAllowed()) dictionary.close();
  StudyUI.releaseClassroom();
  StudyUI.releaseStudyViews();
  studyView = null;
  app.dataset.view = routes[page];
  app.innerHTML = [
    planHome,
    theory,
    examView,
    studioArchive,
    studioLab,
    reviewDesk,
    syllabusView,
  ][page]();
  StudyUI.renderShell(page, tabs, routes, glossaryAllowed());
  if (page === 1 && (reading === 0 || reading === 20)) drawSignal(12);
  if (page === 0) app.insertAdjacentHTML("beforeend", transferPanel());
  else app.insertAdjacentHTML("beforeend", planReturnBar(page === 1 ? (primerId !== null ? "primer-" + primerId : reading !== null ? "lesson-" + reading : null) : undefined));
  StudyUI.mountStudyViews(app, studyView);
  if (page === 1 && (primerId !== null || reading !== null)) {
    const intro = primerId !== null;
    const id = intro ? primerId : reading;
    StudyUI.mountClassroom(app, {
      previous: state.casePredictions?.[id],
      record: (choice) => {
        state.casePredictions ||= {};
        if (choice === null) delete state.casePredictions[id];
        else state.casePredictions[id] = choice;
        save();
      },
      body: intro ? primerUnits[id].idea : lessons[id][2],
    });
  }
}
function activityHeader(index, title, description, stats = []) {
  return `<header class="activity-head"><div><h1>${esc(title)}</h1><p>${esc(description)}</p></div>${stats.map(([v, label]) => `<small>${esc(label)} · ${esc(v)}</small>`).join("")}</header>`;
}
function listIds(s) {
  return lessons.map((_, i) => i).filter((i) => lessons[i][0] === s);
}
function openSubject(s) {
  topic = s;
  term = "";
  bookmarksOnly = false;
  reading = null;
  go(1);
}
function readLesson(i) {
  reading = i;
  state.reader = i;
  topic = lessons[i][0];
  save();
  go(1);
}
function mark(i) {
  state.marks = state.marks.includes(i)
    ? state.marks.filter((v) => v !== i)
    : [...state.marks, i];
  save();
  const bookmark = app.querySelector("[data-lesson-bookmark]");
  if (!bookmark) return;
  bookmark.innerHTML = lessonBookmark(i);
  bookmark.querySelector("button")?.focus({ preventScroll: true });
}
function lessonBookmark(i) {
  return btn(
    state.marks.includes(i) ? "북마크 해제" : "북마크",
    "mark(" + i + ")",
  );
}
const lessonOrders = new Map();
function checkLesson(i, choice) {
  state.lessonChecks ||= {};
  state.lessonChecks[i] = choice;
  if (choice === 0 && !state.done.includes(i)) state.done.push(i);
  save();
  const check = app.querySelector("[data-lesson-check]");
  if (!check) return;
  check.innerHTML = knowledgeCheck(i);
  if (choice === 0) {
    const bar = app.querySelector(".plan-return");
    if (bar) bar.outerHTML = planReturnBar();
  }
  check.querySelector("#lesson-feedback")?.focus({ preventScroll: true });
}
function knowledgeCheck(i) {
  const [, , , prompt, answers, explanation] = lessons[i];
  const options = answers.split("|");
  if (!lessonOrders.has(i)) {
    const order = [0, 1, 2, 3];
    for (let n = 3; n > 0; n--) {
      const j = Math.floor(Math.random() * (n + 1));
      [order[n], order[j]] = [order[j], order[n]];
    }
    lessonOrders.set(i, order);
  }
  const chosen = state.lessonChecks?.[i],
    passed = chosen === 0;
  const choices = lessonOrders
    .get(i)
    .map(
      (c, n) =>
        '<button type="button" ' +
        (passed ? "disabled" : "") +
        ' class="text-start btn ' +
        (chosen === c ? "btn-outline-success" : "btn-outline-secondary") +
        '" onclick="checkLesson(' +
        i +
        "," +
        c +
        ')">' +
        (n + 1) +
        ". " +
        esc(options[c]) +
        "</button>",
    )
    .join("");
  return (
    '<h3>개념 확인</h3><p>' +
    esc(prompt) +
    '</p><div class="d-grid gap-2">' +
    choices +
    "</div>" +
    (chosen === undefined
      ? ""
      : '<div id="lesson-feedback" tabindex="-1" role="status" class="alert ' +
        (passed ? "alert-success" : "alert-warning") +
        ' mt-3"><strong>' +
        (passed ? "정답입니다. 이 강의를 완료했습니다." : "다시 풀어보세요.") +
        "</strong><p>" +
        esc(explanation) +
        "</p></div>")
  );
}
function theory() {
  if (primerId !== null) return primerView(primerId);
  if (reading !== null) return reader(reading);
  studyView = {
    kind: "catalog",
    subjects,
    topic,
    term,
    bookmarksOnly,
    done: state.done.length,
    total: lessons.length,
    primers: primerUnits.map((p, i) => ({
      title: p.title,
      minutes: p.minutes,
      done: state.primerDone.includes(i),
      open: () => openPrimer(i),
    })),
    rows: lessons.map(([subject, title, body], id) => ({
      id,
      subject,
      title,
      body,
      activity: StudyUI.lessonActivity(id) || "조작 실험",
      done: state.done.includes(id),
      marked: state.marks.includes(id),
      open: () => readLesson(id),
    })),
    onTopic: openSubject,
    onQuery: (value) => {
      term = value;
    },
    onBookmark: (value) => {
      bookmarksOnly = value;
    },
  };
  return '<div data-study-view="catalog"></div>';
}
function calculationHelp(id) {
  const examples = {
    1: ["log₂를 계산기 없이 읽는 법", "1에서 시작해 두 배씩 늘려 보세요. 1 → 2 → 4 → 8은 세 번이므로 log₂ 8 = 3입니다. 상태가 8개면 각 상태를 000부터 111까지 세 자리로 나타낼 수 있습니다."],
    15: ["10의 음수 지수 읽기", "10⁻³은 1 ÷ 1,000, 10⁻⁶은 1 ÷ 1,000,000입니다. 비트 100만 개 중 하나가 틀리면 오류 비율은 0.000001 = 1 × 10⁻⁶입니다. 백분율을 물을 때만 여기에 100을 곱합니다."],
    16: ["식에 넣기 전에 단위 읽기", "대역폭 1 kHz는 1,000 Hz입니다. 선형 전력비가 3이면 먼저 1을 더해 4가 됩니다. 2를 두 번 곱하면 4이므로 log₂ 4 = 2입니다. 따라서 1,000 × 2 = 2,000 bit/s입니다."],
    17: ["심벌 수에서 비트 수로 바꾸기", "초당 100심벌을 보내고 심벌 하나가 00·01·10·11 중 하나라면, 심벌마다 비트 두 개를 보냅니다. 즉 100 baud × 2 bit/심벌 = 200 bit/s입니다."],
  };
  const example = examples[id];
  return example ? `<details class="calculation-help"><summary>${esc(example[0])}</summary><p>${esc(example[1])}</p></details>` : "";
}
function reader(i) {
  const [s, t, body, q, opts, ex] = lessons[i],
    ids = listIds(s),
    n = ids.indexOf(i);
  return `<article class="reader"><header class="lesson-masthead">
    <div class="lesson-meta"><button class="reader-back" type="button" onclick="openSubject(${s})">← 강의 목록</button><span>${esc(subjects[s])} · ${n + 1} / ${ids.length}강</span></div>
    <div class="headline"><h1>${esc(t)}</h1><span data-lesson-bookmark>${lessonBookmark(i)}</span></div></header><h2 class="lesson-concept-heading">핵심 개념</h2><p class="lesson-concept">${esc(body)}</p>${lessonGlossary(
    t,
    body,
  )}${calculationHelp(i)}<div data-source-lesson="${i}"></div>${StudyUI.lessonActivity(i) ? `<div data-lesson-media="${i}"></div>` : interactiveLesson(i)}${
    n === ids.length - 1 ? subjectExtension(s) : ""
  }<section class="worked" data-lesson-check>${knowledgeCheck(
    i,
  )}</section><label>내 학습 메모<textarea placeholder="헷갈린 개념이나 풀이를 기록하세요." oninput="state.notes[${i}]=this.value;save()">${esc(
    state.notes[i] || "",
  )}</textarea></label><div class="row">${recallReturnAction(i)}${
    n + 1 < ids.length
      ? btn("다음 강의 →", "readLesson(" + ids[n + 1] + ")")
      : btn("과목 성취 점검 풀기", "launchPractice(" + s + ")")
  }</div></article>`;
}
window.addEventListener("hashchange", route);
route();

setupGlossary();

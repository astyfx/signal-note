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
];
const routes = ["home", "lessons", "exam", "archive", "practice", "review"];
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
  BoardUI.releaseClassroom();
  BoardUI.releaseStudyViews();
  studyView = null;
  BoardUI.renderShell(page, tabs, routes);
  app.dataset.view = routes[page];
  app.innerHTML = [
    planHome,
    theory,
    examView,
    studioArchive,
    studioLab,
    reviewDesk,
  ][page]();
  if (page === 1 && (reading === 0 || reading === 20)) drawSignal(12);
  if (page === 0) app.insertAdjacentHTML("beforeend", transferPanel());
  else app.insertAdjacentHTML("beforeend", planReturnBar());
  BoardUI.mountStudyViews(app, studyView);
  if (page === 1 && (primerId !== null || reading !== null)) {
    const intro = primerId !== null;
    const ids = intro ? primerUnits.map((_, i) => i) : listIds(topic);
    const id = intro ? primerId : reading;
    const pos = ids.indexOf(id);
    const titleAt = (i) => (intro ? primerUnits[i].title : lessons[i][1]);
    const links = [pos - 1, pos + 1]
      .filter((n) => n >= 0 && n < ids.length)
      .map((n) => ({
        title: (n < pos ? "이전 · " : "다음 · ") + titleAt(ids[n]),
        href: "#" + (intro ? "primer" : "lessons") + "/" + ids[n],
      }));
    BoardUI.mountClassroom(app, {
      previous: state.casePredictions?.[id],
      record: (choice) => {
        state.casePredictions ||= {};
        if (choice === null) delete state.casePredictions[id];
        else state.casePredictions[id] = choice;
        save();
      },
      title: titleAt(id),
      body: intro ? primerUnits[id].idea : lessons[id][2],
      group: intro ? "첫걸음" : subjects[topic],
      index: pos,
      total: ids.length,
      links,
    });
  }
  applyTheme();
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
  render();
}
const lessonOrders = new Map();
function checkLesson(i, choice) {
  state.lessonChecks ||= {};
  state.lessonChecks[i] = choice;
  if (choice === 0 && !state.done.includes(i)) state.done.push(i);
  save();
  render();
  document.getElementById("lesson-feedback")?.focus({ preventScroll: true });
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
    '<section class="worked"><h3>개념 확인</h3><p>' +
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
        "</p></div>") +
    "</section>"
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
    rows: listIds(topic).map((id, index) => ({
      id,
      index: index + 1,
      title: lessons[id][1],
      body: lessons[id][2],
      activity: BoardUI.lessonActivity(id) || "조작 실험",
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
  return '<div data-board-view="catalog"></div>';
}
function reader(i) {
  const [s, t, body, q, opts, ex] = lessons[i],
    ids = listIds(s),
    n = ids.indexOf(i);
  return `<div class="reader-location">${btn(
    "← 강의 목록",
    "openSubject(" + s + ")",
  )}<small>${subjects[s]} · ${n + 1} / ${
    ids.length
  }강</small></div><article class="reader"><div class="headline"><h1>${esc(
    t,
  )}</h1>${btn(
    state.marks.includes(i) ? "북마크 해제" : "북마크",
    "mark(" + i + ")",
  )}</div><h2 class="lesson-concept-heading">핵심 개념</h2><p class="lesson-concept">${esc(body)}</p>${lessonGlossary(
    t,
    body,
  )}${BoardUI.lessonActivity(i) ? `<div data-lesson-media="${i}"></div>` : interactiveLesson(i)}${
    n === ids.length - 1 ? subjectExtension(s) : ""
  }<div data-source-lesson="${i}"></div>${knowledgeCheck(
    i,
  )}<label>내 학습 메모<textarea placeholder="헷갈린 개념이나 풀이를 기록하세요." oninput="state.notes[${i}]=this.value;save()">${esc(
    state.notes[i] || "",
  )}</textarea></label><div class="row">${
    n + 1 < ids.length
      ? btn("다음 강의 →", "readLesson(" + ids[n + 1] + ")")
      : btn("과목 문제 풀기", "launchPractice(" + s + ")")
  }</div></article>`;
}
window.addEventListener("hashchange", route);
route();

const app = document.querySelector("main"),
  nav = document.querySelector("nav");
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
const iconPaths = [
  "M3 10l9-7 9 7v10h-7v-7h-4v7H3z",
  "M3 4h6l3 2 3-2h6v15h-6l-3 2-3-2H3z M12 6v15",
  "M5 3h14v18H5z M8 8h8 M8 12h5 M8 16h6",
  "M3 8h18v12H3z M2 4h20v4H2z M10 12h4",
  "M2 14h5l3-10 4 16 3-10 2 4h3",
  "M5 4h14v17l-7-4-7 4z",
];
function icon(i) {
  return (
    '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' +
    iconPaths[i] +
    '"/></svg>'
  );
}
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
  nav.innerHTML = tabs
    .map(
      (t, i) =>
        '<a href="#' +
        routes[i] +
        '" ' +
        (page === i ? 'aria-current="page"' : "") +
        ">" +
        icon(i) +
        t +
        "</a>",
    )
    .join("");
  document.querySelector("#crumb").textContent = tabs[page];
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
  applyTheme();
}
function activityHeader(index, title, description, stats = []) {
  const metrics = stats
    .map(
      ([value, label]) =>
        `<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`,
    )
    .join("");
  return `<header class="activity-head"><div class="activity-heading"><span class="activity-symbol">${icon(
    index,
  )}</span><div><h1>${esc(title)}</h1><p>${esc(description)}</p></div></div>${
    metrics ? '<dl class="activity-metrics">' + metrics + "</dl>" : ""
  }</header>`;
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
function filterList() {
  const q = term.trim().toLowerCase();
  document.querySelectorAll("[data-lesson]").forEach((row) => {
    row.hidden = !lessons[Number(row.dataset.lesson)]
      .slice(1, 3)
      .join(" ")
      .toLowerCase()
      .includes(q);
  });
  document.querySelector("#nohits").hidden = !!document.querySelector(
    "[data-lesson]:not([hidden])",
  );
}
function theory() {
  if (primerId !== null) return primerView(primerId);
  if (reading !== null) return reader(reading);
  const syllabus = listIds(topic);
  const ids = syllabus.filter((i) => !bookmarksOnly || state.marks.includes(i));
  const matches = (i) =>
    lessons[i]
      .slice(1, 3)
      .join(" ")
      .toLowerCase()
      .includes(term.trim().toLowerCase());
  const primerLinks = primerUnits
    .map((u, i) =>
      btn(
        esc(u.title) +
          " · " +
          u.minutes +
          "분" +
          (state.primerDone.includes(i) ? " · 완료" : ""),
        "openPrimer(" + i + ")",
      ),
    )
    .join("");
  const rows = ids
    .map((i) => {
      const status = state.done.includes(i)
        ? "완료"
        : state.marks.includes(i)
          ? "북마크"
          : "학습하기";
      return `<button data-lesson="${i}" ${
        matches(i) ? "" : "hidden"
      } class="course" onclick="readLesson(${i})"><span class="num">${String(
        syllabus.indexOf(i) + 1,
      ).padStart(2, "0")}</span><b>${esc(
        lessons[i][1],
      )}</b><small>${status}</small><span aria-hidden="true">›</span></button>`;
    })
    .join("");
  return (
    activityHeader(
      1,
      "이론 강의",
      "첫걸음에서 기초를 다지고 다섯 과목의 핵심 개념을 익히세요.",
      [[state.done.length + " / " + lessons.length, "완료한 강의"]],
    ) +
    `<details class="primer-gateway"><summary>통신이 처음이라면 · 첫걸음 6강</summary><div class="primer-links">${primerLinks}</div></details>
    <div class="segments">${subjects
      .map((s, i) =>
        btn(s, "openSubject(" + i + ")", i === topic ? "active" : ""),
      )
      .join("")}</div>
    <section class="lesson-directory"><div class="directory-head"><div><h2>${esc(
      subjects[topic],
    )}</h2><p>${syllabus.length}개 강의 · ${
      syllabus.filter((i) => state.done.includes(i)).length
    }개 완료</p></div>
    <div class="tools"><input type="search" aria-label="강의 검색" placeholder="강의 검색" value="${esc(
      term,
    )}" oninput="term=this.value;filterList()">${btn(
      bookmarksOnly ? "전체 강의 보기" : "북마크만 보기",
      "bookmarksOnly=!bookmarksOnly;render()",
      bookmarksOnly ? "active" : "",
    )}</div></div>
    <div class="courses">${rows}<p id="nohits" ${
      ids.some(matches) ? "hidden" : ""
    }>조건에 맞는 강의가 없습니다.</p></div></section>`
  );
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
  )}</div><h2>핵심 개념</h2><p>${esc(body)}</p>${lessonGlossary(
    t,
    body,
  )}${interactiveLesson(i)}${
    n === ids.length - 1 ? subjectExtension(s) : ""
  }${knowledgeCheck(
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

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
  return state.done.filter(
    (id) =>
      lessons[id] &&
      (!state.recall?.[id] || state.recall[id].due <= studyDay()),
  );
}
function rateRecall(id, remembered) {
  const intervals = [1, 3, 7, 14, 30];
  const previous = state.recall?.[id]?.level ?? -1;
  const level = remembered ? Math.min(previous + 1, intervals.length - 1) : 0;
  state.recall ||= {};
  state.recall[id] = { level, due: studyDay(intervals[level]) };
  save();
  render();
}
function reviewDesk() {
  const list = dueLessons(),
    id = list[0],
    entry = lessons[id];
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
    (entry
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
        (state.done.length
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

// A portable subset of progress. Import only known lesson ids and typed values.
function transferPanel() {
  return (
    '<details class="transfer"><summary>이론 학습 기록 옮기기</summary><p>강의 진도, 메모, 북마크, 다음 복습일을 파일로 옮길 수 있습니다. 가져오면 기존 기록에 합쳐지고, 같은 강의의 메모는 가져온 내용으로 갱신됩니다.</p><div class="row">' +
    btn("파일로 저장", "exportLessons()") +
    '<label>파일 가져오기 <input aria-label="이론 기록 파일" type="file" accept=".json,application/json" onchange="importLessons(this)"></label></div><p id="transfer-result" role="status"></p></details>'
  );
}
function exportLessons() {
  const data = {
    type: "signal-note-lessons",
    version: 1,
    done: state.done,
    marks: state.marks,
    notes: state.notes,
    recall: state.recall || {},
  };
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = "신호노트-이론-" + studyDay() + ".json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
async function importLessons(input) {
  const result = document.querySelector("#transfer-result");
  try {
    const file = input.files[0];
    if (!file) return;
    if (file.size > 4e6) throw Error();
    const data = JSON.parse(await file.text());
    if (
      data.type !== "signal-note-lessons" ||
      data.version !== 1 ||
      !Array.isArray(data.done) ||
      !Array.isArray(data.marks)
    )
      throw Error();
    const valid = (id) =>
      Number.isInteger(id) && id >= 0 && id < lessons.length;
    const notes = {},
      recall = {};
    for (const [key, value] of Object.entries(data.notes || {})) {
      if (!/^\d+$/.test(key) || !valid(+key) || typeof value !== "string")
        throw Error();
      notes[key] = value;
    }
    for (const [key, v] of Object.entries(data.recall || {})) {
      if (
        !/^\d+$/.test(key) ||
        !valid(+key) ||
        !v ||
        !Number.isInteger(v.level) ||
        v.level < 0 ||
        v.level > 4 ||
        !/^\d{4}-\d\d-\d\d$/.test(v.due)
      )
        throw Error();
      recall[key] = { level: v.level, due: v.due };
    }
    if (!data.done.every(valid) || !data.marks.every(valid)) throw Error();
    state.done = [...new Set([...state.done, ...data.done])];
    state.marks = [...new Set([...state.marks, ...data.marks])];
    Object.assign(state.notes, notes);
    state.recall = { ...state.recall, ...recall };
    save();
    render();
    const box = document.querySelector(".transfer");
    if (box.tagName === "DETAILS") box.open = true;
    else box.querySelector('[aria-expanded="false"]')?.click();
    box.querySelector("[role=status]").textContent =
      "이론 기록을 가져왔습니다.";
  } catch {
    result.textContent =
      "읽을 수 없는 파일입니다. 신호노트에서 저장한 이론 기록 파일을 선택하세요.";
  }
}

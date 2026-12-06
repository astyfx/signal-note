// The plan consumes the same learning records as the classroom, exam engine and workshop.
const plan = (() => {
  const dayNames = ["일", "월", "화", "수", "목", "금", "토"];
  const orderedDays = [1, 2, 3, 4, 5, 6, 0];
  let editing = false;
  let reviewGroup = null;
  const minuteChoices = [20, 30, 45, 60, 90, 120, 150, 180, 240, 300];
  const sumMinutes = (tasks) => tasks.reduce((sum, t) => sum + t.minutes, 0);
  const hours = (value) => Math.round((value / 60) * 10) / 10 + "시간";
  // Reserve one quarter of reading, recall and practice time for note-taking and retries.
  // A mock already occupies a fixed 150-minute block.
  const reserve = (t) =>
    t.id.startsWith("mock-") ? 0 : Math.ceil(t.minutes / 4);
  const cost = (t) => t.minutes + reserve(t);
  function groups(s) {
    const ids = listIds(s),
      buckets = [];
    for (let i = 0; i < ids.length; i += 5) buckets.push(ids.slice(i, i + 5));
    return buckets;
  }
  function reviewId(s, group) {
    return "recap-" + s + "-" + group;
  }
  function reviewSection(s, group) {
    reviewGroup = { s, group };
    go(0);
  }
  function reviewCard() {
    if (!reviewGroup) return "";
    const { s, group } = reviewGroup,
      ids = groups(s)[group],
      seen = state.planReviewed || {};
    const id = ids.find((i) => !seen[i]),
      count = ids.filter((i) => seen[i]).length;
    if (id == null)
      return (
        '<section class="card card-body mb-3"><h2>묶음 복습 완료</h2><p>전체 ' +
        count +
        "개 개념을 회상했습니다.</p>" +
        button("계획으로 돌아가기", "plan.closeReview()") +
        "</section>"
      );
    const l = lessons[id];
    return `<section class="card card-body mb-3"><small>${esc(subjects[s])} · 묶음 복습 ${count + 1} / ${ids.length}</small><h2>${esc(l[1])}</h2><p>${esc(l[3])}</p><details><summary>기억한 답과 비교하기</summary><p>${esc(l[5])}</p><div class="d-flex gap-2">${button("기억했어요", "plan.passRecall(" + id + ")", "btn-primary")}${button("다시 공부하기", "readLesson(" + id + ")")}</div></details>${button("나중에 이어하기", "plan.closeReview()")}</section>`;
  }
  const dateObj = (iso) => new Date(iso + "T12:00:00");
  function dateString(d) {
    return [
      d.getFullYear(),
      String(d.getMonth() + 1).padStart(2, "0"),
      String(d.getDate()).padStart(2, "0"),
    ].join("-");
  }
  function shift(iso, n) {
    const d = dateObj(iso);
    d.setDate(d.getDate() + n);
    return dateString(d);
  }
  function nice(iso) {
    return new Intl.DateTimeFormat("ko-KR", {
      month: "long",
      day: "numeric",
    }).format(dateObj(iso));
  }
  function config(today) {
    if (!state.pathPlan) {
      state.pathPlan = {
        start: today,
        target: state.target && state.target >= today ? state.target : "",
        minutes: 60,
        days: [1, 2, 3, 4, 5],
      };
      save();
    }
    return state.pathPlan;
  }
  function makeTask(id, name, minutes, done, run, explain) {
    return { id, name, minutes, done, run, explain };
  }
  function course() {
    const hist = state.examHistory || [],
      records = state.studio?.records || {},
      papers = state.studio?.paperAnswers || {};
    const phases = subjects.map((subject, s) => {
      const units = listIds(s).map((i) =>
        makeTask(
          "lesson-" + i,
          lessons[i][1],
          18,
          state.done.includes(i),
          () => readLesson(i),
          "핵심 개념을 읽고 확인 문제를 맞히면 이 강의가 완료됩니다.",
        ),
      );
      const tasks = [];
      const batches = groups(s);
      function recap(g) {
        const ids = batches[g];
        return makeTask(
          reviewId(s, g),
          g + 1 + "묶음 회상 · " + ids.length + "개 개념",
          ids.length * 4,
          ids.every((i) => !!state.planReviewed?.[i]),
          () => reviewSection(s, g),
          "노트를 덮고 문제를 푼 뒤 해설과 비교하세요. 기억이 흐린 개념은 다시 공부한 뒤 돌아오세요.",
        );
      }
      // Interleave previously learned batches with new concepts.
      batches.forEach((batch, g) => {
        tasks.push(...units.slice(g * 5, g * 5 + batch.length));
        if (g > 0) tasks.push(recap(g - 1));
      });
      if (batches.length) tasks.push(recap(batches.length - 1));
      const attempts = hist.filter(
        (r) =>
          r.type === "practice" &&
          r.total === 10 &&
          r.scores.length === 1 &&
          r.scores[0].subject === s,
      );
      // Keep a demonstrated competency even when the learner later attempts a harder review.
      const passed = attempts.some((r) => r.correct >= 8);
      tasks.push(
        makeTask(
          "check-" + s,
          subject + " 성취 점검",
          20,
          passed,
          () => launchPractice(s),
          attempts.length && !passed
            ? "직전 점수 " +
                attempts[0].correct +
                "/10. 틀린 개념을 복습한 뒤 10문제 중 8문제 이상을 맞히세요."
            : "과목 집중 연습 10문제를 제출하고 8문제 이상 맞히세요.",
        ),
      );
      return {
        title: subject,
        criterion:
          "강의 " +
          units.length +
          "개 · 묶음 회상 " +
          batches.length +
          "회 · 집중 연습 8/10 이상",
        tasks,
      };
    });
    phases.unshift({
      title: "처음 배우는 통신",
      criterion: "입문 단원 " + primerUnits.length + "개 완료",
      tasks: primerUnits.map((u, i) =>
        makeTask(
          "primer-" + i,
          u.title,
          u.minutes,
          (state.primerDone || []).includes(i),
          () => openPrimer(i),
          "배경지식이 없어도 읽을 수 있는 첫 수업입니다. 예시를 따라가며 마지막 확인 문제까지 풀어보세요.",
        ),
      ),
    });
    const past = studioPapers.map(
      ([round, num, topic, _q, _options, correct], i) => {
        const pos = studioPapers
          .slice(0, i)
          .filter((p) => p[0] === round).length;
        return makeTask(
          "paper-" + i,
          studioRounds[round][0] + " · " + topic,
          6,
          papers[i] === correct,
          () => {
            Object.assign(studioStore(), { activeRound: round, position: pos });
            save();
            go(3);
          },
          papers[i] != null
            ? "해설을 확인한 뒤 ‘다시 풀기’로 스스로 정답을 골라보세요."
            : "복원 문항을 재구성한 문제입니다. 정답을 고른 뒤 원문과 풀이를 대조하세요.",
        );
      },
    );
    phases.push({
      title: "기출 적용",
      criterion:
        studioRounds.length +
        "개 회차 재구성 " +
        past.length +
        "문항 모두 정답",
      tasks: past,
    });
    const mocks = hist.filter((r) => r.type === "mock");
    let streak = 0;
    for (const r of mocks) {
      if (
        r.percent < 70 ||
        r.scores.length !== 5 ||
        r.scores.some((x) => x.correct / x.total < 0.5)
      )
        break;
      streak++;
      if (streak === 2) break;
    }
    phases.push({
      title: "필기 실전 리허설",
      criterion: "평균 70점 · 각 과목 50점 이상으로 연속 2회",
      tasks: [0, 1].map((n) =>
        makeTask(
          "mock-" + n,
          n + 1 + "차 실전 모의고사",
          150,
          n < streak,
          () => launchMock(),
          mocks.length && !streak
            ? "최근 평균 " +
                mocks[0].percent +
                "점. 과목별 오답을 보충한 뒤 150분을 확보해 다시 응시하세요."
            : "실전처럼 150분을 확보하세요. 앱의 준비 목표는 평균 70점과 과목별 50점입니다.",
        ),
      ),
    });
    const calc = studioCalcs.flatMap(([title], i) =>
      [1, 2].map((v) =>
        makeTask(
          "calc-" + i + "-" + v,
          title + " · 세트 " + v,
          10,
          records["calc-" + i + "-" + v]?.correct === true,
          () => {
            Object.assign(studioStore(), {
              labKind: "calc",
              activeLab: i,
              variant: v,
            });
            save();
            go(4);
          },
          "단위와 공식을 먼저 적고 결과를 채점하세요. 틀렸다면 다른 수치로 넘어가기 전에 다시 풉니다.",
        ),
      ),
    );
    const written = studioCases.map(([name], i) => {
      const r = records["case-" + i + "-1"];
      return makeTask(
        "case-" + i,
        name,
        20,
        !!(r?.submitted && [0, 1, 2].every((k) => r.checks?.[k] === true)),
        () => {
          Object.assign(studioStore(), {
            labKind: "case",
            activeLab: i,
            variant: 1,
          });
          save();
          go(4);
        },
        "자료 없이 답안을 작성하고 모범답안과 비교하세요. 빠진 내용을 보완해 세 가지 기준을 모두 충족하면 완료됩니다.",
      );
    });
    phases.push({
      title: "실기 필답 훈련",
      criterion:
        "계산 " +
        studioCalcs.length +
        "유형 × 2세트 정답 · 서술형 " +
        studioCases.length +
        "사례 자기점검",
      tasks: [...calc, ...written],
    });
    return phases;
  }
  function allocate(phases, cfg, firstDate, today, used) {
    const schedule = [],
      phaseDates = [];
    let date = firstDate,
      spent = 0;
    const scheduled = (d) => cfg.days.includes(dateObj(d).getDay());
    const next = () => {
      do {
        date = shift(date, 1);
      } while (!scheduled(date));
      spent = 0;
    };
    if (!scheduled(date)) next();
    if (date === today) spent = used;
    phases.forEach((phase, i) => {
      let first = null,
        last = null;
      for (const t of phase.tasks.filter((t) => !t.done)) {
        const load = cost(t);
        if (
          spent > 0 &&
          (t.id.startsWith("mock-") || spent + load > cfg.minutes)
        )
          next();
        first ??= date;
        last = date;
        spent += load;
        let row = schedule.at(-1);
        if (row?.date !== date) {
          row = { date, tasks: [] };
          schedule.push(row);
        }
        row.tasks.push(t);
        if (t.id.startsWith("mock-")) next();
      }
      phaseDates[i] = first ? { first, last } : null;
    });
    return { schedule, phaseDates, finish: schedule.at(-1)?.date || today };
  }
  function model(today = studyDay()) {
    const cfg = config(today),
      phases = course(),
      all = phases.flatMap((p) => p.tasks);
    const todo = all.filter((t) => !t.done),
      minutes = all.filter((t) => t.done).reduce((n, t) => n + cost(t), 0);
    if (cfg.log?.day !== today) {
      cfg.log = { day: today, baseline: minutes };
      save();
    }
    const used = Math.max(0, minutes - cfg.log.baseline),
      available = Math.max(0, cfg.minutes - used);
    const firstDate = cfg.start > today ? cfg.start : today;
    const { schedule, phaseDates, finish } = allocate(
      phases,
      cfg,
      firstDate,
      today,
      used,
    );
    const longTasks = todo.filter((t) => t.minutes > cfg.minutes);
    const mockDays = longTasks.filter((t) => t.id.startsWith("mock-")).length;
    const extraDays = todo.filter(
      (t) => !t.id.startsWith("mock-") && cost(t) > cfg.minutes,
    ).length;
    const comparisons = [4, 8].map((weeks) => {
      const target = shift(firstDate, weeks * 7 - 1);
      let days = [...cfg.days],
        min;
      const extra = orderedDays.filter((d) => !days.includes(d));
      for (;;) {
        min = minuteChoices.find(
          (minutes) =>
            todo.every((t) => t.id.startsWith("mock-") || cost(t) <= minutes) &&
            allocate(phases, { ...cfg, minutes, days }, firstDate, today, used)
              .finish <= target,
        );
        if (min || !extra.length) break;
        days.push(extra.shift());
      }
      return {
        weeks,
        target,
        min,
        days,
        fits: finish <= target && !extraDays && (!mockDays || cfg.mockBlock),
      };
    });
    return {
      cfg,
      phases,
      all,
      todo,
      used,
      available,
      today,
      schedule,
      phaseDates,
      finish,
      mockDays,
      extraDays,
      comparisons,
      budget: {
        instruction: sumMinutes(
          todo.filter(
            (t) => !t.id.startsWith("mock-") && !t.id.startsWith("recap-"),
          ),
        ),
        recall: sumMinutes(todo.filter((t) => t.id.startsWith("recap-"))),
        mocks: sumMinutes(todo.filter((t) => t.id.startsWith("mock-"))),
        retry: todo.reduce((n, t) => n + reserve(t), 0),
      },
      done: all.length - todo.length,
    };
  }
  const button = (text, action, cls = "btn-outline-secondary") =>
    '<button type="button" class="btn ' +
    cls +
    '" onclick="' +
    action +
    '">' +
    esc(text) +
    "</button>";
  function start(id) {
    const t = course()
      .flatMap((p) => p.tasks)
      .find((t) => t.id === id);
    if (!t) return;
    const cfg = config(studyDay());
    cfg.active = id;
    save();
    if (
      (id.startsWith("mock-") && state.examSession?.type === "mock") ||
      (id.startsWith("check-") &&
        state.examSession?.type === "practice" &&
        state.examSession.label ===
          subjects[Number(id.slice(6))] + " 집중 연습")
    )
      go(2);
    else t.run();
  }
  function settings(e) {
    e.preventDefault();
    const form = e.target,
      f = new FormData(form),
      target = String(f.get("target") || ""),
      start = String(f.get("start") || "");
    const days = f.getAll("weekday").map(Number),
      minutes = Number(f.get("minutes"));
    if (!days.length || !start || (target && target < start)) {
      form.querySelector("[role=alert]").textContent =
        "학습 요일을 하나 이상 선택하고, 목표일은 시작일 이후로 정하세요.";
      return;
    }
    const cfg = config(studyDay());
    Object.assign(cfg, {
      start,
      target,
      days,
      minutes,
      mockBlock: f.has("mockBlock"),
    });
    state.target = target;
    save();
    editing = false;
    render();
  }
  function settingsForm(cfg) {
    return `<form class="plan-settings card card-body mb-3" onsubmit="plan.settings(event)"><h2>학습 일정 설정</h2><div class="row g-3"><label class="col-sm-4">시작일<input class="form-control" required name="start" type="date" value="${esc(cfg.start)}"></label><label class="col-sm-4">개인 목표일 (선택)<input class="form-control" name="target" type="date" value="${esc(cfg.target)}"></label><label class="col-sm-4">하루 공부 시간<select class="form-select" name="minutes">${minuteChoices.map((n) => '<option value="' + n + '" ' + (cfg.minutes === n ? "selected" : "") + ">" + n + "분</option>").join("")}</select></label></div><fieldset class="mt-3"><legend class="fs-6">학습 요일</legend><div class="d-flex flex-wrap gap-3">${orderedDays.map((i) => `<label class="form-check"><input class="form-check-input" name="weekday" type="checkbox" value="${i}" ${cfg.days.includes(i) ? "checked" : ""}> ${dayNames[i]}요일</label>`).join("")}</div></fieldset><label class="form-check"><input class="form-check-input" type="checkbox" name="mockBlock" ${cfg.mockBlock ? "checked" : ""}> 모의고사 날은 평소 공부 시간과 별도로 연속 150분 확보 가능</label><p role="alert" class="text-danger"></p><div class="d-flex gap-2"><button class="btn btn-primary" type="submit">일정 적용</button>${button("취소", "plan.toggle()")}</div></form>`;
  }
  function view() {
    const m = model(),
      first = m.todo[0],
      phase = m.phases.find((p) => p.tasks.includes(first)),
      idx = m.phases.indexOf(phase);
    const focus = m.schedule[0],
      percent = Math.round((m.done / m.all.length) * 100);
    const over = m.cfg.target && m.finish > m.cfg.target;
    const dayTitle =
      focus?.date === m.today
        ? "오늘의 학습"
        : focus
          ? "다음 학습일 · " + nice(focus.date)
          : "계획 완료";
    const action = (t) => "plan.start('" + t.id + "')";
    const remediate =
      (first?.id.startsWith("check-") &&
        Object.values(state.last).includes(false)) ||
      (first?.id.startsWith("mock-") &&
        (state.examHistory || []).some((r) => r.type === "mock"));
    return `<div class="plan-page"><div class="plan-heading"><h1>나의 학습 계획</h1><div class="d-flex gap-2">${button("4·8주 비교", "plan.showPace()")}${button("일정 설정", "plan.toggle()")}</div></div>${editing ? settingsForm(m.cfg) : ""}${reviewCard()}
    <div class="plan-layout"><div class="plan-primary"><section class="plan-hero"><small>${first ? "STEP " + String(idx + 1).padStart(2, "0") + " / " + String(m.phases.length).padStart(2, "0") + " · " + esc(phase.title) : "전체 과정 완료"}</small><h2>${first ? esc(first.name) : "준비 목표를 달성했어요"}</h2><p>${first ? esc(first.explain) : "시험 전에는 오답과 필답 풀이를 반복해 기억을 유지하세요."}</p><div class="d-flex align-items-center gap-2 flex-wrap">${first ? button(m.cfg.active === first.id ? "이어서 학습" : "학습 시작", action(first), "btn-primary") : button("복습 노트 열기", "go(5)", "btn-primary")}${remediate ? button("틀린 개념 보충", "go(5)", "btn-light") : ""}</div></section>
    <section class="plan-today"><div class="plan-section-heading"><h2>${dayTitle}</h2>${focus ? "<small>" + focus.tasks.reduce((v, t) => v + cost(t), 0) + "분 예상</small>" : ""}</div>${focus ? '<ol class="list-group list-group-numbered">' + focus.tasks.map((t) => '<li class="list-group-item d-flex align-items-center gap-2"><span class="flex-grow-1">' + esc(t.name) + "</span><small>" + cost(t) + "분</small>" + button("열기", action(t), "btn-sm btn-outline-secondary") + "</li>").join("") + "</ol>" : ""}
    ${focus?.tasks.some((t) => t.minutes > m.cfg.minutes) ? '<p class="small">이 활동은 한 번에 마쳐야 하므로 하루 설정 시간보다 긴 학습일로 배정했습니다.</p>' : ""}
    ${focus && focus.date !== m.today ? '<p class="small">오늘 미리 시작해도 학습 기록에 반영됩니다.</p>' : ""}</section>
    <section class="plan-roadmap"><h2>전체 커리큘럼</h2>${m.phases
      .map((p, i) => {
        const n = p.tasks.filter((t) => t.done).length,
          range = m.phaseDates[i];
        return `<details class="plan-stage"><summary><span class="plan-step">${String(i + 1).padStart(2, "0")}</span><strong>${esc(p.title)}</strong><small>${n === p.tasks.length ? "완료" : n + " / " + p.tasks.length}</small></summary><p>${esc(p.criterion)}</p>${range ? "<small>예상 일정 " + nice(range.first) + " – " + nice(range.last) + "</small>" : ""}<ul class="list-group list-group-flush">${p.tasks.map((t) => '<li class="list-group-item d-flex justify-content-between align-items-center gap-2"><span>' + esc(t.name) + "</span>" + (t.done ? '<span class="text-success">완료</span>' : button("학습", action(t), "btn-sm btn-outline-secondary")) + "</li>").join("")}</ul></details>`;
      })
      .join("")}</section></div>
    <aside class="plan-aside"><section class="plan-progress"><h2>전체 진도</h2><strong class="plan-percent">${percent}%</strong><div class="progress" role="progressbar" aria-label="전체 진도" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${percent}"><div class="progress-bar" style="width:${percent}%"></div></div><p>${m.done} / ${m.all.length}개 활동 완료</p><dl><dt>예상 완료일</dt><dd>${esc(m.finish)}</dd><dt>개인 목표일</dt><dd>${esc(m.cfg.target || "미설정")}</dd></dl>${over ? '<div class="alert alert-warning">현재 속도로는 목표일을 넘깁니다. 공부 시간이나 학습 요일을 늘려 보세요.</div>' : ""}${m.mockDays ? "<p>모의고사 " + m.mockDays + "일은 각 150분 연속 응시를 전제로 계산했습니다. " + (m.cfg.mockBlock ? "별도 시간을 확보하도록 설정했습니다." : "일정 설정에서 확보 가능 여부를 확인하세요.") + "</p>" : ""}${m.extraDays ? "<p>일부 활동은 하루 가능 시간을 넘습니다. 일정을 늘려 주세요.</p>" : ""}<small>완료 예상일은 계획 분량 기준입니다. 시험일과 실제 합격은 별개입니다.</small></section>
    <section class="plan-week" id="plan-pace" tabindex="-1"><h2>4주 · 8주 비교</h2><p>남은 기본 학습 ${hours(m.budget.instruction)}, 회상 복습 ${hours(m.budget.recall)}, 오답·재시도 여유 ${hours(m.budget.retry)}, 모의고사 ${hours(m.budget.mocks)}. 합계 <strong>${hours(Object.values(m.budget).reduce((a, b) => a + b, 0))}</strong> 예상입니다.</p>${m.comparisons.map((c) => `<div class="mb-3"><strong>${c.weeks}주 · ${nice(c.target)}까지</strong><p>${c.fits ? "현재 설정으로 계획 분량을 배정할 수 있습니다." : c.min ? "현재 설정으로는 어렵습니다. 주 " + c.days.length + "일, 하루 " + c.min + "분" + (c.min < 150 && m.budget.mocks ? "과 모의고사 날 연속 150분" : "") + "을 확보하면 배정할 수 있습니다." : "선택한 요일로는 하루 5시간을 잡아도 부족합니다. 학습 요일을 늘리거나 목표일을 늦추세요."}</p>${c.min ? button(c.weeks + "주 설정 보기", "plan.preset(" + c.weeks + ")", "btn-sm btn-outline-secondary") : ""}</div>`).join("")}<small>시작일 또는 오늘 중 늦은 날부터 계산합니다. 강의는 개당 18분, 회상은 개념당 4분, 오답 여유는 활동 시간의 25%를 분 단위로 올림해 배정했습니다. 개인별 소요 시간은 달라집니다.</small></section>
    <section class="plan-week"><h2>다가오는 공부 일정</h2><p>주 ${m.cfg.days.length}일 · 하루 ${m.cfg.minutes}분</p><ul class="list-group list-group-flush">${m.schedule
      .slice(0, 5)
      .map(
        (d) =>
          '<li class="list-group-item"><strong>' +
          nice(d.date) +
          " (" +
          dayNames[dateObj(d.date).getDay()] +
          ')</strong><span class="d-block">' +
          esc(d.tasks[0].name) +
          (d.tasks.length > 1 ? " 외 " + (d.tasks.length - 1) + "개" : "") +
          "</span></li>",
      )
      .join("")}</ul></section>
    <section class="plan-readiness"><h2>준비도 기준</h2><p>필기는 과목 점검 80%와 모의고사 2회 연속 목표 달성, 실기는 계산 정답과 서술형 자기점검으로 확인합니다.</p><a href="https://www.cq.or.kr/qh_quagm01_003.do" target="_blank" rel="noopener">공식 시험 기준 ↗</a><details><summary>시험 전 보완할 범위</summary><p>이 계획은 필기 5과목과 필답형의 주요 개념을 다룹니다. 출제기준의 세세항목 중 PDH·SDH 프레임, 건물 인증 등급별 기준, 공사 규모별 감리 배치, 전체 설계도서 작성은 별도 학습이 필요합니다.</p><p>모의고사를 마친 뒤 기준표에서 설명하기 어려운 항목을 표시하고 최신 교재·시행 법령으로 보완하세요.</p><a href="https://www.cq.or.kr/qh_cusgm10_002.do?bbscttNo=75" target="_blank" rel="noopener">2026~2028 KCA 출제기준 열기 ↗</a></details></section></aside></div></div>`;
  }
  function returnBar() {
    const active = state.pathPlan?.active;
    if (!active) return "";
    const m = model(),
      t = m.all.find((x) => x.id === active),
      next = m.schedule[0]?.date === m.today ? m.todo[0] : null;
    if (!t) return "";
    return `<section class="plan-return d-flex flex-wrap gap-3 align-items-center justify-content-between"><div><small>내 학습 계획</small><p>${esc(t.name)} · ${t.done ? (next ? "완료" : "오늘 분량 완료") : "진행 중"}</p></div><div class="d-flex gap-2">${t.done && next ? button("다음 활동", "plan.start('" + next.id + "')", "btn-primary") : ""}${button("계획 보기", "go(0)")}</div></section>`;
  }
  return {
    view,
    returnBar,
    model,
    course,
    start,
    settings,
    showPace() {
      document.querySelector("#plan-pace")?.focus();
    },
    preset(weeks) {
      const m = model(),
        c = m.comparisons.find((v) => v.weeks === weeks);
      if (!c?.min) return;
      editing = true;
      render();
      const f = document.querySelector(".plan-settings");
      f.elements.target.value = c.target;
      f.elements.minutes.value = c.min;
      for (const check of f.querySelectorAll("[name=weekday]"))
        check.checked = c.days.includes(+check.value);
      f.scrollIntoView({ block: "start" });
      f.elements.minutes.focus();
    },
    closeReview() {
      reviewGroup = null;
      render();
    },
    passRecall(id) {
      if (
        !reviewGroup ||
        !groups(reviewGroup.s)[reviewGroup.group].includes(id)
      )
        return;
      state.planReviewed ||= {};
      state.planReviewed[id] = true;
      save();
      render();
    },
    toggle() {
      editing = !editing;
      render();
      if (editing)
        document
          .querySelector(".plan-settings")
          ?.scrollIntoView({ block: "nearest" });
    },
  };
})();
function planHome() {
  return plan.view();
}
function planReturnBar() {
  return plan.returnBar();
}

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
          (r.purpose === "subject-check" ||
            (r.purpose == null && r.label === subject + " 집중 연습")) &&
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
          () => launchPractice(s, "subject-check"),
          attempts.length && !passed
            ? "직전 점수 " +
                attempts[0].correct +
                "/10. 틀린 개념을 복습한 뒤 10문제 중 8문제 이상을 맞히세요."
            : "과목 성취 점검 10문제를 제출하고 8문제 이상 맞히세요.",
        ),
      );
      return {
        title: subject,
        criterion:
          "강의 " +
          units.length +
          "개 · 묶음 회상 " +
          batches.length +
          "회 · 성취 점검 8/10 이상",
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
    const legacyMock = mocks.find((r) => r.round == null);
    phases.push({
      title: "필기 실전 리허설",
      criterion: "두 회차에서 각각 평균 70점 · 과목별 50점 이상",
      tasks: [1, 2].map((round) => {
        const attempt = mocks.find((r) => r.round === round);
        const passed =
          !!attempt &&
          attempt.percent >= 70 &&
          attempt.scores.length === subjects.length &&
          attempt.scores.every(
            (s) => s.total > 0 && s.correct / s.total >= 0.5,
          );
        return {
          ...makeTask(
            "mock-" + (round - 1),
            round + "회 실전 모의고사",
            150,
            passed,
            () => launchMock(round),
            attempt && !passed
              ? "이 회차의 최근 평균은 " +
                  attempt.percent +
                  "점입니다. 과목별 오답을 보충한 뒤 다시 응시하세요."
              : (legacyMock
                  ? "이전 방식의 최근 모의고사 점수는 " +
                    legacyMock.percent +
                    "점입니다. "
                  : "") +
                  "실전처럼 150분을 확보하세요. 준비 목표는 평균 70점과 과목별 50점입니다.",
          ),
          locked: round === 2 && !mocks.some((r) => r.round === 1),
        };
      }),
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
        studioCaseComplete(i, r),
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
    const weekEnd = shift(today, (7 - dateObj(today).getDay()) % 7);
    const week = schedule.filter(({ date }) => date <= weekEnd);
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
      available:
        cfg.start <= today && cfg.days.includes(dateObj(today).getDay())
          ? available
          : 0,
      today,
      schedule,
      week,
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
    if (!t || t.locked) return;
    function activate() {
      config(studyDay()).active = id;
      save();
    }
    const session = state.examSession;
    const subject = id.startsWith("check-")
      ? subjects[Number(id.slice(6))]
      : null;
    const mock = id.startsWith("mock-");
    if (
      (mock &&
        session?.type === "mock" &&
        session.round === Number(id.slice(5)) + 1) ||
      (subject &&
        session?.type === "practice" &&
        ((session.purpose === "subject-check" &&
          session.label === subject + " 성취 점검") ||
          (session.purpose == null &&
            session.label === subject + " 집중 연습")))
    ) {
      activate();
      go(2);
    } else if (mock || subject) {
      return Promise.resolve(t.run()).then((started) => {
        if (started) {
          activate();
          if (page === 2) render();
        }
      });
    } else {
      activate();
      t.run();
    }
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
    return `<form class="plan-settings card card-body mb-3" onsubmit="plan.settings(event)"><h2>학습 일정 설정</h2><div class="row g-3"><label class="col-sm-4">시작일<input class="form-control" required name="start" type="date" value="${esc(cfg.start)}"></label><label class="col-sm-4">개인 목표일 (선택)<input class="form-control" name="target" type="date" value="${esc(cfg.target)}"></label><label class="col-sm-4">하루 공부 시간<select class="form-select" name="minutes">${minuteChoices.map((n) => '<option value="' + n + '" ' + (cfg.minutes === n ? "selected" : "") + ">" + n + "분</option>").join("")}</select></label></div><fieldset class="mt-3"><legend class="fs-6">학습 요일</legend><div class="d-flex flex-wrap gap-3">${orderedDays.map((i) => `<label class="form-check"><input class="form-check-input" name="weekday" type="checkbox" value="${i}" ${cfg.days.includes(i) ? "checked" : ""}> ${dayNames[i]}요일</label>`).join("")}</div></fieldset><fieldset><legend class="fs-6">모의고사 시간 확보</legend><p>모의고사는 회차마다 연속 150분이 필요합니다. 하루 공부 시간이 더 짧은 경우, 시험 보는 날에만 별도로 시간을 내실 수 있다면 아래에서 선택하세요.</p><label class="form-check"><input class="form-check-input" type="checkbox" name="mockBlock" ${cfg.mockBlock ? "checked" : ""}> 모의고사 날에 별도로 연속 150분 확보 가능</label></fieldset><p role="alert" class="text-danger"></p><div class="d-flex gap-2"><button class="btn btn-primary" type="submit">일정 적용</button>${button("취소", "plan.toggle()")}</div></form>`;
  }
  function taskType(id) {
    const types = {
      primer: "입문 강의",
      lesson: "개념 학습",
      recap: "회상 복습",
      check: "과목 점검",
      paper: "기출 연습",
      mock: "실전 모의고사",
      calc: "실기 계산",
      case: "실기 서술",
    };
    return types[id.split("-")[0]] || "학습 활동";
  }
  function pacePanel(m) {
    return `<section class="plan-week desk-panel pace-panel" id="plan-pace" tabindex="-1"><div class="desk-panel-head"><h2>4주 · 8주 비교</h2></div><p>남은 기본 학습 ${hours(
      m.budget.instruction,
    )}, 회상 복습 ${hours(m.budget.recall)}, 오답·재시도 여유 ${hours(
      m.budget.retry,
    )}, 모의고사 ${hours(m.budget.mocks)}. 합계 <strong>${hours(
      Object.values(m.budget).reduce((a, b) => a + b, 0),
    )}</strong> 예상입니다.</p><div class="pace-options">${m.comparisons
      .map(
        (c) =>
          `<div><strong>${c.weeks}주 과정</strong><small>${nice(
            c.target,
          )}까지</small><p>${
            c.fits
              ? "현재 설정으로 계획한 활동을 마칠 수 있습니다."
              : c.min
                ? "주 " +
                  c.days.length +
                  "일, 하루 " +
                  c.min +
                  "분" +
                  (c.min < 150 && m.budget.mocks
                    ? "과 모의고사 날마다 연속 150분"
                    : "") +
                  "이 필요합니다." +
                  (c.min < 150 && m.budget.mocks
                    ? " 설정을 열어 ‘모의고사 시간 확보’에서 시간을 낼 수 있는지 선택하세요."
                    : "")
                : "선택한 요일로는 하루 5시간을 확보해도 부족합니다. 공부할 요일을 늘려 주세요."
          }</p>${
            c.min
              ? button(
                  c.weeks + "주 설정 보기",
                  "plan.preset(" + c.weeks + ")",
                  "btn-sm btn-outline-secondary",
                )
              : ""
          }</div>`,
      )
      .join("")}</div>${
      m.mockDays
        ? "<p>모의고사 " +
          m.mockDays +
          "일은 각각 연속 150분을 확보해 주세요.</p>"
        : ""
    }<details><summary>예상 시간 산정 방법</summary><p>시작일 또는 오늘 중 늦은 날부터 배정합니다. 강의는 개당 18분, 회상은 개념당 4분, 오답 여유는 활동 시간의 25%를 분 단위로 올림해 계산합니다. 개인별 소요 시간은 달라집니다.</p></details></section>`;
  }
  function view() {
    const m = model();
    const focus = m.schedule[0];
    const first =
      m.todo.find((t) => !t.locked && t.id === m.cfg.active) ||
      m.todo.find((t) => !t.locked);
    const task = (t) => ({
      id: t.id,
      name: t.name,
      done: t.done,
      locked: t.locked,
      kind: taskType(t.id),
      minutes: cost(t),
      open: () => start(t.id),
    });
    studyView = {
      kind: "dashboard",
      done: m.done,
      total: m.all.length,
      finish: m.finish,
      target: m.cfg.target,
      first: first
        ? {
            ...task(first),
            explain: first.explain,
            continuing: m.cfg.active === first.id,
          }
        : null,
      focusLabel:
        focus && focus.date !== m.today
          ? "다음 학습일 · " + nice(focus.date)
          : "오늘의 학습",
      focus: (focus?.tasks || []).map(task),
      todayAvailable: m.available,
      minutes: m.cfg.minutes,
      schedule: m.week.map((d) => ({
        date: nice(d.date),
        name: d.tasks[0].name,
        count: d.tasks.length,
        minutes: d.tasks.reduce((n, t) => n + cost(t), 0),
      })),
      phases: m.phases.map((p, i) => ({
        title: p.title,
        criterion: p.criterion,
        tasks: p.tasks.map(task),
        range: m.phaseDates[i]
          ? nice(m.phaseDates[i].first) + " – " + nice(m.phaseDates[i].last)
          : "",
      })),
      warn: [
        m.cfg.target && m.finish > m.cfg.target
          ? "현재 일정이 목표일을 넘깁니다. 공부 시간이나 요일을 늘려 보세요."
          : "",
        m.extraDays ? "하루 가능 시간보다 긴 활동이 있습니다." : "",
      ].filter(Boolean),
      remediate:
        (first?.id.startsWith("check-") &&
          Object.values(state.last).includes(false)) ||
        (first?.id.startsWith("mock-") &&
          (state.examHistory || []).some((r) => r.type === "mock")),
      openReview: () => go(5),
      edit: () => plan.toggle(),
      compare: () => plan.showPace(),
    };
    return `<div class="plan-page"><div data-study-view="overview"></div>${editing ? settingsForm(m.cfg) : ""}${reviewCard()}<div data-study-view="dashboard"></div>${pacePanel(m)}<details class="plan-readiness"><summary>준비도와 출제 범위 확인</summary><p>필기는 정규 과목 점검 80%와 모의고사 두 회차의 목표 달성, 실기는 계산 정답과 서술형 자기점검으로 확인합니다.</p><a href="https://www.cq.or.kr/qh_quagm01_003.do" target="_blank" rel="noopener">공식 시험 기준 ↗</a><p>PDH·SDH 프레임, 건물 인증 등급별 기준, 공사 규모별 감리 배치와 전체 설계도서 작성은 별도 학습이 필요합니다.</p><a href="https://www.cq.or.kr/qh_cusgm10_002.do?bbscttNo=75" target="_blank" rel="noopener">KCA 출제기준 ↗</a></details></div>`;
  }
  function returnBar(currentTask) {
    const active = state.pathPlan?.active;
    if (!active || (currentTask !== undefined && currentTask !== active))
      return "";
    const m = model(),
      t = m.all.find((x) => x.id === active),
      next = m.schedule[0]?.date === m.today ? m.todo[0] : null;
    if (!t || t.locked) return "";
    return `<section class="plan-return d-flex flex-wrap gap-3 align-items-center justify-content-between"><div><small>내 학습 계획</small><p>${esc(t.name)} · ${t.done ? (next ? "완료" : "오늘 분량 완료") : "진행 중"}</p></div><div class="d-flex gap-2">${t.done && next ? button("다음 활동", "plan.start('" + next.id + "')", "btn-primary") : ""}${button("계획 보기", "go(0)")}</div></section>`;
  }
  return {
    view,
    returnBar,
    model,
    course,
    start,
    settings,
    upcomingDate(taskId) {
      const m = model();
      const day = m.schedule.find(({ tasks }) =>
        tasks.some((t) => t.id === taskId),
      );
      return day && day.date > m.today ? nice(day.date) : null;
    },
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
function planReturnBar(currentTask) {
  return plan.returnBar(currentTask);
}

// Apply native control roles and mount the AffectUI islands after an activity renders.
function applyTheme() {
  const surface = document.querySelector("#app");
  for (const button of surface.querySelectorAll(
    "button:not(.btn):not(.course)",
  )) {
    button.classList.add(
      "btn",
      button.matches('.primary,.mint,.active,.selected,[aria-pressed="true"]')
        ? "btn-primary"
        : "btn-outline-secondary",
    );
  }
  for (const input of surface.querySelectorAll("input,select,textarea")) {
    const formClass =
      input.tagName === "SELECT"
        ? "form-select"
        : input.type === "range"
          ? "form-range"
          : ["radio", "checkbox"].includes(input.type)
            ? "form-check-input"
            : input.type === "hidden"
              ? null
              : "form-control";
    if (formClass) input.classList.add(formClass);
  }
  for (const link of document.querySelectorAll("#workspace-nav a")) {
    link.classList.add("nav-link");
    link.classList.toggle("active", link.hasAttribute("aria-current"));
  }
  for (const table of surface.querySelectorAll("table"))
    table.classList.add("table", "align-middle");
  StudyControls.update(surface);
  const hero = surface.querySelector(".plan-hero");
  if (hero && !hero.querySelector(".signal-cover"))
    hero.insertAdjacentHTML("beforeend", signalCover());
}
function signalCover() {
  // A radio mast over elevation contours. The drawing stays behind the lesson text.
  const contours = Array.from({ length: 10 }, (_, i) => {
    const y = 126 + i * 7;
    return (
      '<path d="M-8 ' +
      y +
      " C32 " +
      (y + 5) +
      " 47 " +
      (y - 30) +
      " 78 " +
      (y - 22) +
      " S133 " +
      (y + 5) +
      " 159 " +
      (y - 15) +
      " S206 " +
      (y - 50) +
      " 250 " +
      (y - 22) +
      '"/>'
    );
  }).join("");
  return (
    '<svg aria-hidden="true" class="signal-cover" viewBox="0 0 240 200" preserveAspectRatio="xMidYMax meet"><defs><pattern id="plot-grid" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".9" fill="#557446" opacity=".34"/></pattern></defs><rect width="240" height="200" fill="url(#plot-grid)"/><g fill="none" stroke="#71955d" stroke-width=".9" opacity=".72">' +
    contours +
    '</g><g fill="none" stroke="#395a3e" stroke-width="1.35"><path d="m139 135 13-76 13 78m-23-15 17-13-13-14 10-12-7-12m12 50-15-12 11-14-9-12 6-12m-16 65 15-10 17 13"/><path d="M151 57v-11"/><circle cx="151" cy="44" r="2.4" fill="#488132" stroke="#488132"/><path stroke="#488132" d="M143 36a12 12 0 0 0 0 16m16-16a12 12 0 0 1 0 16m-22-22a20 20 0 0 0 0 28m28-28a20 20 0 0 1 0 28m-34-34a29 29 0 0 0 0 40m40-40a29 29 0 0 1 0 40"/></g></svg>'
  );
}
const navToggle = document.querySelector(".nav-switch");
function closeMobileNav() {
  navToggle.setAttribute("aria-expanded", "false");
  document.querySelector(".rail").classList.remove("expanded");
}
navToggle.addEventListener("click", () => {
  const open = navToggle.getAttribute("aria-expanded") !== "true";
  navToggle.setAttribute("aria-expanded", String(open));
  document.querySelector(".rail").classList.toggle("expanded", open);
});
document
  .querySelector("#workspace-nav")
  .addEventListener("click", closeMobileNav);
window.addEventListener("hashchange", closeMobileNav);
document.addEventListener("keydown", (e) => {
  if (
    e.key === "Escape" &&
    navToggle.getAttribute("aria-expanded") === "true"
  ) {
    closeMobileNav();
    navToggle.focus();
  }
});
document.querySelector("#today-label").textContent = new Intl.DateTimeFormat(
  "ko-KR",
  { year: "numeric", month: "long", day: "numeric", weekday: "short" },
).format(new Date());

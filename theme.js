// Apply the shared AffectUI controls to each activity and to inline feedback updates.
const studySurface = document.getElementById("app");
function applyTheme() {
  StudyControls.update(studySurface);
}
const controlUpdates = new MutationObserver((records) => {
  const hasNewControls = records.some((record) =>
    Array.from(record.addedNodes).some(
      (node) =>
        node instanceof HTMLElement &&
        !node.closest("[data-affect-mount]") &&
        (node.matches("button,input,select,textarea") ||
          node.querySelector("button:not(.ui-buttonc),input,select,textarea")),
    ),
  );
  if (hasNewControls) StudyControls.update(studySurface);
});
controlUpdates.observe(studySurface, { childList: true, subtree: true });
studySurface.addEventListener(
  "toggle",
  (event) => {
    const disclosure = event.target;
    if (disclosure instanceof HTMLDetailsElement && disclosure.open)
      StudyControls.update(disclosure);
  },
  true,
);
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

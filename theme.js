// Newly opened answer explanations and incremental grading feedback can introduce controls
// between full page renders. BoardUI ignores subtrees that already belong to React.
const studySurface = document.getElementById("app");
function applyTheme() {
  BoardUI.update(studySurface);
}
new MutationObserver((records) => {
  if (
    records.some((record) =>
      Array.from(record.addedNodes).some((node) => {
        if (!(node instanceof HTMLElement)) return false;
        const boundary = node.closest(
          "[data-board-content],[data-board-control],[data-board-view],[data-classroom-control]",
        );
        return (
          (!boundary || boundary.hasAttribute("data-board-content")) &&
          (node.matches("button,input,select,textarea,details,progress") ||
            node.querySelector("button,input,select,textarea,details,progress"))
        );
      }),
    )
  )
    applyTheme();
}).observe(studySurface, { childList: true, subtree: true });

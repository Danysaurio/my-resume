import { bootScreen } from "./boot";
export function loadPlayer() {
  const field = document.querySelector(".field");
  let started = false;
  function start() {
    if (started || !field || field.hasAttribute("data-renderer")) return;
    field.setAttribute("data-renderer", "loading");
    started = true;
    field?.removeEventListener("pointerdown", start);
    field?.removeEventListener("focusin", start);
    void import("./robotRuntime.js")
      .then(({ startRobot }) => startRobot(field))
      .catch((error) => console.warn("DZ:", error));
  }
  // The standalone robot pages are modal until the first frame.
  // The optional experiment in the gallery still loads on demand.
  if (bootScreen()) {
    start();
    return;
  }
  field?.addEventListener("pointerdown", start);
  field?.addEventListener("focusin", start);
  // Let the browser finish the initial document before it starts the 3D bundle.
  const loaded =
    document.readyState === "complete"
      ? Promise.resolve()
      : new Promise<Event>((resolve) =>
          window.addEventListener("load", resolve, { once: true }),
        );
  void Promise.all([loaded, document.fonts.ready]).then(() => {
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        if (typeof window.requestIdleCallback === "function") {
          window.requestIdleCallback(start, { timeout: 1000 });
        } else {
          start();
        }
      }),
    );
  });
}

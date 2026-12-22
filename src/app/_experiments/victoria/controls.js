import { startStage } from "@/app/proyectos/robotStage";
import { loadPlayer } from "@/arcade/loadPlayer";
import "./media";
const en = document.documentElement.lang === "en";
let step = 0;
const robot = startStage({
  demoId: "demo",
  getScene: () => ({
    step,
    action: en ? "Results" : "Resultados",
    demoAction: en ? "View demo" : "Ver la demo",
    design: en ? "Builds" : "Evolución",
    demo: en ? "Character" : "Personaje",
    impact: en ? "Optimization" : "Optimización",
    lcd: ["PLAY", "3D", "97%", "2D", "DZ"],
  }),
});
robot.settings();
loadPlayer();
for (const [key, action] of [
  ["[data-layer]", "spin"],
  ["[data-scene]", "jump"],
  ["#wave", "wave"],
  ["[data-time]", "code"],
]) {
  document.querySelectorAll(key).forEach((button, i) =>
    button.addEventListener("click", () => {
      if (key === "[data-layer]" || key === "#wave")
        step = key === "#wave" ? 3 : i;
      robot.act(action);
      robot.hud();
    }),
  );
}
document.querySelector(".motion").addEventListener("click", () => {
  if (robot.paused) document.querySelector("video").pause();
});
const loadModel = () => {
  const load = () => import("./character.js");
  if (!("IntersectionObserver" in window)) {
    load();
    return;
  }
  const observer = new IntersectionObserver(
    ([item]) => {
      if (item.isIntersecting) {
        observer.disconnect();
        load();
      }
    },
    { rootMargin: "850px" },
  );
  observer.observe(document.querySelector("#demo"));
};
loadModel();

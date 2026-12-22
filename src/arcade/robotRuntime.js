import { bootScreen } from "./boot";

// Each document has one stage. Keep its interaction state when switching renderers.
export async function startRobot(field) {
  const boot = bootScreen();
  const button = field.querySelector(".robot-btn");
  const canvas = document.createElement("canvas");
  canvas.id = "dz-view";
  canvas.setAttribute("aria-hidden", "true");
  let current,
    drag,
    moved = false,
    generation = 0;

  function activate(player, type) {
    if (current === player) return;
    const first = !current;
    if (first) field.append(player.view);
    else current.view.replaceWith(player.view);
    current = player;
    drag = null;
    moved = false;
    field.dataset.renderer = type;
    field.classList.add("three-ready");
    const english = document.documentElement.lang === "en";
    field.querySelector(".tap span").textContent =
      type === "webgl"
        ? english
          ? "Spin me!"
          : "¡Gírame!"
        : english
          ? "Tap me!"
          : "¡Tócame!";
    window.dzRender = player.draw;
    if (boot?.active()) {
      boot.assembling();
      window.dzRender = (state) => {
        player.draw(state);
        window.dzRender = player.draw;
        void boot.finish();
      };
    }
    window.dispatchEvent(new Event(first ? "dzready" : "dzavailability"));
  }

  async function showVector() {
    const request = ++generation;
    const { vectorPlayer } = await import("./vectorPlayer.js");
    if (request === generation) activate(vectorPlayer, "svg");
  }

  button.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 || !current) return;
    drag = { id: e.pointerId, x: e.clientX, origin: e.clientX };
    moved = false;
    button.setPointerCapture(e.pointerId);
  });
  button.addEventListener("pointermove", (e) => {
    if (drag?.id !== e.pointerId) return;
    if (Math.abs(e.clientX - drag.origin) > 4) moved = true;
    if (!moved) return;
    current.rotate(
      ((e.clientX - drag.x) / Math.max(field.clientWidth, 180)) * 2 * Math.PI,
    );
    drag.x = e.clientX;
  });
  button.addEventListener("lostpointercapture", () => {
    drag = null;
  });
  button.addEventListener(
    "click",
    (e) => {
      if (moved && e.detail) {
        e.stopImmediatePropagation();
        moved = false;
      } else if (field.dataset.renderer === "svg") current.rotate(null);
    },
    true,
  );
  button.addEventListener("keydown", (e) => {
    if (!current || !["ArrowLeft", "ArrowRight", "Home"].includes(e.key))
      return;
    e.preventDefault();
    current.rotate(
      e.key === "Home"
        ? null
        : ((e.key === "ArrowRight" ? 1 : -1) * Math.PI) / 6,
    );
  });
  button.addEventListener("dblclick", () => current?.rotate(null));

  let fallback;
  boot?.loading();
  try {
    // Reuse the actual context so unsupported browsers skip Three.js and the GLB.
    const context = canvas.getContext("webgl2", {
      alpha: true,
      antialias: true,
      powerPreference: "low-power",
    });
    if (!context) return showVector();
    if (boot) {
      fallback = setTimeout(() => {
        if (!current) void showVector().catch((error) => console.warn("DZ SVG:", error));
      }, 8000);
    }
    const { createPlayer } = await import("./player.js");
    const player = await createPlayer(field, canvas, context, boot?.loading);
    // A late 3D model supersedes any pending fallback import.
    generation++;
    canvas.addEventListener("webglcontextlost", (event) => {
      event.preventDefault();
      void showVector().catch((error) => console.warn("DZ SVG:", error));
    });
    canvas.addEventListener("webglcontextrestored", () => {
      generation++;
      activate(player, "webgl");
    });
    if (context.isContextLost()) return showVector();
    activate(player, "webgl");
  } catch (error) {
    console.warn("DZ 3D:", error);
    await showVector();
  } finally {
    clearTimeout(fallback);
  }
}

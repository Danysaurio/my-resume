const frame = () =>
  new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

async function settle(element: Element) {
  await frame();
  await Promise.allSettled(
    element.getAnimations().map((animation) => animation.finished),
  );
}

export function bootScreen() {
  const dialog = document.querySelector<HTMLDialogElement>("#dzboot[open]");
  if (!dialog) return null;
  const phase = dialog.querySelector<HTMLElement>("#dzphase")!;
  const meter = dialog.querySelector<HTMLElement>(".rail i")!;
  const english = document.documentElement.lang === "en";
  const active = () => dialog.open && !dialog.classList.contains("done");

  function update(label: string, fraction: number) {
    if (!active()) return;
    if (phase.textContent !== label) phase.textContent = label;
    meter.style.transform = "scaleX(" + fraction + ")";
  }

  return {
    active,
    loading(event?: ProgressEvent) {
      const ratio = event?.total ? Math.min(1, event.loaded / event.total) : 0;
      update(english ? "Loading DZ" : "Cargando a DZ", 0.3 + 0.45 * ratio);
    },
    assembling() {
      update(english ? "Assembling DZ" : "Ensamblando a DZ", 0.85);
    },
    async finish() {
      await document.fonts.ready;
      await frame();
      update(english ? "Ready to play!" : "¡Todo listo!", 1);
      await settle(meter);
      dialog.classList.add("done");
      await settle(dialog);
      dialog.close();
    },
  };
}

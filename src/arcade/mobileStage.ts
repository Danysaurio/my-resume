// Measure the reserved space once per resize, never on an animation frame.
// Both layouts use the same transition from the hero to the compact controls.
export function mobileStage(stage: HTMLElement) {
  const aside = stage.closest("aside")!;
  const home = document.getElementById("home")!;
  let size = 0,
    threshold = 0;
  function measure() {
    const style = getComputedStyle(home);
    size =
      parseFloat(style.paddingTop) -
      parseFloat(style.getPropertyValue("--intro-top"));
    threshold = Math.max(52, size - Math.min(innerWidth * 0.23, 94));
  }
  measure();
  addEventListener("resize", measure);
  return (y: number, mobile: boolean, paused: boolean) => {
    const compact =
      mobile && y >= (paused ? Math.min(52, threshold) : threshold);
    const shrinking = mobile && !compact && !paused && y > 0;
    aside.classList.toggle("mini", compact);
    stage.style.transform = shrinking
      ? "scale(" + Math.max(0.25, 1 - y / size) + ")"
      : "";
    stage.classList.toggle("shrinking", shrinking && y > 8);
    return compact;
  };
}

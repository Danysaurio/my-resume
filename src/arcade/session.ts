import { pagePath, projectSlugs, type ProjectSlug } from "./projects";

// Each case opens a new document. Keep the visitor's choices in this tab.
function read(key: string) {
  try {
    return window.sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string) {
  try {
    window.sessionStorage.setItem(key, value);
  } catch {
    // Privacy settings can block storage. Controls still work on this page.
  }
}

export function rememberProject(slug: ProjectSlug) {
  write("dz.project", slug);
}

// Preserve the CV return path across case studies and language switches.
export function cameFromCV() {
  const referrer = document.referrer && new URL(document.referrer);
  const path =
    referrer && referrer.origin === location.origin ? referrer.pathname : "";
  const languages = ["es", "en"] as const;
  const fromCase = languages.some((lang) =>
    projectSlugs.some((slug) => pagePath(lang, slug) === path),
  );
  if (fromCase) return read("dz.fromCV") === "1";
  const fromCV = languages.some((lang) => pagePath(lang, "cv") === path);
  write("dz.fromCV", fromCV ? "1" : "0");
  return fromCV;
}

export function getProjectIndex() {
  const slug = read("dz.project");
  return Math.max(
    0,
    projectSlugs.findIndex((id) => id === slug),
  );
}

// Carry a demo across an explicit language change only. Shared URLs always
// open the first step and the language always comes from the document.
type Demo = { step: number; view: number; choices: number[] };

export function saveDemo(path: string, state: Demo) {
  write("dz.demo", JSON.stringify({ path, state, time: Date.now() }));
}

export function takeDemo(): Demo | undefined {
  const raw = read("dz.demo");
  if (!raw) return;
  try {
    sessionStorage.removeItem("dz.demo");
    const { path, state, time } = JSON.parse(raw);
    if (path !== location.pathname || Date.now() - time > 60000) return;
    if (
      ![state.step, state.view, ...state.choices].every(
        (n) => Number.isInteger(n) && n >= 0 && n <= 9,
      ) ||
      state.step > 3
    )
      return;
    return state;
  } catch {
    return;
  }
}

// A manual pause follows the visitor across documents in this tab.
export function motionPaused(reduced: boolean) {
  return reduced || read("dz.paused") === "1";
}

export function rememberPause(paused: boolean) {
  write("dz.paused", paused ? "1" : "0");
}

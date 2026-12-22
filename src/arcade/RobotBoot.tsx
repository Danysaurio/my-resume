import type { Language } from "./projects";
import "./boot.css";

// Run before hydration. Without JavaScript the dialog stays closed.
const openBoot = `
(() => {
  const dialog = document.getElementById("dzboot");
  if (!dialog?.showModal || dialog.open) return;
  dialog.addEventListener("cancel", event => event.preventDefault());
  dialog.showModal();
  // Keep the CV accessible even if the application bundle never arrives.
  const safety = setTimeout(() => dialog.close(), 16000);
  dialog.addEventListener("close", () => clearTimeout(safety), { once: true });
})();
`;

export default function RobotBoot({ lang }: { lang: Language }) {
  const english = lang === "en";
  return (
    <>
      <dialog suppressHydrationWarning id="dzboot" aria-labelledby="dzphase">
        <div>
          <svg viewBox="0 0 240 240" aria-hidden="true" fill="none">
            <defs>
              <linearGradient id="dzmetal" x2=".4" y2="1">
                <stop stopColor="#679eff" />
                <stop offset=".4" stopColor="#336de8" />
                <stop offset="1" stopColor="#1543a5" />
              </linearGradient>
            </defs>
            <circle cx="120" cy="120" r="108" stroke="#2b618c" />
            <circle
              cx="120"
              cy="120"
              r="93"
              stroke="#4284ae"
              strokeDasharray="1 6"
            />
            <g className="loop" strokeWidth="3" strokeLinecap="round">
              <circle
                cx="120"
                cy="120"
                r="108"
                stroke="#62efff"
                strokeDasharray="70 269"
              />
              <circle
                cx="120"
                cy="120"
                r="108"
                stroke="#fff170"
                strokeDasharray="19 320"
                strokeDashoffset="-84"
              />
            </g>
            <g fill="#fff170">
              <path d="M27 64h5v6h6v5h-6v6h-5v-6h-6v-5h6zM207 151h4v5h5v4h-5v5h-4v-5h-5v-4h5z" />
            </g>
            <ellipse cx="120" cy="196" rx="49" ry="5" fill="#001a37" />
            <g
              className="fly"
              stroke="#061d40"
              strokeWidth="4"
              strokeLinejoin="round"
            >
              <path d="M120 77V49" stroke="#a5bfd9" strokeWidth="5" />
              <circle cx="120" cy="47" r="8" fill="#fff170" strokeWidth="3" />
              <rect
                x="49"
                y="101"
                width="142"
                height="45"
                rx="10"
                fill="#8ea9cc"
              />
              <rect
                x="59"
                y="72"
                width="122"
                height="111"
                rx="17"
                fill="#123781"
              />
              <rect
                x="59"
                y="68"
                width="122"
                height="108"
                rx="15"
                fill="url(#dzmetal)"
              />
              <path
                d="M66 100V84Q66 75 76 75H145M151 75H161"
                stroke="#9acaff"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <path
                d="M165 166h-18m24-5h-10M68 144l7-7m-7 12 4-4"
                stroke="#88ace9"
                strokeWidth="2"
              />
              <circle cx="120" cy="123" r="43" fill="#163669" stroke="none" />
              <g className="eye">
                <circle
                  cx="120"
                  cy="122"
                  r="39"
                  fill="#d0dfef"
                  strokeWidth="3"
                />
                <circle cx="119" cy="119" r="36" fill="white" stroke="none" />
                <g className="iris" stroke="none">
                  <circle cx="120" cy="122" r="23" fill="#071327" />
                  <circle cx="111" cy="111" r="8" fill="white" />
                  <circle cx="131" cy="132" r="3" fill="#91ddff" />
                </g>
              </g>
            </g>
          </svg>
          <b>
            {english ? "Starting up" : "Iniciando partida"}
            <span>.</span>
          </b>
          <div className="rail" aria-hidden="true">
            <div>
              <i></i>
            </div>
          </div>
          <div className="boot-status">
            <span id="dzphase" role="status">
              {english ? "Preparing controls" : "Preparando controles"}
            </span>
            <output>DZ-01</output>
          </div>
        </div>
      </dialog>
      <script dangerouslySetInnerHTML={{ __html: openBoot }} />
    </>
  );
}

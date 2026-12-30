"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  TbArrowLeft,
  TbArrowRight,
  TbBrandWhatsapp,
  TbBrowser,
  TbCube,
  TbDeviceMobile,
  TbRobot,
  TbVideo,
} from "react-icons/tb";
import type copy from "@/arcade/content.json";
import {
  projectServices,
  quoteTopics,
  serviceIds,
  type Service,
} from "./quoteTopics";

type Labels = typeof copy.es.studio.quoteForm;
type Field = keyof Labels["errors"];
type Step = 1 | 2 | 3;
const icons = [TbBrowser, TbCube, TbDeviceMobile, TbRobot, TbVideo];
const clean = (value: string) => value.trim().replace(/\s+/gu, " ");
const minGoalLength = 15;
const minGoalWords = 3;

// Accept common MXN notation without rounding cents or stripping arbitrary text.
function wholePesos(value: string) {
  const amount = value
    .trim()
    .replace(/^MXN|MXN$/i, "")
    .trim()
    .replace(/^\$\s*/, "");
  if (
    !/^(?:[1-9]\d{0,10}|[1-9]\d{0,2}(?:,\d{3}){1,3})(?:\.0{1,2})?$/.test(amount)
  )
    return null;
  const pesos = Number(amount.replaceAll(",", ""));
  return pesos < 100_000_000_000 ? pesos : null;
}

// Only categorical interaction data crosses this boundary. The consent-gated
// listener in measurement.js decides whether to record it.
function signal(
  action:
    "complete" | "back" | "edit" | "error" | "copy" | "whatsapp" | "service",
  field?: Field,
) {
  document.dispatchEvent(
    new CustomEvent("dz:quote", { detail: { action, field } }),
  );
}

export default function QuoteForm({
  t,
  robot,
  children,
}: {
  t: Labels;
  robot: ReactNode;
  children: ReactNode;
}) {
  const brief = useRef<HTMLDivElement>(null);
  const preview = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState<Step>(1);
  const [service, setService] = useState<Service | "">("");
  const [source, setSource] = useState<string | null>(null);
  const lastHandoff = useRef(-Infinity);
  const [goal, setGoal] = useState("");
  const [scopes, setScopes] = useState<Record<string, string>>({});
  const [guide, setGuide] = useState(false);
  const [error, setError] = useState<{
    field: Field;
    message: string;
    attempt: number;
  } | null>(null);
  const [summary, setSummary] = useState<{
    intro: string;
    items: string[][];
  } | null>(null);
  const [status, setStatus] = useState("");
  const focusStep = useRef(false);
  const index = service ? serviceIds.indexOf(service) : 0;
  const question = t.questions[index];
  const tour = source === "catedral" && service === "3d";
  const heading = tour ? t.tourHeading : t.heading;
  const scope = scopes[service] ?? "";
  const objective = clean(goal);
  const goalShort = t.goalShort.replace("{count}", String(objective.length));
  // The browser's 500-character limit counts every keystroke. Explain when
  // extra whitespace makes that count differ from the required minimum.
  const goalHelp =
    goal.length >= minGoalLength && objective.length < minGoalLength
      ? goalShort
      : t.goalHint;

  useEffect(() => {
    function applyTopic() {
      const hash = location.hash;
      if (hash !== "#contact" && !hash.startsWith("#contact-")) return;
      const topic = hash.slice("#contact-".length);
      if (topic && !quoteTopics.includes(topic)) return;
      setSource(topic);
      setService(topic ? (projectServices[topic] ?? (topic as Service)) : "");
      setStep(1);
      setError(null);
      setStatus("");
      setSummary(null);
    }
    // Clicking the same hash twice does not emit hashchange.
    function sameLink(e: MouseEvent) {
      if (
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey ||
        e.defaultPrevented
      )
        return;
      const link = e.target instanceof Element ? e.target.closest("a") : null;
      if (link?.hash && link.hash === location.hash) applyTopic();
    }
    applyTopic();
    window.addEventListener("hashchange", applyTopic);
    document.addEventListener("click", sameLink);
    return () => {
      window.removeEventListener("hashchange", applyTopic);
      document.removeEventListener("click", sameLink);
    };
  }, []);

  useLayoutEffect(() => {
    const host = brief.current;
    if (!host) return;
    if (error) {
      const field = host.querySelector<HTMLElement>(
        error.field === "service" ? 'input[name="service"]' : "#" + error.field,
      );
      field?.focus({ preventScroll: true });
      const rect = field?.getBoundingClientRect();
      const warning = host.querySelector(".alert")?.getBoundingClientRect();
      const outside = (box?: DOMRect) =>
        box && (box.top < 12 || box.bottom > innerHeight - 12);
      if (outside(rect) || outside(warning))
        field?.scrollIntoView({ block: "center", behavior: "instant" });
    } else if (focusStep.current) {
      focusStep.current = false;
      host
        .querySelector<HTMLElement>("fieldset:not([hidden]) legend")
        ?.focus({ preventScroll: true });
      host.scrollIntoView({ block: "start", behavior: "instant" });
    }
  }, [error, step]);

  function move(to: Step) {
    focusStep.current = true;
    setError(null);
    setStatus("");
    setStep(to);
    if (to !== 3) setSummary(null);
  }
  function invalid(field: Field, message = t.errors[field]) {
    // Repeating the same error must still restore focus and announce it.
    setError((last) => ({ field, message, attempt: (last?.attempt ?? 0) + 1 }));
    signal("error", field);
  }
  function advance() {
    if (step === 1) {
      if (!service) return invalid("service");
      if (objective.length < minGoalLength) return invalid("goal", goalShort);
      const words = objective
        .normalize()
        .toLowerCase()
        .match(/\p{L}[\p{L}\p{M}\p{N}]*/gu);
      if (new Set(words).size < minGoalWords) return invalid("goal");
      signal("complete");
      move(2);
      return;
    }
    if (step !== 2 || !brief.current) return;
    const when = brief.current.querySelector<HTMLSelectElement>("#when")!;
    const input = (id: string) =>
      brief.current!.querySelector<HTMLInputElement>("#" + id)!;
    const amount = guide ? null : wholePesos(input("budget").value);
    const name = clean(input("person").value),
      company = clean(input("company").value),
      email = input("email");
    const detail = clean(scope);
    if (
      detail.length < 12 ||
      !/\p{L}/u.test(detail) ||
      detail.toLowerCase() === objective.toLowerCase()
    )
      return invalid("scope");
    if (!when.value) return invalid("when");
    if (!guide && amount === null) return invalid("budget");
    if (!/\p{L}/u.test(name)) return invalid("person");
    if (!email.validity.valid || !/^.+@[^@\s]+\.[^@\s]+$/.test(email.value))
      return invalid("email");
    const from = company ? [name, t.fromCompany, company].join(" ") : name;
    const price =
      amount === null
        ? t.guide
        : amount.toLocaleString("es-MX", {
            style: "currency",
            currency: "MXN",
            maximumFractionDigits: 0,
          }) + " MXN";
    const items = [
      [t.service, t.services[index]],
      [t.objective, objective],
      [question.summary, detail],
      [t.when, t.times[Number(when.value)]],
      [t.cost, price],
    ];
    if (tour) items.push([t.reference, t.cathedral]);
    items.push([t.mail, email.value.trim()]);
    setSummary({ intro: t.hello.replace("{name}", () => from), items });
    signal("complete");
    move(3);
  }
  function message() {
    if (!summary) return "";
    return (
      summary.intro +
      "\n\n" +
      summary.items.map(([key, value]) => "*" + key + ":* " + value).join("\n")
    );
  }
  function whatsapp() {
    // One gesture can deliver two clicks (or a repeating Enter key).
    const now = performance.now();
    if (now - lastHandoff.current < 1200) return;
    lastHandoff.current = now;
    // A link containing the message would expose it to automatic link tracking.
    const url = new URL("https://wa.me/5213311519434");
    url.searchParams.set("text", message());
    signal("whatsapp");
    window.open(url.href, "_blank", "noopener,noreferrer");
  }
  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(message());
      setStatus(t.copied);
      signal("copy");
    } catch {
      if (!preview.current) return;
      const range = document.createRange();
      range.selectNodeContents(preview.current);
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
      setStatus(t.fallback);
    }
  }
  function hint(field: Field, label: string) {
    const failed = error?.field === field;
    // Share one grid cell so the tallest translated message reserves the space.
    const warnings =
      field === "goal" ? [t.errors.goal, goalShort] : [t.errors[field]];
    return (
      <span className={"slot" + (failed ? " alert" : "")}>
        <span className="regular">{label}</span>
        {warnings.map((warning, index) => (
          <span
            key={index}
            className="warning"
            aria-hidden="true"
            data-active={failed && error.message === warning}
          >
            {warning}
          </span>
        ))}
      </span>
    );
  }
  function validation(field: Field) {
    return error?.field === field
      ? { "aria-invalid": true, "aria-errormessage": "quote-error" }
      : {};
  }
  return (
    <>
      {quoteTopics.map((id) => (
        <span
          className="quote-anchor"
          id={"contact-" + id}
          key={id}
          aria-hidden="true"
        />
      ))}
      <div className="contact-stage">
        <div className="contact-copy">
          <div className="notice">
            <TbBrandWhatsapp aria-hidden="true" />
            {t.notice}
          </div>
          <h2 id="ask">
            {heading[0]}{" "}
            <em>
              {heading[1]}
              <svg
                className="swash"
                viewBox="0 0 320 20"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path
                  d="M3 16Q128 0 315 10Q175 7 79 18"
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="4"
                />
              </svg>
            </em>
          </h2>
          <p>{tour ? t.tourIntro : t.intro}</p>
          {robot}
        </div>
        <div
          id="brief"
          role="form"
          aria-labelledby="ask"
          ref={brief}
          data-clarity-mask="true"
          data-step={step}
          data-service={service}
          data-topic={source ?? undefined}
          onInput={() => setError(null)}
          onKeyDown={(e) => {
            if (
              e.key === "Enter" &&
              e.target instanceof HTMLInputElement &&
              !e.nativeEvent.isComposing
            ) {
              e.preventDefault();
              advance();
            }
          }}
        >
          <ol>
            {t.steps.map((label, i) => (
              <li
                key={label}
                aria-current={step === i + 1 ? "step" : undefined}
                className={step > i + 1 ? "done" : undefined}
              >
                <b>{step > i + 1 ? "✓" : i + 1}</b>
                {label}
              </li>
            ))}
          </ol>
          <fieldset hidden={step !== 1}>
            <legend tabIndex={-1}>{hint("service", t.project)}</legend>
            <div className="choices">
              {serviceIds.map((id, i) => {
                const Icon = icons[i];
                return (
                  <label className="choice" key={id}>
                    <input
                      type="radio"
                      name="service"
                      value={id}
                      required
                      checked={service === id}
                      {...validation("service")}
                      onChange={() => {
                        setService(id);
                        setError(null);
                        signal("service");
                      }}
                    />
                    <span>
                      <Icon aria-hidden="true" />
                      {t.services[i]}
                      <i />
                    </span>
                  </label>
                );
              })}
            </div>
            <label className="label" htmlFor="goal">
              {t.goal}
            </label>
            <textarea
              id="goal"
              required
              minLength={minGoalLength}
              maxLength={500}
              rows={4}
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              placeholder={t.examples[index]}
              aria-describedby="goal-help"
              {...validation("goal")}
            />
            <div className="small" id="goal-help">
              {hint("goal", goalHelp)}
              <output aria-live="off">{goal.length} / 500</output>
            </div>
          </fieldset>
          <fieldset hidden={step !== 2}>
            <legend tabIndex={-1}>{t.details}</legend>
            <label className="label" htmlFor="scope">
              {question.label}
            </label>
            <textarea
              id="scope"
              required
              minLength={12}
              maxLength={220}
              rows={2}
              value={scope}
              onChange={(e) =>
                setScopes({ ...scopes, [service]: e.target.value })
              }
              placeholder={question.example}
              aria-describedby="scope-help"
              {...validation("scope")}
            />
            <div className="small" id="scope-help">
              {hint("scope", t.scopeHint)}
              <output aria-live="off">{scope.length} / 220</output>
            </div>
            <div className="quote-pair">
              <div>
                <label className="label" htmlFor="when">
                  {hint("when", t.when)}
                </label>
                <select required id="when" {...validation("when")}>
                  {t.times.map((label, i) => (
                    <option key={label} value={i || ""}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label" htmlFor="budget">
                  {hint("budget", t.budget)}
                </label>
                <input
                  id="budget"
                  type="text"
                  disabled={guide}
                  required={!guide}
                  inputMode="numeric"
                  placeholder={t.amount}
                  {...validation("budget")}
                />
              </div>
            </div>
            <label className="help">
              <input
                type="checkbox"
                id="guideMe"
                checked={guide}
                onChange={(e) => {
                  setGuide(e.target.checked);
                  setError(null);
                }}
              />
              {t.guide}
            </label>
            <div className="quote-pair">
              <div>
                <label className="label" htmlFor="person">
                  {hint("person", t.name)}
                </label>
                <input
                  id="person"
                  type="text"
                  required
                  maxLength={60}
                  autoComplete="given-name"
                  {...validation("person")}
                />
              </div>
              <div>
                <label className="label" htmlFor="company">
                  {t.company}
                </label>
                <input
                  type="text"
                  id="company"
                  maxLength={70}
                  autoComplete="organization"
                />
              </div>
            </div>
            <label className="label" htmlFor="email">
              {hint("email", t.email)}
            </label>
            <input
              id="email"
              type="email"
              required
              maxLength={160}
              autoComplete="email"
              inputMode="email"
              autoCapitalize="none"
              spellCheck={false}
              placeholder={t.placeholder}
              aria-describedby="mail-info"
              {...validation("email")}
            />
            <p className="privacy" id="mail-info">
              {t.emailInfo}
            </p>
          </fieldset>
          {summary && (
            <fieldset>
              <legend tabIndex={-1}>{t.title}</legend>
              <div className="to">
                <TbBrandWhatsapp aria-hidden="true" />
                <div>
                  <strong>Daniel Zavala</strong>
                  <small>+52 33 1151 9434</small>
                </div>
              </div>
              <div id="message" ref={preview} data-clarity-mask="true">
                {summary.intro}
                {"\n"}
                {summary.items.map(([key, value]) => (
                  <div key={key}>
                    <b>{key}: </b>
                    {value}
                  </div>
                ))}
              </div>
              <div className="quote-tools">
                <button
                  type="button"
                  id="edit"
                  onClick={() => {
                    signal("edit");
                    move(1);
                  }}
                >
                  {t.edit}
                </button>
                <button type="button" id="copy" onClick={copyMessage}>
                  {t.copy}
                </button>
              </div>
              <div role="status">{status}</div>
              <p className="privacy" id="explain">
                {t.channel} <strong>{t.confirm}</strong>
              </p>
            </fieldset>
          )}
          <p id="quote-error" role="alert" aria-atomic="true">
            {error && <span key={error.attempt}>{error.message}</span>}
          </p>
          <div className="quote-actions">
            {step > 1 && (
              <button
                type="button"
                id="prev"
                onClick={() => {
                  signal("back");
                  move(step === 3 ? 2 : 1);
                }}
              >
                <TbArrowLeft aria-hidden="true" />
                {t.back}
              </button>
            )}
            {step === 3 ? (
              <button
                type="button"
                key="wa"
                className="btn"
                id="wa"
                aria-describedby="explain"
                onClick={whatsapp}
              >
                <TbBrandWhatsapp aria-hidden="true" />
                {t.open}
              </button>
            ) : (
              <button type="button" id="next" className="btn" onClick={advance}>
                {step === 1 ? t.next : t.review}
                <TbArrowRight aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
        {children}
      </div>
    </>
  );
}

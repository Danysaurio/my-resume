"use client";

import { useState } from "react";
import type { Language } from "@/arcade/projects";
import { loto, pesos, pixelio, yast } from "./references";

type Kind = "budget" | "unit" | "rank" | "calculator";
const defaults: Record<Kind, number[]> = {
  budget: [yast.setup, yast.monthly, 0, loto.setup, loto.monthly, 0, 12],
  unit: [pixelio.price, pixelio.clips, 2],
  rank: [240, 5, 2, 90, 120, 8, 4, 30, 400, 2, 1, 180],
  calculator: [642, 90, 35, 40, 3],
};
const fmt = (n: number) => pesos(n) + " MXN";
const integerFields: Record<Kind, number[]> = {
  budget: [6],
  unit: [1, 2],
  rank: [0, 4, 8],
  calculator: [0, 3],
};
function minimum(kind: Kind, i: number) {
  return (kind === "budget" && i === 6) ||
    (kind === "unit" && i > 0) ||
    (kind === "calculator" && i === 0)
    ? 1
    : 0;
}

export function Calculator({ kind, lang }: { kind: Kind; lang: Language }) {
  const en = lang === "en";
  const t = (es: string, english: string) => (en ? english : es);
  const initial = defaults[kind].map(String);
  const [values, setValues] = useState(initial);
  const example = values.every((value, i) => value === initial[i]);
  const [a, b, c, d, e, f, g] = values.map(Number);
  const valid = values.every(
    (v, i) =>
      v !== "" &&
      Number(v) >= minimum(kind, i) &&
      Number(v) <= 1e9 &&
      (!integerFields[kind].includes(i) || Number.isInteger(Number(v))),
  );
  function field(i: number, label: string) {
    return (
      <label key={i}>
        {label}
        <input
          type="number"
          required
          min={minimum(kind, i)}
          max={1e9}
          step={integerFields[kind].includes(i) ? 1 : "any"}
          value={values[i]}
          onChange={(event) =>
            setValues(
              values.map((prev, j) => (i === j ? event.target.value : prev)),
            )
          }
        />
      </label>
    );
  }
  const reset = (
    <button
      className="textlink resetTool"
      type="button"
      onClick={() => setValues(initial)}
    >
      {t("Restablecer ejemplo", "Reset example")}
    </button>
  );
  const invalid = t(
    "Revisa los importes y cantidades.",
    "Check your amounts and quantities.",
  );
  if (kind === "calculator") {
    const net = (a * (b - c) - d * e * 60) / 60,
      minutes = Math.round(Math.abs(net));
    const result = !valid
      ? invalid
      : d > a
        ? t(
            "Las correcciones no pueden superar los pedidos.",
            "Corrections cannot exceed orders.",
          )
        : (net < 0
            ? t("Tiempo extra simulado", "Estimated extra time")
            : net > 0
              ? t("Ahorro simulado", "Estimated time saved")
              : t("Simulación sin cambio", "Estimated time difference")) +
          " ≈ " +
          Math.floor(minutes / 60) +
          " h " +
          (minutes % 60) +
          " min";
    const labels = en
      ? [
          "Orders",
          "Seconds by hand",
          "Seconds with review",
          "Orders needing corrections",
          "Extra minutes per correction",
        ]
      : [
          "Pedidos",
          "Segundos a mano",
          "Segundos con revisión",
          "Pedidos con correcciones",
          "Minutos extra por corrección",
        ];
    return (
      <>
        <section className="calc" data-clarity-mask="true">
          <h2>
            {t("Tiempo de captura en 30 días", "Order entry over 30 days")}
          </h2>
          <div>{labels.map((label, i) => field(i, label))}</div>
          <output aria-live="polite">{result}</output>
          {reset}
        </section>
        {valid && d <= a && net <= 0 && (
          <a className="textlink download" href="#paso-3">
            {t(
              "Revisar qué corrección cuesta más",
              "Find the costliest exception",
            )}
          </a>
        )}
      </>
    );
  }
  const tasks = en
    ? ["Orders", "Quotes", "Bookings"]
    : ["Pedidos", "Cotizaciones", "Citas"];
  function result() {
    if (!valid) return invalid;
    if (kind === "unit")
      return c > b
        ? t(
            "Solo puedes usar las piezas incluidas.",
            "Used clips cannot exceed delivered clips.",
          )
        : (example
            ? t("Ejemplo de Pixelio antes de IVA", "Pixelio example before VAT")
            : t("Simulación con tus datos", "Estimate using your inputs")) +
            "\n" +
            t("Por pieza publicada · ", "Per published clip · ") +
            fmt(a / c) +
            "\n" +
            t("Por pieza entregada · ", "Per delivered clip · ") +
            fmt(a / b);
    if (kind === "budget") {
      const x = a + (b + c) * g,
        y = d + (e + f) * g;
      return (
        (example
          ? t(
              "Ejemplos de terceros antes de IVA",
              "Third-party examples before VAT",
            )
          : t("Simulación con tus datos", "Estimate using your inputs")) +
        "\n" +
        (example ? "YAST Digital · " : "A · ") +
        fmt(x) +
        (example ? "\nLoto Creatives · " : "\nB · ") +
        fmt(y) +
        "\n" +
        t("Diferencia de ", "Difference of ") +
        fmt(Math.abs(x - y))
      );
    }
    const rows = tasks
      .map((name, i) => {
        const [monthly, manual, review, extra] = values
          .slice(i * 4, i * 4 + 4)
          .map(Number);
        return { name, hours: (monthly * (manual - review) - extra) / 60 };
      })
      .sort((x, y) => y.hours - x.hours);
    return (
      (example
        ? t("Ejemplo con datos simulados", "Example with sample data")
        : t("Estimación mensual", "Monthly estimate")) +
      "\n" +
      rows
        .map(
          ({ name, hours }) => name + " · " + Number(hours.toFixed(2)) + " h",
        )
        .join("\n") +
      "\n" +
      (rows[0].hours > 0
        ? t("Primero revisa ", "Look first at ") + rows[0].name.toLowerCase()
        : t(
            "Revisa las excepciones antes de invertir.",
            "Review exceptions before investing.",
          ))
    );
  }
  return (
    <section className="tool" data-tool={kind} data-clarity-mask="true">
      {kind === "budget" && (
        <>
          <h2>{t("Compara el costo en pesos", "Compare costs in MXN")}</h2>
          <div className="numbers">
            {["A", "B"].map((name, i) => (
              <fieldset key={name}>
                <legend>{t("Propuesta ", "Quote ") + name}</legend>
                {field(i * 3, t("Instalación", "Setup"))}
                {field(i * 3 + 1, t("Al mes", "Per month"))}
                {field(i * 3 + 2, t("Extras al mes", "Monthly extras"))}
              </fieldset>
            ))}
          </div>
          {field(6, t("Meses de servicio", "Months of service"))}
          <small>
            {t(
              "La propuesta A usa como base los precios de YAST Digital y la B los de Loto Creatives. Añade mensajería y excedentes a los extras mensuales. El cálculo excluye el IVA.",
              "Quote A starts with prices from YAST Digital and quote B with prices from Loto Creatives. Include messaging and overage fees in monthly extras. The calculation excludes VAT.",
            )}
          </small>
        </>
      )}
      {kind === "unit" && (
        <>
          <h3>
            {t(
              "Costo por video que sí vas a usar",
              "Cost per clip you will use",
            )}
          </h3>
          {field(0, t("Paquete completo en MXN", "Total price in MXN"))}
          {field(1, t("Piezas incluidas", "Clips delivered"))}
          {field(2, t("Piezas que publicarás", "Clips you will publish"))}
        </>
      )}
      {kind === "rank" && (
        <>
          <h3>
            {t(
              "¿Qué tarea libera más horas al mes?",
              "Which task saves the most time?",
            )}
          </h3>
          {tasks.map((name, i) => (
            <fieldset key={name}>
              <legend>{name}</legend>
              <div className="numbers">
                {(en
                  ? [
                      "Cases per month",
                      "Minutes per case",
                      "Review per case (min)",
                      "Extra min per month",
                    ]
                  : [
                      "Veces al mes",
                      "Minutos por caso",
                      "Revisión por caso (min)",
                      "Extras al mes (min)",
                    ]
                ).map((label, j) => field(i * 4 + j, label))}
              </div>
            </fieldset>
          ))}
        </>
      )}
      <output aria-live="polite">{result()}</output>
      {reset}
    </section>
  );
}

export function Decision({
  lang,
  kind,
}: {
  lang: Language;
  kind: "routes" | "decision";
}) {
  const en = lang === "en",
    hiring = kind === "decision";
  const t = (es: string, english: string) => (en ? english : es);
  const [choices, setChoices] = useState([0, 0, 0, 0]);
  const questions = hiring
    ? en
      ? [
          "Can the output reach customers without review?",
          "Will it change orders, bookings or payments?",
          "Does it need customer data or connected accounts?",
          "Are similar cases producing inconsistent results?",
        ]
      : [
          "¿El resultado llega al cliente sin revisión?",
          "¿Tiene que modificar pedidos, citas o cobros?",
          "¿Requiere conectar cuentas o datos de clientes?",
          "¿Recibes resultados distintos en casos parecidos?",
        ]
    : en
      ? [
          "What does the customer want?",
          "Who needs to coordinate?",
          "What happens at 5 pm?",
        ]
      : [
          "¿Qué pide el cliente?",
          "¿Quién más necesita coordinarse?",
          "¿Qué pasa con las cinco?",
        ];
  const options = en
    ? [
        [
          "Ask for opening hours",
          "Pick a fixed slot",
          "Reschedule in a free-form message",
        ],
        ["One employee", "Several staff and shared rooms"],
        ["Available", "Just taken", "Calendar offline"],
      ]
    : [
        [
          "Conocer el horario",
          "Elegir entre espacios fijos",
          "Mover la cita con un mensaje libre",
        ],
        ["Una persona", "Varias personas y salas compartidas"],
        [
          "El espacio está libre",
          "Otra persona lo acaba de tomar",
          "La agenda no responde",
        ],
      ];
  const [a, b, c, d] = choices;
  const advice =
    a || b
      ? t(
          "Pide una prueba de integración. Verifica permisos, confirmación y cómo revertir errores antes de dar acceso.",
          "Request an integration trial. Check permissions, confirmation and recovery before granting access.",
        )
      : c || d
        ? t(
            "Pide una revisión acotada. Usa ejemplos ficticios para identificar qué datos o reglas faltan.",
            "Request a focused review. Use fictional examples to find missing data or rules.",
          )
        : t(
            "Empieza por tu cuenta. Prueba diez ejemplos inventados y revisa cada respuesta antes de usarla.",
            "Start on your own. Test ten fictional cases and review every reply before use.",
          );
  const route = b
    ? t("App con agenda compartida", "Shared scheduling app")
    : a === 2
      ? t("Agente conectado a tu agenda", "Agent with calendar access")
      : a === 1
        ? t("Enlace de reservas", "Booking link")
        : t("Chatbot de preguntas frecuentes", "FAQ chatbot");
  const hint =
    a === 0
      ? t(
          "Informa el horario de atención sin tocar la cita.",
          "Give business hours and leave the booking alone.",
        )
      : (en
          ? [
              "Get confirmation and recheck the slot before moving the appointment.",
              "Keep 4 pm and offer another time.",
              "Keep the original appointment and flag the request for reception.",
            ]
          : [
              "Pide confirmación y comprueba el espacio otra vez antes de mover la cita.",
              "Conserva las cuatro y ofrece otra hora.",
              "Mantén la cita original y deja la solicitud pendiente para recepción.",
            ])[c];
  return (
    <section className="tool" data-tool={kind} data-clarity-mask="true">
      <h3>
        {hiring
          ? t("¿Qué tipo de ayuda necesitas?", "What kind of help do you need?")
          : t("Prueba con una cita de las cuatro", "Try a 4 pm appointment")}
      </h3>
      {questions.map((q, i) => (
        <label key={q}>
          {q}
          <select
            value={choices[i]}
            onChange={(event) =>
              setChoices(
                choices.map((x, j) =>
                  i === j ? Number(event.target.value) : x,
                ),
              )
            }
          >
            {(hiring ? ["No", t("Sí", "Yes")] : options[i]).map((x, j) => (
              <option key={x} value={j}>
                {x}
              </option>
            ))}
          </select>
        </label>
      ))}
      <output aria-live="polite">
        {hiring ? advice : route + "\n" + hint}
      </output>
      <button
        className="textlink resetTool"
        type="button"
        onClick={() => setChoices([0, 0, 0, 0])}
      >
        {t("Restablecer ejemplo", "Reset example")}
      </button>
    </section>
  );
}

import Image from "next/image";
import type { ReactNode } from "react";
import { pagePath, type Language } from "@/arcade/projects";
import {
  guidePath,
  quotePath,
  serviceFor,
  type Article,
  type PostId,
} from "./catalog";
import { Calculator, Decision } from "./Calculators";
import { Inbox, Prompt, Checklist, Video } from "./Demos";
import { Action } from "./Shared";
import examples from "./content/examples.json";
import {
  firstYear,
  loto,
  nieto,
  pesos,
  pixelio,
  priceCheckDate,
  yast,
} from "./references";

function Table({
  rows,
  caption,
}: {
  rows: ReactNode[][];
  caption?: ReactNode;
}) {
  return (
    <div className="sheet">
      <table>
        {caption && <caption>{caption}</caption>}
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              {row.map((cell, j) =>
                i && j ? (
                  <td key={j}>{cell}</td>
                ) : (
                  <th scope={i ? "row" : "col"} key={j}>
                    {cell}
                  </th>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function PriceSources({ lang }: { lang: Language }) {
  const en = lang === "en";
  return (
    <>
      {en
        ? "Third-party prices checked on "
        : "Precios de terceros consultados el "}
      <time dateTime={priceCheckDate}>
        {new Date(priceCheckDate).toLocaleDateString(en ? "en-US" : "es-MX", {
          dateStyle: "long",
          timeZone: "UTC",
        })}
      </time>
      {en
        ? ". I quote my work separately."
        : ". Mi trabajo se cotiza por separado."}
    </>
  );
}

// The only inline markup used in the editorial files is a link.
export function Paragraph({ text }: { text: string }) {
  const children: ReactNode[] = [];
  let offset = 0;
  for (const match of text.matchAll(
    /\[([^\]]+)\]\((https:\/\/[^)]+|\/(?!\/)[^)]+)\)/g,
  )) {
    children.push(
      text.slice(offset, match.index),
      <a key={match.index} href={match[2]}>
        {match[1]}
      </a>,
    );
    offset = match.index + match[0].length;
  }
  return (
    <p>
      {children}
      {text.slice(offset)}
    </p>
  );
}

export function Block({
  text,
  lang,
  post,
  id,
}: {
  text: string;
  lang: Language;
  post: Article;
  id: PostId;
}) {
  const en = lang === "en",
    home = pagePath(lang),
    service = serviceFor(id);
  const t = (es: string, eng: string) => (en ? eng : es);
  switch (text) {
    case "@early": {
      const target = service === "apps" ? "ia" : service;
      const labels = {
        ia: t(
          "Cómo puedo automatizar este proceso contigo",
          "How I can automate this with you",
        ),
        videos: t(
          "Cómo produzco un anuncio para tu negocio",
          "How I produce your ad",
        ),
        "3d": t(
          "Qué incluye un recorrido web en 3D",
          "What a 3D web tour includes",
        ),
      };
      return (
        <div className="context">
          {target === "videos" && (
            <Action href={home + "#videos"}>
              {t(
                "Ver otros anuncios que produje con INGEN",
                "See more ads I produced with INGEN",
              )}
            </Action>
          )}
          {target === "3d" && (
            <Action href={en ? "/en/catedral" : "/catedral"}>
              {t("Recorrer la Catedral en 3D", "Explore the cathedral in 3D")}
            </Action>
          )}
          {id === "contratar" ? (
            <Action href={guidePath(lang, "ia") + "#ejemplo"}>
              {t(
                "Probar el cambio de dos a tres cajas",
                "Try changing an order from two boxes to three",
              )}
            </Action>
          ) : (
            <Action href={guidePath(lang, target)}>{labels[target]}</Action>
          )}
        </div>
      );
    }
    case "@plans":
      return (
        <Table
          caption={<PriceSources lang={lang} />}
          rows={[
            [
              t("Costo en MXN", "Cost in MXN"),
              <a key="yast" href={yast.url}>
                YAST Digital
              </a>,
              <a key="loto" href={loto.url}>
                Loto Creatives
              </a>,
            ],
            [
              t("Instalación", "Setup"),
              pesos(yast.setup),
              t("Desde ", "From ") + pesos(loto.setup),
            ],
            [
              t("Al mes", "Monthly"),
              pesos(yast.monthly),
              t("Desde ", "From ") + pesos(loto.monthly),
            ],
            [
              t("Primer año", "First year"),
              pesos(firstYear(yast)),
              t("Desde ", "From ") + pesos(firstYear(loto)),
            ],
            [
              t("Incluye", "Includes"),
              t(
                "Plan Esencial. Responde dudas, registra prospectos y pasa el chat al equipo.",
                "Esencial plan. Answers questions, captures leads and hands off to staff.",
              ),
              t(
                "Hasta 1,000 conversaciones con IA.",
                "Up to 1,000 AI conversations.",
              ),
            ],
            [
              t("Fuera del total", "Excluded"),
              t(
                "IVA y extras. Agendar citas requiere otro plan.",
                "VAT and extras. Appointment scheduling requires a different plan.",
              ),
              t(
                "IVA, mensajería y posibles excedentes.",
                "VAT, messaging and any overages.",
              ),
            ],
          ]}
        />
      );
    case "@hours":
      return (
        <p className="formula">
          {t(
            "Horas netas al mes = [casos al mes × (minutos de captura por caso − minutos de revisión por caso) − minutos extra de correcciones al mes] ÷ 60",
            "Net hours per month = [monthly cases × (entry minutes per case − review minutes per case) − extra correction minutes per month] ÷ 60",
          )}
        </p>
      );
    case "@options":
      return (
        <Table
          caption={t("Qué usar para atender citas", "Choosing a booking tool")}
          rows={
            en
              ? [
                  ["Option", "Task and access", "Risk"],
                  [
                    "Chatbot",
                    "Answer questions using current business hours.",
                    "Giving regular hours on a holiday.",
                  ],
                  [
                    "Booking link",
                    "Let customers pick a fixed slot from a live calendar.",
                    "Offering a slot that was just taken.",
                  ],
                  [
                    "AI agent",
                    "Reschedule by message. Read the calendar and write only after approval.",
                    "Losing the original booking before securing the new one.",
                  ],
                  [
                    "Shared app",
                    "Coordinate people and rooms with individual permissions.",
                    "Two staff members booking the same room.",
                  ],
                ]
              : [
                  ["Opción", "Tarea y acceso", "Riesgo"],
                  [
                    "Chatbot",
                    "Responder dudas con el horario vigente.",
                    "Dar el horario habitual en un día festivo.",
                  ],
                  [
                    "Enlace de reservas",
                    "Elegir una hora fija en la agenda actualizada.",
                    "Ofrecer una hora que acaba de ocuparse.",
                  ],
                  [
                    "Agente de IA",
                    "Mover una cita por mensaje. Lee la agenda y escribe tras la aprobación.",
                    "Perder la cita original antes de asegurar la nueva.",
                  ],
                  [
                    "App compartida",
                    "Coordinar personas y salas con permisos por usuario.",
                    "Que dos personas reserven la misma sala.",
                  ],
                ]
          }
        />
      );
    case "@budget":
      return <Calculator kind="budget" lang={lang} />;
    case "@rank":
      return <Calculator kind="rank" lang={lang} />;
    case "@unit":
      return <Calculator kind="unit" lang={lang} />;
    case "@calculator":
      return (
        <>
          <Calculator kind="calculator" lang={lang} />
          <div className="context">
            <Action href={guidePath(lang, "ia")}>
              {t("Conectar mi sistema actual", "Connect my existing system")}
            </Action>
            <Action href={quotePath(lang, "apps")}>
              {t(
                "Cotizar una app para pedidos",
                "Get a quote for an ordering app",
              )}
            </Action>
          </div>
        </>
      );
    case "@decision":
      return <Decision kind="decision" lang={lang} />;
    case "@routes":
      return <Decision kind="routes" lang={lang} />;
    case "@brief":
    case "@prompt": {
      const brief = text === "@brief",
        copy = brief ? post.brief : post.prompt;
      if (!copy) throw new Error("Missing template in " + id);
      return <Prompt lang={lang} text={copy} brief={brief} />;
    }
    case "@tasks":
      return (
        <Table
          rows={
            en
              ? [
                  ["Task", "First trial", "Human check"],
                  [
                    "Quotes",
                    "Extract dimensions from email.",
                    "Check units and price.",
                  ],
                  [
                    "Orders",
                    "Match nicknames to SKUs.",
                    "Resolve ambiguous matches.",
                  ],
                  [
                    "Bookings",
                    "Identify preferred hours.",
                    "Verify the real slot.",
                  ],
                  ["Support", "Group return reasons.", "Authorize refunds."],
                  [
                    "Collections",
                    "Use rules to draft overdue reminders.",
                    "Reconcile recent payments.",
                  ],
                ]
              : [
                  ["Tarea", "Primera prueba", "Control humano"],
                  [
                    "Cotizaciones",
                    "Extraer medidas de un correo.",
                    "Validar unidades y precio.",
                  ],
                  [
                    "Pedidos",
                    "Cruzar apodos con el catálogo.",
                    "Resolver coincidencias dudosas.",
                  ],
                  [
                    "Citas",
                    "Identificar horarios preferidos.",
                    "Confirmar el espacio real.",
                  ],
                  [
                    "Soporte",
                    "Agrupar motivos de devolución.",
                    "Autorizar reembolsos.",
                  ],
                  [
                    "Cobranza",
                    "Preparar recordatorios de saldos vencidos con reglas.",
                    "Conciliar pagos recientes.",
                  ],
                ]
          }
        />
      );
    case "@offers":
      return (
        <>
          <Table
            caption={<PriceSources lang={lang} />}
            rows={[
              [
                t("Proveedor", "Provider"),
                t("Entrega", "Deliverable"),
                t("Precio publicado", "Listed price"),
              ],
              [
                <a key="nieto" href={nieto.url}>
                  Jesús Nieto
                </a>,
                t(
                  "Un video vertical de hasta 60 s, edición y subtítulos.",
                  "One vertical video up to 60 s with editing and captions.",
                ),
                pesos(nieto.price) +
                  t(
                    " MXN. IVA por confirmar.",
                    " MXN. Check VAT with the provider.",
                  ),
              ],
              [
                <a key="pixelio" href={pixelio.url}>
                  Pixelio
                </a>,
                t(
                  "Diez videos de 10 a 15 s y dos rondas de ajustes.",
                  "Ten 10–15 s videos with two rounds of changes.",
                ),
                t("Desde ", "From ") +
                  pesos(pixelio.price) +
                  t(" MXN + IVA", " MXN + VAT"),
              ],
            ]}
          />
          <small>
            {t(
              "Pregunta a ambos proveedores por pauta, licencias y cambios adicionales.",
              "Ask both providers about ad spend, licenses and additional changes.",
            )}
          </small>
        </>
      );
    case "@scene":
      return (
        <>
          <Video lang={lang} />
          <small>
            {t(
              "Anuncio de archivo con personaje ficticio. Las condiciones comerciales en pantalla corresponden a esa campaña.",
              "Archive ad with a fictional presenter. The on-screen terms belong to that campaign.",
            )}
          </small>
        </>
      );
    case "@video":
      return <Video lang={lang} />;
    case "@script":
      return (
        <div className="script">
          {examples[lang].script.map(([time, line, note]) => (
            <div key={time}>
              <strong>{time} s</strong>
              <div>
                “{line}”<small>{note}</small>
              </div>
            </div>
          ))}
        </div>
      );
    case "@row":
      return (
        <>
          <Table
            rows={
              en
                ? [
                    ["Record", "Boxes", "Bags"],
                    ["Initial order M01", "2", "24"],
                    ["After confirming M02", "3", "36"],
                  ]
                : [
                    ["Registro", "Cajas", "Bolsas"],
                    ["Pedido inicial M01", "2", "24"],
                    ["Tras confirmar M02", "3", "36"],
                  ]
            }
          />
          <small>
            {t(
              "Un pedido, dos mensajes. La hoja descargable conserva los mensajes por separado. Esta tabla muestra la orden consolidada tras confirmar el cambio y antes de cualquier cancelación.",
              "One order, two messages. The download keeps each message. This table shows the revised order before any cancellation.",
            )}
          </small>
        </>
      );
    case "@download":
      return (
        <a
          className="textlink download"
          href={"/guides/worksheet-" + lang + ".tsv"}
          download
        >
          {t(
            "Descargar ejemplo para Excel (.tsv)",
            "Download Excel example (.tsv)",
          )}{" "}
          ↓
        </a>
      );
    case "@log":
      return (
        <a
          className="textlink download"
          href={"/guides/log-" + lang + ".tsv"}
          download
        >
          {t(
            "Descargar seguimiento semanal para Excel",
            "Download the weekly Excel log",
          )}{" "}
          ↓
        </a>
      );
    case "@formula":
      return (
        <pre className="formula">
          {t(
            '=SI(G2="borrador";SI(C2="CAF-12";D2*12;SI(C2="CAF-24";D2*24;"REVISAR"));"")',
            '=IF(G2="draft",IF(C2="CAF-12",D2*12,IF(C2="CAF-24",D2*24,"REVIEW")),"")',
          )}
        </pre>
      );
    case "@cases":
      return <Inbox cases={examples[lang].cases} lang={lang} />;
    case "@sample":
      return (
        <Action href={pagePath(lang, "menudigitales") + "#pedido"}>
          {t("Simular un pedido en La Leña", "Try the La Leña demo")}
        </Action>
      );
    case "@checklist":
      return <Checklist lang={lang} />;
    case "@rain":
      return (
        <figure className="rain">
          <Image
            src="/guides/san-juan-lluvia.webp"
            alt={t(
              "Puestos bajo la lluvia en el juego",
              "Stalls in the rain in the game",
            )}
            width={1280}
            height={720}
            unoptimized
          />
          <figcaption>
            {t(
              "El mercado de San Juan de Dios en el juego.",
              "San Juan de Dios market in the game.",
            )}
          </figcaption>
        </figure>
      );
    default:
      if (text.startsWith("@")) throw new Error("Unknown block " + text);
      return <Paragraph text={text} />;
  }
}

import Image from "next/image";
import {
  TbArrowDown,
  TbArrowRight,
  TbBrandAndroid,
  TbBrandApple,
  TbBrowser,
  TbChecks,
  TbChefHat,
  TbCircleCheck,
  TbDeviceGamepad2,
  TbDeviceMobile,
  TbInfoCircle,
  TbMinus,
  TbPlus,
  TbReceipt,
  TbRefresh,
} from "react-icons/tb";
import {
  CaseHeader,
  RobotStage,
  Contact,
  CaseFooter,
  CaseTitle,
  GalleryCopy,
} from "../CaseFrame";
import PixelPizza from "./PixelPizza";
import CaseRuntime from "./CaseRuntime";
import { screens } from "./gallery";
export default function MenuDigitales({ english }: { english: boolean }) {
  const t = (es: string, en: string) => (english ? en : es);
  const first = screens[0][english ? "en" : "es"];
  return (
    <div className="arcade menu-case">
      <CaseHeader project="menudigitales" english={english} />
      <main>
        <RobotStage
          english={english}
          phone={
            <Image
              src={screens[0].src}
              alt={t(
                "Menú de ejemplo de La Leña Pizzería",
                "Sample menu for La Leña Pizzería",
              )}
              width={780}
              height={1520}
              sizes="(max-width: 780px) 28vw, 210px"
              loading="eager"
            />
          }
          pickup={<PixelPizza />}
          parcel={
            <>
              <TbReceipt className="icon" aria-hidden="true" />
              <b>#1042</b>
            </>
          }
          project="menudigitales"
        />
        <article>
          <section id="home">
            <CaseTitle project="menudigitales" english={english} />
            <div className="role">Senior UI Engineer</div>
            <p className="intro">
              {t(
                "En equipo creamos una plataforma para que los restaurantes gestionen su menú y sus pedidos. Me encargué del diseño de las interfaces y del desarrollo frontend en web, iOS y Android.",
                "Our team built a platform for restaurants to manage menus and orders. I was responsible for UI design and frontend development across web, iOS and Android.",
              )}
            </p>
            <ul className="stack">
              <li>
                <TbBrowser className="icon" aria-hidden="true" />
                <b>Web</b> React · Next.js · TypeScript
              </li>
              <li>
                <TbBrandApple className="icon" aria-hidden="true" />
                <b>iOS</b> Swift · SwiftUI
              </li>
              <li>
                <TbBrandAndroid className="icon" aria-hidden="true" />
                <b>Android</b> Kotlin · Jetpack Compose
              </li>
            </ul>
            <div className="actions">
              <a className="button primary" href="#diseno">
                <span>{t("Ver mi trabajo", "See my work")}</span>
                <TbArrowDown className="icon" aria-hidden="true" />
              </a>
              <a className="button" href="#pedido">
                <TbDeviceGamepad2 className="icon" aria-hidden="true" />
                <span>{t("Probar la demo", "Try the demo")}</span>
              </a>
            </div>
            <a className="proof" href="#impacto">
              <span>
                {t(
                  "Un solo restaurante registró 642 pedidos en 30 días.",
                  "One restaurant recorded 642 orders in 30 days.",
                )}
              </span>
              <TbArrowDown className="icon" aria-hidden="true" />
            </a>
          </section>
          <section id="diseno">
            <h2>
              {t("Dos lados del mostrador", "Both sides of the counter")}
              <span>.</span>
            </h2>
            <p className="lead">
              {t(
                "Para quien va a comer, elegimos un menú web que se abre al escanear un QR, sin instalar nada. Para el equipo que atiende todos los días, desarrollamos un panel web y apps nativas.",
                "For diners, we chose a web menu that opens with a QR scan, with nothing to install. For staff who use it every day, we built a web dashboard and native apps.",
              )}
            </p>
            <div
              className="choices"
              role="group"
              aria-label={t("Vistas de MenúDigitales", "MenúDigitales screens")}
            >
              <button aria-controls="view-0" aria-pressed="true">
                {t("Menú QR", "QR menu")}
              </button>
              <button aria-controls="view-1" aria-pressed="false">
                {t("Gestión", "Management")}
              </button>
              <button aria-controls="view-2" aria-pressed="false">
                {t("Pedidos", "Orders")}
              </button>
            </div>
            <div className="gallery">
              <Image
                id="screen"
                loading="lazy"
                src={screens[0].src}
                alt={
                  t("Captura de ejemplo · ", "Sample screen · ") + first.title
                }
                width={780}
                height={1520}
                unoptimized
              />
              <GalleryCopy
                english={english}
                active={0}
                entries={screens.map((item) => ({
                  src: item.src,
                  ...item[english ? "en" : "es"],
                }))}
              />
            </div>
            <a className="visit" href="#pedido">
              <span>
                {t("Seguir un pedido con DZ-01", "Follow an order with DZ-01")}
              </span>
              <TbArrowDown className="icon" aria-hidden="true" />
            </a>
          </section>
          <section id="pedido">
            <h2>
              {t("Del menú a la cocina", "From menu to kitchen")}
              <span>.</span>
            </h2>
            <p className="lead">
              {t(
                "Prueba el recorrido que diseñé. Empiezas como comensal y, al enviar tu pedido, pasas al lado del restaurante.",
                "Try the flow I designed. Start as a diner, then switch to the restaurant’s view when you send the order.",
              )}
            </p>
            <div className="demo">
              <div className="route" aria-hidden="true">
                <span>
                  <TbDeviceMobile className="icon" aria-hidden="true" />
                  <span>{t("Cliente", "Customer")}</span>
                </span>
                <i></i>
                <TbArrowRight className="icon" aria-hidden="true" />
                <i></i>
                <span>
                  <TbChefHat className="icon" aria-hidden="true" />
                  <span>{t("Restaurante", "Restaurant")}</span>
                </span>
              </div>
              <div id="order"></div>
              <div className="footnote">
                <TbInfoCircle className="icon" aria-hidden="true" />
                <span>
                  {t(
                    "La Leña es una simulación. No se envía ningún pedido ni se realiza un cobro.",
                    "La Leña is a simulation. No order is sent and no payment is taken.",
                  )}
                </span>
              </div>
              <div className="sr" id="notice" role="status"></div>
            </div>
          </section>
          <section id="impacto">
            <h2>
              {t(
                "642 pedidos en un solo restaurante",
                "642 orders at one restaurant",
              )}
              <span>.</span>
            </h2>
            <p className="lead">
              {t(
                "Durante 30 días, uno de nuestros clientes recibió en promedio 21 pedidos al día a través de MenúDigitales. Estas son las cifras de ese restaurante.",
                "Over 30 days, one of our clients received an average of 21 orders a day through MenúDigitales. These are the figures for that restaurant.",
              )}
            </p>
            <dl>
              <div>
                <dt>{t("Pedidos en 30 días", "Orders in 30 days")}</dt>
                <dd>642</dd>
              </div>
              <div>
                <dt>{t("Ventas registradas", "Recorded sales")}</dt>
                <dd>
                  $149,530 <small>MXN</small>
                </dd>
              </div>
              <div>
                <dt>{t("Promedio por pedido", "Average order value")}</dt>
                <dd>
                  $232.91 <small>MXN</small>
                </dd>
              </div>
            </dl>
            <p className="source">
              {t(
                "Datos del panel de un solo cliente. La pizzería de la demo es ficticia.",
                "Data from a single client’s dashboard. The pizzeria in the demo is fictional.",
              )}
            </p>
            <a className="visit" href="#fin">
              <span>{t("Contactarme", "Get in touch")}</span>
              <TbArrowDown className="icon" aria-hidden="true" />
            </a>
          </section>
          <Contact english={english} project="menudigitales" />
        </article>
      </main>
      <CaseFooter english={english} project="menudigitales" />
      <div hidden aria-hidden="true" id="order-icons">
        <span data-icon="Receipt">
          <TbReceipt className="icon" aria-hidden="true" />
        </span>
        <span data-icon="ChefHat">
          <TbChefHat className="icon" aria-hidden="true" />
        </span>
        <span data-icon="CircleCheck">
          <TbCircleCheck className="icon" aria-hidden="true" />
        </span>
        <span data-icon="Minus">
          <TbMinus className="icon" aria-hidden="true" />
        </span>
        <span data-icon="Plus">
          <TbPlus className="icon" aria-hidden="true" />
        </span>
        <span data-icon="ArrowRight">
          <TbArrowRight className="icon" aria-hidden="true" />
        </span>
        <span data-icon="Checks">
          <TbChecks className="icon" aria-hidden="true" />
        </span>
        <span data-icon="ArrowDown">
          <TbArrowDown className="icon" aria-hidden="true" />
        </span>
        <span data-icon="Refresh">
          <TbRefresh className="icon" aria-hidden="true" />
        </span>
      </div>
      <CaseRuntime />
    </div>
  );
}

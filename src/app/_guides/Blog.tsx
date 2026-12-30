import Image from "next/image";
import type { Language } from "@/arcade/projects";
import {
  postIds,
  posts,
  articles,
  serviceIds,
  services,
  topicNames,
  guidePath,
  type PostId,
} from "./catalog";
import { Action, Label, Arrow } from "./Shared";
import { Archive } from "./Archive";
import { firstYear, loto, pesos, yast } from "./references";

function Cover({ id, lang }: { id: PostId; lang: Language }) {
  const en = lang === "en";
  const images = {
    "video-con-ia": ["/studio/videos/lupita-catalogo.jpg", 648, 1152],
    "642-pedidos": ["/work/menudigitales/portada.jpg", 1200, 675],
    "guadalajara-en-3d": ["/guides/enfrente-antes-ahora.jpg", 1280, 1440],
  } as const;
  if (
    id === "video-con-ia" ||
    id === "642-pedidos" ||
    id === "guadalajara-en-3d"
  ) {
    const [src, width, height] = images[id];
    return (
      <div className={"image " + id}>
        <Image
          src={src}
          width={width}
          height={height}
          sizes="(max-width: 650px) 90vw, 390px"
          alt={articles[id][lang].alt ?? ""}
        />
      </div>
    );
  }
  return (
    <div className={"image graphic " + id} aria-hidden="true">
      {id === "costos" && (
        <>
          <span>
            {en ? "Third-party prices · Year 1" : "Precios de terceros · Año 1"}
          </span>
          <b>
            <span>YAST</span> {pesos(firstYear(yast))}
          </b>
          <b>
            <span>Loto</span> {pesos(firstYear(loto))}
          </b>
          <small>
            {en ? "MXN before VAT and extras" : "MXN antes de IVA y extras"}
          </small>
        </>
      )}
      {id === "procesos" && (
        <div className="bars">
          {(en
            ? ["Orders", "Quotes", "Bookings"]
            : ["Pedidos", "Cotizaciones", "Citas"]
          ).map((name, i) => (
            <div key={name}>
              {name}
              <i style={{ width: [92, 66, 31][i] + "%" }} />
            </div>
          ))}
        </div>
      )}
      {id === "precio-video" &&
        ["mari-menu", "lupita-catalogo", "victoria-recepcion"].map((x) => (
          <Image
            key={x}
            src={"/studio/videos/" + x + ".jpg"}
            width={648}
            height={1152}
            sizes="(max-width: 650px) 30vw, 130px"
            alt=""
          />
        ))}
      {id === "contratar" && (
        <Image
          src="/studio/daniel-retrato.webp"
          width={1254}
          height={1254}
          sizes="(max-width: 650px) 90vw, 390px"
          alt=""
        />
      )}
      {id === "elegir" && (
        <>
          <span>{en ? "Make it 5 pm?" : "¿Mejor a las 5?"}</span>
          <Image
            unoptimized
            src="/experiments/dz.webp"
            width={420}
            height={420}
            alt=""
          />
        </>
      )}
      {id === "pedidos-con-ia" && (
        <>
          <span>{en ? "Make that three boxes." : "Mejor tres cajas."}</span>
          <b>CAF-12 &nbsp; × &nbsp; 3</b>
        </>
      )}
    </div>
  );
}

export function Blog({ lang }: { lang: Language }) {
  const en = lang === "en",
    topics = topicNames(lang);
  const title = (
    <div>
      <Label>{en ? "Daniel Zavala’s blog" : "Blog de Daniel Zavala"}</Label>
      <h1>{en ? "Applied AI for business" : "IA aplicada a negocios"}</h1>
    </div>
  );
  const items = postIds.map((id) => {
    const p = articles[id][lang],
      topic = posts[id].topic;
    const words = [
      p.title,
      p.deck,
      p.intro,
      p.seo,
      p.description,
      topics[topic],
      ...p.body,
      p.prompt,
      p.brief,
    ]
      .join(" ")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .split(/\s+/);
    return {
      id,
      topic,
      keywords: [...new Set(words)].join(" "),
      card: (
        <a href={guidePath(lang, id)}>
          <Cover id={id} lang={lang} />
          <div className="meta">{topics[topic]}</div>
          <h2>
            {p.title} <Arrow />
          </h2>
          <p>{p.deck}</p>
        </a>
      ),
    };
  });
  return (
    <>
      <Archive title={title} lang={lang} topics={topics} items={items} />
      <section id="servicios" className="wrap services">
        <h2>{en ? "Work with me" : "Trabaja conmigo"}</h2>
        {serviceIds.map((id) => (
          <Action key={id} href={guidePath(lang, id)}>
            {services[id][lang].title}
          </Action>
        ))}
      </section>
    </>
  );
}

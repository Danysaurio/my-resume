"use client";

import Image from "next/image";
import { getWork, WorkItem } from "./Values";
import { useTranslation } from "@/context/LanguageContext";
import { RobotSlot, StepLabel } from "@/components/Robot/Robot";

interface WorkProps {
  id: string;
}

const Work = ({ id }: WorkProps) => {
  const { t } = useTranslation();
  const items = getWork(t);
  const featured = items.find((i) => i.featured);
  const rest = items.filter((i) => !i.featured);

  const renderShot = (item: WorkItem) => {
    const dot = "w-2 h-2";
    return (
      <div
        className={`rounded-lg overflow-hidden border border-white/10 ${
          item.featured ? "shadow-2xl" : ""
        }`}
      >
        <div className="flex items-center gap-1.5 px-3 py-2 bg-[#0b1a33]">
          <span className={`${dot} rounded-full bg-white/20`} />
          <span className={`${dot} rounded-full bg-white/20`} />
          <span className={`${dot} rounded-full bg-white/20`} />
          <span className="ml-3 text-xs text-gray-500">{item.host}</span>
        </div>
        <Image
          src={item.img}
          alt={`${item.title} website`}
          width={1400}
          height={875}
          sizes={
            item.featured
              ? "(min-width: 768px) 55vw, 100vw"
              : "(min-width: 768px) 28vw, (min-width: 640px) 50vw, 100vw"
          }
          className={`w-full ${
            item.featured ? "aspect-[16/9]" : "aspect-[16/10]"
          } object-cover object-top`}
        />
      </div>
    );
  };

  const renderStack = (item: WorkItem, mb: string) => (
    <ul className={`flex flex-wrap gap-2 ${mb}`}>
      {item.stack.map((s) => (
        <li
          key={s}
          className="text-xs px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-gray-300"
        >
          {s}
        </li>
      ))}
    </ul>
  );

  return (
    <section id={id} className="flex items-center min-h-screen py-16 sm:py-20">
      <div className="container mx-auto">
        <div className="grid grid-cols-5 gap-4 px-5 sm:px-0 items-start">
          <div className="md:col-span-3 col-span-5">
            <div className="mb-8 text-center md:text-left">
              <StepLabel index={2} />
              <h2 className="accent-serif text-3xl md:text-5xl mb-2">
                {t("work.heading")}
              </h2>
              <p className="text-gray-400 text-sm md:text-base">
                {t("work.tagline")}
              </p>
            </div>

            {featured && (
              <article data-robot-project={featured.host} className="group rounded-2xl bg-white/5 border border-white/10 overflow-hidden hover:border-[#FFF170]/30 transition-all duration-300 mb-5">
                <div className="bg-black/20 p-4">{renderShot(featured)}</div>
                <div className="p-6 grid sm:grid-cols-5 gap-5 items-start">
                  <div className="sm:col-span-3">
                    <span className="text-xs font-semibold uppercase tracking-widest text-gray-500 mb-2 block">
                      {featured.label}
                    </span>
                    <h3 className="text-2xl font-semibold mb-2">
                      {featured.title}
                    </h3>
                    <p className="text-sm text-gray-300 leading-relaxed mb-4">
                      {featured.desc}
                    </p>
                    {renderStack(featured, "")}
                  </div>
                  <div className="sm:col-span-2 flex flex-col gap-3">
                    {featured.stats?.map((s) => (
                      <div
                        key={s.label}
                        className="rounded-xl bg-white/5 border border-white/10 px-3 py-2"
                      >
                        <span className="block text-lg font-bold text-[#FFF170]">
                          {s.value}
                        </span>
                        <span className="text-xs text-gray-400">{s.label}</span>
                      </div>
                    ))}
                    <a
                      href={featured.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex justify-center px-4 py-2.5 rounded-xl bg-[#FFF170] text-[#002345] text-sm font-semibold hover:bg-[#fff59a] transition-colors"
                    >
                      {t("work.liveBtn")} <span aria-hidden="true">↗</span>
                    </a>
                  </div>
                </div>
              </article>
            )}

            <div className="grid sm:grid-cols-2 gap-5">
              {rest.map((item) => (
                <article
                  key={item.url}
                  data-robot-project={item.host}
                  className="group rounded-2xl bg-white/5 border border-white/10 overflow-hidden hover:border-[#FFF170]/30 hover:-translate-y-1 transition-all duration-300 flex flex-col"
                >
                  <div className="bg-black/20 p-3">{renderShot(item)}</div>
                  <div className="p-5 flex flex-col flex-1">
                    <span className="text-xs font-semibold uppercase tracking-widest text-gray-500 mb-2">
                      {item.label}
                    </span>
                    <h3 className="text-lg font-semibold mb-2">{item.title}</h3>
                    <p className="text-sm text-gray-300 leading-relaxed mb-4">
                      {item.desc}
                    </p>
                    {renderStack(item, "mb-4")}
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-auto text-sm font-medium text-[#FFF170]/80 hover:text-[#FFF170]"
                    >
                      {t("work.liveBtn")} <span aria-hidden="true">↗</span>
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </div>
          <RobotSlot />
        </div>
      </div>
    </section>
  );
};

export default Work;

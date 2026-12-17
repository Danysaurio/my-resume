"use client";

import ServiceElement from "./ServiceElement";
import { getServices } from "./Values";
import { useTranslation } from "@/context/LanguageContext";
import { RobotSlot, StepLabel } from "@/components/Robot/Robot";

interface ServicesProps {
  id: string;
}

const Services = ({ id }: ServicesProps) => {
  const { t } = useTranslation();
  const servicesElements = getServices(t);

  return (
    <section id={id} className="flex items-center bg-[#001c39] py-10">
      <div className="container mx-auto">
        <div className="grid grid-cols-5 gap-4">
          <div className="md:col-span-3 col-span-5 lg:h-screen md:h-auto flex items-center">
            <div className="text-center md:text-left px-5 sm:py-0">
              <StepLabel index={1} />
              <h2 className="accent-serif lg:text-5xl md:text-5xl text-3xl mb-2">
                {t("services.heading")}
              </h2>
              <p className="text-gray-400 mb-10 text-sm md:text-base">
                {t("services.tagline")}
              </p>
              <div className="grid md:grid-cols-2 gap-5 grid-cols-1">
                {servicesElements.map((el, i) => (
                  <ServiceElement key={"sItem-" + i} {...el} index={i} />
                ))}
              </div>
            </div>
          </div>
          <RobotSlot />
        </div>
      </div>
    </section>
  );
};

export default Services;

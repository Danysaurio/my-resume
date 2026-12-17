"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import styles from "./styles.module.scss";
import Typing from "./Typing";
import { useTranslation } from "@/context/LanguageContext";
import { HERO_SLOT_ID } from "@/components/Robot/Robot";

/**
 * The hero is the drawing board: the page's one robot starts here as a big
 * blueprint (it sits in #robot-hero-slot) and flies to its column on scroll.
 */
const Banner = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const { t } = useTranslation();

  const textY = useTransform(scrollYProgress, [0, 1], [0, 160]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
  const hintOpacity = useTransform(scrollYProgress, [0, 0.15], [1, 0]);

  return (
    <section
      id="home"
      ref={sectionRef}
      className={`relative w-full min-h-screen flex items-center overflow-hidden blueprint-grid ${styles.banner}`}
    >
      <div className="container mx-auto grid grid-cols-1 md:grid-cols-5 gap-6 md:gap-4 items-center px-6 sm:px-0 pt-20 pb-24 md:py-0">
        <motion.div
          className="md:col-span-3 order-2 md:order-1 text-center md:text-left z-10"
          style={{ y: textY, opacity: textOpacity }}
        >
          <p className="display inline-block text-xs tracking-[0.18em] uppercase text-[#7fa6e0] border border-[#7fa6e0]/40 rounded px-3 py-1.5">
            {t("banner.stamp")}
          </p>
          <h1 className="font-bold uppercase xl:text-7xl md:text-5xl sm:text-4xl text-3xl mt-5 mb-3">
            Daniel Zavala
          </h1>
          <h2 className="accent-serif text-xl sm:text-2xl md:text-3xl">
            {t("banner.role")}
            <span aria-hidden="true">&nbsp;·&nbsp;</span>
            <b className={styles.subTitleBold}>
              <Typing />
            </b>
          </h2>
          <p className="mt-4 max-w-xl mx-auto md:mx-0 text-base md:text-lg text-white/75 text-balance">
            {t("banner.tagline")}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start mt-8">
            <a href="#work" className={styles.ctaPrimary}>
              {t("banner.workBtn")}
            </a>
            <a href="#contact" className={styles.ctaSecondary}>
              {t("banner.contactBtn")}
            </a>
          </div>
        </motion.div>

        {/* empty on purpose: the fixed robot layer draws the blueprint over this box */}
        <div
          id={HERO_SLOT_ID}
          aria-hidden="true"
          className="order-1 md:order-2 md:col-span-2 mx-auto w-[min(56vw,40vh)] md:w-[min(100%,58vh)] aspect-[308.63/396.66]"
        />
      </div>

      <motion.p
        aria-hidden="true"
        style={{ opacity: hintOpacity }}
        className="display hidden md:block absolute bottom-6 left-1/2 -translate-x-1/2 text-xs tracking-[0.2em] uppercase text-[#7fa6e0] motion-safe:animate-[hint-drift_2s_ease-in-out_infinite]"
      >
        {t("robot.scroll")}
      </motion.p>
    </section>
  );
};

export default Banner;

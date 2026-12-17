"use client";

import { ReactTyped } from "react-typed";
import { useTranslation } from "@/context/LanguageContext";

const Typing = () => {
  const { t } = useTranslation();
  const textLines: string[] = t("banner.typing");
  // starts once the hero blueprint has printed, types the list once and rests on the last word
  return <ReactTyped backSpeed={60} startDelay={2400} backDelay={900} strings={textLines} typeSpeed={70} />;
};

export default Typing;

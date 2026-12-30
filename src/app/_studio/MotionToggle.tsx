"use client";

import { useEffect, useRef } from "react";
import { TbPlayerPause, TbPlayerPlay } from "react-icons/tb";
import type copy from "@/arcade/content.json";
import { installMotion } from "./motion";

export default function MotionToggle({
  labels,
}: {
  labels: typeof copy.es.studio.motion;
}) {
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => installMotion(button.current!, labels), [labels]);
  return (
    <button type="button" className="motion-key" ref={button}>
      <TbPlayerPause size={16} aria-hidden="true" />
      <TbPlayerPlay size={16} aria-hidden="true" />
      <span>{labels.pause}</span>
    </button>
  );
}

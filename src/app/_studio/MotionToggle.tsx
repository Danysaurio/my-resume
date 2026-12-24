"use client";

import { useEffect, useRef } from "react";
import { TbPlayerPauseFilled, TbPlayerPlayFilled } from "react-icons/tb";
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
    <button
      type="button"
      className="motion-key"
      ref={button}
      aria-label={labels.pause}
    >
      <TbPlayerPauseFilled size={16} aria-hidden="true" />
      <TbPlayerPlayFilled size={16} aria-hidden="true" />
    </button>
  );
}

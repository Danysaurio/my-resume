"use client";

import { useEffect } from "react";
import type { ExperimentPage } from "@/arcade/projects";

// The portfolio opens each experience as a new document. Attach its controls
// only after hydration and let the selected demo load its own WebGL scene.
export default function ExperimentRuntime({ page }: { page: ExperimentPage }) {
  useEffect(() => {
    if (page === "victoria") void import("./victoria/controls.js");
    else void import("./collection.js");
  }, [page]);
  return null;
}

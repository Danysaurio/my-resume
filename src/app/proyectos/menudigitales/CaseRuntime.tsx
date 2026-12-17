"use client";

import { loadPlayer } from "@/arcade/loadPlayer";
import { useEffect } from "react";

export default function CaseRuntime() {
  useEffect(() => {
    void import("./engine.js").then(loadPlayer);
  }, []);

  return null;
}

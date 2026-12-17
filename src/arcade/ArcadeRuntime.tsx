"use client";

import { loadPlayer } from "@/arcade/loadPlayer";
import { useEffect } from "react";

export default function Arcade() {
  useEffect(() => {
    // Bind the controls and SVG first. Load WebGL independently of the initial page.
    void import("./arcade.js").then(loadPlayer);
  }, []);

  return null;
}

"use client";

import { loadPlayer } from "@/arcade/loadPlayer";
import { useEffect } from "react";

export default function Arcade() {
  useEffect(() => {
    // Bind controls before the renderer announces its first frame.
    void import("./arcade.js").then(loadPlayer);
  }, []);

  return null;
}

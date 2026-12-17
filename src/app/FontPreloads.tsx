"use client";

import { preload } from "react-dom";

export default function FontPreloads() {
  for (const font of ["inter", "space"]) {
    preload("/arcade/" + font + "-ui.woff2", {
      as: "font",
      type: "font/woff2",
      crossOrigin: "anonymous",
    });
  }
  return null;
}

"use client";

import { useEffect, useRef, useState } from "react";
import { TbMenu2, TbX } from "react-icons/tb";

export default function MenuToggle({ english }: { english: boolean }) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const toggle = button.current!;
    const nav = toggle.closest("nav")!;
    const wide = matchMedia("(min-width:1001px)");
    const close = () => setOpen(false);
    const onClick = (e: MouseEvent) => {
      if (!toggle.contains(e.target as Node)) close();
    };
    const onFocus = (e: FocusEvent) => {
      if (!nav.contains(e.target as Node)) close();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
        toggle.focus();
      }
    };
    nav
      .querySelector<HTMLAnchorElement>(".links a")
      ?.focus({ preventScroll: true });
    document.addEventListener("click", onClick);
    document.addEventListener("focusin", onFocus);
    document.addEventListener("keydown", onKey);
    wide.addEventListener("change", close);
    window.addEventListener("pageshow", close);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("focusin", onFocus);
      document.removeEventListener("keydown", onKey);
      wide.removeEventListener("change", close);
      window.removeEventListener("pageshow", close);
    };
  }, [open]);
  return (
    <button
      ref={button}
      type="button"
      className="hamburger"
      aria-label={
        english
          ? open
            ? "Close menu"
            : "Open menu"
          : open
            ? "Cerrar menú"
            : "Abrir menú"
      }
      aria-expanded={open}
      aria-controls="nav-items"
      onClick={() => setOpen((v) => !v)}
    >
      <TbMenu2 aria-hidden="true" />
      <TbX aria-hidden="true" />
    </button>
  );
}

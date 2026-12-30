"use client";
import { useEffect, useRef, type ReactNode } from "react";

export default function MenuBar({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const nav = ref.current!;
    const listeners = new AbortController();
    const { signal } = listeners;
    const openPanel = () => nav.querySelector<HTMLElement>(":popover-open");
    const close = () => openPanel()?.hidePopover();
    const triggers = Array.from(
      nav.querySelectorAll<HTMLButtonElement>("button[popovertarget]"),
    );

    // Desktop More and the compact menu share one panel and one motion control.
    for (const panel of nav.querySelectorAll<HTMLElement>("[popover]")) {
      const buttons = triggers.filter((b) => b.popoverTargetElement === panel);
      panel.addEventListener(
        "beforetoggle",
        (event) => {
          const opening = event.newState === "open";
          const trigger = buttons.find((b) => b.offsetWidth);
          for (const button of buttons)
            button.setAttribute(
              "aria-expanded",
              String(opening && button === trigger),
            );
          if (!opening) {
            const details = panel.querySelector("details");
            if (details) details.open = false;
            return;
          }
          if (trigger) {
            const rect = trigger.getBoundingClientRect();
            panel.style.setProperty(
              "--menu-top",
              Math.max(8, rect.bottom + 10) + "px",
            );
            panel.style.setProperty("--menu-left", rect.left - 18 + "px");
          }
          panel.scrollTop = 0;
        },
        { signal },
      );
    }

    nav.addEventListener(
      "keydown",
      (event) => {
        const target = event.target;
        if (event.key !== "ArrowDown" || !(target instanceof HTMLButtonElement))
          return;
        const panel = target.popoverTargetElement;
        if (!panel) return;
        event.preventDefault();
        if (!panel.matches(":popover-open")) target.click();
        Array.from(panel.querySelectorAll<HTMLElement>("summary,a"))
          .find((el) => el.offsetWidth)
          ?.focus();
      },
      { signal },
    );
    nav.addEventListener(
      "click",
      (event) => {
        if (event.target instanceof Element && event.target.closest("a"))
          close();
      },
      { signal },
    );
    document.addEventListener(
      "focusin",
      (event) => {
        const panel = openPanel();
        if (
          !panel ||
          !(event.target instanceof Element) ||
          panel.contains(event.target)
        )
          return;
        if (
          event.target instanceof HTMLButtonElement &&
          event.target.popoverTargetElement === panel
        )
          return;
        close();
      },
      { signal },
    );
    window.addEventListener("scroll", close, { passive: true, signal });
    window.addEventListener("resize", close, { signal });
    return () => listeners.abort();
  }, []);
  return (
    <nav ref={ref} aria-label={label}>
      {children}
    </nav>
  );
}

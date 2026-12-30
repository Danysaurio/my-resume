// Shared by the Next.js layouts and the standalone 3D experiences.
(() => {
  if (window.top !== window || location.origin !== "https://www.danizavala.com")
    return;

  const googleId = "G-4CWMKYHGMS";
  const clarityId = "zzoxgmqsda";
  const key = "dz:analytics:v1";
  const english = document.documentElement.lang === "en";
  const settings = document.querySelector("[data-privacy]");
  if (!settings || settings.shadowRoot) return;

  function readChoice() {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function load(url) {
    const script = document.createElement("script");
    script.async = true;
    // Both entry scripts support CORS. Let browsers report the source of errors.
    script.crossOrigin = "anonymous";
    script.src = url;
    document.head.append(script);
  }

  // Only known services and portfolio slugs may become dimensions. Never
  // forward free text, mail links, video titles or arbitrary fragments.
  const services = new Map([
    ["web", "website"],
    ["3d", "tour_3d"],
    ["apps", "app"],
    ["ia", "automation"],
    ["videos", "ai_video"],
  ]);
  const projects = new Map([
    ["catedral", "tour_3d"],
    ["menudigitales", "app"],
    ["denticita", "app"],
    ["merkurio", "app"],
    ["vicoria", "website"],
    ["ingen", "website"],
    ["victoria", "interactive"],
    ["laguna", "interactive"],
    ["mari-menu", "ai_video"],
    ["victoria-recepcion", "ai_video"],
    ["lupita-catalogo", "ai_video"],
  ]);

  const home = ["/", "/en"].includes(location.pathname);
  const guideRoutes = new Map(
    JSON.parse(document.currentScript?.dataset.guideRoutes || "[]"),
  );
  const guide = guideRoutes.get(location.pathname);
  const cv = /\/cv$/.test(location.pathname);
  const current = location.pathname.split("/").pop();
  function topic(hash) {
    const id = hash.startsWith("#contact-") ? hash.slice(9) : "";
    return services.has(id) || projects.has(id) ? id : "";
  }
  const brief = document.querySelector("#contact #brief");
  // The form owns its entry point, including history navigation. A blank
  // topic is an explicit generic request, not the previous project.
  function context() {
    if (!home) return current;
    return brief?.dataset.topic ?? topic(location.hash);
  }
  const controls = brief?.querySelector("ol");
  let observer;
  let viewed;
  let contactVisible = false;
  const played = new WeakSet();

  function record(name, stage, subject, placement, channel, quoteFields) {
    if (choice !== "yes") return;
    const fields = {
      funnel_stage: stage,
      ...(guide ? { guide_id: guide } : {}),
      ...(home && referringGuide ? { guide_id: referringGuide } : {}),
      service_name: services.get(subject) || projects.get(subject) || "general",
      project_name: projects.has(subject) ? subject : "none",
      cta_location: placement,
      ...quoteFields,
    };
    if (channel) fields.contact_method = channel;
    window.gtag("event", name, fields);
    if (!allowReplay) return;
    for (const [key, value] of Object.entries(fields))
      window.clarity("set", key, value);
    window.clarity("event", name);
  }

  function contactView() {
    const subject = context();
    if (document.hidden || viewed === subject) return;
    viewed = subject;
    record("contact_view", "contact_view", subject, "contact");
  }

  function placement(el) {
    if (el.closest("footer")) return "footer";
    if (el.closest("#contact")) return cv ? "cv" : "contact";
    if (el.closest("#servicios")) return "services";
    if (el.closest("#videos"))
      return el.closest("dialog") ? "video_player" : "videos";
    if (el.closest("#work")) return "portfolio";
    if (
      el.closest("#experimentos") ||
      current === "experiments" ||
      current === "experimentacion"
    )
      return "experiments";
    if (el.closest("header")) return "header";
    if (guide) return services.has(guide) ? "service_page" : "blog";
    if (home) return "hero";
    return cv ? "cv" : "project";
  }

  function trackClick(event) {
    const el = event.target.closest?.("a[href],button");
    if (!el) return;
    const email = el.protocol === "mailto:";
    // Strict masking alone still captures mailto URLs. Leave the native action intact.
    if (email) event.stopPropagation();
    if (event.type !== "click") return;
    const place = placement(el);
    let channel;
    if (email) channel = "email";
    else if (el.matches("#contact button.copy")) channel = "email_copy";
    else if (el.hostname === "www.instagram.com") channel = "instagram";
    else if (el.hostname === "www.linkedin.com") channel = "linkedin";
    if (channel) {
      const commercial = home && place === "contact";
      if (commercial) contactView();
      record(
        channel + "_click",
        commercial
          ? "contact_click"
          : cv || email || channel === "email_copy"
            ? "career"
            : "social",
        place === "contact" ? context() : current,
        place,
        channel,
      );
      return;
    }
    if (el.matches("#work .switch")) {
      if (el.getAttribute("aria-pressed") !== "true")
        record(
          "project_select",
          "explore",
          el.getAttribute("aria-controls"),
          place,
        );
      return;
    }
    if (current === "catedral" && el.matches("nav button")) {
      record("tour_interaction", "explore", current, "tour");
      return;
    }
    if (el.origin !== location.origin) return;
    const destination = guideRoutes.get(el.pathname);
    if (services.has(destination)) {
      record("service_select", "service", destination, place);
      return;
    }
    if (el.matches(".offer, .film-offer")) {
      record("service_select", "service", el.dataset.service, place);
    }
    if (el.hash === "#contact" || el.hash.startsWith("#contact-")) {
      if (!home && !guide && !el.matches(".tour-quote, .client-close")) return;
      const subject =
        topic(el.hash) || el.dataset.service || (home ? "" : current);
      const isTour = el.matches(".tour-quote");
      // Keep generic navigation distinct from an explicit quote request.
      const similar =
        (guide && !!topic(el.hash)) ||
        el.matches(".similar, .clip-quote, .client-close");
      record(
        isTour ? "tour_quote_click" : similar ? "quote_click" : "contact_open",
        "inquiry",
        subject,
        isTour ? "tour" : place,
      );
      return;
    }
    const slug =
      el.hash === "#laguna" ? "laguna" : el.pathname.split("/").pop();
    if (projects.has(slug) && !cv && slug !== current)
      record("project_open", "explore", slug, place);
  }

  function trackVideo(event) {
    const video = event.target;
    if (!video.matches?.("#videos video") || played.has(video)) return;
    played.add(video);
    record("sample_play", "explore", video.dataset.sample, "video_player");
  }

  // Views can repeat when a visitor goes back. Use users per step for the
  // funnel and event counts for retries. Never read text inputs or the preview.
  const stepNames = new Map([
    ["1", "project"],
    ["2", "details"],
    ["3", "review"],
  ]);
  const errorFields = new Set([
    "service",
    "goal",
    "scope",
    "when",
    "budget",
    "person",
    "email",
  ]);
  let stepObserver;
  let lastStep;
  let lastTopic;
  let started = false;

  function quoteEvent(name, stage, field, channel) {
    const step = stepNames.get(brief.dataset.step);
    if (!step) return;
    const service = brief.querySelector('input[name="service"]:checked')?.value;
    const fields = { form_step: step };
    if (services.has(service)) fields.service_name = services.get(service);
    if (errorFields.has(field)) fields.error_field = field;
    record(name, stage, context(), "quote_form", channel, fields);
  }

  function viewStep() {
    if (!brief || document.hidden) return;
    const step = stepNames.get(brief.dataset.step);
    const entry = context();
    if (entry !== lastTopic) {
      lastTopic = entry;
      lastStep = undefined;
      started = false;
    }
    if (!step || step === lastStep) return;
    lastStep = step;
    quoteEvent("quote_" + step + "_view", "quote_view");
  }

  function startQuote() {
    contactView();
    viewStep();
    if (started) return;
    started = true;
    quoteEvent("quote_start", "quote_start");
  }

  function trackQuote(event) {
    if (!brief || !event.detail || document.hidden) return;
    const { action, field } = event.detail;
    const step = stepNames.get(brief.dataset.step);
    if (!step) return;
    startQuote();
    switch (action) {
      case "service":
        quoteEvent("quote_service_select", "quote_input");
        break;
      case "complete":
        if (step !== "review")
          quoteEvent("quote_" + step + "_complete", "quote_complete");
        break;
      case "error":
        if (errorFields.has(field))
          quoteEvent("quote_validation_error", "quote_error", field);
        break;
      case "back":
        quoteEvent("quote_back", "quote_edit");
        break;
      case "edit":
        quoteEvent("quote_edit", "quote_edit");
        break;
      case "copy":
        quoteEvent("quote_copy", "quote_copy");
        break;
      case "whatsapp":
        if (step === "review")
          quoteEvent("whatsapp_click", "contact_click", null, "whatsapp");
        break;
    }
  }

  function checkContact() {
    if (!contactVisible) return;
    contactView();
    viewStep();
  }
  function observeJourney() {
    if (!home || !controls) return;
    // Observe step transitions even when the progress indicator stays in view.
    brief.addEventListener("input", startQuote);
    document.addEventListener("dz:quote", trackQuote);
    stepObserver = new MutationObserver(checkContact);
    stepObserver.observe(brief, {
      attributes: true,
      attributeFilter: ["data-step", "data-topic"],
    });
    if (!window.IntersectionObserver) return;
    document.addEventListener("visibilitychange", checkContact);
    observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        contactVisible = entry.isIntersecting && entry.intersectionRatio >= 0.5;
        checkContact();
      },
      { threshold: 0.5 },
    );
    observer.observe(controls);
  }

  // Only links from the public campaign catalogue can be attributed.
  // Never let free text reach SDKs that read location.href independently.
  const campaigns = {
    utm_source:
      /^(instagram|ig|tiktok|threads|linkedin|youtube|github|facebook|google|chatgpt\.com|perplexity\.ai|verificacion)$/,
    utm_medium: /^(social|organic|referral|bio|qa)$/,
    utm_campaign: /^(perfil|catedral_3d|cv|web|apps|videos|automatizacion)$/,
    utm_content:
      /^(reel|story|post|bio)_(catedral|perfil|cv|web|apps|videos|automatizacion)_[0-9]{1,3}$/,
  };
  function publicPage(url) {
    const page = new URL(url.pathname, url.origin);
    const query = new URLSearchParams(url.search);
    for (const [name, pattern] of Object.entries(campaigns)) {
      const value = query.get(name)?.toLowerCase();
      if (value && pattern.test(value)) page.searchParams.set(name, value);
    }
    // These are viewer controls, not campaign parameters. Flags are presence-only.
    if (/^\/(?:en\/)?catedral$/.test(url.pathname)) {
      for (const flag of ["calma", "foto"]) {
        if (query.has(flag)) page.searchParams.set(flag, "");
      }
      const view = query.get("vista");
      if (view && /^[0-4]$/.test(view)) page.searchParams.set("vista", view);
    }
    return page;
  }

  // Clarity reads the original document.referrer, which replaceState cannot
  // sanitize. Skip replay on this document if it could expose a private URL.
  const referrer = document.referrer ? new URL(document.referrer) : null;
  const referringGuide =
    referrer?.origin === location.origin
      ? guideRoutes.get(referrer.pathname)
      : undefined;
  const allowReplay =
    !referrer ||
    (referrer.origin === location.origin
      ? publicPage(referrer).href === referrer.href &&
        (referringGuide !== undefined ||
          /^\/(?:en\/?|(?:en\/)?(?:cv|catedral|experiments|victoria)|experimentacion|(?:en\/projects|proyectos)\/(?:menudigitales|denticita|merkurio|vicoria|ingen)|(?:experimentacion|en\/experiments)\/victoria)?$/.test(
            referrer.pathname,
          ))
      : referrer.href === referrer.origin + "/");

  function cleanLocation() {
    const page = publicPage(location);
    const fragment = location.hash.slice(1);
    const known =
      topic(location.hash) ||
      (fragment && document.getElementById(fragment)) ||
      ["catedral", "laguna", "victoria", "robot", "dz-01"].includes(fragment);
    const safeURL = page.href + (known ? location.hash : "");
    if (location.href !== safeURL) {
      try {
        history.replaceState(history.state, "", safeURL);
      } catch {
        return null;
      }
      if (location.href !== safeURL) return null;
    }
    return page.href;
  }

  let initialized = false;
  function start() {
    const page = cleanLocation();
    if (!page) return;
    window["ga-disable-" + googleId] = false;
    if (!initialized) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () {
        window.dataLayer.push(arguments);
      };
      window.gtag("consent", "default", {
        analytics_storage: "granted",
        ad_storage: "denied",
        ad_user_data: "denied",
        ad_personalization: "denied",
      });
      window.gtag("js", new Date());
      window.gtag("config", googleId, {
        page_location: page,
        page_referrer: referrer
          ? referrer.origin + (allowReplay ? referrer.pathname : "/")
          : "",
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
      });
      load("https://www.googletagmanager.com/gtag/js?id=" + googleId);

      if (allowReplay) {
        window.clarity = function () {
          (window.clarity.q = window.clarity.q || []).push(arguments);
        };
        window.clarity("consentv2", {
          ad_Storage: "denied",
          analytics_Storage: "granted",
        });
        load("https://www.clarity.ms/tag/" + clarityId);
      }
      initialized = true;
      if (guide) {
        record(
          services.has(guide) ? "service_view" : "blog_view",
          "explore",
          guide,
          services.has(guide) ? "service_page" : "blog",
        );
      }
      if (projects.has(current))
        record("project_view", "project", current, "project");
    } else {
      window.gtag("consent", "update", { analytics_storage: "granted" });
      if (allowReplay) {
        window.clarity("start");
        window.clarity("consentv2", {
          ad_Storage: "denied",
          analytics_Storage: "granted",
        });
      }
    }

    window.addEventListener("click", trackClick, true);
    window.addEventListener("contextmenu", trackClick, true);
    document.addEventListener("playing", trackVideo, true);
    observeJourney();
  }

  function revoke() {
    if (!initialized) return;
    window.removeEventListener("click", trackClick, true);
    window.removeEventListener("contextmenu", trackClick, true);
    document.removeEventListener("playing", trackVideo, true);
    document.removeEventListener("visibilitychange", checkContact);
    observer?.disconnect();
    stepObserver?.disconnect();
    brief?.removeEventListener("input", startQuote);
    document.removeEventListener("dz:quote", trackQuote);
    window["ga-disable-" + googleId] = true;
    window.gtag("consent", "update", { analytics_storage: "denied" });
    // Stop replay completely. Cookie denial alone can restart Clarity in
    // cookieless mode. Keep the document and its in-memory draft intact.
    if (allowReplay) window.clarity("stop");
    contactVisible = false;
    for (const pair of document.cookie.split(";")) {
      const name = pair.trim().split("=")[0];
      if (!["_ga", "_ga_" + googleId.slice(2), "_clck", "_clsk"].includes(name))
        continue;
      for (const scope of ["", "; Domain=danizavala.com"]) {
        document.cookie = name + "=; Max-Age=0; Path=/" + scope;
      }
    }
  }

  const root = settings.attachShadow({ mode: "open" });
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = english ? "Privacy" : "Privacidad";
  button.style.cssText =
    "font:inherit;background:none;color:inherit;border:0;cursor:pointer;text-decoration:underline;text-underline-offset:3px;padding:4px 6px;min-height:24px";
  root.append(button);

  // Isolate the notice from the global button and game overlay styles.
  const host = document.createElement("div");
  const panel = host.attachShadow({ mode: "open" });
  panel.innerHTML = `
    <style>
      :host{all:initial;position:fixed;z-index:2147483646;left:max(12px,env(safe-area-inset-left));bottom:max(12px,env(safe-area-inset-bottom));font:14px system-ui;color:#f1f7ff;width:min(420px,100vw - 24px,var(--room-x,420px));pointer-events:auto}
      :host([data-top]){top:max(12px,env(safe-area-inset-top));bottom:auto}
      :host([data-right]){right:max(12px,env(safe-area-inset-right));left:auto}
      section{box-sizing:border-box;border:1px solid #416384;border-radius:16px;background:#062f56;box-shadow:0 12px 36px #00152d66;padding:20px;max-height:85dvh;overflow:auto}
      h2{font-size:19px;margin:0;letter-spacing:-.4px}span{color:#fff171}
      p{color:#d4e5f5;line-height:1.5;margin:8px 0 16px}div{display:flex;flex-wrap:wrap;gap:10px}
      button{font:600 15px system-ui;min-height:44px;flex:1;border-radius:9px;background:transparent;color:inherit;border:1px solid #829eba;cursor:pointer;padding:0 14px}
      button+button{background:#fff171;border-color:#fff171;color:#002345}button:hover{text-decoration:underline}
      button:focus-visible{outline:3px solid #6de8fc;outline-offset:3px}
      @media(max-height:500px),(max-width:360px){section{padding:12px}h2{font-size:17px}p{margin-block:6px 12px;line-height:1.35}button{padding-inline:8px}}
      @media(min-width:480px) and (max-height:420px){
        :host([data-form]){width:min(620px,100vw - 24px)}
        :host([data-form]) section{display:grid;grid-template-columns:1fr auto;gap:4px 14px}
        :host([data-form]) p{margin:0}
        :host([data-form]) div{grid-area:1/2/3/3;flex-direction:column}
      }
    </style>
    <section role="dialog" aria-labelledby="prompt" aria-describedby="purpose">
      <h2 id="prompt">${english ? "Help me <span>improve this site?</span>" : "¿Me ayudas a <span>mejorar el sitio?</span>"}</h2>
      <p id="purpose">${english ? "With your permission, I use Google Analytics cookies to learn where visitors come from and Microsoft Clarity to review session recordings with the text hidden." : "Con tu permiso, uso cookies de Google Analytics para saber de dónde vienen las visitas y Microsoft Clarity para ver grabaciones de navegación con el texto oculto."}</p>
      <div><button type="button" value="no">${english ? "Decline" : "Rechazar"}</button>
      <button type="button" value="yes">${english ? "Accept" : "Aceptar"}</button></div>
    </section>`;

  // Keep the notice non-modal. After native focus scrolling, leave the focused
  // control and its outline clear, even on fixed-height pages like the CV.
  function avoidFocus() {
    const active = document.activeElement;
    if (
      !host.isConnected ||
      !active ||
      active === host ||
      active === document.body
    )
      return;
    const form = active.closest("#brief");
    host.toggleAttribute("data-form", !!form);
    const field = active.getBoundingClientRect();
    // Protect the question and the inline error along with the focused input.
    const label = form && active.labels?.[0];
    const error = active.matches('[aria-invalid="true"]')
      ? form?.querySelector(".alert")
      : null;
    const hint = error?.getBoundingClientRect() ?? field;
    const left = Math.min(field.left, hint.left);
    const right = Math.max(field.right, hint.right);
    const top = Math.min(
      field.top,
      hint.top,
      label?.getBoundingClientRect().top ?? field.top,
    );
    const bottom = Math.max(field.bottom, hint.bottom);
    const notice = host.getBoundingClientRect();
    if (
      left > notice.right + 8 ||
      right < notice.left - 8 ||
      top > notice.bottom + 8 ||
      bottom < notice.top - 8
    )
      return;
    const below = innerHeight - bottom;
    const after = innerWidth - right;
    // Tall links (e.g. video covers in landscape) need room beside them.
    const space = Math.max(left, after) - 24;
    const gap = notice.height + 24 - Math.max(top, below);
    const beside = gap > 0 && space >= 240 && !form;
    const above = top > below;
    host.toggleAttribute("data-top", above);
    host.toggleAttribute("data-right", beside && after > left);
    host.style.setProperty("--room-x", (beside ? space : 420) + "px");
    if (!beside && gap > 0 && bottom - top + notice.height + 24 < innerHeight) {
      window.scrollBy({ top: above ? -gap : gap, behavior: "instant" });
    }
  }
  let focusFrame;
  function onFocus() {
    cancelAnimationFrame(focusFrame);
    focusFrame = requestAnimationFrame(avoidFocus);
  }
  function onValidation(event) {
    // Pressing Enter in the invalid input does not cause another focusin.
    if (event.detail?.action === "error") onFocus();
  }
  function showNotice() {
    host.removeAttribute("data-top");
    host.removeAttribute("data-right");
    host.removeAttribute("data-form");
    host.style.removeProperty("--room-x");
    document.body.prepend(host);
    document.addEventListener("focusin", onFocus);
    document.addEventListener("dz:quote", onValidation);
    window.addEventListener("resize", onFocus);
    onFocus();
  }

  let choice = readChoice();
  function apply(next) {
    const previous = choice;
    choice = next;
    host.remove();
    cancelAnimationFrame(focusFrame);
    document.removeEventListener("focusin", onFocus);
    document.removeEventListener("dz:quote", onValidation);
    window.removeEventListener("resize", onFocus);
    if (previous === next) return;
    if (previous === "yes") revoke();
    else if (next === "yes") start();
    if (!next) showNotice();
  }

  button.onclick = () => {
    showNotice();
    panel.querySelector("button").focus();
  };
  panel.addEventListener("click", (event) => {
    if (event.target.tagName !== "BUTTON") return;
    const next = event.target.value;
    try {
      localStorage.setItem(key, next);
    } catch {
      // Without storage the choice only applies to this document.
    }
    if (choice) button.focus({ preventScroll: true });
    apply(next);
  });
  window.addEventListener("storage", (event) => {
    if (event.key === key || event.key === null) apply(readChoice());
  });
  window.addEventListener("pageshow", (event) => {
    if (!event.persisted) return;
    const next = readChoice();
    if (next !== choice) apply(next);
  });

  // Clean the original entry before the first fragment navigation. Waiting
  // for consent would leave the previous address reachable via Back.
  cleanLocation();
  window.addEventListener("popstate", cleanLocation, true);
  window.addEventListener("hashchange", cleanLocation, true);
  if (choice === "yes") start();
  else if (choice !== "no") showNotice();
})();

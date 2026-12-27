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
    script.src = url;
    document.head.append(script);
  }

  function start() {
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
    // GA4 counts the document load and outbound links. Hash navigation is
    // disabled in the stream so a section change isn't another page view.
    const page = new URL(location.pathname, location.origin);
    const query = new URLSearchParams(location.search);
    for (const name of [
      "utm_source",
      "utm_medium",
      "utm_campaign",
      "utm_content",
      "utm_term",
      "utm_id",
    ]) {
      const value = query.get(name);
      if (value && !value.includes("@")) page.searchParams.set(name, value);
    }
    window.gtag("config", googleId, {
      page_location: page.href,
      page_referrer: document.referrer.split(/[?#]/)[0],
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
    });
    load("https://www.googletagmanager.com/gtag/js?id=" + googleId);

    window.clarity = function () {
      (window.clarity.q = window.clarity.q || []).push(arguments);
    };
    window.clarity("consentv2", {
      ad_Storage: "denied",
      analytics_Storage: "granted",
    });
    load("https://www.clarity.ms/tag/" + clarityId);

    document.addEventListener(
      "click",
      (event) => {
        const link = event.target.closest?.("a[href]");
        if (!link) return;
        const network = {
          "www.instagram.com": "instagram",
          "www.linkedin.com": "linkedin",
        }[link.hostname];
        if (network) window.clarity("event", network + "_click");
      },
      true,
    );
  }

  function revoke() {
    window["ga-disable-" + googleId] = true;
    window.clarity("consentv2", {
      ad_Storage: "denied",
      analytics_Storage: "denied",
    });
    for (const pair of document.cookie.split(";")) {
      const name = pair.trim().split("=")[0];
      if (!["_ga", "_ga_" + googleId.slice(2), "_clck", "_clsk"].includes(name))
        continue;
      for (const scope of ["", "; Domain=danizavala.com"]) {
        document.cookie = name + "=; Max-Age=0; Path=/" + scope;
      }
    }
    // Unload both third-party runtimes, including their event listeners.
    location.reload();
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
      :host{all:initial;position:fixed;z-index:2147483646;left:max(12px,env(safe-area-inset-left));bottom:max(12px,env(safe-area-inset-bottom));font:14px system-ui;color:#f1f7ff;width:min(420px,100vw - 24px);pointer-events:auto}
      section{box-sizing:border-box;border:1px solid #416384;border-radius:16px;background:#062f56;box-shadow:0 12px 36px #00152d66;padding:20px;max-height:85dvh;overflow:auto}
      h2{font-size:19px;margin:0;letter-spacing:-.4px}span{color:#fff171}
      p{color:#d4e5f5;line-height:1.5;margin:8px 0 16px}div{display:flex;gap:10px}
      button{font:600 15px system-ui;min-height:44px;flex:1;border-radius:9px;background:transparent;color:inherit;border:1px solid #829eba;cursor:pointer;padding:0 14px}
      button+button{background:#fff171;border-color:#fff171;color:#002345}button:hover{text-decoration:underline}
      button:focus-visible{outline:3px solid #6de8fc;outline-offset:3px}
    </style>
    <section role="dialog" aria-labelledby="prompt" aria-describedby="purpose">
      <h2 id="prompt">${english ? "Help me <span>improve this site?</span>" : "¿Me ayudas a <span>mejorar el sitio?</span>"}</h2>
      <p id="purpose">${english ? "With your permission, I use Google Analytics cookies to learn where visitors come from and Microsoft Clarity to review session recordings with the text hidden." : "Con tu permiso, uso cookies de Google Analytics para saber de dónde vienen las visitas y Microsoft Clarity para ver grabaciones de navegación con el texto oculto."}</p>
      <div><button type="button" value="no">${english ? "Decline" : "Rechazar"}</button>
      <button type="button" value="yes">${english ? "Accept" : "Aceptar"}</button></div>
    </section>`;

  let choice = readChoice();
  function apply(next) {
    const previous = choice;
    choice = next;
    host.remove();
    if (previous === next) return;
    if (previous === "yes") revoke();
    else if (next === "yes") start();
    else if (!next) document.body.append(host);
  }

  button.onclick = () => {
    document.body.append(host);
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
    if (event.persisted && choice === "yes" && readChoice() !== "yes") revoke();
  });

  if (choice === "yes") start();
  else if (choice !== "no") document.body.append(host);
})();

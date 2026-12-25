/* Analytics for the public knowledge base only. No requests before opt-in. */
(() => {
  "use strict";
  const counter = 115673119;
  const key = "fiudgin_blog_analytics_v1";
  let choice = null;
  let loaded = false;
  try { choice = localStorage.getItem(key); } catch (_) {}
  const settings = document.querySelector("[data-analytics-settings]");
  const panel = document.querySelector("[data-analytics-panel]");
  if (!settings || !panel) return;
  const save = value => {
    choice = value;
    try { localStorage.setItem(key, value); } catch (_) {}
  };
  function start() {
    if (loaded || choice !== "yes") return;
    loaded = true;
    window.ym = window.ym || function () {
      (window.ym.a = window.ym.a || []).push(arguments);
    };
    window.ym.l = Date.now();
    window.ym(counter, "init", {
      ssr: true, clickmap: false, webvisor: false, ecommerce: false,
      trackLinks: true, accurateTrackBounce: false, disableYtm: true,
      triggerEvent: true
    });
    const tag = document.createElement("script");
    tag.async = true;
    tag.src = `https://mc.yandex.ru/metrika/tag.js?id=${counter}`;
    if (new URLSearchParams(location.search).get("utm_source") === "internal_test") {
      document.addEventListener(`yacounter${counter}inited`, () => console.info("FIUDGIN analytics ready:", counter), { once: true });
      tag.addEventListener("load", () => console.info("FIUDGIN analytics script loaded:", counter), { once: true });
      tag.addEventListener("error", () => console.warn("FIUDGIN analytics script blocked or unavailable"), { once: true });
    }
    document.head.appendChild(tag);
  }
  function show() { panel.hidden = false; settings.setAttribute("aria-expanded", "true"); }
  function hide() { panel.hidden = true; settings.setAttribute("aria-expanded", "false"); }
  settings.hidden = false;
  settings.addEventListener("click", () => { panel.hidden ? show() : hide(); });
  panel.querySelector("[data-analytics-yes]").addEventListener("click", () => {
    save("yes"); hide(); start(); settings.focus();
  });
  panel.querySelector("[data-analytics-no]").addEventListener("click", () => {
    const wasLoaded = loaded;
    save("no"); hide(); settings.focus();
    if (wasLoaded) {
      // Reload the current page; saved rejection prevents any new tag initialization.
      window.location.reload();
    }
  });
  if (choice === "yes") start();
  else if (choice !== "no") show();
})();

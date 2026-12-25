/* Optional analytics for the FIUDGIN homepage. No third-party tag before opt-in. */
(() => {
  "use strict";
  const counter = 115673119;
  const key = "fiudgin_home_analytics_v1";
  let choice = null, loaded = false;
  try { choice = localStorage.getItem(key); } catch (_) {}
  const settings = document.querySelector("[data-home-analytics-settings]");
  const panel = document.querySelector("[data-home-analytics-panel]");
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
      trackLinks: false, accurateTrackBounce: false, disableYtm: true,
      triggerEvent: true
    });
    const tag = document.createElement("script");
    tag.async = true;
    tag.src = "https://mc.yandex.ru/metrika/tag.js?id=" + counter;
    document.head.appendChild(tag);
  }
  function show() { panel.hidden = false; settings.setAttribute("aria-expanded", "true"); }
  function hide() { panel.hidden = true; settings.setAttribute("aria-expanded", "false"); }
  settings.hidden = false;
  settings.addEventListener("click", () => { panel.hidden ? show() : hide(); });
  panel.querySelector("[data-home-analytics-yes]").addEventListener("click", () => {
    save("yes"); hide(); start();
  });
  panel.querySelector("[data-home-analytics-no]").addEventListener("click", () => {
    const wasLoaded = loaded;
    save("no"); hide();
    if (wasLoaded) window.location.reload();
  });
  function record(event) {
    if (choice !== "yes" || !loaded || typeof window.ym !== "function") return;
    if (event.type === "auxclick" && event.button !== 1) return;
    const element = event.target;
    const link = element && typeof element.closest === "function" ? element.closest("a[href]") : null;
    if (!link) return;
    let url;
    try { url = new URL(link.href, location.href); } catch (_) { return; }
    if (url.protocol !== "https:" || url.hostname !== "t.me") return;
    // Do not send the href or any query parameters (the calculator pre-fills a message).
    const path = url.pathname.replace(/\/+$/, "").toLowerCase();
    const goal = path === "/fiudgin" ? "telegram_contact_click" :
      path === "/fiudgin_studio" ? "telegram_channel_click" : null;
    if (goal) window.ym(counter, "reachGoal", goal);
  }
  document.addEventListener("click", record, true);
  document.addEventListener("auxclick", record, true);
  if (choice === "yes") start();
  else if (choice !== "no") show();
})();

"use strict";

(() => {
  const quiet = matchMedia("(prefers-reduced-motion: reduce), (forced-colors: active)");
  let active;
  let activeButton;

  function stop() {
    active?.cancel();
    active = undefined;
    activeButton = undefined;
  }

  document.addEventListener("click", event => {
    const button = event.target.closest("[data-atlas-motion]");
    const same = button && button === activeButton && active?.playState === "running";
    stop();
    if (!button || same || quiet.matches) return;
    const art = button.querySelector(".atlas-symbol img");
    if (!art?.animate) return;
    activeButton = button;
    active = art.animate([
      { transform: "none", filter: "none" },
      { transform: "translateY(-1px) scale(1.06)", filter: "drop-shadow(0 0 3px #04D2C6)", offset: .34 },
      { transform: "none", filter: "none" }
    ], { duration: 780, easing: "ease-in-out" });
  });
  quiet.addEventListener("change", stop);
  document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); });
})();

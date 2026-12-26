"use strict";

(() => {
  const quiet = matchMedia("(prefers-reduced-motion: reduce), (forced-colors: active)");
  const template = document.getElementById("atlas-logo-art");
  let active = null;
  function rest() {
    if (!active) return;
    cancelAnimationFrame(active.frame);
    active.host.replaceChildren(active.still);
    active = null;
  }
  function play(button) {
    const same = active?.host.parentElement === button;
    rest();
    if (same) return;
    const host = button.querySelector(".atlas-symbol");
    const still = host.firstElementChild;
    const svg = template.content.firstElementChild.cloneNode(true);
    svg.setAttribute("aria-hidden","true");
    host.replaceChildren(svg);
    const stage = AtlasWebMotion.readStage(svg,"cool-fog","#FFBE4D");
    AtlasWebMotion.setPlan(stage,SplitSpheres.makeWebPlan());
    active = {host,still,frame:0};
    if (quiet.matches) {
      AtlasWebMotion.draw(stage,2440);
      return;
    }
    const start = performance.now();
    function tick(now) {
      if (!host.isConnected || now-start >= SplitSpheres.timing.end) { rest(); return; }
      AtlasWebMotion.draw(stage,now-start);
      active.frame = requestAnimationFrame(tick);
    }
    tick(start);
  }
  document.addEventListener("click",event=>{
    const button=event.target.closest("[data-atlas-motion]");
    if (button) play(button);
    else if (active) rest();
  });
  quiet.addEventListener("change",rest);
  document.addEventListener("visibilitychange",()=>{if (document.hidden) rest();});
})();

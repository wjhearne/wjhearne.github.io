"use strict";

const handoff = document.querySelector("#handoff");
const handoffStages = [...handoff.querySelectorAll("[data-handoff-step]")];
const handoffTitle = handoff.querySelector("#handoff-stage");
const handoffNext = handoff.querySelector("#handoff-next");
const handoffTitles = ["Regional decision · ready to issue", "Community Manager · Decision Received", "Regional Review · Results Returned"];
const handoffActions = ["Issue the decision to the CM", "Read the March Results", "Replay the Handoff"];
let handoffStep = 0;
handoffNext.hidden = false;

handoffNext.addEventListener("click", () => {
  handoffStep = (handoffStep + 1) % handoffStages.length;
  handoffStages.forEach((stage, index) => { stage.hidden = index !== handoffStep; });
  handoffTitle.textContent = handoffTitles[handoffStep];
  handoffNext.textContent = handoffActions[handoffStep];
  handoffTitle.focus();
});

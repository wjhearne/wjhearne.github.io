'use strict';

// Preserve named bookmarks for examples moved off the homepage.
const movedExampleAnchors = new Set(["overview","hac-intro-title","helm-entry","trace","signal","hero-title","evidence","evidence-title","authority","authority-title","follow-up","outcome-title","system","system-title","cortex","atlas","helm","evidence-library","library-title","example","example-title","decisions","cases-title","screens-title"]);
if (movedExampleAnchors.has(location.hash.slice(1))) {
  location.replace('./examples.html' + location.hash);
}

'use strict';

const offerControl = document.querySelector('[data-evidence-control]');
const offers = [...offerControl.querySelectorAll('button')];
const evidenceResult = offerControl.querySelector('.evidence-result');
const offerTitle = offerControl.querySelector('[data-offer-title]');
const offerCopy = offerControl.querySelector('[data-offer-copy]');
const consequence = offerControl.querySelector('[data-evidence-consequence]');
const offerStates = {
  available: [offerTitle.textContent, offerCopy.textContent],
  unavailable: [
    'Offer record unavailable',
    'The 70.0% renewal rate still has its own basis. The offer-timing claim needs the missing record.'
  ]
};
const decisionControls = document.querySelector('[data-decision-controls]');
const choices = [...decisionControls.querySelectorAll('[data-disposition]')];
const draft = decisionControls.querySelector('[data-disposition="draft"]');
const choiceText = decisionControls.querySelector('[data-brief-decision]');
const briefControls = document.querySelector('[data-brief-controls]');
const briefGuidance = document.querySelector('[data-brief-guidance]');
const download = document.querySelector('[data-download-brief]');
const labels = {
  draft: 'Draft pilot for Regional Operator review',
  request: 'Request offer evidence',
  '': 'Awaiting selection'
};
let offer = 'available';
let decision = '';

function showDecision(draftCleared = false) {
  const available = offer === 'available';
  for (const button of offers) button.setAttribute('aria-pressed', String(button.dataset.offer === offer));
  for (const choice of choices) choice.setAttribute('aria-pressed', String(choice.dataset.disposition === decision));
  [offerTitle.textContent, offerCopy.textContent] = offerStates[offer];
  evidenceResult.toggleAttribute('data-withheld', !available);
  draft.disabled = !available;
  download.disabled = !decision;
  choiceText.textContent = labels[decision];
  consequence.textContent = '';
  if (draftCleared) {
    consequence.textContent = 'Pilot draft cleared. Next action: request offer evidence.';
  } else if (!available) {
    consequence.textContent = decision === 'request'
      ? 'Next action selected: request offer evidence.'
      : 'Next action: request offer evidence.';
  }
  briefGuidance.textContent = decision
    ? 'The brief carries your draft action, its evidence and the pending outcome.'
    : 'Choose a next action to create the brief.';
}

for (const control of [offerControl, decisionControls, briefControls]) control.hidden = false;
for (const choice of offers) {
  choice.addEventListener('click', () => {
    if (offer === choice.dataset.offer) return;
    offer = choice.dataset.offer;
    const invalidated = offer === 'unavailable' && decision === 'draft';
    if (invalidated) decision = '';
    showDecision(invalidated);
  });
}

for (const choice of choices) {
  choice.addEventListener('click', () => {
    if (choice.disabled) return;
    decision = choice.dataset.disposition;
    showDecision();
  });
}

download.addEventListener('click', () => {
  if (!decision) return;
  const offerBasis = offer === 'available'
    ? '27 late or missing timely-offer records. Delivery remains uncertain where a record is missing.'
    : 'Offer records withheld in the walkthrough. Do not use timing to support the pilot until the record is available.';
  const brief = [
    'Aperture · Fictional Decision Brief · REN-026',
    '',
    'Purpose: retain eligible residents through timely, authorized outreach.',
    'Issued renewal rate: 70.0% versus 75.0% target (84 of 120 eligible expirations across 10 sites).',
    'Source: REN-NOV r1. Evidence cutoff November 30, 2026.',
    `Offer timing: ${offerBasis}`,
    `Draft next action: ${labels[decision]}.`,
    'Decision owner: Regional Operator. If approved, Assigned Community Managers would run weekly early-offer checks within scheduled hours.',
    'Outcome: observation pending. The Outcome Analyst would verify the result using a separate cohort of eligible expirations.',
    '',
    'Fictional example. This brief records a draft choice from the demonstration.'
  ].join('\n');
  const url = URL.createObjectURL(new Blob([brief], { type: 'text/plain;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'Aperture-REN-026-fictional-decision-brief.txt';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 0);
});
showDecision();

function openEvidenceLink() {
  const target = document.getElementById(location.hash.slice(1));
  const evidence = target?.closest('[data-evidence-section]');
  if (evidence) evidence.open = true;
}

openEvidenceLink();
window.addEventListener('hashchange', openEvidenceLink);

const comparison = document.querySelector('[data-comparison-controls]');
const benchmarkButtons = [...comparison.querySelectorAll('[data-benchmark]')];
const benchmarkViews = {
  owned: {
    label: 'Pooled Owned Peers', rate: '94.72%', gap: '−4.72 pp',
    basis: '144 of 160 occupied at Laurel House. Owned peers: 610 of 644 combined.',
    image: 'screens/peer-comparison.png', width: 1629, height: 1161,
    caption: 'Performance Analytics · Pooled owned peers',
    alt: 'Performance Analytics compares Laurel House occupancy with pooled owned peers.'
  },
  market: {
    label: 'Selected Austin NW Comps', rate: '93.85%', gap: '−3.85 pp',
    basis: '144 of 160 occupied at Laurel House. Selected Austin NW comps: 488 of 520 combined.',
    image: 'screens/market-comparison.png', width: 1605, height: 719,
    caption: 'Competitive Analytics · Selected Austin NW comps',
    alt: 'Competitive Analytics compares Laurel House occupancy with selected Austin NW comps.'
  }
};
const peerImage = document.querySelector('[data-peer-image]');
const peerLink = document.querySelector('[data-peer-link]');
const peerFields = [...document.querySelectorAll('[data-peer-label], [data-peer-rate], [data-peer-gap], [data-peer-basis], [data-peer-caption]')];
comparison.hidden = false;
for (const button of benchmarkButtons) {
  button.addEventListener('click', () => {
    const view = benchmarkViews[button.dataset.benchmark];
    for (const peer of benchmarkButtons) peer.setAttribute('aria-pressed', String(peer === button));
    const copy = [view.label, view.rate, view.gap, view.basis, view.caption];
    peerFields.forEach((field, index) => { field.textContent = copy[index]; });
    peerLink.href = view.image;
    Object.assign(peerImage, { src: view.image, width: view.width, height: view.height, alt: view.alt });
  });
}

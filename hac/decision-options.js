"use strict";

// Illustrative proposals. A diagnostic question is distinct from a finding in the report.
const decisionOptions = {
  leasing: {
    label: "Follow up after tours", question: "Where are we losing prospects?",
    evidence: "Which prospects toured but haven’t applied? Check their guest cards for the apartment they liked, their move-in date and the last follow-up.",
    work: "Have the leasing team call those prospects. Put the next follow-up on each guest card.",
    check: "Check how many of those prospects applied, signed a lease and moved in."
  },
  workflow: {
    label: "Fix the online rental application", question: "Where are we losing prospects?",
    evidence: "Where do prospects stop when they apply on a phone? Have a leasing consultant try that step.",
    work: "Work with the website team to fix the step that keeps applicants from submitting.",
    check: "Compare the share of mobile applications submitted before and after the fix."
  },
  coverage: {
    label: "Adjust leasing office coverage", question: "Where are we losing prospects?",
    evidence: "When do tour requests come in, and who’s covering the leasing office then?",
    work: "Shift existing leasing hours to cover the busiest gap for two weeks.",
    check: "Check response times and tours held during those hours. Look for missed calls or tours on the shifts that lost coverage."
  },
  marketing: {
    label: "Improve how the property shows up in AI search", question: "Where are we losing prospects?",
    evidence: "Can a renter searching for an apartment in this neighborhood find accurate information about the community?",
    work: "Save the answers to a few local apartment searches. Correct outdated floor plans, specials or contact information on the property website and listings.",
    check: "Repeat the searches in the same AI service. Check guest cards for leads that named that source."
  },
  software: {
    label: "Test 3D tours of available units", question: "Where are we losing prospects?",
    evidence: "Are prospects asking about the view or layout of a specific apartment? Check the leasing team’s tour notes.",
    work: "Put 3D tours on the listings for six vacant apartments for 90 days. End the pilot before the vendor agreement renews.",
    check: "Compare leasing hours, days vacant and rent collected on the six apartments with similar available units. Deduct the pilot cost."
  },
  concession: {
    label: "Offer a $1,000 move-in special", question: "Do we need a move-in special?",
    evidence: "What specials are our comps running on similar floor plans? Check effective rents and ask prospects who leased elsewhere what drove their decision.",
    work: "Offer a $1,000 move-in credit on up to three qualifying new leases, up to the $3,000 concessions budget.",
    check: "Check days vacant and effective rent against comparable units. Track the credits actually used."
  },
  renewal: {
    label: "Follow up on renewal offers", question: "Which residents are still deciding?",
    evidence: "Which residents with an upcoming lease expiration haven’t responded to their renewal offer? Check when the offer went out, the proposed rent and any open service requests.",
    work: "Contact residents with an open offer and route price or service concerns to the person who can resolve them.",
    check: "At month-end, compare renewals signed with all leases that were up for renewal that month."
  },
  neighbors: {
    label: "Host a resident social", question: "Would helping neighbors meet support renewals?",
    evidence: "When the team follows up on renewals, do residents mention wanting to meet neighbors? Ask about renewal pricing and open work orders, too.",
    work: "Authorize one resident social up to an illustrative $300 from the events line. The community manager chooses the format, books the venue and invites residents.",
    check: "Track repeat attendance. At month-end, check renewals for all residents whose leases were expiring, including those who skipped the event. Review rent changes and service issues alongside the results."
  },
  spend: {
    label: "One-time maintenance exception", question: "Does this repair need an exception?",
    evidence: "How much is left in the maintenance line? Check what’s been spent or committed, the vendor’s quote and whether the work can wait.",
    work: "Once the owner authorizes this expense, schedule the vendor. Match the invoice to the approved quote.",
    check: "At month-end, compare posted maintenance expense with the original budget and explain the variance."
  }
};

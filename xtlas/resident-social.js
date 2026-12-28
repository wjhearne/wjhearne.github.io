"use strict";

// Fictional records for the local walkthrough. These transitions perform no sends or bookings.
// The caller supplies the CM's selected eventFormat and advances to each descriptor's role.
const residentSocialSteps = (() => {
  const formats = {
    "Taco Tuesday": {date:"December 15, 2026, 6–7 p.m.", reminder:"December 14", venue:"Clubroom", estimate:240, actual:228, attendance:26,
      booking:"Clubroom reserved; taco pickup confirmed. The host has ingredient labels and a vegetarian option."},
    "Ice Cream Social": {date:"December 18, 2026, 5–6 p.m.", reminder:"December 17", venue:"Clubroom", estimate:180, actual:172, attendance:24,
      booking:"Clubroom and freezer space reserved; supplies confirmed. The host has ingredient labels and a dairy-free option."},
    "Pool Party": {date:"December 19, 2026, 2–3 p.m.", reminder:"December 18", venue:"Heated pool and pool deck; clubroom weather fallback", estimate:280, actual:264, attendance:22,
      booking:"This fictional site has a heated pool open in December. Pool staffing and site rules are confirmed. The CM checks conditions that morning; unsafe weather moves the gathering to the reserved clubroom without swimming."}
  };
  const plan = c => {
    if (!formats[c.eventFormat]) throw new Error("Select a supported resident social format before entering the worklist.");
    return formats[c.eventFormat];
  };
  const fixture = ["Illustrative example","All event dates, costs, attendance, feedback and December results in this walkthrough are fictional."];
  const approval = ["RPM approval · illustrative","One resident social to help neighbors meet; $300 total cap from the events line. The CM owns format, booking and staffing."];
  const renewalDue = ["Later renewal review","December 31 cutoff; RPM review January 5, 2027. Event attendance is not a renewal result."];
  return {
    queued: c => ({role:"community",title:c.eventFormat + " is on the site worklist.",
      copy:"The regional manager approved the purpose and spending cap. The agent prepares the booking checklist; the community manager confirms the arrangements.",
      facts:[fixture,approval,["Proposed date",plan(c).date],["Venue",plan(c).venue],["Estimate", "$" + plan(c).estimate + " including supplies; within the illustrative $300 cap."],["Host","Community manager, with the leasing team supporting setup and resident questions."],renewalDue],
      check:"Confirm venue, staff, access needs and supplier availability. A higher cost or changed purpose returns to the RPM before commitment.",
      choices:[["booked","Confirm the illustrative booking"]]}),
    booked: c => ({role:"community",title:"Booking confirmed. The invitation is still owed.",
      copy:"The CM recorded the arrangements. The agent can now prepare the invitation for the CM’s review.",
      facts:[fixture,["Event",c.eventFormat + " · " + plan(c).date],["Booking record",plan(c).booking],["Invitation owner","Community manager. No invitation has been sent."],approval],
      choices:[["inviteDraft","Prepare the invitation"]]}),
    inviteDraft: c => ({role:"community",title:"Review the resident invitation.",
      copy:"The agent prepared the message below. The CM checks the date, audience, venue and access arrangements before the authorized resident-channel sender releases it.",
      facts:[fixture,["Draft invitation","Join your neighbors for " + c.eventFormat + " at Laurel House on " + plan(c).date + ". Meet at the " + plan(c).venue + ". Contact the community office with access or dietary questions. Participation is optional."],["Audience and channel","All current Laurel House resident households through the approved resident channel; confirm the current audience before sending."],["Reminder due",plan(c).reminder],["Status","Draft only; no delivery record."]],
      check:"The demo records a fictional send. Actual messaging requires the customer’s communication grant and approved payload.",
      choices:[["inviteSent","Record the illustrative invitation send"]]}),
    inviteSent: c => ({role:"community",title:"Invitation sent. The reminder comes next.",
      copy:"The fictional delivery record is separate from the approved plan and the invitation draft. The CM owns questions and any delivery failures.",
      facts:[fixture,["Invitation record","December 10: authorized site sender released the reviewed invitation. Delivery confirmed to 144 occupied households; no failures in this example."],["Event",c.eventFormat + " · " + plan(c).date],["Reminder",plan(c).reminder + ": recheck the event details and current resident audience before release."],renewalDue],
      choices:[["reminderSent","Advance to the reminder and record delivery"]]}),
    reminderSent: c => ({role:"community",title:"Reminder delivered. The host owns event day.",
      copy:"The CM confirmed the arrangements and the authorized site sender delivered the reminder. The host still needs to confirm whether the event happens.",
      facts:[fixture,["Reminder record",plan(c).reminder + ": reminder delivered to the confirmed resident audience; no failures in this example."],["Host checklist",plan(c).booking],["Day-of record","Count residents attending. Keep receipts. Ask whether residents met someone new; invite later feedback without requiring it."]],
      choices:[["held","Advance to event day and confirm it was held"],["canceled","Record a canceled event"]]}),
    held: c => ({role:"community",title:c.eventFormat + " was held.",
      copy:"The site host confirmed the gathering took place. The agent now assembles the attendance count and receipts for the CM to reconcile.",
      facts:[fixture,["Host confirmation",c.eventFormat + " held on " + plan(c).date + "."],["Still owed","CM review of actual spend and attendance. Resident follow-up feedback is not yet available."]],
      choices:[["reconciled","Record attendance and reconcile actual spend"]]}),
    reconciled: c => ({role:"community",title:"Attendance and spend are recorded.",
      copy:"The CM checked the host’s aggregate count and receipts. The event record shows delivery; it does not establish whether renewals changed.",
      facts:[fixture,["Attendance",plan(c).attendance + " residents; this is a person count, not a household or lease count."],["Actual spend","$" + plan(c).actual + " matched to receipts against the $300 cap."],["Feedback due","December 23: ask attendees whether they met someone they have spoken with again. The CM routes individual service concerns through ordinary follow-up."],renewalDue],
      choices:[["feedback","Advance to December 23 feedback"]]}),
    feedback: {role:"community",title:"Residents responded. Renewal results are still pending.",
      copy:"The CM reviewed voluntary responses. The agent keeps the response count visible so a small, self-selected group does not stand in for the whole community.",
      facts:[fixture,["Feedback","10 attendees responded; 7 said they met a neighbor they have spoken with again. These responses describe those attendees only."],["Other concerns","Two responses raised unresolved service requests; the CM assigned ordinary service follow-up."],renewalDue,["November baseline","12 signed renewals / 20 expiring leases = 60%. No property renewal target was supplied."]],
      choices:[["renewalReview","Advance to the separate January 5 renewal review"]]},
    renewalReview: {role:"regional",title:"Review December renewals alongside the event record.",
      copy:"The agent prepared the month-end lease counts after the December 31 cutoff. The RPM decides whether another social is worth proposing, using cost, resident feedback and the broader property context.",
      facts:[fixture,["December result","13 signed renewals / 20 leases expiring in December = 65%, at the December 31 cutoff. All expiring leases are included, regardless of attendance."],["Prior period","November: 12 / 20 = 60%. Different lease cohorts and seasonal timing limit this comparison."],["Rent and service context","Illustrative December offers had rent increases of 0–5%; two service concerns remained open. These factors require follow-up, not attribution to the social."],["What this establishes","The event was delivered and some respondents reported new connections. A single event and two monthly rates do not establish a renewal lift."]],
      choices:[["repeat","Repeat: prepare another proposal"],["change","Change the approach"],["stop","Stop further socials for now"]]},
    repeat: {role:"community",title:"Prepare another social proposal.",
      copy:"The RPM wants another proposal because residents used the opportunity to meet. The CM owns a new date, scope and estimate; the completed event’s approval does not authorize another spend.",
      facts:[fixture,["Next owner","CM prepares the next proposal for RPM approval."],["Measurement","Continue resident feedback and normal renewal reporting without claiming an event caused a lease decision."]],choices:[]},
    change: {role:"community",title:"Ask residents what should change.",
      copy:"The RPM wants the CM to ask about timing, format and barriers to attending, while resolving service concerns. Prepare a revised proposal before booking another event.",
      facts:[fixture,["Next owner","CM gathers resident input and proposes the change. RPM reviews any new spending commitment."]],choices:[]},
    stop: {role:"regional",title:"No further social is authorized.",
      copy:"The RPM closed this event cycle. The CM continues service follow-up and ordinary renewal work. Keep the completed event and its results available for later decisions.",
      facts:[fixture,["Decision","Stop further socials for now; no new booking or spend."],["Next owner","CM follows up on open service issues. RPM continues the monthly renewal review."]],choices:[]},
    canceled: {role:"community",title:"The social was canceled. Close its obligations.",
      copy:"The CM recorded the cancellation, released the booking and arranged an authorized cancellation notice. The fictional supplier confirmed no cancellation charge. No attendance or event feedback is claimed.",
      facts:[fixture,["Cancellation record","Bookings released; $0 actual spend; cancellation notice delivered to the resident audience in this example."],["Next owner","CM addresses resident questions. RPM still reviews the property’s month-end renewals."],renewalDue],
      choices:[]}
  };
})();

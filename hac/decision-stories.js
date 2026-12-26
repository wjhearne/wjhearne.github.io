"use strict";

// Each step describes the record that exists now and the role that can change it.
// Choices move only the active property's in-memory case.
const decisionStories = (() => {
  const {budgets, money} = PortfolioCase;
  const cedar = budgets.cedar;
  const balance = cedar.limit - cedar.committed;
  const projected = cedar.committed + cedar.quote;
  const excess = money(projected - cedar.limit);
  const budgetFacts = [
    ["Original November budget", money(cedar.limit)], ["Spent or committed", money(cedar.committed)],
    ["Available", money(balance)], ["Vendor quote", money(cedar.quote)], ["Projected expense with quote", money(projected)]
  ];
  const repair = "The common laundry room has two dryers. One is out of service. Waiting until December leaves residents sharing one dryer through the holiday weekend.";
  const scope = "Replace the failed drive motor on dryer 2, install the belt and test a full cycle. Parts, labor and the service call come to $1,800.";
  const maintenance = {
    intake: {role:"regional",title:"Cedar Grove needs a repair decision.",
      copy:"There is $600 left in November maintenance. The $1,800 quote gives a price, but the worksheet doesn’t say what failed or what happens if we wait.",
      facts:budgetFacts,check:"Match the quote to a work order. Ask the community manager which service is affected and how long it can wait.",
      choices:[["draft","Prepare maintenance recommendation"],["quote","Request a revised quote"]]},
    draft: {role:"community",title:"Which service would stay down?",
      copy:"The agent checked the arithmetic and drafted the request. The community manager has the work order that explains why the repair is needed this month.",
      facts:[["Agent’s draft",excess+" above the line. Repair scope awaits site confirmation."],["Illustrative work order",repair],["Itemized quote",scope]],
      choices:[["ready","Attach the work order and confirm the scope"]]},
    quote: {role:"community",title:"The vendor owes Cedar an itemized quote.",
      copy:"The regional manager returned the request to the site. The illustrative revised quote confirms parts, labor and testing for the same $1,800.",
      facts:[["Repair ticket",repair],["Revised quote",scope]],choices:[["ready","Return the clarified quote to regional review"]]},
    ready: {role:"regional",title:"Restore both dryers before the holiday weekend?",
      copy:"The agent matched the site’s work order to the itemized quote. Regional can recommend repair now, seek a firmer quote, or defer and accept reduced service through the weekend.",
      facts:[["Service at risk",repair],["What the quote covers",scope],["Expected result","Restore both dryers if the vendor can complete the work before the weekend. Confirm timing before committing. The work order and quote support the service case."],["Funding",money(balance)+" available. The owner must authorize the "+excess+" overage."]],
      choices:[["ownerReview","Send "+excess+" exception to owner"],["quote","Request a revised quote"]]},
    ownerReview: {role:"owner",title:"Authorize one dryer repair at Cedar Grove?",
      copy:"The regional manager recommends restoring the second dryer this month. Your approval lets the site incur up to $1,800 for this repair, including the $1,200 overage.",
      facts:[["Scope and cap",scope],["Consequence of waiting",repair],["November budget","The original $12,000 line stays in place. A budget amendment requires its own record."]],
      choices:[["approved","Approve the one-time spending exception"],["returned","Return for another option"],["declined","Decline the exception"]]},
    returned: {role:"regional",title:"The owner wants another option.",
      copy:"No spending authority has been issued. Ask the site for a revised quote or a way to keep laundry service available until next month.",
      choices:[["quote","Request a revised quote"]]},
    declined: {role:"regional",title:"The owner declined the exception.",
      copy:"The site cannot schedule this quote. The regional manager can ask the community manager to price a different repair.",
      choices:[["quote","Return to the site for another option"]]},
    approved: {role:"community",title:"The owner approved the one-time repair.",
      copy:"The community manager can now schedule the vendor for the covered work. The original maintenance budget remains $12,000.",
      facts:[["Authorization","One $1,800 repair, including a $1,200 exception"],["Projected November expense",money(projected)],["Invoice","Pending completed work and an invoice to match."]],
      choices:[["scheduled","Schedule the dryer repair"]]},
    scheduled: {role:"community",title:"Repair scheduled. The invoice is still pending.",
      copy:"The site has the appointment on its worklist. After the visit, maintenance tests both dryers and the manager matches the invoice to the approved scope.",
      facts:[["Month-end review","Compare posted maintenance expense with the original $12,000 budget. Explain the actual variance."],["Budget amendment","Requires a separate approved budget record."]],choices:[]}
  };
  const liveTours = {
    label:"Use the video tool the site already has",
    evidence:"The current agreement covers live video. The listing tool already shows the model. Confirm with the leasing team that they can show the actual vacant apartment.",
    work:"Offer a live video walkthrough of the requested apartment for two weeks. Use the current license and record staff time.",
    check:"Compare exact-unit requests fulfilled, time to tour and applications with the prior two weeks."
  };
  const operatingTrials = {
    process:{option:decisionOptions.leasing, label:"Change tour follow-up", sample:"Of ten prior tour guests awaiting follow-up, eight were reached and three applied. Two applications still await a decision."},
    coverage:{option:decisionOptions.coverage, label:"Shift leasing coverage", sample:"The late shift served six of eight after-hours requests, up from two of seven. One midday tour had to be moved."},
    existing:{option:liveTours, label:"Use the existing video tool", sample:"The team showed five of six requested apartments within a day, versus two of six in the prior period. Two guests applied. The calls used three staff hours."}
  };
  const leasing = {
    outcome:{role:"regional",title:"Laurel’s agreed occupancy goal",
      copy:"The property owner, regional manager and community manager agree to reach at least 96.5% physical occupancy by year-end. At 160 homes, that means at least 155 occupied. The November snapshot shows 144 occupied, a gap of 11 net move-ins.",
      facts:[
        ["Annual leasing plan","Start with 155 occupied homes, subtract the occupied homes at the start of the plan year, and add forecast move-outs. That gives the new move-ins needed for the year."],
        ["Quarterly pace","Illustrative shares of annual new move-ins are 23% in Q1, 27% in Q2, 27% in Q3 and 23% in Q4. Give spring and summer slightly more weight, then use Laurel’s leasing history to refine the split."],
        ["Signed-lease targets","Use the share of signed leases that turn into move-ins and the usual time between signing and moving to work back to quarterly signing targets. The plan-year opening count and forecasts are still needed for exact targets."],
        ["Decision rights","Ownership sets the spending limit and approves and signs any new software agreement. Regional manages the quarterly plan and reviews the pilot at day 90. The community manager reports signed leases, move-ins and move-outs."]
      ],
      choices:[["analysis","Open Solution Analysis"]]},
    analysis:{role:"regional",title:"Solution Analysis",
      copy:"Look inside the portfolio and outside it before choosing what to try. Use both lenses to build a shortlist and decide what Laurel needs to measure.",
      facts:[
        ["Internal lens","Check guest cards, tour logs and staffing to see where requests stall. Ask how other communities in the portfolio handle requests to see a specific apartment. Laurel already has model tours and a live-video license. Check what the team can do with its current tools and staffing."],
        ["External lens","Ask how comparable operators and leasing experts solve this and what tools or practices Laurel lacks. Look for evidence on requests fulfilled, time to tour, move-ins, vacancy days and staff hours. Check which apartments were compared, over what period and against what baseline."],
        ["What the records show","November’s 31 tours and nine new leases are activity counts. Match prospects across tour, application and lease records before reporting conversion."],
        ["Evidence still needed","The case supplies no comparable external result or matched internal comparison across the options. Use those findings, when available, to add or drop options and decide what to measure locally."]
      ],
      choices:[["compare","Compare the candidate options"]]},
    compare:{role:"regional",title:"What would close Laurel’s leasing gap?",
      copy:"Compare each option with what would happen under current operations. The two-week operating trials can show early signals. The 90-day software pilot needs a comparison over the same period as the pilot.",
      facts:[
        ["Keep current","Use the usual follow-up, staffing, model tours and current video setup as the reference."],
        ["Two-week operating trials","Change follow-up, shift staff hours or offer live video of the actual available apartment."],
        ["90-day software pilot","Publish on-demand 3D tours for six vacant apartments."],
        ["Common measures","For similar available apartments, compare signed leases, vacancy days, collected rent after concessions, and leasing hours and cost. At day 90, check whether leasing and occupancy are tracking against the quarterly plan."],
        ["Comparison gap","The sample results cover different groups and periods. A ranking needs comparable groups, measures and periods."]
      ],
      check:"Choose comparable apartments and record the current process before changing it. Match floor plans, asking rents, concessions and availability as closely as the records allow.",
      choices:[...Object.entries(operatingTrials).map(([key,trial])=>[key,trial.label]),["offer","Evaluate the 3D-tour pilot"],["baseline","Review current operations"],["analysis","Revisit Solution Analysis"],["otherResponses","See other leasing responses"]],
      options:{process:decisionOptions.leasing,coverage:decisionOptions.coverage,existing:liveTours,offer:decisionOptions.software}},
    baseline:{role:"regional",title:"What happens under current operations?",
      copy:"The November occupancy report gives the starting point for the community. The matched apartment comparison still needs to be collected.",
      facts:[["Two-week reference","Record requests to see specific apartments, time to tour and staff hours under current operations."],["Day-90 reference","For similar available apartments under current operations, record signed leases, vacancy days, collected rent after concessions and staff hours and cost. Return occupied homes and net move-ins for the community."]],
      choices:[["compare","Return to the options"]]},
    offer:{role:"regional",title:"Would six exact-unit tours earn back $1,200?",
      copy:"A prospect could see the view and layout of the apartment that is actually available, even after the office closes. The region wants evidence that this reduces vacancy or saves leasing time.",
      facts:[["Offer","Six apartments for 90 days. $300 setup plus $300 a month for three months."],["Break-even, before staff costs","At a modeled $1,500 collected rent per 30-day month, each recovered vacancy day is worth $50. The $1,200 fee requires 24 recovered days across the six apartments. This is the hurdle. Expected days recovered remain unknown."],["Evidence to use","Use the property’s collected effective rents, vacancy days and staffing costs to replace the model inputs. The November tour and lease totals establish activity. Use matched cohorts to check conversion and compare alternatives."],["Alternative","Use the existing video tool and record the staff time each tour takes."]],
      check:"Confirm listing compatibility, costs and access with the site. Ask for a fixed end date and removal of each tour when its unit leases.",
      choices:[["terms","Review the proposed terms"],["compare","Compare operating alternatives"]]},
    terms:{role:"regional",title:"Are these terms ready for signature?",
      copy:"The illustrative final offer caps the pilot at $1,200. Tours appear only on approved listings and come down when each unit leases. Access ends after 90 days, with no automatic renewal.",
      facts:[["Funding","The technology line has $1,500 available. This leaves $300."],["Access","Vendor may photograph vacant apartments. It receives no guest-card data."],["Decision right","Laurel’s owner signs every new software agreement, even when it fits the budget."]],
      choices:[["authorize","Recommend the pilot on these terms"],["compare","Choose another approach"]]},
    authorize:{role:"owner",title:"Approve the regional manager’s pilot recommendation?",
      copy:"Authorize up to $1,200 from Laurel’s technology line for six exact-unit tours. Regional will review the community’s occupancy and the site’s comparison with similar apartments at day 90.",
      facts:[["Commitment","One fixed 90-day pilot. A rollout needs a new decision."],["Alternative","The site can offer live video with its existing license."]],
      choices:[["signature","Approve the $1,200 pilot"],["returned","Return the recommendation"],["declined","Decline the pilot"]]},
    signature:{role:"owner",title:"Funding approved. The agreement awaits your signature.",
      copy:"The property owner has approved the spend. Sign the six-unit, 90-day offer so the site can launch on the agreed terms.",
      facts:[["Agreement","$1,200 total · no automatic renewal · no guest-card access"]],choices:[["signed","Sign the pilot agreement"]]},
    returned:{role:"regional",title:"The owner returned the recommendation.",
      copy:"The owner wants to understand what the current license can do. Compare the two approaches with the leasing team before resubmitting.",
      choices:[["compare","Reopen the options"]]},
    declined:{role:"regional",title:"The owner declined the pilot.",
      copy:"The current license still covers live video. The region can run an operating trial within its existing authority.",choices:[["existing","Review the existing-tool trial"],["compare","Reopen the options"]]},
    signed:{role:"community",title:"The pilot agreement is signed. Set up six listings.",
      copy:"The community manager owns setup and the day-90 evidence return. Verify that each tour opens on the right apartment and record the comparison group before launch.",
      facts:[["Assigned to","Laurel House community manager"],["Before launch","Record the six listing IDs, comparable apartments on the current process, starting vacancy days and the pilot end date."],["Due to regional at day 90","Return vacancy days, signed leases, collected rent after concessions, staff hours and cost for both groups. Include Laurel’s occupied homes, move-ins and move-outs."]],choices:[["running","Confirm the listings and start the pilot"]]},
    running:{role:"community",title:"Six tours are live for the pilot.",
      copy:"The leasing team tracks the six pilot apartments and the comparison group through day 90. Take each tour down as its apartment leases.",
      facts:[["Next review","Day 90 · regional property manager"],["Community return","Compare signed leases, occupied homes, move-ins and move-outs with the plan for the same dates."]],choices:[["measured","Advance to the day-90 review"]]},
    measured:{role:"regional",title:"Did the pilot help Laurel stay on plan?",
      copy:"The six pilot apartments had 18 fewer vacancy days than comparable apartments in the illustrative day-90 results. At the modeled $50 per day, that is an estimated $900, or $300 below the $1,200 fee before valuing staff time.",
      facts:[["Annual outcome","At least 96.5% physical occupancy by year-end, or 155 of 160 homes. The quarterly leasing plan shows the pace toward that goal."],["Community result","Day-90 occupancy and net move-ins are missing. Get the community report and compare results with the quarterly plan through the review date."],["Financial evidence","The six apartments used four fewer leasing hours. Their dollar value and the difference in collected rent after concessions still need verification."],["What the comparison can show","Floor plans, prices and demand differed. The effect of the tours remains uncertain."],["Decision","Close on schedule or bring a new proposal to ownership with the missing results, a stronger comparison and verified costs."]],
      choices:[["ended","Close the pilot"],["reconsider","Prepare a new proposal"]]},
    ended:{role:"community",title:"Close the pilot at the agreed end date.",
      copy:"Remove remaining tours, revoke vendor access and confirm billing stops. Keep the comparison for the next leasing review.",choices:[]},
    reconsider:{role:"regional",title:"A new proposal is needed for any extension.",
      copy:"The pilot expires on its original terms. Bring verified staff costs, a stronger comparison and a new quote to the owner before committing more money.",choices:[["compare","Compare the options again"]]}
  };
  for (const [key,{option,label,sample}] of Object.entries(operatingTrials)) {
    leasing[key]={role:"regional",title:label+" at Laurel House?",copy:option.work,
      facts:[["Who can approve","The regional manager can authorize this two-week test using existing staff and tools."],["How to judge it",option.check]],
      choices:[[key+"Work","Authorize the two-week test"],["compare","Compare other options"]]};
    leasing[key+"Work"]={role:"community",title:"Run the two-week test.",copy:option.work,
      facts:[["Leasing team",option.evidence],["Review due","Two weeks after launch. Pull guest cards, the tour log and applications for the regional manager."]],
      choices:[[key+"Result","Record the trial and open the two-week review"]]};
    leasing[key+"Result"]={role:"regional",title:"What changed during the test?",copy:"Illustrative two-week result. "+sample,
      facts:[["Next decision","Keep the change for another cycle or revisit the alternatives. At month-end, compare signed leases, occupied homes and net move-ins with the quarterly plan."]],
      choices:[["continued","Continue the operating change"],["compare","Reopen the options"]]};
  }
  leasing.continued={role:"community",title:"Keep the change for another leasing cycle.",
    copy:"The regional manager chose to continue within existing authority. The site reports signed leases, occupied homes and net move-ins against the quarterly plan at month-end.",choices:[]};
  return {maintenance,leasing};
})();

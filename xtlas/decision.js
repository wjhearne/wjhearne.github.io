"use strict";

(() => {
  const {sites,measures,budgets,money,percent,rate,homesToGoal,flagged,exceptions} = PortfolioCase;
  const names = {occupancy:"Occupancy", renewals:"Renewals", budget:"Maintenance budget"};
  const kinds = {record:"Source record", policy:"Property policy", owner:"Decision owner"};
  const responses = {
    ...Object.fromEntries(Object.entries(decisionOptions).map(([key,option])=>[key,option.label])),
    assess:"Ask the community manager for more detail", defer:"Revisit at month-end"
  };
  const campaigns = {occupancy:["concession","leasing","workflow","coverage","marketing","software"], renewals:["renewal","neighbors"], budget:["spend"]};
  const needsOwner = key => key==="software" || key==="spend";
  const review = {
    occupancy:"Check move-ins, move-outs and physical occupancy at the next month-end.",
    renewals:"Check signed renewals against the next month’s expiring leases.",
    budget:"At month-end, compare actual maintenance expense with the approved budget and explain the variance."
  };
  const params = new URLSearchParams(location.search);
  let seat = ["owner","community"].includes(params.get("seat")) ? params.get("seat") : "regional";
  // Older links into readiness or leasing now open the property's occupancy case.
  let topic = Object.hasOwn(names,params.get("topic")) ? params.get("topic") : "occupancy";
  let node = Object.hasOwn(kinds,params.get("node")) ? params.get("node") : "record";
  let site = sites.find(s => s.id === params.get("site")) || sites[1];
  // A community can submit a proposal independently of a performance trigger.
  const cases = new Map([
    ["laurel/occupancy",{phase:"submitted",proposal:"leasing"}],
    ["laurel/renewals",{phase:"submitted",proposal:"neighbors"}],
    ["cedar/budget",{phase:"submitted",proposal:"spend",story:"maintenance",step:"intake"}]
  ]);
  // Start the investment walkthrough at the agreed outcome.
  if (params.get("example")==="investment" && site.id==="laurel" && topic==="occupancy") {
    cases.set("laurel/occupancy",{phase:"open",proposal:null,story:"leasing",step:"outcome"});
  }
  const $ = selector => document.querySelector(selector);
  const cloud = window.createKnowledgeCloud?.($(".network-stage"));
  const action = $("#make-call"), choice = $("#response"), status = $("#decision-status");
  const roleNames = {regional:"Regional property manager", community:"Community manager", owner:"Property owner"};
  function storyStep() {
    const c = current();
    if (!c.story) return null;
    const steps = c.story==="social" ? residentSocialSteps : decisionStories[c.story];
    const step = steps[c.step];
    return typeof step === "function" ? step(c) : step;
  }
  function current() {
    const key = site.id + "/" + topic;
    if (!cases.has(key)) cases.set(key,{phase:"open",proposal:null});
    return cases.get(key);
  }
  function applicableSites(key) {
    if (key === "renewals") return sites.filter(s=>cases.get(s.id+"/renewals")?.proposal);
    if (key !== "budget") return exceptions(key);
    return exceptions(key).filter(s => cases.get(s.id+"/budget")?.proposal);
  }
  function selectSite() {
    const available = applicableSites(topic);
    if (seat === "regional" && !available.includes(site)) site = available[0];
  }
  function rows(element,pairs) {
    element.replaceChildren();
    for (const [label,value] of pairs) {
      const term = document.createElement("dt"), detail = document.createElement("dd");
      term.textContent = label; detail.textContent = value; element.append(term,detail);
    }
  }
  function worksheet(s) {
    const b = budgets[s.id];
    return b && {limit:b.limit, committed:b.committed, quote:b.quote, forecast:b.committed+b.quote,
      over:b.committed+b.quote-b.limit};
  }
  function decisionRole() {
    if (storyStep()) return roleNames[storyStep().role];
    const {phase} = current();
    if (phase==="ownerReview") return "Property owner";
    if (phase==="submitted" || phase==="deferred") return "Regional manager";
    if (phase==="ownerReturned") return "Regional manager";
    if (phase==="approved" || phase==="queued" || phase==="local" || phase==="returned" || !flagged(site,topic)) return "Community manager";
    if (phase==="open" && seat==="community") return "Community manager";
    return "Regional manager";
  }
  function describeRecord() {
    if (seat==="owner" && current().phase==="ownerReview" && current().proposal==="software") {
      return {title:"Should we pay for 3D tours of six vacant units?",copy:"A vendor approached the regional manager. Our listings already have tours of the model. The vendor would add a tour of each available apartment.",
        facts:[["Sample vendor quote","$300 setup + $300 a month for three months"],["Pilot cost","$1,200 against a $1,500 technology budget"],["Approval rule","The owner signs new software agreements for this property."]]};
    }
    if (topic === "budget") {
      const b = worksheet(site);
      if (!b) return {title:"No maintenance request on file.",copy:"This community has no maintenance budget worksheet in the sample.",facts:[]};
      const excess = b.over > 0;
      const balance = money(b.limit-b.committed);
      const {phase} = current();
      const approved = phase==="approved" || phase==="queued";
      const decision = {
        ownerReview:"The regional manager has sent the owner the quote and the requested increase.",
        returned:"The regional manager asked the site for a revised quote.",
        ownerReturned:"The owner asked the regional manager for another option.",
        declined:"The owner declined the increase. The site needs another option before it schedules the work.",
        local:"The community manager approved the quote within the existing budget."
      }[phase];
      const next = approved ? "The owner approved the increase. The site can schedule the vendor and check the invoice against the quote." : decision;
      return {
        title:approved ? site.name+" has approval for "+money(b.over)+" more in maintenance." : excess ? site.name+" would be "+money(b.over)+" over its maintenance budget." : "The quote fits the maintenance budget.",
        copy:next || (seat==="community" ? "We have "+balance+" left in November maintenance. The vendor quoted "+money(b.quote)+". "+
          (excess?"I need approval for the difference before I schedule the work.":"I can approve this and schedule the vendor.") :
          site.name+" has "+balance+" left in November maintenance. The vendor quoted "+money(b.quote)+". "+
          (excess?"The community manager needs approval before scheduling the work.":"The community manager can approve the quote on site.")),
        facts:[["Original November budget",money(b.limit)],["Projected expense with quote",money(b.forecast)],
          approved?["Revised budget",money(b.forecast)]:[excess?"Projected over budget":"Left after the quote",money(Math.abs(b.over))]]
      };
    }
    const m = measures[topic], value = rate(site,topic);
    if (topic==="occupancy") {
      const needed = homesToGoal(site);
      const finding = needed ? site.name+" needs "+needed+" more occupied "+(needed===1?"apartment":"apartments")+" to reach its occupancy goal." :
        site.name+" has reached its occupancy goal.";
      return {title:site.name+" · "+percent(value)+" occupied",copy:finding,
        facts:[["November occupancy",site.occupied+" of "+site.units+" apartments"],["Occupancy goal",m.goal+"%"],
          ["Regional review","Below "+m.floor+"% in this example"]]};
    }
    const explanation = current().proposal==="neighbors"
      ? "The community manager wants to host a resident social before next month’s leases come up for renewal. The regional manager decides whether to fund it."
      : "Review signed renewals alongside expiring leases. A regional campaign needs a site proposal or an agreed property target.";
    return {title:site.name+" · "+percent(value)+" renewed",copy:explanation,
      facts:[["November lease expirations",site.expiring+" leases up for renewal. Residents signed "+site.renewed+" renewals by Nov 30."],
        ["Austin market context","54.6% · Jan–Sep 2025 · market-rate properties with 50+ apartments, all classes combined"],
        ["U.S. Class A / Class B","About 49% / 51% on average since 2010, per the 2026 Marcus & Millichap forecast"],
        ["Property renewal target","No target supplied for this example"]]};
  }
  function describePolicy() {
    if (topic==="renewals") return {title:"Why is this renewal decision here?",
      copy:"The community manager is asking to use the resident events budget. To flag low renewals, the property would first need a renewal target for the month.",
      facts:[["Market comparison","Match the submarket, property class and expiration period before judging performance."],["Campaign decision","Check resident feedback, renewal pricing and open service issues before funding a social."]]};
    if (topic === "budget") return {title:"Who can approve this quote?",
      copy:"The community manager can approve work that fits the maintenance line. If the quote would put the property over budget, the regional manager reviews the request before it goes to the owner.",
      facts:[["Regional manager","Ask for a revised quote or recommend a one-time exception."],["Property owner","Authorize the specific expense, return it or decline it. A formal budget amendment is a separate decision."]]};
    const m = measures[topic];
    return {title:"When does the regional manager review leasing?",
      copy:"In this portfolio, the community manager brings a leasing plan to the regional manager when month-end occupancy falls below "+m.floor+"%.",
      facts:[["Occupancy goal",m.goal+"% occupied"],["Regional manager","Can approve a move-in special within budget, change tour follow-up or adjust leasing office hours."],["Property owner","Approves budget increases and signs new software agreements for this property."]]};
  }
  function describeOwner() {
    const spend = topic==="budget";
    const phase=current().phase;
    const c=current(), proposal=decisionOptions[c.proposal];
    if (phase==="ownerReview") return {title:spend?"Should the owner raise the maintenance budget?":"Should the owner fund the software pilot?",
      copy:spend?"The regional manager is asking the owner for another "+money(worksheet(site).over)+" in November maintenance. Should we approve the increase or ask for another quote?":
        "The regional manager recommends testing tours on six available units for 90 days. Would that be worth more than offering live video tours with the current team?",
      facts:[["Recommended by","Regional property manager"],["Decision owner","Property owner"]]};
    if (phase==="ownerReturned") return {title:"The owner asked for another option.",copy:"The regional manager can revise the request, try an option within budget or ask the community manager for more details.",facts:[]};
    if (phase==="declined") return {title:"The owner declined the request.",copy:"The budget stays as approved. The regional manager can work with the site on another option.",facts:[["Decision","No additional funds committed"],["Property",site.name]]};
    if (phase==="approved" || phase==="queued") return {title:"The community manager owns the follow-up.",
      copy:proposal.work,facts:[["Approved by",c.approvedBy],["What to check next",proposal.check]]};
    if (phase==="submitted") return {title:"The regional manager has the request.",
      copy:spend ? "The quote would put "+site.name+" over budget. Is the work needed this month, or should the site get a revised quote before we go to the owner?" :
        "The community manager is asking for approval. Review the site’s plan and decide what the team should do next.",
      facts:[["Site request",proposal.label],["If approved",proposal.work]]};
    if (phase==="returned") return {title:"The request is back with the community manager.",
      copy:spend?"Get a revised vendor quote and send it back to the regional manager.":"Check the guest cards or renewal offers behind the request and bring back a plan.",
      facts:[["Property",site.name],["Next reviewer","Regional property manager"]]};
    if (phase==="deferred") return {title:"The regional manager will revisit this case.",
      copy:"Review the next month-end report with the community manager.",
      facts:[["Property",site.name],["What to check next",review[topic]]]};
    if (seat==="owner") return {title:"There’s no request for the owner yet.",copy:"The regional manager reviews the site evidence before submitting an investment or budget request.",facts:[]};
    return seat === "regional" ? {title:spend?"Does this quote need to go to the owner?":"What should the leasing team do next?",
      copy:spend?"Review the financial impact, then recommend an increase to ownership or ask the community to revise its request." :
        "Review what’s happening at the property and decide whether to approve the site’s plan.",
      facts:[["Site follow-up",site.name+" community manager"],["What to check",review[topic]]]} :
      {title:"What can we handle on site?",
        copy:spend?"Check what’s left in maintenance. If the quote puts you over, send the regional manager the quote and the amount you need." :
          "Review the property report with the site team. If you need regional approval, send a plan and the numbers behind it.",
        facts:[["Property",site.name],["Report back",review[topic]]]};
  }
  function showEvidence() {
    const panel = $("#evidence"), body = $("#evidence-body"), list = document.createElement("dl");
    panel.open = false; panel.hidden = node !== "record";
    body.replaceChildren();
    if (panel.hidden) return;
    const note = document.createElement("p");
    if (topic === "budget") {
      const b = worksheet(site);
      panel.hidden = !b;
      if (!b) return;
      $("#evidence-title").textContent = "See the maintenance budget and quote";
      note.textContent = site.name+" · November maintenance budget and proposed vendor quote. Illustrative amounts.";
      rows(list,[["Original approved budget",money(b.limit)],["Already spent or committed",money(b.committed)],["Vendor quote",money(b.quote)],["Projected maintenance expense",money(b.forecast)]]);
      const report=document.createElement("a");
      report.href="atlas-brand-studio/helm.html?site="+site.id+"&group=economics#page=Waterfall";
      report.target="_blank"; report.rel="noopener";
      report.textContent="Open the community operating report in a new tab ↗";
      body.append(note,list,report); return;
    }
    if (seat==="owner" && current().phase==="ownerReview" && current().proposal==="software") {
      $("#evidence-title").textContent="See the vendor quote and terms";
      note.textContent=site.name+" · Sample technology budget, current tools and vendor terms.";
      rows(list,[["Current tools","Available-unit listings and model floor-plan tours"],["Comparison requested","Ask the current vendor what it costs to show each available unit and how it removes a tour when that unit leases."],["Proposed scope","Six vacant apartments for 90 days"],["Remaining after pilot",money(1500-1200)],["Before signature","Confirm listing compatibility, data access and the end date."]]);
      body.append(note,list); return;
    }
    const m = measures[topic], regional = seat === "regional";
    $("#evidence-title").textContent = regional ? "Compare all five communities" : "See the property report";
    note.textContent = topic === "occupancy" ? "Occupied units divided by total units. The regional manager reviews properties below "+m.floor+"%." : "Renewal rate is signed renewals divided by all November lease expirations. A lease still awaiting a decision on November 30 counts as an expiration.";
    rows(list,(regional?sites:[site]).map(s=>[s.name,s[m.numerator]+" / "+s[m.denominator]+" · "+percent(rate(s,topic))]));
    const source = document.createElement("a");
    source.href = "atlas-brand-studio/helm.html?site="+site.id+"&group="+m.group+"#page=Waterfall";
    source.target="_blank"; source.rel="noopener";
    source.textContent = "Open the "+m.name.toLowerCase()+" report in a new tab ↗";
    body.append(note,list,source);
    if (topic==="renewals") {
      const market=document.createElement("a");
      market.href="https://candysdirt.com/2025/12/23/competition-over-apartment-units-ticks-up-in-texas-just-not-in-dallas/";
      market.textContent="Austin renewal figure and sample coverage ↗";
      body.append(document.createElement("br"),market);
      const byClass=document.createElement("a");
      byClass.href="https://www.maclaren-group.com/wp-content/uploads/2026/02/2026-Multifamily-Investment-Forecast.pdf#search=Conversion%20Rates%20Above%20Historical%20Norms";
      byClass.textContent="U.S. renewal conversion by property class ↗";
      body.append(document.createElement("br"),byClass);
    }
  }
  function showCases() {
    const regional = seat === "regional", owner = seat === "owner";
    $("#case-scope").textContent = regional ? "Austin NW portfolio" : site.name;
    $("#case-intro").textContent = owner ? "What are we being asked to approve, and what will it cost?" : regional && topic==="renewals" ? "Which community is asking for help retaining residents?" : regional ? "Which properties need help with leasing or an approval to go over budget?" :
      "What can your team resolve on site, and what needs regional approval?";
    $("#seat-title").textContent = owner ? "Ownership review" : regional ? "Regional review" : "Community review";
    const focusLabels={budget:"Requests to go over budget",renewals:"Community renewal proposals",occupancy:"Communities below "+measures.occupancy.floor+"% occupancy"};
    $("#focus-label").textContent = owner ? "Property under review" : regional ? focusLabels[topic] : "Example community";
    const list = $("#case-list"); list.replaceChildren();
    const ownerScope = sites.filter(s => s===site || cases.get(s.id+"/"+topic)?.phase==="ownerReview");
    for (const s of owner ? ownerScope : regional ? applicableSites(topic) : sites) {
      const button = document.createElement("button"); button.type="button"; button.dataset.site=s.id;
      button.setAttribute("aria-pressed",String(s===site));
      let reading="";
      if (regional) reading = topic==="budget" ? " +"+money(worksheet(s).over) : " "+percent(rate(s,topic));
      button.textContent = s.name+reading; list.append(button);
    }
    document.querySelectorAll("[data-topic]").forEach(button=>{
      const key = button.dataset.topic;
      button.setAttribute("aria-pressed",String(key===topic));
      const count = applicableSites(key).length;
      let reading;
      if (regional && key==="renewals") reading=count+" community proposal"+(count===1?"":"s");
      else if (regional) reading = key === "budget" ? count+" over-budget case"+(count===1?"":"s") : count+" below "+measures[key].floor+"%";
      else if (key==="budget") {
        const phase=cases.get(site.id+"/budget")?.phase;
        const step=cases.get(site.id+"/budget")?.step;
        reading = worksheet(site) ? (["approved","scheduled"].includes(step)?"Expense authorized":phase==="local"?"Quote approved on site":flagged(site,key)?"Quote exceeds budget":"Quote fits budget") : "No quote";
      }
      else reading = percent(rate(site,key))+" at "+site.name;
      button.querySelector("span").textContent=reading;
    });
  }
  function phaseLabel(c) {
    switch (c.phase) {
      case "submitted": return "CM request · "+responses[c.proposal];
      case "ownerReview": return "Sent to the owner for approval.";
      case "ownerReturned": return "The owner asked the regional manager to revise the request.";
      case "declined": return "Property owner declined funding · no commitment made.";
      case "returned": return topic==="budget" ? "RPM requested a revised quote." : "RPM requested a site assessment.";
      case "deferred": return "The regional manager will review this again at month-end.";
      case "approved": return "Approved by "+c.approvedBy+" · "+responses[c.proposal];
      case "queued": return "Added to the site worklist · "+(c.eventFormat || responses[c.proposal])+".";
      case "local": return "Handled on site within the current budget or operating policy.";
      default: return flagged(site,topic) ? "Below the property review threshold · regional follow-up due" : "";
    }
  }
  function actionOptions() {
    const c = current(), regional = seat === "regional";
    const step = storyStep();
    if (step) return seat === step.role ? step.choices : [["visit","Continue as "+roleNames[step.role].toLowerCase()]];
    if (c.phase==="ownerReview") {
      if (seat!=="owner") return [["toOwner","Review as the property owner"]];
      return [["fund",c.proposal==="software"?"Fund the $1,200 pilot":"Approve the "+money(worksheet(site).over)+" budget increase"],["revise","Request a revised recommendation"],["decline",c.proposal==="software"?"Pass on the software pilot":"Decline the budget increase"]];
    }
    if (seat==="owner") {
      if (c.phase==="approved" || c.phase==="queued") return [["toSite","See the site team’s next step"]];
      return [["toRegional","View the regional review"]];
    }
    if (["ownerReturned","declined"].includes(c.phase) && !regional) return [["toRegional","View the regional review"]];
    if (topic==="budget" && !worksheet(site)) return [];
    if (c.phase==="local") return [];
    if (c.phase==="queued") return [["replay","Replay the handoff"]];
    if (c.phase==="approved") return regional ? [["switch","See the site team’s next step"]] : [["queue","Add to the site worklist"]];
    if (!flagged(site,topic) && !c.proposal) return [["local",topic==="budget"?"Approve the quote within budget":"Keep on the site worklist"]];
    if (!regional && c.phase==="submitted") return [["switch","Review as the regional manager"]];
    if (regional && c.phase==="returned") return [["switch","Return to the community manager"]];
    const items = campaigns[topic].filter(key=>c.phase!=="declined" || key!==c.proposal).map(key => [key,responses[key]]);
    if (regional) {
      items.push(["assess",topic==="budget"?"Return for a revised quote":responses.assess]);
      if (topic!=="budget") items.push(["defer",responses.defer]);
    }
    return items;
  }
  function updateActionLabel() {
    showSelectedAction();
    formatWebsiteCopy("#make-call, #proposal-title, #proposal-summary, #proposal-facts dt, #proposal-facts dd");
  }
  function showSelectedAction() {
    const key = choice.value, regional = seat==="regional", c=current();
    const step = storyStep();
    if (step) {
      $("#event-field").hidden=true;
      const info=step.options?.[key];
      $("#proposal-brief").hidden=!info;
      if (info) {
        $("#proposal-title").textContent=info.label;
        $("#proposal-summary").textContent=info.work;
        rows($("#proposal-facts"),[["Evidence to check",info.evidence],["What to measure",info.check]]);
      }
      action.hidden=!key;
      if (key) action.textContent=choice.selectedOptions[0].textContent;
      return;
    }
    const proposed = decisionOptions[key] ? key : ["ownerReview","approved","queued"].includes(c.phase) ? c.proposal : null;
    const brief=$("#proposal-brief");
    brief.hidden=!proposed;
    $("#event-field").hidden=!(seat==="community" && c.phase==="approved" && c.proposal==="neighbors");
    $("#event-format").value=c.eventFormat || "Taco Tuesday";
    if (proposed) {
      const option=decisionOptions[proposed];
      const facts = proposed==="software" ? [
        ["Why consider it?",option.evidence],
        ["What the Current Records Show","The leasing platform lists available homes. The tour tool shows a model floor plan. Ask the current vendor what it would cost to add tours to the available-unit listings."],
        ["What we can do now","Send a walkthrough of the available home using existing tools, or shift staff hours to offer live video tours. Compare demand and staff time."],
        ["Vendor proposal","Six apartments for 90 days. $300 setup + three months at $300 = $1,200. The sample technology line has $1,500 available."],
        ["How we’ll judge the pilot","Compare tour hours per lease, vacancy days and collected rent after costs. Confirm who can access prospect data and that the pilot ends without automatic renewal."]
      ] : [["What to review",option.evidence],["What the site will do",option.work],["What to check",option.check]];
      $("#proposal-title").textContent=proposed==="software"?"Would tours of the available units help us lease them sooner?":option.question;
      $("#proposal-summary").textContent=c.eventFormat ? "The site chose "+c.eventFormat+". Ask residents whether they met a neighbor they’ve seen again. At month-end, check how many of that month’s expiring leases renewed." : proposed==="software"?"$1,200 for six homes over 90 days. The pilot fits the technology budget. A new vendor agreement needs the owner’s signature at this property.":option.work;
      rows($("#proposal-facts"),facts);
    }
    if (!key) { action.hidden=true; return; }
    action.hidden=false;
    if (campaigns[topic].includes(key)) {
      if (key==="spend") action.textContent = regional ? "Ask the owner for "+money(worksheet(site).over)+" more" : "Request approval to go "+money(worksheet(site).over)+" over budget";
      else if (key==="software") action.textContent = regional && site.id==="laurel" ? "Compare the leasing options" :
        regional ? "Send the pilot to the owner" : "Send the pilot to the regional manager";
      else if (regional) action.textContent = {
        leasing:"Approve tour follow-up", workflow:"Approve the application fix", coverage:"Approve the schedule change",
        marketing:"Approve the listing updates", concession:"Approve the move-in special",
        renewal:"Approve renewal follow-up", neighbors:"Approve the resident social"
      }[key];
      else action.textContent = "Send the plan to the regional manager";
    } else action.textContent = choice.selectedOptions[0].textContent;
  }
  function showAction() {
    const c = current(), opts = actionOptions(), regional = seat==="regional";
    choice.replaceChildren();
    const groups=new Map();
    for (const [value,label] of opts) {
      const question=decisionOptions[value]?.question;
      if (topic==="occupancy" && question) {
        if (!groups.has(question)) {
          const group=document.createElement("optgroup");
          group.label=websiteCopyCase(question); groups.set(question,group); choice.append(group);
        }
        groups.get(question).append(new Option(websiteCopyCase(label),value));
      } else choice.append(new Option(websiteCopyCase(label),value));
    }
    if (opts.some(([key])=>key===c.proposal)) choice.value=c.proposal;
    else if (regional && opts.some(([key])=>key==="assess") && c.phase!=="ownerReturned") choice.value="assess";
    $("#response-field").hidden=opts.length<2;
    const step = storyStep();
    if (step) {
      $("#action-why").textContent=step.next || (seat!==step.role ? roleNames[step.role]+" owns this step." : step.choices.length ? "Next decision for the "+roleNames[step.role].toLowerCase()+"." : "This example is complete.");
      status.textContent=step.status || "";
      updateActionLabel(); return;
    }
    let why;
    if (c.phase==="local") why="The community manager can handle the follow-up on site.";
    else if (c.phase==="ownerReview") why=seat==="owner"?"Approve the request, ask for another option or decline.":"The regional manager sent the request to the owner.";
    else if (c.phase==="ownerReturned") why="The owner wants another option from the regional manager.";
    else if (c.phase==="declined") why="The owner declined. The regional manager can look at options within budget.";
    else if (!opts.length) why="There’s no maintenance quote to review for this property.";
    else if (["approved","queued"].includes(c.phase)) why=seat==="community"?decisionOptions[c.proposal].work:decisionOptions[c.proposal].check;
    else if (seat==="owner") why="The regional manager hasn’t sent the owner a request for this item.";
    else if (!flagged(site,topic) && !c.proposal) why="The community manager can handle this on site.";
    else if (regional && c.phase==="submitted" && topic==="occupancy" && site.id==="laurel" && c.proposal==="leasing") why="We held 31 tours and signed nine new leases in November. The community manager wants the team to pull the guest cards and call the prospects who toured but haven’t applied.";
    else if (regional && c.phase==="submitted" && topic==="budget") why="Is the work needed this month? Review the quote before you ask the owner to increase the maintenance line.";
    else if (regional && c.phase==="submitted") why="The community manager sent a plan for approval. Review the request and decide what the site should do.";
    else if (regional && c.proposal==="software") why="A tour vendor contacted the region. Compare its proposal with what the site can do today, then decide whether to take it to the owner.";
    else if (regional) why="Pick the next step for the site. Check with the owner before increasing a budget line or signing a new software agreement.";
    else why=topic==="budget"?"Send the regional manager the vendor quote and the amount over budget." : "Choose the leasing or renewal plan you want the regional manager to review.";
    $("#action-why").textContent=why;
    status.textContent=phaseLabel(c);
    updateActionLabel();
  }
  function rememberDecision(c, label) {
    (c.history ||= []).push(roleNames[seat]+" · "+label);
  }
  function formatWebsiteCopy(selectors) {
    document.querySelectorAll(selectors).forEach(element => {
      element.textContent = websiteCopyCase(element.textContent);
    });
  }
  function render(announce=true) {
    selectSite(); showCases();
    document.querySelectorAll("[data-seat]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.seat===seat)));
    const examples = {
      record:seat==="owner" && current().phase==="ownerReview" && current().proposal==="software" ? "Investment request" : {occupancy:"Occupancy report",renewals:"Expiring leases",budget:"Maintenance budget"}[topic],
      policy: {budget:"Spending limit",occupancy:"Review threshold",renewals:"Event approvals"}[topic], owner:decisionRole()
    };
    document.querySelectorAll("[data-globe-node]").forEach(b=>{
      const id=b.dataset.globeNode;
      b.setAttribute("aria-pressed",String(id===node));
      b.querySelector("strong").textContent=examples[id];
    });
    const step=storyStep();
    let view;
    if (node==="policy") view=describePolicy();
    else if (step && node==="owner") view={title:step.title,copy:step.copy,facts:[["Responsible now",roleNames[step.role]],...(step.facts || [])]};
    else if (step) view=step;
    else view=node==="record"?describeRecord():describeOwner();
    $("#node-kind").textContent=(step?"Illustrative case · ":"")+kinds[node]+" / "+names[topic];
    $("#detail-title").textContent=view.title; $("#detail-copy").textContent=view.copy;
    rows($("#detail-rows"),view.facts || []); showEvidence();
    const historyPanel=$("#case-history"), entries=current().history || [];
    historyPanel.hidden=!entries.length; historyPanel.open=false;
    historyPanel.querySelector("ol").replaceChildren(...entries.map(label=>{
      const item=document.createElement("li"); item.textContent=label; return item;
    }));
    if (step?.check && node==="record") {
      const checklist=document.createElement("p");
      checklist.textContent="Agent checklist · "+step.check;
      $("#evidence-body").prepend(checklist);
    }
    showAction();
    formatWebsiteCopy("#case-scope, #case-intro, #seat-title, #focus-label, #case-list button, [data-topic] span, [data-globe-node] strong, #node-kind, #detail-title, #detail-copy, #detail-rows dt, #detail-rows dd, #evidence-title, #evidence-body p, #evidence-body dt, #evidence-body dd, #evidence-body a, #case-history li, #action-why, #decision-status");
    if (announce) {
      $("#view-status").textContent=websiteCopyCase(seat+" review. "+site.name+". "+view.title);
      const url=new URL(location.href);
      for (const [key,value] of Object.entries({seat,topic,node,site:site.id})) url.searchParams.set(key,value);
      if (current().story==="leasing") url.searchParams.set("example","investment");
      else if (site.id==="laurel" && topic==="renewals") url.searchParams.set("example","social");
      else url.searchParams.delete("example");
      window.history.replaceState(window.history.state,"",url);
    }
  }
  function inspect(next,readOnMobile=false) {
    node=next; render(); cloud?.focus(node);
    if (readOnMobile && matchMedia("(max-width:700px)").matches) {
      const heading=$("#seat-title");heading.tabIndex=-1;heading.focus({preventScroll:true});
      heading.scrollIntoView({block:"start",behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"instant":"smooth"});
    }
  }
  document.querySelectorAll("[data-globe-node]").forEach(b=>b.addEventListener("click",()=>inspect(b.dataset.globeNode,true)));
  document.querySelectorAll("[data-seat]").forEach(b=>b.addEventListener("click",()=>{seat=b.dataset.seat;inspect("record");}));
  document.querySelectorAll("[data-topic]").forEach(b=>b.addEventListener("click",()=>{topic=b.dataset.topic;inspect("record");}));
  $("#case-list").addEventListener("click",e=>{
    const button=e.target.closest("[data-site]");if(!button)return;
    site=sites.find(s=>s.id===button.dataset.site);inspect("record",true);
    if (!matchMedia("(max-width:700px)").matches) $("#case-list [aria-pressed=true]").focus({preventScroll:true});
  });
  $("#reset-view").addEventListener("click",()=>{cloud?.reset();$("#view-status").textContent="Atlas Knowledge Cloud Overview.";});
  choice.addEventListener("change",updateActionLabel);
  action.addEventListener("click",()=>{
    const c=current(), key=choice.value;
    const step=storyStep();
    if (step) {
      if (seat===step.role && key==="otherResponses" && c.story==="leasing" && c.step==="compare") {
        delete c.story; delete c.step; c.phase="submitted"; c.proposal="leasing"; inspect("record"); return;
      }
      if (seat===step.role && step.choices.some(([next])=>next===key)) {
        rememberDecision(c,choice.selectedOptions[0].textContent); c.step=key;
      }
      else if (key!=="visit") return;
      seat=storyStep().role; node="record"; render(); cloud?.handoff();
      $("#detail-title").focus(); return;
    }
    const destinations={toOwner:"owner",toSite:"community",toRegional:"regional"};
    if (destinations[key]) {seat=destinations[key];inspect("owner");return;}
    if (key==="switch") {seat=seat==="regional"?"community":"regional";inspect("record");return;}
    if (key==="replay") {
      $("#room-title").scrollIntoView({block:"nearest"}); cloud?.handoff();return;
    }
    if (key==="neighbors" || (key==="queue" && c.proposal==="neighbors")) rememberDecision(c,action.textContent);
    if (key==="local") c.phase="local";
    else if (key==="queue") {
      if (c.proposal==="neighbors" && site.id==="laurel") {
        c.eventFormat=$("#event-format").value;
        c.story="social"; c.step="queued";
      }
      c.phase="queued";
    }
    else if (key==="fund" && seat==="owner" && c.phase==="ownerReview") {c.phase="approved";c.approvedBy="Property owner";}
    else if (key==="revise" && seat==="owner" && c.phase==="ownerReview") c.phase="ownerReturned";
    else if (key==="decline" && seat==="owner" && c.phase==="ownerReview") c.phase="declined";
    else if (key==="assess") c.phase="returned";
    else if (key==="defer") c.phase="deferred";
    else if (campaigns[topic].includes(key)) {
      c.proposal=key;
      if (seat==="community") c.phase="submitted";
      else if (key==="software" && site.id==="laurel") {c.story="leasing"; c.step="outcome";}
      else if (needsOwner(key)) c.phase="ownerReview";
      else {c.phase="approved";c.approvedBy="Regional property manager";}
    }
    else return;
    node=storyStep()?"record":"owner";render();
    if (key==="local") cloud?.focus(node); else cloud?.handoff();
  });
  render(false);
  if (params.has("node")) cloud?.focus(node,false);
})();

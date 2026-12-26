"use strict";

const PortfolioCase = (() => {
  // November HELM waterfall. Signed renewals count only leases expiring in November.
  const sites = [
    {id:"aster",name:"Aster Court",occupied:114,units:120,renewed:10,expiring:14},
    {id:"laurel",name:"Laurel House",occupied:144,units:160,renewed:12,expiring:20},
    {id:"cedar",name:"Cedar Grove",occupied:192,units:200,renewed:17,expiring:22},
    {id:"willow",name:"Willow Park",occupied:137,units:144,renewed:12,expiring:16},
    {id:"oak",name:"Oak Terrace",occupied:167,units:180,renewed:13,expiring:19}
  ];
  // These floors and budget worksheets are scenario inputs, separate from report facts.
  const measures = {
    occupancy:{name:"Occupancy",goal:96.5,floor:93,numerator:"occupied",denominator:"units",group:"occupancy"},
    renewals:{name:"Renewal rate",numerator:"renewed",denominator:"expiring",group:"renewals"}
  };
  const budgets = {
    cedar:{limit:12000,committed:11400,quote:1800},
    laurel:{limit:9000,committed:8300,quote:600}
  };
  const money = n => new Intl.NumberFormat("en-US",{style:"currency",currency:"USD",maximumFractionDigits:0}).format(n);
  const percent = n => n.toFixed(1) + "%";
  function rate(site,topic) {
    const metric = measures[topic];
    return 100 * site[metric.numerator] / site[metric.denominator];
  }
  function homesToGoal(site) {
    return Math.max(0, Math.ceil(site.units * measures.occupancy.goal / 100) - site.occupied);
  }
  function flagged(site,topic) {
    if (topic === "budget") {
      const b = budgets[site.id];
      return Boolean(b && b.committed + b.quote > b.limit);
    }
    return Number.isFinite(measures[topic].floor) && rate(site,topic) < measures[topic].floor;
  }
  function exceptions(topic) {
    const result = sites.filter(site => flagged(site,topic));
    return topic === "budget" ? result : result.sort((a,b) => rate(a,topic)-rate(b,topic));
  }
  return {sites,measures,budgets,money,percent,rate,homesToGoal,flagged,exceptions};
})();

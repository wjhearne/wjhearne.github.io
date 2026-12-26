"use strict";

const AtlasWebFrame = (() => {
  // The outer cuts and inset ridges share vertices so each bevel meets its neighbor exactly.
  const left = {
    outline: [[30.6,45.91],[33.4,48.08],[36.5,49.84],[40.3,51.28],[45.55,52.28],[35.9,71.45],[51.6,71.45],[55.75,79.65],[31.9,79.65],[26.9,90],[10.7,90]],
    ridge: [[31.09,47.87],[32.71,49.12],[35.97,50.97],[39.96,52.49],[43.69,53.2],[33.87,72.7],[50.83,72.7],[53.72,78.4],[31.12,78.4],[26.12,88.75],[12.64,88.75]],
    planes: ["#B7BDCB","#ADB5C5","#A2ACBD","#939EB2","#FBFCFF","#8A95A9","#DEE4EE","#F4F7FC","#FBFCFF","#F4F7FC","#727D94"]
  };
  const right = {
    outline: [[50.45,52.28],[55.7,51.28],[59.5,49.84],[62.6,48.08],[65.4,45.91],[85.3,90],[69.1,90]],
    ridge: [[52.3,53.2],[56.04,52.49],[60.03,50.97],[63.29,49.12],[64.91,47.87],[83.36,88.75],[69.88,88.75]],
    planes: ["#828EA2","#79869B","#768299","#727D94","#E1E7F1","#F4F7FC","#A8B1C2"]
  };
  const polygon = points => "M"+points.map(pair => pair.join(" ")).join("L")+"Z";
  const inner = "M24.3 21.45C26.15 34.35 35.8 44.2 48 44.2S69.85 34.35 71.7 21.45";
  const outside = "C72.1 37.9 62.2 49.2 48 49.2S23.9 37.9 24.3 21.45Z";
  const originalPaths = [polygon(left.outline),polygon(right.outline),inner+outside];
  // Contact-finish A studies keep the shoulders under the same points of the chalice.
  function contactPaths(shape) {
    if(!shape || shape==="original") return originalPaths;
    const l=left.outline.map(point=>point.slice());
    const r=right.outline.map(point=>point.slice());
    l[6][0]+=3.5;
    l[7][0]+=3.5;
    if(shape==="left") {
      // Pivot the inside cut at the left shoulder; both segments meet the crossbar cleanly.
      for(const i of [5,8,9]) l[i][0]-=1.2*(l[i][1]-l[4][1])/(l[9][1]-l[4][1]);
    }
    if(shape==="right") r[5][0]-=1.2; // The inner edge controls the crossbar gap.
    return [polygon(l),polygon(r),originalPaths[2]];
  }
  const paths=contactPaths("left");
  // The two saved finishes retain the outlines they were approved for comparison with.
  const pathsForFinish=finish=>finish==="contact"?paths:originalPaths;
  const keyline = 'stroke="#4A4960" stroke-width=".64" stroke-linejoin="miter" stroke-miterlimit="2" paint-order="stroke fill"';
  const sphereTransform = "translate(48 22) scale(1.24) translate(-48 -20)";
  const crop = {centerY:22,size:42.4};
  const defaultFinish="contact";
  function lightContact(shadows,{base,cradle,sphereY,sphereOpacity}) {
    const approach=Math.max(0,1-Math.abs(sphereY)/7)*sphereOpacity;
    shadows.forEach((shadow,i)=>shadow.setAttribute("opacity",i===2?approach:base*cradle));
  }
  function definitions(id,finish=defaultFinish,cuts=pathsForFinish(finish)) {
    // The darker side faces northwest. The soft treatments light the material across its face.
    const fog=finish==="soft"?["#B7BFCE","#E4E7EE","#F9FAFC"]:
      finish==="contact"?["#DCE0E8","#E7E9EE","#F0F2F6"]:["#C7CDD9","#E7E9EE","#F8FAFC"];
    let defs='<linearGradient id="'+id+'-fog" gradientUnits="userSpaceOnUse" x1="27" y1="46" x2="72" y2="91">'
      +'<stop stop-color="'+fog[0]+'"/><stop offset=".56" stop-color="'+fog[1]+'"/><stop offset="1" stop-color="'+fog[2]+'"/></linearGradient>'
      +'<linearGradient id="'+id+'-teal" gradientUnits="userSpaceOnUse" x1="27" y1="27" x2="62" y2="49">'
      +'<stop stop-color="#087678"/><stop offset=".53" stop-color="#00B2AD"/><stop offset=".83" stop-color="#04D2C6"/><stop offset="1" stop-color="#3ADCD0"/></linearGradient>'
      +'<linearGradient id="'+id+'-lip" gradientUnits="userSpaceOnUse" x1="30" y1="29" x2="64" y2="49">'
      +'<stop stop-color="#127E80"/><stop offset=".5" stop-color="#0BB8B3"/><stop offset=".82" stop-color="#6BE5D9"/><stop offset="1" stop-color="#B4F8EC"/></linearGradient>';
    if(finish==="contact") {
      defs+=cuts.map((d,i)=>'<clipPath id="'+id+'-clip-'+i+'"><path d="'+d+'"/></clipPath>').join("")
        +'<filter id="'+id+'-diffuse" filterUnits="userSpaceOnUse" x="0" y="-5" width="96" height="102" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="1.65"/></filter>';
    }
    return defs;
  }
  function surface(i,id,innerRimColor="#116C72",finish=defaultFinish,cuts=pathsForFinish(finish)) {
    const isCup = i===2;
    const outline=finish==="bevel"?keyline:'stroke="#4A4960" stroke-opacity=".72" stroke-width=".38" stroke-linejoin="miter" paint-order="stroke fill"';
    const face = '<path d="'+cuts[i]+'" fill="url(#'+id+(isCup?'-teal':'-fog')+')" '+outline+'/>';
    if(finish==="soft") return face;
    if(finish==="contact") {
      // Clip the cast shade to the receiving material so the two real gaps stay transparent.
      const caster=isCup?'<ellipse cx="46.9" cy="23.7" rx="20.1" ry="21.6" fill="'+innerRimColor+'"/>':
        '<path d="'+paths[2]+'" transform="translate(-1.15 3.7)" fill="#414C61"/>';
      return face+'<g clip-path="url(#'+id+'-clip-'+i+')"><g class="contact-shade"><g opacity="'+(isCup?".78":".53")+'" filter="url(#'+id+'-diffuse)">'+caster+'</g></g></g>';
    }
    if (isCup) {
      const innerRim = inner+"C70.85 35.65 60.6 45.22 48 45.22S25.15 35.65 24.3 21.45Z";
      const outerLip = "M24.3 21.45C24.85 36.95 34.85 47.95 48 47.95S71.15 36.95 71.7 21.45"+outside;
      return face+'<path d="'+innerRim+'" fill="'+innerRimColor+'"/><path d="'+outerLip+'" fill="url(#'+id+'-lip)"/>';
    }
    const {outline:vertices,ridge,planes} = i===0 ? left : right;
    return face+planes.map((fill,j) => {
      const next=(j+1)%vertices.length;
      const bevel=polygon([vertices[j],vertices[next],ridge[next],ridge[j]]);
      return '<path d="'+bevel+'" fill="'+fill+'"/>';
    }).join("");
  }
  return {defaultFinish,lightContact,paths,pathsForFinish,contactPaths,keyline,sphereTransform,crop,definitions,surface};
})();

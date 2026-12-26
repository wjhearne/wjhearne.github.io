"use strict";

const SplitSpheres = (() => {
  const labels = {meridian: "Meridian", contour: "Contour", synapse: "Synapse"};
  const radius = 15.4, radians = Math.PI / 180, roll = 14 * radians;
  const teal = "#04D2C6", lavender = "#BDB0FF";
  const numbers = p => p.slice(0, 2).map(n => n.toFixed(2)).join(" ");

  // Author the folds in longitude and latitude. The same sphere supplies the still and moving mark.
  function project([longitude, latitude], yaw) {
    const a = longitude * radians + yaw, b = latitude * radians;
    const x = Math.sin(a) * Math.cos(b), y = -Math.sin(b);
    return [48 + radius * (x * Math.cos(roll) - y * Math.sin(roll)),
            20 + radius * (x * Math.sin(roll) + y * Math.cos(roll)), Math.cos(a) * Math.cos(b)];
  }
  function line(points, yaw) {
    let previousVisible = false, d = "";
    for (const point of points) {
      const p = project(point, yaw), visible = p[2] >= -.00001;
      if (visible) d += (previousVisible ? "L" : "M") + numbers(p);
      previousVisible = visible;
    }
    return d;
  }
  function curve(stops) {
    const result = [];
    for (let i = 0; i < stops.length - 1; i++) {
      const a = stops[Math.max(0, i-1)], b = stops[i], c = stops[i+1], d = stops[Math.min(stops.length-1, i+2)];
      for (let j = 0; j < 6; j++) {
        const t = j / 6;
        result.push(b.map((v,k) => .5 * (2*v + (c[k]-a[k])*t
          + (2*a[k]-5*v+4*c[k]-d[k])*t*t + (3*v-a[k]-3*c[k]+d[k])*t*t*t)));
      }
    }
    return [...result, stops.at(-1)];
  }
  const meridian = [
    [[-90,51],[-63,52],[-45,46],[-29,32],[-20,8],[-18,-20],[-24,-46],[-40,-69]],
    [[-86,33],[-67,30],[-53,14],[-47,-6],[-48,-34],[-57,-52]],
    [[12,70],[24,53],[39,30],[52,11],[70,0],[94,-2]],
    [[17,38],[27,19],[42,-4],[60,-20],[87,-23]]
  ].map(curve);
  const contours = [
    [[-6,74],[-34,66],[-57,53],[-64,38],[-51,30],[-35,33],[-23,25],[-24,14],[-40,5],[-57,-2],[-65,-17],[-62,-39],[-44,-58],[-15,-73]],
    [[-6,58],[-29,53],[-42,45],[-42,41],[-28,41],[-15,34],[-13,19],[-20,5],[-36,-5],[-46,-17],[-44,-34],[-33,-44],[-12,-52]],
    [[-5,-5],[-17,-10],[-28,-21],[-26,-31],[-13,-38]],
    [[7,70],[24,64],[45,52],[59,39],[64,25],[57,17],[43,14],[31,7],[30,-5],[42,-17],[62,-25],[79,-38]],
    [[9,53],[28,48],[43,36],[46,28],[37,23],[22,18],[14,8],[14,-9],[27,-25],[52,-39],[62,-55]],
    [[7,-21],[17,-38],[34,-51],[39,-63],[29,-73]]
  ].map(curve);
  const seam = Array.from({length: 61}, (_,i) => [0, 90 - 3*i]);
  const rearSeam = seam.map(([,lat]) => [180,lat]);
  function shellGradients(tealLight,violetLight) {
    return '<radialGradient id="shell-t" '+tealLight+'><stop stop-color="#36B7BB"/><stop offset=".42" stop-color="#15525D"/><stop offset=".81" stop-color="#142A3C"/><stop offset="1" stop-color="#0D0C1F"/></radialGradient>'
      +'<radialGradient id="shell-v" '+violetLight+'><stop stop-color="#8A88CB"/><stop offset=".45" stop-color="#504D82"/><stop offset=".83" stop-color="#25233E"/><stop offset="1" stop-color="#111122"/></radialGradient>';
  }
  const shellColors = shellGradients('cx="28%" cy="20%" r="86%"','cx="27%" cy="16%" r="94%"');
  const path = (d, color, width, opacity = 1) => '<path d="'+d+'" fill="none" stroke="'+color+'" stroke-width="'+width+'" opacity="'+opacity+'"/>';
  // The Web shell shares the fixed southeast light on the chalice as the two hemispheres turn.
  const southeast = 'gradientUnits="userSpaceOnUse" cx="54" cy="26.5" r="28"';
  const webShellColors = shellGradients(southeast,southeast);
  const net = [], vertices = [], hemispheres = {};
  for (const sign of [-1,1]) {
    const rows = Array.from({length:9}, (_,r) => Array.from({length:8}, (_,c) => [
      sign * (7 + c * 15.1 + 3 * Math.sin(2.3*r + 1.7*c)),
      73 - r * 18.1 + 4.8 * Math.sin(1.9*r + 2.8*c + sign)
    ]));
    hemispheres[sign] = rows;
    rows.forEach((row,r) => row.forEach((p,c) => {
      vertices.push({p, sign, major:(r*7+c*5)%12===1});
      if (c) net.push([p,row[c-1],sign]);
      if (r) net.push([p,rows[r-1][c],sign]);
      if (r && c) net.push([p,rows[r-1][c-1],sign]);
    }));
  }
  function circuitry(yaw) {
    let result = "";
    for (const sign of [-1,1]) {
      const d = net.filter(edge=>edge[2]===sign).map(([a,b]) => line([a,b],yaw)).join("");
      result += path(d, sign<0 ? teal : lavender, .34, .79);
    }
    for (const {p,sign,major} of vertices) {
      const [x,y,z] = project(p,yaw);
      if (z < .08) continue;
      result += '<circle cx="'+x.toFixed(2)+'" cy="'+y.toFixed(2)+'" r="'+(major ? .46 : .25)+'" fill="'+(sign<0 ? teal : "#9786E8")+'"/>';
    }
    return result;
  }
  // Every daughter starts at its parent's last point. White belongs to completed leaves only.
  const junction = [0,15], relayJoint = [0,-11];
  const leftTip = hemispheres[-1][5][2], rightTip = hemispheres[1][6][3];
  const lowerTip = hemispheres[-1][7][1];
  const pulseNames = {web:"Web", relay:"Relay", fork:"Fork", confluence:"Confluence"};
  const pulseNotes = {
    web:"The center sends light along the spokes. Each pulse crosses the web and returns to the same hub. Replay to change the paths.",
    relay:"One signal follows the main vein and curls into a single terminal.",
    fork:"The main vein divides. Two tips turn white as the signal reaches each one.",
    confluence:"Teal and violet meet at the seam. One pulse continues to the lower tip."
  };
  const orbitDuration = 1000, travelTime = 1000, afterglowTime = 500;
  const pulseDuration = 1700; // Allows 200 ms for staggered launches.
  const clamp01 = n => Math.min(1,Math.max(0,n));
  const ease = n => { const x=clamp01(n); return x*x*(3-2*x); };
  const assembled = 1000, orbitEnd = assembled + orbitDuration, signalStart = orbitEnd - 200;
  const timing = {assembled, orbitEnd, signalStart, end:signalStart + pulseDuration};
  const orbitYaw = progress => 360 * ease(progress);
  function sequenceAt(ms) {
    const a=clamp01(ms/timing.assembled);
    const base=ease(a/.36), cradle=ease((a-.15)/.36), drop=clamp01((a-.31)/.66);
    return {
      base, cradle, sphereOpacity:ease(drop*3.8),
      sphereY:-17*Math.exp(-5.3*drop)*Math.cos(7.3*drop)*(1-drop),
      yaw:orbitYaw((ms-timing.assembled)/orbitDuration),
      pulse:(ms-timing.signalStart)/pulseDuration
    };
  }
  function projectedTrack(points,yaw) {
    return measureTrack(points.map(p=>project(p,yaw)));
  }
  function measureTrack(xy) {
    const lengths = [0];
    for (let i=1;i<xy.length;i++) lengths.push(lengths[i-1]+Math.hypot(xy[i][0]-xy[i-1][0],xy[i][1]-xy[i-1][1]));
    return {xy,lengths};
  }
  function segment(stops, start, end, hue, terminal = false) {
    const points=curve(stops), tip=stops.at(-1);
    const neighbors=terminal ? net.filter(([a,b])=>a===tip || b===tip).map(([a,b])=>a===tip?b:a) : [];
    return {points,rest:projectedTrack(points,-15*radians),start,end,hue,terminal,neighbors};
  }
  const sequences = {
    relay:[
      segment([[0,76],[0,50],[0,20],relayJoint],.06,.39,teal),
      segment([relayJoint,[7,-23],[24,-23],[36,-12],[47,-16],rightTip],.39,.74,"#A68AFF",true)
    ],
    fork:[
      segment([[0,78],[0,54],[0,32],junction],.06,.36,teal),
      segment([junction,[-11,13],[-18,2],[-30,-1],leftTip],.36,.61,teal,true),
      segment([junction,[12,18],[25,9],[28,-6],[43,-16],rightTip],.36,.76,"#A68AFF",true)
    ],
    confluence:[
      segment([hemispheres[-1][2][2],[-33,32],[-23,31],[-14,20],junction],.07,.42,teal),
      segment([hemispheres[1][1][3],[45,43],[28,38],[20,24],junction],.07,.42,"#A68AFF"),
      segment([junction,[0,-1],[0,-24],[0,-38],[-10,-48],lowerTip],.42,.75,"#6DABFF",true)
    ]
  };
  // Place junctions on the front of the glass. Invert the resting projection so drawn and lit strands coincide as the globe turns.
  const webHub=[15,0];
  function webPoint(x,y) {
    const u=(x*Math.cos(roll)+y*Math.sin(roll))/radius;
    const v=(-x*Math.sin(roll)+y*Math.cos(roll))/radius;
    const z=Math.sqrt(Math.max(0,1-u*u-v*v));
    return [15+Math.atan2(u,z)/radians,-Math.asin(v)/radians];
  }
  function strand(a,b,bow) {
    const dx=b.x-a.x, dy=b.y-a.y, length=Math.hypot(dx,dy);
    const middle=webPoint((a.x+b.x)/2-bow*dy/length,(a.y+b.y)/2+bow*dx/length);
    return curve([a.p,middle,b.p]);
  }
  // Each row gives a junction, its parent, its drawn position and the lateral bow of its strand.
  // Forks near the upper-left shoulder pack into small cells. Long strands span the open east and south.
  const branches=[
    ["shoulder","hub",-3.5,-2.7,.26], ["knot","shoulder",-6.9,-4.1,.35],
    ["westFork","knot",-10.6,-3.4,-.24], ["west","westFork",-14.1,-1.8,.42],
    ["brow","westFork",-10.4,-6.4,.18], ["rim","brow",-12.3,-7.4,-.22],
    ["highKnot","knot",-7.5,-7.6,.36], ["ridge","highKnot",-9.5,-10.6,-.22],
    ["cleft","highKnot",-4.6,-9.0,.32], ["highRim","cleft",-5.5,-13.3,-.3],
    ["stitch","knot",-5.1,-6.0,-.21], ["spur","shoulder",-2.8,-6.2,.22],
    ["crown","hub",.9,-6.9,.58], ["notch","crown",-2.2,-10.1,-.57],
    ["peak","notch",.45,-14.6,.45], ["northEast","crown",5.5,-12.5,1.0],
    ["east","hub",6.65,-2.3,.53], ["rise","east",8.1,-6.7,-.57],
    ["eastRim","rise",13.3,-5.5,.71], ["shelf","east",11.9,3.55,.96],
    ["eastTip","shelf",10.6,9.8,-.64], ["edge","shelf",14.65,.5,.43],
    ["south","hub",2.55,6.2,-.68], ["bend","south",.2,10.8,.49],
    ["southTip","bend",4.1,13.9,-.6], ["southEast","south",7.95,10.55,.66],
    ["return","hub",-5.2,2.3,-.32], ["ledge","return",-10.8,3.8,.48],
    ["lowWest","ledge",-13.0,6.1,-.31], ["saddle","return",-6.9,8.05,-.84],
    ["foot","saddle",-7.2,12.8,.35], ["basin","saddle",-2.55,13.7,-.49]
  ];
  const webJunctions=new Map([["hub",{x:0,y:0,p:webHub,route:[webHub]}]]);
  const webStrands=[];
  for(const [id,parentId,x,y,bow] of branches) {
    const parent=webJunctions.get(parentId), node={x,y,p:webPoint(x,y)};
    const points=strand(parent,node,bow);
    node.route=parent.route.concat(points.slice(1));
    webJunctions.set(id,node);
    webStrands.push(points);
  }
  const crossings=[
    ["west","rim",.74], ["brow","highKnot",-.31], ["rim","ridge",.4],
    ["westFork","ledge",.76], ["knot","return",-.44], ["highKnot","stitch",.12],
    ["stitch","spur",-.36], ["stitch","cleft",.36], ["spur","crown",.38],
    ["cleft","notch",-.35], ["ridge","highRim",.64], ["highRim","peak",.37],
    ["notch","northEast",-.83], ["northEast","rise",1.08], ["crown","east",-.93],
    ["eastRim","edge",-.87], ["shelf","south",1.22], ["eastTip","southEast",.46],
    ["southEast","southTip",1.05], ["bend","saddle",-.91], ["south","return",-1.04],
    ["basin","bend",.44], ["foot","lowWest",.96]
  ];
  const webLoops=crossings.map(([from,to,bow])=>{
    const a=webJunctions.get(from), b=webJunctions.get(to), bridge=strand(a,b,bow);
    webStrands.push(bridge);
    return a.route.concat(bridge.slice(1),b.route.slice(0,-1).reverse());
  });
  // The rear network only crosses the visible limb during a turn.
  const rearStrands=webStrands.map(points=>points.map(([lon,lat])=>[lon+180,-lat]));
  const globeStrands=webStrands.concat(rearStrands);
  const webWire="#BBBBC3";
  function restingWeb(yaw,split) {
    // A single stroke also keeps intersections from accumulating opacity.
    const wires=[split,line(contours[1],yaw),line(contours[4],yaw)];
    for(const [a,b] of net) wires.push(line([a,b],yaw));
    for(const strand of globeStrands) wires.push(line(strand,yaw));
    return path(wires.join(""),webWire,.23,.49);
  }
  function makeWebPlan(random=Math.random, loops=webLoops, measure=points=>projectedTrack(points,-15*radians), count=random()<.55?5:6) {
    const packets=[];
    const hues=[teal,"#A68AFF","#6DABFF",teal,"#A68AFF","#6DABFF"];
    // Sample across the whole web each time. Vary the starting region, crossing and direction.
    const offset=Math.floor(random()*loops.length);
    for(let i=0;i<count;i++) {
      const first=Math.floor(i*loops.length/count), after=Math.floor((i+1)*loops.length/count);
      const route=loops[(offset+first+Math.floor(random()*(after-first)))%loops.length];
      const points=random()<.5?route:route.slice().reverse();
      const start=(20+i*31+random()*18)/pulseDuration;
      packets.push({points,rest:measure(points),hue:hues[i],
        start,end:start+travelTime/pulseDuration});
    }
    return {packets,lastReturn:Math.max(...packets.map(p=>p.end))};
  }
  const sampleWeb=makeWebPlan(()=>.46);
  function veins(pattern,yaw) {
    return sequences[pattern].map(({points,hue})=>{
      const d=line(points,yaw);
      return path(d,"#0D0C1F",1.7,.9)+path(d,hue,.67,.84);
    }).join("");
  }
  function pointAt(s, distance) {
    const index = s.lengths.findIndex(n => n >= distance);
    if (index === 0) return s.xy[0];
    if (index < 0) return s.xy.at(-1);
    const a=s.xy[index-1], b=s.xy[index];
    const blend=(distance-s.lengths[index-1])/(s.lengths[index]-s.lengths[index-1]);
    return [a[0]+(b[0]-a[0])*blend,a[1]+(b[1]-a[1])*blend];
  }
  function traceSegment(s, from, to) {
    const total=s.lengths.at(-1), tail=total*clamp01(from), head=total*clamp01(to);
    const a=pointAt(s,tail), b=pointAt(s,head);
    let d="M"+numbers(a);
    s.xy.forEach((p,i)=>{if(s.lengths[i]>tail && s.lengths[i]<head) d+="L"+numbers(p);});
    return {d:d+"L"+numbers(b), tip:b};
  }
  function lightDot(p,r,fill,opacity,terminal=false) {
    return '<circle '+(terminal?'data-arrival="true" ':'')+'cx="'+p[0].toFixed(2)+'" cy="'+p[1].toFixed(2)+'" r="'+r.toFixed(2)+'" fill="'+fill+'" stroke="none" opacity="'+opacity.toFixed(3)+'"/>';
  }
  const peaks = {"#04D2C6":[127,255,246],"#A68AFF":[223,195,255],"#6DABFF":[174,227,255]};
  function energized(hue,amount) {
    const base=Number.parseInt(hue.slice(1),16);
    const rgb=[base>>16,(base>>8)&255,base&255];
    const peak=peaks[hue] || rgb.map(v=>v+(255-v)*.60);
    return "rgb("+rgb.map((v,i)=>Math.round(v+(peak[i]-v)*clamp01(amount))).join(",")+")";
  }
  function bloom(p,r,hue,amount) {
    return lightDot(p,r*1.7,hue,.08*amount)+lightDot(p,r*1.25,hue,.16*amount)+lightDot(p,r*.84,hue,.32*amount);
  }
  function arrival(s,yaw,phase) {
    const p=project(s.points.at(-1),yaw);
    const spread=1-(1-phase)**2, fade=1-ease(phase);
    const hot=energized(s.hue,1);
    let rays="";
    for(const neighbor of s.neighbors) {
      const q=project(neighbor,yaw);
      if(q[2]<0) continue;
      const end=[p[0]+(q[0]-p[0])*spread,p[1]+(q[1]-p[1])*spread];
      const d="M"+numbers(p)+"L"+numbers(end);
      rays+=path(d,s.hue,1.35,fade*.54)+path(d,hot,.49,fade);
    }
    const radius=1.1+4.1*spread;
    const ring='<circle cx="'+p[0].toFixed(2)+'" cy="'+p[1].toFixed(2)+'" r="'+radius.toFixed(2)+'" fill="none" stroke="'+hot+'" stroke-width=".5" opacity="'+(.78*fade).toFixed(3)+'"/>';
    return bloom(p,2.5+spread*1.8,s.hue,fade)+rays+ring+lightDot(p,1.42+.42*Math.sin(Math.PI*phase),hot,fade)
      +lightDot(p,1.22+.25*Math.sin(Math.PI*phase),"#FFFFFF",Math.min(1,.7+phase*4)*fade,true);
  }
  function travellingLight(track,head,hue,charge,reach,scale=1) {
    const tail=Math.max(0,head-reach), {d,tip}=traceSegment(track,tail,head);
    const hot=energized(hue,.57+.43*charge);
    let ink=path(d,hue,(3.3+charge)*scale,.18)+path(d,hue,(1.65+.3*charge)*scale,.8);
    for(let band=0;band<6;band++) {
      const v=(band+1)/6;
      const part=traceSegment(track,tail+(head-tail)*band/6,tail+(head-tail)*v);
      ink+=path(part.d,energized(hue,v*(.57+.43*charge)),(.65+v*.78)*scale,.46+.54*v);
    }
    return ink+bloom(tip,(1.55+charge*.56)*scale,hue,.9)+lightDot(tip,(.87+.41*charge)*scale,hot,1);
  }
  function webPulse(t,yawOffset,plan) {
    const yaw=(-15+yawOffset)*radians, hub=project(webHub,yaw);
    const hubHue=plan.hubHue || teal;
    let trails="",ink="",returned=0;
    for(const p of plan.packets) {
      if(t>=p.end) returned++;
      if(t<p.start) continue;
      const f=(t-p.start)/(p.end-p.start);
      const past=f-afterglowTime/travelTime;
      if(past>=1) continue;
      const track=yawOffset%360===0?p.rest:projectedTrack(p.points,yaw);
      const progress=n=>{const u=clamp01(n);return u*(.89+.11*u);};
      // The head keeps moving. The branch it crossed stays lit for another half second.
      const trail=traceSegment(track,progress(past),progress(f));
      trails+=path(trail.d,p.hue,.78,.55*(1-ease((f-1)*travelTime/afterglowTime)));
      if(f<1) ink+=travellingLight(track,progress(f),p.hue,.55+.45*f,.115,.68+.15*f);
    }
    if(t>=plan.lastReturn) {
      const phase=(t-plan.lastReturn)*pulseDuration/afterglowTime;
      return phase<1 ? trails+arrival({points:[webHub],neighbors:[],hue:hubHue},yaw,phase) : "";
    }
    const source=ease(t/.044)*(1-ease((t-.044)/.19));
    const gathered=returned/plan.packets.length;
    const power=Math.max(source,gathered);
    return trails+ink+bloom(hub,.83+1.72*power,hubHue,power)+lightDot(hub,.5+.63*power,energized(hubHue,power),power);
  }
  function pulseFrame(pattern,t,yawOffset=0,webPlan=sampleWeb) {
    if(t<=0 || t>=1) return "";
    if(pattern==="web") return webPulse(t,yawOffset,webPlan);
    const yaw=(-15+yawOffset)*radians, charge=.32+.68*ease(t/.75);
    const chain=sequences[pattern];
    let ink="";
    for(const s of chain) {
      if(s.start===chain[0].start && t<s.start) {
        const p=project(s.points[0],yaw), stored=ease(t/s.start);
        ink+=bloom(p,1+1.5*stored,s.hue,stored)+lightDot(p,.68+.44*stored,energized(s.hue,.63),stored);
      }
      if(t>=s.start && t<s.end) {
        const track=yawOffset===0?s.rest:projectedTrack(s.points,yaw);
        const f=(t-s.start)/(s.end-s.start);
        ink+=travellingLight(track,f*(.7+.3*f),s.hue,charge,.43);
      } else if(s.terminal && t>=s.end && t<s.end+.205) {
        ink+=arrival(s,yaw,(t-s.end)/.205);
      }
      if(t>=s.end && t<s.end+.08) {
        const track=yawOffset===0?s.rest:projectedTrack(s.points,yaw);
        const f=(t-s.end)/.08;
        ink=path(traceSegment(track,.57+.43*f,1).d,s.hue,1.45,.75*(1-f))+ink;
      }
    }
    return ink;
  }
  function foldedSurface(key,pattern,yaw,visibleSeam,split) {
    const patterns = key === "meridian" ? meridian : contours;
    let surface = key === "synapse" ? circuitry(yaw) : "";
    patterns.forEach((points,i) => {
      if (key === "synapse" && i !== 1 && i !== 4) return;
      const d = line(points, yaw), hue = points[0][0]<0 ? teal : lavender;
      surface += path(d,"#0D0C1F",key==="contour" ? 2.05 : 1.55,key==="synapse" ? .55 : .89);
      surface += path(d,hue,key==="contour" ? .94 : .59,key==="synapse" ? .6 : 1);
    });
    return surface+path(split,"#0D0C1F",1.55)
      +path(line(visibleSeam.map(([lon,lat])=>[lon+2.9,lat]),yaw),lavender,.42,.94)
      +(key==="synapse" ? veins(pattern,yaw) : "");
  }
  function render(key, yawOffset = 0, pattern = "fork", scope = "") {
    const yaw = (-15 + yawOffset) * radians;
    const rear = Math.cos(yaw)<0, visibleSeam = rear ? rearSeam : seam;
    const split = line(visibleSeam, yaw), top = numbers(project(visibleSeam[0], yaw));
    const side = (dir,fill) => '<path d="'+split+'A15.4 15.4 0 0 '+dir+' '+top+'Z" fill="url(#'+fill+')"/>';
    const web = key==="synapse" && pattern==="web";
    const surface = web ? restingWeb(yaw,split) : foldedSurface(key,pattern,yaw,visibleSeam,split);
    const rim = web ? 'stroke="'+webWire+'" stroke-width=".35" opacity=".64"' : 'stroke="#82C9D1" stroke-width=".72"';
    const markup='<defs>'+(web ? webShellColors : shellColors)+'<clipPath id="globe-edge"><circle cx="48" cy="20" r="15.4"/></clipPath></defs>'
      +'<g clip-path="url(#globe-edge)" stroke="none" stroke-linejoin="round" stroke-linecap="round">'
      +side(1,rear?"shell-v":"shell-t")+side(0,rear?"shell-t":"shell-v")+surface+'</g>'
      +'<circle cx="48" cy="20" r="15.4" fill="none" '+rim+'/>';
    return scope ? markup.replace(/(id="|url\(#)(shell-t|shell-v|globe-edge)/g,"$1"+scope+"-$2") : markup;
  }
  // A compact crest has roughly six pixels for the globe. Keep the split as an open channel.
  const smallBody = '<circle cx="48" cy="20" r="15.5" fill="currentColor"/>';
  const cut = d => '<path d="'+d+'" stroke="var(--cortex-cut, #0D0C1F)" stroke-width="3.8" fill="none" stroke-linecap="round"/>';
  const divider = cut("M51 5Q39 18 45 35");
  const small = {
    meridian: smallBody + divider,
    contour: smallBody + divider + cut("M34 15q5-3 7-1m9 9q5-1 9-5"),
    synapse: smallBody + divider + cut("m34 26 5-8-4-4m14 9 6-6 5 2"),
    web: smallBody + '<path d="M34 15l7-2 7 7 13 4M41 13l1-6m6 13-4 14m4-14 6-12M36 27l12-7M41 13l13-5M36 27l8 7" stroke="var(--cortex-cut, #0D0C1F)" stroke-width="2.3" opacity=".6" fill="none" stroke-linejoin="round" stroke-linecap="round"/>'
  };
  function signalPaths(key) {
    const folds = key === "meridian" ? meridian : contours;
    const yaw = -15 * radians;
    return [line(seam, yaw), line(folds[1], yaw), line(folds.at(-2), yaw)];
  }
  return {labels, small, render, signalPaths, pulseNames, pulseNotes, orbitYaw, orbitDuration, pulseDuration, pulseFrame, timing, sequenceAt, makeWebPlan, measureTrack};
})();

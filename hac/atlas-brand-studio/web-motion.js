"use strict";

const AtlasWebMotion=(()=>{
  const model=SplitSpheres,frame=AtlasWebFrame;
  const blue = "#3170EE", ink = "#0D0C1F", navy = "#1D1C38", fog = "#E7E9EE";
  function mix(a,b,fraction) {
    const channel=(hex,i)=>parseInt(hex.slice(i,i+2),16);
    return "#"+[1,3,5].map(i=>Math.round(channel(a,i)*(1-fraction)+channel(b,i)*fraction).toString(16).padStart(2,"0")).join("").toUpperCase();
  }
  function setStops(element,colors) {
    Array.from(element.children).forEach((stop,i)=>stop.setAttribute("stop-color",colors[i]));
  }
  function readStage(svg,id,warm) {
    return {id,warm,svg,pieces:[...svg.querySelectorAll(".piece")],shadows:[...svg.querySelectorAll(".contact-shade")],glass:svg.querySelector(".glass"),lights:svg.querySelector(".lights"),angle:null};
  }
  function setPlan(stage,commonPlan) {
    if(!stage.warm) {stage.plan=commonPlan;return;}
    const hues=[stage.warm,"#749EF6",stage.warm,blue];
    stage.plan={...commonPlan,hubHue:stage.warm,packets:commonPlan.packets.map((p,i)=>({...p,hue:hues[i%hues.length]}))};
  }
  function draw(stage,ms) {
    const pose=model.sequenceAt(ms), yaw=Math.round(pose.yaw*4)/4;
    const part=(i,x,y,opacity)=>{
      stage.pieces[i].setAttribute("transform","translate("+x+" "+y+")");
      stage.pieces[i].setAttribute("opacity",opacity);
    };
    part(0,-7*(1-pose.base),6*(1-pose.base),.15+.85*pose.base);
    part(1,7*(1-pose.base),6*(1-pose.base),.15+.85*pose.base);
    part(2,0,6*(1-pose.cradle),.12+.88*pose.cradle);
    part(3,0,pose.sphereY,pose.sphereOpacity);
    frame.lightContact(stage.shadows,pose);
    if(stage.angle!==yaw) {
      stage.glass.innerHTML=model.render("synapse",yaw,"web",stage.id);
      if(stage.warm) {
        const cut=hue=>[mix(hue,fog,.18),mix(hue,navy,.48),mix(hue,ink,.83),ink];
        setStops(stage.glass.querySelector("#"+stage.id+"-shell-t"),cut(blue));
        setStops(stage.glass.querySelector("#"+stage.id+"-shell-v"),cut(stage.warm));
      }
      stage.angle=yaw;
    }
    stage.lights.innerHTML=model.pulseFrame("web",pose.pulse,yaw,stage.plan);
  }
  return {blue,ink,navy,fog,mix,setStops,readStage,setPlan,draw};
})();

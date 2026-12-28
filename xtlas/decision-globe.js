/* Atlas knowledge cloud. The HTML buttons own selection and keyboard navigation. */
(function () {
  'use strict';

  window.createKnowledgeCloud = function (container) {
    const canvas = container.querySelector('canvas');
    let ctx;
    try { ctx = canvas?.getContext('2d'); } catch (_) { /* HTML controls remain available. */ }

    const names = ['record', 'policy', 'owner'];
    const buttons = names.map(name => container.querySelector('[data-globe-node="' + name + '"]'));
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const anchors = [[.30,.35],[.69,.49],[.44,.73]];
    // Illustrative neighbors. Position and depth carry no organizational rank.
    const points = [
      ...anchors, [.11,.21],[.18,.17],[.22,.29],[.12,.41],[.24,.52],[.33,.18],
      [.43,.30],[.39,.44],[.49,.48],[.53,.21],[.63,.26],[.79,.22],[.85,.34],
      [.77,.39],[.87,.53],[.73,.63],[.82,.73],[.92,.66],[.63,.75],[.56,.58],
      [.31,.65],[.20,.72],[.12,.61],[.29,.84],[.41,.88],[.53,.86],[.62,.88],
      [.07,.35],[.91,.25],[.52,.12],[.76,.82]
    ];
    const links = [
      [0,4],[0,5],[0,7],[0,9],[0,10],[3,4],[4,5],[5,6],[7,10],[8,9],[9,12],
      [1,11],[1,13],[1,16],[1,17],[1,18],[13,14],[13,16],[14,15],[15,16],
      [17,20],[18,19],[18,21],[19,20],[2,21],[2,22],[2,23],[2,26],[2,27],
      [23,24],[24,25],[23,26],[27,28],[28,29],[21,29],[10,11],[11,22]
    ];
    const routes = [[0,10,11,1],[1,18,21,2],[2,22,11,10,0]];
    const neighborhoods = anchors.map((_, index) => new Set(links.flatMap(([a,b]) =>
      a === index ? [b] : b === index ? [a] : []
    )));
    // A seeded volume keeps each scene recognizable. Radial scatter softens its
    // outline, so there is no shell and some stars sit beyond the nominal edge.
    let seed = 124731;
    function random() {
      seed = (Math.imul(1664525,seed) + 1013904223) >>> 0;
      return seed / 4294967296;
    }
    const stars = Array.from({length:185}, () => {
      const direction = random()*2 - 1;
      const azimuth = random()*Math.PI*2;
      const spread = Math.cbrt(random()) * (.84 + random()*.40);
      const slice = Math.sqrt(1-direction*direction)*spread;
      return {
        x:Math.cos(azimuth)*slice, y:Math.sin(azimuth)*slice,
        depth:direction*spread, intensity:random()
      };
    }).sort((a,b) => a.depth-b.depth);
    const pointDepth = points.map((_,index) => index<anchors.length ? .80 : .20 + random()*.50);
    let width = 1, height = 1, selected = -1, routeIndex = -1, progress = 0, frame = 0;
    let resolved = [], starfield = [];
    const tau = Math.PI * 2;

    function layout() {
      starfield = stars.map(star => {
        const scale = 1+star.depth*.16;
        return {
          x:width*(.50 + star.x*.36*scale),
          y:height*(.48 + star.y*.34*scale),
          radius:(.45 + star.intensity*.9)*scale,
          opacity:.13 + (star.depth+1.24)*.15 + star.intensity*.17
        };
      });
      resolved = points.map(([x,y]) => ({x:x*width,y:y*height}));
      // Stagger labels on small screens. The connected points stay in the same local groups.
      const mobile = [[.32,.28],[.65,.52],[.37,.76]];
      buttons.forEach((button, index) => {
        if (!button) return;
        const [x,y] = width < 430 ? mobile[index] : anchors[index];
        const margin = button.offsetWidth/2 + 12;
        const center = {x:Math.max(margin,Math.min(width-margin,x*width)),y:y*height};
        button.style.left = center.x + 'px';
        button.style.top = center.y + 'px';
        resolved[index] = {x:Math.max(8,center.x-button.offsetWidth/2-8),y:center.y+5};
      });
    }

    function line(a, b, color, weight) {
      ctx.beginPath();
      ctx.moveTo(a.x,a.y);
      ctx.lineTo(b.x,b.y);
      ctx.strokeStyle = color;
      ctx.lineWidth = weight;
      ctx.stroke();
    }

    function dot(p, radius, color) {
      ctx.beginPath();
      ctx.arc(p.x,p.y,radius,0,tau);
      ctx.fillStyle = color;
      ctx.fill();
    }

    function draw() {
      if (!ctx) return;
      ctx.clearRect(0,0,width,height);
      starfield.forEach(star => dot(star,star.radius,'rgba(168,190,229,'+star.opacity+')'));
      const neighbors = neighborhoods[selected];
      links.forEach(([a,b]) => {
        const active = a===selected || b===selected;
        line(resolved[a],resolved[b],active?'#9ec5faad':'#9ab3df43',active?1.4:.75);
      });
      resolved.forEach((point,index) => {
        const active = index===selected;
        const close = neighbors?.has(index);
        const foreground = index < anchors.length || close;
        const depth = pointDepth[index];
        if (active) dot(point,11,'#ffbe4d28');
        else if (foreground) dot(point,6.5,'#8ab9f72f');
        dot(point,active?4.7:foreground?3.4:1+depth*2,
          active?'#ffe1a3':foreground?'#c9e3ff':'rgba(190,204,227,'+(.28+depth*.52)+')');
      });
      const path = routes[routeIndex];
      if (!path) return;
      for(let i=1;i<path.length;i++) line(resolved[path[i-1]],resolved[path[i]],'#78afffc4',1.5);
      const position = progress*(path.length-1);
      const segment = Math.min(path.length-2,Math.floor(position));
      const amount = position-segment;
      const a = resolved[path[segment]], b = resolved[path[segment+1]];
      const pulse = {x:a.x+(b.x-a.x)*amount,y:a.y+(b.y-a.y)*amount};
      dot(pulse,8,'#ffbe4d36');
      dot(pulse,3.8,'#ffe1a3');
    }

    function settle(index) {
      cancelAnimationFrame(frame);
      frame = 0;
      routeIndex = -1;
      selected = index;
      draw();
    }

    function focus(node, shouldAnimate = true) {
      const index = names.indexOf(node);
      if (index < 0) return;
      settle(index);
      if (motion.matches || !shouldAnimate || !ctx) return;
      routeIndex = (index+2)%routes.length;
      const start = performance.now();
      function tick(now) {
        progress = Math.min(1,(now-start)/720);
        draw();
        if (progress < 1) frame = requestAnimationFrame(tick);
        else settle(index);
      }
      frame = requestAnimationFrame(tick);
    }

    function resize() {
      const bounds = container.getBoundingClientRect();
      width = Math.max(1,bounds.width);
      height = Math.max(1,bounds.height);
      layout();
      if (!ctx) return;
      const dpr = Math.min(window.devicePixelRatio||1,2);
      canvas.width = Math.round(width*dpr);
      canvas.height = Math.round(height*dpr);
      ctx.setTransform(dpr,0,0,dpr,0,0);
      draw();
    }

    motion.addEventListener?.('change',() => settle(selected));
    if (window.ResizeObserver) {
      const observer = new ResizeObserver(resize);
      observer.observe(container);
      buttons.forEach(button => { if (button) observer.observe(button); });
    } else window.addEventListener('resize',resize,{passive:true});
    resize();
    return {focus,handoff:() => focus('owner'),reset:() => settle(-1)};
  };
})();

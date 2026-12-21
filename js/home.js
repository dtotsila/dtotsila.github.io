const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Joint attention: the defense animation, redrawn in the colours of the site.
(function () {
    const svg = document.querySelector("#joint-attention");
    const $ = q => svg.querySelector(q);
    const NS = "http://www.w3.org/2000/svg";
    // A dotted gaze line is revealed through a clip band that grows along it, so the dots never slide.
    function band(id) {
      const p = $(id), l = p.getTotalLength();
      p.style.strokeDasharray = "0.1 13";
      const cp = document.createElementNS(NS, "clipPath");
      cp.id = id.slice(1) + "Clip";
      const poly = document.createElementNS(NS, "path");
      cp.appendChild(poly); $("defs").appendChild(cp);
      p.setAttribute("clip-path", `url(#${cp.id})`);
      const prog = {v: 0};
      const draw = () => {
        p.style.visibility = prog.v < 0.01 ? "hidden" : "visible";
        const L = Math.max(0.01, l * prog.v), n = 30, w = 16, left = [], right = [];
        for (let i = 0; i <= n; i++) {
          const s = L * i / n, q = p.getPointAtLength(s);
          const q2 = p.getPointAtLength(Math.min(l, s + 0.5)), q1 = p.getPointAtLength(Math.max(0, s - 0.5));
          let tx = q2.x - q1.x, ty = q2.y - q1.y; const m = Math.hypot(tx, ty) || 1; tx /= m; ty /= m;
          const back = i === 0 ? w : 0;
          left.push([q.x - ty * w - tx * back, q.y + tx * w - ty * back]);
          right.push([q.x + ty * w - tx * back, q.y - tx * w - ty * back]);
        }
        const pts = left.concat(right.reverse());
        poly.setAttribute("d", "M" + pts.map(q => q[0].toFixed(1) + "," + q[1].toFixed(1)).join("L") + "Z");
      };
      draw();
      return {prog, draw};
    }
    const lines = {pGaze: band("#pGaze"), rLook: band("#rLook"), rGaze: band("#rGaze")};

    // solid lines: the dash trick, with a hidden round cap
    function solid(id) {
      const p = $(id), l = p.getTotalLength();
      gsap.set(p, {strokeDasharray: `${l} ${l + 40}`, strokeDashoffset: l + 12});
      return p;
    }
    const arm = solid("#arm"), arc = solid("#arc");

    gsap.set(["#pBub", "#yBub", "#rBub"], {opacity: 0, scale: .6});
    gsap.set(["#halo"], {opacity: 0, scale: .5, transformOrigin: "50% 50%"});
    gsap.set("#hand", {opacity: 0});
    gsap.set("#lab", {y: 50});

    const tl = gsap.timeline({paused: true, defaults: {ease: "power3.out"}});
    const grow = (k, at, dur) => tl.to(lines[k].prog, {v: 1, duration: dur, ease: "power2.inOut", onUpdate: lines[k].draw}, at);
    tl.eventCallback("onUpdate", () => {
      // arrowheads only once the arc is complete
      const done = parseFloat(gsap.getProperty(arc, "strokeDashoffset")) < 2;
      if (done) { arc.setAttribute("marker-start", "url(#ah)"); arc.setAttribute("marker-end", "url(#ah)"); }
      else { arc.removeAttribute("marker-start"); arc.removeAttribute("marker-end"); }
    });

    // 1 · the instruction is ambiguous: two identical cups
    tl.to("#pBub", {opacity: 1, scale: 1, duration: .6, ease: "back.out(1.8)"}, .5)
    // 2 · the person points and looks at the left cup
      .to("#pEyes", {x: 5, y: 5, duration: .4, ease: "power2.inOut"}, 1.3)
      .to(arm, {strokeDashoffset: 0, duration: .7, ease: "power2.out"}, 1.4)
      .to("#hand", {opacity: 1, duration: .2}, 1.95);
    grow("pGaze", 1.5, .8);
    // 3 · the robot looks at the person
    tl.to("#rEyes", {x: -7, y: 0, duration: .4, ease: "power2.inOut"}, 2.6);
    grow("rLook", 2.7, .7);
    // 4 · and follows the gaze to the same cup
    tl.to("#rLook", {opacity: 0, duration: .5}, 3.6)
      .to("#rEyes", {x: -6, y: 5, duration: .4, ease: "power2.inOut"}, 3.6);
    grow("rGaze", 3.7, .8);
    // 5 · the robot checks, the cup is singled out
    tl.to("#rBub", {opacity: 1, scale: 1, duration: .6, ease: "back.out(1.8)"}, 4.6)
      .to("#halo", {opacity: 1, scale: 1, duration: .7, ease: "back.out(1.6)"}, 4.8)
    // 6 · they look at each other: each knows what the other attends to
      .to("#pEyes", {x: 6, y: -1, duration: .4, ease: "power2.inOut"}, 6.0)
      .to("#rEyes", {x: -7, y: 0, duration: .4, ease: "power2.inOut"}, 6.0)
      .to(arc, {strokeDashoffset: 0, duration: .9, ease: "power2.inOut"}, 6.1)
      .to("#lab", {y: 0, duration: .8, ease: "power4.out"}, 6.6)
    // 7 · confirmation
      .to("#pBub", {opacity: 0, scale: .7, duration: .35, ease: "power2.in"}, 7.2)
      .to("#yBub", {opacity: 1, scale: 1, duration: .6, ease: "back.out(1.8)"}, 7.5)
      .to("#pEyes", {x: 5, y: 5, duration: .4, ease: "power2.inOut"}, 8.0)
      .to("#rEyes", {x: -6, y: 5, duration: .4, ease: "power2.inOut"}, 8.0)
      .to({}, {duration: .1}, 8.7);

    const replay = document.querySelector('#ja-replay');
    replay.hidden = false;
    replay.addEventListener('click', () => {
        tl.restart();
        Object.values(lines).forEach((l) => l.draw()); // clear the gaze lines from the last run
    });
    if (calm) { tl.progress(1); return; }
    // Plays once, when it is mostly in view.
    new IntersectionObserver((entries, io) => {
        if (entries.some((e) => e.isIntersecting)) { io.disconnect(); tl.play(); }
    }, { threshold: 0.6 }).observe(svg);
})();

// Robot clips play only while on screen, and one button pauses them all.
(function () {
    const clips = [...document.querySelectorAll('.clip')];
    const toggle = document.querySelector('#clips-toggle');
    const seen = new Set();
    let on = !calm;
    const update = () => {
        clips.forEach((c) => (on && seen.has(c) ? c.play().catch(() => {}) : c.pause()));
        toggle.textContent = on ? 'Pause clips' : 'Play clips';
    };
    const io = new IntersectionObserver((entries) => {
        entries.forEach((e) => (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)));
        update();
    }, { threshold: 0.4 });
    clips.forEach((c) => io.observe(c));
    toggle.hidden = false;
    toggle.addEventListener('click', () => { on = !on; update(); });
    update();
})();

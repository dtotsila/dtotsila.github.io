// Robot clips play only while on screen, and one button pauses them all.
(function () {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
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

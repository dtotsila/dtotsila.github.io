// Marks the current section in the jump bar and keeps that link visible on narrow screens.
(function () {
    const bar = document.querySelector('.jump');
    const top = document.querySelector('.top');
    const items = [...bar.querySelectorAll('a')].map((link) => ({
        link, target: document.querySelector(link.getAttribute('href')),
    }));
    let current = null;
    let clicked = null; // a section near the end may not reach the top, so trust the click

    function mark(item) {
        if (item === current) return;
        if (current) current.link.removeAttribute('aria-current');
        current = item;
        item.link.setAttribute('aria-current', 'true');
        const l = item.link;
        bar.scrollTo({ left: l.offsetLeft - (bar.clientWidth - l.offsetWidth) / 2 });
    }

    function update() {
        if (clicked) { mark(clicked); return; }
        const root = document.documentElement;
        const atEnd = window.innerHeight + window.scrollY >= root.scrollHeight - 2;
        const line = top.offsetHeight + window.innerHeight * 0.25;
        const passed = items.filter((i) => i.target.getBoundingClientRect().top <= line);
        mark(atEnd ? items[items.length - 1] : passed[passed.length - 1] || items[0]);
    }

    function fromHash() {
        clicked = items.find((i) => i.link.getAttribute('href') === location.hash) || null;
        update();
    }

    items.forEach((i) => i.link.addEventListener('click', () => { clicked = i; update(); }));
    ['wheel', 'touchmove', 'keydown', 'pointerdown'].forEach((e) =>
        window.addEventListener(e, () => { clicked = null; }, { passive: true }));
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    window.addEventListener('hashchange', fromHash);
    fromHash();
})();

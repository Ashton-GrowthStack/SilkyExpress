// Factory Gallery designs B (sections) and C (big photo) - shown by data-variant on #gallery.
// The original grid (A) is left untouched.
(function () {
    const gallery = document.getElementById('gallery');
    if (!gallery) return;

    // Photo shapes: the files are squares with white bars, so each frame uses the real shape to crop them off
    const T = 9 / 16, P = 3 / 4, L = 4 / 3, W = 16 / 9;
    // [photo number, shape, description, turn upright?]
    const sections = [
        { id: 'machinery', name: 'Machinery', photos: [
            [16, W, 'Two-wheel tractors on the factory floor'], [15, T, 'Orange compact tractor'],
            [2, L, 'Blue and white bagging machine in the workshop'], [18, W, 'Row planter with yellow seed boxes'],
            [21, P, 'Farm trailer in the warehouse'], [3, T, 'Yellow machines on wooden bases'],
            [17, T, 'Red planter beside packed stock'], [19, W, 'Red farm machine on display'],
            [4, P, 'Stainless steel ovens'], [12, T, 'Stainless steel drum machine'], [14, T, 'Perforated steel drum and parts']] },
        { id: 'lab', name: 'Lab and electronics', photos: [
            [9, W, 'Electronics assembly line'], [25, P, 'Lab instruments lined up for checking'],
            [13, L, 'Laboratory benches and sinks'], [22, P, 'Stirrers running on the test bench'],
            [24, P, 'Instrument opened up on the bench'], [26, T, 'Test bench with parts and tubing'], [23, P, 'Freestanding cabinet unit']] },
        { id: 'packed', name: 'Packed and loaded', photos: [
            [7, L, 'Crated goods being lifted into a truck'], [6, P, 'Container part-way through loading'],
            [5, P, 'Wrapped pallets going onto a truck'], [8, T, 'Long wooden crate on a forklift'],
            [11, T, 'Machine wrapped and crated'], [20, T, 'Stacked boxes of seeders'], [1, P, 'Rolls packed in a carton']] },
        { id: 'visits', name: 'Our Team on Site', photos: [
            [35, L, 'Looking over samples on the factory floor'], [32, L, 'Handshake at a factory meeting'],
            [31, P, 'Checking the control side of a machine'], [30, L, 'Group photo at reception'],
            [28, L, 'Holding a sample beside the machine'], [33, P, 'Inspecting clear plastic samples', true],
            [27, L, 'Metal moulds laid out on the floor'], [37, L, 'Group photo in the meeting room'],
            [10, P, 'Meeting room with a wall of screens'], [34, L, 'Clear plastic sample up close'],
            [36, L, 'Beside the machine on the factory floor'], [29, L, 'Moulds and finished samples'], [38, L, 'Group photo at reception']] }
    ];

    const el = (tag, cls, text) => {
        const n = document.createElement(tag);
        if (cls) n.className = cls;
        if (text) n.textContent = text;
        return n;
    };
    const button = (cls, text) => { const b = el('button', cls, text); b.type = 'button'; return b; };
    const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';

    function photo(p, decorative) {
        const img = el('img');
        img.loading = 'lazy';
        img.src = 'gallery/' + p[0] + '.jpg';
        img.alt = decorative ? '' : p[2];
        img.className = (p[1] < 1 ? 'gd-tall' : 'gd-wide') + (p[3] ? ' gd-turn' : '');
        return img;
    }

    const all = [];
    sections.forEach(s => { s.start = all.length; s.photos.forEach(p => all.push(p)); });
    const sectionOf = i => sections.filter(s => s.start <= i).pop();

    /* ---------- B: sections with a side menu ---------- */
    const b = el('div', 'gd-b');
    const bHead = el('header', 'gd-b-head');
    const bLogo = el('img');
    bLogo.src = 'logo.png';
    bLogo.alt = '';
    bHead.append(bLogo, el('h2', '', 'Factory Gallery'));
    const bNav = el('nav', 'gd-b-nav');
    bNav.setAttribute('aria-label', 'Gallery sections');
    const bMain = el('div', 'gd-b-main');

    sections.forEach(s => {
        const link = button('');
        link.append(el('span', '', s.name), el('span', 'gd-count', String(s.photos.length)));
        const sec = el('section', 'gd-b-section');
        sec.append(el('h3', '', s.name));
        const wall = el('div', 'gd-b-wall');
        s.photos.forEach((p, k) => {
            const f = button('gd-frame');
            f.style.setProperty('--r', p[1]);
            f.append(photo(p));
            f.addEventListener('click', () => showBig(s.start + k));
            wall.append(f);
        });
        sec.append(wall);
        link.addEventListener('click', () => sec.scrollIntoView({ behavior: calm(), block: 'start' }));
        s.link = link;
        s.sec = sec;
        bNav.append(link);
        bMain.append(sec);
    });
    const bBody = el('div', 'gd-b-body');
    bBody.append(bNav, bMain);
    b.append(bHead, bBody);

    function markSection() {
        if (gallery.dataset.variant !== 'b' || !gallery.classList.contains('is-open')) return;
        let now = sections[0];
        sections.forEach(s => { if (s.sec.getBoundingClientRect().top < innerHeight * 0.35) now = s; });
        if (gallery.scrollTop > 0 && gallery.scrollTop + gallery.clientHeight >= gallery.scrollHeight - 4) now = sections[sections.length - 1];
        if (now.link.hasAttribute('aria-current')) return;
        sections.forEach(s => s === now ? s.link.setAttribute('aria-current', 'true') : s.link.removeAttribute('aria-current'));
        bNav.scrollTo({ left: now.link.offsetLeft - 16, behavior: calm() });
    }
    gallery.addEventListener('scroll', markSection, { passive: true });
    new MutationObserver(markSection).observe(gallery, { attributes: true, attributeFilter: ['class'] }); // right menu item when reopened

    // Enlarged photo
    const big = el('dialog', 'gd-big');
    big.setAttribute('aria-label', 'Enlarged photo');
    const bigFrame = el('div', 'gd-frame');
    const bigPrev = button('gd-arrow', '\u2039'), bigNext = button('gd-arrow', '\u203A'), bigClose = button('gd-big-close', '\u00D7');
    bigPrev.setAttribute('aria-label', 'Previous photo');
    bigNext.setAttribute('aria-label', 'Next photo');
    bigClose.setAttribute('aria-label', 'Close photo');
    big.append(bigFrame, bigPrev, bigNext, bigClose);
    let bigAt = 0;
    function showBig(i) {
        bigAt = (i + all.length) % all.length;
        const p = all[bigAt];
        bigFrame.style.setProperty('--r', p[1]);
        bigFrame.replaceChildren(photo(p));
        if (!big.open) big.showModal();
    }
    bigPrev.addEventListener('click', () => showBig(bigAt - 1));
    bigNext.addEventListener('click', () => showBig(bigAt + 1));
    bigClose.addEventListener('click', () => big.close());
    big.addEventListener('click', e => { if (e.target === big) big.close(); });
    big.addEventListener('keydown', e => {
        e.stopPropagation(); // Escape closes the photo only, not the whole gallery
        if (e.key === 'ArrowLeft') showBig(bigAt - 1);
        if (e.key === 'ArrowRight') showBig(bigAt + 1);
    });

    /* ---------- C: one big photo, swipe or use the strip ---------- */
    const c = el('div', 'gd-c');
    const tabs = el('nav', 'gd-c-tabs');
    tabs.setAttribute('aria-label', 'Gallery sections');
    sections.forEach(s => {
        s.tab = button('', s.name);
        s.tab.addEventListener('click', () => go(s.start));
        tabs.append(s.tab);
    });
    const stage = el('div', 'gd-c-stage');
    const track = el('div', 'gd-c-track');
    const strip = el('div', 'gd-c-strip');
    const slides = [], thumbs = [];
    all.forEach((p, i) => {
        const f = el('div', 'gd-frame');
        f.style.setProperty('--r', p[1]);
        f.append(photo(p));
        f.addEventListener('click', () => go(i));
        slides.push(f);
        track.append(f);
        const t = button('gd-frame');
        t.setAttribute('aria-label', 'Show photo: ' + p[2]);
        t.append(photo(p, true));
        t.addEventListener('click', () => go(i));
        thumbs.push(t);
        strip.append(t);
    });
    const prev = button('gd-arrow', '\u2039'), next = button('gd-arrow', '\u203A');
    prev.setAttribute('aria-label', 'Previous photo');
    next.setAttribute('aria-label', 'Next photo');
    stage.append(track, prev, next);
    const info = el('div', 'gd-c-info');
    const caption = el('p'), counter = el('span');
    caption.setAttribute('aria-live', 'polite');
    info.append(caption, counter);
    const cHead = el('header', 'gd-c-head');
    cHead.append(el('h2', '', 'Factory Gallery'), tabs);
    c.append(cHead, stage, info, strip);

    let at = -1, target = null, settle;
    const middle = n => n.offsetLeft + n.offsetWidth / 2;
    function go(i, how) {
        target = Math.max(0, Math.min(all.length - 1, i));
        mark(target);
        track.scrollTo({ left: middle(slides[target]) - track.clientWidth / 2, behavior: how || calm() });
        settleIn(700);
    }
    function mark(i) {
        if (i === at) return;
        at = i;
        slides.forEach((s, k) => s.classList.toggle('is-on', k === i));
        thumbs.forEach((t, k) => k === i ? t.setAttribute('aria-current', 'true') : t.removeAttribute('aria-current'));
        const now = sectionOf(i);
        sections.forEach(s => s === now ? s.tab.setAttribute('aria-current', 'true') : s.tab.removeAttribute('aria-current'));
        caption.textContent = all[i][2];
        counter.textContent = (i + 1) + ' of ' + all.length;
        prev.disabled = i === 0;
        next.disabled = i === all.length - 1;
        strip.scrollTo({ left: middle(thumbs[i]) - strip.clientWidth / 2, behavior: calm() });
        tabs.scrollTo({ left: middle(now.tab) - tabs.clientWidth / 2, behavior: calm() });
    }
    // Once movement stops, the caption always matches the photo in the middle
    function settleIn(ms) {
        clearTimeout(settle);
        settle = setTimeout(() => { target = null; sync(); }, ms);
    }
    function sync() {
        if (!track.clientWidth) return;
        const x = track.scrollLeft + track.clientWidth / 2;
        let best = 0;
        slides.forEach((s, k) => { if (Math.abs(middle(s) - x) < Math.abs(middle(slides[best]) - x)) best = k; });
        mark(best);
    }
    track.addEventListener('scroll', () => target === null ? sync() : settleIn(200), { passive: true });
    // A finger on the photos always takes over from a button press still in motion
    track.addEventListener('pointerdown', () => { target = null; });
    prev.addEventListener('click', () => go(at - 1));
    next.addEventListener('click', () => go(at + 1));
    document.addEventListener('keydown', e => {
        if (gallery.dataset.variant !== 'c' || !gallery.classList.contains('is-open')) return;
        if (e.key === 'ArrowLeft') { e.preventDefault(); go(at - 1); }
        if (e.key === 'ArrowRight') { e.preventDefault(); go(at + 1); }
    });

    gallery.append(b, c, big);
    // Runs when C first appears and when the screen turns or resizes
    new ResizeObserver(() => { if (track.clientWidth) go(Math.max(at, 0), 'auto'); }).observe(track);
    new MutationObserver(() => { gallery.scrollTop = 0; markSection(); })
        .observe(gallery, { attributes: true, attributeFilter: ['data-variant'] });
    markSection();
})();

// Gallery overlay functions
function openGallery() {
    const gallery = document.getElementById('gallery');
    gallery.classList.add('is-open');
    document.body.classList.add('gallery-open');
    gallery.setAttribute('aria-hidden', 'false');
    const closeBtn = gallery.querySelector('.gallery-close');
    if (closeBtn) closeBtn.focus();
    document.addEventListener('keydown', handleGalleryEscape);
}

function closeGallery() {
    const gallery = document.getElementById('gallery');
    gallery.classList.remove('is-open');
    document.body.classList.remove('gallery-open');
    gallery.setAttribute('aria-hidden', 'true');
    document.removeEventListener('keydown', handleGalleryEscape);
}

function handleGalleryEscape(e) {
    if (e.key === 'Escape') closeGallery();
}

function toggleGallery(e) {
    e.preventDefault();
    const gallery = document.getElementById('gallery');
    if (gallery.classList.contains('is-open')) {
        closeGallery();
    } else {
        openGallery();
    }
}

// Handle clicks on gallery backdrop
document.addEventListener('DOMContentLoaded', () => {
    const gallery = document.getElementById('gallery');
    if (gallery) {
        gallery.addEventListener('click', (e) => {
            if (e.target === gallery) closeGallery();
        });
    }
});

// Smooth scrolling for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        if (this.classList.contains('gallery-tab')) return;
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Form handling
const consultationForm = document.getElementById('consultationForm');
if (consultationForm) {
    consultationForm.addEventListener('submit', function(e) {
        // Show success message before submitting
        const successMessage = document.createElement('div');
        successMessage.className = 'success-message';
        successMessage.innerHTML = `
            <h3>Thank you for your inquiry!</h3>
            <p>We've received your consultation request. Our team will reach out within 24 hours.</p>
        `;
        successMessage.style.cssText = `
            background-color: #d4af37;
            color: #2c3e50;
            padding: 20px;
            border-radius: 8px;
            margin-top: 20px;
            text-align: center;
            font-weight: 600;
        `;

        consultationForm.parentElement.insertBefore(successMessage, consultationForm.nextSibling);

        // Let the form submit to Basin after showing message
        // (don't prevent default - let it naturally submit)
    });
}

// Page opened with a #hash (e.g. from the catalog page's menu).
// Gallery: open straight away - it's already showing from the first paint (see index.html <head>).
document.addEventListener('DOMContentLoaded', () => {
    if (window.location.hash === '#gallery') {
        openGallery();
        document.documentElement.classList.remove('gallery-on-load');
    }
});

// Other sections: the browser jumps there itself; once images have loaded,
// correct the position if they pushed the section down
window.addEventListener('load', () => {
    const hash = window.location.hash;
    if (!hash || hash === '#gallery') return;
    const target = document.querySelector(hash);
    if (target && Math.abs(target.getBoundingClientRect().top) > 5) {
        target.scrollIntoView({ behavior: 'instant' });
    }
});

// Mobile menu (☰) - the button is only visible on small screens
const navToggle = document.querySelector('.nav-toggle');
const navLinks = document.getElementById('navLinks');
if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
        const open = navLinks.classList.toggle('open');
        navToggle.setAttribute('aria-expanded', String(open));
        navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
    // Close the menu after tapping a link
    navLinks.addEventListener('click', (e) => {
        if (!e.target.closest('a')) return;
        navLinks.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
        navToggle.setAttribute('aria-label', 'Open menu');
    });
}

// Load and render catalog
function loadCatalog() {
    const catalogGrid = document.querySelector('.catalog-grid');
    const catalogFilters = document.querySelector('.catalog-filters');

    if (!catalogGrid || !catalogFilters) return;

    fetch('catalog.json')
        .then(response => response.json())
        .then(items => {
            if (!items || items.length === 0) {
                catalogGrid.innerHTML = '<div class="catalog-empty">Catalog coming soon</div>';
                catalogFilters.innerHTML = '';
                return;
            }

            // Get unique categories
            const categories = [...new Set(items.map(item => item.category))];

            // Render filter buttons
            const filterHTML = '<button class="catalog-filter-btn active" data-category="all">All</button>' +
                categories.map(cat => `<button class="catalog-filter-btn" data-category="${cat}">${cat}</button>`).join('');
            catalogFilters.innerHTML = filterHTML;

            // Render catalog items
            renderCatalogItems(items, 'all');

            // Add filter button listeners
            document.querySelectorAll('.catalog-filter-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    document.querySelectorAll('.catalog-filter-btn').forEach(b => b.classList.remove('active'));
                    e.target.classList.add('active');
                    renderCatalogItems(items, e.target.dataset.category);
                });
            });
        })
        .catch(err => {
            console.error('Failed to load catalog:', err);
            catalogGrid.innerHTML = '<div class="catalog-empty">Failed to load catalog</div>';
        });
}

function renderCatalogItems(items, category) {
    const catalogGrid = document.querySelector('.catalog-grid');
    const filtered = category === 'all' ? items : items.filter(item => item.category === category);

    if (filtered.length === 0) {
        catalogGrid.innerHTML = '<div class="catalog-empty">No items in this category</div>';
        return;
    }

    catalogGrid.innerHTML = filtered.map(item => `
        <div class="catalog-item">
            <img src="${item.image}" alt="${item.name}" loading="lazy">
            <div class="catalog-item-name">${item.name}</div>
            <div class="catalog-item-category">${item.category}</div>
        </div>
    `).join('');

    catalogGrid.scrollLeft = 0;
    updateCatalogArrows();
}

// Catalog carousel arrows
function updateCatalogArrows() {
    const catalogGrid = document.querySelector('.catalog-grid');
    const prev = document.querySelector('.catalog-arrow-prev');
    const next = document.querySelector('.catalog-arrow-next');
    if (!catalogGrid || !prev || !next) return;

    // Let the arrow box match the picture height
    const firstImg = catalogGrid.querySelector('.catalog-item img');
    if (firstImg && firstImg.offsetHeight) {
        catalogGrid.parentElement.style.setProperty('--catalog-img-h', `${firstImg.offsetHeight}px`);
    }

    const maxScroll = catalogGrid.scrollWidth - catalogGrid.clientWidth;
    prev.disabled = catalogGrid.scrollLeft <= 2;
    next.disabled = catalogGrid.scrollLeft >= maxScroll - 2;
}

function initCatalogCarousel() {
    const catalogGrid = document.querySelector('.catalog-grid');
    const prev = document.querySelector('.catalog-arrow-prev');
    const next = document.querySelector('.catalog-arrow-next');
    if (!catalogGrid || !prev || !next) return;

    // Move one "page" (the visible width) per click
    prev.addEventListener('click', () => {
        catalogGrid.scrollBy({ left: -catalogGrid.clientWidth, behavior: 'smooth' });
        catalogArrowFeedback(prev);
    });
    next.addEventListener('click', () => {
        catalogGrid.scrollBy({ left: catalogGrid.clientWidth, behavior: 'smooth' });
        catalogArrowFeedback(next);
    });
    prev.addEventListener('pointerdown', wakeCatalogAudio);
    next.addEventListener('pointerdown', wakeCatalogAudio);
    preloadCatalogArrowSound();
    catalogGrid.addEventListener('scroll', updateCatalogArrows, { passive: true });
    window.addEventListener('resize', updateCatalogArrows);
    updateCatalogArrows();
}

// Click effect + sound on the catalog arrows
const CATALOG_ARROW_SOUND = 'sounds/catalog-arrow-click.mp3';
let catalogAudioCtx = null;
let catalogArrowBuffer = null;

// Load + decode the sound up front so the first click plays instantly
function preloadCatalogArrowSound() {
    try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        catalogAudioCtx = new AudioCtx();
        fetch(CATALOG_ARROW_SOUND)
            .then(res => res.arrayBuffer())
            .then(data => catalogAudioCtx.decodeAudioData(data))
            .then(buffer => { catalogArrowBuffer = buffer; })
            .catch(() => {});
        document.addEventListener('pointerdown', wakeCatalogAudio, { once: true });
        document.addEventListener('keydown', wakeCatalogAudio, { once: true });
    } catch (err) {
        // Sound is optional
    }
}

// Browsers keep audio asleep until the user interacts - wake it on press, before the click fires
function wakeCatalogAudio() {
    if (catalogAudioCtx && catalogAudioCtx.state === 'suspended') catalogAudioCtx.resume();
}

function catalogArrowFeedback(button) {
    // Restart the CSS animation even on rapid clicks
    button.classList.remove('is-firing');
    void button.offsetWidth;
    button.classList.add('is-firing');
    clearTimeout(button._firingTimer);
    button._firingTimer = setTimeout(() => button.classList.remove('is-firing'), 1400);

    playCatalogArrowSound();
}

// "Modern technology select" (Mixkit #3124, free licence)
function playCatalogArrowSound() {
    try {
        if (!catalogAudioCtx || !catalogArrowBuffer) return;
        wakeCatalogAudio();
        const source = catalogAudioCtx.createBufferSource();
        source.buffer = catalogArrowBuffer;
        const gain = catalogAudioCtx.createGain();
        gain.gain.value = 0.6;
        source.connect(gain).connect(catalogAudioCtx.destination);
        source.start();
    } catch (err) {
        // Sound is optional - ignore if the browser blocks it
    }
}

// Load catalog on page load
document.addEventListener('DOMContentLoaded', () => {
    initCatalogCarousel();
    loadCatalog();
});

// Catalog page - every product from catalog.json: category list on the left
// (each one opens as a tab) and a search box above the products.
const CATALOG_ALL = '__all';
let catalogPageItems = [];
let catalogPageCategories = [];

function loadCatalogPage() {
    const page = document.getElementById('catalog-page');
    const container = document.querySelector('.catalog-page-sections');
    if (!page || !container) return;

    fetch('catalog.json')
        .then(response => response.json())
        .then(items => {
            catalogPageItems = items || [];
            // Category order = order categories first appear in catalog.json (set in admin)
            catalogPageCategories = [...new Set(catalogPageItems.map(item => item.category))];
            if (catalogPageItems.length === 0) {
                container.innerHTML = '<div class="catalog-empty">Catalog coming soon</div>';
                return;
            }
            renderCatalogSidebar(container);
        })
        .catch(err => {
            console.error('Failed to load catalog:', err);
            container.innerHTML = '<div class="catalog-empty">Failed to load catalog</div>';
        });
}

function catalogItemsIn(category) {
    return category === CATALOG_ALL
        ? catalogPageItems
        : catalogPageItems.filter(item => item.category === category);
}

function catalogCountText(count) {
    return `${count} product${count === 1 ? '' : 's'}`;
}

function catalogCardsHTML(items) {
    if (items.length === 0) return '<div class="catalog-empty">No products match your search</div>';
    return items.map(item => `
        <div class="catalog-card">
            <img src="${escapeHTML(item.image)}" alt="${escapeHTML(item.name)}" loading="lazy">
            <div class="catalog-card-body">
                <span class="catalog-card-category">${escapeHTML(item.category)}</span>
                <span class="catalog-card-name">${escapeHTML(item.name)}</span>
            </div>
        </div>`).join('');
}

function renderCatalogSidebar(container) {
    const tabs = [CATALOG_ALL, ...catalogPageCategories];
    container.innerHTML = `
        <div class="cat-a">
            <aside class="cat-a-side">
                <div class="cat-a-side-title">Categories</div>
                ${tabs.map(cat => `
                    <button type="button" class="cat-a-tab" data-cat="${escapeHTML(cat)}">
                        <span>${cat === CATALOG_ALL ? 'All products' : escapeHTML(cat)}</span>
                        <span class="cat-count">${catalogItemsIn(cat).length}</span>
                    </button>`).join('')}
            </aside>
            <div class="cat-a-main">
                <div class="cat-a-head"><h2></h2><span></span></div>
                <label class="cat-search">
                    <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>
                    <input type="search" placeholder="Search products, e.g. saw, tube, rebar" aria-label="Search products">
                </label>
                <div class="cat-grid"></div>
            </div>
        </div>`;

    const grid = container.querySelector('.cat-grid');
    const input = container.querySelector('.cat-search input');
    let category = CATALOG_ALL;

    const update = (fade) => {
        const query = input.value.trim().toLowerCase();
        const items = catalogItemsIn(category).filter(item => !query
            || item.name.toLowerCase().includes(query)
            || item.category.toLowerCase().includes(query));
        container.querySelectorAll('.cat-a-tab').forEach(tab => tab.classList.toggle('active', tab.dataset.cat === category));
        container.querySelector('.cat-a-head h2').textContent = category === CATALOG_ALL ? 'All products' : category;
        container.querySelector('.cat-a-head span').textContent = catalogCountText(items.length);
        grid.innerHTML = catalogCardsHTML(items);
        if (fade) {
            // Short fade-in when switching category
            grid.classList.remove('catalog-fade');
            void grid.offsetWidth;
            grid.classList.add('catalog-fade');
        }
    };

    container.querySelectorAll('.cat-a-tab').forEach(tab => tab.addEventListener('click', () => {
        category = tab.dataset.cat;
        update(true);
    }));
    input.addEventListener('input', () => update(false));
    update(true);
}

function escapeHTML(text) {
    return String(text ?? '').replace(/[&<>"']/g, ch => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[ch]);
}

// Catalog page (catalog.html)
document.addEventListener('DOMContentLoaded', loadCatalogPage);

// Homepage - up to 4 products picked in admin ("homepage": 1-4 in catalog.json)
function loadFeaturedProducts() {
    const container = document.getElementById('featuredProducts');
    if (!container) return;

    fetch('catalog.json')
        .then(response => response.json())
        .then(items => {
            const picks = (items || [])
                .filter(item => item.homepage)
                .sort((a, b) => a.homepage - b.homepage)
                .slice(0, 4);
            if (picks.length === 0) return;
            featuredPicks = picks;

            container.innerHTML = picks.map(item => `
                <a class="featured-item" href="catalog.html">
                    <span class="featured-item-category">${escapeHTML(item.category)}</span>
                    <img src="${escapeHTML(item.image)}" alt="${escapeHTML(item.name)}" loading="lazy">
                    <span class="featured-item-name">${escapeHTML(item.name)}</span>
                </a>
            `).join('');
            container.hidden = false;

            // Clicking a pick opens it large, with arrows to step through the picks
            container.addEventListener('click', (e) => {
                const card = e.target.closest('.featured-item');
                if (!card) return;
                e.preventDefault();
                openPicksLightbox([...container.querySelectorAll('.featured-item')].indexOf(card));
            });

        })
        .catch(err => console.error('Failed to load homepage picks:', err));
}

// Homepage picks pop-up: clicking a pick shows it large, with arrows to step through the picks
let featuredPicks = [];

function openPicksLightbox(index) {
    let box = document.getElementById('picksLightbox');
    if (!box) {
        box = document.createElement('div');
        box.id = 'picksLightbox';
        box.className = 'picks-lightbox';
        box.setAttribute('role', 'dialog');
        box.setAttribute('aria-modal', 'true');
        box.innerHTML = `
            <button type="button" class="picks-lightbox-close" aria-label="Close">&times;</button>
            <button type="button" class="picks-lightbox-arrow picks-lightbox-prev" aria-label="Previous product">&#8249;</button>
            <figure class="picks-lightbox-figure">
                <img alt="">
                <figcaption>
                    <span class="picks-lightbox-category"></span>
                    <span class="picks-lightbox-name"></span>
                    <span class="picks-lightbox-count"></span>
                </figcaption>
            </figure>
            <button type="button" class="picks-lightbox-arrow picks-lightbox-next" aria-label="Next product">&#8250;</button>`;
        document.body.appendChild(box);

        box.addEventListener('click', (e) => {
            if (e.target === box || e.target.closest('.picks-lightbox-close')) closePicksLightbox();
            else if (e.target.closest('.picks-lightbox-prev')) showPick(Number(box.dataset.index) - 1);
            else if (e.target.closest('.picks-lightbox-next')) showPick(Number(box.dataset.index) + 1);
        });
        document.addEventListener('keydown', (e) => {
            if (!box.classList.contains('is-open')) return;
            if (e.key === 'Escape') closePicksLightbox();
            else if (e.key === 'ArrowLeft') showPick(Number(box.dataset.index) - 1);
            else if (e.key === 'ArrowRight') showPick(Number(box.dataset.index) + 1);
        });
    }

    box.classList.toggle('single', featuredPicks.length < 2);
    showPick(index);
    box.classList.add('is-open');
    document.body.classList.add('picks-lightbox-open');
    box.querySelector('.picks-lightbox-close').focus();
}

function showPick(index) {
    const box = document.getElementById('picksLightbox');
    const count = featuredPicks.length;
    const i = ((index % count) + count) % count; // wrap round in both directions
    const item = featuredPicks[i];
    box.dataset.index = i;
    box.querySelector('img').src = item.image;
    box.querySelector('img').alt = item.name;
    box.querySelector('.picks-lightbox-category').textContent = item.category;
    box.querySelector('.picks-lightbox-name').textContent = item.name;
    box.querySelector('.picks-lightbox-count').textContent = `${i + 1} / ${count}`;
}

function closePicksLightbox() {
    const box = document.getElementById('picksLightbox');
    if (box) box.classList.remove('is-open');
    document.body.classList.remove('picks-lightbox-open');
}

// Homepage picks
document.addEventListener('DOMContentLoaded', loadFeaturedProducts);

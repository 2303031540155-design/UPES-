/* UPES website concept interactions. Front-end only; no personal data is transmitted. */
document.addEventListener('DOMContentLoaded', () => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Footer year
  const year = $('#year');
  if (year) year.textContent = new Date().getFullYear();

  // Reveal content as it enters the viewport
  const revealItems = $$('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });
    revealItems.forEach(item => observer.observe(item));
  } else revealItems.forEach(item => item.classList.add('visible'));

  // Mobile navigation closes after a destination is selected
  $$('#navMenu .nav-link, #navMenu .btn').forEach(link => link.addEventListener('click', () => {
    const menu = $('#navMenu');
    if (menu?.classList.contains('show') && window.bootstrap) bootstrap.Collapse.getOrCreateInstance(menu).hide();
  }));

  // Search and filter academic areas
  const schoolSearch = $('#schoolSearch');
  const schoolItems = $$('.school-item');
  const schoolCount = $('#schoolCount');
  let schoolFilter = 'all';
  function filterSchools() {
    const query = (schoolSearch?.value || '').trim().toLowerCase();
    let shown = 0;
    schoolItems.forEach(item => {
      const matchesCategory = schoolFilter === 'all' || item.dataset.category === schoolFilter;
      const matchesText = item.textContent.toLowerCase().includes(query);
      const visible = matchesCategory && matchesText;
      item.classList.toggle('is-hidden', !visible);
      if (visible) shown++;
    });
    if (schoolCount) schoolCount.textContent = `Showing ${shown} of ${schoolItems.length} academic areas`;
  }
  schoolSearch?.addEventListener('input', filterSchools);
  $$('[data-school-filter]').forEach(button => button.addEventListener('click', () => {
    schoolFilter = button.dataset.schoolFilter;
    $$('[data-school-filter]').forEach(item => item.classList.toggle('active', item === button));
    filterSchools();
  }));

  // Filter campus architecture cards
  $$('[data-campus-filter]').forEach(button => button.addEventListener('click', () => {
    const filter = button.dataset.campusFilter;
    $$('[data-campus-filter]').forEach(item => item.classList.toggle('active', item === button));
    $$('.campus-item').forEach(item => item.classList.toggle('is-hidden', filter !== 'all' && item.dataset.campusCategory !== filter));
  }));

  // Image viewer for gallery and architecture images
  const viewer = $('#imageViewer');
  const viewerImage = $('#viewerImage');
  const viewerCaption = $('#viewerCaption');
  const lightboxImages = $$('[data-lightbox], .architecture-card img');
  let activeImage = 0;
  let lastFocused = null;
  function showImage(index) {
    if (!lightboxImages.length || !viewer) return;
    activeImage = (index + lightboxImages.length) % lightboxImages.length;
    const image = lightboxImages[activeImage];
    viewerImage.src = image.currentSrc || image.src;
    viewerImage.alt = image.alt || 'Campus photograph';
    viewerCaption.textContent = image.alt || '';
  }
  function openViewer(index) {
    lastFocused = document.activeElement;
    showImage(index);
    viewer.classList.add('open');
    viewer.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    $('.viewer-close', viewer)?.focus();
  }
  function closeViewer() {
    if (!viewer) return;
    viewer.classList.remove('open');
    viewer.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    lastFocused?.focus?.();
  }
  lightboxImages.forEach((image, index) => {
    image.style.cursor = 'zoom-in';
    image.addEventListener('click', () => openViewer(index));
  });
  $('.viewer-close', viewer)?.addEventListener('click', closeViewer);
  $('.viewer-prev', viewer)?.addEventListener('click', () => showImage(activeImage - 1));
  $('.viewer-next', viewer)?.addEventListener('click', () => showImage(activeImage + 1));
  viewer?.addEventListener('click', event => { if (event.target === viewer) closeViewer(); });
  document.addEventListener('keydown', event => {
    if (!viewer?.classList.contains('open')) return;
    if (event.key === 'Escape') closeViewer();
    if (event.key === 'ArrowLeft') showImage(activeImage - 1);
    if (event.key === 'ArrowRight') showImage(activeImage + 1);
  });

  // Interest explorer tabs
  const experiences = {
    innovate: { icon: 'fa-microchip', label: 'FOR THE CURIOUS MIND', title: 'Build what comes next.', text: 'Explore technology-led learning, research, labs, projects and interdisciplinary ideas.', link: '#schools', linkText: 'Explore academic schools' },
    create: { icon: 'fa-palette', label: 'FOR THE CREATIVE THINKER', title: 'Turn imagination into impact.', text: 'Discover design, cultural expression, student events and spaces to experiment with ideas.', link: '#culture', linkText: 'Explore culture and creativity' },
    compete: { icon: 'fa-trophy', label: 'FOR THE TEAM PLAYER', title: 'Find your game. Find your people.', text: 'Explore sports, fitness, teamwork and the energy of campus competitions.', link: '#sports', linkText: 'Explore sports and wellness' },
    connect: { icon: 'fa-people-group', label: 'FOR THE COMMUNITY BUILDER', title: 'Make connections that move you.', text: 'Discover student communities, campus events, leadership and shared experiences.', link: '#events', linkText: 'Explore events and experiences' }
  };
  const tabs = $$('.lab-tab');
  const panel = $('#labPanel');
  tabs.forEach(tab => tab.addEventListener('click', () => {
    const item = experiences[tab.dataset.lab];
    if (!item || !panel) return;
    tabs.forEach(button => {
      const selected = button === tab;
      button.classList.toggle('active', selected);
      button.setAttribute('aria-selected', String(selected));
    });
    panel.innerHTML = `<div class="lab-panel-icon"><i class="fa-solid ${item.icon}"></i></div><div><span class="lab-label">${item.label}</span><h4>${item.title}</h4><p>${item.text}</p><a href="${item.link}">${item.linkText} <i class="fa-solid fa-arrow-right"></i></a></div>`;
  }));

  // Scroll progress and back-to-top control
  const progress = $('#scrollProgress');
  const backToTop = $('#backToTop');
  let ticking = false;
  function updateScrollUI() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? window.scrollY / max : 0;
    if (progress) progress.style.width = `${Math.min(100, ratio * 100)}%`;
    backToTop?.classList.toggle('visible', window.scrollY > 600);
    ticking = false;
  }
  window.addEventListener('scroll', () => {
    if (!ticking) { window.requestAnimationFrame(updateScrollUI); ticking = true; }
  }, { passive: true });
  updateScrollUI();
  backToTop?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));

  // Demo-only enquiry form validation
  const form = $('#enquiryForm');
  const message = $('#formMessage');
  form?.addEventListener('submit', event => {
    event.preventDefault();
    if (!form.checkValidity()) { form.reportValidity(); return; }
    if (message) message.innerHTML = '<div class="alert alert-success mb-0">Your details passed demo validation. This demo does not send or store enquiries.</div>';
    form.reset();
  });

  // Optional colour mode: preserves the rich violet identity while offering a softer reading mode.
  const themeToggle = $('#themeToggle');
  const savedTheme = localStorage.getItem('upes-colour-mode');
  if (savedTheme === 'soft') document.body.classList.add('soft-mode');
  function syncThemeButton() {
    if (!themeToggle) return;
    const soft = document.body.classList.contains('soft-mode');
    themeToggle.setAttribute('aria-pressed', String(soft));
    themeToggle.innerHTML = soft ? '<i class="fa-solid fa-moon"></i>' : '<i class="fa-solid fa-sun"></i>';
    themeToggle.title = soft ? 'Switch to rich violet theme' : 'Switch to softer theme';
  }
  syncThemeButton();
  themeToggle?.addEventListener('click', () => {
    document.body.classList.toggle('soft-mode');
    localStorage.setItem('upes-colour-mode', document.body.classList.contains('soft-mode') ? 'soft' : 'vibrant');
    syncThemeButton();
  });

  // Academic school shortlist and side-by-side comparison (maximum three).
  const selectedSchools = [];
  const compareTray = $('#compareTray');
  const compareNames = $('#compareNames');
  const compareHint = $('#compareHint');
  function renderCompare() {
    $$('.school-item').forEach(card => {
      const button = $('.shortlist-btn', card);
      const selected = selectedSchools.some(item => item.name === $('h3', card)?.textContent.trim());
      button?.classList.toggle('selected', selected);
      button?.setAttribute('aria-pressed', String(selected));
      if (button) button.innerHTML = selected ? '<i class="fa-solid fa-check"></i> Added' : '<i class="fa-regular fa-square-plus"></i> Compare';
    });
    if (compareNames) compareNames.textContent = selectedSchools.length ? selectedSchools.map(item => item.name).join('  ·  ') : 'No schools selected';
    if (compareHint) compareHint.textContent = `${selectedSchools.length}/3 selected`;
    compareTray?.classList.toggle('visible', selectedSchools.length > 0);
  }
  $$('.school-item .shortlist-btn').forEach(button => button.addEventListener('click', () => {
    const card = button.closest('.school-item');
    const name = $('h3', card)?.textContent.trim();
    const existing = selectedSchools.findIndex(item => item.name === name);
    if (existing >= 0) selectedSchools.splice(existing, 1);
    else if (selectedSchools.length < 3) selectedSchools.push({ name, category: card.dataset.category, description: $('p', card)?.textContent.trim() || '' });
    else { if (compareHint) compareHint.textContent = 'Remove one school before adding another'; return; }
    renderCompare();
  }));
  $('#clearCompare')?.addEventListener('click', () => { selectedSchools.length = 0; renderCompare(); });
  compareTray?.addEventListener('click', event => {
    if (event.target.closest('#clearCompare') || !selectedSchools.length) return;
    let dialog = $('#compareDialog');
    if (!dialog) {
      dialog = document.createElement('dialog');
      dialog.id = 'compareDialog';
      dialog.className = 'compare-dialog';
      document.body.append(dialog);
    }
    dialog.innerHTML = `<div class="compare-dialog-head"><div><span class="eyebrow">YOUR SHORTLIST</span><h3>Compare academic areas</h3></div><button type="button" class="dialog-close" aria-label="Close">×</button></div><div class="compare-table-wrap"><table class="compare-table"><thead><tr><th>What to compare</th>${selectedSchools.map(item => `<th>${item.name}</th>`).join('')}</tr></thead><tbody><tr><th>Focus area</th>${selectedSchools.map(item => `<td>${item.category[0].toUpperCase()+item.category.slice(1)}</td>`).join('')}</tr><tr><th>Overview</th>${selectedSchools.map(item => `<td>${item.description}</td>`).join('')}</tr><tr><th>Next step</th>${selectedSchools.map(() => '<td><a href="https://www.upes.ac.in/" target="_blank" rel="noopener">Check official programmes ↗</a></td>').join('')}</tr></tbody></table></div><p class="compare-disclaimer">This is a broad subject-area comparison, not a comparison of specific degrees, fees or eligibility. Confirm programme details on the official UPES website.</p>`;
    dialog.showModal();
    $('.dialog-close', dialog)?.addEventListener('click', () => dialog.close(), { once: true });
    dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); }, { once: true });
  });

  // Filter the event showcase by type.
  $$('[data-event-filter]').forEach(button => button.addEventListener('click', () => {
    const filter = button.dataset.eventFilter;
    $$('[data-event-filter]').forEach(item => item.classList.toggle('active', item === button));
    $$('.event-item').forEach(item => item.classList.toggle('is-hidden', filter !== 'all' && item.dataset.eventType !== filter));
  }));

  // Smooth in-page navigation, respecting reduced-motion settings
  $$('a[href^="#"]').forEach(anchor => anchor.addEventListener('click', event => {
    const href = anchor.getAttribute('href');
    if (!href || href === '#') return;
    const target = $(href);
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  }));
});

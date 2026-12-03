const toast = document.querySelector('[data-toast]');
let toastTimeout;

const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
const finePointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
const prefersReducedMotion = () => reducedMotionQuery.matches;

function showToast(message) {
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('is-visible');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.remove('is-visible'), 3000);
}

/* ------------------------------------------------------------------
   Copiar IP con morph táctil en el botón (blur + scale) y feedback
   ------------------------------------------------------------------ */
const CHECK_ICON_SVG = '<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>';

function triggerCopyFeedback(triggerButton) {
  document.querySelectorAll('.server-address').forEach((el) => {
    el.classList.add('is-copied');
    const title = el.querySelector('strong');
    if (title && !title.dataset.originalText) title.dataset.originalText = title.textContent;
    if (title) title.textContent = '¡IP COPIADA!';
    clearTimeout(el._copyTimer);
    el._copyTimer = setTimeout(() => {
      el.classList.remove('is-copied');
      if (title && title.dataset.originalText) title.textContent = title.dataset.originalText;
    }, 2000);
  });

  if (triggerButton && triggerButton.hasAttribute('data-copy-morph')) {
    const label = triggerButton.querySelector('.button__label');
    if (!label) return;
    if (!label.dataset.originalHtml) label.dataset.originalHtml = label.innerHTML;
    clearTimeout(triggerButton._morphTimer);
    clearTimeout(triggerButton._resetTimer);

    triggerButton.classList.add('is-morphing');
    triggerButton._morphTimer = setTimeout(() => {
      label.innerHTML = `${CHECK_ICON_SVG}<span>¡IP COPIADA!</span>`;
      triggerButton.classList.remove('is-morphing');
      triggerButton.classList.add('is-copied');
    }, 110);

    triggerButton._resetTimer = setTimeout(() => {
      triggerButton.classList.add('is-morphing');
      setTimeout(() => {
        label.innerHTML = label.dataset.originalHtml;
        triggerButton.classList.remove('is-morphing', 'is-copied');
      }, 110);
    }, 2100);
  }
}

async function copyServerAddress(triggerButton) {
  const address = 'play.ninjasrise.net';
  try {
    await navigator.clipboard.writeText(address);
    showToast(`¡IP copiada! ${address}`);
    triggerCopyFeedback(triggerButton);
  } catch {
    const input = document.createElement('textarea');
    input.value = address;
    input.setAttribute('readonly', '');
    input.style.position = 'fixed';
    input.style.opacity = '0';
    document.body.append(input);
    input.select();
    const copied = document.execCommand('copy');
    input.remove();
    showToast(copied ? `¡IP copiada! ${address}` : `IP del servidor: ${address}`);
    if (copied) triggerCopyFeedback(triggerButton);
  }
}

/* ------------------------------------------------------------------
   Media centralizada (assets/site-media.js)
   ------------------------------------------------------------------ */
function applySiteMedia() {
  const media = window.NINJA_RISE_MEDIA;
  if (!media) return;
  const imageSource = (value) => (value ? new URL(value, window.location.href).href : '');
  const brandLogo = imageSource(media.brandLogo || 'assets/ninja-rise-wordmark.png');
  document.querySelectorAll('.brand__logo').forEach((image) => {
    image.src = brandLogo;
  });
  const favicon = document.querySelector('link[rel="icon"]');
  if (favicon && media.favicon) favicon.href = imageSource(media.favicon);
  if (media.discordIcon) {
    document.querySelectorAll('.discord-glyph').forEach((image) => {
      image.src = imageSource(media.discordIcon);
    });
  }
  const heroLogo = document.querySelector('.hero__logo');
  if (heroLogo && media.heroLogo) heroLogo.src = imageSource(media.heroLogo);
  const homeArtImage = document.querySelector('.hero-art__image');
  if (homeArtImage && media.homeBanner) homeArtImage.src = imageSource(media.homeBanner);
}

applySiteMedia();

/* ------------------------------------------------------------------
   Enlaces internos con # sin ensuciar la URL
   ------------------------------------------------------------------ */
function cleanAddressHash() {
  if (!window.location.hash) return;
  try {
    window.history.replaceState(window.history.state, '', `${window.location.pathname}${window.location.search}`);
  } catch {}
}

function scrollToHashTarget(hash) {
  if (!hash) return;
  let id;
  try {
    id = decodeURIComponent(hash.replace(/^#/, ''));
  } catch {
    return;
  }
  const target = id ? document.getElementById(id) : null;
  if (target) target.scrollIntoView({ block: 'start', inline: 'nearest' });
}

document.addEventListener('click', (event) => {
  if (!(event.target instanceof Element)) return;

  const copyBtn = event.target.closest('[data-copy-server]');
  if (copyBtn) {
    event.preventDefault();
    event.stopPropagation();
    void copyServerAddress(copyBtn);
    return;
  }

  if (event.defaultPrevented || event.button !== 0 ||
      event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

  const link = event.target.closest('a[href]');
  if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;

  const destination = new URL(link.href, window.location.href);
  if (destination.origin === window.location.origin && destination.hash &&
      destination.pathname === window.location.pathname) {
    event.preventDefault();
    scrollToHashTarget(destination.hash);
    cleanAddressHash();
  }
});

/* ------------------------------------------------------------------
   Menú móvil + altura dinámica del header
   ------------------------------------------------------------------ */
const menuToggle = document.querySelector('.menu-toggle');
const mainNav = document.querySelector('.main-nav');
if (menuToggle && mainNav) {
  menuToggle.addEventListener('click', () => {
    const isOpen = mainNav.classList.toggle('is-open');
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Cerrar menú' : 'Abrir menú');
  });
  mainNav.addEventListener('click', (event) => {
    if (event.target instanceof Element && event.target.closest('a')) {
      mainNav.classList.remove('is-open');
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.setAttribute('aria-label', 'Abrir menú');
    }
  });
}

const siteHeader = document.querySelector('.site-header');
if (siteHeader) {
  const syncHeaderHeight = () => {
    document.documentElement.style.setProperty('--site-header-height', `${siteHeader.getBoundingClientRect().height}px`);
  };
  syncHeaderHeight();
  window.addEventListener('resize', syncHeaderHeight, { passive: true });
  if ('ResizeObserver' in window) new ResizeObserver(syncHeaderHeight).observe(siteHeader);
}

/* ------------------------------------------------------------------
   Transición de página rápida (160ms, nunca bloqueante en reduced-motion)
   ------------------------------------------------------------------ */
const pageTransition = document.createElement('div');
pageTransition.className = 'page-transition';
pageTransition.setAttribute('aria-hidden', 'true');
pageTransition.innerHTML = '<div class="page-transition__content"><img src="assets/ninja-rise-wordmark.png" alt="" /><span class="page-transition__label">NINJAS RISE</span><span class="page-transition__loader"></span></div>';
document.body.append(pageTransition);
let transitionTimer;

window.addEventListener('pageshow', () => {
  clearTimeout(transitionTimer);
  pageTransition.classList.remove('is-visible', 'is-hiding', 'is-leaving');
  document.body.classList.remove('page-transitioning');
});

document.addEventListener('click', (event) => {
  if (prefersReducedMotion() || event.defaultPrevented || event.button !== 0 ||
      event.metaKey || event.ctrlKey || event.shiftKey || event.altKey ||
      !(event.target instanceof Element)) return;
  if (event.target.closest('[data-copy-server]')) return;

  const link = event.target.closest('a[href]');
  if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;

  const destination = new URL(link.href, window.location.href);
  const isPage = /\.html?$/i.test(destination.pathname) || destination.pathname.endsWith('/');
  if (destination.origin !== window.location.origin || !isPage ||
      destination.pathname === window.location.pathname) return;

  const file = destination.pathname.split('/').filter(Boolean).pop() || 'index.html';
  const label = pageTransition.querySelector('.page-transition__label');
  if (label) {
    label.textContent = file.startsWith('wiki') ? 'ABRIENDO LA WIKI'
      : file.startsWith('tienda') ? 'ENTRANDO A LA TIENDA'
      : 'VOLVIENDO AL DOJO';
  }

  event.preventDefault();
  clearTimeout(transitionTimer);
  pageTransition.classList.add('is-visible', 'is-leaving');
  document.body.classList.add('page-transitioning');
  transitionTimer = setTimeout(() => window.location.assign(destination.href), 165);
});

/* ------------------------------------------------------------------
   Scroll Reveals (funciona en escritorio y móvil; respeta reduced-motion)
   ------------------------------------------------------------------ */
if ('IntersectionObserver' in window && !prefersReducedMotion()) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-in-view');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -28px 0px' });

  document.body.classList.add('has-motion');
  document.querySelectorAll('[data-motion="reveal"], [data-motion="clip"]').forEach((el) => {
    revealObserver.observe(el);
  });
}

/* ------------------------------------------------------------------
   Hero Dimensional Parallax (Scroll + Puntero con lerp, sin mutar CSS vars)
   ------------------------------------------------------------------ */
const heroSection = document.querySelector('.hero');
const parallaxLayers = [...document.querySelectorAll('[data-parallax-depth]')];
if (heroSection && parallaxLayers.length && !prefersReducedMotion()) {
  let targetX = 0;
  let targetY = 0;
  let currentX = 0;
  let currentY = 0;
  let scrollOffset = 0;
  let rafId = 0;

  const renderParallax = () => {
    rafId = 0;
    currentX += (targetX - currentX) * 0.09;
    currentY += (targetY - currentY) * 0.09;

    for (const layer of parallaxLayers) {
      const depth = parseFloat(layer.dataset.parallaxDepth || '0');
      const px = currentX * depth * 32;
      const py = currentY * depth * 22 + scrollOffset * depth * 70;
      layer.style.transform = `translate3d(${px.toFixed(2)}px, ${py.toFixed(2)}px, 0)`;
    }

    if (Math.abs(targetX - currentX) > 0.002 || Math.abs(targetY - currentY) > 0.002) {
      rafId = requestAnimationFrame(renderParallax);
    }
  };

  const kickParallax = () => {
    if (!rafId) rafId = requestAnimationFrame(renderParallax);
  };

  heroSection.addEventListener('pointermove', (event) => {
    if (!finePointerQuery.matches) return;
    const rect = heroSection.getBoundingClientRect();
    targetX = (event.clientX - rect.left) / rect.width - 0.5;
    targetY = (event.clientY - rect.top) / rect.height - 0.5;
    kickParallax();
  }, { passive: true });

  heroSection.addEventListener('pointerleave', () => {
    targetX = 0;
    targetY = 0;
    kickParallax();
  });

  window.addEventListener('scroll', () => {
    const h = heroSection.offsetHeight || 700;
    scrollOffset = Math.min(1.2, Math.max(0, window.scrollY / h));
    kickParallax();
  }, { passive: true });
}

/* ------------------------------------------------------------------
   Canvas ligero de brasas shinobi en el Hero (pausa fuera de pantalla)
   ------------------------------------------------------------------ */
const embersCanvas = document.querySelector('[data-embers-canvas]');
if (embersCanvas instanceof HTMLCanvasElement && !prefersReducedMotion()) {
  const ctx = embersCanvas.getContext('2d');
  if (ctx) {
    let width = 0;
    let height = 0;
    let running = true;
    let frame = 0;

    const resize = () => {
      const rect = embersCanvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      embersCanvas.width = Math.max(1, Math.floor(width * dpr));
      embersCanvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    const count = window.innerWidth < 760 ? 14 : 26;
    const particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1.1 + Math.random() * 2.1,
      vy: 0.25 + Math.random() * 0.55,
      vx: (Math.random() - 0.5) * 0.28,
      alpha: 0.2 + Math.random() * 0.55,
      phase: Math.random() * Math.PI * 2,
    }));

    const tick = () => {
      if (!running) { frame = 0; return; }
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        p.y -= p.vy;
        p.phase += 0.025;
        p.x += p.vx + Math.sin(p.phase) * 0.18;
        if (p.y < -12) {
          p.y = height + 10;
          p.x = Math.random() * width;
        }
        const glow = p.alpha * (0.65 + 0.35 * Math.sin(p.phase));
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 108, 118, ${glow.toFixed(3)})`;
        ctx.fill();
      }
      frame = requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver((entries) => {
      running = Boolean(entries[0]?.isIntersecting) && !document.hidden;
      if (running && !frame) frame = requestAnimationFrame(tick);
    }, { threshold: 0.05 });
    observer.observe(embersCanvas);

    document.addEventListener('visibilitychange', () => {
      running = !document.hidden;
      if (running && !frame) frame = requestAnimationFrame(tick);
    });

    frame = requestAnimationFrame(tick);
  }
}

/* ------------------------------------------------------------------
   Pilares Interactivos "El Mundo Shinobi" (Tabs deslizantes + morph)
   ------------------------------------------------------------------ */
const PILLAR_DATA = {
  clanes: {
    kanji: '絆',
    tags: ['Alianzas', 'Equipos PvP', 'Rangos de Clan'],
    heading: 'Forma tu clan y conquista el servidor',
    text: 'Reúne a tu party en Discord, coordina estrategias y construye el nombre de tu clan. En Ninjas Rise las alianzas y rivalidades mueven la historia de cada temporada.',
    list: [
      'Equipos organizados para explorar, defender territorio y combatir.',
      'Canales dedicados en Discord para reclutamiento y coordinación.',
      'Progresión compartida pensada para jugar solo o en escuadra.',
    ],
  },
  jutsus: {
    kanji: '術',
    tags: ['Modpack 1.12.2', 'Técnicas Shinobi', 'Combate Fluido'],
    heading: 'Domina jutsus y combate con modpack propio',
    text: 'El servidor funciona en Minecraft Java 1.12.2 con una selección curada de mods para ofrecer habilidades shinobi, armamento temático y duelos con ritmo.',
    list: [
      'Paquete de mods preconfigurado y listo para copiar en tu carpeta .minecraft.',
      'Técnicas y habilidades que transforman el combate clásico de Minecraft.',
      'Balance ajustado continuamente con el feedback de la beta abierta.',
    ],
  },
  misiones: {
    kanji: '道',
    tags: ['Sandbox Libre', 'Progresión', 'Exploración'],
    heading: 'Avanza a tu ritmo en un mundo Sandbox',
    text: 'Sin caminos rígidos: decide cómo entrenar, qué alianzas formar y qué objetivos perseguir para escalar desde aprendiz hasta ninja legendario.',
    list: [
      'Libertad total para construir tu propia historia dentro del servidor.',
      'Objetivos pensados para recompensar tanto la exploración como la estrategia.',
      'Guías claras en la Wiki oficial para comenzar sin perderte.',
    ],
  },
  eventos: {
    kanji: '戦',
    tags: ['Torneos', 'Beta Abierta', 'Comunidad ES'],
    heading: 'Participa en eventos y torneos de comunidad',
    text: 'La comunidad en español es el corazón del dojo. Organizamos actividades, pruebas de beta y enfrentamientos anunciados directamente en Discord.',
    list: [
      'Acceso anticipado durante la fase de desarrollo con rango Betatester.',
      'Avisos en vivo y soporte directo del equipo en el Discord oficial.',
      'Recompensas y entregas automáticas vinculadas a tu usuario de Minecraft.',
    ],
  },
};

const tabsShell = document.querySelector('[data-pillar-tabs]');
const pillarStage = document.querySelector('[data-pillar-stage]');
if (tabsShell && pillarStage) {
  const buttons = [...tabsShell.querySelectorAll('[data-pillar-btn]')];
  const highlight = tabsShell.querySelector('[data-pillar-highlight]');
  const kanjiEl = pillarStage.querySelector('[data-pillar-kanji]');
  const tagsEl = pillarStage.querySelector('[data-pillar-tags]');
  const headingEl = pillarStage.querySelector('[data-pillar-heading]');
  const textEl = pillarStage.querySelector('[data-pillar-text]');
  const listEl = pillarStage.querySelector('[data-pillar-list]');

  const moveHighlight = (activeBtn) => {
    if (!highlight || !activeBtn) return;
    highlight.style.width = `${activeBtn.offsetWidth}px`;
    highlight.style.transform = `translateX(${activeBtn.offsetLeft}px)`;
  };

  let switchTimer;
  const selectPillar = (key, btn) => {
    const data = PILLAR_DATA[key];
    if (!data) return;

    buttons.forEach((b) => {
      const active = b === btn;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', String(active));
    });
    moveHighlight(btn);

    clearTimeout(switchTimer);
    pillarStage.classList.add('is-switching');
    switchTimer = setTimeout(() => {
      pillarStage.dataset.theme = key;
      if (kanjiEl) kanjiEl.textContent = data.kanji;
      if (headingEl) headingEl.textContent = data.heading;
      if (textEl) textEl.textContent = data.text;
      if (tagsEl) tagsEl.innerHTML = data.tags.map((t) => `<span>${t}</span>`).join('');
      if (listEl) listEl.innerHTML = data.list.map((item) => `<li>${item}</li>`).join('');
      pillarStage.classList.remove('is-switching');
    }, prefersReducedMotion() ? 0 : 140);
  };

  buttons.forEach((btn, idx) => {
    btn.addEventListener('click', () => selectPillar(btn.dataset.pillarBtn, btn));
    btn.addEventListener('keydown', (event) => {
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
      event.preventDefault();
      const next = buttons[(idx + (event.key === 'ArrowRight' ? 1 : -1) + buttons.length) % buttons.length];
      next.focus();
      selectPillar(next.dataset.pillarBtn, next);
    });
  });

  const initialActive = buttons.find((b) => b.classList.contains('is-active')) || buttons[0];
  requestAnimationFrame(() => moveHighlight(initialActive));
  window.addEventListener('resize', () => {
    const current = buttons.find((b) => b.classList.contains('is-active'));
    if (current) moveHighlight(current);
  }, { passive: true });
}

/* ------------------------------------------------------------------
   Spotlight sutil sobre tarjetas destacadas (solo puntero fino)
   ------------------------------------------------------------------ */
const spotlightSelector = '.pillar-stage, .wiki-promo, .hosted-store-card, .hosted-store-benefits article, .close-cta';
let spotFrame = 0;
let spotTarget = null;
let spotX = 0;
let spotY = 0;

document.addEventListener('pointermove', (event) => {
  if (!finePointerQuery.matches || prefersReducedMotion()) return;
  const target = event.target instanceof Element ? event.target.closest(spotlightSelector) : null;
  if (!target) return;
  spotTarget = target;
  spotX = event.clientX;
  spotY = event.clientY;
  if (spotFrame) return;
  spotFrame = requestAnimationFrame(() => {
    spotFrame = 0;
    if (!spotTarget) return;
    const bounds = spotTarget.getBoundingClientRect();
    spotTarget.style.setProperty('--spot-x', `${(spotX - bounds.left).toFixed(1)}px`);
    spotTarget.style.setProperty('--spot-y', `${(spotY - bounds.top).toFixed(1)}px`);
  });
}, { passive: true });

/* ------------------------------------------------------------------
   Barra de progreso de scroll + estado del header
   ------------------------------------------------------------------ */
const scrollProgress = document.createElement('div');
scrollProgress.className = 'scroll-progress';
scrollProgress.setAttribute('aria-hidden', 'true');
document.body.append(scrollProgress);

let progressFrame = 0;
const updateScrollUI = () => {
  progressFrame = 0;
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const progress = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
  scrollProgress.style.transform = `scaleX(${progress})`;
  if (siteHeader) siteHeader.classList.toggle('is-scrolled', window.scrollY > 24);
};

const scheduleScrollUI = () => {
  if (!progressFrame) progressFrame = requestAnimationFrame(updateScrollUI);
};
window.addEventListener('scroll', scheduleScrollUI, { passive: true });
window.addEventListener('resize', scheduleScrollUI, { passive: true });
updateScrollUI();

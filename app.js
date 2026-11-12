const toast = document.querySelector('[data-toast]');
let toastTimeout;

function showToast(message) {
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('is-visible');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.remove('is-visible'), 3200);
}

async function copyServerAddress() {
  const address = 'play.ninjasrise.net';
  try {
    await navigator.clipboard.writeText(address);
    showToast(`¡IP copiada! ${address}`);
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
    showToast(copied ? `¡IP copiada! ${address}` : `No se pudo copiar. IP: ${address}`);
  }
}

function applySiteMedia() {
  const media = window.NINJA_RISE_MEDIA;
  if (!media) throw new Error('No se encontró la configuración de imágenes en assets/site-media.js.');
  const imageSource = (value) => value ? new URL(value, window.location.href).href : '';
  const brandLogo = imageSource(media.brandLogo || '/assets/ninja-rise-wordmark.png');
  document.querySelectorAll('.brand__logo, .page-transition__content > img').forEach((image) => {
    image.src = brandLogo;
  });
  const favicon = document.querySelector('link[rel="icon"]');
  if (favicon) {
    favicon.href = imageSource(media.favicon || '/assets/ninja-rise-favicon.png');
    const extension = new URL(favicon.href).pathname.split('.').pop().toLowerCase();
    const faviconType = ({
      png: 'image/png',
      jpg: 'image/jpeg',
      jpeg: 'image/jpeg',
      webp: 'image/webp',
      ico: 'image/x-icon',
      svg: 'image/svg+xml',
    })[extension];
    if (faviconType) favicon.type = faviconType;
    else favicon.removeAttribute('type');
  }
  if (media.discordIcon) {
    document.querySelectorAll('.discord-glyph').forEach((image) => {
      image.src = imageSource(media.discordIcon);
    });
  }
  const heroLogo = document.querySelector('.hero__logo');
  if (heroLogo && media.heroLogo) heroLogo.src = imageSource(media.heroLogo);
  const homeArtImage = document.querySelector('.hero-art__image');
  if (homeArtImage && media.homeBanner) {
    homeArtImage.src = imageSource(media.homeBanner);
    homeArtImage.hidden = false;
    homeArtImage.parentElement.classList.add('has-custom-art');
  }

  for (const [key, selector] of [
    ['wikiPromo', '.wiki-promo__art'],
    ['storeBanner', '.hosted-store-card__art'],
    ['wikiBanner', '.wiki-banner'],
  ]) {
    const element = document.querySelector(selector);
    if (!element || !media[key]) continue;
    element.classList.add('has-custom-art');
    element.style.backgroundImage = `url("${imageSource(media[key])}")`;
  }
}

applySiteMedia();

function configureTip4ServLinks() {
  const storeStatus = document.querySelector('[data-tip4serv-status]');
  if (storeStatus) {
    storeStatus.textContent = 'Pagos, donaciones, suscripciones y entrega de recompensas se gestionan de forma segura en Tip4Serv.';
    storeStatus.classList.remove('is-error');
  }
}

configureTip4ServLinks();

/* ------------------------------------------------------------------
   Enlaces internos con #: desplazan a la sección sin dejar el hash
   visible en la barra de direcciones.
   ------------------------------------------------------------------ */
function cleanAddressHash() {
  if (!window.location.hash) return;
  try {
    window.history.replaceState(
      window.history.state,
      '',
      `${window.location.pathname}${window.location.search}`,
    );
  } catch {
    // Algunos navegadores restringen replaceState en contextos especiales.
  }
}

function scrollToHashTarget(hash) {
  if (!hash) return;
  let id;
  try {
    id = decodeURIComponent(hash.replace(/^#/, ''));
  } catch {
    return;
  }
  if (!id) return;
  const target = document.getElementById(id);
  if (target) target.scrollIntoView({ block: 'start', inline: 'nearest' });
}

let pendingHash = window.location.hash;

document.addEventListener('click', (event) => {
  if (event.defaultPrevented || event.button !== 0 ||
      event.metaKey || event.ctrlKey || event.shiftKey || event.altKey ||
      !(event.target instanceof Element)) return;

  const link = event.target.closest('a[href]');
  if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;

  const destination = new URL(link.href, window.location.href);
  if (destination.origin !== window.location.origin || !destination.hash ||
      destination.pathname !== window.location.pathname) return;

  event.preventDefault();
  pendingHash = '';
  scrollToHashTarget(destination.hash);
  cleanAddressHash();
});

if (pendingHash) {
  scrollToHashTarget(pendingHash);
  cleanAddressHash();
  // Repite el desplazamiento cuando terminan de cargar las imágenes.
  window.addEventListener('load', () => {
    if (pendingHash) scrollToHashTarget(pendingHash);
  }, { once: true });
}

window.addEventListener('hashchange', () => {
  pendingHash = '';
  scrollToHashTarget(window.location.hash);
  cleanAddressHash();
});

// LISTENER DE COPIADO DE IP CORREGIDO
document.addEventListener('click', (event) => {
  if (!(event.target instanceof Element)) return;
  const copyBtn = event.target.closest('[data-copy-server]');
  if (copyBtn) {
    event.preventDefault();
    event.stopPropagation();
    void copyServerAddress();
  }
});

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

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const pageTransition = document.createElement('div');
pageTransition.className = 'page-transition is-visible';
pageTransition.setAttribute('role', 'status');
pageTransition.setAttribute('aria-label', 'Cargando Ninja’s Rise');
pageTransition.innerHTML = '<div class="page-transition__content"><img src="assets/ninja-rise-wordmark.png" alt="" /><span class="page-transition__label">PREPARANDO TU CAMINO</span><span class="page-transition__loader" aria-hidden="true"></span></div>';
document.body.append(pageTransition);
let transitionTimer;
let hideTimer;

const isMobileReducedMotion = () => reducedMotion.matches && window.matchMedia('(max-width: 760px)').matches;

function hidePageTransition() {
  window.clearTimeout(hideTimer);
  pageTransition.classList.add('is-hiding');
  const duration = isMobileReducedMotion() ? 0 : 420;
  hideTimer = window.setTimeout(() => {
    pageTransition.classList.remove('is-visible', 'is-hiding', 'is-leaving');
    document.body.classList.remove('page-transitioning');
  }, duration);
}

if (document.readyState === 'complete') hidePageTransition();
else window.addEventListener('load', hidePageTransition, { once: true });

window.addEventListener('pageshow', (event) => {
  if (!event.persisted) return;
  window.clearTimeout(transitionTimer);
  window.clearTimeout(hideTimer);
  pageTransition.classList.remove('is-visible', 'is-hiding', 'is-leaving');
  document.body.classList.remove('page-transitioning');
});

// LISTENER DE NAVEGACIÓN TRANSICIONES (Ignora el botón de copiar IP)
document.addEventListener('click', (event) => {
  if (isMobileReducedMotion() || event.defaultPrevented || event.button !== 0 ||
      event.metaKey || event.ctrlKey || event.shiftKey || event.altKey ||
      !(event.target instanceof Element)) return;

  // Si se hizo clic en el botón de copiar IP, ignora este handler por completo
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
      : file.startsWith('index') ? 'VOLVIENDO AL DOJO'
      : 'CARGANDO NINJA’S RISE';
  }

  event.preventDefault();
  window.clearTimeout(transitionTimer);
  window.clearTimeout(hideTimer);
  pageTransition.classList.remove('is-hiding');
  pageTransition.classList.add('is-visible', 'is-leaving');
  document.body.classList.add('page-transitioning');
  transitionTimer = window.setTimeout(() => window.location.assign(destination.href), 420);
});

if ('IntersectionObserver' in window) {
  const motionTargets = 'main > section, main section section, .hero__content, .community-strip > *, .mode-card, .wiki-article, .wiki-topic, .faq-item, .store-top, .hosted-store-card, .hosted-store-benefits article, .site-footer';
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-in-view');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -35px 0px' });
  const revealElements = (root = document) => {
    if (root instanceof Element && root.matches(motionTargets)) {
      root.dataset.motion = 'reveal';
      revealObserver.observe(root);
    }
    root.querySelectorAll?.(motionTargets).forEach((element) => {
      if (element.dataset.motion) return;
      element.dataset.motion = 'reveal';
      revealObserver.observe(element);
    });
  };
  revealElements();
  document.body.classList.add('has-motion');
  const motionMutationObserver = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => mutation.addedNodes.forEach((node) => {
      if (node instanceof Element) revealElements(node);
    }));
  });
  motionMutationObserver.observe(document.body, { childList: true, subtree: true });
}

/* ------------------------------------------------------------------
   Altura real del header: la usa la wiki en móvil para que el índice
   flotante y el menú desplegable nunca se monten sobre la barra.
   ------------------------------------------------------------------ */
const siteHeader = document.querySelector('.site-header');
if (siteHeader) {
  const syncHeaderHeight = () => {
    document.documentElement.style.setProperty('--site-header-height', `${siteHeader.getBoundingClientRect().height}px`);
  };
  syncHeaderHeight();
  window.addEventListener('load', syncHeaderHeight, { once: true });
  window.addEventListener('resize', syncHeaderHeight, { passive: true });
  if ('ResizeObserver' in window) new ResizeObserver(syncHeaderHeight).observe(siteHeader);
}

/* ------------------------------------------------------------------
   Movimiento extra solo en escritorio (puntero fino, sin reducción
   de movimiento). En móvil no se activa nada de esto.
   ------------------------------------------------------------------ */
const desktopMotionQuery = window.matchMedia('(min-width: 761px)');
const hasDesktopMotion = () => desktopMotionQuery.matches;
const syncDesktopMotion = () => document.body.classList.toggle('desktop-motion', hasDesktopMotion());
syncDesktopMotion();
desktopMotionQuery.addEventListener('change', syncDesktopMotion);

const hero = document.querySelector('.hero');
const heroArt = document.querySelector('.hero-art');
if (hero && heroArt) {
  let heroFrame = 0;
  let pointerX = 0;
  let pointerY = 0;
  const resetHeroParallax = () => {
    hero.style.setProperty('--hero-art-x', '0px');
    hero.style.setProperty('--hero-art-y', '0px');
    hero.style.setProperty('--hero-glow-x', '0px');
    hero.style.setProperty('--hero-glow-y', '0px');
  };
  hero.addEventListener('pointermove', (event) => {
    if (!document.body.classList.contains('desktop-motion')) return;
    const bounds = hero.getBoundingClientRect();
    pointerX = (event.clientX - bounds.left) / bounds.width - 0.5;
    pointerY = (event.clientY - bounds.top) / bounds.height - 0.5;
    if (heroFrame) return;
    heroFrame = requestAnimationFrame(() => {
      heroFrame = 0;
      hero.style.setProperty('--hero-art-x', `${(pointerX * 22).toFixed(2)}px`);
      hero.style.setProperty('--hero-art-y', `${(pointerY * 14).toFixed(2)}px`);
      hero.style.setProperty('--hero-glow-x', `${(-pointerX * 34).toFixed(2)}px`);
      hero.style.setProperty('--hero-glow-y', `${(-pointerY * 24).toFixed(2)}px`);
    });
  }, { passive: true });
  hero.addEventListener('pointerleave', resetHeroParallax);
}

/* Luz que sigue al cursor sobre las tarjetas (solo escritorio). */
const spotlightSelector = '.mode-card, .hosted-store-card, .hosted-store-benefits article, .wiki-promo, .faq-item, .community-strip';
let spotlightFrame = 0;
let spotlightTarget = null;
let spotlightX = 0;
let spotlightY = 0;
document.addEventListener('pointermove', (event) => {
  if (!document.body.classList.contains('desktop-motion')) return;
  const target = event.target instanceof Element ? event.target.closest(spotlightSelector) : null;
  if (!target) return;
  spotlightTarget = target;
  spotlightX = event.clientX;
  spotlightY = event.clientY;
  if (spotlightFrame) return;
  spotlightFrame = requestAnimationFrame(() => {
    spotlightFrame = 0;
    if (!spotlightTarget) return;
    const bounds = spotlightTarget.getBoundingClientRect();
    spotlightTarget.style.setProperty('--pointer-x', `${spotlightX - bounds.left}px`);
    spotlightTarget.style.setProperty('--pointer-y', `${spotlightY - bounds.top}px`);
  });
}, { passive: true });

/* Barra de progreso de lectura/scroll (solo escritorio). */
const scrollProgress = document.createElement('div');
scrollProgress.className = 'scroll-progress';
scrollProgress.setAttribute('aria-hidden', 'true');
document.body.append(scrollProgress);
let progressFrame = 0;
const updateScrollProgress = () => {
  progressFrame = 0;
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const progress = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
  scrollProgress.style.transform = `scaleX(${progress})`;
};
const scheduleScrollProgress = () => {
  if (progressFrame) return;
  progressFrame = requestAnimationFrame(updateScrollProgress);
};
window.addEventListener('scroll', scheduleScrollProgress, { passive: true });
window.addEventListener('resize', scheduleScrollProgress, { passive: true });
scheduleScrollProgress();
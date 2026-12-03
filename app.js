const toast = document.querySelector('[data-toast]');
let toastTimeout;

const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
const mobileViewportQuery = window.matchMedia('(max-width: 760px)');
const finePointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)');

/* En escritorio las animaciones del sitio siempre se muestran;
   en móvil se respeta prefers-reduced-motion: reduce. */
const shouldReduceMotion = () => reducedMotionQuery.matches && mobileViewportQuery.matches;

function showToast(message) {
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('is-visible');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.remove('is-visible'), 3000);
}

/* ------------------------------------------------------------------
   Copiar IP con morph táctil (blur + scale) y feedback inmediato
   ------------------------------------------------------------------ */
const CHECK_ICON_SVG = '<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>';

function triggerCopyFeedback(triggerButton) {
  document.querySelectorAll('.server-address').forEach((el) => {
    el.classList.add('is-copied');
    const label = el.querySelector('[data-server-ip-label]');
    if (label && !label.dataset.originalText) label.dataset.originalText = label.textContent;
    if (label) label.textContent = 'IP copiada';
    clearTimeout(el._copyTimer);
    el._copyTimer = setTimeout(() => {
      el.classList.remove('is-copied');
      if (label && label.dataset.originalText) label.textContent = label.dataset.originalText;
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
      label.innerHTML = `${CHECK_ICON_SVG}<span>IP copiada</span>`;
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
    showToast(`IP copiada: ${address}`);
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
    showToast(copied ? `IP copiada: ${address}` : `IP del servidor: ${address}`);
    if (copied) triggerCopyFeedback(triggerButton);
  }
}

/* ------------------------------------------------------------------
   Media centralizada desde assets/site-media.js
   ------------------------------------------------------------------ */
function applySiteMedia() {
  const media = window.NINJA_RISE_MEDIA;
  if (!media) return;
  const imageSource = (value) => (value ? new URL(value, window.location.href).href : '');

  const brandLogo = imageSource(media.brandLogo || 'assets/ninja-rise-wordmark.png');
  document.querySelectorAll('.brand__logo').forEach((image) => { image.src = brandLogo; });

  const favicon = document.querySelector('link[rel="icon"]');
  if (favicon && media.favicon) favicon.href = imageSource(media.favicon);

  if (media.discordIcon) {
    document.querySelectorAll('.discord-glyph').forEach((image) => {
      image.src = imageSource(media.discordIcon);
    });
  }
  const heroLogo = document.querySelector('.hero__logo');
  if (heroLogo && media.heroLogo) heroLogo.src = imageSource(media.heroLogo);

  const heroBg = document.querySelector('.hero__bg-img');
  if (heroBg && media.heroBg) heroBg.src = imageSource(media.heroBg);

  const homeCharacters = document.querySelector('.hero-characters__img');
  if (homeCharacters && media.homeBanner) homeCharacters.src = imageSource(media.homeBanner);

  const storeWorldBg = document.querySelector('.store-hero__bg');
  if (storeWorldBg && media.worldBg) storeWorldBg.src = imageSource(media.worldBg);

  const defaultPillarImg = document.querySelector('[data-pillar-img]');
  if (defaultPillarImg && media.pillarClanes) defaultPillarImg.src = imageSource(media.pillarClanes);

  const wikiMark = document.querySelector('.wiki-band__mark');
  if (wikiMark && media.wikiPromo) wikiMark.src = imageSource(media.wikiPromo);

  const storeMark = document.querySelector('.store-hero__mark');
  if (storeMark && media.storeBanner) storeMark.src = imageSource(media.storeBanner);
}

applySiteMedia();

/* ------------------------------------------------------------------
   Enlaces internos con # sin ensuciar la barra de direcciones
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
  if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start', inline: 'nearest' });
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
   Transición cinematográfica al cambiar de pestaña (Inicio/Wiki/Tienda)
   ------------------------------------------------------------------ */
const pageTransition = document.createElement('div');
pageTransition.className = 'page-transition';
pageTransition.setAttribute('aria-hidden', 'true');
pageTransition.innerHTML = '<div class="page-transition__content"><img src="assets/ninja-rise-wordmark.png" alt="" /><span class="page-transition__label">Ninjas Rise</span><span class="page-transition__bar" aria-hidden="true"></span></div>';
document.body.append(pageTransition);
let transitionTimer;

window.addEventListener('pageshow', () => {
  clearTimeout(transitionTimer);
  pageTransition.classList.remove('is-visible', 'is-leaving');
  document.body.classList.remove('page-transitioning');
});

document.addEventListener('click', (event) => {
  if (shouldReduceMotion() || event.defaultPrevented || event.button !== 0 ||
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
    label.textContent = file.startsWith('wiki') ? 'Abriendo la Wiki'
      : file.startsWith('tienda') ? 'Entrando a la Tienda'
      : 'Volviendo al Dojo';
  }

  event.preventDefault();
  clearTimeout(transitionTimer);
  pageTransition.classList.add('is-visible', 'is-leaving');
  document.body.classList.add('page-transitioning');
  transitionTimer = setTimeout(() => window.location.assign(destination.href), 280);
});

/* ------------------------------------------------------------------
   Acordeón FAQ fluido en apertura Y cierre (Web Animations API)
   ------------------------------------------------------------------ */
document.querySelectorAll('.faq-item').forEach((details) => {
  const summary = details.querySelector('summary');
  const body = details.querySelector('.faq-item__body');
  if (!summary || !body) return;

  let anim = null;
  let isClosing = false;
  let isExpanding = false;

  summary.addEventListener('click', (event) => {
    if (shouldReduceMotion()) return;
    event.preventDefault();

    if (isClosing || !details.open) {
      // Abrir suavemente
      details.open = true;
      isClosing = false;
      isExpanding = true;
      if (anim) anim.cancel();

      body.style.overflow = 'hidden';
      const targetHeight = body.scrollHeight;
      anim = body.animate(
        [
          { height: '0px', opacity: 0, transform: 'translateY(-6px)' },
          { height: `${targetHeight}px`, opacity: 1, transform: 'translateY(0)' },
        ],
        { duration: 290, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' },
      );
      anim.onfinish = () => {
        body.style.overflow = '';
        isExpanding = false;
        anim = null;
      };
    } else if (isExpanding || details.open) {
      // Cerrar suavemente antes de quitar [open]
      isExpanding = false;
      isClosing = true;
      if (anim) anim.cancel();

      body.style.overflow = 'hidden';
      const currentHeight = body.offsetHeight;
      anim = body.animate(
        [
          { height: `${currentHeight}px`, opacity: 1, transform: 'translateY(0)' },
          { height: '0px', opacity: 0, transform: 'translateY(-4px)' },
        ],
        { duration: 220, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' },
      );
      anim.onfinish = () => {
        details.open = false;
        body.style.overflow = '';
        isClosing = false;
        anim = null;
      };
    }
  });
});

/* ------------------------------------------------------------------
   Scroll Reveals (escritorio siempre activo; móvil respeta reduced-motion)
   ------------------------------------------------------------------ */
if ('IntersectionObserver' in window && !shouldReduceMotion()) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-in-view');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });

  document.body.classList.add('has-motion');
  document.querySelectorAll('[data-motion="reveal"], [data-motion="clip"]').forEach((el) => {
    revealObserver.observe(el);
  });
}

/* ------------------------------------------------------------------
   Hero Dimensional Parallax (Scroll + Puntero con lerp)
   ------------------------------------------------------------------ */
const heroSection = document.querySelector('.hero');
const parallaxLayers = [...document.querySelectorAll('[data-parallax-depth]')];
if (heroSection && parallaxLayers.length && !shouldReduceMotion()) {
  let targetX = 0;
  let targetY = 0;
  let currentX = 0;
  let currentY = 0;
  let scrollOffset = 0;
  let rafId = 0;

  const renderParallax = () => {
    rafId = 0;
    currentX += (targetX - currentX) * 0.085;
    currentY += (targetY - currentY) * 0.085;

    for (const layer of parallaxLayers) {
      const depth = parseFloat(layer.dataset.parallaxDepth || '0');
      const px = currentX * depth * 32;
      const py = currentY * depth * 22 + scrollOffset * depth * 72;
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
    const h = heroSection.offsetHeight || 720;
    scrollOffset = Math.min(1.2, Math.max(0, window.scrollY / h));
    kickParallax();
  }, { passive: true });
}

/* ------------------------------------------------------------------
   Canvas ligero de brasas shinobi (se pausa fuera de pantalla)
   ------------------------------------------------------------------ */
const embersCanvas = document.querySelector('[data-embers-canvas]');
if (embersCanvas instanceof HTMLCanvasElement && !shouldReduceMotion()) {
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

    const count = window.innerWidth < 760 ? 16 : 32;
    const particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1.2 + Math.random() * 2.2,
      vy: 0.3 + Math.random() * 0.65,
      vx: (Math.random() - 0.5) * 0.3,
      alpha: 0.25 + Math.random() * 0.55,
      phase: Math.random() * Math.PI * 2,
    }));

    const tick = () => {
      if (!running) { frame = 0; return; }
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        p.y -= p.vy;
        p.phase += 0.028;
        p.x += p.vx + Math.sin(p.phase) * 0.22;
        if (p.y < -12) {
          p.y = height + 10;
          p.x = Math.random() * width;
        }
        const glow = p.alpha * (0.65 + 0.35 * Math.sin(p.phase));
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 112, 122, ${glow.toFixed(3)})`;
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
   Pilares Interactivos "El Mundo Shinobi" con símbolos de Naruto (SVG)
   ------------------------------------------------------------------ */
const NARUTO_EMBLEMS = {
  // Símbolo oficial de Konoha (Hoja espiral fiel a la referencia)
  clanes: `<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
    <path d="M58 64 C58 56 66 53 71 58 C78 65 73 79 61 81 C46 84 34 71 36 55 C38 36 56 26 74 33 C82 36 88 41 92 46 L106 32" />
    <path d="M61 81 H16 L36 55" />
  </svg>`,
  // Sharingan de 3 Tomoe
  jutsus: `<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="60" cy="60" r="46"/>
    <circle cx="60" cy="60" r="28" stroke-opacity="0.7"/>
    <circle cx="60" cy="60" r="9" fill="currentColor"/>
    <circle cx="60" cy="32" r="6" fill="currentColor"/>
    <path d="M60 26c6 0 10 4 9 10" stroke-width="3.5"/>
    <circle cx="84" cy="74" r="6" fill="currentColor"/>
    <path d="M89 77c-3 5-9 6-13 3" stroke-width="3.5"/>
    <circle cx="36" cy="74" r="6" fill="currentColor"/>
    <path d="M31 71c-2-6 1-11 6-13" stroke-width="3.5"/>
  </svg>`,
  // Kunai Shinobi
  misiones: `<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round">
    <path d="M98 22 L62 34 L46 60 L60 74 L86 58 Z"/>
    <line x1="98" y1="22" x2="53" y2="67" stroke-opacity="0.75"/>
    <line x1="53" y1="67" x2="34" y2="86" stroke-width="6"/>
    <circle cx="25" cy="95" r="10"/>
  </svg>`,
  // Shuriken Shinobi de 4 puntas
  eventos: `<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M60 10 L74 46 L110 60 L74 74 L60 110 L46 74 L10 60 L46 46 Z"/>
    <circle cx="60" cy="60" r="10"/>
  </svg>`,
};

const PILLAR_DATA = {
  clanes: {
    imageKey: 'pillarClanes',
    fallbackImage: 'assets/ninja-rise-clanes.jpg',
    alt: 'Clanes y shinobis en Ninjas Rise',
    caption: 'Clanes · Alianzas · Aldea',
    heading: 'Forma tu clan y conquista el servidor',
    text: 'Reúne a tu party en Discord, coordina estrategias y construye el nombre de tu clan. En Ninjas Rise las alianzas y rivalidades mueven la historia de cada temporada.',
    list: [
      'Equipos organizados para explorar, defender territorio y combatir.',
      'Canales dedicados en Discord para reclutamiento y coordinación.',
      'Progresión pensada para jugar tanto en solitario como en escuadra.',
    ],
  },
  jutsus: {
    imageKey: 'pillarJutsus',
    fallbackImage: 'assets/ninja-rise-jutsus.jpg',
    alt: 'Shinobi canalizando un jutsu en Ninjas Rise',
    caption: 'Modpack 1.12.2 · Jutsus · Sharingan',
    heading: 'Domina jutsus y combate con modpack propio',
    text: 'El servidor funciona en Minecraft Java 1.12.2 con una selección curada de mods para ofrecer habilidades shinobi, armamento temático y duelos con ritmo.',
    list: [
      'Paquete de mods preconfigurado y listo para copiar en tu carpeta .minecraft.',
      'Técnicas y habilidades que transforman el combate clásico de Minecraft.',
      'Balance ajustado continuamente con el feedback de la beta abierta.',
    ],
  },
  misiones: {
    imageKey: 'pillarMundo',
    fallbackImage: 'assets/ninja-rise-mundo.png',
    alt: 'Escuadra shinobi contemplando el mundo de Ninjas Rise',
    caption: 'Sandbox libre · Exploración · Camino Shinobi',
    heading: 'Avanza a tu ritmo en un mundo Sandbox',
    text: 'Sin caminos rígidos: decide cómo entrenar, qué alianzas formar y qué objetivos perseguir para escalar desde aprendiz hasta ninja legendario.',
    list: [
      'Libertad total para construir tu propia historia dentro del servidor.',
      'Objetivos pensados para recompensar tanto la exploración como la estrategia.',
      'Guías claras en la Wiki oficial para comenzar sin perderte.',
    ],
  },
  eventos: {
    imageKey: 'pillarEventos',
    fallbackImage: 'assets/ninja-rise-eventos.jpg',
    alt: 'Combate shinobi en eventos y torneos de Ninjas Rise',
    caption: 'Torneos · Beta abierta · Comunidad en español',
    heading: 'Participa en eventos y torneos de comunidad',
    text: 'La comunidad en español es el corazón del dojo. Organizamos actividades, pruebas de beta y enfrentamientos anunciados directamente en Discord.',
    list: [
      'Acceso anticipado durante la fase de desarrollo con rango Betatester.',
      'Avisos en vivo y soporte directo del equipo en el Discord oficial.',
      'Recompensas y entregas automáticas vinculadas a tu usuario de Minecraft.',
    ],
  },
};

const tabsContainer = document.querySelector('[data-pillar-tabs]');
const pillarStage = document.querySelector('[data-pillar-stage]');
if (tabsContainer && pillarStage) {
  const buttons = [...tabsContainer.querySelectorAll('[data-pillar-btn]')];
  const imgEl = pillarStage.querySelector('[data-pillar-img]');
  const emblemEl = pillarStage.querySelector('[data-pillar-emblem]');
  const captionEl = pillarStage.querySelector('[data-pillar-caption]');
  const headingEl = pillarStage.querySelector('[data-pillar-heading]');
  const textEl = pillarStage.querySelector('[data-pillar-text]');
  const listEl = pillarStage.querySelector('[data-pillar-list]');

  const resolvePillarSrc = (data) => {
    const media = window.NINJA_RISE_MEDIA || {};
    const raw = media[data.imageKey] || data.fallbackImage;
    return raw ? new URL(raw, window.location.href).href : '';
  };

  // Precarga silenciosa de las 4 escenas para cambios instantáneos sin parpadeo
  Object.values(PILLAR_DATA).forEach((item) => {
    const preload = new Image();
    preload.src = resolvePillarSrc(item);
  });

  let switchTimer;
  const selectPillar = (key, btn) => {
    const data = PILLAR_DATA[key];
    if (!data) return;

    buttons.forEach((b) => {
      const active = b === btn;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', String(active));
    });

    clearTimeout(switchTimer);
    pillarStage.classList.add('is-switching');
    switchTimer = setTimeout(() => {
      pillarStage.dataset.theme = key;
      if (imgEl) {
        imgEl.src = resolvePillarSrc(data);
        imgEl.alt = data.alt;
      }
      if (emblemEl && NARUTO_EMBLEMS[key]) emblemEl.innerHTML = NARUTO_EMBLEMS[key];
      if (captionEl) captionEl.textContent = data.caption;
      if (headingEl) headingEl.textContent = data.heading;
      if (textEl) textEl.textContent = data.text;
      if (listEl) listEl.innerHTML = data.list.map((item) => `<li>${item}</li>`).join('');
      pillarStage.classList.remove('is-switching');
    }, shouldReduceMotion() ? 0 : 170);
  };

  buttons.forEach((btn, idx) => {
    btn.addEventListener('click', () => selectPillar(btn.dataset.pillarBtn, btn));
    btn.addEventListener('keydown', (event) => {
      if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp' &&
          event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
      event.preventDefault();
      const step = (event.key === 'ArrowDown' || event.key === 'ArrowRight') ? 1 : -1;
      const next = buttons[(idx + step + buttons.length) % buttons.length];
      next.focus();
      selectPillar(next.dataset.pillarBtn, next);
    });
  });
}

/* ------------------------------------------------------------------
   Barra de progreso de scroll + estado translúcido del header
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
  if (siteHeader) siteHeader.classList.toggle('is-scrolled', window.scrollY > 28);
};

const scheduleScrollUI = () => {
  if (!progressFrame) progressFrame = requestAnimationFrame(updateScrollUI);
};
window.addEventListener('scroll', scheduleScrollUI, { passive: true });
window.addEventListener('resize', scheduleScrollUI, { passive: true });
updateScrollUI();

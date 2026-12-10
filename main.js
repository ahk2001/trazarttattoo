/**
 * NEGRO HUMO — Interactive Behavior
 * Scroll reveal, portfolio filtering, fullscreen lightbox with WhatsApp CTA,
 * FAQ accordion, legal modal (Spain LSSI/RGPD), and active nav tracking.
 */

(() => {
  'use strict';

  const ua = navigator.userAgent || '';
  const isSafari = /^((?!chrome|android|crios|fxios|edgios).)*safari/i.test(ua) || /iPad|iPhone|iPod/.test(ua);
  if (isSafari) {
    document.documentElement.classList.add('is-safari');
  }

  if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
  }

  const resetScrollToHome = () => {
    if (window.location.hash) {
      history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  };

  resetScrollToHome();

  const STUDIO_WHATSAPP = '34699586316';
  const STUDIO_NAME = 'TRAZART Tattoo';

  /* ------------------------------------------------------------------------
     1. Scroll Reveal (IntersectionObserver + Fast-Scroll Fallback)
     ------------------------------------------------------------------------ */
  const initScrollReveal = () => {
    const revealEls = Array.from(document.querySelectorAll('.reveal'));
    if (!revealEls.length) return;

    const revealVisible = () => {
      const limit = (window.innerHeight || 900) + 500;
      for (let i = revealEls.length - 1; i >= 0; i--) {
        const el = revealEls[i];
        const rect = el.getBoundingClientRect();
        if (rect.top <= limit) {
          el.classList.add('is-visible');
          revealEls.splice(i, 1);
        }
      }
    };

    if (!('IntersectionObserver' in window)) {
      revealEls.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting || entry.boundingClientRect.top <= window.innerHeight + 500) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
            const idx = revealEls.indexOf(entry.target);
            if (idx !== -1) revealEls.splice(idx, 1);
          }
        });
      },
      { threshold: 0.01, rootMargin: '500px 0px 500px 0px' }
    );

    revealEls.forEach((el) => observer.observe(el));

    let rafId = null;
    const onScrollCheck = () => {
      if (!revealEls.length) {
        window.removeEventListener('scroll', onScrollCheck);
        return;
      }
      if (rafId === null) {
        rafId = window.requestAnimationFrame(() => {
          rafId = null;
          revealVisible();
        });
      }
    };

    window.addEventListener('scroll', onScrollCheck, { passive: true });
    revealVisible();
  };

  /* ------------------------------------------------------------------------
     2. Portfolio Filter Tabs
     ------------------------------------------------------------------------ */
  const initPortfolioFilters = () => {
    const filterButtons = document.querySelectorAll('[data-filter]');
    const cards = document.querySelectorAll('.tattoo-card[data-category]');
    if (!filterButtons.length || !cards.length) return;

    filterButtons.forEach((button) => {
      button.addEventListener('click', () => {
        const selected = button.getAttribute('data-filter');

        filterButtons.forEach((btn) => btn.classList.remove('is-active'));
        button.classList.add('is-active');

        cards.forEach((card) => {
          const category = card.getAttribute('data-category');
          const shouldShow = selected === 'all' || category === selected;
          card.classList.toggle('is-hidden', !shouldShow);
        });
        window.dispatchEvent(new CustomEvent('portfolio:filter'));
      });
    });
  };

  /* ------------------------------------------------------------------------
     3. Featured Pieces Split Showcase
     ------------------------------------------------------------------------ */
  const initShowcase = () => {
    const items = Array.from(document.querySelectorAll('.showcase-item[data-showcase-src]'));
    const imgEl = document.getElementById('showcase-image');
    const titleEl = document.getElementById('showcase-title');
    const artistEl = document.getElementById('showcase-artist');
    const zoneEl = document.getElementById('showcase-zone');
    const durationEl = document.getElementById('showcase-duration');
    const whatsappEl = document.getElementById('showcase-whatsapp');

    if (!items.length || !imgEl) return;

    const buildMobilePanel = (item) => {
      const src = item.getAttribute('data-showcase-src') || '';
      const alt = item.getAttribute('data-showcase-alt') || '';
      const title = item.getAttribute('data-showcase-title') || '';
      const artist = item.getAttribute('data-showcase-artist') || '';
      const zone = item.getAttribute('data-showcase-zone') || '';
      const duration = item.getAttribute('data-showcase-duration') || '';

      const panel = document.createElement('div');
      panel.className = 'showcase-mobile-panel';
      if (item.classList.contains('is-active')) {
        panel.classList.add('is-open');
      }

      const media = document.createElement('div');
      media.className = 'showcase-media';
      const img = document.createElement('img');
      img.loading = 'lazy';
      img.decoding = 'async';
      img.src = src;
      img.alt = alt;
      media.appendChild(img);

      const caption = document.createElement('div');
      caption.className = 'showcase-caption';

      const textGroup = document.createElement('div');
      textGroup.className = 'stack-sm';
      const h4 = document.createElement('h3');
      h4.className = 'heading-3';
      h4.textContent = title;
      textGroup.append(h4);

      const specs = document.createElement('div');
      specs.className = 'showcase-specs';
      [
        ['Artista', artist],
        ['Zona', zone],
        ['Sesión', duration]
      ].forEach(([label, value]) => {
        const specItem = document.createElement('div');
        specItem.className = 'stack-sm';
        const labelEl = document.createElement('span');
        labelEl.className = 'bold-s text-secondary';
        labelEl.textContent = label;
        const valEl = document.createElement('span');
        valEl.className = 'bold-m';
        valEl.textContent = value;
        specItem.append(labelEl, valEl);
        specs.appendChild(specItem);
      });

      const ctaWrap = document.createElement('div');
      ctaWrap.className = 'cluster';
      const waLink = document.createElement('a');
      const msg = encodeURIComponent(
        `Hola ${STUDIO_NAME}, quiero un presupuesto similar a "${title}" de ${artist}.`
      );
      waLink.href = `https://wa.me/${STUDIO_WHATSAPP}?text=${msg}`;
      waLink.setAttribute('data-ref-title', title);
      waLink.setAttribute('data-ref-artist', artist);
      waLink.setAttribute('data-ref-zone', zone);
      waLink.setAttribute('data-ref-style', duration);
      waLink.target = '_blank';
      waLink.rel = 'noopener noreferrer';
      waLink.className = 'btn btn-primary';
      const waText = document.createElement('span');
      waText.textContent = 'Quiero algo similar';
      waLink.appendChild(waText);
      ctaWrap.appendChild(waLink);

      const inner = document.createElement('div');
      inner.className = 'showcase-mobile-panel-inner';

      caption.append(textGroup, specs, ctaWrap);
      inner.append(media, caption);
      panel.appendChild(inner);
      item.insertAdjacentElement('afterend', panel);
      return panel;
    };

    const panels = items.map((item) => buildMobilePanel(item));

    const openMobilePanel = (panel) => {
      panel.classList.add('is-open');
      panel.style.maxHeight = `${panel.scrollHeight}px`;
    };

    const closeMobilePanel = (panel) => {
      if (!panel.classList.contains('is-open')) {
        panel.style.maxHeight = '0px';
        return;
      }
      panel.style.maxHeight = `${panel.scrollHeight}px`;
      // Force reflow so closing animates smoothly from exact current height
      panel.offsetHeight;
      panel.classList.remove('is-open');
      panel.style.maxHeight = '0px';
    };

    panels.forEach((panel) => {
      const img = panel.querySelector('img');
      if (img) {
        img.addEventListener('load', () => {
          if (panel.classList.contains('is-open')) {
            panel.style.maxHeight = `${panel.scrollHeight}px`;
          }
        });
      }
      if (panel.classList.contains('is-open')) {
        panel.style.maxHeight = `${panel.scrollHeight}px`;
      } else {
        panel.style.maxHeight = '0px';
      }
    });

    window.addEventListener('resize', () => {
      panels.forEach((panel) => {
        if (panel.classList.contains('is-open')) {
          panel.style.maxHeight = `${panel.scrollHeight}px`;
        }
      });
    });

    const updateDesktopStage = (item) => {
      const title = item.getAttribute('data-showcase-title') || '';
      const artist = item.getAttribute('data-showcase-artist') || '';
      const zone = item.getAttribute('data-showcase-zone') || '';
      const duration = item.getAttribute('data-showcase-duration') || '';

      imgEl.src = item.getAttribute('data-showcase-src') || '';
      imgEl.alt = item.getAttribute('data-showcase-alt') || '';
      titleEl.textContent = title;
      artistEl.textContent = artist;
      zoneEl.textContent = zone;
      durationEl.textContent = duration;

      const msg = encodeURIComponent(
        `Hola ${STUDIO_NAME}, quiero un presupuesto similar a "${title}" de ${artist}.`
      );
      whatsappEl.href = `https://wa.me/${STUDIO_WHATSAPP}?text=${msg}`;
      whatsappEl.setAttribute('data-ref-title', title);
      whatsappEl.setAttribute('data-ref-artist', artist);
      whatsappEl.setAttribute('data-ref-zone', zone);
      whatsappEl.setAttribute('data-ref-style', duration);
    };

    items.forEach((item, index) => {
      item.addEventListener('click', () => {
        const isMobile = window.matchMedia('(max-width: 899px)').matches;
        const currentPanel = panels[index];
        const wasOpen = item.classList.contains('is-active') && currentPanel.classList.contains('is-open');

        items.forEach((el, i) => {
          el.classList.remove('is-active');
          el.setAttribute('aria-selected', 'false');
          closeMobilePanel(panels[i]);
        });

        if (isMobile && wasOpen) {
          return;
        }

        item.classList.add('is-active');
        item.setAttribute('aria-selected', 'true');
        openMobilePanel(currentPanel);
        updateDesktopStage(item);
      });
    });
  };

  /* ------------------------------------------------------------------------
     5. FAQ Accordion
     ------------------------------------------------------------------------ */
  const initFaqAccordion = () => {
    const triggers = document.querySelectorAll('.faq-trigger');
    if (!triggers.length) return;

    triggers.forEach((trigger) => {
      trigger.addEventListener('click', () => {
        const isExpanded = trigger.getAttribute('aria-expanded') === 'true';
        const panel = trigger.nextElementSibling;

        triggers.forEach((other) => {
          other.setAttribute('aria-expanded', 'false');
          if (other.nextElementSibling) {
            other.nextElementSibling.classList.remove('is-open');
          }
        });

        if (!isExpanded && panel) {
          trigger.setAttribute('aria-expanded', 'true');
          panel.classList.add('is-open');
        }
      });
    });
  };

  /* ------------------------------------------------------------------------
     5. Legal Modal (Aviso Legal / Política de Privacidad - España)
     ------------------------------------------------------------------------ */
  const initLegalModal = () => {
    const modal = document.getElementById('legal-modal');
    if (!modal) return;

    const titleEl = document.getElementById('legal-modal-title');
    const bodyEl = document.getElementById('legal-modal-body');
    const closeBtn = document.getElementById('legal-modal-close');

    const LEGAL_COPY = {
      aviso: {
        title: 'Aviso Legal',
        paragraphs: [
          'En cumplimiento de la Ley 34/2002 (LSSI-CE), se informa que este sitio web pertenece a TRAZART Tattoo Studio, con domicilio en Calle Custodio Puga, 6, 29740 Torre del Mar, Málaga, España.',
          'Actividad: Estudio profesional de tatuaje con Registro Sanitario de Andalucía vigente. Contacto directo: +34 699 58 63 16.'
        ]
      },
      privacidad: {
        title: 'Política de Privacidad',
        paragraphs: [
          'Conforme al Reglamento General de Protección de Datos (RGPD) y la LOPDGDD, los datos facilitados voluntariamente por el usuario a través de WhatsApp se emplean únicamente para valorar presupuestos y gestionar citas en el estudio.',
          'No cedemos datos a terceros ni enviamos comunicaciones comerciales no solicitadas. Puedes ejercer tus derechos de acceso, rectificación o supresión escribiendo al estudio.'
        ]
      }
    };

    const closeModal = () => {
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    };

    document.querySelectorAll('[data-legal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-legal');
        const entry = LEGAL_COPY[key];
        if (!entry) return;

        titleEl.textContent = entry.title;
        bodyEl.innerHTML = entry.paragraphs.map((text) => `<p>${text}</p>`).join('');
        modal.classList.add('is-open');
        modal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
        closeBtn.focus();
      });
    });

    closeBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', (event) => {
      if (event.target === modal) closeModal();
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && modal.classList.contains('is-open')) {
        closeModal();
      }
    });
  };

  /* ------------------------------------------------------------------------
     6. Header Scroll Morph & Hero Title Auto-Fit
     ------------------------------------------------------------------------ */
  const initHeroScrollMorph = () => {
    const title = document.getElementById('hero-morph-title');
    const textEl = document.querySelector('.hero-title-text');
    const header = document.getElementById('site-header');
    const bottomBar = document.querySelector('.hero-bottom-bar');

    if (!title || !textEl || !header || !bottomBar) return;

    let triggerY = 400;
    const computeTriggerY = () => {
      const headerHeight = header.offsetHeight || 72;
      const titleTop = title.getBoundingClientRect().top + window.scrollY;
      triggerY = Math.max(80, titleTop - headerHeight * 0.72);
    };

    const fit = () => {
      title.style.fontSize = '100px';
      const available = bottomBar.clientWidth;
      const measured = textEl.offsetWidth;
      if (measured > 0 && available > 0) {
        const fittedSize = Math.max(24, Math.floor((available / measured) * 100));
        title.style.fontSize = `${fittedSize}px`;
      }
      computeTriggerY();
    };

    let morphRaf = null;
    let lastArrived = null;
    const updateScroll = () => {
      morphRaf = null;
      const arrivedAtTop = window.scrollY >= triggerY;
      if (arrivedAtTop === lastArrived) return;
      lastArrived = arrivedAtTop;

      title.classList.toggle('is-hidden-by-header', arrivedAtTop);
      header.classList.toggle('is-morphed', arrivedAtTop);
    };

    const scheduleUpdateScroll = () => {
      if (morphRaf === null) {
        morphRaf = window.requestAnimationFrame(updateScroll);
      }
    };

    fit();
    updateScroll();
    window.addEventListener('scroll', scheduleUpdateScroll, { passive: true });
    window.addEventListener('resize', () => {
      fit();
      scheduleUpdateScroll();
    });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        fit();
        updateScroll();
      });
    }
  };

  const initNavSpy = () => {
    const navLinks = Array.from(document.querySelectorAll('.site-nav .nav-link[href^="#"]'));
    if (!navLinks.length || !('IntersectionObserver' in window)) return;

    const sections = navLinks
      .map((link) => document.querySelector(link.getAttribute('href')))
      .filter(Boolean);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = `#${entry.target.id}`;
          navLinks.forEach((link) => {
            link.classList.toggle('is-active', link.getAttribute('href') === id);
          });
        });
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );

    sections.forEach((section) => observer.observe(section));
  };

  const initMobileNav = () => {
    const header = document.getElementById('site-header');
    const toggle = document.getElementById('nav-toggle');
    const nav = document.getElementById('site-nav');
    if (!header || !toggle || !nav) return;

    const labelEl = toggle.querySelector('.nav-toggle-label');
    const links = Array.from(nav.querySelectorAll('.nav-link'));

    const setMenuOpen = (open) => {
      header.classList.toggle('is-menu-open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute(
        'aria-label',
        open ? 'Cerrar menú de navegación' : 'Abrir menú de navegación'
      );
      if (labelEl) {
        labelEl.textContent = open ? 'Cerrar' : 'Menú';
      }
      document.body.style.overflow = open ? 'hidden' : '';
    };

    toggle.addEventListener('click', () => {
      const isOpen = header.classList.contains('is-menu-open');
      setMenuOpen(!isOpen);
    });

    links.forEach((link) => {
      link.addEventListener('click', () => {
        if (header.classList.contains('is-menu-open')) {
          setMenuOpen(false);
        }
      });
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && header.classList.contains('is-menu-open')) {
        setMenuOpen(false);
        toggle.focus();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth >= 768 && header.classList.contains('is-menu-open')) {
        setMenuOpen(false);
      }
    });
  };

  const initProcessCarouselDrag = () => {
    const track = document.querySelector('#proceso .grid-3');
    if (!track) return;

    let isDown = false;
    let startX = 0;
    let startScrollLeft = 0;

    track.addEventListener('pointerdown', (event) => {
      if (event.pointerType !== 'mouse' || event.button !== 0) return;
      if (!window.matchMedia('(max-width: 899px)').matches) return;
      isDown = true;
      startX = event.clientX;
      startScrollLeft = track.scrollLeft;
      track.classList.add('is-dragging');
      track.setPointerCapture(event.pointerId);
    });

    track.addEventListener('pointermove', (event) => {
      if (!isDown) return;
      const dx = event.clientX - startX;
      track.scrollLeft = startScrollLeft - dx;
    });

    const stopDragging = (event) => {
      if (!isDown) return;
      isDown = false;
      track.classList.remove('is-dragging');
      if (event.pointerId !== undefined && track.hasPointerCapture(event.pointerId)) {
        track.releasePointerCapture(event.pointerId);
      }
    };

    track.addEventListener('pointerup', stopDragging);
    track.addEventListener('pointercancel', stopDragging);
  };

  const initHeroVisibilityPause = () => {
    const hero = document.getElementById('hero');
    if (!hero) return;

    let heroHeight = hero.offsetHeight || window.innerHeight || 900;
    let lastOffscreen = null;
    let rafId = null;

    const syncOffscreen = () => {
      rafId = null;
      const offscreen = window.scrollY >= heroHeight;
      if (offscreen === lastOffscreen) return;
      lastOffscreen = offscreen;
      hero.classList.toggle('is-offscreen', offscreen);
    };

    const scheduleSync = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(syncOffscreen);
      }
    };

    const onResize = () => {
      heroHeight = hero.offsetHeight || window.innerHeight || 900;
      scheduleSync();
    };

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          const isIntersecting = entries[0]?.isIntersecting ?? true;
          const offscreen = !isIntersecting && window.scrollY >= heroHeight * 0.95;
          if (offscreen !== lastOffscreen) {
            lastOffscreen = offscreen;
            hero.classList.toggle('is-offscreen', offscreen);
          }
        },
        { threshold: 0 }
      );
      observer.observe(hero);
    }

    syncOffscreen();
    window.addEventListener('scroll', scheduleSync, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
  };

  const initArtistParallax = () => {
    const section = document.getElementById('equipo');
    if (!section) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let rafId = null;
    let lastClamped = null;
    let isNearViewport = true;

    const update = () => {
      rafId = null;
      if (!isNearViewport) return;
      const rect = section.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const total = vh + rect.height;
      const progress = ((vh - rect.top) / total) * 2 - 1;
      const clamped = Math.max(-1, Math.min(1, progress));

      if (clamped === lastClamped) return;
      lastClamped = clamped;

      section.style.setProperty('--artist-img-y', `${(clamped * -32).toFixed(2)}px`);
      section.style.setProperty('--artist-text-y', `${(clamped * 44).toFixed(2)}px`);
    };

    const onScroll = () => {
      if (!isNearViewport) return;
      if (rafId === null) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          isNearViewport = entries[0]?.isIntersecting ?? true;
          if (isNearViewport) onScroll();
        },
        { rootMargin: '200px 0px' }
      );
      observer.observe(section);
    }

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
  };

  const initPreloader = () => {
    const preloader = document.getElementById('site-preloader');
    const barEl = document.getElementById('preloader-bar');
    const title = document.getElementById('hero-morph-title');

    if (!preloader || !title) {
      document.body.classList.remove('is-preloading');
      if (title) title.classList.add('is-building');
      return;
    }

    const positionTitleAtCenter = () => {
      title.style.transition = 'none';
      title.style.transform = '';
      title.style.transformOrigin = 'center center';
      const rect = title.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const scale = window.innerWidth < 768 ? 0.56 : 0.36;
      const dx = window.innerWidth / 2 - (rect.left + rect.width / 2);
      const dy = window.innerHeight / 2 - (rect.top + rect.height / 2);

      title.classList.add('is-preloading-title');
      title.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(${scale})`;
      // Force layout before starting letter construction
      title.getBoundingClientRect();
      title.style.transition = '';
    };

    positionTitleAtCenter();
    window.requestAnimationFrame(() => {
      title.classList.add('is-building');
    });

    let assetsReady = false;
    let buildReady = false;
    let finished = false;

    const tryFinish = () => {
      if (finished || !assetsReady || !buildReady) return;
      finished = true;

      if (barEl) barEl.style.transform = 'scaleX(1)';
      title.classList.add('is-landing');
      title.style.transform = 'translate3d(0, 0, 0) scale(1)';

      document.body.classList.remove('is-preloading');
      preloader.classList.add('is-done');

      window.setTimeout(() => {
        title.classList.remove('is-preloading-title', 'is-landing');
        title.style.transform = '';
        title.style.transformOrigin = '';
        preloader.remove();
      }, 1300);
    };

    // Wait for letter construction (~1.4s)
    window.setTimeout(() => {
      buildReady = true;
      tryFinish();
    }, 1400);

    const isMobile = window.innerWidth < 768;
    // Preload only above-the-fold Hero asset so initial render stays light and fast
    const uniqueSrcs = Array.from(
      new Set([isMobile ? 'assets/images/homemobile.webp' : 'assets/images/homedesktop.webp'].filter(Boolean))
    );

    const total = uniqueSrcs.length + 1;
    let loaded = 0;

    const tick = () => {
      loaded += 1;
      const ratio = Math.min(1, loaded / total);
      if (barEl) barEl.style.transform = `scaleX(${ratio.toFixed(3)})`;
      if (loaded >= total) {
        assetsReady = true;
        tryFinish();
      }
    };

    const preloadSrc = (src) =>
      new Promise((resolve) => {
        const img = new Image();
        const done = () => {
          if (typeof img.decode === 'function') {
            img.decode().catch(() => {}).finally(resolve);
          } else {
            resolve();
          }
        };
        img.onload = done;
        img.onerror = resolve;
        img.src = src;
        if (img.complete) done();
      }).then(tick);

    uniqueSrcs.forEach(preloadSrc);

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!finished) positionTitleAtCenter();
        tick();
      }, tick);
    } else {
      tick();
    }

    // Safety fallback
    window.setTimeout(() => {
      assetsReady = true;
      buildReady = true;
      tryFinish();
    }, 4500);
  };

  /* ------------------------------------------------------------------------
     9. WhatsApp Triage Modal (Intercepts all WhatsApp CTAs)
     ------------------------------------------------------------------------ */
  const initWhatsAppTriage = () => {
    const modal = document.getElementById('triage-modal');
    const form = document.getElementById('triage-form');
    if (!modal || !form) return;

    const closeBtn = document.getElementById('triage-modal-close');
    const cancelBtn = document.getElementById('triage-cancel');
    const prevBtn = document.getElementById('triage-prev');
    const nextBtn = document.getElementById('triage-next');
    const submitBtn = document.getElementById('triage-submit');
    const titleEl = document.getElementById('triage-modal-title');
    const counterEl = document.getElementById('triage-step-counter');
    const progressBar = document.getElementById('triage-progress-bar');
    const steps = Array.from(form.querySelectorAll('[data-triage-step]'));
    const dateInput = document.getElementById('triage-date');
    const dateTrigger = document.getElementById('triage-date-trigger');
    const dateDisplay = document.getElementById('triage-date-display');
    const calendarEl = document.getElementById('triage-calendar');
    const calMonthEl = document.getElementById('triage-cal-month');
    const calGridEl = document.getElementById('triage-cal-grid');
    const calPrevBtn = document.getElementById('triage-cal-prev');
    const calNextBtn = document.getElementById('triage-cal-next');
    const nameInput = document.getElementById('triage-name');
    const notesInput = document.getElementById('triage-notes');
    const previewText = document.getElementById('triage-preview-text');
    const errorEl = document.getElementById('triage-error');

    const STEP_TITLES = [
      'Estilo y zona',
      'Tamaño y tinta',
      'Fecha y detalles',
      'Resumen y envío'
    ];
    const TOTAL_STEPS = steps.length || 4;
    let currentStep = 1;

    const groups = {
      style: '',
      zone: '',
      size: '',
      ink: 'Negro y gris',
      slot: 'Flexible'
    };

    let lastFocused = null;

    const MONTHS_ES = [
      'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
      'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
    ];
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    let viewYear = todayStart.getFullYear();
    let viewMonth = todayStart.getMonth();

    const toIsoDate = (year, month, day) =>
      `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

    const todayIso = toIsoDate(todayStart.getFullYear(), todayStart.getMonth(), todayStart.getDate());

    const closeCalendar = () => {
      if (!calendarEl || !dateTrigger) return;
      calendarEl.hidden = true;
      dateTrigger.setAttribute('aria-expanded', 'false');
    };

    const renderCalendar = () => {
      if (!calGridEl || !calMonthEl) return;
      calMonthEl.textContent = `${MONTHS_ES[viewMonth]} ${viewYear}`;
      if (calPrevBtn) {
        calPrevBtn.disabled =
          viewYear === todayStart.getFullYear() && viewMonth === todayStart.getMonth();
      }

      calGridEl.innerHTML = '';
      const firstDay = new Date(viewYear, viewMonth, 1);
      const offset = (firstDay.getDay() + 6) % 7;
      const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

      for (let i = 0; i < offset; i++) {
        const empty = document.createElement('span');
        empty.setAttribute('aria-hidden', 'true');
        calGridEl.appendChild(empty);
      }

      for (let day = 1; day <= daysInMonth; day++) {
        const cellDate = new Date(viewYear, viewMonth, day);
        const iso = toIsoDate(viewYear, viewMonth, day);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'triage-cal-day';
        btn.textContent = String(day);
        btn.setAttribute('data-date', iso);

        if (cellDate < todayStart) {
          btn.disabled = true;
        }
        if (iso === todayIso) {
          btn.classList.add('is-today');
        }
        if (dateInput && dateInput.value === iso) {
          btn.classList.add('is-selected');
          btn.setAttribute('aria-selected', 'true');
        }
        calGridEl.appendChild(btn);
      }
    };

    const selectChip = (groupName, value) => {
      const container = form.querySelector(`[data-triage-group="${groupName}"]`);
      if (!container) return;

      groups[groupName] = value || '';
      container.querySelectorAll('.triage-chip').forEach((chip) => {
        const isMatch = chip.getAttribute('data-value') === value;
        chip.classList.toggle('is-selected', isMatch);
        chip.setAttribute('aria-checked', String(isMatch));
      });
    };

    const mapStyleToChip = (rawStyle) => {
      const text = (rawStyle || '').toLowerCase();
      if (text.includes('blackwork')) return 'Blackwork';
      if (text.includes('realismo')) return 'Realismo';
      if (text.includes('fine')) return 'Fine Line';
      if (text.includes('old')) return 'Old School';
      if (text.includes('cover')) return 'Cover-up';
      return '';
    };

    const mapZoneToChip = (rawZone) => {
      const text = (rawZone || '').toLowerCase();
      if (text.includes('antebrazo')) return 'Antebrazo';
      if (text.includes('brazo') || text.includes('hombro')) return 'Brazo / Hombro';
      if (text.includes('gemelo') || text.includes('pierna')) return 'Pierna / Gemelo';
      if (text.includes('espalda') || text.includes('pecho')) return 'Espalda / Pecho';
      if (text.includes('mano') || text.includes('cuello')) return 'Mano / Cuello';
      return '';
    };

    const formatDateEs = (isoDate) => {
      if (!isoDate) return 'Por confirmar';
      const parts = isoDate.split('-');
      if (parts.length !== 3) return isoDate;
      return `${parts[2]}/${parts[1]}/${parts[0]}`;
    };

    const buildWhatsAppMessage = () => {
      const name = nameInput?.value.trim();
      const notes = notesInput?.value.trim();
      const lines = [
        name
          ? `Hola ${STUDIO_NAME}, soy ${name} y quiero pedir presupuesto para un tatuaje:`
          : `Hola ${STUDIO_NAME}, quiero pedir presupuesto para un tatuaje:`
      ];

      lines.push(`• Estilo: ${groups.style || 'Por definir'}`);
      lines.push(`• Zona: ${groups.zone || 'Por definir'}`);
      if (groups.size) lines.push(`• Tamaño: ${groups.size}`);
      if (groups.ink) lines.push(`• Tinta: ${groups.ink}`);
      lines.push(`• Fecha deseada: ${formatDateEs(dateInput?.value)} (${groups.slot})`);
      if (notes) lines.push(`• Idea / detalles: ${notes}`);

      return lines.join('\n');
    };

    const updatePreview = () => {
      if (previewText) {
        previewText.textContent = buildWhatsAppMessage();
      }
    };

    const clearError = () => {
      if (errorEl) {
        errorEl.hidden = true;
        errorEl.textContent = '';
      }
    };

    const goToStep = (stepNumber) => {
      currentStep = Math.max(1, Math.min(TOTAL_STEPS, stepNumber));
      clearError();
      closeCalendar();

      steps.forEach((stepEl) => {
        const num = Number(stepEl.getAttribute('data-triage-step'));
        const isActive = num === currentStep;
        stepEl.hidden = !isActive;
        stepEl.classList.toggle('is-active', isActive);
      });

      if (titleEl) {
        titleEl.textContent = STEP_TITLES[currentStep - 1] || '';
      }
      if (counterEl) {
        counterEl.textContent = `0${currentStep} / 0${TOTAL_STEPS}`;
      }
      if (progressBar) {
        progressBar.style.width = `${(currentStep / TOTAL_STEPS) * 100}%`;
      }

      if (cancelBtn) cancelBtn.hidden = currentStep > 1;
      if (prevBtn) prevBtn.hidden = currentStep === 1;
      if (nextBtn) nextBtn.hidden = currentStep === TOTAL_STEPS;
      if (submitBtn) submitBtn.hidden = currentStep !== TOTAL_STEPS;

      if (currentStep === TOTAL_STEPS) {
        updatePreview();
      }
    };

    const openTriage = (triggerEl) => {
      lastFocused = document.activeElement;
      clearError();

      const refStyle = triggerEl.getAttribute('data-ref-style') || '';
      const refZone = triggerEl.getAttribute('data-ref-zone') || '';

      selectChip('style', mapStyleToChip(refStyle));
      selectChip('zone', mapZoneToChip(refZone));
      goToStep(1);
      updatePreview();

      // Close mobile nav if open
      const header = document.getElementById('site-header');
      const navToggle = document.getElementById('nav-toggle');
      if (header && header.classList.contains('is-menu-open')) {
        header.classList.remove('is-menu-open');
        if (navToggle) navToggle.setAttribute('aria-expanded', 'false');
      }

      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      closeBtn?.focus();
    };

    const closeTriage = () => {
      closeCalendar();
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      if (lastFocused && typeof lastFocused.focus === 'function') {
        lastFocused.focus();
      }
    };

    form.querySelectorAll('[data-triage-group]').forEach((groupEl) => {
      const groupName = groupEl.getAttribute('data-triage-group');
      groupEl.addEventListener('click', (event) => {
        const chip = event.target.closest('.triage-chip');
        if (!chip || !groupName) return;
        selectChip(groupName, chip.getAttribute('data-value') || '');
        clearError();
        updatePreview();
      });
    });

    [nameInput, notesInput].forEach((input) => {
      if (input) input.addEventListener('input', updatePreview);
    });

    dateTrigger?.addEventListener('click', () => {
      if (!calendarEl) return;
      const isHidden = calendarEl.hidden;
      if (isHidden) {
        renderCalendar();
        calendarEl.hidden = false;
        dateTrigger.setAttribute('aria-expanded', 'true');
      } else {
        closeCalendar();
      }
    });

    calPrevBtn?.addEventListener('click', () => {
      if (viewMonth === 0) {
        viewMonth = 11;
        viewYear -= 1;
      } else {
        viewMonth -= 1;
      }
      renderCalendar();
    });

    calNextBtn?.addEventListener('click', () => {
      if (viewMonth === 11) {
        viewMonth = 0;
        viewYear += 1;
      } else {
        viewMonth += 1;
      }
      renderCalendar();
    });

    calGridEl?.addEventListener('click', (event) => {
      const dayBtn = event.target instanceof Element ? event.target.closest('.triage-cal-day') : null;
      if (!dayBtn || dayBtn.disabled) return;
      const iso = dayBtn.getAttribute('data-date') || '';
      if (dateInput) dateInput.value = iso;
      if (dateDisplay) dateDisplay.textContent = formatDateEs(iso);
      dateTrigger?.classList.add('has-value');
      updatePreview();
      closeCalendar();
    });

    document.addEventListener('click', (event) => {
      const target = event.target instanceof Element ? event.target : null;
      if (calendarEl && !calendarEl.hidden && target && !target.closest('.triage-date-field')) {
        closeCalendar();
      }
      const link = target ? target.closest('a[href*="wa.me"], a[href*="whatsapp.com"]') : null;
      if (!link) return;
      event.preventDefault();
      openTriage(link);
    });

    nextBtn?.addEventListener('click', () => {
      if (currentStep === 1 && (!groups.style || !groups.zone)) {
        if (errorEl) {
          errorEl.textContent = 'Selecciona al menos el estilo y la zona del cuerpo para continuar.';
          errorEl.hidden = false;
        }
        return;
      }
      goToStep(currentStep + 1);
    });

    prevBtn?.addEventListener('click', () => {
      goToStep(currentStep - 1);
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      if (!groups.style || !groups.zone) {
        goToStep(1);
        if (errorEl) {
          errorEl.textContent = 'Selecciona al menos el estilo y la zona del cuerpo para preparar tu mensaje.';
          errorEl.hidden = false;
        }
        return;
      }

      const message = buildWhatsAppMessage();
      const waUrl = `https://wa.me/${STUDIO_WHATSAPP}?text=${encodeURIComponent(message)}`;
      window.open(waUrl, '_blank', 'noopener,noreferrer');
      closeTriage();
    });

    closeBtn?.addEventListener('click', closeTriage);
    cancelBtn?.addEventListener('click', closeTriage);
    modal.addEventListener('click', (event) => {
      if (event.target === modal) closeTriage();
    });

    document.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape' || !modal.classList.contains('is-open')) return;
      if (calendarEl && !calendarEl.hidden) {
        closeCalendar();
        dateTrigger?.focus();
        return;
      }
      closeTriage();
    });

    updatePreview();
  };

  /* ------------------------------------------------------------------------
     10. Demo Auto-Scroll Mode (?demo=1 — Smooth 60fps Video Presentation)
     ------------------------------------------------------------------------ */
  const initDemoAutoScroll = () => {
    const params = new URLSearchParams(window.location.search);
    const demoFlag = params.get('demo');
    if (demoFlag !== '1' && demoFlag !== 'true') return;

    const defaultSpeed = window.innerWidth < 768 ? 135 : 175;
    const parsedSpeed = Number(params.get('speed'));
    const speed = Number.isFinite(parsedSpeed) && parsedSpeed > 20 ? parsedSpeed : defaultSpeed;

    const parsedPause = Number(params.get('pause'));
    const initialPause = Number.isFinite(parsedPause) && parsedPause >= 0 ? parsedPause : 8000;

    let cancelled = false;
    let rafId = null;
    let showcaseDone = false;
    let showcasePaused = false;

    const onUserInterrupt = (event) => {
      if (event.type === 'keydown' && !['Escape', ' ', 'ArrowUp', 'ArrowDown'].includes(event.key)) {
        return;
      }
      stopDemo();
    };

    const stopDemo = () => {
      if (cancelled) return;
      cancelled = true;
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      document.documentElement.classList.remove('is-demo-scrolling');
      ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach((evt) => {
        window.removeEventListener(evt, onUserInterrupt);
      });
    };

    ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach((evt) => {
      window.addEventListener(evt, onUserInterrupt, { passive: true });
    });

    const waitForPreloader = () =>
      new Promise((resolve) => {
        const isDone = () =>
          !document.body.classList.contains('is-preloading') &&
          !document.getElementById('site-preloader');

        if (isDone()) {
          resolve();
          return;
        }
        const observer = new MutationObserver(() => {
          if (isDone()) {
            observer.disconnect();
            resolve();
          }
        });
        observer.observe(document.body, {
          attributes: true,
          attributeFilter: ['class'],
          childList: true
        });
        window.setTimeout(() => {
          observer.disconnect();
          resolve();
        }, 6500);
      });

    const getShowcaseStopY = (section) => {
      if (!section) return null;
      const headerBox = section.querySelector('.section-header') || section;
      const topGap = window.innerWidth < 768 ? 52 : 68;
      const headerTop = headerBox.getBoundingClientRect().top + window.scrollY;
      return Math.max(0, headerTop - topGap);
    };

    const runShowcaseTabs = async () => {
      const tabs = Array.from(document.querySelectorAll('.showcase-item[data-showcase-src]'));
      if (tabs.length < 2) return;
      showcasePaused = true;
      for (let i = 1; i < tabs.length; i++) {
        await new Promise((r) => window.setTimeout(r, 950));
        if (cancelled) return;
        tabs[i].click();
      }
      await new Promise((r) => window.setTimeout(r, 950));
      showcasePaused = false;
    };

    waitForPreloader().then(() => {
      if (cancelled) return;
      window.setTimeout(() => {
        if (cancelled) return;
        document.documentElement.classList.add('is-demo-scrolling');

        let lastTime = performance.now();
        let exactY = window.scrollY;
        const showcaseSection = document.getElementById('destacados');

        const step = (now) => {
          if (cancelled) return;
          const dt = Math.min(0.05, (now - lastTime) / 1000);
          lastTime = now;

          if (!showcasePaused) {
            exactY += speed * dt;
            const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

            if (!showcaseDone && showcaseSection) {
              const stopY = getShowcaseStopY(showcaseSection);
              if (stopY !== null && exactY >= stopY) {
                exactY = stopY;
                window.scrollTo(0, stopY);
                showcaseDone = true;
                runShowcaseTabs().then(() => {
                  lastTime = performance.now();
                });
                rafId = window.requestAnimationFrame(step);
                return;
              }
            }

            if (exactY >= maxScroll) {
              window.scrollTo(0, maxScroll);
              stopDemo();
              return;
            }

            window.scrollTo(0, exactY);
          }

          rafId = window.requestAnimationFrame(step);
        };

        rafId = window.requestAnimationFrame(step);
      }, initialPause);
    });
  };

  window.addEventListener('pageshow', resetScrollToHome);
  window.addEventListener('load', resetScrollToHome);
  window.addEventListener('beforeunload', () => {
    window.scrollTo(0, 0);
  });

  const initHeroHover = () => {
    const hero = document.getElementById('hero');
    const heroBg = hero ? hero.querySelector('.hero-bg') : null;
    if (!hero || !heroBg) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const SPOT_HALF = 450;
    const PARALLAX_MAX = 22;

    let heroRect = hero.getBoundingClientRect();
    let targetX = heroRect.width * 0.5;
    let targetY = heroRect.height * 0.5;
    let currentX = targetX;
    let currentY = targetY;
    let rafId = null;

    const updateRect = () => {
      heroRect = hero.getBoundingClientRect();
    };

    const tick = () => {
      rafId = null;
      const dx = targetX - currentX;
      const dy = targetY - currentY;

      currentX += dx * 0.22;
      currentY += dy * 0.22;

      const sx = currentX - SPOT_HALF;
      const sy = currentY - SPOT_HALF;

      const nx = heroRect.width ? (currentX / heroRect.width - 0.5) * 2 : 0;
      const ny = heroRect.height ? (currentY / heroRect.height - 0.5) * 2 : 0;
      const tx = (-nx * PARALLAX_MAX).toFixed(2);
      const ty = (-ny * PARALLAX_MAX).toFixed(2);

      heroBg.style.setProperty('--hero-sx', `${sx.toFixed(1)}px`);
      heroBg.style.setProperty('--hero-sy', `${sy.toFixed(1)}px`);
      heroBg.style.setProperty('--hero-tx', `${tx}px`);
      heroBg.style.setProperty('--hero-ty', `${ty}px`);

      if (Math.abs(dx) > 0.35 || Math.abs(dy) > 0.35) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const scheduleTick = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    window.addEventListener('resize', updateRect, { passive: true });

    hero.addEventListener('pointerenter', (e) => {
      if (e.pointerType !== 'mouse') return;
      updateRect();
      targetX = e.clientX - heroRect.left;
      targetY = e.clientY - heroRect.top;
      currentX = targetX;
      currentY = targetY;
      hero.classList.add('is-hovering');
      scheduleTick();
    });

    hero.addEventListener(
      'pointermove',
      (e) => {
        if (e.pointerType !== 'mouse') return;
        targetX = e.clientX - heroRect.left;
        targetY = e.clientY - heroRect.top;
        if (!hero.classList.contains('is-hovering')) {
          hero.classList.add('is-hovering');
        }
        scheduleTick();
      },
      { passive: true }
    );

    hero.addEventListener('pointerleave', () => {
      hero.classList.remove('is-hovering');
      targetX = heroRect.width * 0.5;
      targetY = heroRect.height * 0.5;
      scheduleTick();
    });
  };

  /* ------------------------------------------------------------------------
     2b. Portfolio Videos (Lazy Preload + Autoplay + Safari Inline Play Button)
     ------------------------------------------------------------------------ */
  const initPortfolioVideos = () => {
    const bands = Array.from(document.querySelectorAll('.tattoo-band'));
    const videos = bands
      .map((band) => {
        const video = band.querySelector('video.tattoo-band-video');
        if (!video) return null;
        return {
          band,
          video,
          mediaBox: video.parentElement,
          blockedOnScroll: false
        };
      })
      .filter(Boolean);

    if (!videos.length) return;

    const ensureVideoFlags = (video) => {
      video.defaultMuted = true;
      video.muted = true;
      video.playsInline = true;
      video.loop = true;
      video.autoplay = true;
      video.setAttribute('muted', '');
      video.setAttribute('playsinline', '');
      video.setAttribute('webkit-playsinline', '');
      video.setAttribute('autoplay', '');
    };

    const setPlayBlocked = (entry, blocked) => {
      entry.blockedOnScroll = blocked;
      if (entry.mediaBox) {
        entry.mediaBox.classList.toggle('is-play-blocked', blocked);
      }
    };

    const attemptPlay = (entry, fromUserGesture = false) => {
      const { video } = entry;
      ensureVideoFlags(video);
      if (video.preload !== 'auto') {
        video.preload = 'auto';
      }
      if (!video.paused) {
        setPlayBlocked(entry, false);
        return;
      }
      if (entry.blockedOnScroll && !fromUserGesture) return;

      const p = video.play();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          setPlayBlocked(entry, false);
        }).catch((err) => {
          if (video.dataset.shouldPlay !== '1') return;
          if (err && err.name === 'NotAllowedError') {
            setPlayBlocked(entry, true);
          }
        });
      }
    };

    videos.forEach((entry) => {
      const { video, mediaBox } = entry;
      ensureVideoFlags(video);

      const onReady = () => {
        if (video.dataset.shouldPlay === '1' && video.paused && !entry.blockedOnScroll) {
          attemptPlay(entry);
        }
      };

      video.addEventListener('loadeddata', onReady);
      video.addEventListener('canplay', onReady);
      video.addEventListener('playing', () => {
        setPlayBlocked(entry, false);
      });

      if (mediaBox) {
        mediaBox.addEventListener('click', (event) => {
          if (!video.paused) return;
          event.preventDefault();
          event.stopPropagation();
          video.dataset.shouldPlay = '1';
          attemptPlay(entry, true);
        });
      }
    });

    const hydrateVideo = (video) => {
      if (video.dataset.hydrated === '1') return;
      ensureVideoFlags(video);
      video.preload = 'auto';
      video.dataset.hydrated = '1';
    };

    let rafId = null;

    const syncVisibleVideos = () => {
      rafId = null;
      const vh = window.innerHeight || 900;

      if (document.hidden) {
        videos.forEach((entry) => {
          entry.video.dataset.shouldPlay = '0';
          setPlayBlocked(entry, false);
          if (!entry.video.paused) entry.video.pause();
        });
        return;
      }

      videos.forEach((entry, idx) => {
        const { band, video } = entry;
        if (band.classList.contains('is-hidden')) {
          video.dataset.shouldPlay = '0';
          setPlayBlocked(entry, false);
          if (!video.paused) video.pause();
          return;
        }

        const rect = band.getBoundingClientRect();
        const isOnScreen = rect.bottom > vh * 0.12 && rect.top < vh * 0.88;

        // With position:sticky bands, pause covered bands once the next band occupies the viewport
        let coveredByNext = false;
        const nextEntry = videos[idx + 1];
        if (nextEntry && !nextEntry.band.classList.contains('is-hidden')) {
          const nextRect = nextEntry.band.getBoundingClientRect();
          if (nextRect.top <= vh * 0.14) {
            coveredByNext = true;
          }
        }

        const shouldPlay = isOnScreen && !coveredByNext;
        video.dataset.shouldPlay = shouldPlay ? '1' : '0';

        if (shouldPlay || (rect.top < vh * 1.9 && rect.bottom > -vh * 0.6)) {
          hydrateVideo(video);
        }

        if (shouldPlay) {
          attemptPlay(entry);
        } else {
          setPlayBlocked(entry, false);
          if (!video.paused) video.pause();
        }
      });
    };

    const scheduleSync = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(syncVisibleVideos);
      }
    };

    if ('IntersectionObserver' in window) {
      const preloadObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const v = entry.target.querySelector('video.tattoo-band-video');
            if (v) hydrateVideo(v);
            preloadObserver.unobserve(entry.target);
          });
        },
        { rootMargin: '900px 0px' }
      );

      const playObserver = new IntersectionObserver(scheduleSync, {
        threshold: [0, 0.15, 0.45]
      });

      videos.forEach(({ band }) => {
        preloadObserver.observe(band);
        playObserver.observe(band);
      });
    }

    window.addEventListener('scroll', scheduleSync, { passive: true });
    window.addEventListener('resize', scheduleSync, { passive: true });
    document.addEventListener('visibilitychange', scheduleSync);
    window.addEventListener('portfolio:filter', syncVisibleVideos);

    scheduleSync();
  };

  const boot = () => {
    resetScrollToHome();
    initWhatsAppTriage();
    initHeroScrollMorph();
    initHeroVisibilityPause();
    initHeroHover();
    initPreloader();
    initScrollReveal();
    initArtistParallax();
    initPortfolioFilters();
    initPortfolioVideos();
    initShowcase();
    initFaqAccordion();
    initLegalModal();
    initNavSpy();
    initMobileNav();
    initProcessCarouselDrag();
    initDemoAutoScroll();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();

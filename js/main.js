/* ==========================================================================
   D2 Fitness — Interactive UI Logic
   Handles data-driven rendering, carousels, FAQ accordion, modals, forms,
   scroll reveals, count-up stats, and responsive navigation.
   ========================================================================== */

(() => {
  'use strict';

  const DATA = window.D2_DATA || { programs: [], testimonials: [], team: [], faqs: [] };

  const ARROW_RIGHT_SVG = `
    <svg class="arrow-right" width="15" height="15" viewBox="0 0 24 24" fill="none"
         stroke="currentColor" stroke-width="2.2" stroke-linecap="round"
         stroke-linejoin="round" aria-hidden="true">
      <path d="M5 12h14"></path>
      <path d="m12 5 7 7-7 7"></path>
    </svg>
  `;

  const QUOTE_MARK_SVG = `
    <svg class="testimonial-card__quote-mark" viewBox="0 0 40 30" fill="currentColor" aria-hidden="true">
      <path d="M0 30V17.4C0 7.8 5.2 1.8 14.8 0l2 4.8C11.4 6.2 8.8 9.2 8.4 14h7.4v16H0Zm24 0V17.4C24 7.8 29.2 1.8 38.8 0l2 4.8C35.4 6.2 32.8 9.2 32.4 14h7.4v16H24Z"/>
    </svg>
  `;

  const CHEVRON_DOWN_SVG = `
    <svg class="faq-chevron" width="18" height="18" viewBox="0 0 24 24" fill="none"
         stroke="currentColor" stroke-width="2.2" stroke-linecap="round"
         stroke-linejoin="round" aria-hidden="true">
      <path d="m6 9 6 6 6-6"></path>
    </svg>
  `;

  /* ------------------------------------------------------------------------
     Helpers
     ------------------------------------------------------------------------ */
  let toastTimer = null;

  function showToast(message) {
    const toast = document.getElementById('toast');
    const toastMsg = document.getElementById('toast-message');
    if (!toast || !toastMsg) return;

    toastMsg.textContent = message;
    toast.classList.add('show');

    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.classList.remove('show');
    }, 3600);
  }

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /* ------------------------------------------------------------------------
     Render Sections from Data
     ------------------------------------------------------------------------ */
  function renderPrograms() {
    const track = document.getElementById('programs-track');
    if (!track) return;

    track.innerHTML = DATA.programs
      .map(
        (program) => `
          <article class="program-card" role="listitem">
            <div class="program-card__media">
              <img
                src="${escapeHTML(program.image)}"
                alt="${escapeHTML(program.alt)}"
                loading="lazy"
              />
            </div>
            <div class="program-card__body">
              <h3 class="program-card__title">${escapeHTML(program.title)}</h3>
              <p class="program-card__desc">${escapeHTML(program.description)}</p>
              <button
                type="button"
                class="program-card__cta"
                data-open-modal="trial"
                data-program="${escapeHTML(program.title)}"
              >
                Get Started
                ${ARROW_RIGHT_SVG}
              </button>
            </div>
          </article>
        `
      )
      .join('');
  }

  function renderTestimonials() {
    const track = document.getElementById('testimonials-track');
    if (!track) return;

    track.innerHTML = DATA.testimonials
      .map(
        (item) => `
          <article class="testimonial-card" role="listitem">
            ${QUOTE_MARK_SVG}
            <p class="testimonial-card__text">${escapeHTML(item.quote)}</p>
            <div class="testimonial-card__author">
              <img
                class="testimonial-card__avatar"
                src="${escapeHTML(item.avatar)}"
                alt="${escapeHTML(item.name)}"
                loading="lazy"
                onerror="this.style.display='none';this.nextElementSibling.style.display='inline-flex';"
              />
              <span class="testimonial-card__avatar-fallback" style="display:none;" aria-hidden="true">
                ${escapeHTML(item.initials)}
              </span>
              <div>
                <p class="testimonial-card__name">${escapeHTML(item.name)}</p>
                <p class="testimonial-card__role">${escapeHTML(item.role)}</p>
              </div>
            </div>
          </article>
        `
      )
      .join('');
  }

  function renderTeam() {
    const grid = document.getElementById('team-grid');
    if (!grid) return;

    grid.innerHTML = DATA.team
      .map(
        (member, idx) => `
          <article class="trainer-card reveal reveal-delay-${(idx % 3) + 1}">
            <div class="trainer-card__media">
              <img
                src="${escapeHTML(member.image)}"
                alt="${escapeHTML(member.alt)}"
                loading="lazy"
              />
            </div>
            <div class="trainer-card__body">
              <h3 class="trainer-card__name">${escapeHTML(member.name)}</h3>
              <p class="trainer-card__role">${escapeHTML(member.role)}</p>
              <p class="trainer-card__specialty">${escapeHTML(member.specialty)}</p>
            </div>
          </article>
        `
      )
      .join('');
  }

  function renderFaqs() {
    const list = document.getElementById('faq-list');
    if (!list) return;

    list.innerHTML = DATA.faqs
      .map((faq, idx) => {
        const isOpen = idx === 0;
        const panelId = `faq-panel-${escapeHTML(faq.id)}`;
        const btnId = `faq-btn-${escapeHTML(faq.id)}`;
        return `
          <div class="faq-item${isOpen ? ' open' : ''}">
            <button
              type="button"
              class="faq-trigger"
              id="${btnId}"
              aria-expanded="${isOpen ? 'true' : 'false'}"
              aria-controls="${panelId}"
            >
              <span>${escapeHTML(faq.question)}</span>
              ${CHEVRON_DOWN_SVG}
            </button>
            <div
              class="faq-panel"
              id="${panelId}"
              role="region"
              aria-labelledby="${btnId}"
            >
              <div class="faq-panel-inner">
                <p class="faq-answer">${escapeHTML(faq.answer)}</p>
              </div>
            </div>
          </div>
        `;
      })
      .join('');

    list.addEventListener('click', (e) => {
      const trigger = e.target.closest('.faq-trigger');
      if (!trigger) return;

      const item = trigger.closest('.faq-item');
      if (!item) return;

      const willOpen = !item.classList.contains('open');

      list.querySelectorAll('.faq-item').forEach((el) => {
        el.classList.remove('open');
        const btn = el.querySelector('.faq-trigger');
        if (btn) btn.setAttribute('aria-expanded', 'false');
      });

      if (willOpen) {
        item.classList.add('open');
        trigger.setAttribute('aria-expanded', 'true');
      }
    });
  }

  /* ------------------------------------------------------------------------
     Reusable Responsive Carousel Controller (Arrows, Dots, Touch Swipe)
     ------------------------------------------------------------------------ */
  function createCarousel({ trackId, prevId, nextId, dotsId, desiredDots = 3 }) {
    const track = document.getElementById(trackId);
    const prevBtn = document.getElementById(prevId);
    const nextBtn = document.getElementById(nextId);
    const dotsWrap = document.getElementById(dotsId);

    if (!track || !prevBtn || !nextBtn || !dotsWrap) return;

    const viewport = track.parentElement;
    let currentOffset = 0;
    let maxOffset = 0;
    let pageStops = [0];
    let currentPage = 0;

    function measure() {
      const trackWidth = track.scrollWidth;
      const viewWidth = viewport.clientWidth;
      maxOffset = Math.max(0, trackWidth - viewWidth);

      const cards = Array.from(track.children);
      const count = Math.min(desiredDots, Math.max(1, cards.length));

      if (maxOffset <= 4) {
        pageStops = [0];
      } else {
        pageStops = Array.from({ length: count }, (_, i) =>
          Math.round((maxOffset * i) / (count - 1))
        );
      }

      renderDots();
      goToOffset(Math.min(currentOffset, maxOffset));
    }

    function renderDots() {
      dotsWrap.innerHTML = pageStops
        .map(
          (_, i) => `
            <button
              type="button"
              class="carousel-dot${i === currentPage ? ' active' : ''}"
              role="tab"
              aria-selected="${i === currentPage ? 'true' : 'false'}"
              aria-label="Go to slide ${i + 1}"
              data-page="${i}"
            ></button>
          `
        )
        .join('');
    }

    function syncUI() {
      track.style.transform = `translate3d(${-currentOffset}px, 0, 0)`;
      prevBtn.disabled = currentOffset <= 2;
      nextBtn.disabled = currentOffset >= maxOffset - 2;

      let closest = 0;
      let minDist = Infinity;
      pageStops.forEach((stop, i) => {
        const dist = Math.abs(stop - currentOffset);
        if (dist < minDist) {
          minDist = dist;
          closest = i;
        }
      });
      currentPage = closest;

      dotsWrap.querySelectorAll('.carousel-dot').forEach((dot, i) => {
        const active = i === currentPage;
        dot.classList.toggle('active', active);
        dot.setAttribute('aria-selected', active ? 'true' : 'false');
      });
    }

    function goToOffset(px) {
      currentOffset = Math.max(0, Math.min(px, maxOffset));
      syncUI();
    }

    function getStepSize() {
      const firstCard = track.firstElementChild;
      if (!firstCard) return 320;
      const styles = window.getComputedStyle(track);
      const gap = parseFloat(styles.columnGap || styles.gap || '20') || 20;
      return firstCard.getBoundingClientRect().width + gap;
    }

    prevBtn.addEventListener('click', () => {
      goToOffset(currentOffset - getStepSize());
    });

    nextBtn.addEventListener('click', () => {
      goToOffset(currentOffset + getStepSize());
    });

    dotsWrap.addEventListener('click', (e) => {
      const dot = e.target.closest('.carousel-dot');
      if (!dot) return;
      const idx = Number(dot.dataset.page);
      if (!Number.isNaN(idx) && pageStops[idx] !== undefined) {
        goToOffset(pageStops[idx]);
      }
    });

    // Touch / Pointer Swipe Support
    let startX = 0;
    let startOffset = 0;
    let isDragging = false;

    viewport.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button, a')) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      isDragging = true;
      startX = e.clientX;
      startOffset = currentOffset;
      track.style.transition = 'none';
    });

    window.addEventListener('pointermove', (e) => {
      if (!isDragging) return;
      const delta = startX - e.clientX;
      const clamped = Math.max(0, Math.min(startOffset + delta, maxOffset));
      track.style.transform = `translate3d(${-clamped}px, 0, 0)`;
    });

    window.addEventListener('pointerup', (e) => {
      if (!isDragging) return;
      isDragging = false;
      track.style.transition = '';
      const delta = startX - e.clientX;
      if (Math.abs(delta) > 45) {
        goToOffset(startOffset + delta);
      } else {
        syncUI();
      }
    });

    let resizeTimer = null;
    window.addEventListener('resize', () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(measure, 120);
    });

    // Run after images settle layout
    window.requestAnimationFrame(measure);
    window.addEventListener('load', measure, { once: true });
  }

  /* ------------------------------------------------------------------------
     Header Scroll State & Active Nav Link Highlighting
     ------------------------------------------------------------------------ */
  function initHeaderAndNav() {
    const header = document.getElementById('site-header');
    const toggle = document.getElementById('menu-toggle');
    const nav = document.getElementById('primary-nav');
    const navLinks = Array.from(document.querySelectorAll('.nav-link'));

    function updateHeader() {
      if (header) {
        header.classList.toggle('scrolled', window.scrollY > 24);
      }
    }

    window.addEventListener('scroll', updateHeader, { passive: true });
    updateHeader();

    function closeMobileNav() {
      if (!nav || !toggle) return;
      nav.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('nav-open');
      if (header) header.classList.remove('menu-open');
    }

    if (toggle && nav) {
      toggle.addEventListener('click', () => {
        const isOpen = nav.classList.toggle('open');
        toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        document.body.classList.toggle('nav-open', isOpen);
        if (header) header.classList.toggle('menu-open', isOpen);
      });

      navLinks.forEach((link) => {
        link.addEventListener('click', closeMobileNav);
      });

      window.addEventListener('resize', () => {
        if (window.innerWidth > 768) closeMobileNav();
      });
    }

    // Active section tracking
    const sectionIds = ['home', 'programs', 'about', 'contact'];
    const sections = sectionIds
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    if ('IntersectionObserver' in window && sections.length) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const id = entry.target.id;
            navLinks.forEach((link) => {
              link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
            });
          });
        },
        { rootMargin: '-40% 0px -50% 0px', threshold: 0 }
      );
      sections.forEach((s) => observer.observe(s));
    }
  }

  /* ------------------------------------------------------------------------
     Modals (Trial / Consult & Sign In)
     ------------------------------------------------------------------------ */
  function initModals() {
    const trialModal = document.getElementById('trial-modal');
    const signinModal = document.getElementById('signin-modal');
    const programSelect = document.getElementById('trial-program');
    let lastFocused = null;

    function openModal(modal, programName) {
      if (!modal) return;
      lastFocused = document.activeElement;
      if (modal === trialModal && programSelect && programName) {
        programSelect.value = programName;
      }
      modal.classList.add('open');
      document.body.classList.add('modal-open');

      const firstInput = modal.querySelector('input, select, button');
      if (firstInput) {
        window.setTimeout(() => firstInput.focus(), 100);
      }
    }

    function closeAllModals() {
      [trialModal, signinModal].forEach((m) => m && m.classList.remove('open'));
      document.body.classList.remove('modal-open');
      if (lastFocused && typeof lastFocused.focus === 'function') {
        lastFocused.focus();
      }
    }

    document.addEventListener('click', (e) => {
      const trigger = e.target.closest('[data-open-modal]');
      if (trigger) {
        const type = trigger.dataset.openModal;
        const program = trigger.dataset.program || '';
        const nav = document.getElementById('primary-nav');
        const toggle = document.getElementById('menu-toggle');
        const header = document.getElementById('site-header');
        if (nav && nav.classList.contains('open')) {
          nav.classList.remove('open');
          if (toggle) toggle.setAttribute('aria-expanded', 'false');
          document.body.classList.remove('nav-open');
          if (header) header.classList.remove('menu-open');
        }
        openModal(type === 'signin' ? signinModal : trialModal, program);
        return;
      }

      if (e.target.closest('[data-close-modal]')) {
        closeAllModals();
        return;
      }

      if (e.target.classList && e.target.classList.contains('modal-backdrop')) {
        closeAllModals();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeAllModals();
    });

    const trialForm = document.getElementById('trial-form');
    if (trialForm) {
      trialForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = trialForm.name.value.trim();
        const contact = trialForm.contact.value.trim();
        const program = trialForm.program.value;

        if (!name || !contact) {
          showToast('Please enter your name and phone or email.');
          return;
        }

        trialForm.reset();
        closeAllModals();
        showToast(`Booked! We’ll contact you soon about ${program}.`);
      });
    }

    const signinForm = document.getElementById('signin-form');
    if (signinForm) {
      signinForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = signinForm.email.value.trim();
        const password = signinForm.password.value.trim();

        if (!email || !password) {
          showToast('Please enter both your email and password.');
          return;
        }

        signinForm.reset();
        closeAllModals();
        showToast('Member portal login coming soon — contact us for schedule help.');
      });
    }
  }

  /* ------------------------------------------------------------------------
     Contact & Newsletter Forms
     ------------------------------------------------------------------------ */
  function initForms() {
    const contactForm = document.getElementById('contact-form');
    const contactStatus = document.getElementById('contact-status');

    if (contactForm) {
      contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const firstName = contactForm.firstName.value.trim();
        const lastName = contactForm.lastName.value.trim();
        const contactInfo = contactForm.contactInfo.value.trim();
        const message = contactForm.message.value.trim();

        if (!firstName || !contactInfo || !message) {
          if (contactStatus) {
            contactStatus.textContent = 'Please fill in your name, phone/email, and message.';
            contactStatus.className = 'form-status form-status--error';
          }
          return;
        }

        if (contactStatus) {
          contactStatus.textContent = `Thanks, ${firstName}${lastName ? ' ' + lastName : ''}! Our team will reach out shortly.`;
          contactStatus.className = 'form-status form-status--success';
        }
        contactForm.reset();
        showToast('Message sent! We’ll get back to you soon.');
      });
    }

    const newsletterForm = document.getElementById('newsletter-form');
    const newsletterFeedback = document.getElementById('newsletter-feedback');

    if (newsletterForm) {
      newsletterForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const emailInput = document.getElementById('newsletter-email');
        const email = emailInput ? emailInput.value.trim() : '';

        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          if (newsletterFeedback) {
            newsletterFeedback.style.color = '#ff6b6b';
            newsletterFeedback.textContent = 'Please enter a valid email address.';
          }
          return;
        }

        if (newsletterFeedback) {
          newsletterFeedback.style.color = 'var(--accent)';
          newsletterFeedback.textContent = 'Subscribed! Welcome to the D2 Fitness community.';
        }
        newsletterForm.reset();
        showToast('Subscribed to D2 Fitness updates!');
      });
    }
  }

  /* ------------------------------------------------------------------------
     Scroll Reveals & Animated Stats Counter
     ------------------------------------------------------------------------ */
  function initScrollEffects() {
    const revealEls = document.querySelectorAll('.reveal:not(.is-visible)');

    if (!('IntersectionObserver' in window)) {
      revealEls.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const revealObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    revealEls.forEach((el) => revealObserver.observe(el));

    // Animated stat count-up
    const statsRow = document.getElementById('stats-row');
    if (statsRow) {
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      let counted = false;

      const statObserver = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting || counted) return;
            counted = true;
            obs.unobserve(entry.target);
            if (reducedMotion) return;

            statsRow.querySelectorAll('[data-count-to]').forEach((el) => {
              const target = Number(el.dataset.countTo) || 0;
              const suffix = el.dataset.suffix || '';
              const duration = 1200;
              const startTime = performance.now();

              function step(now) {
                const progress = Math.min((now - startTime) / duration, 1);
                const eased = 1 - Math.pow(1 - progress, 3);
                const value = Math.round(eased * target);
                el.textContent = `${value}${suffix}`;
                if (progress < 1) {
                  window.requestAnimationFrame(step);
                }
              }

              window.requestAnimationFrame(step);
            });
          });
        },
        { threshold: 0.35 }
      );

      statObserver.observe(statsRow);
    }
  }

  /* ------------------------------------------------------------------------
     Init
     ------------------------------------------------------------------------ */
  function init() {
    renderPrograms();
    renderTestimonials();
    renderTeam();
    renderFaqs();

    createCarousel({
      trackId: 'programs-track',
      prevId: 'programs-prev',
      nextId: 'programs-next',
      dotsId: 'programs-dots',
      desiredDots: 3
    });

    createCarousel({
      trackId: 'testimonials-track',
      prevId: 'testimonials-prev',
      nextId: 'testimonials-next',
      dotsId: 'testimonials-dots',
      desiredDots: 3
    });

    initHeaderAndNav();
    initModals();
    initForms();
    initScrollEffects();

    const yearEl = document.getElementById('current-year');
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

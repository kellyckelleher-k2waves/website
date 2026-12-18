/* ==========================================================================
   K2 WAVES — Interactive Tide Canvas, Capability Filtering & Navigation
   ========================================================================== */

(function () {
  const header = document.getElementById('site-header');
  const mobileToggle = document.getElementById('mobile-menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const mobileLinks = document.querySelectorAll('.mobile-link, .mobile-cta');
  const yearEl = document.getElementById('year');

  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // 1. Sticky Header Scroll State
  const updateHeader = () => {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 24);
  };
  window.addEventListener('scroll', updateHeader, { passive: true });
  updateHeader();

  // 2. Mobile Drawer Toggle
  const setDrawer = (open) => {
    if (!mobileDrawer || !mobileToggle) return;
    mobileDrawer.classList.toggle('is-open', open);
    mobileDrawer.setAttribute('aria-hidden', String(!open));
    mobileToggle.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  };

  if (mobileToggle) {
    mobileToggle.addEventListener('click', () => {
      const isOpen = mobileDrawer.classList.contains('is-open');
      setDrawer(!isOpen);
    });
  }

  mobileLinks.forEach((link) => {
    link.addEventListener('click', () => setDrawer(false));
  });

  // 3. Scroll Reveal Observer
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -36px 0px' }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  // 4. Active Nav Section Highlighting
  const navLinks = document.querySelectorAll('.main-nav a');
  const observedSections = Array.from(navLinks)
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  if ('IntersectionObserver' in window && observedSections.length) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = `#${entry.target.id}`;
            navLinks.forEach((link) => {
              link.classList.toggle('is-active', link.getAttribute('href') === id);
            });
          }
        });
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );
    observedSections.forEach((section) => navObserver.observe(section));
  }

  // 5. Capability Pillar Filter Pills
  const filterPills = document.querySelectorAll('.filter-pill');
  const pillarCards = document.querySelectorAll('.pillar-card');

  filterPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      const selected = pill.dataset.pillar;

      filterPills.forEach((btn) => {
        const active = btn === pill;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
      });

      pillarCards.forEach((card) => {
        const match = selected === 'all' || card.dataset.pillarId === selected;
        card.classList.toggle('is-dimmed', !match);
      });
    });
  });

  // 6. Contact Modal & Engagement Model Pre-fill
  const modal = document.getElementById('contact-modal');
  const openModalBtn = document.getElementById('open-contact-modal');
  const closeModalBtn = document.getElementById('close-contact-modal');
  const inquiryModelSelect = document.getElementById('inquiry-model');
  const contactForm = document.getElementById('contact-form');
  const cardInquiryLinks = document.querySelectorAll('[data-inquiry]');

  const setModal = (open, presetModel) => {
    if (!modal) return;
    if (presetModel && inquiryModelSelect) {
      inquiryModelSelect.value = presetModel;
    }
    modal.classList.toggle('is-open', open);
    modal.setAttribute('aria-hidden', String(!open));
    document.body.style.overflow = open ? 'hidden' : '';
  };

  if (openModalBtn) {
    openModalBtn.addEventListener('click', () => setModal(true));
  }

  if (closeModalBtn) {
    closeModalBtn.addEventListener('click', () => setModal(false));
  }

  if (modal) {
    modal.addEventListener('click', (event) => {
      if (event.target === modal) setModal(false);
    });
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      setModal(false);
      setDrawer(false);
    }
  });

  cardInquiryLinks.forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      const model = link.getAttribute('data-inquiry');
      setModal(true, model);
    });
  });

  if (contactForm) {
    contactForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const model = document.getElementById('inquiry-model').value;
      const name = document.getElementById('sender-name').value.trim();
      const company = document.getElementById('sender-company').value.trim();
      const message = document.getElementById('inquiry-message').value.trim();

      const subject = encodeURIComponent(`K2 Waves Inquiry — ${model}${company ? ` (${company})` : ''}`);
      const bodyLines = [
        `Hi Kelly,`,
        ``,
        `Name: ${name}`,
        company ? `Company: ${company}` : null,
        `Engagement Interest: ${model}`,
        ``,
        message,
      ].filter((line) => line !== null);

      const body = encodeURIComponent(bodyLines.join('\n'));
      window.location.href = `mailto:kelly@k2waves.com?subject=${subject}&body=${body}`;
      setModal(false);
    });
  }

  // 7. Copy Email Helper
  const copyEmailBtn = document.getElementById('copy-email-btn');
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText('kelly@k2waves.com');
        copyEmailBtn.textContent = 'Copied';
        setTimeout(() => {
          copyEmailBtn.textContent = 'Copy';
        }, 1800);
      } catch {
        copyEmailBtn.textContent = 'kelly@k2waves.com';
      }
    });
  }

  // 8. Restrained Hero Tide & Signal Canvas
  const canvas = document.getElementById('tide-canvas');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    let phase = 0;
    let pointerX = 0.5;
    let pointerY = 0.5;
    let rafId = null;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    window.addEventListener('resize', resize);
    resize();

    window.addEventListener(
      'mousemove',
      (e) => {
        pointerX = e.clientX / Math.max(window.innerWidth, 1);
        pointerY = e.clientY / Math.max(window.innerHeight, 1);
      },
      { passive: true }
    );

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      // Subtle architectural grid lines
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.035)';
      ctx.lineWidth = 1;
      const colStep = 140;
      for (let x = colStep; x < width; x += colStep) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }

      // Layered precision wave lines
      const waveCount = 5;
      for (let w = 0; w < waveCount; w++) {
        const yBase = height * (0.28 + w * 0.14);
        const amp = 14 + w * 6 + pointerY * 10;
        const freq = 0.0032 + w * 0.0007;
        const speed = phase * (0.65 + w * 0.18);

        ctx.beginPath();
        for (let x = 0; x <= width; x += 12) {
          const modulation = Math.sin(x * freq + speed + pointerX * 1.4);
          const harmonic = Math.cos(x * freq * 1.8 - speed * 0.7) * 0.35;
          const y = yBase + (modulation + harmonic) * amp;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }

        ctx.strokeStyle =
          w === 2 ? 'rgba(26, 163, 196, 0.24)' : 'rgba(159, 176, 199, 0.11)';
        ctx.lineWidth = w === 2 ? 1.4 : 1;
        ctx.stroke();
      }

      phase += 0.012;
      rafId = requestAnimationFrame(draw);
    };

    draw();

    document.addEventListener('visibilitychange', () => {
      if (document.hidden && rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      } else if (!document.hidden && !rafId) {
        draw();
      }
    });
  }
})();

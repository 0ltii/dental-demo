/* ============================================================
   Lumière Dental — interactivity
   - Sticky header shadow on scroll
   - Mobile menu toggle
   - Scroll-reveal animations
   - Booking form with validation + fake submit
   - Newsletter signup
   - Min-date for booking
   - Footer year
   ============================================================ */

(() => {
  'use strict';

  // ── HEADER SCROLL SHADOW ──────────────────────────────────
  const header = document.getElementById('header');
  const onScroll = () => {
    if (window.scrollY > 12) header.classList.add('scrolled');
    else header.classList.remove('scrolled');
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ── MOBILE MENU ───────────────────────────────────────────
  const menuToggle = document.getElementById('menuToggle');
  const mobileMenu = document.getElementById('mobileMenu');
  menuToggle.addEventListener('click', () => {
    const open = mobileMenu.classList.toggle('open');
    menuToggle.classList.toggle('open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });
  // Close on link tap
  mobileMenu.querySelectorAll('a').forEach((a) =>
    a.addEventListener('click', () => {
      mobileMenu.classList.remove('open');
      menuToggle.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
    })
  );

  // ── SCROLL REVEAL ─────────────────────────────────────────
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry, i) => {
          if (entry.isIntersecting) {
            // Stagger siblings a touch
            entry.target.style.transitionDelay = `${Math.min(i * 60, 240)}ms`;
            entry.target.classList.add('in');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('in'));
  }

  // ── BOOKING FORM ──────────────────────────────────────────
  const form = document.getElementById('bookingForm');
  const submitBtn = document.getElementById('submitBtn');
  const successPanel = document.getElementById('formSuccess');
  const successEmail = document.getElementById('successEmail');
  const resetBtn = document.getElementById('resetForm');

  // Min date = today
  const dateInput = document.getElementById('date');
  if (dateInput) {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    dateInput.min = `${yyyy}-${mm}-${dd}`;
  }

  const validators = {
    name: (v) => v.trim().length >= 2 || 'Please enter your full name.',
    email: (v) => /^\S+@\S+\.\S+$/.test(v.trim()) || 'Enter a valid email address.',
    phone: (v) => /^[+()\d\s-]{7,}$/.test(v.trim()) || 'Enter a valid phone number.',
    service: (v) => v !== '' || 'Choose a service.',
    date: (v) => v !== '' || 'Pick a preferred date.',
    time: (v) => v !== '' || 'Pick a preferred time.',
  };

  const setError = (field, msg) => {
    const wrap = form.querySelector(`#${field}`).closest('.field');
    const err = form.querySelector(`.error[data-for="${field}"]`);
    if (msg && msg !== true) {
      wrap.classList.add('error');
      err.textContent = msg;
    } else {
      wrap.classList.remove('error');
      err.textContent = '';
    }
  };

  // Live validation as the user fixes errors
  Object.keys(validators).forEach((field) => {
    const el = form.querySelector(`#${field}`);
    el.addEventListener('blur', () => {
      const result = validators[field](el.value);
      setError(field, result === true ? null : result);
    });
    el.addEventListener('input', () => {
      // Clear error while typing if it had one
      if (el.closest('.field').classList.contains('error')) {
        const result = validators[field](el.value);
        if (result === true) setError(field, null);
      }
    });
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    let valid = true;
    Object.keys(validators).forEach((field) => {
      const el = form.querySelector(`#${field}`);
      const result = validators[field](el.value);
      if (result !== true) {
        setError(field, result);
        valid = false;
      } else {
        setError(field, null);
      }
    });
    if (!valid) {
      const firstErr = form.querySelector('.field.error input, .field.error select');
      if (firstErr) firstErr.focus();
      return;
    }

    // Submitting state
    const originalLabel = submitBtn.querySelector('.btn-label').textContent;
    submitBtn.disabled = true;
    submitBtn.innerHTML = `<span class="spinner"></span><span class="btn-label">Sending…</span>`;

    // ── REPLACE THIS with your real endpoint, e.g.:
    //    await fetch('/api/appointments', { method:'POST', body: new FormData(form) })
    await new Promise((r) => setTimeout(r, 900));

    // Success
    successEmail.textContent = form.email.value;
    form.querySelectorAll('.field, .form-foot').forEach((el) => (el.style.display = 'none'));
    successPanel.hidden = false;
    successPanel.scrollIntoView({ behavior: 'smooth', block: 'center' });

    // Restore for next time
    submitBtn.disabled = false;
    submitBtn.innerHTML = `<span class="btn-label">${originalLabel}</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`;
  });

  resetBtn.addEventListener('click', () => {
    form.reset();
    form.querySelectorAll('.field, .form-foot').forEach((el) => (el.style.display = ''));
    form.querySelectorAll('.field.error').forEach((el) => el.classList.remove('error'));
    form.querySelectorAll('.error').forEach((el) => (el.textContent = ''));
    successPanel.hidden = true;
    form.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  // ── NEWSLETTER ────────────────────────────────────────────
  const newsletterForm = document.getElementById('newsletterForm');
  const newsletterEmail = document.getElementById('newsletterEmail');
  const newsletterBtn = document.getElementById('newsletterBtn');
  newsletterForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(newsletterEmail.value)) {
      newsletterEmail.focus();
      return;
    }
    newsletterBtn.textContent = 'Subscribed ✓';
    newsletterBtn.disabled = true;
    newsletterEmail.value = '';
    setTimeout(() => {
      newsletterBtn.textContent = 'Subscribe';
      newsletterBtn.disabled = false;
    }, 3000);
  });

  // ── FOOTER YEAR ───────────────────────────────────────────
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();

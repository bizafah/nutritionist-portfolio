// Smooth scroll for anchor links
document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener('click', (e) => {
    const targetId = link.getAttribute('href');
    if (targetId.length > 1) {
      const targetEl = document.querySelector(targetId);
      if (targetEl) {
        e.preventDefault();
        targetEl.scrollIntoView({ behavior: 'smooth' });
      }
    }
  });
});

// Achievements overlapping card stack carousel
(function initAchievementsStack() {
  const stack = document.querySelector('[data-ach-stack]');
  if (!stack) return;

  const cards = Array.from(stack.querySelectorAll('.ach-card'));
  const total = cards.length;
  if (total < 2) return;

  const counter = document.querySelector('[data-ach-counter]');
  const prevBtn = document.querySelector('[data-ach-prev]');
  const nextBtn = document.querySelector('[data-ach-next]');

  let activeIndex = 0;
  let isAnimating = false;

  // Show styled placeholder cleanly if an ach*.jpg file isn't added yet
  cards.forEach((card) => {
    const img = card.querySelector('img');
    if (!img) return;
    img.addEventListener('error', () => card.classList.add('is-missing'));
    if (img.complete && img.naturalWidth === 0) {
      card.classList.add('is-missing');
    }
  });

  function renderPositions() {
    cards.forEach((card, i) => {
      const pos = (i - activeIndex + total) % total;
      card.dataset.pos = String(pos);
    });
    if (counter) {
      const current = String(activeIndex + 1).padStart(2, '0');
      const max = String(total).padStart(2, '0');
      counter.textContent = `${current} / ${max}`;
    }
  }

  function nextCard() {
    if (isAnimating) return;
    isAnimating = true;

    const frontCard = cards[activeIndex];
    frontCard.classList.add('is-leaving');

    window.setTimeout(() => {
      frontCard.classList.remove('is-leaving');
      activeIndex = (activeIndex + 1) % total;
      renderPositions();
      isAnimating = false;
    }, 260);
  }

  function prevCard() {
    if (isAnimating) return;
    activeIndex = (activeIndex - 1 + total) % total;
    renderPositions();
  }

  stack.addEventListener('click', nextCard);
  stack.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') {
      e.preventDefault();
      nextCard();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      prevCard();
    }
  });

  if (nextBtn) nextBtn.addEventListener('click', nextCard);
  if (prevBtn) prevBtn.addEventListener('click', prevCard);

  renderPositions();
})();

// Reservation Form -> Google Sheets (via Google Apps Script Web App)
(function initReservationForm() {
  // Paste your deployed Google Apps Script Web App URL here:
  const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzWITTNKwtDQQWsSJtxauhWVEuDE6ll1bmG3RptOBqKhdSKDnbmasgr0WSEDkLdVCaN/exec';

  const form = document.getElementById('reservationForm');
  if (!form) return;

  const submitBtn = document.getElementById('resSubmitBtn');
  const statusEl = document.getElementById('resStatus');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    statusEl.className = 'reservation-form__status';

    const formData = new FormData(form);
    const payload = {
      name: (formData.get('name') || '').toString().trim(),
      email: (formData.get('email') || '').toString().trim(),
      phone: (formData.get('phone') || '').toString().trim(),
      date: (formData.get('date') || '').toString().trim(),
      service: (formData.get('service') || '').toString().trim(),
      message: (formData.get('message') || '').toString().trim()
    };

    if (
      !GOOGLE_SCRIPT_URL ||
      GOOGLE_SCRIPT_URL === 'YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL'
    ) {
      statusEl.classList.add('is-error');
      statusEl.textContent =
        'Google Sheet URL is not configured yet. Add your deployed Web App URL in script.js.';
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Submitting...';

    try {
      const body = new URLSearchParams(payload);
      const res = await fetch(GOOGLE_SCRIPT_URL, {
        method: 'POST',
        body
      });
      const data = await res.json();

      if (data.ok) {
        statusEl.classList.add('is-success');
        statusEl.textContent =
          'Thank you! Your reservation has been saved. We will contact you soon.';
        form.reset();
      } else {
        throw new Error(data.error || 'Could not save reservation.');
      }
    } catch (err) {
      statusEl.classList.add('is-error');
      statusEl.textContent =
        'Could not send reservation. Please check your connection or email info@clinicaldietician.site directly.';
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Confirm Reservation';
    }
  });
})();

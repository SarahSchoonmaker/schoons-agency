// SCHOONS AGENCY | Website behavior
// Edit website copy in index.html; change colors and layout in styles.css.

// 1. Existing-policy review (Canopy Connect).
const CANOPY_LINKS = {
  review: 'https://app.usecanopy.com/c/schoons-agency'
};

document.querySelectorAll('[data-canopy]').forEach((link) => {
  try {
    const url = new URL(CANOPY_LINKS.review);
    const isCanopy =
      url.hostname === 'usecanopy.com' ||
      url.hostname.endsWith('.usecanopy.com');

    if (url.protocol === 'https:' && isCanopy && !url.username && !url.password) {
      link.href = url.href;
    }
  } catch {
    // The static URL in index.html remains available.
  }
});

// 2. Mobile menu.
const menu = document.getElementById('mobile-menu');
const desktop = window.matchMedia('(min-width: 981px)');

if (menu) {
  const closeMenu = () => {
    menu.open = false;
  };

  if (desktop.addEventListener) {
    desktop.addEventListener('change', (event) => {
      if (event.matches) closeMenu();
    });
  }

  menu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeMenu);
  });

  menu.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeMenu();
      menu.querySelector('summary').focus();
    }
  });

  document.addEventListener('click', (event) => {
    if (menu.open && !menu.contains(event.target)) closeMenu();
  });
}

// 3. Preselect a coverage topic when someone clicks a coverage card.
const topic = document.getElementById('q-topic');

document.querySelectorAll('[data-topic]').forEach((link) => {
  link.addEventListener('click', () => {
    if ([...topic.options].some((option) => option.value === link.dataset.topic)) {
      topic.value = link.dataset.topic;
    }
  });
});

// 4. Automatically update the footer year.
document.getElementById('yr').textContent = new Date().getFullYear();

// 5. Submit the inquiry to the Formspree endpoint defined in index.html.
const quoteForm = document.getElementById('quote-form');
const status = document.getElementById('form-status');

quoteForm.addEventListener('submit', async function (event) {
  event.preventDefault();
  if (!this.reportValidity()) return;

  const button = this.querySelector('button[type="submit"]');
  button.disabled = true;
  status.className = 'note';
  status.textContent = 'Sending your inquiry…';

  try {
    const response = await fetch(this.action, {
      method: 'POST',
      body: new FormData(this),
      headers: { Accept: 'application/json' }
    });

    if (!response.ok) throw new Error('Submission failed');

    this.reset();
    status.className = 'note success';
    status.innerHTML = `
      <span class="success-icon" aria-hidden="true">✓</span>
      <h3>Thank you for contacting us!</h3>
      <p><strong>Your inquiry has been successfully submitted.</strong></p>
      <p>We look forward to helping you with your insurance needs.
        A member of Schoons Agency will be in touch soon.</p>
      <p class="success-phone">
        Need immediate assistance?<br>
        <a href="tel:+18622227087">(862) 222-7087</a>
      </p>
    `;

    status.focus({ preventScroll: true });
    status.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'instant'
        : 'smooth',
      block: 'center'
    });
  } catch (error) {
    status.className = 'note error';
    status.textContent =
      'Unable to send your inquiry. Please try again or call (862) 222-7087.';
  } finally {
    button.disabled = false;
  }
});

/* ==========================================================================
   Vœux 2027 — Interactions, partage, dialogue natif & ambiance dorée
   ========================================================================== */

(() => {
  'use strict';

  const config = window.SITE_CONFIG || {};
  const isPlaceholder = (value) =>
    !value || typeof value !== 'string' || /^\s*\[.*\]\s*$/.test(value);

  const normalizeDigits = (value) => value.replace(/[^\d+]/g, '').replace(/^\+/, '');

  const setTextAll = (selector, value) => {
    if (!value) return;
    document.querySelectorAll(selector).forEach((el) => {
      el.textContent = value;
    });
  };

  /* ------------------------------------------------------------------------
     1. Injection de la configuration
     ------------------------------------------------------------------------ */
  const displayName =
    config.displayName || '[ÉCRIRE VOTRE NOM OU LE NOM DE VOTRE ENTREPRISE]';
  const signatureName = config.signatureName || '[NOM OU NOM DE L’ENTREPRISE]';
  const contact = config.contact || {};
  const phone = contact.phone || '[VOTRE NUMÉRO]';
  const whatsapp = contact.whatsapp || '[VOTRE NUMÉRO WHATSAPP]';
  const email = contact.email || '[VOTRE ADRESSE E-MAIL]';
  const locationText = contact.location || '[VOTRE VILLE ET VOTRE PAYS]';

  setTextAll('.js-display-name', displayName);
  setTextAll('.js-signature-name', signatureName);
  setTextAll('.js-phone', phone);
  setTextAll('.js-whatsapp', whatsapp);
  setTextAll('.js-email', email);
  setTextAll('.js-location', locationText);

  if (!isPlaceholder(displayName)) {
    document.title = `Bonne et heureuse année 2027 — ${displayName}`;
  }

  // Logo personnalisé
  const logoImage = document.getElementById('logo-image');
  const logoPlaceholder = document.getElementById('logo-placeholder');
  if (config.logoUrl && logoImage && logoPlaceholder) {
    logoImage.src = config.logoUrl;
    logoImage.alt = isPlaceholder(displayName) ? 'Logo' : `Logo de ${displayName}`;
    logoImage.hidden = false;
    logoPlaceholder.hidden = true;
    logoImage.addEventListener('error', () => {
      logoImage.hidden = true;
      logoPlaceholder.hidden = false;
    });
  }

  // Photo professionnelle personnalisée
  const photoImage = document.getElementById('photo-image');
  const photoPlaceholder = document.getElementById('photo-placeholder');
  if (config.photoUrl && photoImage && photoPlaceholder) {
    photoImage.src = config.photoUrl;
    photoImage.alt = config.photoAlt || 'Portrait professionnel';
    photoImage.hidden = false;
    photoPlaceholder.hidden = true;
    photoImage.addEventListener('error', () => {
      photoImage.hidden = true;
      photoPlaceholder.hidden = false;
    });
  }

  /* ------------------------------------------------------------------------
     2. Toast accessible
     ------------------------------------------------------------------------ */
  const toastEl = document.getElementById('toast');
  let toastTimer = null;
  let lastToastMsg = '';

  function showToast(message) {
    if (!toastEl) return;
    clearTimeout(toastTimer);
    let text = message;
    if (text === lastToastMsg) text += '\u00A0';
    lastToastMsg = text;
    toastEl.textContent = text;
    toastEl.classList.add('is-visible');
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('is-visible');
    }, 3200);
  }

  /* ------------------------------------------------------------------------
     3. Activation des liens de contact (sans liens cassés si placeholder)
     ------------------------------------------------------------------------ */
  const bindActionLink = (ids, value, hrefBuilder, missingMsg) => {
    const valid = !isPlaceholder(value);
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      if (valid) {
        el.href = hrefBuilder(value);
      } else {
        el.addEventListener('click', (event) => {
          event.preventDefault();
          showToast(missingMsg);
        });
      }
    });
  };

  bindActionLink(
    ['card-phone', 'dialog-phone'],
    phone,
    (v) => `tel:${v.replace(/[^\d+]/g, '')}`,
    'Ajoutez votre numéro de téléphone dans config.js pour activer l’appel direct.'
  );

  bindActionLink(
    ['card-whatsapp', 'dialog-whatsapp'],
    whatsapp,
    (v) =>
      `https://wa.me/${normalizeDigits(v)}?text=${encodeURIComponent(
        'Bonjour, je vous contacte suite à votre carte de vœux 2027.'
      )}`,
    'Ajoutez votre numéro WhatsApp dans config.js pour activer la conversation directe.'
  );

  bindActionLink(
    ['card-email', 'dialog-email'],
    email,
    (v) =>
      `mailto:${encodeURIComponent(v.trim())}?subject=${encodeURIComponent(
        'Suite à vos vœux pour 2027'
      )}`,
    'Ajoutez votre adresse électronique dans config.js pour activer l’envoi direct.'
  );

  const hasPlaceholders =
    isPlaceholder(phone) || isPlaceholder(whatsapp) || isPlaceholder(email);
  const dialogNotice = document.getElementById('dialog-notice');
  if (dialogNotice && hasPlaceholders) {
    dialogNotice.hidden = false;
  }

  /* ------------------------------------------------------------------------
     4. Boutons de partage (WhatsApp, Copier le lien, Courrier électronique)
     ------------------------------------------------------------------------ */
  const pageUrl = window.location.href.split('#')[0];
  const shareUrlText = document.getElementById('share-url-text');
  if (shareUrlText) {
    shareUrlText.textContent = pageUrl;
  }

  const shareMessageBase =
    config.shareMessage ||
    'À l’occasion de cette nouvelle année 2027, nous vous adressons nos vœux les plus sincères de santé, de paix, de bonheur et de réussite.';
  const shareSubject = config.shareSubject || 'Bonne et heureuse année 2027';
  const fullShareText = `${shareMessageBase}\n\n${pageUrl}`;

  const whatsappBtn = document.getElementById('btn-whatsapp');
  if (whatsappBtn) {
    whatsappBtn.href = `https://wa.me/?text=${encodeURIComponent(fullShareText)}`;
  }

  const emailShareBtn = document.getElementById('btn-email-share');
  if (emailShareBtn) {
    emailShareBtn.href = `mailto:?subject=${encodeURIComponent(
      shareSubject
    )}&body=${encodeURIComponent(fullShareText)}`;
  }

  // Copier le lien (modern-web-guidance: Invoker Commands + fallback)
  const copyTimers = new WeakMap();
  let lastCopyAnnouncement = '';

  function legacyCopy(text) {
    const previousFocus = document.activeElement;
    const field = Object.assign(document.createElement('textarea'), {
      value: text,
    });
    field.setAttribute('readonly', '');
    field.style.cssText = 'position:fixed;inset-block-start:0;opacity:0';
    document.body.append(field);
    field.select();
    try {
      return document.execCommand('copy');
    } finally {
      field.remove();
      previousFocus?.focus({ preventScroll: true });
    }
  }

  function reportCopy(button, ok) {
    const tip = button.nextElementSibling;
    clearTimeout(copyTimers.get(button));
    button.removeAttribute('data-copied');
    button.removeAttribute('data-failed');
    let message = ok ? 'Lien copié !' : 'Échec de la copie';
    if (message === lastCopyAnnouncement) message += '\u00A0';
    lastCopyAnnouncement = message;
    if (tip) tip.textContent = '';
    void button.offsetWidth;
    button.setAttribute(ok ? 'data-copied' : 'data-failed', '');
    requestAnimationFrame(() => {
      if (tip) tip.textContent = message;
    });
    showToast(ok ? 'Lien copié dans le presse-papiers.' : 'Impossible de copier le lien automatiquement.');
    copyTimers.set(
      button,
      setTimeout(() => {
        button.removeAttribute('data-copied');
        button.removeAttribute('data-failed');
        if (tip) tip.textContent = '';
      }, 2400)
    );
  }

  async function copyTarget(button, target) {
    const text = target.matches('input, textarea')
      ? target.value
      : target.innerText.trim();
    if (!text) return;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else if (!legacyCopy(text)) {
        throw new Error('Copy failed');
      }
      reportCopy(button, true);
    } catch {
      if (legacyCopy(text)) {
        reportCopy(button, true);
      } else {
        reportCopy(button, false);
      }
    }
  }

  if ('CommandEvent' in window) {
    document.addEventListener(
      'command',
      (event) => {
        if (event.command === '--copy') {
          copyTarget(event.source, event.target);
        }
      },
      true
    );
  } else {
    document.addEventListener('click', (event) => {
      if (event.defaultPrevented) return;
      const button = event.target.closest('button[command="--copy"]');
      if (!button) return;
      const target = document.getElementById(button.getAttribute('commandfor'));
      if (target) copyTarget(button, target);
    });
  }

  /* ------------------------------------------------------------------------
     5. Dialogue natif « Nous contacter » (closedby="any" + fallback Safari)
     ------------------------------------------------------------------------ */
  const contactDialog = document.getElementById('contact-dialog');
  const closeDialogBtn = document.getElementById('close-contact-dialog');
  const doneDialogBtn = document.getElementById('dialog-done-btn');

  if (contactDialog) {
    document.querySelectorAll('.js-open-contact').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (typeof contactDialog.showModal === 'function') {
          contactDialog.showModal();
        } else {
          document.getElementById('coordonnees')?.scrollIntoView({ behavior: 'smooth' });
        }
      });
    });

    closeDialogBtn?.addEventListener('click', () => contactDialog.close());
    doneDialogBtn?.addEventListener('click', () => contactDialog.close());

    if (!('closedBy' in HTMLDialogElement.prototype)) {
      contactDialog.addEventListener('click', (event) => {
        if (event.target !== contactDialog) return;
        const rect = contactDialog.getBoundingClientRect();
        const isInside =
          rect.top <= event.clientY &&
          event.clientY <= rect.top + rect.height &&
          rect.left <= event.clientX &&
          event.clientX <= rect.left + rect.width;
        if (!isInside) contactDialog.close();
      });
    }
  }

  /* ------------------------------------------------------------------------
     6. Révélation douce des sections au défilement
     ------------------------------------------------------------------------ */
  const revealItems = document.querySelectorAll('.reveal');
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

  if (reducedMotionQuery.matches || !('IntersectionObserver' in window)) {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  } else {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 }
    );
    revealItems.forEach((el) => observer.observe(el));
  }

  /* ------------------------------------------------------------------------
     7. Animation discrète de lumières et confettis dorés
     ------------------------------------------------------------------------ */
  const canvas = document.getElementById('ambient-canvas');
  const toggleBtn = document.getElementById('toggle-motion');

  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext('2d');
    const particles = [];
    const maxParticles = 38;
    let width = 0;
    let height = 0;
    let rafId = null;
    let isPaused = reducedMotionQuery.matches;

    const palette = [
      'rgba(243, 228, 178,',
      'rgba(212, 175, 55,',
      'rgba(231, 204, 126,',
      'rgba(184, 146, 40,',
    ];

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function createParticle(randomY = true) {
      const isSparkle = Math.random() > 0.32;
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -12,
        size: isSparkle ? 1 + Math.random() * 2.1 : 2.8 + Math.random() * 2.6,
        vy: isSparkle ? 0.12 + Math.random() * 0.24 : 0.22 + Math.random() * 0.34,
        vx: (Math.random() - 0.5) * 0.18,
        alpha: 0.15 + Math.random() * 0.45,
        phase: Math.random() * Math.PI * 2,
        twinkleSpeed: 0.008 + Math.random() * 0.015,
        rotation: Math.random() * Math.PI,
        rotSpeed: (Math.random() - 0.5) * 0.015,
        color: palette[Math.floor(Math.random() * palette.length)],
        isSparkle,
      };
    }

    function seed() {
      particles.length = 0;
      const count = width < 640 ? 22 : maxParticles;
      for (let i = 0; i < count; i += 1) {
        particles.push(createParticle(true));
      }
    }

    function drawFrame() {
      ctx.clearRect(0, 0, width, height);
      particles.forEach((p) => {
        p.phase += p.twinkleSpeed;
        const opacity = Math.max(0.08, p.alpha * (0.6 + 0.4 * Math.sin(p.phase)));

        ctx.save();
        ctx.translate(p.x, p.y);
        if (p.isSparkle) {
          ctx.fillStyle = `${p.color} ${opacity.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Confetti doré fin et sobre
          ctx.rotate(p.rotation);
          ctx.fillStyle = `${p.color} ${(opacity * 0.8).toFixed(3)})`;
          ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size * 0.48);
        }
        ctx.restore();

        if (!isPaused) {
          p.y += p.vy;
          p.x += p.vx + Math.sin(p.phase) * 0.08;
          p.rotation += p.rotSpeed;

          if (p.y > height + 16) {
            p.y = -12;
            p.x = Math.random() * width;
          }
          if (p.x > width + 16) p.x = -12;
          if (p.x < -16) p.x = width + 12;
        }
      });
    }

    function loop() {
      if (isPaused || document.hidden) {
        rafId = null;
        return;
      }
      drawFrame();
      rafId = window.requestAnimationFrame(loop);
    }

    function updateToggleUi() {
      if (!toggleBtn) return;
      toggleBtn.setAttribute('data-paused', String(isPaused));
      const label = toggleBtn.querySelector('.motion-label');
      if (label) label.textContent = isPaused ? 'Animer' : 'Pause';
      toggleBtn.setAttribute(
        'aria-label',
        isPaused
          ? 'Relancer l’animation de lumières dorées'
          : 'Mettre en pause l’animation de lumières dorées'
      );
    }

    resize();
    seed();
    drawFrame();
    updateToggleUi();
    if (!isPaused) loop();

    toggleBtn?.addEventListener('click', () => {
      isPaused = !isPaused;
      updateToggleUi();
      if (!isPaused) {
        loop();
      } else if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    });

    window.addEventListener('resize', () => {
      resize();
      seed();
      drawFrame();
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        if (rafId) cancelAnimationFrame(rafId);
        rafId = null;
      } else if (!isPaused) {
        loop();
      }
    });

    reducedMotionQuery.addEventListener('change', (event) => {
      isPaused = event.matches;
      updateToggleUi();
      if (isPaused) {
        if (rafId) cancelAnimationFrame(rafId);
        rafId = null;
        drawFrame();
      } else {
        loop();
      }
    });
  }
})();

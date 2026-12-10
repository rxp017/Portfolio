import { profile } from '../data/profile.js';
import { gsap, ScrollTrigger } from '../core/loop.js';
import { prefersReducedMotion } from '../core/motion.js';
import { lockDetection, setDetectionTag } from '../fx/interactions.js';
import { createOdometer } from './works/odometer.js';
import { confirmSent, confirmError, toastCopied } from './alerts.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function initBrief() {
  const form = document.getElementById('brief-form');
  const odoCountEl = document.getElementById('brief-odo-count');
  const tokCountEl = document.getElementById('brief-tok-count');
  const modeNoteEl = document.getElementById('brief-mode-note');
  const emailLink = document.getElementById('brief-email-link');
  const copyBtn = document.getElementById('copy-email-btn');
  const copySecondaryBtn = document.getElementById('brief-copy-secondary');
  const footerCopyBtn = document.getElementById('footer-copy-email');
  const submitBtn = document.getElementById('brief-submit');
  const submitLabel = document.getElementById('brief-submit-label');
  const submitFill = document.getElementById('brief-submit-fill');
  const handsetWrap = document.getElementById('contact-handset');
  const handsetPlate = handsetWrap?.querySelector('.halftone__plate');

  const reduced = prefersReducedMotion();
  const finePointer =
    window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (emailLink) {
    emailLink.textContent = profile.links.email;
    emailLink.href = `mailto:${profile.links.email}`;
  }

  if (modeNoteEl) {
    if (profile.form.provider === 'formspree' && profile.form.endpoint) {
      modeNoteEl.textContent = 'TRANSPORT: FORMSPREE API';
    } else if (profile.form.provider === 'web3forms' && profile.form.accessKey) {
      modeNoteEl.textContent = 'TRANSPORT: WEB3FORMS API';
    } else {
      modeNoteEl.textContent = 'FALLBACK: PRE-FILLED MAILTO';
    }
  }

  // Handset detection bbox + hover ring oscillation (6 oscillations, 600ms)
  if (handsetPlate && profile.detect?.handset) {
    if (reduced) {
      lockDetection(handsetPlate, profile.detect.handset, { instant: true });
    } else {
      ScrollTrigger.create({
        trigger: handsetWrap,
        start: 'top 84%',
        once: true,
        onEnter: () => lockDetection(handsetPlate, profile.detect.handset)
      });
    }

    if (!reduced && finePointer) {
      handsetWrap.addEventListener('pointerenter', () => {
        setDetectionTag(handsetPlate, 'ringing', 0.99);
        const tl = gsap.timeline();
        for (let i = 0; i < 6; i++) {
          tl.to(handsetPlate, {
            rotate: i % 2 === 0 ? 5 : -5,
            duration: 0.085,
            ease: 'sine.inOut'
          });
        }
        tl.to(handsetPlate, { rotate: 0, duration: 0.12, ease: 'power2.out' });
      });

      handsetWrap.addEventListener('pointerleave', () => {
        setDetectionTag(handsetPlate, profile.detect.handset.label, profile.detect.handset.conf);
      });
    }
  }

  async function copyEmail() {
    const email = profile.links.email;
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = email;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    toastCopied(email);
  }

  copyBtn?.addEventListener('click', copyEmail);
  copySecondaryBtn?.addEventListener('click', copyEmail);
  footerCopyBtn?.addEventListener('click', copyEmail);

  if (!form) return;

  const filledOdo = odoCountEl ? createOdometer(odoCountEl, 0, 1) : null;

  function readValues() {
    const fd = new FormData(form);
    return {
      name: String(fd.get('name') || '').trim(),
      email: String(fd.get('email') || '').trim(),
      org: String(fd.get('org') || '').trim(),
      scope: String(fd.get('scope') || '').trim(),
      timeline: String(fd.get('timeline') || '').trim(),
      message: String(fd.get('message') || '').trim()
    };
  }

  function validateField(key, val) {
    if (!val) return 'Required.';
    if (key === 'email' && !EMAIL_RE.test(val)) return 'Enter a valid email address.';
    if (key === 'message' && val.length < 10) return 'Add a couple lines of context (min 10 chars).';
    return '';
  }

  function estimateTokens(vals) {
    const chars = Object.values(vals).join(' ').trim().length;
    return chars ? Math.ceil(chars / 4) : 0;
  }

  function updateCounter() {
    const vals = readValues();
    let filled = 0;
    Object.entries(vals).forEach(([k, v]) => {
      if (!validateField(k, v)) filled++;
    });
    filledOdo?.set(filled);
    if (tokCountEl) {
      tokCountEl.textContent = `${estimateTokens(vals)} TOK`;
    }
  }

  function clearFieldError(fieldName) {
    const wrap = form.querySelector(`[data-field="${fieldName}"]`);
    if (!wrap) return;
    wrap.classList.remove('has-error');
    const err = wrap.querySelector('.field__error');
    if (err) err.textContent = '';
  }

  function setFieldError(fieldName, msg) {
    const wrap = form.querySelector(`[data-field="${fieldName}"]`);
    if (!wrap) return;
    wrap.classList.add('has-error');
    const err = wrap.querySelector('.field__error');
    if (err) err.textContent = msg;
  }

  // Radio spring punch micro-interaction
  form.querySelectorAll('.radio-card input').forEach((input) => {
    input.addEventListener('change', () => {
      if (reduced) return;
      const card = input.nextElementSibling;
      if (card) {
        gsap.fromTo(
          card,
          { scale: 0.94 },
          { scale: 1, duration: 0.34, ease: 'elastic.out(1.2, 0.5)', overwrite: true }
        );
      }
    });
  });

  form.addEventListener('input', (e) => {
    const name = e.target?.name;
    if (name) clearFieldError(name);
    updateCounter();
  });

  form.addEventListener('change', (e) => {
    const name = e.target?.name;
    if (name) clearFieldError(name);
    updateCounter();
  });

  function buildMailto(vals) {
    const subject = encodeURIComponent(`[Prompt] ${vals.scope} - ${vals.name} (${vals.org})`);
    const body = encodeURIComponent(
      `Name: ${vals.name}\nEmail: ${vals.email}\nOrganisation: ${vals.org}\nScope: ${vals.scope}\nTimeline: ${vals.timeline}\n\nPrompt:\n${vals.message}`
    );
    return `mailto:${profile.links.email}?subject=${subject}&body=${body}`;
  }

  async function runSubmitSequence(tokens) {
    if (!submitBtn || reduced) return;
    submitBtn.disabled = true;
    const origText = submitLabel?.textContent || 'RUN PROMPT ↗';
    if (submitLabel) submitLabel.textContent = `RUNNING... ${tokens} TOK`;

    await new Promise((resolve) => {
      if (submitFill) {
        gsap.fromTo(
          submitFill,
          { clipPath: 'inset(0 100% 0 0)' },
          {
            clipPath: 'inset(0 0% 0 0)',
            duration: 0.7,
            ease: 'power2.inOut',
            onComplete: () => {
              gsap.set(submitFill, { clipPath: 'inset(0 100% 0 0)' });
              resolve();
            }
          }
        );
      } else {
        window.setTimeout(resolve, 680);
      }
    });

    if (submitLabel) submitLabel.textContent = origText;
    submitBtn.disabled = false;
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const vals = readValues();
    let firstInvalid = null;

    Object.entries(vals).forEach(([key, val]) => {
      const err = validateField(key, val);
      if (err) {
        setFieldError(key, err);
        if (!firstInvalid) firstInvalid = key;
      } else {
        clearFieldError(key);
      }
    });

    updateCounter();
    if (firstInvalid) {
      form.querySelector(`[name="${firstInvalid}"]`)?.focus();
      return;
    }

    const tokTotal = estimateTokens(vals);
    await runSubmitSequence(tokTotal);

    const mailtoHref = buildMailto(vals);
    const { provider, endpoint, accessKey } = profile.form;

    if (provider === 'formspree' && endpoint) {
      submitBtn.disabled = true;
      try {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { Accept: 'application/json' },
          body: new FormData(form)
        });
        if (!res.ok) throw new Error('Formspree error');
        form.reset();
        updateCounter();
        await confirmSent({ mode: 'api', name: vals.name });
      } catch {
        await confirmError({ mailtoHref });
      } finally {
        submitBtn.disabled = false;
      }
      return;
    }

    if (provider === 'web3forms' && accessKey) {
      submitBtn.disabled = true;
      try {
        const res = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ access_key: accessKey, ...vals })
        });
        if (!res.ok) throw new Error('Web3Forms error');
        form.reset();
        updateCounter();
        await confirmSent({ mode: 'api', name: vals.name });
      } catch {
        await confirmError({ mailtoHref });
      } finally {
        submitBtn.disabled = false;
      }
      return;
    }

    window.location.href = mailtoHref;
    form.reset();
    updateCounter();
    await confirmSent({ mode: 'mailto', name: vals.name });
  });

  updateCounter();
}

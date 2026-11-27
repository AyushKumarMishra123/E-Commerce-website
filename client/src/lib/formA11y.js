/**
 * Synchronizes ARIA invalid state and polite live-region announcements with :user-invalid,
 * plus adds a .user-invalid-fallback / .user-valid-fallback class on browsers lacking :user-invalid.
 * Follows modern-web-guidance `validate-input-after-interaction`.
 */
export function attachFormAccessibility(formElement) {
  if (!formElement) return () => {};

  const supportsUserInvalid = typeof CSS !== 'undefined' && CSS.supports?.('selector(:user-invalid)');
  const dirtyState = new WeakMap();
  const flagged = new WeakSet();
  const announced = new WeakSet();

  let announcer = document.getElementById('global-form-announcer');
  if (!announcer) {
    announcer = document.createElement('div');
    announcer.id = 'global-form-announcer';
    announcer.setAttribute('aria-live', 'polite');
    announcer.className = 'visually-hidden';
    document.body.append(announcer);
  }

  let announceTimer;
  let announcedField;

  const linkError = (el, shown) => {
    const errorId = el.dataset?.error;
    if (!errorId) return;
    const ids = (el.getAttribute('aria-describedby') || '')
      .split(/\s+/)
      .filter((id) => id && id !== errorId);
    if (shown) ids.push(errorId);
    if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
    else el.removeAttribute('aria-describedby');
  };

  const spokenText = (node) => {
    const copy = node.cloneNode(true);
    copy.querySelectorAll('[aria-hidden="true"]').forEach((n) => n.remove());
    copy.querySelectorAll('[role="img"][aria-label]').forEach((n) => {
      n.replaceWith(`${n.getAttribute('aria-label')}: `);
    });
    return copy.textContent.replace(/\s+/g, ' ').trim();
  };

  const announceError = (el) => {
    const errorEl = document.getElementById(el.dataset.error);
    if (!errorEl) return;
    const label = el.labels?.[0] ? `${spokenText(el.labels[0])}: ` : '';
    clearTimeout(announceTimer);
    announcer.textContent = '';
    announcedField = el;
    announceTimer = setTimeout(() => {
      announcer.textContent = label + spokenText(errorEl);
    }, 500);
  };

  const syncControl = (el, announce = false) => {
    if (!el.matches?.('input, select, textarea')) return;

    let isInvalid = false;
    if (supportsUserInvalid) {
      isInvalid = el.matches(':user-invalid');
    } else {
      const state = dirtyState.get(el);
      const committed = Boolean(state?.hasInteracted && state?.hasBlurred);
      if (committed) {
        const valid = el.validity.valid;
        isInvalid = !valid;
        el.classList.toggle('user-invalid-fallback', !valid);
        el.classList.toggle('user-valid-fallback', valid);
      }
    }

    if (isInvalid) {
      if (announce && !announced.has(el)) {
        announceError(el);
        announced.add(el);
      }
      el.setAttribute('aria-invalid', 'true');
      linkError(el, true);
      flagged.add(el);
    } else if (flagged.has(el) || el.getAttribute('aria-invalid') !== 'true') {
      el.setAttribute('aria-invalid', 'false');
      linkError(el, false);
      flagged.delete(el);
      announced.delete(el);
      if (announcedField === el) {
        clearTimeout(announceTimer);
        announcer.textContent = '';
      }
    }
  };

  formElement.querySelectorAll('input, select, textarea').forEach((el) => {
    el.setAttribute('aria-invalid', 'false');
  });

  const onBlur = (e) => {
    const el = e.target;
    if (!supportsUserInvalid && el.matches?.('input, select, textarea')) {
      const state = dirtyState.get(el) || { hasInteracted: false, hasBlurred: false };
      state.hasBlurred = true;
      dirtyState.set(el, state);
    }
    syncControl(el, true);
  };

  const onInput = (e) => {
    const el = e.target;
    if (!supportsUserInvalid && el.matches?.('input, select, textarea')) {
      const state = dirtyState.get(el) || { hasInteracted: false, hasBlurred: false };
      state.hasInteracted = true;
      dirtyState.set(el, state);
    }
    if (el.hasAttribute('aria-invalid')) {
      syncControl(el, false);
    }
  };

  const onInvalid = (e) => {
    const el = e.target;
    if (!supportsUserInvalid && el.matches?.('input, select, textarea')) {
      dirtyState.set(el, { hasInteracted: true, hasBlurred: true });
    }
    announced.add(el);
    syncControl(el, false);
  };

  const onReset = () => {
    setTimeout(() => {
      formElement.querySelectorAll('input, select, textarea').forEach((el) => {
        dirtyState.delete(el);
        el.classList.remove('user-invalid-fallback', 'user-valid-fallback');
        syncControl(el, false);
      });
    });
  };

  formElement.addEventListener('blur', onBlur, true);
  formElement.addEventListener('input', onInput);
  formElement.addEventListener('invalid', onInvalid, true);
  formElement.addEventListener('reset', onReset, true);

  return () => {
    clearTimeout(announceTimer);
    formElement.removeEventListener('blur', onBlur, true);
    formElement.removeEventListener('input', onInput);
    formElement.removeEventListener('invalid', onInvalid, true);
    formElement.removeEventListener('reset', onReset, true);
  };
}

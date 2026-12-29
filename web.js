(function() {
  'use strict';

  const letters = document.querySelector('.dial-letters');
  if (letters) {
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    for (let i = 0; i < alphabet.length; i++) {
      const angle = 2 * Math.PI * i / alphabet.length;
      const label = document.createElementNS(letters.namespaceURI, 'text');
      label.setAttribute('x', 215 * Math.sin(angle));
      label.setAttribute('y', -215 * Math.cos(angle));
      label.textContent = alphabet[i];
      letters.appendChild(label);
    }
  }

  // Keep the existing localized, pressed buttons as the source of truth.
  const menus = document.querySelectorAll('.language-switch');
  function refreshLabels() {
    menus.forEach(function(list) {
      const button = list.querySelector('.active');
      const summary = list.previousElementSibling;
      summary.querySelector('span').textContent = button.textContent;
      summary.setAttribute('aria-label', list.getAttribute('aria-label') + ' · ' + button.textContent);
    });
  }

  menus.forEach(function(list) {
    const menu = document.createElement('details');
    const summary = document.createElement('summary');
    menu.className = 'language-menu';
    summary.innerHTML = '<svg class="line-icon" viewBox="0 0 24 24" aria-hidden="true">' +
      '<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.3" ry="9.5"/>' +
      '<path d="M2.5 12h19"/></svg><span></span>';
    list.before(menu);
    menu.append(summary, list);
    list.setAttribute('role', 'group');
    function close() {
      menu.open = false;
      summary.focus({ preventScroll: true });
    }
    list.addEventListener('click', function(event) {
      if (!event.target.closest('button')) return;
      refreshLabels();
      close();
    });
    menu.addEventListener('keydown', function(event) {
      if (event.key === 'Escape' && menu.open) {
        event.stopPropagation();
        close();
      }
    });
    function dismiss(event) {
      if (menu.open && !menu.contains(event.target)) menu.open = false;
    }
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('focusin', dismiss);
  });
  refreshLabels();

  // Dialogs are siblings of the game, with the cover dialog nested in its own screen.
  document.querySelectorAll('[role="dialog"][aria-modal="true"]').forEach(function(dialog) {
    dialog.addEventListener('keydown', function(event) {
      if (event.key !== 'Tab') return;
      const controls = Array.from(dialog.querySelectorAll(
        'button:enabled, input:enabled, select:enabled, textarea:enabled, a[href], [tabindex]'
      )).filter(control => control.tabIndex >= 0 && control.getClientRects().length);
      if (!controls.length) return;
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (event.target === (event.shiftKey ? first : last)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      }
    });
  });
})();

/**
 * Andrew Ryder — Personal Website
 * Progressive-enhancement navigation, accessible native <dialog> modals,
 * photo lightbox, and clipboard helper.
 */

initSiteNav();

document.addEventListener('DOMContentLoaded', () => {
  initCurrentYear();
  initProjectModals();
  initPhotoLightbox();
  initCopyEmail();
});

function initCurrentYear() {
  const year = String(new Date().getFullYear());
  document.querySelectorAll('[data-current-year]').forEach((el) => {
    el.textContent = year;
  });
}

function initSiteNav() {
  const header = document.querySelector('.site-header');
  const navWrap = header?.querySelector('.nav-wrap');
  const toggle = header?.querySelector('.nav-toggle');
  const menu = header?.querySelector('#site-menu');
  if (!header || !navWrap || !toggle || !menu) return;

  const supportsPopover = Object.hasOwn(HTMLElement.prototype, 'popover');

  const syncLayout = () => {
    const wasPopoverOpen = supportsPopover && menu.matches(':popover-open');
    const wasFallbackOpen = !supportsPopover && menu.classList.contains('is-open');

    header.classList.add('is-measuring', 'is-wide');
    menu.removeAttribute('popover');
    menu.classList.remove('is-open');

    const fitsInline = navWrap.scrollWidth <= navWrap.clientWidth + 1;

    if (fitsInline) {
      toggle.setAttribute('aria-expanded', 'false');
    } else {
      header.classList.remove('is-wide');
      if (supportsPopover) {
        menu.setAttribute('popover', 'auto');
        if (wasPopoverOpen && typeof menu.showPopover === 'function') {
          try {
            menu.showPopover();
          } catch {
            // Ignore if already open or detached.
          }
        }
      } else if (wasFallbackOpen) {
        menu.classList.add('is-open');
      }
      toggle.setAttribute('aria-expanded', String(wasPopoverOpen || wasFallbackOpen));
    }

    requestAnimationFrame(() => {
      header.classList.remove('is-measuring');
    });
  };

  syncLayout();

  if (typeof ResizeObserver === 'function') {
    const observer = new ResizeObserver(syncLayout);
    observer.observe(header);
    observer.observe(menu);
  } else {
    window.addEventListener('resize', syncLayout);
  }

  if (supportsPopover) {
    menu.addEventListener('toggle', (event) => {
      toggle.setAttribute('aria-expanded', String(event.newState === 'open'));
    });

    menu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        if (!header.classList.contains('is-wide') && menu.matches(':popover-open')) {
          menu.hidePopover();
        }
      });
    });
  } else {
    menu.removeAttribute('popover');
    toggle.addEventListener('click', () => {
      const nextOpen = !menu.classList.contains('is-open');
      menu.classList.toggle('is-open', nextOpen);
      toggle.setAttribute('aria-expanded', String(nextOpen));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menu.classList.contains('is-open')) {
        menu.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.focus();
      }
    });

    document.addEventListener('click', (event) => {
      if (
        !header.classList.contains('is-wide') &&
        menu.classList.contains('is-open') &&
        !header.contains(event.target)
      ) {
        menu.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
  }
}

function attachBackdropLightDismiss(dialog) {
  if ('closedBy' in HTMLDialogElement.prototype) return;

  const isOutside = (event) => {
    const rect = dialog.getBoundingClientRect();
    return (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    );
  };

  let pressedOutside = false;
  dialog.addEventListener('pointerdown', (event) => {
    pressedOutside = event.target === dialog && isOutside(event);
  });

  dialog.addEventListener('pointerup', (event) => {
    if (pressedOutside && event.target === dialog && isOutside(event) && dialog.open) {
      dialog.close();
    }
    pressedOutside = false;
  });
}

function initProjectModals() {
  const dialogs = document.querySelectorAll('dialog.project-modal');
  const openers = document.querySelectorAll('[data-modal-target]');
  const openersByDialog = new WeakMap();

  openers.forEach((opener) => {
    opener.addEventListener('click', (event) => {
      const targetId = opener.getAttribute('data-modal-target');
      const dialog = targetId ? document.getElementById(targetId) : null;

      if (!(dialog instanceof HTMLDialogElement) || typeof dialog.showModal !== 'function') return;

      event.preventDefault();
      openersByDialog.set(dialog, opener);
      if (!dialog.open) dialog.showModal();
      dialog.querySelector('.modal-close-btn')?.focus();
    });
  });

  dialogs.forEach((dialog) => {
    dialog.querySelectorAll('[data-modal-close]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (dialog.open) dialog.close();
      });
    });

    attachBackdropLightDismiss(dialog);

    dialog.addEventListener('close', () => {
      const opener = openersByDialog.get(dialog);
      if (opener && opener.isConnected) opener.focus();
      openersByDialog.delete(dialog);
    });
  });

  const hashTarget = window.location.hash.match(/^#(modal-[\w-]+)$/)?.[1];
  const matchingDialog = hashTarget ? document.getElementById(hashTarget) : null;
  if (matchingDialog instanceof HTMLDialogElement && typeof matchingDialog.showModal === 'function') {
    matchingDialog.showModal();
    matchingDialog.querySelector('.modal-close-btn')?.focus();
  }
}

function initPhotoLightbox() {
  const dialog = document.getElementById('modal-photo-lightbox');
  if (!(dialog instanceof HTMLDialogElement) || typeof dialog.showModal !== 'function') return;

  const openers = document.querySelectorAll('[data-photo-lightbox]');
  if (!openers.length) return;

  const webpSource = dialog.querySelector('#photo-lightbox-source');
  const img = dialog.querySelector('#photo-lightbox-img');
  const captionEl = dialog.querySelector('#photo-lightbox-caption');
  const openersByDialog = new WeakMap();

  openers.forEach((opener) => {
    opener.addEventListener('click', () => {
      const webp = opener.getAttribute('data-photo-webp') || '';
      const jpg = opener.getAttribute('data-photo-jpg') || '';
      const alt = opener.getAttribute('data-photo-alt') || '';
      const width = Number(opener.getAttribute('data-photo-width')) || 1024;
      const height = Number(opener.getAttribute('data-photo-height')) || 682;
      const caption =
        opener.closest('.photo-grid__item')?.querySelector('.photo-grid__caption')?.textContent?.trim() || alt;

      if (webpSource instanceof HTMLSourceElement) webpSource.srcset = webp;
      if (img instanceof HTMLImageElement) {
        img.src = jpg;
        img.alt = alt;
        img.width = width;
        img.height = height;
      }
      if (captionEl) captionEl.textContent = caption;

      openersByDialog.set(dialog, opener);
      if (!dialog.open) dialog.showModal();
      dialog.querySelector('.photo-lightbox__close')?.focus();
    });
  });

  dialog.querySelectorAll('[data-modal-close]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (dialog.open) dialog.close();
    });
  });

  attachBackdropLightDismiss(dialog);

  dialog.addEventListener('close', () => {
    const opener = openersByDialog.get(dialog);
    if (opener && opener.isConnected) opener.focus();
    openersByDialog.delete(dialog);
  });
}

function initCopyEmail() {
  const copyBtn = document.querySelector('[data-copy-email]');
  const statusEl = document.querySelector('[data-copy-status]');
  if (!(copyBtn instanceof HTMLButtonElement)) return;

  let resetTimer;
  copyBtn.addEventListener('click', async () => {
    const address = copyBtn.getAttribute('data-copy-email') || '';
    if (!address) return;

    try {
      await navigator.clipboard.writeText(address);
      if (statusEl) statusEl.textContent = 'Copied to clipboard';
      copyBtn.textContent = 'Copied';
      clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        copyBtn.textContent = 'Copy email';
        if (statusEl) statusEl.textContent = '';
      }, 2500);
    } catch {
      if (statusEl) statusEl.textContent = 'Select email address to copy';
    }
  });
}

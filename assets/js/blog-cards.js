(() => {
  const entries = [...document.querySelectorAll('.blog-entry[data-blog-type]')];
  const filterButtons = [...document.querySelectorAll('[data-blog-filter]')];
  const monthButtons = [...document.querySelectorAll('[data-month-jump]')];
  let activeFilter = null;

  const applyFilter = () => {
    entries.forEach((entry) => {
      entry.hidden = Boolean(activeFilter && entry.dataset.blogType !== activeFilter);
    });

    filterButtons.forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.blogFilter === activeFilter));
    });
  };

  filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const selected = button.dataset.blogFilter;
      activeFilter = activeFilter === selected ? null : selected;
      applyFilter();
    });
  });

  monthButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const month = button.dataset.monthJump;
      let matches = entries.filter((entry) => entry.dataset.blogMonth === month && !entry.hidden);

      if (!matches.length && activeFilter) {
        activeFilter = null;
        applyFilter();
        matches = entries.filter((entry) => entry.dataset.blogMonth === month);
      }

      const target = matches[matches.length - 1];
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  });

  const openFromHash = () => {
    if (!window.location.hash) return;

    const id = decodeURIComponent(window.location.hash.slice(1));
    const target = document.getElementById(id);
    if (!target || target.tagName !== 'DETAILS') return;

    if (target.hidden) {
      activeFilter = null;
      applyFilter();
    }

    target.open = true;

    requestAnimationFrame(() => {
      target.scrollIntoView({ block: 'center' });
    });
  };

  document.querySelectorAll('.blog-entry-preview-link').forEach((link) => {
    link.addEventListener('click', (event) => event.stopPropagation());
  });

  // Enhance Slice of Life figures without changing their Markdown format.
  // A normal image remains visible if JavaScript or <dialog> is unavailable.
  const photos = [...document.querySelectorAll('.blog-entry--slice-of-life .blog-entry-expanded figure > img')];
  if (photos.length && typeof HTMLDialogElement !== 'undefined') {
    const dialog = document.createElement('dialog');
    dialog.className = 'slice-photo-dialog';
    dialog.setAttribute('aria-label', 'Full photograph');
    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'slice-photo-dialog-close';
    close.textContent = 'Close photo ×';
    const full = document.createElement('img');
    const caption = document.createElement('figcaption');
    const frame = document.createElement('figure');
    frame.append(full, caption);
    dialog.append(close, frame);
    document.body.append(dialog);

    close.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) dialog.close();
    });

    photos.forEach((photo) => {
      const figure = photo.parentElement;
      const figcaption = figure.querySelector('figcaption');
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'slice-photo-trigger';
      button.setAttribute('aria-label', 'Enlarge photo: ' + (photo.alt || 'Photograph'));
      photo.replaceWith(button);
      button.append(photo);
      button.addEventListener('click', () => {
        full.src = photo.currentSrc || photo.src;
        full.alt = photo.alt;
        caption.textContent = figcaption ? figcaption.textContent : '';
        caption.hidden = !caption.textContent.trim();
        dialog.showModal();
        close.focus();
      });
    });
  }

  applyFilter();
  openFromHash();
  window.addEventListener('hashchange', openFromHash);
})();

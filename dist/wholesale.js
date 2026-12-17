(() => {
  // Also works when a browser blocks clipboard access inside an embedded page.
  function selectAddress(address) {
    const range = document.createRange();
    range.selectNodeContents(address);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
  }

  // The address stays readable with scripts off or clipboard access blocked.
  document.querySelectorAll('.rf-email').forEach(row => {
    const address = row.querySelector('a');
    const button = row.querySelector('button');
    const status = row.querySelector('[role="status"]');
    const label = button.lastChild;
    let reset;
    button.hidden = false;
    button.addEventListener('click', async () => {
      clearTimeout(reset);
      status.textContent = '';
      try {
        await navigator.clipboard.writeText(address.textContent);
        label.textContent = 'Copied';
        status.classList.add('sr-only');
        status.textContent = 'Email address copied.';
        reset = setTimeout(() => {
          label.textContent = 'Copy email';
          status.textContent = '';
        }, 2500);
      } catch {
        label.textContent = 'Copy email';
        selectAddress(address);
        status.classList.remove('sr-only');
        status.textContent = 'Please copy the selected email address manually.';
      }
    });
  });

  // Keep the original mailto links usable without JS or native modal support.
  const dialog = document.querySelector('#inquiry');
  if (typeof dialog?.showModal !== 'function') return;

  const title = dialog.querySelector('h2');
  const address = dialog.querySelector('[data-recipient]');
  const subject = dialog.querySelector('[data-subject]');
  const message = dialog.querySelector('textarea');
  const openEmail = dialog.querySelector('[data-open-email]');
  const status = dialog.querySelector('[role="status"]');
  const guidance = status.textContent;
  const drafts = new Map();
  let trigger;
  const timers = new Map();

  function updateEmail() {
    const body = message.value.replace(/\n/g, '\r\n');
    openEmail.href = `mailto:${address.textContent}?subject=${encodeURIComponent(subject.textContent)}&body=${encodeURIComponent(body)}`;
    status.textContent = guidance;
  }

  document.querySelectorAll('a[data-inquiry]').forEach(link => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.setAttribute('aria-controls', dialog.id);
    link.addEventListener('click', event => {
      if (event.defaultPrevented || event.button || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      const mail = new URL(link.href);
      trigger = link;
      title.textContent = link.dataset.inquiry;
      subject.textContent = mail.searchParams.get('subject');
      message.value = drafts.get(link.href) ?? mail.searchParams.get('body');
      message.setSelectionRange(0, 0);
      updateEmail();
      dialog.showModal();
      event.preventDefault();
      dialog.scrollTop = message.scrollTop = 0;
    });
  });

  message.addEventListener('input', () => {
    // Keep edits for the same inquiry on this page, including its second entry point.
    drafts.set(trigger.href, message.value);
    updateEmail();
  });
  openEmail.addEventListener('click', () => {
    status.textContent = 'If no app opens, copy the address and message into your email service.';
  });

  async function copy(button, field, name) {
    const body = field === message;
    const value = body ? message.value : field.textContent;
    if (!value.trim()) {
      status.textContent = 'Write a message before copying.';
      message.focus();
      return;
    }
    const current = trigger;
    clearTimeout(timers.get(button));
    button.classList.remove('is-copied');
    try {
      await navigator.clipboard.writeText(value);
      if (!dialog.open || trigger !== current) return;
      status.textContent = name + ' copied.';
      button.classList.add('is-copied');
      timers.set(button, setTimeout(() => button.classList.remove('is-copied'), 2400));
    } catch {
      if (!dialog.open || trigger !== current) return;
      if (body) {
        message.focus();
        message.select();
      } else {
        selectAddress(field);
      }
      status.textContent = 'Please copy the selected ' + name.toLowerCase() + ' manually.';
    }
  }
  dialog.querySelector('[data-copy-address]').addEventListener('click', e => copy(e.currentTarget, address, 'Email address'));
  dialog.querySelector('[data-copy-message]').addEventListener('click', e => copy(e.currentTarget, message, 'Message'));
  dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    openEmail.removeAttribute('href');
    for (const [button, timer] of timers) {
      clearTimeout(timer);
      button.classList.remove('is-copied');
    }
    timers.clear();
    trigger.focus({preventScroll: true});
    trigger = null;
  });
})();

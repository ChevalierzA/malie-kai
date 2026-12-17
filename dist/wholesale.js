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
  const form = dialog.querySelector('form');
  const fields = form.querySelector('fieldset');
  const submit = form.querySelector('[type=submit]');
  const status = form.querySelector('[role=status]');
  const success = dialog.querySelector('[data-success]');
  const message = form.elements.namedItem('message');
  const messages = new Map();
  const unseenResults = new Map();
  const unconfirmed = 'We couldn’t confirm receipt. Your inquiry may still arrive. We’ve kept your details here if you need them.';
  const sendLabel = submit.textContent;
  const closeButton = dialog.querySelector('[data-close]');
  // The published buyer address is fixed by the template, never taken from customer input.
  const recipient = dialog.querySelector('.rf-alternative a').textContent;
  const offline = location.protocol === 'file:';
  if (offline) {
    submit.disabled = true;
    submit.textContent = 'Offline preview';
  }
  let trigger;
  let returnFocus;
  let pending = false;
  let slow = false;

  document.querySelectorAll('a[data-inquiry]').forEach(link => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.setAttribute('aria-controls', dialog.id);
    link.addEventListener('click', event => {
      if (event.defaultPrevented || event.button || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      returnFocus = link;
      if (pending) {
        // Reopen the same pending inquiry instead of starting a second request.
        dialog.showModal();
        event.preventDefault();
        return;
      }
      trigger = link;
      // Show a late result once, even when the visitor closed the form while waiting.
      const previous = unseenResults.get(link.href);
      unseenResults.delete(link.href);
      const submitted = previous === 'submitted';
      title.textContent = submitted ? 'Inquiry submitted' : link.dataset.inquiry;
      status.textContent = offline ? 'This local preview cannot send inquiries.' : previous === 'unknown' ? unconfirmed : '';
      form.hidden = submitted;
      success.hidden = !submitted;
      message.value = messages.get(link.href) ?? link.dataset.message;
      message.setSelectionRange(0, 0);
      form.querySelectorAll('[required]').forEach(field => field.setCustomValidity(''));
      dialog.showModal();
      event.preventDefault();
      dialog.scrollTop = message.scrollTop = 0;
      if (submitted) success.focus();
      if (previous === 'unknown') status.focus();
    });
  });
  form.addEventListener('input', event => {
    event.target.setCustomValidity('');
    if (!offline) status.textContent = '';
    if (event.target === message) messages.set(trigger.href, message.value);
  });

  function busy(state) {
    pending = state;
    slow = false;
    fields.disabled = submit.disabled = closeButton.disabled = state;
    submit.textContent = state ? 'Sending…' : sendLabel;
    form.setAttribute('aria-busy', String(state));
  }

  // FormSubmit uses "email" as the reply address. Send only the named fields.
  async function deliver({name, email, company, phone, message, _subject, _honey}) {
    const controller = new AbortController();
    const delay = setTimeout(() => {
      slow = true;
      closeButton.disabled = false;
      status.textContent = 'Still waiting for confirmation. You can close this form, but keep this page open.';
    }, 6000);
    const timer = setTimeout(() => controller.abort(), 90000);
    try {
      const response = await fetch('https://formsubmit.co/ajax/' + recipient, {
        method: 'POST',
        headers: {'Accept': 'application/json'},
        credentials: 'omit',
        referrerPolicy: 'origin',
        redirect: 'error',
        signal: controller.signal,
        // Standard form encoding avoids a separate cross-origin preflight.
        body: new URLSearchParams({name, email, company, phone, message, _subject, _honey})
      });
      if (!response.ok) throw new Error('Request rejected');
      const result = await response.json();
      if ((result?.success !== true && result?.success !== 'true') ||
          /activat|confirm your (email|form)|captcha required/i.test(result.message)) {
        throw new Error('Submission unconfirmed');
      }
    } finally {
      clearTimeout(delay);
      clearTimeout(timer);
    }
  }

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (offline || pending || !trigger || form.hidden) return;
    const draft = Object.fromEntries(new FormData(form));
    for (const key of ['name','email','company','phone','message']) {
      draft[key] = draft[key].trim();
      const field = form.elements.namedItem(key);
      if (field.required && !draft[key]) {
        field.setCustomValidity('Please fill in this field.');
        field.reportValidity();
        return;
      }
    }
    if (draft._honey) {
      status.textContent = 'We could not process this inquiry. Please contact us by email.';
      return;
    }
    draft._subject = new URL(trigger.href).searchParams.get('subject');
    status.textContent = '';
    busy(true);
    try {
      await deliver(draft);
      form.reset();
      messages.delete(trigger.href);
      form.hidden = true;
      success.hidden = false;
      title.textContent = 'Inquiry submitted';
      if (dialog.open) success.focus();
      else unseenResults.set(trigger.href, 'submitted');
      dialog.scrollTop = 0;
    } catch {
      status.textContent = unconfirmed;
      if (dialog.open) status.focus();
      else unseenResults.set(trigger.href, 'unknown');
    } finally {
      busy(false);
    }
  });
  const close = () => { if (!pending || slow) dialog.close(); };
  closeButton.addEventListener('click', close);
  dialog.querySelector('[data-done]').addEventListener('click', close);
  dialog.addEventListener('cancel', event => { if (pending && !slow) event.preventDefault(); });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) close();
  });
  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    returnFocus.focus({preventScroll: true});
    if (!pending) trigger = null;
  });
})();

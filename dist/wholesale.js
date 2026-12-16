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
      const range = document.createRange();
      range.selectNodeContents(address);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      status.classList.remove('sr-only');
      status.textContent = 'Please copy the selected email address manually.';
    }
  });
});

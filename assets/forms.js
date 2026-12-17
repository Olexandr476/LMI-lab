// This classroom demo validates locally. No account or subscription is created.
for (const form of document.forms) {
  const status = form.querySelector('[role="status"]');
  form.addEventListener('input', () => { status.textContent = ''; });
  form.addEventListener('invalid', () => {
    status.textContent = 'Check the highlighted field and try again.';
  }, true);
  form.addEventListener('submit', event => {
    event.preventDefault();
    status.textContent = 'Form validated. Demo only. No data was sent.';
  });
}

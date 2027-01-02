(() => {
  const email = document.querySelector('.address');
  const copy = document.querySelector('.copy');
  const message = document.querySelector('.copy-status');
  let reset;
  copy.hidden = false;
  copy.addEventListener('click', async () => {
    clearTimeout(reset);
    try {
      await navigator.clipboard.writeText(email.textContent.trim());
      message.textContent = 'Email address copied.';
    } catch {
      const selection = window.getSelection();
      if (selection) {
        const range = document.createRange();
        range.selectNodeContents(email);
        selection.removeAllRanges();
        selection.addRange(range);
        message.textContent = 'Address selected. Use your device’s Copy command.';
      } else {
        message.textContent = 'Select the email address above to copy it.';
      }
    }
    reset = setTimeout(() => {
      message.textContent = '';
    }, 5000);
  });
})();

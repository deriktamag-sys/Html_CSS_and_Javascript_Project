(() => {
  const key = 'devstart-theme';
  const button = document.querySelector('.theme-toggle');
  const apply = (value) => {
    document.body.classList.toggle('dark-theme', value === 'dark');
    if (button) {
      button.innerHTML =
        value === 'dark'
          ? '<i class="fa-solid fa-sun"></i>'
          : '<i class="fa-solid fa-moon"></i>';
      button.setAttribute(
        'aria-label',
        value === 'dark' ? 'Switch to light mode' : 'Switch to dark mode',
      );
    }
  };

  apply(localStorage.getItem(key) || 'light');
  button?.addEventListener('click', () => {
    const next = document.body.classList.contains('dark-theme') ? 'light' : 'dark';
    localStorage.setItem(key, next);
    apply(next);
  });
})();

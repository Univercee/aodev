/** В демо только главная страница: ссылки на внутренние (href="#demo") показывают подсказку. */
let timer = 0;
document.addEventListener('click', (event) => {
  if (!(event.target as Element | null)?.closest('a[href="#demo"]')) return;
  event.preventDefault();
  const note = document.querySelector('.demo-toast');
  if (!note) return;
  note.textContent = 'В демо только главная страница';
  note.classList.add('is-on');
  clearTimeout(timer);
  timer = window.setTimeout(() => note.classList.remove('is-on'), 2600);
});

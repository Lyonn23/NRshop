const search = document.querySelector('[data-wiki-search]');
const topics = [...document.querySelectorAll('.wiki-topic')];
const menuButton = document.querySelector('[data-wiki-menu]');
const sidebar = document.querySelector('[data-wiki-sidebar]');

search.addEventListener('input', () => {
  const query = search.value.trim().toLocaleLowerCase('es');
  topics.forEach((topic) => {
    topic.hidden = Boolean(query) && !topic.textContent.toLocaleLowerCase('es').includes(query);
  });
});

document.addEventListener('keydown', (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    search.focus();
  }
});

menuButton.addEventListener('click', () => {
  const open = sidebar.classList.toggle('is-open');
  menuButton.setAttribute('aria-expanded', String(open));
});

sidebar.addEventListener('click', (event) => {
  if (event.target instanceof Element && event.target.closest('a')) {
    sidebar.classList.remove('is-open');
    menuButton.setAttribute('aria-expanded', 'false');
  }
});

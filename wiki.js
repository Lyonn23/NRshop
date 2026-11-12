const search = document.querySelector('[data-wiki-search]');
const topics = [...document.querySelectorAll('.wiki-topic')];
const menuButton = document.querySelector('[data-wiki-menu]');
const sidebar = document.querySelector('[data-wiki-sidebar]');
const sidebarBackdrop = document.querySelector('[data-wiki-backdrop]');

function setWikiMenu(open) {
  sidebar.classList.toggle('is-open', open);
  sidebarBackdrop?.classList.toggle('is-open', open);
  menuButton.setAttribute('aria-expanded', String(open));
  document.body.classList.toggle('wiki-menu-open', open);
}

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
  if (event.key === 'Escape' && sidebar.classList.contains('is-open')) setWikiMenu(false);
});

menuButton.addEventListener('click', () => {
  setWikiMenu(!sidebar.classList.contains('is-open'));
});

sidebarBackdrop?.addEventListener('click', () => setWikiMenu(false));

sidebar.addEventListener('click', (event) => {
  if (event.target instanceof Element && event.target.closest('a')) setWikiMenu(false);
});

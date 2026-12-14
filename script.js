'use strict';
const profile = document.querySelector('#perfil');
const projects = document.querySelector('#proyectos');
const routes = [...document.querySelectorAll('.tabs a')];
const search = document.querySelector('#filtro');
const cards = [...document.querySelectorAll('.project')];

function showScreen(moveFocus = false) {
  const isProjects = location.hash === '#proyectos';
  profile.hidden = isProjects;
  projects.hidden = !isProjects;
  document.querySelector('#archivo').textContent = isProjects ? 'proyectos.js' : 'perfil.js';
  document.title = (isProjects ? 'Proyectos' : 'Perfil') + ' | Brayan Diaz Ortega';
  routes.forEach(link => {
    if (link.hash === (isProjects ? '#proyectos' : '#perfil')) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  if (moveFocus) {
    document.querySelector(isProjects ? '#titulo-proyectos' : '#nombre').focus({preventScroll:true});
    window.scrollTo(0,0);
  }
}
window.addEventListener('hashchange', () => showScreen(true));
showScreen();

const normalize = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
search.addEventListener('input', () => {
  const query = normalize(search.value);
  let shown = 0;
  cards.forEach(card => {
    card.hidden = !normalize(card.dataset.search + ' ' + card.textContent).includes(query);
    if (!card.hidden) shown++;
  });
  document.querySelector('#sin-resultados').hidden = shown !== 0;
  document.querySelector('#conteo').textContent = query ? shown + ' de ' + cards.length + ' proyectos' : cards.length + ' proyectos seleccionados · Demos';
});

const viewer = document.querySelector('#visor');
const pageImage = document.querySelector('#pagina-imagen');
const sheet = document.querySelector('#lienzo');
const selector = document.querySelector('#pagina');
const prev = document.querySelector('#anterior');
const next = document.querySelector('#siguiente');
const plus = document.querySelector('#ampliar');
const minus = document.querySelector('#reducir');
const zoomValue = document.querySelector('#nivel-zoom');
const total = 7;
let page = 1;
let zoom = 1;
let opener = null;
for (let n = 1; n <= total; n++) selector.add(new Option(n, n));
function updatePage(value) {
  page = Math.max(1, Math.min(total, value));
  selector.value = String(page);
  pageImage.src = 'assets/paginas/pagina-' + page + '.jpg?v=2';
  pageImage.alt = 'Página ' + page + ' de ' + total + ' de la investigación de portafolios';
  document.querySelector('#enlace-pagina').hidden = page !== 4;
  prev.disabled = page === 1;
  next.disabled = page === total;
  sheet.scrollTo(0,0);
}
function updateZoom(value) {
  zoom = Math.max(0.75, Math.min(3, value));
  sheet.style.setProperty('--page-zoom', (zoom * 100) + '%');
  zoomValue.value = Math.round(zoom * 100) + ' %';
  minus.disabled = zoom <= 0.75;
  plus.disabled = zoom >= 3;
}
sheet.addEventListener('keydown', event => {
  if (event.key === 'PageDown' && sheet.scrollHeight <= sheet.clientHeight) { event.preventDefault(); updatePage(page + 1); }
  if (event.key === 'PageUp' && sheet.scrollHeight <= sheet.clientHeight) { event.preventDefault(); updatePage(page - 1); }
});
prev.addEventListener('click', () => updatePage(page - 1));
next.addEventListener('click', () => updatePage(page + 1));
selector.addEventListener('change', () => updatePage(Number(selector.value)));
plus.addEventListener('click', () => updateZoom(zoom + 0.25));
minus.addEventListener('click', () => updateZoom(zoom - 0.25));
document.querySelector('#ajustar').addEventListener('click', () => { updateZoom(1); sheet.scrollTo(0, sheet.scrollTop); });
document.querySelectorAll('[data-open-pdf]').forEach(link => link.addEventListener('click', event => {
  if (typeof viewer.showModal !== 'function' || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  opener = link;
  viewer.showModal();
  document.body.classList.add('pdf-open');
}));
document.querySelector('#cerrar-visor').addEventListener('click', () => viewer.close());
viewer.addEventListener('close', () => {
  document.body.classList.remove('pdf-open');
  if (opener && !opener.closest('[hidden]')) opener.focus();
});
updatePage(1);
updateZoom(1);

const paths = {
  github:'<path d="M9 19c-4 1.2-4-2-6-2.5m12 4v-3.2a2.8 2.8 0 0 0-.8-2.1c2.7-.3 5.5-1.3 5.5-6A4.7 4.7 0 0 0 18.4 6a4.5 4.5 0 0 0-.1-3.3S17.2 2.4 15 4a12 12 0 0 0-6 0C6.7 2.4 5.6 2.7 5.6 2.7A4.5 4.5 0 0 0 5.5 6a4.7 4.7 0 0 0-1.3 3.2c0 4.7 2.8 5.7 5.5 6a2.8 2.8 0 0 0-.8 2.1v3.2"/>',
  linkedin:'<path d="M5 9v10m0-14v.01M10 19V9m0 4a4 4 0 0 1 8 0v6"/><circle cx="5" cy="5" r=".75"/>',
  mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  whatsapp:'<path d="M20.5 11.5a8.5 8.5 0 0 1-12.3 7.6L4 20l1-4.1a8.5 8.5 0 1 1 15.5-4.4Z"/><path d="M9 8c-.8.2-1.1 1.4-.5 2.6 1 2 2.8 3.6 4.9 4.1 1 .2 1.8-.3 1.9-1l-1.9-1-1 .7c-1.2-.5-2.1-1.4-2.6-2.6l.6-.9L9.5 8Z"/>',
  code:'<path d="m7 6-5.5 6 5.5 6m10-12 5.5 6-5.5 6m-3.4-15-3.2 18"/>',
  search:'<circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 4.5 4.5"/>',
  file:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8m-8 4h6"/>'
};
document.querySelectorAll('[data-icon]').forEach(el => {
  const path = paths[el.dataset.icon];
  if (path) el.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + path + '</svg>');
});

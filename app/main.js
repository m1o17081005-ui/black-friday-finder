// A deal finder: the deals are in data.js, so the site needs no network
// to show them; each deal links out to its store.
//
//   #/            the board, with search, filters and sorting
//   #/deal/<id>   one deal, with its verdict and same-category picks
//
// window.__shotReady is false while a page renders and true once it is
// on screen, so a screenshot script knows when to capture.

import { deals } from './data.js';
import { dealPage, listPage, missing, percentOff, rows } from './views.js';

const app = document.getElementById('app');
const state = { q: '', category: 'All', store: 'All', minDiscount: 0, sort: 'discount' };

const categories = ['All', ...new Set(deals.map((d) => d.category))];
const stores = ['All', ...new Set(deals.map((d) => d.store))];

function options(list, current) {
  return list.map((v) => `<option value="${v}"${v === current ? ' selected' : ''}>${v}</option>`).join('');
}

function filtered() {
  const q = state.q.trim().toLowerCase();
  let out = deals.filter(
    (d) =>
      (state.category === 'All' || d.category === state.category) &&
      (state.store === 'All' || d.store === state.store) &&
      percentOff(d) >= state.minDiscount &&
      (q === '' || `${d.title} ${d.store} ${d.category} ${d.blurb}`.toLowerCase().includes(q)),
  );
  const by = {
    discount: (a, b) => percentOff(b) - percentOff(a) || a.price - b.price,
    'price-asc': (a, b) => a.price - b.price,
    'price-desc': (a, b) => b.price - a.price,
    save: (a, b) => b.was - b.price - (a.was - a.price),
  };
  return out.sort(by[state.sort]);
}

function meta() {
  return {
    count: deals.length,
    stores: stores.length - 1,
    real: deals.filter((d) => percentOff(d) >= 40).length,
    biggest: Math.max(...deals.map(percentOff)),
  };
}

function renderList() {
  const shown = filtered();
  app.innerHTML = listPage(shown, {
    q: state.q,
    minDiscount: state.minDiscount,
    sort: state.sort,
    categoryOptions: options(categories, state.category),
    storeOptions: options(stores, state.store),
  }, meta());
  const cards = app.querySelector('#cards');
  const count = app.querySelector('#count');
  const rerender = () => {
    const s = filtered();
    cards.innerHTML = rows(s);
    count.textContent = `${s.length} deal${s.length === 1 ? '' : 's'} shown`;
  };
  app.querySelector('#q').addEventListener('input', (e) => { state.q = e.target.value; rerender(); });
  app.querySelector('#category').addEventListener('change', (e) => { state.category = e.target.value; rerender(); });
  app.querySelector('#store').addEventListener('change', (e) => { state.store = e.target.value; rerender(); });
  app.querySelector('#discount').addEventListener('change', (e) => { state.minDiscount = Number(e.target.value); rerender(); });
  app.querySelector('#sort').addEventListener('change', (e) => { state.sort = e.target.value; rerender(); });
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : 'Not found'} | Black Friday Finder`;
    app.innerHTML = found ? dealPage(found, deals) : missing();
  } else {
    document.title = `Black Friday Finder — ${deals.length} checked deals`;
    renderList();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();

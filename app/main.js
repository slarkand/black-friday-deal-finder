// DealVerdict: a deal finder that runs from static files, no network.
// Routes (hash):
//   #/            the deal list, with search and filters
//   #/deal/<id>   one deal, with its verdict and cross-store comparison
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { deals, CHECKED_AT } from './data.js';
import { dealPage, listPage, notFound, dealRows, pctOff } from './views.js';

const app = document.getElementById('app');
const categories = [...new Set(deals.map((d) => d.category))].sort();
const stores = [...new Set(deals.map((d) => d.store))].sort();

const state = { q: '', cat: '', store: '', minoff: 0, sort: 'discount', lowsOnly: false };

function applyFilters() {
  const q = state.q.trim().toLowerCase();
  let out = deals.filter((d) => {
    if (q && !`${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)) return false;
    if (state.cat && d.category !== state.cat) return false;
    if (state.store && d.store !== state.store) return false;
    if (pctOff(d) < state.minoff) return false;
    if (state.lowsOnly && d.verdict !== 'true-low') return false;
    return true;
  });
  const by = {
    discount: (a, b) => pctOff(b) - pctOff(a),
    saving: (a, b) => b.was - b.price - (a.was - a.price),
    price: (a, b) => a.price - b.price,
    name: (a, b) => a.title.localeCompare(b.title),
  };
  out = out.slice().sort(by[state.sort] || by.discount);
  return out;
}

function stats() {
  const trueLows = deals.filter((d) => d.verdict === 'true-low').length;
  const maxOff = Math.max(...deals.map(pctOff));
  const maxSave = Math.max(...deals.map((d) => d.was - d.price));
  return { total: deals.length, trueLows, maxOff, maxSave, categories, stores, ...state };
}

function renderList() {
  document.title = 'DealVerdict — Black Friday & Cyber Monday deals, checked 27 Nov 2026';
  app.innerHTML = listPage(applyFilters(), stats());
  const count = document.getElementById('count');
  const results = document.getElementById('results');
  const refresh = () => {
    const shown = applyFilters();
    results.innerHTML = dealRows(shown);
    count.textContent = `${shown.length} of ${deals.length} deals · checked ${new Date(CHECKED_AT).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' })} UTC`;
  };
  const bind = (id, key, parse) => {
    const el = document.getElementById(id);
    el.addEventListener('input', () => {
      state[key] = parse ? parse(el.value) : el.value;
      refresh();
    });
    el.addEventListener('change', () => {
      state[key] = parse ? parse(el.value) : el.value;
      refresh();
    });
  };
  bind('q', 'q');
  bind('cat', 'cat');
  bind('store', 'store');
  bind('minoff', 'minoff', (v) => Number(v));
  bind('sort', 'sort');
  document.getElementById('lows').addEventListener('change', (e) => {
    state.lowsOnly = e.target.checked;
    refresh();
  });
  refresh();
}

function readHashParams() {
  const query = location.hash.split('?')[1] || '';
  const params = new URLSearchParams(query);
  state.q = params.get('q') || '';
  state.cat = params.get('cat') || '';
  state.store = params.get('store') || '';
  state.minoff = Number(params.get('minoff') || 0);
  state.sort = params.get('sort') || 'discount';
  state.lowsOnly = params.get('lows') === '1';
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const id = decodeURIComponent(match[1]);
    const found = deals.find((d) => d.id === id);
    if (found) {
      const siblings = deals.filter((d) => d.title === found.title);
      document.title = `${found.title} — ${found.store} | DealVerdict`;
      app.innerHTML = dealPage(found, siblings);
    } else {
      document.title = 'Not found | DealVerdict';
      app.innerHTML = notFound();
    }
  } else {
    readHashParams();
    renderList();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();

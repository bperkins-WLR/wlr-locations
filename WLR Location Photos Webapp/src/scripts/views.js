import { state } from './state.js';
import { showMap, stopMapTour } from './map.js';
import { renderTimeline } from './growth-chart.js';
import { renderOrg } from './org-chart.js';

// ══ VIEW SWITCHING ═════════════════════════════════════════
// Grid, Map, Growth and Org Chart share the page; only one is shown at a time.

export function setView(view) {
  if (view === 'map' && typeof L === 'undefined') {
    document.querySelector('#map .map-fallback')?.replaceChildren('Map failed to load — check your connection.');
  }
  state.currentView = view;
  document.querySelectorAll('.view-btn').forEach(b => b.classList.toggle('active', b.dataset.view === view));
  document.getElementById('grid').style.display      = view === 'grid' ? '' : 'none';
  document.getElementById('noResults').style.display = view === 'grid' ? '' : 'none';
  document.getElementById('mapWrap').classList.toggle('show', view === 'map');
  document.getElementById('timelineWrap').classList.toggle('show', view === 'timeline');
  document.getElementById('orgWrap').classList.toggle('show', view === 'org');
  if (view !== 'map') stopMapTour();
  if (view === 'map' && typeof maplibregl !== 'undefined') showMap();
  if (view === 'timeline') renderTimeline();
  if (view === 'org') renderOrg();
}

// Reached from the map popup's inline onclick, so app.js puts it on window.
export function showCardFromMap(num) {
  setView('grid');
  requestAnimationFrame(() => {
    const card = document.querySelector(`.card[data-num="${num}"]`);
    if (!card) return;
    card.scrollIntoView({ behavior: 'smooth', block: 'center' });
    card.classList.add('flash');
    setTimeout(() => card.classList.remove('flash'), 1700);
  });
}

export function initViewToggle() {
  document.getElementById('viewToggle').addEventListener('click', e => {
    const btn = e.target.closest('.view-btn');
    if (!btn || btn.dataset.view === state.currentView) return;
    setView(btn.dataset.view);
    if (btn.dataset.view === 'org') revealOrgTop();   // reading its position lays the chart out first
  });
}

/* Tapping Org Chart while scrolled down the page left the chart's top (the
   President & CEO box) hidden under the sticky header + filter bar. Bring the
   chart's top to just under the bar. Only on a tap: the auto-update restore
   calls setView itself and puts back the saved scroll position. */
function revealOrgTop() {
  const wrap = document.getElementById('orgWrap');
  const bar = document.querySelector('.controls');
  if (!wrap || !bar) return;
  const top = (parseFloat(getComputedStyle(bar).top) || 0) + bar.offsetHeight;
  const r = wrap.getBoundingClientRect();
  if (r.top < top || r.top > innerHeight * 0.6) {
    window.scrollTo({ top: Math.max(0, scrollY + r.top - top - 8) });
  }
}

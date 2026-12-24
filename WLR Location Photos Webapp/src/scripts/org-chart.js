import { locations } from '../data/locations.js';
import { MGMT } from '../data/team.js';
import { ORG } from '../data/org.js';
import { pad, esc } from './util.js';
import { getLocInfo, isListed } from './store.js';
import { state, matches } from './state.js';
import { openTeam } from './team-modal.js';

// ══ DM ORG CHART ═══════════════════════════════════════════
// Region → Managing Partner → District Manager → stores. Districts come from
// data/org.js; the stores in each are every open store whose team.js DM is
// that district's DM, so the chart follows the rosters with no second list.
// The brand, state and search controls narrow it like they narrow the grid.

const BRAND = { TLC:'tlc', TAS:'tas', TAR:'tar', TASE:'tase' };
const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;
const filtered = () => state.activeFilter !== 'ALL' || !!state.activeState || !!state.searchQuery;

function lmText(lm) {
  const names = (Array.isArray(lm) ? lm : [lm]).filter(Boolean);
  if (!names.length || names.every(n => n === 'Open')) return '<span class="org-open">Location Manager open</span>';
  return 'LM ' + names.filter(n => n !== 'Open').map(esc).join(' &amp; ');
}

function storeBtn(base) {
  const loc = { ...base, ...getLocInfo(base.num) };
  const m = MGMT[base.num] || {};
  return `<button type="button" class="org-store" data-num="${base.num}" aria-label="#${pad(loc.numOverride || loc.num)} ${esc(loc.name)}, show team">
    <span class="org-num org-num--${BRAND[loc.type] || 'tlc'}">#${pad(loc.numOverride || loc.num)}</span>
    <span class="org-store-text">
      <span class="org-store-name">${esc(loc.name)}</span>
      <span class="org-store-sub">${esc(loc.city)}, ${esc(loc.state)} · ${lmText(m.lm)}</span>
    </span>
  </button>`;
}

// A future store: no team to open yet, so a plain row rather than a button.
function comingRow(loc) {
  return `<div class="org-store org-store--soon" data-num="${loc.num}">
    <span class="org-num org-num--soon">#${pad(loc.num)}</span>
    <span class="org-store-text">
      <span class="org-store-name">${esc(loc.name)}</span>
      <span class="org-store-sub">${esc(loc.city)}, ${esc(loc.state)} · <span class="org-soon">${loc.target ? `Opening ${esc(loc.target)}` : 'Coming soon'}</span></span>
    </span>
  </div>`;
}

// Future stores have no roster, so searching a DM's name is matched here.
function comingFor(d) {
  const q = state.searchQuery.trim().toLowerCase();
  const dmHit = q && d.dm.replace(/"/g, '').toLowerCase().includes(q);
  return (d.coming || []).map(n => locations.find(l => l.num === n))
    .filter(l => l && !l.opened && !isListed(l))
    .filter(l => matches(l) || (dmHit
      && (state.activeFilter === 'ALL' || l.type === state.activeFilter)
      && (!state.activeState || l.state === state.activeState)));
}

function districtCard(d, stores, coming) {
  const hr = (d.hrbp || []).filter(Boolean);
  return `<article class="org-district">
    <div class="org-dm">
      <span class="org-code">District ${esc(d.code)}</span>
      <div class="org-dm-name">${esc(d.dm)}</div>
      <div class="org-dm-role">District Manager · ${plural(stores.length, 'location')}${coming.length ? ` · ${coming.length} coming soon` : ''}</div>
      ${hr.length ? `<div class="org-hr">HR Business Partner${hr.length > 1 ? 's' : ''}: ${hr.map(esc).join(', ')}</div>` : ''}
    </div>
    <div class="org-stores">${stores.map(storeBtn).join('')}${coming.map(comingRow).join('')}</div>
  </article>`;
}

export function renderOrg() {
  const wrap = document.getElementById('orgWrap');
  if (!wrap) return;
  const listed = locations.filter(isListed).sort((a, b) => a.num - b.num);
  const shown  = listed.filter(matches);
  const known  = new Set(ORG.regions.flatMap(r => r.districts.map(d => d.dm)));
  const isFiltered = filtered();

  let districtCount = 0, comingCount = 0;
  const regionsHtml = ORG.regions.map(r => {
    const cards = r.districts.map(d => {
      const all = listed.filter(l => MGMT[l.num]?.dm === d.dm);
      const stores = shown.filter(l => MGMT[l.num]?.dm === d.dm);
      const coming = comingFor(d);
      if (!stores.length && !coming.length && (isFiltered || !all.length)) return '';
      districtCount++;
      comingCount += coming.length;
      return districtCard(d, stores, coming);
    }).filter(Boolean);
    if (!cards.length) return '';
    return `<section class="org-region">
      <div class="org-region-head">
        <div class="org-region-name">${esc(r.name)}</div>
        <div class="org-region-brands">${esc(r.brands)}</div>
        ${r.mp ? `<div class="org-mp"><span>Managing Partner</span>${esc(r.mp)}</div>` : ''}
      </div>
      <div class="org-districts">${cards.join('')}</div>
    </section>`;
  }).join('');

  // A store whose DM isn't in org.js still shows, so a roster change can't
  // make it vanish from the chart without anyone noticing.
  const orphans = shown.filter(l => !known.has(MGMT[l.num]?.dm));
  const orphanHtml = orphans.length ? `<section class="org-region">
      <div class="org-region-head"><div class="org-region-name">Not yet in a district</div>
      <div class="org-region-brands">District Manager not on the chart</div></div>
      <div class="org-districts"><article class="org-district"><div class="org-stores">${orphans.map(storeBtn).join('')}</div></article></div>
    </section>` : '';

  // Leadership boxes, stacked above the regions with a stem between each.
  const topHtml = (ORG.top || []).filter(t => t?.name).map(t =>
    `<div class="org-exec"><span>${esc(t.title)}</span>${esc(t.name)}</div>`).join('');

  const body = regionsHtml + orphanHtml;
  wrap.innerHTML = `<div class="tl-head org-head">
      <h2>District Manager <span>Org Chart</span></h2>
      <div class="tl-stats">
        <div class="tl-stat"><span class="tl-num">${ORG.regions.length}</span><span class="tl-lab">Regions</span></div>
        <div class="tl-stat"><span class="tl-num">${ORG.regions.reduce((n, r) => n + r.districts.length, 0)}</span><span class="tl-lab">Districts</span></div>
        <div class="tl-stat"><span class="tl-num">${listed.length}</span><span class="tl-lab">Locations</span></div>
      </div>
      ${isFiltered ? `<div class="org-filter-note">Showing ${plural(shown.length, 'location')}${comingCount ? ` and ${comingCount} coming soon` : ''} in ${plural(districtCount, 'district')} that match the current filter</div>` : ''}
    </div>
    ${topHtml ? `<div class="org-top">${topHtml}</div>` : ''}
    ${body || '<div class="tl-empty">No locations match the current filter.</div>'}
    <div class="tl-foot">Tap an open location for its full team</div>`;

  wrap.querySelectorAll('.org-store').forEach(b =>
    b.addEventListener('click', () => openTeam(parseInt(b.dataset.num, 10))));
}

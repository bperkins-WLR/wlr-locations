import { AWARDS } from '../data/awards.js';
import { locations, COORDS } from '../data/locations.js';
import { TYPE_LOGO, LOC_LOGO } from '../data/brands.js';
import { ic } from '../lib/icons.js';
import { esc, nowET } from './util.js';
import { dirDest, dirUrls } from './directions.js';
import { toast } from './links.js';

// ══ AWARDS DAY ═════════════════════════════════════════════
// The year-end awards tour: a banner on the main page that opens the route.
// The panel matches the Awards Day app (wlr-awards-day.vercel.app): Day 1 /
// Day 2, a "next stop" card, shop logos, the drive from the stop before, Apple
// Maps and Waze for each stop, and a map of the day. Neither nav app takes a
// multi-stop route from a link, so on the day the panel follows the schedule:
// stops show done / here now / next, and the top card points where to drive.

const AWARDS_APP = 'https://wlr-awards-day.vercel.app';
const TYPE_NAME = { TLC: 'Lube Center', TAS: 'Auto Spa', TAR: 'Auto Repair', TASE: 'Auto Spa Express' };
const pad2 = n => String(n).padStart(2, '0');
const todayET = () => { const d = nowET(); return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`; };
const nowMins = () => { const d = nowET(); return d.getHours() * 60 + d.getMinutes(); };
const mins = hhmm => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };

// Winners come live from the Awards Day app, so this list updates as Brice
// adds photos there (no push needed here). Only names, awards and photo
// status are shown; nothing else from the awards app is used.
let WIN = null;
function loadWinners() {
  return fetch(`${AWARDS_APP}/data/winners.json`, { cache: 'no-store' })
    .then(r => (r.ok ? r.json() : null)).then(w => { if (w && Array.isArray(w.winners)) WIN = w; }).catch(() => {});
}
const winnersAt = num => (WIN ? WIN.winners.filter(w => +w.shop === +num) : []);
const gotPhoto = w => !!(w.status && w.status.photographed);
// Nominees (certificate only) come through as "… Nomination" awards.
const isNominee = w => / Nomination$/.test(w.award || '');
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
function winnerList(num, title) {
  const ws = winnersAt(num);
  if (!ws.length) return '';
  // Nominees get a certificate only; they're never photographed.
  const done = ws.filter(gotPhoto).length, noms = ws.filter(isNominee).length, wins = ws.length - noms;
  const counts = [wins ? `${plural(wins, 'winner')} · ${done} photographed` : '', noms ? `${plural(noms, 'nominee')} (certificate)` : ''].filter(Boolean).join(' · ');
  return `<div class="aw-wins">${title ? `<div class="aw-wins-t">${esc(title)}</div>` : ''}<div class="aw-wins-h">🏆 ${counts}</div><ul>${ws.map(w => {
    const p = gotPhoto(w) && w.photos && w.photos[0];
    const pic = p ? `<img src="${AWARDS_APP}/${encodeURI(p.replace(/^photos\//, 'thumbs/'))}" alt="" loading="lazy">` : `<span class="aw-wck">${isNominee(w) ? '📜' : '○'}</span>`;
    return `<li${gotPhoto(w) ? ' class="got"' : ''}><a href="${AWARDS_APP}/#${encodeURIComponent(w.id)}" target="_blank" rel="noopener">${pic}<span><b>${esc(w.name || 'Name TBD')}</b><span>${isNominee(w) ? `<em class="aw-nom">Nominee</em>${esc(w.award.replace(/ Nomination$/, ''))} · certificate, no photo` : esc(w.award)}</span></span>${gotPhoto(w) ? '<i>✓</i>' : ''}</a></li>`;
  }).join('')}</ul></div>`;
}
function lookingFor(stop) {
  const all = stop.nums.flatMap(winnersAt);
  const ws = all.filter(w => !isNominee(w) && !gotPhoto(w)), noms = all.filter(isNominee);
  return (ws.length ? `<div class="aw-look">🏆 Looking for: ${ws.map(w => esc(w.name || w.award)).join(', ')}</div>` : '') +
    (noms.length ? `<div class="aw-look">📜 Certificates: ${noms.map(w => esc(w.name || w.award)).join(', ')}</div>` : '');
}

function fmtTime(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  return `${(h % 12) || 12}:${pad2(m)} ${h < 12 ? 'AM' : 'PM'}`;
}
function fmtDay(iso, long) {
  const d = new Date(`${iso}T12:00:00`);
  return d.toLocaleDateString('en-US', long
    ? { weekday: 'long', month: 'long', day: 'numeric' }
    : { weekday: 'short', month: 'short', day: 'numeric' });
}
function fmtDur(m) { m = Math.round(m); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} hr${m % 60 ? ` ${m % 60} min` : ''}`; }

export function awardsActive() {
  const t = todayET();
  return t >= AWARDS.showFrom && t <= AWARDS.showUntil;
}

const locBy = n => locations.find(l => l.num === n);
// "Arundel Mills Lube Center", but "Frederick Auto Spa" (the name already says it).
const numTag = loc => loc.visit ? '' : ` #${loc.num}`;
function shopName(loc) {
  const t = TYPE_NAME[loc.type] || '';
  return t && !loc.name.toLowerCase().includes(t.toLowerCase()) ? `${loc.name} ${t}` : loc.name;
}
const logoOf = loc => LOC_LOGO[loc.num] || TYPE_LOGO[loc.type] || '';
const logoImg = (loc, cls = 'aw-logo') => loc.visit ? `<span class="${cls} aw-visitpin" aria-hidden="true">📍</span>` : logoOf(loc) ? `<img class="${cls}" src="${esc(logoOf(loc))}" alt="${esc(TYPE_NAME[loc.type] || '')} logo" loading="lazy">` : '';

// A stop as the panel shows it: its shops, label, and where to navigate (the
// first shop's address — a grouped stop shares one lot).
function stopInfo(stop) {
  // A site visit (stop.visit) isn't a WLR shop: no number, logo or winners.
  const locs = stop.visit ? [{ ...stop.visit, visit: true, type: '' }] : stop.nums.map(locBy).filter(Boolean);
  const first = locs[0];
  const label = locs.length > 1 ? `${stop.name || first.city} (${stop.nums.map(n => `#${n}`).join(', ')})` : `${shopName(first)}${numTag(first)}`;
  const short = locs.length > 1 ? (stop.name || first.city) : shopName(first);
  return { locs, first, label, short, dest: dirDest(first) };
}

function navButtons(dest) {
  const u = dirUrls(dest);
  return `<div class="aw-nav">
    <a class="aw-apple" href="${u.apple}" target="_blank" rel="noopener">${ic('map')}Apple Maps</a>
    <a class="aw-waze" href="${u.waze}" target="_blank" rel="noopener">${ic('pin')}Waze</a>
  </div>`;
}

/* Where each stop stands on its day: done, here (between arrival and
   departure), the next one, or nothing (another day, or not yet). */
function progress(day) {
  const status = day.stops.map(() => '');
  if (todayET() !== day.date) return { status, nextIdx: todayET() < day.date ? 0 : -1 };
  const now = nowMins();
  let nextIdx = -1;
  day.stops.forEach((s, i) => {
    if (now >= mins(s.leave)) status[i] = 'done';
    else if (now >= mins(s.arrive)) status[i] = 'here';
    else if (nextIdx < 0) { status[i] = 'next'; nextIdx = i; }
  });
  const here = status.indexOf('here');
  return { status, nextIdx: here >= 0 ? here : nextIdx };
}

function driveLine(d, from) {
  if (d == null) return '';
  return `<div class="aw-drive">🚗 ${d.min < 1 ? 'next door' : `${fmtDur(d.min)}${d.mi != null ? ` · ${Number(d.mi).toFixed(1)} mi` : ''}`} from ${esc(from)}</div>`;
}

function endRow(kind, day) {
  const c = AWARDS.corporate;
  const last = day.stops.length ? stopInfo(day.stops.at(-1)) : null;
  const drive = kind === 'return' && day.backDrive != null ? driveLine({ min: day.backDrive, mi: day.backMi }, last ? last.short : 'the last stop') : '';
  return `<li class="aw-stop aw-end">
    <div class="aw-pin">${kind === 'depart' ? '⌂' : ic('check')}</div>
    <div class="aw-card">
      ${drive}
      <div class="aw-time"><span>${kind === 'depart' ? 'Leave' : 'Back'} ${fmtTime(kind === 'depart' ? day.depart : day.return)}</span></div>
      <div class="aw-shop" style="grid-template-columns:1fr"><div><div class="aw-name">${esc(c.name)}</div>${c.addr ? `<div class="aw-addr">${esc(c.addr)}</div>` : ''}</div></div>
      ${kind === 'return' && c.addr ? navButtons(c.addr) : ''}
      ${kind === 'depart' ? winnerList(0, 'Corporate, MAP & Property Management') : ''}
    </div>
  </li>`;
}

function renderNext(day) {
  const { status, nextIdx } = progress(day);
  const onDay = todayET() === day.date;
  const c = AWARDS.corporate;
  if (nextIdx < 0) {
    if (onDay && c.addr) {
      return `<div class="aw-next"><div class="aw-next-top"><span class="aw-next-k">${esc(day.label)} · last stop done</span><span class="aw-pill">Head back</span></div>
        <div class="aw-srow"><div>${ic('check')}</div><div><div class="aw-lbl">Back to</div><div class="aw-what">${esc(c.name)}</div><div class="aw-when">Planned ${fmtTime(day.return)} · ${esc(c.addr)}</div></div></div>
        ${navButtons(c.addr)}</div>`;
    }
    return `<div class="aw-next"><div class="aw-next-top"><span class="aw-next-k">${esc(day.label)} · ${fmtDay(day.date, true)}</span><span class="aw-pill">Done</span></div></div>`;
  }
  const s = day.stops[nextIdx], info = stopInfo(s), here = status[nextIdx] === 'here';
  const kicker = onDay ? `${esc(day.label)} · stop ${nextIdx + 1} of ${day.stops.length}` : `${esc(day.label)} · ${fmtDay(day.date, true)}`;
  const pill = here ? '<span class="aw-pill yellow">Here now</span>' : onDay ? '<span class="aw-pill yellow">Next stop</span>' : '<span class="aw-pill">Not started</span>';
  const leaveRow = !onDay ? `<div class="aw-srow"><div><span style="font-size:24px;color:var(--aw-navy)">⌂</span></div><div><div class="aw-lbl">Leave</div><div class="aw-what">${esc(c.name)}</div><div class="aw-when">${fmtTime(day.depart)}</div></div></div>` : '';
  return `<div class="aw-next${here ? ' is-here' : ''}">
    <div class="aw-next-top"><span class="aw-next-k">${kicker}</span>${pill}</div>
    ${leaveRow}
    <div class="aw-srow"><div>${logoImg(info.first)}</div><div>
      <div class="aw-lbl">${here ? 'Here now' : onDay ? 'Next' : 'First'}</div>
      <div class="aw-what">${esc(info.label)}</div>
      <div class="aw-when">${fmtTime(s.arrive)} to ${fmtTime(s.leave)} · ${esc(info.first.addr || dirDest(info.first))}</div>
    </div></div>
    ${lookingFor(s)}
    ${navButtons(info.dest)}
  </div>`;
}

function renderDay(day) {
  const { status } = progress(day);
  const flags = { here: 'Here now', next: 'Next' };
  const rows = day.stops.map((s, i) => {
    const info = stopInfo(s);
    const from = i === 0 ? AWARDS.corporate.name : stopInfo(day.stops[i - 1]).short;
    const shops = info.locs.map(l => `<div class="aw-shop">${logoImg(l)}<div>
        <div class="aw-name">${esc(shopName(l))}${l.visit ? '' : ` <span>#${l.num}</span>`}</div>
        <div class="aw-addr">${esc(l.addr || dirDest(l))}</div></div></div>${l.visit ? '<div class="aw-look">📍 Site visit · no awards here</div>' : winnerList(l.num)}`).join('');
    return `<li class="aw-stop${status[i] ? ` is-${status[i]}` : ''}">
      <div class="aw-pin">${status[i] === 'done' ? ic('check') : i + 1}</div>
      <div class="aw-card">
        ${driveLine(s.drive != null ? { min: s.drive, mi: s.mi } : null, from)}
        <div class="aw-time"><span>${fmtTime(s.arrive)} to ${fmtTime(s.leave)}${info.locs.length > 1 ? ` · ${esc(s.name || info.first.city)}` : ''}</span>${flags[status[i]] ? `<span class="aw-flag">${flags[status[i]]}</span>` : ''}</div>
        ${shops}
        ${navButtons(info.dest)}
      </div>
    </li>`;
  }).join('');

  return `
    <ol class="aw-list">
      ${endRow('depart', day)}
      ${rows}
      ${endRow('return', day)}
    </ol>
    <div class="aw-foot">
      <button class="aw-copy" type="button" data-copy="${esc(day.date)}">${ic('copy')}Copy all addresses</button>
      <a class="aw-link" href="${AWARDS_APP}" target="_blank" rel="noopener">${ic('trophy')}Winners &amp; photos</a>
    </div>
    <p class="aw-note">Drive times are OpenStreetMap road times without traffic, with each arrival rounded up to the next 5 minutes and 15 minutes at each shop. Apple Maps and Waze open one stop at a time, so use the card at the top: on the day it moves to the next stop by itself as the schedule goes.</p>`;
}

/* ── Map of the day (MapLibre, already loaded for the gallery map) ── */
let map = null, mapMarkers = [];
const ll = c => [c[1], c[0]];               // [lat, lng] → MapLibre [lng, lat]
function stopCoords(stop) { return stop.visit ? stop.visit.coords : COORDS[stop.nums[0]]; }

function drawMap(day) {
  if (!window.maplibregl) return;
  const el = document.getElementById('awMap');
  if (!map) {
    map = new maplibregl.Map({
      container: el,
      style: 'https://basemaps.cartocdn.com/gl/positron-gl-style/style.json',
      attributionControl: { compact: true },
      cooperativeGestures: true,
    });
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-left');
  }
  const paint = () => {
    mapMarkers.forEach(m => m.remove()); mapMarkers = [];
    const { status, nextIdx } = progress(day);
    const corp = AWARDS.corporate.coords;
    const line = [];
    const bounds = new maplibregl.LngLatBounds();
    const pin = (html, cls, at, popup) => {
      const e = document.createElement('div'); e.className = `aw-mpin ${cls}`; e.innerHTML = html;
      const m = new maplibregl.Marker({ element: e }).setLngLat(at)
        .setPopup(new maplibregl.Popup({ closeButton: false, offset: 16, maxWidth: '240px' }).setHTML(popup)).addTo(map);
      mapMarkers.push(m); bounds.extend(at);
    };
    if (corp) {
      line.push(ll(corp));
      pin('⌂', 'home', ll(corp), `<b>${esc(AWARDS.corporate.name)}</b><br>${esc(AWARDS.corporate.addr || '')}<br>Leave ${fmtTime(day.depart)} · back ${fmtTime(day.return)}`);
    }
    day.stops.forEach((s, i) => {
      const c = stopCoords(s); if (!c) return;
      const info = stopInfo(s), u = dirUrls(info.dest);
      line.push(ll(c));
      const cls = status[i] === 'done' ? 'done' : i === nextIdx ? 'next' : '';
      pin(status[i] === 'done' ? '✓' : String(i + 1), cls, ll(c),
        `${fmtTime(s.arrive)} to ${fmtTime(s.leave)}<br><b>${info.locs.map(l => `${esc(shopName(l))}${numTag(l)}`).join('<br>')}</b><br><a href="${u.apple}" target="_blank" rel="noopener">Apple Maps</a> · <a href="${u.waze}" target="_blank" rel="noopener">Waze</a>`);
    });
    if (corp) line.push(ll(corp));

    // Real roads (public/awards-route.json, one line per leg; leg i ends at stop i and the
    // last leg ends back at Corporate). On the day: driven legs grey, the next leg yellow.
    // Without the file, fall back to dashed straight lines between the stops.
    const legs = routeLines && routeLines[day.date];
    let data;
    if (legs && legs.length === day.stops.length + 1) {
      const onDay = todayET() === day.date;
      const driven = i => i < day.stops.length && (status[i] === 'done' || status[i] === 'here');
      let nextLeg = -1;
      if (onDay) for (let i = 0; i < legs.length; i++) if (!driven(i)) { nextLeg = i; break; }
      data = { type: 'FeatureCollection', features: legs.map((coords, i) => ({
        type: 'Feature', properties: { state: onDay && driven(i) ? 'done' : i === nextLeg ? 'next' : 'todo' },
        geometry: { type: 'LineString', coordinates: coords },
      })) };
      legs.forEach(l => l.forEach(c => bounds.extend(c)));
    } else {
      data = { type: 'FeatureCollection', features: [{ type: 'Feature', properties: { state: 'straight' }, geometry: { type: 'LineString', coordinates: line } }] };
    }
    if (map.getSource('aw-route')) map.getSource('aw-route').setData(data);
    else {
      map.addSource('aw-route', { type: 'geojson', data });
      map.addLayer({ id: 'aw-route-casing', type: 'line', source: 'aw-route', filter: ['==', ['get', 'state'], 'next'],
        layout: { 'line-join': 'round', 'line-cap': 'round' }, paint: { 'line-color': '#0C4D8F', 'line-width': 8, 'line-opacity': 0.9 } });
      map.addLayer({ id: 'aw-route', type: 'line', source: 'aw-route', layout: { 'line-join': 'round', 'line-cap': 'round' }, paint: {
        'line-color': ['match', ['get', 'state'], 'done', '#9AA8BA', 'next', '#FADC00', '#0C4D8F'],
        'line-width': ['match', ['get', 'state'], 'next', 5, 'straight', 3, 4],
        'line-opacity': ['match', ['get', 'state'], 'straight', 0.7, 0.85],
      } });
      // Straight-line fallback stays dashed.
      map.addLayer({ id: 'aw-route-dash', type: 'line', source: 'aw-route', filter: ['==', ['get', 'state'], 'straight'],
        paint: { 'line-color': '#F2F6FB', 'line-width': 3, 'line-dasharray': [2, 2] } });
    }
    // Keep the pins above the route lines (markers are HTML, so they already are).
    if (!bounds.isEmpty()) map.fitBounds(bounds, { padding: 36, maxZoom: 13, duration: 0 });
    map.resize();
  };
  const go = () => { if (map.isStyleLoaded()) paint(); else map.once('load', paint); };
  if (routeLines === null) {
    routeLines = false; // loading
    fetch('awards-route.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : null)
      .then(j => { routeLines = j || {}; }).catch(() => { routeLines = {}; }).then(go);
  } else go();
}
let routeLines = null;

let current = 0, mapOpen = false;

function showDay(i, keepScroll) {
  current = i;
  const day = AWARDS.days[i];
  document.querySelectorAll('.aw-tab').forEach((t, j) => t.setAttribute('aria-selected', String(j === i)));
  document.getElementById('awNext').innerHTML = renderNext(day);
  document.getElementById('awDayinfo').innerHTML = `<span>Leave ${esc(AWARDS.corporate.name)} ${fmtTime(day.depart)}</span><span>${day.stops.length} stops · back ${fmtTime(day.return)}</span>`;
  document.getElementById('awBody').innerHTML = renderDay(day);
  if (mapOpen) drawMap(day);
  if (!keepScroll) document.getElementById('awScroll').scrollTop = 0;
}

// The day to open on: today's if it is a tour day, else the next one ahead.
function defaultDay() {
  const t = todayET();
  const i = AWARDS.days.findIndex(d => d.date >= t);
  return i < 0 ? AWARDS.days.length - 1 : i;
}

export function openAwards() {
  document.getElementById('awOverlay').classList.add('open');
  document.body.style.overflow = 'hidden';
  showDay(defaultDay());
  loadWinners().then(() => showDay(current, true));
}

export function closeAwards() {
  const o = document.getElementById('awOverlay');
  if (!o?.classList.contains('open')) return;
  o.classList.remove('open');
  document.body.style.overflow = '';
}

function copyAddresses(date) {
  const day = AWARDS.days.find(d => d.date === date);
  const lines = day.stops.map((s, i) => {
    const info = stopInfo(s);
    return `${i + 1}. ${info.label} (${fmtTime(s.arrive)}): ${[...new Set(info.locs.map(dirDest))].join(' / ')}`;
  });
  const text = `${AWARDS.title} ${day.label}, ${fmtDay(day.date, true)}\nLeave ${AWARDS.corporate.name} ${fmtTime(day.depart)}\n${lines.join('\n')}\nBack ${fmtTime(day.return)}`;
  navigator.clipboard?.writeText(text).then(() => toast('Addresses copied'), () => window.prompt('Copy the route', text));
}

export function initAwards() {
  const banner = document.getElementById('awBanner');
  if (!banner || !awardsActive()) return;

  const first = AWARDS.days[0].date, last = AWARDS.days.at(-1).date;
  const year = first.slice(0, 4);
  document.getElementById('awBannerTitle').textContent = AWARDS.title;
  document.getElementById('awBannerSub').textContent =
    `${fmtDay(first)}${last !== first ? ` & ${fmtDay(last)}` : ''} · Route, drive times & map`;
  document.getElementById('awTitle').textContent = `${AWARDS.title} ${year}`;
  banner.hidden = false;
  banner.addEventListener('click', openAwards);

  document.getElementById('awTabs').innerHTML = AWARDS.days.map((d, i) =>
    `<button class="aw-tab" type="button" role="tab" data-i="${i}"><b>${esc(d.label)}</b>${fmtDay(d.date)} · ${d.stops.length} stops</button>`).join('');
  document.getElementById('awTabs').addEventListener('click', e => {
    const t = e.target.closest('.aw-tab'); if (t) showDay(+t.dataset.i);
  });
  document.getElementById('awBody').addEventListener('click', e => {
    const c = e.target.closest('.aw-copy'); if (c) copyAddresses(c.dataset.copy);
  });
  document.getElementById('awMapBtn').addEventListener('click', e => {
    mapOpen = !mapOpen;
    document.getElementById('awMap').hidden = !mapOpen;
    e.currentTarget.setAttribute('aria-expanded', String(mapOpen));
    e.currentTarget.textContent = mapOpen ? 'Hide map' : '🗺️ Show map of this day';
    if (mapOpen) drawMap(AWARDS.days[current]);
  });
  document.getElementById('awClose').addEventListener('click', closeAwards);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeAwards(); });

  // Keep "Here now / Next" current while the panel sits open on the day.
  setInterval(() => {
    if (document.getElementById('awOverlay').classList.contains('open')) loadWinners().then(() => showDay(current, true));
  }, 60 * 1000);
}

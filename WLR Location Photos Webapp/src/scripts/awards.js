import { AWARDS } from '../data/awards.js';
import { locations } from '../data/locations.js';
import { ic } from '../lib/icons.js';
import { esc, nowET } from './util.js';
import { dirDest, dirUrls } from './directions.js';
import { toast } from './links.js';

// ══ AWARDS DAY ═════════════════════════════════════════════
// The year-end awards tour: a banner on the main page that opens the route,
// one tab per day, each stop with Apple Maps and Waze buttons. Neither app
// takes a multi-stop route from a link, so the panel follows the day instead:
// on the day it marks stops done / here now / next, and "Next stop" always
// points at where to drive to now.

const TYPE_SHORT = { TLC: 'TLC', TAS: 'TAS', TAR: 'TAR', TASE: 'TASE' };
const pad2 = n => String(n).padStart(2, '0');
const todayET = () => { const d = nowET(); return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`; };
const nowMins = () => { const d = nowET(); return d.getHours() * 60 + d.getMinutes(); };
const mins = hhmm => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };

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

export function awardsActive() {
  const t = todayET();
  return t >= AWARDS.showFrom && t <= AWARDS.showUntil;
}

// A stop as the panel shows it: label, the addresses it covers, and where to
// navigate (the first location's address — a grouped stop shares one lot).
function stopInfo(stop) {
  const locs = stop.nums.map(n => locations.find(l => l.num === n)).filter(Boolean);
  const first = locs[0];
  const numbers = stop.nums.map(n => `#${n}`);
  const label = locs.length > 1
    ? `${stop.name || first.city} ${numbers.slice(0, -1).join(', ')} & ${numbers.at(-1)}`
    : `${first.name}`;
  const tag = locs.length > 1 ? '' : `${TYPE_SHORT[first.type]} #${first.num}`;
  const addrs = [...new Set(locs.map(dirDest))];
  return { label, tag, addrs, dest: dirDest(first) };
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

function endRow(kind, time) {
  const c = AWARDS.corporate;
  return `<li class="aw-stop aw-end">
    <div class="aw-num">${ic(kind === 'depart' ? 'arrow-right' : 'check')}</div>
    <div class="aw-card">
      <div class="aw-row1"><span class="aw-name">${kind === 'depart' ? 'Depart' : 'Back at'} ${esc(c.name)}</span>
        <span class="aw-time">${fmtTime(time)}</span></div>
      ${c.addr ? `<div class="aw-addr">${esc(c.addr)}</div>${kind === 'return' ? navButtons(c.addr) : ''}` : ''}
    </div>
  </li>`;
}

function renderDay(day) {
  const { status, nextIdx } = progress(day);
  const flags = { here: 'Here now', next: 'Next' };
  const next = nextIdx >= 0 ? stopInfo(day.stops[nextIdx]) : null;
  const nextStop = nextIdx >= 0 ? day.stops[nextIdx] : null;

  const nextCard = next ? `
    <div class="aw-next">
      <div class="aw-next-k">${status[nextIdx] === 'here' ? 'Here now' : todayET() === day.date ? 'Next stop' : 'First stop'}</div>
      <div class="aw-next-name">${esc(next.label)}${next.tag ? ` <small>${next.tag}</small>` : ''}</div>
      <div class="aw-next-meta">${fmtTime(nextStop.arrive)} – ${fmtTime(nextStop.leave)} · ${esc(next.addrs[0])}</div>
      ${navButtons(next.dest)}
    </div>`
    // Last stop done: point the way home instead.
    : todayET() === day.date && AWARDS.corporate.addr ? `
    <div class="aw-next">
      <div class="aw-next-k">Last stop done</div>
      <div class="aw-next-name">Head back to ${esc(AWARDS.corporate.name)}</div>
      <div class="aw-next-meta">Back by ${fmtTime(day.return)} · ${esc(AWARDS.corporate.addr)}</div>
      ${navButtons(AWARDS.corporate.addr)}
    </div>` : '';

  const rows = day.stops.map((s, i) => {
    const info = stopInfo(s);
    return `<li class="aw-stop${status[i] ? ` is-${status[i]}` : ''}">
      <div class="aw-num">${status[i] === 'done' ? ic('check') : i + 1}</div>
      <div class="aw-card">
        <div class="aw-row1">
          <span class="aw-name">${info.tag ? `<small>${info.tag}</small>` : ''}${esc(info.label)}${flags[status[i]] ? `<span class="aw-flag">${flags[status[i]]}</span>` : ''}</span>
          <span class="aw-time">${fmtTime(s.arrive)} – ${fmtTime(s.leave)}</span>
        </div>
        ${info.addrs.map(a => `<div class="aw-addr">${esc(a)}</div>`).join('')}
        ${navButtons(info.dest)}
      </div>
    </li>`;
  }).join('');

  return `
    <div class="aw-summary">
      <span><b>${fmtDay(day.date, true)}</b></span>
      <span>Depart ${esc(AWARDS.corporate.name)} <b>${fmtTime(day.depart)}</b></span>
      <span><b>${day.stops.length}</b> stops</span>
      <span>Back <b>${fmtTime(day.return)}</b></span>
    </div>
    ${nextCard}
    <ol class="aw-list">
      ${endRow('depart', day.depart)}
      ${rows}
      ${endRow('return', day.return)}
    </ol>
    <button class="aw-copy" type="button" data-copy="${esc(day.date)}">${ic('copy')}Copy all addresses</button>
    <p class="aw-note">Apple Maps and Waze open one stop at a time, so use <b>Next stop</b> at the top: on the day it moves along by itself as the schedule goes.</p>`;
}

let current = 0;

function showDay(i) {
  current = i;
  document.querySelectorAll('.aw-tab').forEach((t, j) => t.setAttribute('aria-selected', String(j === i)));
  const body = document.getElementById('awBody');
  body.innerHTML = renderDay(AWARDS.days[i]);
  body.scrollTop = 0;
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
    return `${i + 1}. ${info.tag ? info.tag + ' ' : ''}${info.label} (${fmtTime(s.arrive)}): ${info.addrs.join(' / ')}`;
  });
  const text = `${AWARDS.title} ${day.label}, ${fmtDay(day.date, true)}\n${lines.join('\n')}`;
  navigator.clipboard?.writeText(text).then(() => toast('Addresses copied'), () => window.prompt('Copy the route', text));
}

export function initAwards() {
  const banner = document.getElementById('awBanner');
  if (!banner || !awardsActive()) return;

  const first = AWARDS.days[0].date, last = AWARDS.days.at(-1).date;
  document.getElementById('awBannerTitle').textContent = AWARDS.title;
  document.getElementById('awBannerSub').textContent =
    `${fmtDay(first)}${last !== first ? ` & ${fmtDay(last)}` : ''} · Route & directions`;
  banner.hidden = false;
  banner.addEventListener('click', openAwards);

  document.getElementById('awTabs').innerHTML = AWARDS.days.map((d, i) =>
    `<button class="aw-tab" type="button" role="tab" data-i="${i}"><b>${esc(d.label)}</b><span>${fmtDay(d.date)}</span></button>`).join('');
  document.getElementById('awTabs').addEventListener('click', e => {
    const t = e.target.closest('.aw-tab'); if (t) showDay(+t.dataset.i);
  });
  document.getElementById('awBody').addEventListener('click', e => {
    const c = e.target.closest('.aw-copy'); if (c) copyAddresses(c.dataset.copy);
  });
  document.getElementById('awClose').addEventListener('click', closeAwards);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeAwards(); });

  // Keep "Here now / Next" current while the panel sits open on the day.
  setInterval(() => {
    if (document.getElementById('awOverlay').classList.contains('open')) {
      const y = document.getElementById('awBody').scrollTop;
      showDay(current);
      document.getElementById('awBody').scrollTop = y;
    }
  }, 60 * 1000);
}

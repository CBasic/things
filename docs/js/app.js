/* HHN35 — app.js */
'use strict';

// ── COUNTDOWN ─────────────────────────────────────────────────────────────────
function initCountdown(openingISO, closingISO) {
  const openingMs = new Date(openingISO).getTime();
  const closingMs = new Date(closingISO).getTime();
  const msg       = document.getElementById('cd-message');
  const dEl       = document.getElementById('cd-days');
  const hEl       = document.getElementById('cd-hours');
  const mEl       = document.getElementById('cd-minutes');
  const sEl       = document.getElementById('cd-seconds');

  function pad(n) { return String(n).padStart(2, '0'); }

  function tick() {
    const now  = Date.now();
    const diff = openingMs - now;

    if (diff > 0) {
      // Pre-event
      const days = Math.floor(diff / 86400000);
      const hrs  = Math.floor((diff % 86400000) / 3600000);
      const min  = Math.floor((diff % 3600000) / 60000);
      const sec  = Math.floor((diff % 60000) / 1000);
      dEl.textContent = days;
      hEl.textContent = pad(hrs);
      mEl.textContent = pad(min);
      sEl.textContent = pad(sec);
      msg.textContent = 'Until Opening Night · August 28, 2026 · 6:30 PM ET';
    } else if (now < closingMs) {
      // Event is live
      const remaining = closingMs - now;
      const days = Math.floor(remaining / 86400000);
      const hrs  = Math.floor((remaining % 86400000) / 3600000);
      const min  = Math.floor((remaining % 3600000) / 60000);
      const sec  = Math.floor((remaining % 60000) / 1000);
      dEl.textContent = days;
      hEl.textContent = pad(hrs);
      mEl.textContent = pad(min);
      sEl.textContent = pad(sec);
      msg.textContent = '🎃 Halloween Horror Nights 35 Is Happening Now · Until Nov 1, 2026';
    } else {
      // Post-event
      dEl.textContent = '0';
      hEl.textContent = '00';
      mEl.textContent = '00';
      sEl.textContent = '00';
      msg.textContent = 'Halloween Horror Nights 35 has ended. See you at HHN 36!';
      clearInterval(timer);
    }
  }

  tick();
  const timer = setInterval(tick, 1000);
}

// ── TICKETS ───────────────────────────────────────────────────────────────────
function renderTickets(tickets) {
  const grid = document.getElementById('ticket-grid');
  if (!grid) return;

  const tagClass = {
    'Recommended':   'tag-recommended',
    'VIP':           'tag-vip',
    'Limited Dates': 'tag-limited',
    'New for 2026':  'tag-new',
    'Daytime':       'tag-daytime',
  };

  grid.innerHTML = tickets.map(t => {
    const tagHtml = t.tag
      ? `<span class="ticket-tag ${tagClass[t.tag] || 'tag-update'}">${t.tag}</span>`
      : '';
    const featuresHtml = t.features.map(f => `<li>${f}</li>`).join('');
    return `
      <div class="ticket-card ${t.featured ? 'featured' : ''}">
        <div class="ticket-header">
          <div class="ticket-name">${t.name}</div>
          ${tagHtml}
        </div>
        <div>
          <div class="ticket-price">${t.priceDisplay}</div>
          <div class="ticket-per">${t.per}</div>
        </div>
        <p class="ticket-desc">${t.description}</p>
        <ul class="ticket-features">${featuresHtml}</ul>
        <a href="${t.url}" target="_blank" rel="noopener" class="ticket-cta">View Details →</a>
      </div>`;
  }).join('');
}

// ── CALENDAR ─────────────────────────────────────────────────────────────────
function renderCalendar(eventNights) {
  const grid = document.getElementById('cal-grid');
  const note = document.getElementById('cal-note');
  if (!grid) return;

  const confirmed  = new Set(eventNights.confirmed || []);
  const estimated  = new Set(eventNights.estimated || []);

  // Special overrides (keyed by date string)
  const specials = {
    '2026-08-27': 'premium',
    '2026-08-28': 'opening',
    '2026-10-19': 'premium',
    '2026-10-31': 'halloween',
    '2026-11-01': 'closing',
  };

  const MONTHS = [
    { year: 2026, month: 7,  name: 'August' },
    { year: 2026, month: 8,  name: 'September' },
    { year: 2026, month: 9,  name: 'October' },
    { year: 2026, month: 10, name: 'November' },
  ];

  const DOW_LABELS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

  function dateStr(year, month, day) {
    return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  }

  function dayClass(ds) {
    if (specials[ds]) return `cal-day--event cal-day--${specials[ds]}`;
    if (confirmed.has(ds))  return 'cal-day--event cal-day--confirmed';
    if (estimated.has(ds))  return 'cal-day--event cal-day--estimated';
    return '';
  }

  grid.innerHTML = MONTHS.map(({ year, month, name }) => {
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDow    = new Date(year, month, 1).getDay(); // 0=Sun

    const dowHtml  = DOW_LABELS.map(d => `<div class="cal-dow">${d}</div>`).join('');
    // Empty cells before first day
    const empties  = Array(firstDow).fill('<div class="cal-day"></div>').join('');
    const daysHtml = Array.from({ length: daysInMonth }, (_, i) => {
      const day = i + 1;
      const ds  = dateStr(year, month, day);
      const cls = dayClass(ds);
      return `<div class="cal-day ${cls}" title="${ds}">${day}</div>`;
    }).join('');

    return `
      <div class="cal-month">
        <div class="cal-month-header">
          <div class="cal-month-name">${name}</div>
          <div class="cal-month-year">${year}</div>
        </div>
        <div class="cal-dow-row">${dowHtml}</div>
        <div class="cal-days">${empties}${daysHtml}</div>
      </div>`;
  }).join('');

  if (note && eventNights.note) {
    note.textContent = eventNights.note;
  }
}

// ── KEY DATES ─────────────────────────────────────────────────────────────────
function renderKeyDates(keyDates) {
  const list = document.getElementById('key-dates-list');
  if (!list) return;

  const MONTH_NAMES = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

  list.innerHTML = keyDates.map(kd => {
    const d     = new Date(kd.date + 'T12:00:00Z');
    const month = MONTH_NAMES[d.getUTCMonth()];
    const day   = d.getUTCDate();
    const year  = d.getUTCFullYear();
    return `
      <div class="date-item date-item--${kd.type}">
        <div class="date-stamp">
          <div class="date-month">${month}</div>
          <div class="date-day-num">${day}</div>
          <div class="date-year">${year}</div>
        </div>
        <div>
          <div class="date-label">${kd.label}</div>
          <p class="date-desc">${kd.description}</p>
        </div>
      </div>`;
  }).join('');
}

// ── ANNOUNCEMENTS ─────────────────────────────────────────────────────────────
function renderAnnouncements(announcements) {
  const list = document.getElementById('announce-list');
  if (!list) return;

  const MONTH_NAMES = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

  const badgeClass = {
    official: 'badge-official',
    house:    'badge-house',
    dates:    'badge-dates',
    update:   'badge-update',
  };

  list.innerHTML = announcements.map(a => {
    const d     = new Date(a.date + 'T12:00:00Z');
    const dateF = `${MONTH_NAMES[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
    const badge = badgeClass[a.type] || 'badge-update';
    const srcHtml = a.url
      ? `<a href="${a.url}" target="_blank" rel="noopener">${a.source}</a>`
      : a.source;
    return `
      <div class="announce-card">
        <div class="announce-meta">
          <span class="announce-badge ${badge}">${a.typeLabel}</span>
          <span class="announce-date">${dateF}</span>
        </div>
        <div>
          <div class="announce-title">${a.title}</div>
          <p class="announce-body">${a.body}</p>
          <p class="announce-source">Source: ${srcHtml}</p>
        </div>
      </div>`;
  }).join('');
}

// ── NAV TOGGLE ────────────────────────────────────────────────────────────────
function initNavToggle() {
  const btn = document.getElementById('nav-toggle');
  const nav = document.getElementById('main-nav');
  if (!btn || !nav) return;

  btn.addEventListener('click', () => {
    nav.classList.toggle('open');
    btn.setAttribute('aria-expanded', nav.classList.contains('open'));
  });

  // Close on nav link click (mobile)
  nav.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      nav.classList.remove('open');
      btn.setAttribute('aria-expanded', 'false');
    });
  });
}

// ── INIT ─────────────────────────────────────────────────────────────────────
async function init() {
  try {
    const res  = await fetch('data/hhn35.json');
    const data = await res.json();

    initCountdown(data.event.openingTimeISO, data.event.closingTimeISO);
    renderTickets(data.tickets);
    renderCalendar(data.eventNights);
    renderKeyDates(data.keyDates);
    renderAnnouncements(data.announcements);
    initNavToggle();
  } catch (err) {
    console.error('Failed to load HHN35 data:', err);
  }
}

document.addEventListener('DOMContentLoaded', init);

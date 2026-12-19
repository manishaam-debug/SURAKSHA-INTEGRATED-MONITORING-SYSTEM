/* SURAKSHA – An Integrated Monitoring System
   Every reading in this application is SIMULATED. No hardware is connected. */
(function () {
'use strict';

const KEY = 'suraksha_state_v1', TICK_MS = 5000, MAX_READINGS = 1500, POINTS = 30;
const SEV = ['Normal', 'Warning', 'Critical'];

/* Parameter definitions. Limits are illustrative and editable in Alert Management. */
const PARAMS = {
  ph:    { label: 'pH level', unit: '', dec: 2, base: 7.4, noise: 0.12, lim: { wLo: 6.5, wHi: 8.5, cLo: 6, cHi: 9 } },
  turb:  { label: 'Turbidity', unit: 'NTU', dec: 1, base: 2.5, noise: 0.5, lim: { wHi: 5, cHi: 10 } },
  wtemp: { label: 'Water temperature', unit: '°C', dec: 1, base: 24, noise: 0.5, lim: { wHi: 30, cHi: 35 } },
  o2:    { label: 'Oxygen (O2)', unit: '%', dec: 1, base: 20.9, noise: 0.12, lim: { wLo: 20.5, wHi: 22, cLo: 19.5, cHi: 23.5 } },
  h2s:   { label: 'Hydrogen sulfide (H2S)', unit: 'ppm', dec: 1, base: 0.3, noise: 0.15, lim: { wHi: 1, cHi: 10 } },
  ch4:   { label: 'Methane (CH4)', unit: '%LEL', dec: 1, base: 2, noise: 0.6, lim: { wHi: 10, cHi: 20 } },
  mtemp: { label: 'Environmental temperature', unit: '°C', dec: 1, base: 27, noise: 0.6, lim: { wHi: 35, cHi: 45 } }
};
const ASSETS = [
  { id: 'T-01', name: 'Water Tank T-01', type: 'water', loc: 'Zone A (illustrative)', params: ['ph', 'turb', 'wtemp'] },
  { id: 'T-02', name: 'Water Tank T-02', type: 'water', loc: 'Zone B (illustrative)', params: ['ph', 'turb', 'wtemp'] },
  { id: 'M-01', name: 'Manhole M-01', type: 'manhole', loc: 'Sewer line 1 (illustrative)', params: ['o2', 'h2s', 'ch4', 'mtemp'] },
  { id: 'M-02', name: 'Manhole M-02', type: 'manhole', loc: 'Sewer line 2 (illustrative)', params: ['o2', 'h2s', 'ch4', 'mtemp'] }
];
const TITLES = { dashboard: 'Dashboard', water: 'Water Monitoring', manhole: 'Manhole Safety', alerts: 'Alert Management', history: 'Monitoring History', reports: 'Reports' };
const ICONS = {
  dashboard: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>',
  water: '<path d="M12 2.7l5.7 5.6a8 8 0 1 1-11.4 0z"/>',
  manhole: '<path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
  alerts: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0"/>',
  history: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  reports: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h8"/>'
};
const DISCLAIMER = 'This is a software demonstration prototype, not a certified gas detection or confined-space safety instrument. Never use simulated readings to authorise manhole entry. Follow approved confined-space safety procedures and certified monitoring protocols.';

let state, view = 'dashboard', timer = null, charts = [], histFilter = 'ALL';
const $ = id => document.getElementById(id);
const fmtTime = t => new Date(t).toLocaleString();
const clockTime = t => new Date(t).toLocaleTimeString();
const fmt = (p, v) => v.toFixed(PARAMS[p].dec) + (PARAMS[p].unit ? ' ' + PARAMS[p].unit : '');

/* ---------- State & persistence ---------- */
function freshState() {
  state = { cur: {}, limits: {}, readings: [], alerts: [], alertSeq: 0, updated: null };
  Object.keys(PARAMS).forEach(p => { state.limits[p] = Object.assign({}, PARAMS[p].lim); });
  ASSETS.forEach(a => { state.cur[a.id] = {}; a.params.forEach(p => { state.cur[a.id][p] = PARAMS[p].base; }); });
  // Back-fill a short quiet history so charts are populated on first load.
  for (let i = 12; i > 0; i--) tick(Date.now() - i * TICK_MS, { quiet: true });
  return state;
}
function loadState() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && s.cur && s.limits && Array.isArray(s.readings) && Array.isArray(s.alerts)) return s;
  } catch (e) { console.warn('SURAKSHA: could not read saved data, starting fresh.', e); }
  return null;
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); }
  catch (e) { console.warn('SURAKSHA: LocalStorage unavailable or full.', e); }
}

/* ---------- Simulation ---------- */
function statusOf(p, v) {
  const l = state.limits[p];
  if ((l.cLo != null && v < l.cLo) || (l.cHi != null && v > l.cHi)) return 2;
  if ((l.wLo != null && v < l.wLo) || (l.wHi != null && v > l.wHi)) return 1;
  return 0;
}
function nextValue(p, prev, allowSpike) {
  const d = PARAMS[p], l = state.limits[p];
  if (allowSpike && Math.random() < 0.06) {          // occasional excursion so alerts can be demonstrated
    const goHigh = l.wHi != null && (l.wLo == null || Math.random() < 0.5);
    const over = 0.1 + Math.random() * 1.3;
    const v = goHigh ? l.wHi + ((l.cHi != null ? l.cHi : l.wHi * 1.3) - l.wHi) * over
                     : l.wLo - (l.wLo - (l.cLo != null ? l.cLo : l.wLo * 0.8)) * over;
    return Math.max(0, +v.toFixed(d.dec));
  }
  const v = prev + (d.base - prev) * 0.4 + (Math.random() - 0.5) * 2 * d.noise;  // mean-reverting random walk
  return Math.max(0, +v.toFixed(d.dec));
}
function tick(time, opts) {
  opts = opts || {};
  const stamp = new Date(time || Date.now()).toISOString();
  ASSETS.forEach(a => a.params.forEach(p => {
    const forced = opts.force && opts.force.asset === a.id && opts.force.param === p;
    const v = forced ? opts.force.value : nextValue(p, state.cur[a.id][p], !opts.quiet && !opts.force);
    state.cur[a.id][p] = v;
    const s = statusOf(p, v);
    state.readings.push({ t: stamp, asset: a.id, param: p, value: v, status: s });
    handleAlert(a.id, p, v, s, stamp);
  }));
  if (state.readings.length > MAX_READINGS) state.readings.splice(0, state.readings.length - MAX_READINGS);
  state.updated = stamp;
  save();
}
/* One active alert per asset+parameter; it escalates but never duplicates, and resolves when readings normalise. */
function handleAlert(asset, p, v, s, t) {
  const key = asset + '|' + p, open = state.alerts.find(x => x.key === key && !x.resolvedAt);
  if (s === 0) { if (open) open.resolvedAt = t; return; }
  if (open) {
    if (s > open.severity) { open.severity = s; open.value = v; open.acknowledged = false; }
    return;
  }
  state.alerts.push({ id: 'A' + (++state.alertSeq), key, asset, param: p, severity: s, value: v, time: t, acknowledged: false, resolvedAt: null });
}
function demoAlert() {
  const a = ASSETS[Math.floor(Math.random() * ASSETS.length)];
  const p = a.params[Math.floor(Math.random() * a.params.length)], l = state.limits[p];
  const value = l.cHi != null ? +(l.cHi * 1.15 + 0.5).toFixed(PARAMS[p].dec) : +(l.cLo * 0.9).toFixed(PARAMS[p].dec);
  tick(Date.now(), { force: { asset: a.id, param: p, value } });
  refresh();
}
const activeAlerts = () => state.alerts.filter(a => !a.resolvedAt);
const assetStatus = a => Math.max(0, ...a.params.map(p => statusOf(p, state.cur[a.id][p])));
const limText = p => {
  const l = state.limits[p], out = [];
  if (l.wLo != null || l.wHi != null) out.push('Warn ' + (l.wLo != null ? '<' + l.wLo : '') + (l.wLo != null && l.wHi != null ? ' / ' : '') + (l.wHi != null ? '>' + l.wHi : ''));
  if (l.cLo != null || l.cHi != null) out.push('Crit ' + (l.cLo != null ? '<' + l.cLo : '') + (l.cLo != null && l.cHi != null ? ' / ' : '') + (l.cHi != null ? '>' + l.cHi : ''));
  return out.join(' | ');
};

/* ---------- Shared rendering ---------- */
function assetCard(a) {
  const st = assetStatus(a);
  return `<article class="card asset s${st}"><header><div><h3>${a.name}</h3><small>${a.loc}</small></div><span class="pill s${st}">${SEV[st]}</span></header>
  <div class="params">${a.params.map(p => { const v = state.cur[a.id][p], s = statusOf(p, v);
    return `<div class="param s${s}"><span>${PARAMS[p].label}</span><b>${fmt(p, v)}</b><small class="muted">${limText(p)}</small></div>`; }).join('')}</div>
  <footer>Simulated reading, ${clockTime(state.updated)}</footer></article>`;
}
function alertRows(list, withAck) {
  if (!list.length) return '<tr><td colspan="7" class="muted">No alerts recorded yet. Use "Demo alert" to generate one.</td></tr>';
  return list.map(a => `<tr><td><span class="pill s${a.severity}">${SEV[a.severity]}</span></td><td>${a.asset}</td><td>${PARAMS[a.param].label}</td>
    <td>${fmt(a.param, a.value)}</td><td>${fmtTime(a.time)}</td><td>${a.resolvedAt ? 'Resolved ' + clockTime(a.resolvedAt) : 'Active'}</td>
    <td>${a.acknowledged ? 'Acknowledged' : (withAck ? `<button class="btn sm" data-ack="${a.id}">Acknowledge</button>` : 'Pending')}</td></tr>`).join('');
}
const alertTable = (list, withAck) => `<div class="tw"><table><thead><tr><th>Severity</th><th>Asset</th><th>Parameter</th><th>Reading (simulated)</th><th>Raised</th><th>State</th><th>Acknowledgement</th></tr></thead><tbody>${alertRows(list, withAck)}</tbody></table></div>`;
const chartBoxes = params => `<div class="grid">${params.map(p => `<div class="card chartbox"><h4>${PARAMS[p].label}${PARAMS[p].unit ? ' (' + PARAMS[p].unit + ')' : ''}, simulated</h4><div class="cv"><canvas data-param="${p}"></canvas></div></div>`).join('')}</div>`;

/* ---------- Views ---------- */
const VIEWS = {
  dashboard() {
    const worst = Math.max(...ASSETS.map(assetStatus)), safe = ASSETS.filter(a => assetStatus(a) === 0).length;
    const overall = ['All systems normal', 'Attention required', 'Critical condition'][worst];
    const latest = state.alerts.slice(-5).reverse();
    return `<div class="grid stats">
      <div class="stat"><b>${ASSETS.filter(a => a.type === 'water').length}</b><span>Water tanks monitored</span></div>
      <div class="stat"><b>${ASSETS.filter(a => a.type === 'manhole').length}</b><span>Manholes monitored</span></div>
      <div class="stat"><b>${safe}</b><span>Safe assets</span></div>
      <div class="stat"><b>${ASSETS.length - safe}</b><span>Assets needing attention</span></div>
      <div class="stat"><b>${activeAlerts().length}</b><span>Active alerts</span></div>
      <div class="stat"><span class="pill s${worst}">${overall}</span><br><span>Overall infrastructure status</span></div></div>
      <div class="grid">${ASSETS.map(assetCard).join('')}</div>
      <div class="card"><h3>Latest alerts</h3>${alertTable(latest, false)}</div>`;
  },
  water() {
    return `<div class="note">Reference ranges are illustrative and editable. pH, turbidity and temperature alone do not establish that water is safe to drink.</div>
      <div class="grid" id="cards"></div>${chartBoxes(['ph', 'turb', 'wtemp'])}`;
  },
  manhole() {
    return `<div class="disclaimer" role="alert">${DISCLAIMER}</div><div class="grid" id="cards"></div>${chartBoxes(['o2', 'h2s', 'ch4', 'mtemp'])}`;
  },
  alerts() {
    const rows = Object.keys(PARAMS).map(p => { const l = state.limits[p];
      return `<tr><td>${PARAMS[p].label}</td>${['wLo', 'wHi', 'cLo', 'cHi'].map(k => `<td><input type="number" step="any" data-lim="${p}.${k}" value="${l[k] == null ? '' : l[k]}" aria-label="${PARAMS[p].label} ${k}"></td>`).join('')}</tr>`; }).join('');
    return `<div class="row"><button class="btn" id="btnAckAll">Acknowledge all</button></div><div id="alertTables"></div>
      <div class="card"><h3>Configurable thresholds (illustrative)</h3><p class="muted">Warning low / high and critical low / high. Leave blank for none.</p>
      <div class="tw"><table><thead><tr><th>Parameter</th><th>Warn low</th><th>Warn high</th><th>Crit low</th><th>Crit high</th></tr></thead><tbody>${rows}</tbody></table></div>
      <div class="row" style="margin-top:12px"><button class="btn" id="btnSaveLim">Save thresholds</button><button class="btn ghost" id="btnDefLim">Restore defaults</button><span id="limMsg" class="muted"></span></div></div>`;
  },
  history() {
    return `<div class="row"><label>Asset <select id="histAsset"><option value="ALL">All assets</option>${ASSETS.map(a => `<option value="${a.id}"${histFilter === a.id ? ' selected' : ''}>${a.id}</option>`).join('')}</select></label>
      <button class="btn" id="btnCsvR">Export readings CSV</button><button class="btn" id="btnCsvA">Export alerts CSV</button></div><div id="histBody"></div>`;
  },
  reports() {
    const total = state.readings.length, bad = state.readings.filter(r => r.status > 0).length, worst = Math.max(...ASSETS.map(assetStatus));
    const perAsset = ASSETS.map(a => { const rs = state.readings.filter(r => r.asset === a.id);
      return `<tr><td>${a.name}</td><td>${rs.length}</td><td>${rs.filter(r => r.status > 0).length}</td><td><span class="pill s${assetStatus(a)}">${SEV[assetStatus(a)]}</span></td></tr>`; }).join('');
    return `<div class="note">Report generated from simulated data only. It does not represent real-world measurements.</div>
      <div class="grid stats"><div class="stat"><b>${total}</b><span>Total readings recorded</span></div><div class="stat"><b>${state.alerts.length}</b><span>Total alerts generated</span></div>
      <div class="stat"><b>${total - bad}</b><span>Normal readings</span></div><div class="stat"><b>${bad}</b><span>Abnormal readings</span></div>
      <div class="stat"><b>${ASSETS.length}</b><span>Monitored assets</span></div><div class="stat"><span class="pill s${worst}">${['Normal', 'Attention required', 'Critical'][worst]}</span><br><span>Current system status</span></div></div>
      <div class="card"><h3>Per-asset summary</h3><div class="tw"><table><thead><tr><th>Asset</th><th>Readings</th><th>Abnormal</th><th>Status</th></tr></thead><tbody>${perAsset}</tbody></table></div></div>
      <div class="row" style="margin-top:14px"><button class="btn" id="btnCsvR">Export readings CSV</button><button class="btn" id="btnCsvA">Export alerts CSV</button></div>`;
  }
};
function historyBody() {
  const rs = state.readings.filter(r => histFilter === 'ALL' || r.asset === histFilter).slice(-100).reverse();
  return `<div class="card"><h3>Latest ${rs.length} readings (simulated)</h3><div class="tw"><table><thead><tr><th>Timestamp</th><th>Asset</th><th>Parameter</th><th>Value</th><th>Status</th></tr></thead><tbody>
    ${rs.map(r => `<tr><td>${fmtTime(r.t)}</td><td>${r.asset}</td><td>${PARAMS[r.param].label}</td><td>${fmt(r.param, r.value)}</td><td><span class="pill s${r.status}">${SEV[r.status]}</span></td></tr>`).join('')}</tbody></table></div></div>
    <div class="card" style="margin-top:14px"><h3>Alert records</h3>${alertTable(state.alerts.slice().reverse(), false)}</div>`;
}

/* ---------- Charts ---------- */
function buildCharts() {
  if (typeof Chart === 'undefined') {
    document.querySelectorAll('.cv').forEach(b => { b.innerHTML = '<p class="muted">Charts need Chart.js from the CDN, which requires an internet connection. Readings still appear in the cards and history.</p>'; });
    return;
  }
  const colours = ['#22d3ee', '#2dd4bf'];
  document.querySelectorAll('canvas[data-param]').forEach(cv => {
    const p = cv.dataset.param, assets = ASSETS.filter(a => a.params.includes(p));
    const c = new Chart(cv, { type: 'line',
      data: { labels: [], datasets: assets.map((a, i) => ({ label: a.id, data: [], borderColor: colours[i], backgroundColor: 'transparent', tension: 0.35, pointRadius: 2 })) },
      options: { animation: false, responsive: true, maintainAspectRatio: false,
        scales: { x: { ticks: { color: '#8196b4', maxTicksLimit: 6 }, grid: { color: '#1d3357' } }, y: { ticks: { color: '#8196b4' }, grid: { color: '#1d3357' } } },
        plugins: { legend: { labels: { color: '#c9d6ea' } } } } });
    c.sParam = p; charts.push(c);
  });
  updateCharts();
}
function updateCharts() {
  charts.forEach(c => {
    const assets = ASSETS.filter(a => a.params.includes(c.sParam));
    const series = assets.map(a => state.readings.filter(r => r.asset === a.id && r.param === c.sParam).slice(-POINTS));
    c.data.labels = series[0].map(r => clockTime(r.t));
    c.data.datasets.forEach((d, i) => { d.data = series[i].map(r => r.value); });
    c.update('none');
  });
}

/* ---------- Page refresh ---------- */
function renderView() {
  charts.forEach(c => c.destroy()); charts = [];
  $('title').textContent = TITLES[view];
  document.querySelectorAll('#nav button').forEach(b => b.classList.toggle('on', b.dataset.view === view));
  $('view').innerHTML = VIEWS[view]();
  fillDynamic();
  if (view === 'water' || view === 'manhole') buildCharts();
}
function fillDynamic() {
  if (view === 'water' || view === 'manhole') $('cards').innerHTML = ASSETS.filter(a => a.type === view).map(assetCard).join('');
  if (view === 'alerts') $('alertTables').innerHTML = `<div class="card" style="margin-bottom:14px"><h3>Active alerts</h3>${alertTable(activeAlerts().slice().reverse(), true)}</div><div class="card" style="margin-bottom:14px"><h3>Alert history</h3>${alertTable(state.alerts.slice().reverse(), true)}</div>`;
  if (view === 'history') $('histBody').innerHTML = historyBody();
}
function renderBanner() {
  const pending = activeAlerts().filter(a => !a.acknowledged).sort((x, y) => y.severity - x.severity || y.time.localeCompare(x.time));
  const b = $('banner');
  if (!pending.length) { b.hidden = true; return; }
  const a = pending[0];
  b.hidden = false; b.className = 'banner s' + a.severity;
  b.innerHTML = `<span>${a.severity === 2 ? 'EMERGENCY ALERT' : 'WARNING'}: ${a.asset}, ${PARAMS[a.param].label} at ${fmt(a.param, a.value)} (simulated)${pending.length > 1 ? ' and ' + (pending.length - 1) + ' more' : ''}</span><button class="btn sm" data-ack="${a.id}">Acknowledge</button>`;
}
function refresh() {
  $('stamp').textContent = 'Last updated ' + fmtTime(state.updated) + ' (simulated data)';
  renderBanner();
  if (view === 'dashboard' || view === 'reports') { $('view').innerHTML = VIEWS[view](); return; }
  fillDynamic();
  if (charts.length) updateCharts();
}

/* ---------- CSV export ---------- */
function downloadCsv(rows, name) {
  const esc = v => '"' + String(v).replace(/"/g, '""') + '"';
  const blob = new Blob(['\ufeff' + rows.map(r => r.map(esc).join(',')).join('\r\n')], { type: 'text/csv' });
  const url = URL.createObjectURL(blob), a = document.createElement('a');
  a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 500);
}
const exportReadings = () => downloadCsv([['Timestamp', 'Asset', 'Parameter', 'Value', 'Unit', 'Status', 'Data source']]
  .concat(state.readings.map(r => [r.t, r.asset, PARAMS[r.param].label, r.value, PARAMS[r.param].unit, SEV[r.status], 'SIMULATED'])), 'suraksha_readings.csv');
const exportAlerts = () => downloadCsv([['Alert ID', 'Raised', 'Asset', 'Parameter', 'Severity', 'Reading', 'Acknowledged', 'Resolved', 'Data source']]
  .concat(state.alerts.map(a => [a.id, a.time, a.asset, PARAMS[a.param].label, SEV[a.severity], a.value, a.acknowledged ? 'Yes' : 'No', a.resolvedAt || 'Active', 'SIMULATED'])), 'suraksha_alerts.csv');

/* ---------- Controls & events ---------- */
function startTimer() { clearInterval(timer); timer = setInterval(() => { tick(); refresh(); }, TICK_MS); $('btnPause').textContent = 'Pause'; }
function stopTimer() { clearInterval(timer); timer = null; $('btnPause').textContent = 'Resume'; }
function saveLimits() {
  const next = {};
  Object.keys(PARAMS).forEach(p => { next[p] = {}; });
  let ok = true;
  document.querySelectorAll('[data-lim]').forEach(i => {
    const [p, k] = i.dataset.lim.split('.'); const v = i.value.trim();
    if (v !== '' && isNaN(Number(v))) ok = false;
    next[p][k] = v === '' ? null : Number(v);
  });
  $('limMsg').textContent = ok ? 'Thresholds saved.' : 'Enter numbers only.';
  if (ok) { state.limits = next; save(); }
}
document.addEventListener('click', e => {
  const t = e.target.closest('button'); if (!t) return;
  if (t.dataset.view) { view = t.dataset.view; renderView(); return; }
  if (t.dataset.ack) { const a = state.alerts.find(x => x.id === t.dataset.ack); if (a) a.acknowledged = true; save(); renderBanner(); fillDynamic(); return; }
  switch (t.id) {
    case 'btnPause': timer ? stopTimer() : startTimer(); break;
    case 'btnDemo': demoAlert(); break;
    case 'btnReset': if (confirm('Reset the simulation and clear all stored readings and alerts?')) { localStorage.removeItem(KEY); freshState(); save(); renderView(); refresh(); } break;
    case 'btnAckAll': state.alerts.forEach(a => { a.acknowledged = true; }); save(); renderBanner(); fillDynamic(); break;
    case 'btnSaveLim': saveLimits(); break;
    case 'btnDefLim': Object.keys(PARAMS).forEach(p => { state.limits[p] = Object.assign({}, PARAMS[p].lim); }); save(); renderView(); $('limMsg').textContent = 'Defaults restored.'; break;
    case 'btnCsvR': exportReadings(); break;
    case 'btnCsvA': exportAlerts(); break;
  }
});
document.addEventListener('change', e => { if (e.target.id === 'histAsset') { histFilter = e.target.value; fillDynamic(); } });

/* ---------- Start ---------- */
$('nav').innerHTML = Object.keys(TITLES).map(v => `<button data-view="${v}"><svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[v]}</svg>${TITLES[v]}</button>`).join('');
state = loadState() || freshState();
if (!state.updated) state.updated = new Date().toISOString();
setInterval(() => { $('clock').textContent = new Date().toLocaleTimeString(); }, 1000);
$('clock').textContent = new Date().toLocaleTimeString();
renderView(); refresh(); startTimer();
})();

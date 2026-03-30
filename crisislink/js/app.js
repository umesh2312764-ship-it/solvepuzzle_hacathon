// ============================================================
// CRISISLINK — APP ROUTER & GLOBAL STATE v1.1 (IST clock + live sim)
// ============================================================

const AppState = {
  currentPortal: 'beneficiary',
  currentLang: 'en',
  currentVolunteer: null,  // set after CL_DATA loads
  sosActive: false,
  offlineMode: false,
  trainingModal: { open: false, moduleId: null, card: 0, quizActive: false, quizScore: 0, answered: [] },
  supportModal: { open: false, messages: [] },
  newRequest: { type: 'food', lang: 'en', text: '', privacyShield: false, people: 1, vuln: [] },
  portalInitialized: {},

  save() {
    try {
      localStorage.setItem('cl_state', JSON.stringify({
        currentPortal: this.currentPortal,
        currentLang: this.currentLang,
        offlineMode: this.offlineMode,
        requests: CL_DATA.requests,
        donations: CL_DATA.donations
      }));
    } catch(e) {}
  },
  load() {
    try {
      const saved = JSON.parse(localStorage.getItem('cl_state') || '{}');
      if (saved.currentLang) this.currentLang = saved.currentLang;
      if (saved.offlineMode) this.offlineMode = saved.offlineMode;
    } catch(e) {}
  }
};

// ─── IST LIVE CLOCK ───
function updateISTClock() {
  const now = new Date();
  // IST = UTC+5:30
  const istOffset = 5.5 * 60 * 60 * 1000;
  const utc = now.getTime() + now.getTimezoneOffset() * 60000;
  const istDate = new Date(utc + istOffset);

  const H = String(istDate.getHours()).padStart(2, '0');
  const M = String(istDate.getMinutes()).padStart(2, '0');
  const S = String(istDate.getSeconds()).padStart(2, '0');
  const timeStr = H + ':' + M + ':' + S;

  const days  = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const dayName = days[istDate.getDay()];
  const dateStr = dayName + ', ' + String(istDate.getDate()).padStart(2,'0') + ' ' + months[istDate.getMonth()] + ' ' + istDate.getFullYear();

  const tEl = document.getElementById('ist-time');
  const dEl = document.getElementById('ist-date');
  if (tEl) tEl.textContent = timeStr;
  if (dEl) dEl.textContent = dateStr + ' IST';
}

// ─── ROUTER ───
function navigateTo(portal) {
  document.querySelectorAll('.portal').forEach(function(p) { p.classList.remove('active'); });
  document.querySelectorAll('.nav-tab').forEach(function(t) { t.classList.remove('active'); });

  const el = document.getElementById('portal-' + portal);
  if (el) {
    el.classList.add('active');
    AppState.currentPortal = portal;
    AppState.save();
    setTimeout(function() { initPortal(portal); }, 60);

    // Invalidate Leaflet maps after tab becomes visible
    setTimeout(function() {
      try {
        if (portal === 'volunteer' && typeof volMap !== 'undefined' && volMap) {
          volMap.invalidateSize(true);
        }
        if (portal === 'ngo' && typeof ngoMap !== 'undefined' && ngoMap) {
          ngoMap.invalidateSize(true);
        }
      } catch(e) {}
    }, 350);
  }
  const tab = document.querySelector('.nav-tab[data-portal="' + portal + '"]');
  if (tab) tab.classList.add('active');
}

function initPortal(portal) {
  switch(portal) {
    case 'beneficiary':   initBeneficiary();   break;
    case 'volunteer':     initVolunteer();      break;
    case 'ngo':           initNGO();            break;
    case 'intelligence':  initIntelligence();   break;
  }
}

// ─── LIVE NAV STATS TICKER ───
function startLiveStats() {
  setInterval(function() {
    var reqs = document.getElementById('stat-requests');
    var dels = document.getElementById('stat-deliveries');
    if (Math.random() > 0.65) {
      CL_DATA.stats.totalRequests += Math.floor(Math.random() * 2);
      if (reqs) reqs.textContent = CL_DATA.stats.totalRequests;
    }
    if (Math.random() > 0.75) {
      CL_DATA.stats.deliveriesCompleted += 1;
      CL_DATA.stats.deliveriesToday += 1;
      if (dels) dels.textContent = CL_DATA.stats.deliveriesCompleted;
    }
  }, 5000);
}

// ─── LIVE VOLUNTEER ACTIVITY SIMULATION ───
var _volActivityNames = ['Rahul Kumar', 'Priya Sharma', 'Arjun Mehta', 'Fatima Khan'];
var _volActivityMsgs = [
  ['📦 {name} picked up food packets for REQ-002', 'success'],
  ['✅ {name} completed delivery — beneficiary confirmed', 'success'],
  ['🏥 {name} reached medical site — assisting now', 'info'],
  ['💧 {name} delivered 200L water to Chembur camp', 'success'],
  ['🛣️ {name} rerouted — avoiding waterlogging on Sion Rd', 'warning'],
  ['📱 {name} checking in from field — 3 km from destination', 'info'],
  ['🔄 {name} returning to depot for second load', 'info'],
  ['🔴 {name} fatigue check — offered 15-min rest', 'warning']
];

function startVolunteerActivitySim() {
  // Simulate volunteer activity toasts every 12–20 seconds
  function tick() {
    var delay = 12000 + Math.floor(Math.random() * 8000);
    setTimeout(function() {
      var v = CL_DATA.volunteers[Math.floor(Math.random() * CL_DATA.volunteers.length)];
      var entry = _volActivityMsgs[Math.floor(Math.random() * _volActivityMsgs.length)];
      var msg = entry[0].replace('{name}', v.name);
      var type = entry[1];
      showToast(msg, type, type === 'success' ? '✅' : type === 'warning' ? '⚠️' : 'ℹ️');

      // Subtly update volunteer position (drift ~20m)
      v.location.lat += (Math.random() - 0.5) * 0.0003;
      v.location.lng += (Math.random() - 0.5) * 0.0003;

      // Occasionally complete a mission
      if (Math.random() > 0.7 && v.missionsToday < v.maxPerDay) {
        v.missionsToday++;
        v.reputationPoints += 50;
        CL_DATA.stats.deliveriesCompleted++;
        var dels = document.getElementById('stat-deliveries');
        if (dels) dels.textContent = CL_DATA.stats.deliveriesCompleted;
        // Refresh volunteer panel if open
        if (AppState.currentPortal === 'volunteer') {
          try { renderVolunteerHeader(); } catch(e) {}
          try { renderMissionBoard(); } catch(e) {}
        }
        if (AppState.currentPortal === 'intelligence') {
          try { renderStrengthManager(); } catch(e) {}
        }
      }

      tick(); // re-schedule
    }, delay);
  }
  tick();
}

// ─── TOAST NOTIFICATIONS ───
function showToast(msg, type, icon) {
  type = type || 'info';
  icon = icon || 'ℹ️';

  // Persist to notification store
  if (typeof NotifStore !== 'undefined') {
    NotifStore.add(msg, type, icon);
  }

  var container = document.getElementById('toast-container');
  if (!container) return;
  var toast = document.createElement('div');
  toast.className = 'toast ' + type;
  toast.innerHTML = '<span class="toast-icon">' + icon + '</span><span>' + msg + '</span>';
  container.appendChild(toast);
  setTimeout(function() {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(10px)';
    setTimeout(function() { if (toast.parentNode) toast.remove(); }, 400);
  }, 4000);
}

// ─── MODAL HELPERS ───
function openModal(id) {
  var el = document.getElementById(id);
  if (el) { el.classList.add('open'); document.body.style.overflow = 'hidden'; }
}
function closeModal(id) {
  var el = document.getElementById(id);
  if (el) { el.classList.remove('open'); document.body.style.overflow = ''; }
}

// ─── INNER TAB SWITCH ───
function switchTab(containerId, tabId) {
  var container = document.getElementById(containerId);
  if (!container) return;
  container.querySelectorAll('.tab-btn').forEach(function(b) {
    b.classList.toggle('active', b.dataset.tab === tabId);
  });
  container.querySelectorAll('.tab-panel').forEach(function(p) {
    p.classList.toggle('active', p.id === tabId);
  });
}

// ─── SCORE CIRCLE SVG ───
function buildScoreCircle(value, max, color, label) {
  var r = 34, cx = 40, cy = 40, circ = 2 * Math.PI * r;
  var pct = Math.min(value / max, 1);
  var dash = pct * circ;
  return '<div class="score-circle">' +
    '<svg width="80" height="80" viewBox="0 0 80 80">' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" stroke="rgba(255,255,255,0.06)" stroke-width="6" fill="none"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" stroke="' + color + '" stroke-width="6" fill="none"' +
        ' stroke-dasharray="' + dash + ' ' + circ + '" stroke-linecap="round" style="transition:stroke-dasharray 1s ease"/>' +
    '</svg>' +
    '<div class="score-circle-text">' + value + '<small>' + label + '</small></div>' +
  '</div>';
}

// ─── CONFIDENCE DOTS ───
function buildConfidenceDots(sources, confidence) {
  var colors = { high: 'active', medium: 'partial', low: '' };
  var cls = colors[confidence] || '';
  var dots = '';
  for (var i = 0; i < 3; i++) {
    dots += '<div class="confidence-dot ' + (i < sources ? cls : '') + '"></div>';
  }
  var labels = { high: '✅ High Confidence', medium: '⚠️ Medium', low: '🔴 Low — needs more sources' };
  var labelColors = { high: 'var(--success)', medium: 'var(--warning)', low: 'var(--danger)' };
  return '<div class="confidence-meter">' +
    '<div class="confidence-dots">' + dots + '</div>' +
    '<span class="confidence-label" style="color:' + (labelColors[confidence] || 'var(--text-muted)') + '">' + (labels[confidence] || '') + '</span>' +
  '</div>';
}

// ─── PRIORITY BADGE ───
function priorityBadge(priority) {
  var map = {
    critical:  '<span class="badge badge-critical badge-dot">Critical</span>',
    urgent:    '<span class="badge badge-urgent badge-dot">Urgent</span>',
    important: '<span class="badge badge-important badge-dot">Important</span>',
    normal:    '<span class="badge badge-normal badge-dot">Normal</span>'
  };
  return map[priority] || map.normal;
}

// ─── TYPE ICON ───
function typeIcon(type) {
  var icons = { medical: '🏥', food: '🍱', shelter: '🏠', water: '💧', rescue: '🚨', logistics: '📦' };
  return icons[type] || '📋';
}

// ─── FORMAT CURRENCY ───
function formatINR(amount) {
  if (amount >= 100000) return '₹' + (amount / 100000).toFixed(1) + 'L';
  if (amount >= 1000)   return '₹' + (amount / 1000).toFixed(1) + 'K';
  return '₹' + amount;
}

// ─── OFFLINE MODE TOGGLE ───
function toggleOfflineMode(on) {
  AppState.offlineMode = on;
  AppState.save();
  var banner = document.getElementById('offline-banner');
  if (banner) banner.classList.toggle('hidden', !on);
  var toggle = document.getElementById('offline-toggle');
  if (toggle) toggle.checked = on;
  showToast(
    on ? '📴 Offline Mode Active — SMS fallback engaged' : '📶 Back Online — syncing data',
    on ? 'warning' : 'success',
    on ? '📴' : '📶'
  );
}

// ─── INIT APP ───
document.addEventListener('DOMContentLoaded', function() {
  AppState.currentVolunteer = CL_DATA.volunteers[0];
  AppState.load();

  // Wire nav tabs
  document.querySelectorAll('.nav-tab').forEach(function(tab) {
    tab.addEventListener('click', function() { navigateTo(tab.dataset.portal); });
  });

  // Clock — start immediately & update every second
  updateISTClock();
  setInterval(updateISTClock, 1000);

  // Start with beneficiary portal
  navigateTo('beneficiary');
  startLiveStats();
  startVolunteerActivitySim();

  // Create offline banner
  var offlineBanner = document.createElement('div');
  offlineBanner.id = 'offline-banner';
  offlineBanner.className = 'hidden';
  offlineBanner.style.cssText = 'position:fixed;top:64px;left:0;right:0;background:rgba(243,156,18,0.9);color:white;text-align:center;padding:8px;font-size:13px;font-weight:600;z-index:999;backdrop-filter:blur(8px)';
  offlineBanner.textContent = '📴 OFFLINE MODE — SMS-only fallback active.';
  document.body.appendChild(offlineBanner);

  // Staggered alert simulations (IST context)
  setTimeout(function() { showToast('🚨 Fraud alert: Duplicate IVR request from 70XXXXX123', 'danger', '🚨'); }, 14000);
  setTimeout(function() { showToast('🔮 AI: Disease outbreak risk rising to 90% in Zone B', 'warning', '🔮'); }, 28000);
  setTimeout(function() { showToast('📦 Stock alert: ORS sachets at 18% — reorder now', 'warning', '📦'); }, 42000);
  setTimeout(function() { showToast('✅ DON-003: ₹75,000 received from Azim Premji Foundation', 'success', '💰'); }, 60000);
});

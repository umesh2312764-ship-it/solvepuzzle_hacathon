// ============================================================
// CRISISLINK — NGO COMMAND CENTER v1.1 (fixed)
// Shared radar, fraud detection, donor portal, fleet+inventory
// ============================================================

let ngoMap = null;

function initNGO() {
  renderNGOStats();
  renderFraudAlerts();
  renderDonorPortal();
  renderFleetInventory();
  renderCollabThread();
  setTimeout(function() { initNGOMap(); }, 300);
}

function renderNGOStats() {
  var el = document.getElementById('ngo-stats');
  if (!el) return;
  var s = CL_DATA.stats;
  el.innerHTML =
    '<div class="card stat-card orange">' +
      '<div class="stat-icon">📋</div>' +
      '<div class="stat-value">' + s.totalRequests + '</div>' +
      '<div class="stat-label">Total Requests</div>' +
      '<div class="stat-delta up">↑ ' + s.requestsToday + ' today</div>' +
    '</div>' +
    '<div class="card stat-card green">' +
      '<div class="stat-icon">✅</div>' +
      '<div class="stat-value">' + s.deliveriesCompleted + '</div>' +
      '<div class="stat-label">Deliveries Done</div>' +
      '<div class="stat-delta up">↑ ' + Math.round(s.deliveriesCompleted/s.totalRequests*100) + '% rate</div>' +
    '</div>' +
    '<div class="card stat-card danger">' +
      '<div class="stat-icon">🚨</div>' +
      '<div class="stat-value">' + s.flaggedFraud + '</div>' +
      '<div class="stat-label">Fraud Flagged</div>' +
      '<div class="stat-delta up">' + s.fraudPrevented + ' prevented</div>' +
    '</div>' +
    '<div class="card stat-card purple">' +
      '<div class="stat-icon">🤝</div>' +
      '<div class="stat-value">' + s.ngosCoordinating + '</div>' +
      '<div class="stat-label">NGOs Active</div>' +
      '<div class="stat-delta up">' + s.zonesActive + ' zones covered</div>' +
    '</div>';
}

function renderFraudAlerts() {
  var el = document.getElementById('ngo-fraud');
  if (!el) return;
  var html = '';
  CL_DATA.fraudAlerts.forEach(function(alert) {
    var typeIcon = alert.type === 'duplicate' ? '👯' : alert.type === 'anomaly' ? '📊' : '📍';
    var statusBadge = alert.status === 'resolved_legitimate'
      ? '<span class="badge badge-success text-xs">✅ Resolved Legit</span>'
      : '<span class="badge badge-warning text-xs">⏳ Under Review</span>';
    var reqBadges = alert.requestIds.map(function(id) { return '<span class="badge badge-info text-xs">' + id + '</span>'; }).join('');
    var actionBtns = alert.status !== 'resolved_legitimate'
      ? '<div style="margin-top:8px;display:flex;flex-direction:column;gap:4px">' +
          '<button class="btn btn-danger btn-sm" onclick="event.stopPropagation();blockFraud(\'' + alert.id + '\')">🚫 Block</button>' +
          '<button class="btn btn-success btn-sm" onclick="event.stopPropagation();approveFraud(\'' + alert.id + '\')">✅ Allow</button>' +
        '</div>'
      : '';
    html += '<div class="alert-item ' + alert.severity + '" onclick="reviewFraud(\'' + alert.id + '\')">' +
      '<div class="alert-icon">' + typeIcon + '</div>' +
      '<div class="alert-body">' +
        '<div class="alert-title">' + alert.title + '</div>' +
        '<div class="alert-desc">' + alert.desc + '</div>' +
        '<div style="margin-top:6px;display:flex;gap:6px;align-items:center;flex-wrap:wrap">' + reqBadges + statusBadge + '</div>' +
      '</div>' +
      '<div style="text-align:right;flex-shrink:0">' +
        '<div class="alert-time">' + alert.flaggedAt + '</div>' +
        actionBtns +
      '</div>' +
    '</div>';
  });
  el.innerHTML = html;
}

function reviewFraud(id) {
  var a = CL_DATA.fraudAlerts.find(function(x) { return x.id === id; });
  if (a) showToast('Reviewing ' + a.type + ' alert from phone ' + a.phone, 'warning', '🔍');
}
function blockFraud(id) {
  var a = CL_DATA.fraudAlerts.find(function(x) { return x.id === id; });
  if (a) { a.status = 'blocked'; CL_DATA.stats.fraudPrevented++; }
  showToast('Fraudulent request blocked & phone flagged 🚫', 'danger', '🚫');
  renderFraudAlerts(); renderNGOStats();
}
function approveFraud(id) {
  var a = CL_DATA.fraudAlerts.find(function(x) { return x.id === id; });
  if (a) a.status = 'resolved_legitimate';
  showToast('Request approved — removed from fraud list ✅', 'success', '✅');
  renderFraudAlerts();
}

function renderDonorPortal() {
  var el = document.getElementById('ngo-donors');
  if (!el) return;
  var totalDonations = CL_DATA.donations.reduce(function(s, d) { return s + d.amount; }, 0);
  var pool = (typeof CL_DATA.getGlobalFundPool === 'function') ? CL_DATA.getGlobalFundPool() : 400000;

  var html = '<div style="display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin-bottom:20px">' +
    '<div style="text-align:center;padding:16px;background:rgba(39,174,96,0.1);border:1px solid rgba(39,174,96,0.25);border-radius:12px" title="Available funds for all volunteers">' +
      '<div style="font-size:22px;font-weight:800;color:var(--success)">' + formatINR(pool) + '</div>' +
      '<div style="font-size:11px;color:var(--text-muted)">NETWORK POOL</div>' +
    '</div>' +
    '<div style="text-align:center;padding:16px;background:rgba(255,107,53,0.1);border:1px solid rgba(255,107,53,0.2);border-radius:12px">' +
      '<div style="font-size:22px;font-weight:800;color:var(--primary)">' + formatINR(totalDonations) + '</div>' +
      '<div style="font-size:11px;color:var(--text-muted)">NEW DONATIONS</div>' +
    '</div>' +
  '</div>';

  CL_DATA.donations.forEach(function(don) {
    var statusBadge = don.status === 'disbursed'
      ? '<span class="badge badge-success">✅ Disbursed</span>'
      : '<span class="badge badge-warning">⏳ Processing</span>';
    var lifecycleHtml = '';
    don.lifecycle.forEach(function(step, i) {
      var lineBg = step.done ? 'var(--success)' : 'rgba(255,255,255,0.08)';
      var dotBg = step.done ? 'rgba(39,174,96,0.15)' : 'rgba(255,255,255,0.04)';
      var dotBorder = step.done ? 'rgba(39,174,96,0.4)' : 'rgba(255,255,255,0.1)';
      var textColor = step.done ? 'var(--text-primary)' : 'var(--text-muted)';
      var line = i < don.lifecycle.length - 1
        ? '<div style="position:absolute;left:15px;top:28px;width:2px;height:20px;background:' + lineBg + '"></div>'
        : '';
      var timeDiv = step.time ? '<div style="font-size:11px;color:var(--text-muted)">' + step.time + '</div>' : '';
      lifecycleHtml += '<div style="display:flex;gap:12px;margin-bottom:' + (i < don.lifecycle.length - 1 ? '20' : '0') + 'px;position:relative">' +
        line +
        '<div style="width:30px;height:30px;border-radius:50%;background:' + dotBg + ';border:1px solid ' + dotBorder + ';display:flex;align-items:center;justify-content:center;font-size:13px;flex-shrink:0">' + step.icon + '</div>' +
        '<div style="padding-top:4px">' +
          '<div style="font-size:13px;font-weight:600;color:' + textColor + '">' + step.step + '</div>' +
          timeDiv +
        '</div>' +
      '</div>';
    });
    html += '<div style="background:rgba(255,255,255,0.02);border:1px solid var(--glass-border);border-radius:14px;padding:16px;margin-bottom:14px">' +
      '<div class="flex items-center gap-sm" style="margin-bottom:14px">' +
        '<div style="font-size:20px">💎</div>' +
        '<div class="flex-1">' +
          '<div style="font-size:14px;font-weight:700">' + don.donor + '</div>' +
          '<div style="font-size:12px;color:var(--text-muted)">' + don.id + ' • ' + don.date + '</div>' +
        '</div>' +
        '<div>' +
          '<div style="font-size:20px;font-weight:800;color:var(--success)">₹' + don.amount.toLocaleString('en-IN') + '</div>' +
          statusBadge +
        '</div>' +
      '</div>' +
      '<div style="padding-left:8px">' + lifecycleHtml + '</div>' +
      '<button class="btn btn-ghost btn-sm btn-w-full" style="margin-top:12px" onclick="shareDonorReport(\'' + don.id + '\')">📤 Share Transparent Report with Donor</button>' +
    '</div>';
  });
  el.innerHTML = html;
}

function shareDonorReport(id) {
  showToast('Donor report for ' + id + ' shared via email link 📧', 'success', '📧');
}

function renderFleetInventory() {
  var el = document.getElementById('ngo-fleet');
  if (!el) return;

  var inventoryHtml = CL_DATA.inventory.map(function(item) {
    var pct = Math.min(100, (item.qty / 2000) * 100);
    var color = pct > 50 ? 'green' : pct > 20 ? 'warning' : 'danger';
    return '<div style="display:flex;align-items:center;gap:12px;margin-bottom:10px">' +
      '<div style="font-size:13px;font-weight:500;min-width:120px;color:var(--text-secondary)">' + item.item + '</div>' +
      '<div class="flex-1"><div class="progress-bar-wrap"><div class="progress-bar ' + color + '" style="width:' + pct + '%"></div></div></div>' +
      '<div style="font-size:13px;font-weight:700;min-width:80px;text-align:right">' + item.qty + ' ' + item.unit + '</div>' +
      '<span class="badge badge-info text-xs">' + item.zone + '</span>' +
    '</div>';
  }).join('');

  var fleetHtml = CL_DATA.fleet.map(function(v) {
    var loadPct = (v.currentLoad / v.capacity) * 100;
    var loadColor = loadPct > 85 ? 'danger' : loadPct > 50 ? 'warning' : 'green';
    var statusBadge = v.status === 'on_route' ? '<span class="badge badge-warning text-xs">🚛 En Route</span>' : '<span class="badge badge-success text-xs">✅ Available</span>';
    var parts = v.type.split(' ');
    return '<div style="display:flex;align-items:center;gap:12px;padding:12px;border-radius:10px;border:1px solid var(--glass-border);background:rgba(255,255,255,0.02);margin-bottom:8px">' +
      '<div style="font-size:22px">' + parts[0] + '</div>' +
      '<div class="flex-1">' +
        '<div style="font-size:13px;font-weight:600">' + parts[1] + ' ' + v.name + ' — ' + v.driver + '</div>' +
        '<div style="margin-top:4px">' +
          '<div class="flex flex-between text-xs text-muted mb-sm"><span>Load: ' + v.currentLoad + '/' + v.capacity + 'kg</span><span>' + Math.round(loadPct) + '%</span></div>' +
          '<div class="progress-bar-wrap" style="height:4px"><div class="progress-bar ' + loadColor + '" style="width:' + loadPct + '%"></div></div>' +
        '</div>' +
      '</div>' +
      '<div style="text-align:right">' + statusBadge + '<div style="font-size:11px;color:var(--text-muted);margin-top:3px">' + v.zone + '</div></div>' +
    '</div>';
  }).join('');

  el.innerHTML =
    '<div class="tab-bar" id="fleet-tabs">' +
      '<button class="tab-btn active" data-tab="fleet-tab-inventory" onclick="fleetTabSwitch(\'fleet-tab-inventory\')">📦 Inventory</button>' +
      '<button class="tab-btn" data-tab="fleet-tab-fleet" onclick="fleetTabSwitch(\'fleet-tab-fleet\')">🚛 Fleet</button>' +
      '<button class="tab-btn" data-tab="fleet-tab-assign" onclick="fleetTabSwitch(\'fleet-tab-assign\')">⚡ Assign Load</button>' +
    '</div>' +
    '<div>' +
      '<div class="tab-panel active" id="fleet-tab-inventory">' + inventoryHtml + '</div>' +
      '<div class="tab-panel" id="fleet-tab-fleet">' + fleetHtml + '</div>' +
      '<div class="tab-panel" id="fleet-tab-assign">' +
        '<div style="padding:20px;text-align:center">' +
          '<div style="font-size:32px;margin-bottom:12px">⚡</div>' +
          '<div style="font-size:15px;font-weight:700;margin-bottom:8px">Smart Load Matching</div>' +
          '<div style="font-size:13px;color:var(--text-secondary);margin-bottom:20px">AI calculates optimal inventory-to-vehicle assignment based on capacity and zone priority</div>' +
          '<button class="btn btn-primary" onclick="runLoadMatching()">🤖 Run AI Assignment</button>' +
        '</div>' +
        '<div id="matching-result" class="hidden"></div>' +
      '</div>' +
    '</div>';
}

function fleetTabSwitch(tabId) {
  document.querySelectorAll('#fleet-tabs .tab-btn').forEach(function(b) {
    b.classList.toggle('active', b.dataset.tab === tabId);
  });
  document.querySelectorAll('#fleet-tabs ~ div .tab-panel').forEach(function(p) {
    p.classList.toggle('active', p.id === tabId);
  });
}

function runLoadMatching() {
  var resultEl = document.getElementById('matching-result');
  if (!resultEl) return;
  showToast('AI calculating optimal load distribution...', 'info', '🤖');
  setTimeout(function() {
    resultEl.classList.remove('hidden');
    resultEl.innerHTML =
      '<div style="background:rgba(78,205,196,0.1);border:1px solid rgba(78,205,196,0.25);border-radius:12px;padding:16px;margin-top:12px">' +
        '<div style="font-size:14px;font-weight:700;color:var(--accent);margin-bottom:12px">✅ Optimal Assignment Generated</div>' +
        '<div style="font-size:12px;color:var(--text-secondary);line-height:1.8">' +
          '🚛 Truck T-2 (available, 2000kg) → 800 food packets + 200 blankets → <strong>Zone D (Kurla)</strong><br>' +
          '🚐 Van V-1 (on route) → 50 medical kits on return → <strong>Warehouse B</strong><br>' +
          '🛵 Bike B-1 → ORS sachets (5kg) → <strong>Zone B outbreak area</strong>' +
        '</div>' +
        '<button class="btn btn-accent btn-sm btn-w-full" style="margin-top:12px" onclick="confirmAssignment()">✅ Confirm & Dispatch</button>' +
      '</div>';
  }, 1800);
}

function confirmAssignment() {
  showToast('Fleet dispatched with optimized loads! 🚛', 'success', '🚛');
  CL_DATA.fleet[1].status = 'on_route';
  CL_DATA.fleet[1].currentLoad = 1200;
  renderFleetInventory();
}

function renderCollabThread() {
  var el = document.getElementById('ngo-collab');
  if (!el) return;
  var messages = [
    { ngo: 'ReliefIndia', color: '#FF6B35', time: '19:42 IST', msg: '⚠️ Zone B is overwhelmed — 12 requests, only 4 volunteers. Anyone free?', avatar: 'RI' },
    { ngo: 'HelpFirst',   color: '#4ECDC4', time: '19:44 IST', msg: '✅ We can send 2 volunteers to Zone B by 20:15. Finishing Zone C now.', avatar: 'HF' },
    { ngo: 'CareForAll',  color: '#9B59B6', time: '19:49 IST', msg: '📦 200 extra blankets at Warehouse B — anyone need them? Do not leave them idle.', avatar: 'CA' },
    { ngo: 'ReliefIndia', color: '#FF6B35', time: '19:52 IST', msg: 'Yes! Sending Truck T-2 to collect — ETA 45 min. Thank you 🙏', avatar: 'RI' }
  ];

  var msgsHtml = messages.map(function(m) {
    return '<div style="display:flex;gap:10px">' +
      '<div class="avatar avatar-sm" style="background:' + m.color + ';color:white;border:1px solid rgba(255,255,255,0.2)">' + m.avatar + '</div>' +
      '<div style="flex:1">' +
        '<div style="font-size:11px;font-weight:600;color:' + m.color + ';margin-bottom:3px">' + m.ngo + ' <span style="color:var(--text-muted);font-weight:400">' + m.time + '</span></div>' +
        '<div style="font-size:13px;color:var(--text-secondary);padding:10px 12px;background:rgba(255,255,255,0.03);border:1px solid var(--glass-border);border-radius:10px">' + m.msg + '</div>' +
      '</div>' +
    '</div>';
  }).join('');

  el.innerHTML =
    '<div style="max-height:220px;overflow-y:auto;margin-bottom:12px;display:flex;flex-direction:column;gap:10px">' + msgsHtml + '</div>' +
    '<div style="display:flex;gap:8px">' +
      '<input type="text" class="form-control" id="collab-input" placeholder="Message all NGOs..." style="flex:1;font-size:13px" onkeypress="if(event.key===\'Enter\')sendCollabMsg()">' +
      '<button class="btn btn-accent" onclick="sendCollabMsg()">Send</button>' +
    '</div>';
}

function sendCollabMsg() {
  var input = document.getElementById('collab-input');
  if (!input || !input.value.trim()) return;
  showToast('Message sent to all ' + CL_DATA.stats.ngosCoordinating + ' NGOs ✅', 'success', '🤝');
  input.value = '';
}

function initNGOMap() {
  var mapEl = document.getElementById('ngo-map-container');
  if (!mapEl) return;
  if (ngoMap) {
    ngoMap.invalidateSize();
    return;
  }

  try {
    ngoMap = L.map('ngo-map-container', {
      zoomControl:     true,
      scrollWheelZoom: true,
      dragging:        true,
      tap:             true,
      touchZoom:       true,
      doubleClickZoom: true,
      boxZoom:         true,
      keyboard:        true
    }).setView([19.072, 72.878], 13);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors', maxZoom: 19
    }).addTo(ngoMap);

    L.control.scale({ imperial: false }).addTo(ngoMap);

    var zoneCoords = [
      { ngo: 'ReliefIndia', color: '#FF6B35', bounds: [[19.06, 72.86], [19.09, 72.90]] },
      { ngo: 'HelpFirst',   color: '#4ECDC4', bounds: [[19.05, 72.87], [19.08, 72.92]] },
      { ngo: 'CareForAll',  color: '#9B59B6', bounds: [[19.08, 72.85], [19.11, 72.88]] }
    ];
    zoneCoords.forEach(function(z) {
      L.rectangle(z.bounds, { color: z.color, fillColor: z.color, fillOpacity: 0.12, weight: 2, dashArray: '6,5' })
        .addTo(ngoMap).bindPopup('<b>' + z.ngo + '</b><br>Coverage Zone');
    });

    CL_DATA.constraints.forEach(function(hz) {
      var color = hz.type === 'flood' ? '#3498DB' : hz.type === 'riot' ? '#E74C3C' : '#F39C12';
      L.circle([hz.lat, hz.lng], { radius: hz.radius, color: color, fillColor: color, fillOpacity: 0.2, weight: 2 })
        .addTo(ngoMap).bindPopup('<b>⚠️ ' + hz.label + '</b>');
    });

    CL_DATA.requests.slice(0, 8).forEach(function(req) {
      if (!req.location) return;
      var color = req.priority === 'critical' ? '#E74C3C' : req.priority === 'urgent' ? '#F39C12' : '#4ECDC4';
      var icon = L.divIcon({
        html: '<div style="background:' + color + ';border:2px solid white;border-radius:50%;width:26px;height:26px;display:flex;align-items:center;justify-content:center;font-size:12px;box-shadow:0 2px 6px rgba(0,0,0,0.5)">' + (req.privacyShield ? '🛡️' : typeIcon(req.type)) + '</div>',
        iconSize: [26, 26], iconAnchor: [13, 26], className: ''
      });
      L.marker([req.location.lat, req.location.lng], { icon: icon })
        .addTo(ngoMap)
        .bindPopup('<b>' + req.id + '</b><br>' + req.translatedText.slice(0, 50) + '...<br>Priority: ' + req.priority + '<br>Status: ' + req.status);
    });

    CL_DATA.volunteers.forEach(function(v) {
      if (!v.location) return;
      var icon = L.divIcon({
        html: '<div style="background:#27AE60;border:2px solid white;border-radius:50%;width:28px;height:28px;display:flex;align-items:center;justify-content:center;font-size:13px;box-shadow:0 2px 6px rgba(0,0,0,0.4)">🦺</div>',
        iconSize: [28, 28], iconAnchor: [14, 28], className: ''
      });
      L.marker([v.location.lat, v.location.lng], { icon: icon })
        .addTo(ngoMap)
        .bindPopup('<b>' + v.name + '</b><br>Status: ' + v.status + '<br>Fatigue: ' + (v.fatigueScore || v.fatigue || 0) + '%');
    });

    setTimeout(function() { if (ngoMap) ngoMap.invalidateSize(true); }, 600);
  } catch(e) {
    console.warn('NGO Map init failed:', e);
  }
}

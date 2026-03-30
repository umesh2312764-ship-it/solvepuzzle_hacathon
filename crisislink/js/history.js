// ============================================================
// CRISISLINK — HISTORY PORTAL v1.0
// Completed requests archive, timeline recap, statistics
// ============================================================

function initHistory() {
  renderHistoryStats();
  renderHistoryList();
}

// ─── COLLECT COMPLETED REQUESTS ───
function getHistoryRequests() {
  var completed = CL_DATA.requests.filter(function(r) {
    return r.status === 'confirmed' || r.status === 'delivered';
  });
  // Also check localStorage for any moved-to-history
  try {
    var stored = JSON.parse(localStorage.getItem('cl_history') || '[]');
    stored.forEach(function(h) {
      if (!completed.find(function(c) { return c.id === h.id; })) {
        completed.push(h);
      }
    });
  } catch(e) {}
  return completed;
}

// ─── STATS ───
function renderHistoryStats() {
  var el = document.getElementById('hist-stats');
  if (!el) return;
  var hist = getHistoryRequests();
  var totalPeople = hist.reduce(function(s, r) { return s + (r.peopleCount || 1); }, 0);
  var volSet = new Set();
  hist.forEach(function(r) {
    var m = CL_DATA.missions.find(function(mi) { return mi.requestId === r.id; });
    if (m && m.assignedTo) volSet.add(m.assignedTo);
  });

  el.innerHTML =
    '<div class="card stat-card green">' +
      '<div class="stat-icon">✅</div>' +
      '<div class="stat-value">' + hist.length + '</div>' +
      '<div class="stat-label">Requests Resolved</div>' +
      '<div class="stat-delta up">100% successfully closed</div>' +
    '</div>' +
    '<div class="card stat-card teal">' +
      '<div class="stat-icon">👥</div>' +
      '<div class="stat-value">' + totalPeople + '</div>' +
      '<div class="stat-label">People Helped</div>' +
      '<div class="stat-delta up">↑ Lives impacted</div>' +
    '</div>' +
    '<div class="card stat-card orange">' +
      '<div class="stat-icon">🦺</div>' +
      '<div class="stat-value">' + volSet.size + '</div>' +
      '<div class="stat-label">Volunteers Involved</div>' +
      '<div class="stat-delta up">Field-verified deliveries</div>' +
    '</div>' +
    '<div class="card stat-card purple">' +
      '<div class="stat-icon">⏱️</div>' +
      '<div class="stat-value">~18</div>' +
      '<div class="stat-label">Avg Response (min)</div>' +
      '<div class="stat-delta up">↓ 3 min faster than baseline</div>' +
    '</div>';
}

// ─── HISTORY LIST ───
function renderHistoryList() {
  var el = document.getElementById('hist-list');
  if (!el) return;
  var hist = getHistoryRequests();

  if (hist.length === 0) {
    el.innerHTML = '<div style="text-align:center;padding:48px;color:var(--text-muted)">' +
      '<div style="font-size:40px;margin-bottom:12px">📂</div>' +
      '<div style="font-size:16px;font-weight:600">No completed requests yet</div>' +
      '<div style="font-size:13px;margin-top:6px">Resolved requests will appear here automatically</div>' +
    '</div>';
    return;
  }

  el.innerHTML = hist.map(function(req) {
    var mission = CL_DATA.missions.find(function(m) { return m.requestId === req.id; });
    var volunteer = mission && mission.assignedTo
      ? CL_DATA.volunteers.find(function(v) { return v.id === mission.assignedTo; })
      : null;
    var confirmedStep = req.statusHistory && req.statusHistory.find(function(s) { return s.step === 'confirmed'; });
    var deliveredStep = req.statusHistory && req.statusHistory.find(function(s) { return s.step === 'delivered'; });
    var completedAt   = confirmedStep ? confirmedStep.time : (deliveredStep ? deliveredStep.time : 'Completed');

    var timelineSteps = (req.statusHistory || []).filter(function(s) { return s.done; }).map(function(s) {
      var icons = { logged: '📝', verified: '✅', assigned: '👤', en_route: '🚗', delivered: '📦', confirmed: '🎉' };
      return '<div style="display:flex;align-items:center;gap:8px;padding:4px 0;border-bottom:1px solid rgba(255,255,255,0.04)">' +
        '<span style="font-size:14px">' + (icons[s.step] || '•') + '</span>' +
        '<div style="flex:1">' +
          '<span style="font-size:12px;font-weight:600;color:var(--text-primary)">' + s.step.replace('_',' ').toUpperCase() + '</span>' +
          (s.time ? '<span style="font-size:11px;color:var(--text-muted);margin-left:8px">' + s.time + '</span>' : '') +
          (s.msg  ? '<div style="font-size:11px;color:var(--text-secondary);margin-top:1px">' + s.msg + '</div>' : '') +
        '</div>' +
      '</div>';
    }).join('');

    return '<div class="card" style="margin-bottom:16px;border-color:rgba(39,174,96,0.2)">' +
      '<div class="card-header">' +
        '<div style="display:flex;flex-direction:column;gap:2px">' +
          '<div style="display:flex;align-items:center;gap:10px">' +
            '<span style="font-size:16px;font-weight:800;color:var(--success)">' + req.id + '</span>' +
            '<span class="badge badge-success">✅ Resolved</span>' +
            (req.privacyShield ? '<span class="badge badge-purple">🛡️ Shielded</span>' : '') +
          '</div>' +
          '<div style="font-size:11px;color:var(--text-muted);margin-top:2px">Completed at ' + completedAt + '</div>' +
        '</div>' +
        '<button class="btn btn-ghost btn-sm" onclick="showRequestDetail(\'' + req.id + '\')">' +
          '📋 Full Details' +
        '</button>' +
      '</div>' +
      '<div class="card-body">' +
        '<div style="display:flex;gap:16px;margin-bottom:16px;flex-wrap:wrap">' +
          '<div style="flex:1;min-width:200px">' +
            '<div style="font-size:13px;color:var(--text-secondary);margin-bottom:8px">' + typeIcon(req.type) + ' ' + req.translatedText + '</div>' +
            '<div style="font-size:12px;color:var(--text-muted)">📍 ' + req.location.zone + ' &nbsp;•&nbsp; 👥 ' + req.peopleCount + ' people</div>' +
            (volunteer ? '<div style="font-size:12px;color:var(--success);margin-top:6px">🦺 Delivered by: <strong>' + volunteer.name + '</strong></div>' : '') +
          '</div>' +
          '<div style="flex:1;min-width:200px">' +
            '<div style="font-size:11px;font-weight:700;color:var(--text-muted);text-transform:uppercase;letter-spacing:.5px;margin-bottom:8px">Response Timeline</div>' +
            timelineSteps +
          '</div>' +
        '</div>' +
      '</div>' +
    '</div>';
  }).join('');
}

// ─── REQUEST DETAIL MODAL (called from notifications + history) ───
function showRequestDetail(reqId) {
  var req = CL_DATA.requests.find(function(r) { return r.id === reqId; });
  if (!req) {
    // Check history
    try {
      var hist = JSON.parse(localStorage.getItem('cl_history') || '[]');
      req = hist.find(function(r) { return r.id === reqId; });
    } catch(e) {}
  }
  if (!req) { showToast('Request ' + reqId + ' not found', 'danger', '⚠️'); return; }

  var mission  = CL_DATA.missions.find(function(m) { return m.requestId === req.id; });
  var volunteer = mission && mission.assignedTo
    ? CL_DATA.volunteers.find(function(v) { return v.id === mission.assignedTo; })
    : null;

  var statusColors = { logged: 'var(--text-muted)', verified: 'var(--info)', assigned: 'var(--warning)', en_route: 'var(--primary)', delivered: 'var(--accent)', confirmed: 'var(--success)' };
  var stepIcons    = { logged: '📝', verified: '✅', assigned: '👤', en_route: '🚗', delivered: '📦', confirmed: '🎉' };
  var stepLabels   = { logged: 'Request Logged', verified: 'Verified', assigned: 'Volunteer Assigned', en_route: 'En Route', delivered: 'Delivered', confirmed: 'Confirmed' };

  var timelineHtml = (req.statusHistory || []).map(function(step, i) {
    var isActive  = step.active;
    var dotBg     = step.done ? (isActive ? 'var(--primary)' : 'var(--success)') : 'rgba(255,255,255,0.08)';
    var lineColor = step.done && !isActive ? 'var(--success)' : 'rgba(255,255,255,0.08)';
    var titleCol  = isActive ? 'var(--primary)' : step.done ? 'var(--text-primary)' : 'var(--text-muted)';
    var line      = i < (req.statusHistory.length - 1)
      ? '<div style="width:2px;flex:1;background:' + lineColor + ';margin:3px 0;min-height:16px"></div>'
      : '';
    return '<div style="display:flex;gap:14px;padding-bottom:14px">' +
      '<div style="display:flex;flex-direction:column;align-items:center;flex-shrink:0">' +
        '<div style="width:28px;height:28px;border-radius:50%;background:' + dotBg + ';display:flex;align-items:center;justify-content:center;font-size:11px;position:relative;z-index:1;border:2px solid ' + (step.done ? dotBg : 'rgba(255,255,255,0.1)') + '">' +
          (step.done ? (isActive ? '⟳' : '✓') : String(i + 1)) +
        '</div>' + line +
      '</div>' +
      '<div style="flex:1;padding-top:2px">' +
        '<div style="font-size:13px;font-weight:600;color:' + titleCol + '">' + (stepIcons[step.step] || '•') + ' ' + (stepLabels[step.step] || step.step) + '</div>' +
        (step.time ? '<div style="font-size:11px;color:var(--text-muted);margin-top:2px">' + step.time + '</div>' : '') +
        (step.msg  ? '<div style="font-size:12px;color:var(--text-secondary);margin-top:3px">' + step.msg + '</div>' : '') +
      '</div>' +
    '</div>';
  }).join('');

  var el = document.getElementById('modal-req-detail');
  if (!el) return;

  document.getElementById('req-detail-id').textContent    = req.id;
  document.getElementById('req-detail-status').textContent = req.status.replace('_', ' ').toUpperCase();
  document.getElementById('req-detail-status').style.color = statusColors[req.status] || 'var(--text-secondary)';

  document.getElementById('req-detail-body').innerHTML =
    '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:20px">' +
      '<div style="background:rgba(255,255,255,0.03);border:1px solid var(--glass-border);border-radius:12px;padding:14px">' +
        '<div style="font-size:10px;font-weight:700;color:var(--text-muted);text-transform:uppercase;letter-spacing:.5px;margin-bottom:8px">Request Info</div>' +
        '<div style="font-size:13px;margin-bottom:4px">' + typeIcon(req.type) + ' ' + req.translatedText + '</div>' +
        '<div style="font-size:12px;color:var(--text-muted);margin-top:4px">📍 ' + req.location.zone + '</div>' +
        '<div style="font-size:12px;color:var(--text-muted);margin-top:2px">👥 ' + req.peopleCount + ' people affected</div>' +
        '<div style="font-size:12px;color:var(--text-muted);margin-top:2px">🌐 Language: ' + (req.lang || 'en').toUpperCase() + '</div>' +
        (req.privacyShield ? '<div style="font-size:12px;color:var(--purple);margin-top:4px">🛡️ Privacy Shield Active</div>' : '') +
      '</div>' +
      '<div style="background:rgba(255,255,255,0.03);border:1px solid var(--glass-border);border-radius:12px;padding:14px">' +
        '<div style="font-size:10px;font-weight:700;color:var(--text-muted);text-transform:uppercase;letter-spacing:.5px;margin-bottom:8px">Assigned Volunteer</div>' +
        (volunteer
          ? '<div style="display:flex;align-items:center;gap:10px;margin-bottom:8px">' +
              '<div style="width:36px;height:36px;border-radius:50%;background:var(--primary);display:flex;align-items:center;justify-content:center;font-size:16px">' + volunteer.avatar + '</div>' +
              '<div><div style="font-size:13px;font-weight:600">' + volunteer.name + '</div><div style="font-size:11px;color:var(--text-muted)">' + volunteer.level + '</div></div>' +
            '</div>' +
            '<div style="font-size:12px;color:var(--text-muted)">📞 ' + volunteer.phone + '</div>' +
            '<div style="font-size:12px;color:var(--text-muted);margin-top:2px">🚗 ' + (volunteer.vehicle || 'On foot') + '</div>' +
            (mission ? '<div style="font-size:12px;color:var(--accent);margin-top:6px">📦 Item: ' + mission.items + '</div>' : '')
          : '<div style="color:var(--text-muted);font-size:13px">No volunteer assigned yet</div>'
        ) +
      '</div>' +
    '</div>' +
    '<div style="font-size:11px;font-weight:700;color:var(--text-muted);text-transform:uppercase;letter-spacing:.5px;margin-bottom:12px">Full Response Timeline</div>' +
    '<div>' + timelineHtml + '</div>' +
    (mission ? '<div style="margin-top:16px;padding:12px;background:rgba(78,205,196,0.08);border:1px solid rgba(78,205,196,0.2);border-radius:10px">' +
      '<div style="font-size:12px;color:var(--accent)">🚗 Route: ' + mission.title + ' &nbsp;•&nbsp; ETA: ' + mission.eta + ' &nbsp;•&nbsp; Distance: ' + mission.distance + '</div>' +
    '</div>' : '');

  openModal('modal-req-detail');
}

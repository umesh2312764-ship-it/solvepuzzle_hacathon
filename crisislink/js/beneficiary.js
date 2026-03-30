// ============================================================
// CRISISLINK — BENEFICIARY PORTAL v1.1
// Live auto-updating status, IST timestamps, full simulation
// ============================================================

// Track which request is currently displayed in status panel
var _activeStatusReqId = 'REQ-001';

function initBeneficiary() {
  renderBeneficiaryStats();
  renderIVRForm();
  renderRequestList();
  renderActiveStatus(null);
  startBeneficiaryLiveUpdates();
}

// ─── IST TIME HELPER ───
function getISTTimeStr() {
  var now = new Date();
  var istOffset = 5.5 * 60 * 60 * 1000;
  var utc = now.getTime() + now.getTimezoneOffset() * 60000;
  var ist = new Date(utc + istOffset);
  var H = String(ist.getHours()).padStart(2, '0');
  var M = String(ist.getMinutes()).padStart(2, '0');
  return H + ':' + M + ' IST';
}

// ─── LIVE AUTO-UPDATE ENGINE ───
function startBeneficiaryLiveUpdates() {
  var req001 = CL_DATA.requests.find(function(r) { return r.id === 'REQ-001'; });

  // ── REQ-001 specific: en_route → delivered after 20s ──
  if (req001 && req001.status === 'en_route') {
    setTimeout(function() {
      if (req001.status !== 'en_route') return; // already advanced

      // Mark en_route as done
      req001.statusHistory.forEach(function(s) { if (s.active) { s.done = true; s.active = false; } });

      // Activate delivered
      var delivered = req001.statusHistory.find(function(s) { return s.step === 'delivered'; });
      if (delivered) {
        delivered.done = true;
        delivered.active = true;
        delivered.time = getISTTimeStr();
        delivered.msg = 'Rahul Kumar arrived — medical supplies delivered ✅';
      }
      req001.status = 'delivered';
      CL_DATA.stats.deliveriesCompleted++;
      AppState.save();

      showToast('📦 REQ-001: Rahul has delivered supplies to Sunita Devi!', 'success', '✅');
      if (AppState.currentPortal === 'beneficiary') {
        renderRequestList();
        if (_activeStatusReqId === 'REQ-001') renderActiveStatus(req001);
        renderBeneficiaryStats();
      }

      // ── Delivered → Confirmed after 15 more seconds ──
      setTimeout(function() {
        if (req001.status !== 'delivered') return;

        if (delivered) delivered.active = false;
        var confirmed = req001.statusHistory.find(function(s) { return s.step === 'confirmed'; });
        if (confirmed) {
          confirmed.done = true;
          confirmed.active = true;
          confirmed.time = getISTTimeStr();
          confirmed.msg = 'Sunita Devi confirmed via SMS: "Thank you, God bless you all 🙏"';
        }
        req001.status = 'confirmed';
        req001.sources = 3;
        req001.confidence = 'high';
        AppState.save();

        showToast('🎉 REQ-001 Fully Confirmed! Sunita confirmed receiving help.', 'success', '🎉');
        if (AppState.currentPortal === 'beneficiary') {
          renderRequestList();
          if (_activeStatusReqId === 'REQ-001') renderActiveStatus(req001);
        }
      }, 15000);

    }, 20000); // 20 seconds after page load
  }

  // ── General pipeline: advance any request one step every 40s ──
  var advanceQueue = CL_DATA.requests.filter(function(r) {
    return r.id !== 'REQ-001' && (r.status === 'logged' || r.status === 'verified' || r.status === 'assigned');
  });

  var _advIdx = 0;
  function advanceOneRequest() {
    if (_advIdx >= advanceQueue.length) { _advIdx = 0; } // restart cycle
    var req = advanceQueue[_advIdx++];
    if (!req) return;

    var progression = {
      logged:   { next: 'verified',  msg: 'Cross-verified by 2 nearby IVR sources + volunteer sighting' },
      verified: { next: 'assigned',  msg: 'Best available volunteer selected by AI triage engine' },
      assigned: { next: 'en_route',  msg: 'Volunteer is en route — estimated arrival 15–25 min' }
    };
    var prog = progression[req.status];
    if (!prog) return;

    req.sources = Math.min(3, req.sources + 1);
    req.confidence = req.sources >= 3 ? 'high' : req.sources >= 2 ? 'medium' : 'low';

    // Update history
    req.statusHistory.forEach(function(s) { if (s.active) { s.done = true; s.active = false; } });
    var newStep = req.statusHistory.find(function(s) { return s.step === prog.next; });
    if (newStep) {
      newStep.done = true;
      newStep.active = true;
      newStep.time = getISTTimeStr();
      newStep.msg = prog.msg;
    }
    req.status = prog.next;
    AppState.save();

    showToast('📡 ' + req.id + ' → ' + prog.next.replace('_', ' ').toUpperCase(), 'info', '📡');

    if (AppState.currentPortal === 'beneficiary') {
      renderRequestList();
      if (_activeStatusReqId === req.id) renderActiveStatus(req);
    }
  }

  // Stagger advances: first at 35s, then every 40s
  setTimeout(function() {
    advanceOneRequest();
    setInterval(advanceOneRequest, 40000);
  }, 35000);

  // ── Auto-refresh the displayed status panel every 8s ──
  setInterval(function() {
    if (AppState.currentPortal !== 'beneficiary') return;
    var req = CL_DATA.requests.find(function(r) { return r.id === _activeStatusReqId; });
    if (req) renderActiveStatus(req);
    renderBeneficiaryStats();
  }, 8000);
}

// ─── STATS ───
function renderBeneficiaryStats() {
  var el = document.getElementById('ben-stats');
  if (!el) return;
  var s = CL_DATA.stats;
  el.innerHTML =
    '<div class="card stat-card orange">' +
      '<div class="stat-icon">📋</div>' +
      '<div class="stat-value">' + s.requestsToday + '</div>' +
      '<div class="stat-label">Requests Today</div>' +
      '<div class="stat-delta up">↑ 12 vs yesterday</div>' +
    '</div>' +
    '<div class="card stat-card green">' +
      '<div class="stat-icon">✅</div>' +
      '<div class="stat-value">' + s.deliveriesToday + '</div>' +
      '<div class="stat-label">Delivered Today</div>' +
      '<div class="stat-delta up">↑ 68% completion</div>' +
    '</div>' +
    '<div class="card stat-card teal">' +
      '<div class="stat-icon">🦺</div>' +
      '<div class="stat-value">' + s.volunteersActive + '</div>' +
      '<div class="stat-label">Active Volunteers</div>' +
      '<div class="stat-delta up">↑ 8 since morning</div>' +
    '</div>' +
    '<div class="card stat-card danger">' +
      '<div class="stat-icon">⚡</div>' +
      '<div class="stat-value">~18</div>' +
      '<div class="stat-label">Avg Response (min)</div>' +
      '<div class="stat-delta down">↓ 3 min faster today</div>' +
    '</div>';
}

// ─── IVR FORM ───
function renderIVRForm() {
  var el = document.getElementById('ben-ivr-form');
  if (!el) return;
  var lang = AppState.currentLang;
  var lp = LANG_PACK[lang];

  var langBtns = Object.keys(LANG_PACK).map(function(code) {
    return '<button class="btn btn-sm ' + (AppState.currentLang === code ? 'btn-primary' : 'btn-ghost') + '" ' +
      'onclick="switchLang(\'' + code + '\')" id="lang-btn-' + code + '">' +
      LANG_PACK[code].flag + ' ' + LANG_PACK[code].language +
    '</button>';
  }).join('');

  el.innerHTML =
    '<div class="card">' +
      '<div class="card-header">' +
        '<span class="card-title"><span class="icon">📞</span> IVR / SMS Request System</span>' +
        '<span class="badge badge-success badge-dot">Toll-Free Active</span>' +
      '</div>' +
      '<div class="card-body">' +
        '<div style="background:linear-gradient(135deg,rgba(255,107,53,0.12),rgba(78,205,196,0.08));border:1px solid rgba(255,107,53,0.2);border-radius:16px;padding:20px;margin-bottom:20px;text-align:center">' +
          '<div style="font-size:40px;margin-bottom:8px">📱</div>' +
          '<div style="font-size:22px;font-weight:800;color:var(--primary)">1800-CRISIS-1</div>' +
          '<div style="font-size:13px;color:var(--text-secondary);margin-top:4px">Toll-Free • Available 24/7 • No internet needed</div>' +
          '<div class="flex flex-center gap-sm" style="margin-top:12px;flex-wrap:wrap">' + langBtns + '</div>' +
        '</div>' +
        '<div class="form-group">' +
          '<label class="form-label">📣 ' + lp.help + '</label>' +
          '<div style="background:rgba(255,255,255,0.03);border:1px solid var(--glass-border);border-radius:12px;padding:16px;margin-bottom:12px">' +
            '<div style="display:flex;align-items:center;gap:12px;margin-bottom:12px">' +
              '<button class="btn btn-danger btn-sm" id="ivr-record-btn" onclick="simulateIVR()">' +
                '🎙️ <span id="ivr-btn-text">Speak Your Request</span>' +
              '</button>' +
              '<span style="color:var(--text-muted);font-size:12px">— or type below —</span>' +
            '</div>' +
            '<textarea class="form-control" id="request-text" placeholder="' + lp.help + '..." rows="3"></textarea>' +
          '</div>' +
        '</div>' +
        '<div class="grid-2" style="gap:12px;margin-bottom:16px">' +
          '<div class="form-group" style="margin:0">' +
            '<label class="form-label">Type of Help</label>' +
            '<select class="form-control" id="request-type">' +
              '<option value="food">🍱 Food</option>' +
              '<option value="medical">🏥 Medical</option>' +
              '<option value="shelter">🏠 Shelter</option>' +
              '<option value="water">💧 Water</option>' +
              '<option value="rescue">🚨 Rescue</option>' +
            '</select>' +
          '</div>' +
          '<div class="form-group" style="margin:0">' +
            '<label class="form-label">Number of People</label>' +
            '<input type="number" class="form-control" id="request-people" value="1" min="1" max="500">' +
          '</div>' +
        '</div>' +
        '<div style="display:flex;align-items:center;justify-content:space-between;padding:14px 16px;background:rgba(231,76,60,0.08);border:1px solid rgba(231,76,60,0.2);border-radius:12px;margin-bottom:16px">' +
          '<div>' +
            '<div style="font-size:13px;font-weight:600;color:var(--text-primary)">🛡️ Privacy Shield</div>' +
            '<div style="font-size:11px;color:var(--text-secondary);margin-top:2px">Hides your identity — only vetted NGO staff can see</div>' +
          '</div>' +
          '<label class="toggle">' +
            '<input type="checkbox" id="privacy-shield-toggle" onchange="updatePrivacyShield(this.checked)">' +
            '<span class="toggle-slider"></span>' +
          '</label>' +
        '</div>' +
        '<div id="privacy-shield-info" class="hidden" style="background:rgba(155,89,182,0.1);border:1px solid rgba(155,89,182,0.25);border-radius:10px;padding:12px;margin-bottom:16px;font-size:12px;color:var(--text-secondary)">' +
          '🔒 <strong style="color:var(--purple)">Shield Active:</strong> Your name and exact address are hidden. Volunteers see a general zone only.' +
        '</div>' +
        '<button class="btn btn-primary btn-w-full btn-lg" onclick="submitRequest()" id="submit-btn">' +
          lp.submit + ' →' +
        '</button>' +
      '</div>' +
    '</div>';
}

function switchLang(code) {
  AppState.currentLang = code;
  AppState.save();
  renderIVRForm();
  showToast('Language switched to ' + LANG_PACK[code].language, 'info', LANG_PACK[code].flag);
}

function updatePrivacyShield(on) {
  var info = document.getElementById('privacy-shield-info');
  if (info) info.classList.toggle('hidden', !on);
  AppState.newRequest.privacyShield = on;
}

// ─── IVR SIMULATION (manual button only — no auto-trigger) ───
function simulateIVR() {
  var btn = document.getElementById('ivr-record-btn');
  var btnText = document.getElementById('ivr-btn-text');
  var textArea = document.getElementById('request-text');
  if (!btn || !btnText) return;

  btnText.textContent = '🔴 Recording...';
  btn.disabled = true;

  var samples = {
    en: 'Floodwater has entered my home, my mother is ill and needs medical help urgently',
    hi: 'मेरे घर में बाढ़ का पानी है, मेरी माँ बीमार हैं, जल्दी मदद चाहिए',
    ta: 'எங்கள் வீட்டில் தண்ணீர் வந்தது, மருத்துவ உதவி தேவை',
    bn: 'আমাদের বাড়িতে বন্যার জল এসেছে, আমার মা অসুস্থ, দ্রুত সাহায্য দরকার'
  };

  setTimeout(function() {
    btnText.textContent = '⚡ Transcribing...';
    setTimeout(function() {
      if (textArea) textArea.value = samples[AppState.currentLang] || samples.en;
      btnText.textContent = '✅ Transcribed';
      btn.disabled = false;
      showToast('Voice transcribed and translated successfully', 'success', '🎙️');
      setTimeout(function() { btnText.textContent = 'Speak Your Request'; }, 2500);
    }, 1200);
  }, 2000);
}

// ─── SUBMIT NEW REQUEST ───
function submitRequest() {
  var text = document.getElementById('request-text') ? document.getElementById('request-text').value.trim() : '';
  var type = document.getElementById('request-type') ? document.getElementById('request-type').value : 'food';
  var people = document.getElementById('request-people') ? document.getElementById('request-people').value : '1';
  var shield = document.getElementById('privacy-shield-toggle') ? document.getElementById('privacy-shield-toggle').checked : false;

  if (!text) { showToast('Please describe your situation first', 'danger', '⚠️'); return; }

  var countStr = localStorage.getItem('cl_req_count');
  var count = countStr ? parseInt(countStr, 10) + 1 : 1;
  localStorage.setItem('cl_req_count', count);
  var d = new Date();
  var ymd = d.getFullYear() + String(d.getMonth()+1).padStart(2,'0') + String(d.getDate()).padStart(2,'0');
  var newId = 'REQ-' + ymd + '-' + String(count).padStart(4, '0');

  CL_DATA.requests.unshift({
    id: newId, lang: AppState.currentLang, type: type, priority: 'important',
    requestText: text, translatedText: text,
    name: shield ? 'Anonym' : 'New Beneficiary',
    phone: '9XXXXXXX' + Math.floor(Math.random() * 900 + 100),
    location: { lat: 19.072 + Math.random() * 0.02, lng: 72.875 + Math.random() * 0.02, zone: 'Mumbai (Zone Detected)' },
    privacyShield: shield, status: 'logged', sources: 1, confidence: 'low',
    peopleCount: parseInt(people) || 1, vulnerabilities: [],
    statusHistory: [
      { step: 'logged',    time: getISTTimeStr(), msg: 'Received via IVR/SMS — logged successfully', done: true, active: true },
      { step: 'verified',  time: null, msg: null, done: false },
      { step: 'assigned',  time: null, msg: null, done: false },
      { step: 'en_route',  time: null, msg: null, done: false },
      { step: 'delivered', time: null, msg: null, done: false },
      { step: 'confirmed', time: null, msg: null, done: false }
    ]
  });

  document.getElementById('request-text').value = '';
  _activeStatusReqId = newId;
  AppState.save();
  renderRequestList();
  renderActiveStatus(CL_DATA.requests[0]);
  showToast('Request ' + newId + ' logged! SMS updates will follow automatically.', 'success', '✅');

  // Auto-advance this new request through pipeline
  scheduleNewRequestAdvance(CL_DATA.requests[0]);
}

function scheduleNewRequestAdvance(req) {
  var steps = [
    { delay: 12000, nextStatus: 'verified',  msg: 'Verified by 2 nearby IVR sources + volunteer confirmation' },
    { delay: 28000, nextStatus: 'assigned',  msg: 'AI triage matched you with nearest available volunteer' },
    { delay: 50000, nextStatus: 'en_route',  msg: 'Volunteer is en route — live ETA 15–20 mins' }
  ];
  steps.forEach(function(step) {
    setTimeout(function() {
      if (req.status !== { verified: 'logged', assigned: 'verified', en_route: 'assigned' }[step.nextStatus]) return;
      req.sources = Math.min(3, req.sources + 1);
      req.confidence = req.sources >= 3 ? 'high' : req.sources >= 2 ? 'medium' : 'low';
      req.statusHistory.forEach(function(s) { if (s.active) { s.done = true; s.active = false; } });
      var newStep = req.statusHistory.find(function(s) { return s.step === step.nextStatus; });
      if (newStep) { newStep.done = true; newStep.active = true; newStep.time = getISTTimeStr(); newStep.msg = step.msg; }
      req.status = step.nextStatus;
      AppState.save();
      if (AppState.currentPortal === 'beneficiary') { renderRequestList(); if (_activeStatusReqId === req.id) renderActiveStatus(req); }
      showToast('📡 ' + req.id + ': ' + step.nextStatus.replace('_', ' '), 'info', '📡');
    }, step.delay);
  });
}

// ─── REQUEST LIST ───
function renderRequestList() {
  var el = document.getElementById('ben-requests');
  if (!el) return;

  var statusIcons  = { logged: '📝', verified: '✅', assigned: '👤', en_route: '🚗', delivered: '📦', confirmed: '🎉' };
  var statusLabels = { logged: 'Logged', verified: 'Verified', assigned: 'Assigned', en_route: 'En Route', delivered: 'Delivered', confirmed: 'Confirmed ✅' };

  var activeReqs = CL_DATA.requests.filter(function(r) { return r.status !== 'confirmed' && r.status !== 'delivered'; });

  if (activeReqs.length === 0) {
    el.innerHTML = '<div style="padding:20px;text-align:center;color:var(--text-muted)">All your requests have been fulfilled! Check the History portal.</div>';
    return;
  }

  el.innerHTML = activeReqs.slice(0, 6).map(function(req) {
    var activeClass = _activeStatusReqId === req.id ? 'style="border-color:var(--primary);background:rgba(255,107,53,0.05)"' : '';
    return '<div class="list-item" ' + activeClass + ' onclick="selectRequest(\'' + req.id + '\')">' +
      '<div style="font-size:22px">' + typeIcon(req.type) + '</div>' +
      '<div class="flex-1">' +
        '<div class="flex items-center gap-sm">' +
          '<span style="font-size:13px;font-weight:600">' + req.id + '</span>' +
          priorityBadge(req.priority) +
          (req.privacyShield ? '<span class="badge badge-purple">🛡️ Shielded</span>' : '') +
        '</div>' +
        '<div style="font-size:12px;color:var(--text-secondary);margin-top:3px">' + req.translatedText.slice(0, 55) + '...</div>' +
        '<div style="font-size:11px;color:var(--text-muted);margin-top:2px">📍 ' + req.location.zone + ' • 👥 ' + req.peopleCount + ' people</div>' +
      '</div>' +
      '<div style="text-align:right">' +
        '<div style="font-size:16px;margin-bottom:4px">' + (statusIcons[req.status] || '📋') + '</div>' +
        '<div style="font-size:11px;color:var(--text-secondary);font-weight:600">' + (statusLabels[req.status] || req.status) + '</div>' +
        buildConfidenceIndicator(req.confidence) +
      '</div>' +
    '</div>';
  }).join('');
}

function selectRequest(reqId) {
  _activeStatusReqId = reqId;
  var req = CL_DATA.requests.find(function(r) { return r.id === reqId; });
  if (req) {
    renderActiveStatus(req);
    renderRequestList(); // refresh border highlights
  }
}

function buildConfidenceIndicator(confidence) {
  var colors  = { high: 'var(--success)', medium: 'var(--warning)', low: 'var(--danger)' };
  var labels  = { high: 'High', medium: 'Med', low: 'Low' };
  return '<span style="font-size:10px;color:' + (colors[confidence] || 'var(--text-muted)') + ';font-weight:700">' + (labels[confidence] || '') + ' conf.</span>';
}

// ─── ACTIVE STATUS TIMELINE ───
function renderActiveStatus(req) {
  if (!req) req = CL_DATA.requests.find(function(r) { return r.id === _activeStatusReqId; }) || CL_DATA.requests[0];
  if (!req) return;
  _activeStatusReqId = req.id;

  var el = document.getElementById('ben-active-status');
  if (!el) return;

  var stepIcons  = { logged: '📝', verified: '✅', assigned: '👤', en_route: '🚗', delivered: '📦', confirmed: '🎉' };
  var stepLabels = { logged: 'Request Logged', verified: 'Verified', assigned: 'Volunteer Assigned', en_route: 'En Route', delivered: 'Delivered', confirmed: 'Confirmed' };

  var timelineHtml = req.statusHistory.map(function(step, i) {
    var dotClass = step.done ? (step.active ? 'active' : 'done') : 'pending';
    var dotContent = step.done ? (step.active ? '⟳' : '✓') : String(i + 1);
    var titleColor = step.active ? 'var(--primary)' : step.done ? 'var(--text-primary)' : 'var(--text-muted)';
    var lineDone = step.done && !step.active ? 'done' : '';
    var line = i < req.statusHistory.length - 1
      ? '<div class="timeline-line ' + lineDone + '"></div>'
      : '';
    return '<div class="timeline-item">' +
      '<div class="timeline-track">' +
        '<div class="timeline-dot ' + dotClass + '">' + dotContent + '</div>' +
        line +
      '</div>' +
      '<div class="timeline-content">' +
        '<div class="timeline-title" style="color:' + titleColor + '">' +
          (stepIcons[step.step] || '•') + ' ' + (stepLabels[step.step] || step.step) +
        '</div>' +
        (step.time ? '<div class="timeline-time">' + step.time + '</div>' : '') +
        (step.msg  ? '<div class="timeline-msg">'  + step.msg  + '</div>' : '') +
      '</div>' +
    '</div>';
  }).join('');

  var feedbackHtml = req.status === 'delivered'
    ? '<div style="margin-top:16px;padding:14px;background:rgba(39,174,96,0.1);border:1px solid rgba(39,174,96,0.3);border-radius:12px">' +
        '<div style="font-size:13px;font-weight:600;color:var(--success);margin-bottom:8px">📬 Was the help useful?</div>' +
        '<div class="flex gap-sm">' +
          '<button class="btn btn-success btn-sm" onclick="confirmDelivery(\'' + req.id + '\', true)">👍 Yes, very helpful</button>' +
          '<button class="btn btn-ghost btn-sm" onclick="confirmDelivery(\'' + req.id + '\', false)">⚠️ Partially helpful</button>' +
        '</div>' +
        '<textarea class="form-control" style="margin-top:10px;font-size:12px" placeholder="What else do you still need?" rows="2"></textarea>' +
      '</div>'
    : '';

  var confirmedBanner = req.status === 'confirmed'
    ? '<div style="background:rgba(39,174,96,0.12);border:1px solid rgba(39,174,96,0.3);border-radius:12px;padding:14px;margin-top:12px;text-align:center">' +
        '<div style="font-size:28px">🙏</div>' +
        '<div style="font-size:14px;font-weight:700;color:var(--success);margin-top:6px">Help Confirmed Received</div>' +
        '<div style="font-size:12px;color:var(--text-secondary);margin-top:4px">This request is fully resolved</div>' +
      '</div>'
    : '';

  el.innerHTML =
    '<div class="card">' +
      '<div class="card-header">' +
        '<span class="card-title"><span class="icon">📡</span> Live Status — ' + req.id + '</span>' +
        priorityBadge(req.priority) +
      '</div>' +
      '<div class="card-body">' +
        '<div style="margin-bottom:16px;padding:14px;background:rgba(255,255,255,0.03);border-radius:12px;border:1px solid var(--glass-border)">' +
          '<div style="font-size:13px;font-weight:600;margin-bottom:4px">' + typeIcon(req.type) + ' ' + req.translatedText + '</div>' +
          '<div style="font-size:12px;color:var(--text-secondary)">📍 ' + req.location.zone + ' &nbsp;•&nbsp; 👥 ' + req.peopleCount + ' people</div>' +
          '<div style="margin-top:10px">' + buildConfidenceDots(req.sources, req.confidence) + '</div>' +
        '</div>' +
        '<div class="timeline">' + timelineHtml + '</div>' +
        feedbackHtml +
        confirmedBanner +
      '</div>' +
    '</div>';
}

function confirmDelivery(reqId, helpful) {
  showToast(helpful ? '🙏 Thank you for confirming! This helps us improve.' : '📝 Feedback noted — coordinator will follow up.', 'success', '✅');
  var req = CL_DATA.requests.find(function(r) { return r.id === reqId; });
  if (req) {
    var delivered = req.statusHistory.find(function(s) { return s.step === 'delivered'; });
    if (delivered) delivered.active = false;
    var confirmed = req.statusHistory.find(function(s) { return s.step === 'confirmed'; });
    if (confirmed) {
      confirmed.done = true;
      confirmed.active = true;
      confirmed.time = getISTTimeStr();
      confirmed.msg = helpful ? 'Beneficiary confirmed: "Very helpful, thank you 🙏"' : 'Beneficiary confirmed: Partially helpful — follow-up needed';
    }
    req.status = 'confirmed';
    req.sources = 3;
    req.confidence = 'high';
  }
  renderRequestList();
  renderActiveStatus(req);
  AppState.save();
}

// ============================================================
// CRISISLINK — VOLUNTEER APP v1.0
// Mission board, SOS, training, emotional support, expense
// ============================================================

var _missionFilter = 'all';
var _hiddenVols = JSON.parse(localStorage.getItem('cl_vol_hidden') || '[]');

function setMissionFilter(f) { _missionFilter = f; renderMissionBoard(); }

function initVolunteer() {
  if (!AppState.currentVolunteer) AppState.currentVolunteer = CL_DATA.volunteers[0];
  renderVolunteerSwitcher();
  renderVolunteerHeader();
  renderMissionBoard();
  renderFatigueDashboard();
  renderExpenseWallet();
  renderReputationBoard();
  setTimeout(function() { initVolunteerMap(); }, 300);
}

function renderVolunteerHeader() {
  const el = document.getElementById('vol-header');
  if (!el) return;
  const v = AppState.currentVolunteer;
  const fatigueColor = v.fatigueScore < 40 ? 'var(--success)' : v.fatigueScore < 70 ? 'var(--warning)' : 'var(--danger)';

  el.innerHTML = `
    <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:16px;padding:20px;background:var(--glass-bg);border:1px solid var(--glass-border);border-radius:20px;margin-bottom:24px;backdrop-filter:blur(12px)">
      <div class="flex items-center gap-md">
        <div class="avatar avatar-lg avatar-${v.avatarColor}">${v.avatar}</div>
        <div>
          <div style="font-size:18px;font-weight:800">${v.name}</div>
          <div style="font-size:12px;color:var(--text-secondary)">🏅 ${v.level} &nbsp;•&nbsp; ⭐ ${v.reputationPoints} pts &nbsp;•&nbsp; ${v.vehicle}</div>
          <div class="flex gap-sm" style="margin-top:6px">
            ${v.skills.map(s => `<span class="badge badge-info text-xs">${s}</span>`).join('')}
          </div>
        </div>
      </div>
      <div class="flex items-center gap-lg">
        <div style="text-align:center">
          <div style="font-size:22px;font-weight:800;color:${fatigueColor}">${v.fatigueScore}%</div>
          <div style="font-size:11px;color:var(--text-muted)">FATIGUE</div>
          <div class="progress-bar-wrap" style="width:80px;margin-top:4px">
            <div class="progress-bar ${v.fatigueScore < 40 ? 'green' : v.fatigueScore < 70 ? 'warning' : 'danger'}" style="width:${v.fatigueScore}%"></div>
          </div>
        </div>
        <div style="text-align:center">
          <div style="font-size:22px;font-weight:800;color:var(--primary)">${v.missionsToday}/${v.maxPerDay}</div>
          <div style="font-size:11px;color:var(--text-muted)">TODAY</div>
        </div>
        <button class="sos-button" onclick="triggerSOS()" title="One-tap SOS — broadcasts your location">
          <span class="sos-icon">🆘</span>
          <span class="sos-text">SOS</span>
        </button>
      </div>
    </div>`;
}

function renderMissionBoard() {
  const el = document.getElementById('vol-missions');
  if (!el) return;
  const v = AppState.currentVolunteer;
  const all = CL_DATA.missions;

  const counts = {
    all:     all.length,
    mine:    all.filter(m => m.assignedTo === v.id).length,
    ongoing: all.filter(m => m.status === 'in_progress').length,
    open:    all.filter(m => m.status === 'open' && !m.assignedTo).length,
    done:    all.filter(m => m.status === 'completed').length
  };

  let missions = all;
  if (_missionFilter === 'mine')    missions = all.filter(m => m.assignedTo === v.id);
  else if (_missionFilter === 'ongoing') missions = all.filter(m => m.status === 'in_progress');
  else if (_missionFilter === 'open')    missions = all.filter(m => m.status === 'open' && !m.assignedTo);
  else if (_missionFilter === 'done')    missions = all.filter(m => m.status === 'completed');

  const priorityOrder = { critical: 0, urgent: 1, important: 2, normal: 3 };
  const sorted = [...missions].sort((a, b) => (priorityOrder[a.priority]||3) - (priorityOrder[b.priority]||3));

  const filterDefs = [
    { id: 'all',     emoji: '📋', label: 'All' },
    { id: 'mine',    emoji: '🦺', label: 'My Tasks' },
    { id: 'ongoing', emoji: '🔴', label: 'Ongoing' },
    { id: 'open',    emoji: '🟡', label: 'Open' },
    { id: 'done',    emoji: '✅', label: 'Done' }
  ];
  const tabsHtml = '<div style="display:flex;gap:6px;flex-wrap:wrap;padding-bottom:12px;margin-bottom:12px;border-bottom:1px solid var(--glass-border)">' +
    filterDefs.map(f => {
      const a = _missionFilter === f.id;
      return `<button onclick="setMissionFilter('${f.id}')" style="padding:5px 12px;border-radius:20px;border:1px solid ${a ? 'var(--primary)' : 'var(--glass-border)'};background:${a ? 'rgba(255,107,53,0.15)' : 'transparent'};color:${a ? 'var(--primary)' : 'var(--text-muted)'};font-size:12px;font-weight:600;cursor:pointer;white-space:nowrap;transition:all .2s">${f.emoji} ${f.label} <span style="opacity:.6">(${counts[f.id]})</span></button>`;
    }).join('') + '</div>';

  if (sorted.length === 0) {
    el.innerHTML = tabsHtml + '<div style="text-align:center;padding:32px;color:var(--text-muted)"><div style="font-size:36px;margin-bottom:8px">📋</div><div>No missions in this category</div></div>';
    return;
  }

  el.innerHTML = tabsHtml + sorted.map(m => {
    const isAssigned = m.assignedTo === v.id;
    const isOpen = !m.assignedTo && m.status === 'open';
    const req = CL_DATA.requests.find(r => r.id === m.requestId);
    const vulnerability = req?.vulnerabilities?.length ? `⚠️ ${req.vulnerabilities.join(', ')}` : '';
    const peopleCount = req?.peopleCount || 1;

    const cardBorder = m.priority === 'critical' ? 'rgba(231,76,60,0.4)' : m.priority === 'urgent' ? 'rgba(243,156,18,0.3)' : 'var(--glass-border)';
    const cardBg = m.priority === 'critical' ? 'rgba(231,76,60,0.05)' : m.priority === 'urgent' ? 'rgba(243,156,18,0.04)' : 'var(--glass-bg)';

    return `
      <div style="background:${cardBg};border:1px solid ${cardBorder};border-radius:16px;padding:16px;margin-bottom:12px;transition:all .25s">
        <div class="flex items-center gap-sm" style="margin-bottom:10px">
          <span style="font-size:22px">${typeIcon(m.type)}</span>
          <div class="flex-1">
            <div class="flex items-center gap-sm flex-wrap">
              ${priorityBadge(m.priority)}
              ${!m.safeRoute ? '<span class="badge badge-critical">⚠️ Unsafe Route</span>' : '<span class="badge badge-success">✅ Safe Route</span>'}
              ${isAssigned ? '<span class="badge badge-info">📍 Your Mission</span>' : ''}
            </div>
            <div style="font-size:14px;font-weight:700;margin-top:4px">${m.title}</div>
          </div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:12px">
          <div style="text-align:center;padding:8px;background:rgba(255,255,255,0.03);border-radius:8px;border:1px solid var(--glass-border)">
            <div style="font-size:16px;font-weight:700;color:var(--accent)">${m.distance}</div>
            <div style="font-size:10px;color:var(--text-muted)">DISTANCE</div>
          </div>
          <div style="text-align:center;padding:8px;background:rgba(255,255,255,0.03);border-radius:8px;border:1px solid var(--glass-border)">
            <div style="font-size:16px;font-weight:700;color:var(--warning)">${m.eta}</div>
            <div style="font-size:10px;color:var(--text-muted)">SAFE ETA</div>
          </div>
          <div style="text-align:center;padding:8px;background:rgba(255,255,255,0.03);border-radius:8px;border:1px solid var(--glass-border)">
            <div style="font-size:16px;font-weight:700;color:var(--primary)">👥 ${peopleCount}</div>
            <div style="font-size:10px;color:var(--text-muted)">PEOPLE</div>
          </div>
        </div>
        ${m.hazards.length ? `
          <div style="background:rgba(243,156,18,0.08);border:1px solid rgba(243,156,18,0.2);border-radius:8px;padding:10px;margin-bottom:10px;font-size:12px">
            ⚠️ <strong>Hazards:</strong> ${m.hazards.join(' • ')}
          </div>` : ''}
        ${vulnerability ? `<div style="font-size:12px;color:var(--warning);margin-bottom:10px">${vulnerability}</div>` : ''}
        ${m.trainingRequired && !m.trainingCompleted ? `
          <div style="background:rgba(155,89,182,0.1);border:1px solid rgba(155,89,182,0.25);border-radius:8px;padding:10px;margin-bottom:10px;font-size:12px;color:var(--purple)">
            📚 Training required before accepting: <strong>${m.trainingRequired}</strong>
          </div>` : ''}
        <div class="flex gap-sm">
          ${isOpen ? `
            <button class="btn ${m.trainingRequired && !m.trainingCompleted ? 'btn-warning' : 'btn-primary'} btn-sm flex-1"
              onclick="${m.trainingRequired && !m.trainingCompleted ? `openTraining('${m.trainingRequired}')` : `acceptMission('${m.id}')`}">
              ${m.trainingRequired && !m.trainingCompleted ? '📚 Complete Training First' : '✅ Accept Mission'}
            </button>` : ''}
          ${isAssigned ? `
            <button class="btn btn-success btn-sm flex-1" onclick="completeMission('${m.id}')">
              ✅ Mark Complete
            </button>` : ''}
          <button class="btn btn-ghost btn-sm" onclick="showRouteAlert('${m.id}')">🗺️ Route</button>
        </div>
      </div>`;
  }).join('');
}

function acceptMission(missionId) {
  const m = CL_DATA.missions.find(x => x.id === missionId);
  if (!m) return;
  const v = AppState.currentVolunteer;
  if (v.missionsToday >= v.maxPerDay) {
    showToast('⚠️ Daily mission limit reached. Rest recommended.', 'warning', '⚠️');
    return;
  }
  m.assignedTo = v.id;
  m.status = 'in_progress';
  v.missionsToday++;
  v.fatigueScore = Math.min(100, v.fatigueScore + 8);
  const req = CL_DATA.requests.find(r => r.id === m.requestId);
  if (req) req.status = 'assigned';
  showToast(`Mission ${missionId} accepted! Safest route calculated.`, 'success', '🗺️');
  renderMissionBoard();
  renderVolunteerHeader();
  AppState.save();
}

function completeMission(missionId) {
  const m = CL_DATA.missions.find(x => x.id === missionId);
  if (!m) return;
  const v = AppState.currentVolunteer;
  m.status = 'completed';
  v.reputationPoints += 50;
  v.fatigueScore = Math.min(100, v.fatigueScore + 12);
  const req = CL_DATA.requests.find(r => r.id === m.requestId);
  if (req) req.status = 'delivered';
  showToast(`Mission complete! +50 reputation points. 🏅`, 'success', '🏅');
  renderMissionBoard();
  renderVolunteerHeader();
  renderReputationBoard();
  AppState.save();
}

function showRouteAlert(missionId) {
  const m = CL_DATA.missions.find(x => x.id === missionId);
  if (!m) return;
  if (!m.safeRoute) {
    showToast('⚠️ Unsafe areas detected on direct route — alternative calculated!', 'danger', '🚨');
  } else {
    showToast('✅ Route confirmed safe — no hazards detected', 'success', '🗺️');
  }
  // Scroll to map
  document.getElementById('vol-map')?.scrollIntoView({ behavior: 'smooth' });
}

function triggerSOS() {
  AppState.sosActive = true;
  const v = AppState.currentVolunteer;
  // Simulate GPS coordinates
  const lat = (v.location.lat + (Math.random() - 0.5) * 0.01).toFixed(6);
  const lng = (v.location.lng + (Math.random() - 0.5) * 0.01).toFixed(6);

  const modal = document.getElementById('modal-sos');
  if (modal) {
    document.getElementById('sos-coords').textContent = `${lat}, ${lng}`;
    openModal('modal-sos');
  }
  showToast('🆘 SOS signal sent to NGO coordinators!', 'danger', '🆘');

  // Auto-notify NGO
  setTimeout(() => {
    v.sosHistory.push({ time: new Date().toLocaleTimeString(), location: `${lat},${lng}`, resolved: false });
    showToast('📱 Coordinator Priya notified — help dispatched', 'warning', '📱');
  }, 3000);
}

function renderFatigueDashboard() {
  const el = document.getElementById('vol-fatigue');
  if (!el) return;
  const v = AppState.currentVolunteer;
  const fatigueColor = v.fatigueScore < 40 ? '#27AE60' : v.fatigueScore < 70 ? '#F39C12' : '#E74C3C';
  const status = v.fatigueScore < 40 ? 'Good to go! 💪' : v.fatigueScore < 70 ? 'Moderate — take breaks 🧘' : 'High risk — rotation recommended ⚠️';
  const r = 40, circ = 2 * Math.PI * r, dash = (v.fatigueScore / 100) * circ;

  el.innerHTML = `
    <div class="flex items-center gap-lg" style="margin-bottom:16px">
      <div style="position:relative;width:100px;height:100px;flex-shrink:0">
        <svg width="100" height="100" viewBox="0 0 100 100" style="transform:rotate(-90deg)">
          <circle cx="50" cy="50" r="40" stroke="rgba(255,255,255,0.06)" stroke-width="8" fill="none"/>
          <circle cx="50" cy="50" r="40" stroke="${fatigueColor}" stroke-width="8" fill="none"
            stroke-dasharray="${dash} ${circ}" stroke-linecap="round" style="transition:stroke-dasharray 1s ease"/>
        </svg>
        <div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center">
          <div style="font-size:22px;font-weight:800;color:${fatigueColor}">${v.fatigueScore}%</div>
          <div style="font-size:10px;color:var(--text-muted)">FATIGUE</div>
        </div>
      </div>
      <div class="flex-1">
        <div style="font-size:14px;font-weight:600;margin-bottom:8px">${status}</div>
        <div class="flex flex-col gap-sm">
          <div>
            <div class="flex flex-between text-xs text-muted mb-sm"><span>Today's missions</span><span>${v.missionsToday}/${v.maxPerDay}</span></div>
            <div class="progress-bar-wrap"><div class="progress-bar orange" style="width:${(v.missionsToday/v.maxPerDay)*100}%"></div></div>
          </div>
          <div>
            <div class="flex flex-between text-xs text-muted mb-sm"><span>Weekly missions</span><span>${v.missionsWeek}/${v.maxPerWeek}</span></div>
            <div class="progress-bar-wrap"><div class="progress-bar teal" style="width:${(v.missionsWeek/v.maxPerWeek)*100}%"></div></div>
          </div>
        </div>
      </div>
    </div>
    <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-bottom:16px">
      <div style="padding:12px;background:rgba(255,255,255,0.03);border-radius:10px;border:1px solid var(--glass-border);text-align:center">
        <div style="font-size:20px;font-weight:800;color:var(--accent)">${v.missionsWeek}</div>
        <div style="font-size:11px;color:var(--text-muted)">This Week</div>
      </div>
      <div style="padding:12px;background:rgba(255,255,255,0.03);border-radius:10px;border:1px solid var(--glass-border);text-align:center">
        <div style="font-size:20px;font-weight:800;color:var(--success)">89</div>
        <div style="font-size:11px;color:var(--text-muted)">All-Time</div>
      </div>
    </div>
    ${v.fatigueScore > 65 ? `
      <div style="background:rgba(231,76,60,0.1);border:1px solid rgba(231,76,60,0.25);border-radius:10px;padding:12px;font-size:12px;color:var(--danger);margin-bottom:12px">
        ⚠️ <strong>Rotation recommended</strong> — switching to low-intensity tasks protects your health and everyone's safety.
      </div>` : ''}
    <div style="display:flex;gap:8px;margin-top:10px">
      <button class="btn btn-ghost btn-sm" style="flex:1" onclick="requestRotation()">🔄 Rotation</button>
      <button class="btn btn-warning btn-sm" style="flex:2" onclick="openRestRequestModal()">⏸ Request 15-Min Rest</button>
    </div>`;
}

function requestRotation() {
  showToast('Rotation request sent to coordinator — expect reassignment shortly', 'info', '🔄');
}

function openRestRequestModal() {
  const v = AppState.currentVolunteer;
  const body = document.getElementById('rest-modal-body');
  if (!body) return;
  body.innerHTML = `
    <div style="background:rgba(255,255,255,0.03);border:1px solid var(--glass-border);border-radius:12px;padding:16px;margin-bottom:16px">
      <div style="font-size:12px;color:var(--text-secondary);margin-bottom:8px">Volunteer ID: <span style="color:var(--primary);font-weight:600">${v.id}</span></div>
      <div style="display:flex;justify-content:space-between;margin-bottom:8px">
        <span style="font-size:14px">Current Fatigue Level:</span>
        <span style="font-size:14px;font-weight:700;color:${v.fatigueScore > 70 ? 'var(--danger)' : 'var(--warning)'}">${v.fatigueScore}%</span>
      </div>
      <div style="display:flex;justify-content:space-between;margin-bottom:8px">
        <span style="font-size:14px">Missions Completed Today:</span>
        <span style="font-size:14px;font-weight:700">${v.missionsToday}/${v.maxPerDay}</span>
      </div>
    </div>
    <div style="font-size:13px;color:var(--text-muted)">System Recommendation: <strong style="color:${v.fatigueScore > 65 ? 'var(--warning)' : 'var(--success)'}">${v.fatigueScore > 65 ? 'AUTHORIZE REST (High Risk)' : 'REST OPTIONAL (Manageable fatigue)'}</strong></div>
    <div style="font-size:12px;color:var(--text-secondary);margin-top:16px">As the Area Coordinator, you are reviewing a formal rest authorization. Operational capacity will temporarily drop in this zone if granted.</div>
  `;
  openModal('modal-rest-request');
}

function handleRestDecision(granted) {
  const v = AppState.currentVolunteer;
  closeModal('modal-rest-request');
  if (granted) {
    v.fatigueScore = Math.max(0, v.fatigueScore - 25);
    showToast('Rest Request AUTHORIZED. ' + v.name + ' is on a 15-min break.', 'success', '⏸');
    renderFatigueDashboard();
    renderVolunteerHeader();
  } else {
    showToast('Rest Request DENIED. Critical operational need for ' + v.name, 'danger', '🚨');
  }
}

function renderExpenseWallet() {
  const el = document.getElementById('vol-expenses');
  if (!el) return;
  const v = AppState.currentVolunteer;
  // Sync the wallet to the global donations pool
  const budget = (typeof CL_DATA.getGlobalFundPool === 'function') ? CL_DATA.getGlobalFundPool() : 400000;
  
  const total   = v.expenses.reduce(function(s, e) { return s + e.amount; }, 0);
  const reimbursed = v.expenses.filter(function(e) { return e.status === 'reimbursed'; }).reduce(function(s, e) { return s + e.amount; }, 0);
  const pending  = v.expenses.filter(function(e) { return e.status === 'pending'; }).reduce(function(s, e) { return s + e.amount; }, 0);
  const available = budget; // Shared pool available
  
  // Use 4L as visual baseline for percentage
  const usedPct  = Math.min(100, Math.round(total / 400000 * 100));
  const usedColor = usedPct < 50 ? 'green' : usedPct < 80 ? 'warning' : 'danger';

  el.innerHTML = `
    <!-- Budget Overview -->
    <div style="background:rgba(255,107,53,0.06);border:1px solid rgba(255,107,53,0.2);border-radius:14px;padding:16px;margin-bottom:16px">
      <div class="flex items-center gap-sm" style="margin-bottom:12px">
        <span style="font-size:16px">💰</span>
        <div class="flex-1">
          <div style="font-size:12px;color:var(--text-muted);font-weight:600;text-transform:uppercase" title="Synced with NGO Donations Pool">Network Fund Pool</div>
          <div style="font-size:22px;font-weight:800;color:var(--primary)">₹${(budget/100000).toFixed(1)}L</div>
        </div>
        <div style="text-align:right">
          <div style="font-size:12px;color:var(--text-muted)">Available</div>
          <div style="font-size:18px;font-weight:800;color:${available > 0 ? 'var(--success)' : 'var(--danger)'}">${formatINR(available)}</div>
        </div>
      </div>
      <div class="progress-bar-wrap" style="margin-bottom:6px">
        <div class="progress-bar ${usedColor}" style="width:${usedPct}%"></div>
      </div>
      <div style="font-size:11px;color:var(--text-muted)">You spent ${formatINR(total)} from network funds</div>
    </div>

    <!-- Summary Row -->
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:16px">
      <div style="text-align:center;padding:12px;background:rgba(39,174,96,0.1);border:1px solid rgba(39,174,96,0.25);border-radius:10px">
        <div style="font-size:16px;font-weight:800;color:var(--success)">${formatINR(reimbursed)}</div>
        <div style="font-size:10px;color:var(--text-muted)">REIMBURSED</div>
      </div>
      <div style="text-align:center;padding:12px;background:rgba(243,156,18,0.1);border:1px solid rgba(243,156,18,0.25);border-radius:10px">
        <div style="font-size:16px;font-weight:800;color:var(--warning)">${formatINR(pending)}</div>
        <div style="font-size:10px;color:var(--text-muted)">PENDING UPI</div>
      </div>
      <div style="text-align:center;padding:12px;background:rgba(255,255,255,0.03);border:1px solid var(--glass-border);border-radius:10px">
        <div style="font-size:16px;font-weight:800;color:var(--text-primary)">${formatINR(total)}</div>
        <div style="font-size:10px;color:var(--text-muted)">TOTAL SPENT</div>
      </div>
    </div>

    <!-- Expense List -->
    <div style="max-height:200px;overflow-y:auto;margin-bottom:12px">
      ${v.expenses.map(function(e) {
        var catIcon = e.category.includes('Fuel') ? '⛽' : e.category.includes('Medical') ? '🏥' : e.category.includes('Food') ? '🍱' : e.category.includes('Water') ? '💧' : e.category.includes('Shelter') || e.category.includes('Tarpaulin') ? '🏕️' : '🛒';
        return '<div style="display:flex;align-items:center;gap:12px;padding:12px;border-radius:10px;border:1px solid var(--glass-border);background:rgba(255,255,255,0.02);margin-bottom:8px">' +
          '<div style="font-size:20px">' + catIcon + '</div>' +
          '<div class="flex-1">' +
            '<div style="font-size:13px;font-weight:600">' + e.category + '</div>' +
            '<div style="font-size:11px;color:var(--text-muted)">' + e.id + ' • ' + e.date + '</div>' +
          '</div>' +
          '<div style="text-align:right">' +
            '<div style="font-size:15px;font-weight:700">' + formatINR(e.amount) + '</div>' +
            '<span class="badge ' + (e.status === 'reimbursed' ? 'badge-success' : 'badge-warning') + '" style="font-size:10px">' +
              (e.status === 'reimbursed' ? '✅ Paid' : '⏳ UPI Pending') +
            '</span>' +
          '</div>' +
        '</div>';
      }).join('')}
    </div>

    <!-- Add Expense -->
    <div style="border:2px dashed rgba(255,255,255,0.1);border-radius:12px;padding:20px;text-align:center;cursor:pointer;transition:all .25s"
      onclick="addExpense()" onmouseenter="this.style.borderColor='var(--primary)'" onmouseleave="this.style.borderColor='rgba(255,255,255,0.1)'">
      <div style="font-size:28px;margin-bottom:6px">📸</div>
      <div style="font-size:13px;font-weight:600;color:var(--text-secondary)">Snap receipt → Instant UPI reimbursement</div>
      <div style="font-size:11px;color:var(--text-muted);margin-top:4px">Tap to upload or simulate</div>
    </div>`;
}

function addExpense() {
  const amounts = [8500, 12000, 18000, 25000, 31000];
  const categories = ['Fuel — field ops', 'Emergency Supplies', 'Food for Beneficiaries', 'Medical Items', 'Transport Hire'];
  const v = AppState.currentVolunteer;
  const amount = amounts[Math.floor(Math.random() * amounts.length)];
  const cat = categories[Math.floor(Math.random() * categories.length)];
  const newId = 'EXP-NEW-' + (v.expenses.length + 1);
  v.expenses.unshift({
    id: newId, amount, category: cat,
    date: new Date().toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata' }),
    status: 'pending', receipt: true
  });
  showToast('Receipt for ' + formatINR(amount) + ' uploaded! UPI reimbursement queued.', 'success', '💸');
  setTimeout(function() {
    const exp = v.expenses.find(function(e) { return e.id === newId; });
    if (exp) { exp.status = 'reimbursed'; renderExpenseWallet(); }
    showToast(formatINR(amount) + ' transferred via UPI in 3 seconds! 🎉', 'success', '💰');
  }, 3000);
  renderExpenseWallet();
}

function renderReputationBoard() {
  const el = document.getElementById('vol-reputation');
  if (!el) return;
  const v = AppState.currentVolunteer;
  el.innerHTML = `
    <div style="text-align:center;padding:20px 0 16px;border-bottom:1px solid var(--glass-border);margin-bottom:16px">
      ${buildScoreCircle(v.reputationPoints, 2000, 'var(--primary)', 'pts')}
      <div style="margin-top:8px;font-size:14px;font-weight:700">${v.level}</div>
      <div style="font-size:12px;color:var(--text-muted)">Next: ${2000 - v.reputationPoints < 0 ? '🏆 Max' : (2000 - v.reputationPoints) + ' pts to Legend'}</div>
    </div>
    <div style="font-size:12px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:.5px;margin-bottom:8px">Leaderboard</div>
    ${CL_DATA.leaderboard.map((entry, i) => `
      <div style="display:flex;align-items:center;gap:10px;padding:10px;border-radius:10px;background:${i === 0 ? 'rgba(255,107,53,0.08)' : 'transparent'};border:1px solid ${i === 0 ? 'rgba(255,107,53,0.2)' : 'transparent'};margin-bottom:6px">
        <div style="font-size:16px;min-width:28px;text-align:center">${i === 0 ? '🏆' : i === 1 ? '🥈' : i === 2 ? '🥉' : '#' + entry.rank}</div>
        <div class="flex-1">
          <div style="font-size:13px;font-weight:600">${entry.name}</div>
          <div style="font-size:11px;color:var(--text-muted)">${entry.org} • ${entry.missions} missions</div>
        </div>
        <div style="font-size:14px;font-weight:700;color:${i === 0 ? 'var(--primary)' : 'var(--text-primary)'}">⭐ ${entry.points}</div>
      </div>`).join('')}`;
}

function openTraining(moduleKey) {
  const module = CL_DATA.trainings[moduleKey];
  if (!module) return;
  AppState.trainingModal = { open: true, moduleId: moduleKey, card: 0, quizActive: false, quizScore: 0, answered: [] };
  renderTrainingModal(module);
  openModal('modal-training');
}

function renderTrainingModal(module) {
  if (!module) return;
  const state = AppState.trainingModal;
  const totalCards = module.cards.length;
  const quizStarted = state.quizActive;

  const contentEl = document.getElementById('training-content');
  const progressEl = document.getElementById('training-progress');
  if (!contentEl) return;

  if (!quizStarted) {
    const card = module.cards[state.card];
    if (progressEl) {
      progressEl.innerHTML = module.cards.map((_, i) => `
        <div class="swipe-card-progress-dot ${i < state.card ? 'done' : i === state.card ? 'active' : ''}"></div>`).join('') +
        '<div class="swipe-card-progress-dot">Quiz</div>';
    }
    contentEl.innerHTML = `
      <div class="swipe-card">
        <div style="font-size:52px">${card.icon}</div>
        <div style="font-size:18px;font-weight:800">${card.title}</div>
        <div style="font-size:14px;color:var(--text-secondary);max-width:320px;text-align:center;line-height:1.6">${card.body}</div>
        <div style="font-size:12px;color:var(--text-muted)">${state.card + 1} of ${totalCards}</div>
      </div>
      <div class="flex gap-sm" style="margin-top:16px">
        ${state.card > 0 ? `<button class="btn btn-ghost flex-1" onclick="trainingNav(-1)">← Back</button>` : ''}
        <button class="btn btn-primary flex-1" onclick="trainingNav(1)">
          ${state.card < totalCards - 1 ? 'Next →' : '📝 Take Quiz →'}
        </button>
      </div>`;
  } else {
    renderQuiz(module);
  }
}

function trainingNav(dir) {
  const state = AppState.trainingModal;
  const module = CL_DATA.trainings[state.moduleId];
  if (!module) return;
  state.card += dir;
  if (state.card >= module.cards.length) {
    state.quizActive = true;
    state.card = 0;
    renderQuiz(module);
  } else {
    state.card = Math.max(0, state.card);
    renderTrainingModal(module);
  }
}

function renderQuiz(module) {
  const state = AppState.trainingModal;
  const q = module.quiz[state.card];
  const totalQ = module.quiz.length;
  if (!q) return;

  const contentEl = document.getElementById('training-content');
  const progressEl = document.getElementById('training-progress');
  if (progressEl) {
    progressEl.innerHTML = module.quiz.map((_, i) => `
      <div class="swipe-card-progress-dot ${i < state.card ? 'done' : i === state.card ? 'active' : ''}"></div>`).join('');
  }
  if (contentEl) {
    contentEl.innerHTML = `
      <div style="background:rgba(255,255,255,0.03);border:1px solid var(--glass-border);border-radius:14px;padding:20px;margin-bottom:16px">
        <div style="font-size:11px;color:var(--text-muted);margin-bottom:8px;font-weight:600">QUESTION ${state.card + 1} OF ${totalQ}</div>
        <div style="font-size:15px;font-weight:700;line-height:1.4">${q.q}</div>
      </div>
      <div>
        ${q.opts.map((opt, i) => `
          <button class="quiz-option ${state.answered[state.card] !== undefined ? (i === q.correct ? 'correct' : state.answered[state.card] === i ? 'wrong' : '') : ''}"
            onclick="answerQuiz(${i})" id="quiz-opt-${i}">
            <span class="quiz-letter">${'ABCD'[i]}</span>${opt}
          </button>`).join('')}
      </div>
      ${state.answered[state.card] !== undefined ? `
        <div style="padding:12px;border-radius:10px;${state.answered[state.card] === q.correct ? 'background:rgba(39,174,96,0.1);border:1px solid rgba(39,174,96,0.3);color:var(--success)' : 'background:rgba(231,76,60,0.1);border:1px solid rgba(231,76,60,0.3);color:var(--danger)'};margin-top:8px;font-size:13px;font-weight:600">
          ${state.answered[state.card] === q.correct ? '✅ Correct!' : '❌ Incorrect — correct: ' + q.opts[q.correct]}
        </div>
        <button class="btn btn-primary btn-w-full" style="margin-top:12px" onclick="nextQuizQ()">
          ${state.card < totalQ - 1 ? 'Next Question →' : '🏁 See Results'}
        </button>` : ''}`;
  }
}

function answerQuiz(optIdx) {
  const state = AppState.trainingModal;
  if (state.answered[state.card] !== undefined) return;
  state.answered[state.card] = optIdx;
  const module = CL_DATA.trainings[state.moduleId];
  const q = module.quiz[state.card];
  if (optIdx === q.correct) state.quizScore++;
  renderQuiz(module);
}

function nextQuizQ() {
  const state = AppState.trainingModal;
  const module = CL_DATA.trainings[state.moduleId];
  if (!module) return;
  state.card++;
  if (state.card >= module.quiz.length) {
    // Show results
    const pass = state.quizScore >= 2;
    const contentEl = document.getElementById('training-content');
    if (contentEl) {
      contentEl.innerHTML = `
        <div style="text-align:center;padding:20px">
          <div style="font-size:60px;margin-bottom:12px">${pass ? '🏅' : '📚'}</div>
          <div style="font-size:22px;font-weight:800;margin-bottom:8px">${pass ? 'Training Passed!' : 'Try Again'}</div>
          <div style="font-size:14px;color:var(--text-secondary);margin-bottom:20px">${state.quizScore}/${module.quiz.length} correct — ${pass ? 'You are now certified for this task.' : 'You need 2/3 to pass.'}</div>
          ${pass ? `<button class="btn btn-success btn-w-full" onclick="completedTraining('${state.moduleId}');closeModal('modal-training')">✅ Unlock Mission</button>` : `<button class="btn btn-warning btn-w-full" onclick="restartTraining()">🔄 Retry Training</button>`}
        </div>`;
    }
  } else {
    renderQuiz(module);
  }
}

function restartTraining() {
  const state = AppState.trainingModal;
  state.card = 0; state.quizActive = false; state.quizScore = 0; state.answered = [];
  const module = CL_DATA.trainings[state.moduleId];
  if (module) renderTrainingModal(module);
}

function completedTraining(moduleKey) {
  CL_DATA.missions.forEach(m => { if (m.trainingRequired === moduleKey) m.trainingCompleted = true; });
  showToast(`✅ Certified in ${moduleKey}! Missions now unlocked.`, 'success', '🏅');
  renderMissionBoard();
}

function openSupportModal() {
  const state = AppState.supportModal;
  const responses = CL_DATA.supportResponses;
  if (!state.messages.length) {
    state.messages.push({ role: 'ai', text: responses.greetings[0] });
  }
  renderSupportModal();
  openModal('modal-support');
}

function renderSupportModal() {
  const el = document.getElementById('support-messages');
  if (!el) return;
  const state = AppState.supportModal;
  el.innerHTML = state.messages.map(m => `
    <div class="chat-bubble ${m.role}" style="white-space:pre-line">${m.text}</div>`).join('');
  el.scrollTop = el.scrollHeight;
}

function sendSupportMessage() {
  const input = document.getElementById('support-input');
  if (!input?.value.trim()) return;
  const text = input.value.trim();
  const state = AppState.supportModal;
  state.messages.push({ role: 'user', text });
  input.value = '';
  renderSupportModal();

  // Simple AI response logic
  const responses = CL_DATA.supportResponses;
  let reply;
  const lc = text.toLowerCase();

  setTimeout(() => {
    if (lc.includes('breath') || lc.includes('breathing') || lc.includes('calm')) {
      reply = responses.breathing[0];
    } else if (lc.includes('heavy') || lc.includes('trauma') || lc.includes('difficult') || lc.includes('hard') || lc.includes('bad')) {
      reply = responses.heavy[Math.floor(Math.random() * responses.heavy.length)];
    } else {
      reply = responses.default[Math.floor(Math.random() * responses.default.length)];
    }
    state.messages.push({ role: 'ai', text: reply });
    renderSupportModal();
  }, 1000);
}

function initVolunteerMap() {
  const mapEl = document.getElementById('vol-map-container');
  if (!mapEl) return;

  // If map already exists and container is same, just invalidate
  if (volMap) {
    try { volMap.invalidateSize(true); } catch(e) {}
    return;
  }

  try {
    volMap = L.map('vol-map-container', {
      zoomControl:     true,
      scrollWheelZoom: true,
      dragging:        true,
      tap:             true,
      touchZoom:       true,
      doubleClickZoom: true,
      boxZoom:         true,
      keyboard:        true
    }).setView([19.073, 72.878], 14);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors', maxZoom: 19
    }).addTo(volMap);

    // Scale control
    L.control.scale({ imperial: false }).addTo(volMap);

    // Volunteer marker
    const v = AppState.currentVolunteer;
    const volIcon = L.divIcon({
      html: '<div style="background:#FF6B35;border:3px solid white;border-radius:50%;width:36px;height:36px;display:flex;align-items:center;justify-content:center;font-size:16px;box-shadow:0 4px 14px rgba(255,107,53,0.6)">🦺</div>',
      iconSize: [36, 36], iconAnchor: [18, 18], className: ''
    });
    if (v && v.location) {
      L.marker([v.location.lat, v.location.lng], { icon: volIcon })
        .addTo(volMap)
        .bindPopup('<b>' + v.name + '</b><br>📍 Your Position<br>🏅 ' + (v.level || 'Volunteer'));
    }

    // Hazard zones
    (CL_DATA.constraints || []).forEach(function(hz) {
      const color = hz.type === 'flood' ? '#3498DB' : hz.type === 'riot' ? '#E74C3C' : '#F39C12';
      L.circle([hz.lat, hz.lng], {
        radius: hz.radius, color: color, fillColor: color, fillOpacity: 0.18, weight: 2
      }).addTo(volMap).bindPopup('<b>' + hz.label + '</b><br>Type: ' + hz.type);
    });

    // Mission markers
    (CL_DATA.missions || []).filter(function(m) { return m.status === 'open' || m.assignedTo; }).forEach(function(m) {
      const req = CL_DATA.requests.find(function(r) { return r.id === m.requestId; });
      if (!req || !req.location) return;
      const pinColor = m.priority === 'critical' ? '#E74C3C' : m.priority === 'urgent' ? '#F39C12' : '#4ECDC4';
      const pinIcon = L.divIcon({
        html: '<div style="background:' + pinColor + ';border:2px solid white;border-radius:50%;width:28px;height:28px;display:flex;align-items:center;justify-content:center;font-size:13px;box-shadow:0 2px 8px rgba(0,0,0,0.4)">📍</div>',
        iconSize: [28, 28], iconAnchor: [14, 28], className: ''
      });
      L.marker([req.location.lat, req.location.lng], { icon: pinIcon })
        .addTo(volMap)
        .bindPopup('<b>' + m.title + '</b><br>Priority: ' + m.priority + '<br>ETA: ' + m.eta);
    });

    // Force size recalculation
    setTimeout(function() {
      if (volMap) volMap.invalidateSize(true);
    }, 600);
  } catch(e) {
    console.warn('Volunteer Map init failed:', e);
  }
}

// ═══════════════════════════════════════════════
// VOLUNTEER SWITCHER
// ═══════════════════════════════════════════════
function renderVolunteerSwitcher() {
  const el = document.getElementById('vol-switcher');
  if (!el) return;
  const curr = AppState.currentVolunteer || CL_DATA.volunteers[0];
  const avatarBg = { orange: '#FF6B35', teal: '#4ECDC4', green: '#27AE60', purple: '#9B59B6' };

  const cards = CL_DATA.volunteers.map(v => {
    const isActive  = curr && curr.id === v.id;
    const isHidden  = _hiddenVols.includes(v.id);
    const bg        = avatarBg[v.avatarColor] || '#FF6B35';
    const hideIcon  = isHidden ? '👁' : '🚫';
    const hideTitle = isHidden ? 'Unhide' : 'Hide volunteer';
    return `
      <div class="vol-card ${isActive ? 'active' : ''} ${isHidden ? 'hidden-vol' : ''}"
           onclick="switchVolunteer('${v.id}')" title="${v.name}">
        <div class="vol-avatar" style="background:${bg}">
          ${v.avatar}
          <button class="vol-hide-btn" onclick="event.stopPropagation();toggleHideVol('${v.id}')" title="${hideTitle}">${hideIcon}</button>
        </div>
        <div class="vol-name" style="color:${isActive ? 'var(--primary)' : isHidden ? 'var(--text-muted)' : 'var(--text-secondary)'}">
          ${v.name.split(' ')[0]}
          ${isHidden ? '<br><span style="font-size:9px;color:var(--danger)">hidden</span>' : ''}
        </div>
      </div>`;
  }).join('');

  el.innerHTML = `
    <div style="display:flex;align-items:center;gap:16px;padding:14px 20px;
      background:var(--glass-bg);border:1px solid var(--glass-border);
      border-radius:16px;margin-bottom:20px;backdrop-filter:blur(12px)">
      <div style="font-size:11px;font-weight:700;color:var(--text-muted);
        text-transform:uppercase;letter-spacing:.5px;flex-shrink:0">View Volunteer</div>
      <div style="display:flex;gap:14px;flex:1;overflow-x:auto;padding:4px 0">${cards}</div>
      <button class="btn btn-primary btn-sm" onclick="openModal('modal-register')">
        + Register
      </button>
    </div>`;
}

function switchVolunteer(id) {
  const v = CL_DATA.volunteers.find(x => x.id === id);
  if (!v) return;
  AppState.currentVolunteer = v;

  // Properly destroy old map before switching
  if (volMap) {
    try { volMap.remove(); } catch(e) {}
    volMap = null;
  }
  const mapEl = document.getElementById('vol-map-container');
  if (mapEl) mapEl.innerHTML = '';

  renderVolunteerSwitcher();
  renderVolunteerHeader();
  renderMissionBoard();
  renderFatigueDashboard();
  renderExpenseWallet();
  renderReputationBoard();
  setTimeout(function() { initVolunteerMap(); }, 500);
  showToast('Viewing ' + v.name + ' — ' + v.level, 'info', '🦺');
}

function toggleHideVol(id) {
  const idx = _hiddenVols.indexOf(id);
  if (idx === -1) {
    _hiddenVols.push(id);
    showToast('Volunteer hidden from mission assignments', 'warning', '🚫');
  } else {
    _hiddenVols.splice(idx, 1);
    showToast('Volunteer is now visible and active again', 'success', '✅');
  }
  localStorage.setItem('cl_vol_hidden', JSON.stringify(_hiddenVols));
  renderVolunteerSwitcher();
}

// ═══════════════════════════════════════════════
// SKILL PILL TOGGLE (Registration Modal)
// ═══════════════════════════════════════════════
function toggleSkillPill(btn) {
  btn.classList.toggle('selected');
}

// ═══════════════════════════════════════════════
// VOLUNTEER REGISTRATION
// ═══════════════════════════════════════════════
function registerVolunteer() {
  const name  = (document.getElementById('reg-name')  || {}).value?.trim();
  const phone = (document.getElementById('reg-phone') || {}).value?.trim();
  const zone  = (document.getElementById('reg-zone')  || {}).value || 'Mumbai';
  const vehicle = (document.getElementById('reg-vehicle') || {}).value || 'None';
  const emergency = (document.getElementById('reg-emergency') || {}).value?.trim();

  if (!name)  { showToast('Please enter your full name', 'danger', '⚠️'); return; }
  if (!phone) { showToast('Please enter your phone number', 'danger', '⚠️'); return; }

  const skillBtns = document.querySelectorAll('#reg-skills .skill-pill.selected');
  const skills = Array.from(skillBtns).map(b => b.dataset.skill).filter(Boolean);

  const avatarColors = ['orange','teal','green','purple'];
  const avatarEmojis = ['🦺','🧑‍⚕️','💪','🌟','🤝','🏃'];
  const newId = 'VOL-' + String(CL_DATA.volunteers.length + 1).padStart(3, '0');

  const newVol = {
    id: newId, name, phone,
    avatar: avatarEmojis[Math.floor(Math.random() * avatarEmojis.length)],
    avatarColor: avatarColors[CL_DATA.volunteers.length % avatarColors.length],
    status: 'active', level: 'New Volunteer', zone,
    skills: skills.length ? skills : ['General Assistance'],
    vehicle: vehicle !== 'None' ? vehicle : null,
    emergencyContact: emergency || 'Not provided',
    reputation: 0, deliveries: 0, missionCount: 0,
    hoursThisWeek: 0, totalHours: 0,
    location: { lat: 19.072 + Math.random() * 0.02, lng: 72.870 + Math.random() * 0.03 },
    fatigue: 0, walletBudget: 400000,
    expenses: [],
    trainingCompleted: [],
    registeredAt: new Date().toISOString()
  };

  CL_DATA.volunteers.push(newVol);

  // Persist registered volunteers to localStorage
  const savedVols = JSON.parse(localStorage.getItem('cl_registered_vols') || '[]');
  savedVols.push(newVol);
  localStorage.setItem('cl_registered_vols', JSON.stringify(savedVols));

  closeModal('modal-register');
  // Reset form
  ['reg-name','reg-phone','reg-emergency'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  document.querySelectorAll('#reg-skills .skill-pill').forEach(b => b.classList.remove('selected'));

  showToast('Welcome, ' + name + '! You\'re now registered 🎉', 'success', '🦺');
  showToast('Viewing your new volunteer profile now', 'info', '👤');

  // Switch to new volunteer
  setTimeout(function() {
    AppState.currentVolunteer = newVol;
    renderVolunteerSwitcher();
    renderVolunteerHeader();
    renderMissionBoard();
    renderFatigueDashboard();
    renderExpenseWallet();
    renderReputationBoard();
  }, 800);
}

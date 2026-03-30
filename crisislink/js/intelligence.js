// ============================================================
// CRISISLINK — INTELLIGENCE DASHBOARD v1.0
// Truth control, priority engine, predictions, feedback loop
// ============================================================

let intelCharts = {};

function initIntelligence() {
  renderTruthControl();
  renderPriorityEngine();
  renderLastMile();
  renderStrengthManager();
  renderOfflineFallback();
  renderFeedbackLoop();
  renderPredictions();
  renderIncentiveSystem();
  setTimeout(renderIntelCharts, 300);
}

// ─── TRUTH CONTROL ENGINE ───
function renderTruthControl() {
  const el = document.getElementById('intel-truth');
  if (!el) return;

  el.innerHTML = `
    <div style="margin-bottom:16px">
      <div style="font-size:12px;color:var(--text-muted);font-weight:600;text-transform:uppercase;letter-spacing:.5px;margin-bottom:12px">Verification Pipeline</div>
      ${CL_DATA.requests.slice(0, 4).map(req => {
        const conf = req.confidence;
        const pct = { high: 100, medium: 60, low: 25 }[conf] || 30;
        const color = { high: 'var(--success)', medium: 'var(--warning)', low: 'var(--danger)' }[conf];
        const action = { high: '🚀 Full Deploy', medium: '⚡ Limited Help', low: '⏳ Hold — need more' }[conf];
        return `
          <div style="background:rgba(255,255,255,0.02);border:1px solid var(--glass-border);border-radius:12px;padding:14px;margin-bottom:10px">
            <div class="flex items-center gap-sm" style="margin-bottom:10px">
              <span style="font-size:16px">${typeIcon(req.type)}</span>
              <div class="flex-1">
                <div style="font-size:13px;font-weight:600">${req.id} — ${req.translatedText.slice(0, 45)}...</div>
                <div style="font-size:11px;color:var(--text-muted)">📍 ${req.location.zone}</div>
              </div>
              <span style="font-size:13px;font-weight:700;color:${color}">${pct}%</span>
            </div>
            <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:10px">
              ${[
                { src: '📞 IVR Report', active: req.sources >= 1 },
                { src: '🦺 Vol. Confirm', active: req.sources >= 2 },
                { src: '🏛️ Authority', active: req.sources >= 3 }
              ].map(s => `
                <div style="text-align:center;padding:8px;border-radius:8px;background:${s.active ? 'rgba(39,174,96,0.1)' : 'rgba(255,255,255,0.03)'};border:1px solid ${s.active ? 'rgba(39,174,96,0.3)' : 'rgba(255,255,255,0.08)'};font-size:11px;color:${s.active ? 'var(--success)' : 'var(--text-muted)'}">
                  ${s.src}<br>${s.active ? '✅' : '○'}
                </div>`).join('')}
            </div>
            <div style="margin-bottom:8px">
              <div class="progress-bar-wrap"><div class="progress-bar ${conf === 'high' ? 'green' : conf === 'medium' ? 'warning' : 'danger'}" style="width:${pct}%"></div></div>
            </div>
            <div class="flex items-center gap-sm">
              <span style="font-size:12px;color:${color};font-weight:700">→ ${action}</span>
              ${req.sources < 3 ? `<button class="btn btn-ghost btn-sm" onclick="requestMoreSources('${req.id}')">🔔 Request Sources</button>` : ''}
            </div>
          </div>`;
      }).join('')}
    </div>`;
}

function requestMoreSources(id) {
  const req = CL_DATA.requests.find(r => r.id === id);
  if (!req) return;
  showToast(`Requesting corroboration for ${id} from nearby volunteers & authorities`, 'info', '🔔');
  setTimeout(() => {
    if (req.sources < 3) { req.sources++; if (req.sources >= 3) req.confidence = 'high'; else if (req.sources >= 2) req.confidence = 'medium'; }
    renderTruthControl();
    showToast(`New source confirmed for ${id}! Confidence updated.`, 'success', '✅');
  }, 2500);
}

// ─── PRIORITY ENGINE ───
function renderPriorityEngine() {
  const el = document.getElementById('intel-priority');
  if (!el) return;

  const sorted = [...CL_DATA.requests].sort((a, b) => {
    const order = { critical: 0, urgent: 1, important: 2, normal: 3 };
    if (order[a.priority] !== order[b.priority]) return order[a.priority] - order[b.priority];
    const vulnScore = (r) => (r.vulnerabilities?.includes('children') ? 3 : 0) + (r.vulnerabilities?.includes('elderly') ? 2 : 0);
    return vulnScore(b) - vulnScore(a);
  });

  el.innerHTML = `
    <div style="margin-bottom:12px;font-size:12px;color:var(--text-muted)">
      🧠 AI Triage: Life-threatening → Urgent → Important → Normal, weighted by vulnerability & time sensitivity
    </div>
    ${sorted.slice(0, 5).map((req, i) => {
      const vulStr = req.vulnerabilities?.map(v => v === 'children' ? '👶 Children' : '👴 Elderly').join(', ') || '';
      const timeSensitive = req.priority === 'critical' ? '⚡ Now' : req.priority === 'urgent' ? '🔴 2h' : '🟡 6h';
      return `
        <div style="display:flex;gap:12px;align-items:center;padding:12px;border-radius:10px;background:${i === 0 ? 'rgba(231,76,60,0.06)' : 'rgba(255,255,255,0.02)'};border:1px solid ${i === 0 ? 'rgba(231,76,60,0.25)' : 'var(--glass-border)'};margin-bottom:8px">
          <div style="font-size:20px;font-weight:800;color:${i === 0 ? 'var(--danger)' : 'var(--text-muted)'};min-width:28px;text-align:center">#${i + 1}</div>
          <div class="flex-1">
            <div class="flex items-center gap-sm flex-wrap">
              ${priorityBadge(req.priority)}
              ${vulStr ? `<span style="font-size:11px;color:var(--warning)">${vulStr}</span>` : ''}
            </div>
            <div style="font-size:13px;font-weight:600;margin-top:3px">${req.translatedText.slice(0, 50)}...</div>
            <div style="font-size:11px;color:var(--text-muted);margin-top:2px">👥 ${req.peopleCount} people • ${req.location.zone}</div>
          </div>
          <div style="text-align:right;flex-shrink:0">
            <div style="font-size:13px;font-weight:700">${timeSensitive}</div>
            <div style="font-size:11px;color:var(--text-muted)">Respond by</div>
          </div>
        </div>`;
    }).join('')}`;
}

// ─── LAST MILE CONSTRAINTS ───
function renderLastMile() {
  const el = document.getElementById('intel-lastmile');
  if (!el) return;

  const typeInfo = {
    flood:    { icon: '🌊', color: 'var(--info)',    label: 'Flood' },
    riot:     { icon: '⚠️', color: 'var(--danger)',  label: 'Unsafe Zone' },
    blockage: { icon: '🚧', color: 'var(--warning)', label: 'Blockage' }
  };

  el.innerHTML = `
    <div style="padding:12px;background:rgba(52,152,219,0.1);border:1px solid rgba(52,152,219,0.25);border-radius:10px;margin-bottom:14px;font-size:12px;color:var(--text-secondary)">
      ⚠️ Ground constraints update every 15 min from volunteer field reports + local authority feeds. Always trust <strong style="color:var(--accent)">Safest Viable Route</strong> over shortest.
    </div>
    ${CL_DATA.constraints.map(hz => {
      const t = typeInfo[hz.type];
      return `
        <div style="display:flex;gap:12px;align-items:flex-start;padding:12px;border-radius:10px;background:rgba(255,255,255,0.02);border:1px solid var(--glass-border);margin-bottom:8px">
          <div style="font-size:22px">${t.icon}</div>
          <div class="flex-1">
            <div class="flex items-center gap-sm">
              <span class="badge ${hz.severity === 'critical' ? 'badge-critical' : 'badge-urgent'}">${t.label}</span>
              <span style="font-size:12px;font-weight:600">${hz.label}</span>
            </div>
            <div style="font-size:11px;color:var(--text-muted);margin-top:4px">📍 ${hz.lat.toFixed(4)}°N, ${hz.lng.toFixed(4)}°E • Radius: ${hz.radius}m</div>
          </div>
          <div style="text-align:right">
            <button class="btn btn-ghost btn-sm" onclick="addConstraintNote('${hz.id}')">📝 Update</button>
          </div>
        </div>`;
    }).join('')}
    <button class="btn btn-warning btn-sm btn-w-full" style="margin-top:8px" onclick="addConstraint()">+ Report New Hazard</button>`;
}

function addConstraintNote(id) { showToast(`Constraint ${id} updated with field report 📝`, 'info', '📝'); }
function addConstraint() {
  showToast('New hazard report submitted to coordinators', 'warning', '⚠️');
  CL_DATA.constraints.push({ id: 'HAZ-NEW', type: 'blockage', severity: 'warning', label: 'New reported blockage', lat: 19.070, lng: 72.880, radius: 100 });
  renderLastMile();
}

// ─── VOLUNTEER STRENGTH MANAGER ───
function renderStrengthManager() {
  const el = document.getElementById('intel-strength');
  if (!el) return;

  el.innerHTML = `
    <div style="margin-bottom:12px;display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">
      ${[
        { label: 'High Fatigue', count: CL_DATA.volunteers.filter(v => v.fatigueScore > 65).length, color: 'var(--danger)' },
        { label: 'Active', count: CL_DATA.volunteers.filter(v => v.status === 'active').length, color: 'var(--primary)' },
        { label: 'Available', count: CL_DATA.volunteers.filter(v => v.status === 'available').length, color: 'var(--success)' }
      ].map(s => `
        <div style="text-align:center;padding:12px;background:rgba(255,255,255,0.03);border:1px solid var(--glass-border);border-radius:10px">
          <div style="font-size:22px;font-weight:800;color:${s.color}">${s.count}</div>
          <div style="font-size:11px;color:var(--text-muted)">${s.label}</div>
        </div>`).join('')}
    </div>
    ${CL_DATA.volunteers.map(v => {
      const fc = v.fatigueScore < 40 ? 'var(--success)' : v.fatigueScore < 70 ? 'var(--warning)' : 'var(--danger)';
      const limitReached = v.missionsToday >= v.maxPerDay;
      return `
        <div style="display:flex;align-items:center;gap:12px;padding:12px;border-radius:10px;border:1px solid ${v.fatigueScore > 65 ? 'rgba(231,76,60,0.25)' : 'var(--glass-border)'};background:${v.fatigueScore > 65 ? 'rgba(231,76,60,0.05)' : 'rgba(255,255,255,0.02)'};margin-bottom:8px">
          <div class="avatar avatar-sm avatar-${v.avatarColor}">${v.avatar}</div>
          <div class="flex-1">
            <div style="font-size:13px;font-weight:600">${v.name}</div>
            <div class="flex items-center gap-sm" style="margin-top:4px">
              <div class="progress-bar-wrap" style="width:70px">
                <div class="progress-bar ${v.fatigueScore < 40 ? 'green' : v.fatigueScore < 70 ? 'warning' : 'danger'}" style="width:${v.fatigueScore}%;height:4px"></div>
              </div>
              <span style="font-size:11px;color:${fc}">${v.fatigueScore}% fatigue</span>
            </div>
          </div>
          <div style="text-align:right">
            <div style="font-size:12px;font-weight:600">${v.missionsToday}/${v.maxPerDay} today</div>
            ${limitReached ? `<span class="badge badge-critical text-xs">Limit</span>` : v.fatigueScore > 65 ? `<button class="btn btn-ghost btn-sm" onclick="rotateVolunteer('${v.id}')">🔄 Rotate</button>` : `<span class="badge badge-success text-xs">Ready</span>`}
          </div>
        </div>`;
    }).join('')}`;
}

function rotateVolunteer(id) {
  const v = CL_DATA.volunteers.find(x => x.id === id);
  if (!v) return;
  v.fatigueScore = Math.max(0, v.fatigueScore - 20);
  v.status = 'available';
  showToast(`${v.name} rotated to low-intensity tasks. Fatigue reduced. 🔄`, 'success', '🔄');
  renderStrengthManager();
  renderVolunteerHeader();
}

// ─── OFFLINE FALLBACK ───
function renderOfflineFallback() {
  const el = document.getElementById('intel-offline');
  if (!el) return;

  el.innerHTML = `
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px;padding:16px;background:rgba(243,156,18,0.08);border:1px solid rgba(243,156,18,0.2);border-radius:12px">
      <div>
        <div style="font-size:14px;font-weight:700">Offline Fallback Mode</div>
        <div style="font-size:12px;color:var(--text-secondary);margin-top:2px">SMS-only, pre-downloaded tasks, decentralized control</div>
      </div>
      <label class="toggle">
        <input type="checkbox" id="offline-toggle" ${AppState.offlineMode ? 'checked' : ''} onchange="toggleOfflineMode(this.checked)">
        <span class="toggle-slider"></span>
      </label>
    </div>
    <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin-bottom:14px">
      ${[
        { icon: '📱', label: 'SMS Mode', desc: '2-way IVR + SMS for zero-internet areas', active: true },
        { icon: '📋', label: 'Pre-downloaded Tasks', desc: 'Top 50 tasks synced to volunteer devices offline', active: true },
        { icon: '🏘️', label: 'Local Leader Control', desc: 'Zone leaders can operate without central system', active: true },
        { icon: '🔄', label: 'Auto-sync on Reconnect', desc: 'All offline actions sync when connectivity returns', active: true }
      ].map(f => `
        <div style="padding:12px;background:rgba(255,255,255,0.03);border:1px solid var(--glass-border);border-radius:10px">
          <div style="font-size:22px;margin-bottom:6px">${f.icon}</div>
          <div style="font-size:13px;font-weight:600;margin-bottom:4px">${f.label}</div>
          <div style="font-size:11px;color:var(--text-secondary)">${f.desc}</div>
          <span class="badge badge-success text-xs" style="margin-top:6px">Active</span>
        </div>`).join('')}
    </div>
    <button class="btn btn-warning btn-sm btn-w-full" onclick="runOfflineDrill()">🧪 Simulate Offline Scenario</button>`;
}

function runOfflineDrill() {
  toggleOfflineMode(true);
  showToast('📴 Offline drill started — all requests routed via SMS only', 'warning', '📴');
  setTimeout(() => {
    toggleOfflineMode(false);
    showToast('✅ Drill complete — system recovered. 47 SMS actions queued & synced.', 'success', '✅');
  }, 5000);
}

// ─── FEEDBACK LOOP ───
function renderFeedbackLoop() {
  const el = document.getElementById('intel-feedback');
  if (!el) return;

  const feedbacks = [
    { reqId: 'REQ-004', rating: 'useful', msg: 'Water arrived clean and enough. Thank you!', validated: true, time: '10:45 AM' },
    { reqId: 'REQ-001', rating: 'partial', msg: 'Medicine came but dosage instructions not clear.', validated: false, time: '11:20 AM' },
    { reqId: 'REQ-007', rating: 'useful', msg: 'Food packets were good. Need more blankets still.', validated: true, time: '09:30 AM' }
  ];

  el.innerHTML = `
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:14px">
      ${[
        { label: 'Useful', count: 12, color: 'var(--success)' },
        { label: 'Partial', count: 4, color: 'var(--warning)' },
        { label: 'Pending', count: 8, color: 'var(--text-muted)' }
      ].map(s => `
        <div style="text-align:center;padding:10px;background:rgba(255,255,255,0.03);border:1px solid var(--glass-border);border-radius:10px">
          <div style="font-size:20px;font-weight:800;color:${s.color}">${s.count}</div>
          <div style="font-size:11px;color:var(--text-muted)">${s.label}</div>
        </div>`).join('')}
    </div>
    ${feedbacks.map(f => `
      <div style="padding:12px;border-radius:10px;background:rgba(255,255,255,0.02);border:1px solid var(--glass-border);margin-bottom:8px">
        <div class="flex items-center gap-sm" style="margin-bottom:8px">
          <span class="badge ${f.rating === 'useful' ? 'badge-success' : 'badge-warning'}">${f.rating === 'useful' ? '👍 Useful' : '⚠️ Partial'}</span>
          <span style="font-size:12px;color:var(--text-muted)">${f.reqId}</span>
          <span style="font-size:11px;color:var(--text-muted);margin-left:auto">${f.time}</span>
        </div>
        <div style="font-size:13px;color:var(--text-secondary);margin-bottom:6px">"${f.msg}"</div>
        ${!f.validated ? `<button class="btn btn-ghost btn-sm" onclick="validateFeedback(this)">✅ Validate & Close</button>` : `<span style="font-size:11px;color:var(--success)">✅ Validated</span>`}
      </div>`).join('')}`;
}

function validateFeedback(btn) {
  btn.parentElement.innerHTML += '<br><span style="font-size:11px;color:var(--success)">✅ Validated</span>';
  btn.remove();
  showToast('Feedback validated — insights shared with coordinators 📊', 'success', '✅');
}

// ─── PREDICTIONS ───
function renderPredictions() {
  const el = document.getElementById('intel-predictions');
  if (!el) return;

  const severityStyle = { high: { badge: 'badge-critical', icon: '🔴' }, medium: { badge: 'badge-urgent', icon: '🟡' }, low: { badge: 'badge-important', icon: '🟢' } };

  el.innerHTML = CL_DATA.predictions.map(pred => {
    const sev = severityStyle[pred.severity];
    return `
      <div style="padding:16px;border-radius:14px;background:rgba(255,255,255,0.02);border:1px solid var(--glass-border);margin-bottom:14px">
        <div class="flex items-center gap-sm" style="margin-bottom:10px">
          <span style="font-size:20px">${sev.icon}</span>
          <div class="flex-1">
            <div class="flex items-center gap-sm flex-wrap">
              <span class="badge ${sev.badge}">${pred.type.replace('_', ' ').toUpperCase()}</span>
              <span style="font-size:13px;font-weight:700">${pred.title}</span>
            </div>
          </div>
          <div style="text-align:right;flex-shrink:0">
            <div style="font-size:18px;font-weight:800;color:var(--primary)">${pred.confidence}%</div>
            <div style="font-size:10px;color:var(--text-muted)">confidence</div>
          </div>
        </div>
        <p style="font-size:13px;color:var(--text-secondary);margin-bottom:10px">${pred.desc}</p>
        <div style="background:rgba(255,165,0,0.08);border:1px solid rgba(255,165,0,0.2);border-radius:8px;padding:10px;font-size:12px;margin-bottom:10px">
          💡 <strong>Recommendation:</strong> ${pred.recommendation}
        </div>
        <div style="display:flex;align-items:flex-end;gap:2px;height:40px;margin-bottom:10px">
          ${pred.trend.map((v, i) => {
            const maxVal = Math.max(...pred.trend);
            const h = Math.round((v / maxVal) * 100);
            const isLast = i === pred.trend.length - 1;
            return `<div style="flex:1;height:${h}%;background:${isLast ? 'var(--primary)' : 'rgba(255,255,255,0.1)'};border-radius:2px 2px 0 0;transition:height .5s"></div>`;
          }).join('')}
        </div>
        <button class="btn btn-accent btn-sm btn-w-full" onclick="actOnPrediction('${pred.id}')">🚀 Pre-Position Resources</button>
      </div>`;
  }).join('');
}

function actOnPrediction(id) {
  const pred = CL_DATA.predictions.find(p => p.id === id);
  if (!pred) return;
  showToast(`Resources pre-positioning initiated for ${pred.zone} 🚀`, 'success', '🚀');
  showToast(`Alert sent to 3 NGOs for coordinated response`, 'info', '📢');
}

// ─── INCENTIVE SYSTEM ───
function renderIncentiveSystem() {
  const el = document.getElementById('intel-incentives');
  if (!el) return;

  const ngoCredibility = CL_DATA.ngos.map(n => ({ name: n.name, score: n.credibility, vols: n.volunteers }));

  el.innerHTML = `
    <div class="tab-bar" id="inc-tab-bar">
      <button class="tab-btn active" data-tab="inc-tab-volunteers" onclick="incTabSwitch('inc-tab-volunteers')">🦺 Volunteers</button>
      <button class="tab-btn" data-tab="inc-tab-ngos" onclick="incTabSwitch('inc-tab-ngos')">🏢 NGOs</button>
    </div>
    <div id="inc-tab-volunteers">
      ${CL_DATA.leaderboard.map((entry, i) => `
        <div style="display:flex;align-items:center;gap:12px;padding:12px;border-radius:10px;background:${i === 0 ? 'rgba(255,107,53,0.08)' : 'rgba(255,255,255,0.02)'};border:1px solid ${i === 0 ? 'rgba(255,107,53,0.2)' : 'var(--glass-border)'};margin-bottom:8px">
          <div style="font-size:20px;min-width:28px;text-align:center">${i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : '#' + entry.rank}</div>
          <div class="flex-1">
            <div style="font-size:13px;font-weight:700">${entry.name}</div>
            <div style="font-size:11px;color:var(--text-muted)">${entry.org} • ${entry.missions} missions</div>
            <span class="badge badge-info text-xs">${entry.badge}</span>
          </div>
          <div style="text-align:right">
            <div style="font-size:16px;font-weight:800;color:var(--primary)">⭐ ${entry.points}</div>
            <div class="progress-bar-wrap" style="width:80px;margin-top:4px">
              <div class="progress-bar orange" style="width:${Math.round(entry.points/2000*100)}%"></div>
            </div>
          </div>
        </div>`).join('')}
    </div>
    <div id="inc-tab-ngos" class="hidden">
      ${ngoCredibility.map(n => `
        <div style="display:flex;align-items:center;gap:12px;padding:12px;border-radius:10px;border:1px solid var(--glass-border);background:rgba(255,255,255,0.02);margin-bottom:8px">
          <div style="font-size:32px">🏢</div>
          <div class="flex-1">
            <div style="font-size:14px;font-weight:700">${n.name}</div>
            <div style="font-size:12px;color:var(--text-muted)">${n.vols} volunteers</div>
          </div>
          <div style="text-align:right">
            <div style="font-size:20px;font-weight:800;color:var(--accent)">${n.score}%</div>
            <div style="font-size:10px;color:var(--text-muted)">credibility</div>
          </div>
        </div>`).join('')}
    </div>`;
}

function incTabSwitch(tabId) {
  document.querySelectorAll('#inc-tab-bar .tab-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === tabId));
  ['inc-tab-volunteers', 'inc-tab-ngos'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.classList.toggle('hidden', id !== tabId);
  });
}

// ─── CHARTS (Chart.js) ───
function renderIntelCharts() {
  renderRequestTrendChart();
  renderResourceChart();
}

function renderRequestTrendChart() {
  const canvas = document.getElementById('chart-requests');
  if (!canvas) return;
  if (intelCharts.requests) intelCharts.requests.destroy();

  intelCharts.requests = new Chart(canvas, {
    type: 'line',
    data: {
      labels: ['06:00', '07:00', '08:00', '09:00', '10:00', '11:00', '12:00'],
      datasets: [
        {
          label: 'Requests',
          data: [2, 6, 14, 22, 31, 38, 42],
          borderColor: '#FF6B35', backgroundColor: 'rgba(255,107,53,0.1)',
          tension: 0.4, fill: true, pointRadius: 4, pointBackgroundColor: '#FF6B35'
        },
        {
          label: 'Deliveries',
          data: [1, 3, 8, 15, 22, 26, 31],
          borderColor: '#27AE60', backgroundColor: 'rgba(39,174,96,0.08)',
          tension: 0.4, fill: true, pointRadius: 4, pointBackgroundColor: '#27AE60'
        }
      ]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { labels: { color: '#A0AABE', font: { family: 'Inter', size: 12 } } } },
      scales: {
        x: { ticks: { color: '#6B7A99', font: { family: 'Inter', size: 11 } }, grid: { color: 'rgba(255,255,255,0.04)' } },
        y: { ticks: { color: '#6B7A99', font: { family: 'Inter', size: 11 } }, grid: { color: 'rgba(255,255,255,0.04)' } }
      }
    }
  });
}

function renderResourceChart() {
  const canvas = document.getElementById('chart-resources');
  if (!canvas) return;
  if (intelCharts.resources) intelCharts.resources.destroy();

  intelCharts.resources = new Chart(canvas, {
    type: 'doughnut',
    data: {
      labels: ['Food', 'Medical', 'Water', 'Shelter', 'Other'],
      datasets: [{
        data: [38, 24, 18, 14, 6],
        backgroundColor: ['#FF6B35', '#E74C3C', '#3498DB', '#9B59B6', '#6B7A99'],
        borderWidth: 0, hoverOffset: 8
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: {
        legend: { position: 'right', labels: { color: '#A0AABE', font: { family: 'Inter', size: 12 }, padding: 12 } }
      },
      cutout: '65%'
    }
  });
}

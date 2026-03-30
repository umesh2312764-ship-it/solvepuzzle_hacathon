// ============================================================
// CRISISLINK — NOTIFICATION STORE v2.0
// Badge = active request count | Click = request detail modal
// ============================================================

var NotifStore = {
  _key: 'cl_notifications',

  _getIST: function() {
    var now = new Date();
    var istOffset = 5.5 * 60 * 60 * 1000;
    var ist = new Date(now.getTime() + now.getTimezoneOffset() * 60000 + istOffset);
    var H  = String(ist.getHours()).padStart(2, '0');
    var M  = String(ist.getMinutes()).padStart(2, '0');
    var DD = String(ist.getDate()).padStart(2, '0');
    var MON = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][ist.getMonth()];
    return { time: H + ':' + M + ' IST', date: DD + ' ' + MON };
  },

  getAll: function() {
    try { return JSON.parse(localStorage.getItem(this._key) || '[]'); } catch(e) { return []; }
  },

  add: function(msg, type, icon, requestId) {
    var t = this._getIST();
    var all = this.getAll();
    all.unshift({
      id: Date.now(),
      msg: msg,
      type: type || 'info',
      icon: icon || 'ℹ️',
      time: t.time,
      date: t.date,
      read: false,
      requestId: requestId || null
    });
    if (all.length > 75) all.splice(75);
    try { localStorage.setItem(this._key, JSON.stringify(all)); } catch(e) {}
    this.updateBadge();
  },

  // Badge = count of ACTIVE (ongoing + pending) requests, not total notifications
  getActiveRequestCount: function() {
    if (typeof CL_DATA === 'undefined' || !CL_DATA.requests) return 0;
    var activeStatuses = ['logged', 'verified', 'assigned', 'en_route'];
    return CL_DATA.requests.filter(function(r) {
      return activeStatuses.indexOf(r.status) !== -1;
    }).length;
  },

  getUnreadCount: function() {
    return this.getAll().filter(function(n) { return !n.read; }).length;
  },

  markAllRead: function() {
    var all = this.getAll().map(function(n) { n.read = true; return n; });
    try { localStorage.setItem(this._key, JSON.stringify(all)); } catch(e) {}
    this.updateBadge();
  },

  clear: function() {
    try { localStorage.removeItem(this._key); } catch(e) {}
    this.updateBadge();
    var el = document.getElementById('notif-list');
    if (el) el.innerHTML = '<div style="text-align:center;padding:40px;color:var(--text-muted)"><div style="font-size:32px;margin-bottom:8px">🔔</div><div>No notifications</div></div>';
  },

  // Badge shows ACTIVE REQUESTS (ongoing + pending)
  updateBadge: function() {
    var badge = document.getElementById('notif-badge');
    if (!badge) return;
    var count = this.getActiveRequestCount();
    if (count > 0) {
      badge.textContent = count > 99 ? '99+' : String(count);
      badge.classList.remove('hidden');
      badge.title = count + ' active request' + (count !== 1 ? 's' : '') + ' (ongoing + pending)';
    } else {
      badge.classList.add('hidden');
    }
  },

  renderList: function() {
    var el = document.getElementById('notif-list');
    if (!el) return;

    // Summary header
    var activeCount = this.getActiveRequestCount();
    var active = (typeof CL_DATA !== 'undefined' && CL_DATA.requests)
      ? CL_DATA.requests.filter(function(r) {
          return ['logged','verified','assigned','en_route'].indexOf(r.status) !== -1;
        })
      : [];

    var summaryHtml = '<div style="padding:12px 16px 8px;background:rgba(255,107,53,0.06);border-bottom:1px solid rgba(255,107,53,0.15)">' +
      '<div style="font-size:11px;font-weight:700;color:var(--primary);text-transform:uppercase;letter-spacing:.5px;margin-bottom:8px">🔴 Active Requests (' + activeCount + ')</div>' +
      (active.length === 0
        ? '<div style="font-size:12px;color:var(--text-muted)">No active requests right now</div>'
        : active.map(function(r) {
          var statusLabels = { logged: '📝 Logged', verified: '✅ Verified', assigned: '👤 Assigned', en_route: '🚗 En Route' };
          var mission = (typeof CL_DATA !== 'undefined') ? CL_DATA.missions.find(function(m) { return m.requestId === r.id; }) : null;
          var vol = (mission && mission.assignedTo && typeof CL_DATA !== 'undefined')
            ? CL_DATA.volunteers.find(function(v) { return v.id === mission.assignedTo; })
            : null;
          return '<div onclick="closeNotifAndOpenDetail(\'' + r.id + '\')" style="display:flex;align-items:center;gap:10px;padding:6px 0;cursor:pointer;border-bottom:1px solid rgba(255,255,255,0.04)">' +
            '<span style="font-size:12px;font-weight:700;color:var(--accent);flex-shrink:0">' + r.id + '</span>' +
            '<div style="flex:1;min-width:0">' +
              '<div style="font-size:11px;color:var(--text-secondary);overflow:hidden;white-space:nowrap;text-overflow:ellipsis">' + r.translatedText.slice(0, 40) + '…</div>' +
              '<div style="font-size:10px;color:var(--text-muted)">' + (statusLabels[r.status] || r.status) + (vol ? ' • 🦺 ' + vol.name : '') + '</div>' +
            '</div>' +
            '<span style="font-size:10px;color:var(--warning);flex-shrink:0">▸</span>' +
          '</div>';
        }).join('')
      ) +
    '</div>';

    var all = this.getAll();
    var bgMap = { success: 'rgba(39,174,96,0.07)', danger: 'rgba(231,76,60,0.07)', warning: 'rgba(243,156,18,0.07)', info: 'rgba(78,205,196,0.05)' };

    var listHtml = (all.length === 0)
      ? '<div style="text-align:center;padding:32px;color:var(--text-muted)"><div style="font-size:32px;margin-bottom:8px">🔔</div><div style="font-size:13px">No notifications yet</div></div>'
      : all.slice(0, 30).map(function(n) {
        var bg  = n.read ? 'transparent' : (bgMap[n.type] || bgMap.info);
        var dot = n.read ? '' : '<div style="width:7px;height:7px;border-radius:50%;background:var(--primary);flex-shrink:0;margin-top:7px"></div>';
        var clickable = n.requestId ? 'onclick="closeNotifAndOpenDetail(\'' + n.requestId + '\')" style="cursor:pointer;"' : '';
        return '<div ' + clickable + ' style="display:flex;gap:12px;padding:10px 16px;border-bottom:1px solid rgba(255,255,255,0.04);background:' + bg + ';transition:background .15s' + (n.requestId ? ';cursor:pointer' : '') + '">' +
          '<div style="font-size:18px;flex-shrink:0;margin-top:2px">' + n.icon + '</div>' +
          '<div style="flex:1;min-width:0">' +
            (n.requestId ? '<div style="font-size:10px;font-weight:700;color:var(--accent);margin-bottom:2px">' + n.requestId + '</div>' : '') +
            '<div style="font-size:12px;color:' + (n.read ? 'var(--text-secondary)' : 'var(--text-primary)') + ';line-height:1.4">' + n.msg + '</div>' +
            '<div style="font-size:10px;color:var(--text-muted);margin-top:3px">' + n.date + ' • ' + n.time + '</div>' +
          '</div>' + dot +
        '</div>';
      }).join('');

    el.innerHTML = summaryHtml +
      '<div style="font-size:11px;font-weight:700;color:var(--text-muted);text-transform:uppercase;letter-spacing:.5px;padding:10px 16px 4px">Recent Activity</div>' +
      listHtml;
  }
};

// ─── DRAWER CONTROLLER ───
var _notifOpen = false;

function toggleNotifDrawer() {
  var drawer = document.getElementById('notif-drawer');
  if (!drawer) return;
  _notifOpen = !_notifOpen;
  if (_notifOpen) {
    drawer.classList.remove('hidden');
    NotifStore.renderList();
    setTimeout(function() { NotifStore.markAllRead(); }, 2000);
  } else {
    drawer.classList.add('hidden');
  }
}

function closeNotifAndOpenDetail(reqId) {
  // Close drawer
  var drawer = document.getElementById('notif-drawer');
  if (drawer) drawer.classList.add('hidden');
  _notifOpen = false;
  // Open request detail modal
  if (typeof showRequestDetail === 'function') {
    showRequestDetail(reqId);
  }
}

// Close on outside click
document.addEventListener('click', function(e) {
  if (!_notifOpen) return;
  var drawer = document.getElementById('notif-drawer');
  var bell   = document.getElementById('notif-bell-btn');
  if (drawer && !drawer.contains(e.target) && bell && !bell.contains(e.target)) {
    drawer.classList.add('hidden');
    _notifOpen = false;
  }
}, true);

/* ════════════════════════════════════════════
   AbsenKu – script_11.js
   SPA logic, clock, attendance, history
════════════════════════════════════════════ */

'use strict';

/* ──────────────────────────────────────────
   STATE
────────────────────────────────────────── */
const state = {
  currentView: 'dashboard',
  attendanceMode: 'in',   // 'in' | 'out'
  photoCaptured: false,
  clockedInToday: false,
  clockedOutToday: false,
  clockInTime: null,
  clockOutTime: null,
};

/* ──────────────────────────────────────────
   ATTENDANCE LOG DATA
────────────────────────────────────────── */
const attendanceLogs = [
  { date: '2025-05-30', day: 'Kamis',  timeIn: '07:58', timeOut: '16:05', status: 'hadir'     },
  { date: '2025-05-29', day: 'Rabu',   timeIn: '08:32', timeOut: '16:10', status: 'terlambat' },
  { date: '2025-05-28', day: 'Selasa', timeIn: '07:55', timeOut: '16:00', status: 'hadir'     },
  { date: '2025-05-27', day: 'Senin',  timeIn: '07:50', timeOut: '15:58', status: 'hadir'     },
  { date: '2025-05-26', day: 'Minggu', timeIn: '–',     timeOut: '–',     status: 'libur'     },
  { date: '2025-05-25', day: 'Sabtu',  timeIn: '–',     timeOut: '–',     status: 'libur'     },
  { date: '2025-05-24', day: 'Jumat',  timeIn: '07:59', timeOut: '16:02', status: 'hadir'     },
  { date: '2025-05-23', day: 'Kamis',  timeIn: '–',     timeOut: '–',     status: 'sakit'     },
  { date: '2025-05-22', day: 'Rabu',   timeIn: '08:45', timeOut: '16:15', status: 'terlambat' },
  { date: '2025-05-21', day: 'Selasa', timeIn: '07:53', timeOut: '16:00', status: 'hadir'     },
  { date: '2025-05-20', day: 'Senin',  timeIn: '07:48', timeOut: '15:55', status: 'hadir'     },
  { date: '2025-05-19', day: 'Minggu', timeIn: '–',     timeOut: '–',     status: 'libur'     },
  { date: '2025-05-18', day: 'Sabtu',  timeIn: '–',     timeOut: '–',     status: 'libur'     },
  { date: '2025-05-17', day: 'Jumat',  timeIn: '07:56', timeOut: '16:01', status: 'izin'      },
  { date: '2025-05-16', day: 'Kamis',  timeIn: '07:52', timeOut: '16:08', status: 'hadir'     },
  { date: '2025-05-15', day: 'Rabu',   timeIn: '07:47', timeOut: '16:00', status: 'hadir'     },
  { date: '2025-05-14', day: 'Selasa', timeIn: '08:01', timeOut: '15:59', status: 'hadir'     },
  { date: '2025-05-13', day: 'Senin',  timeIn: '07:55', timeOut: '16:05', status: 'hadir'     },
  { date: '2025-05-12', day: 'Minggu', timeIn: '–',     timeOut: '–',     status: 'libur'     },
  { date: '2025-05-11', day: 'Sabtu',  timeIn: '–',     timeOut: '–',     status: 'libur'     },
  { date: '2025-05-10', day: 'Jumat',  timeIn: '07:50', timeOut: '16:00', status: 'hadir'     },
  { date: '2025-05-09', day: 'Kamis',  timeIn: '–',     timeOut: '–',     status: 'izin'      },
  { date: '2025-05-08', day: 'Rabu',   timeIn: '07:58', timeOut: '16:12', status: 'hadir'     },
  { date: '2025-05-07', day: 'Selasa', timeIn: '07:45', timeOut: '15:58', status: 'hadir'     },
  { date: '2025-05-06', day: 'Senin',  timeIn: '07:57', timeOut: '16:03', status: 'hadir'     },
];

/* Status labels in Indonesian */
const statusLabel = {
  hadir:     'Hadir',
  terlambat: 'Terlambat',
  sakit:     'Sakit',
  izin:      'Izin',
  alpa:      'Alpa',
  libur:     'Libur',
};

/* ──────────────────────────────────────────
   HELPERS
────────────────────────────────────────── */
const dayNames    = ['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
const monthNames  = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
const monthShort  = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Ags','Sep','Okt','Nov','Des'];

function formatDate(d = new Date()) {
  return `${dayNames[d.getDay()]}, ${d.getDate()} ${monthNames[d.getMonth()]} ${d.getFullYear()}`;
}
function formatTime(d = new Date()) {
  return d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
}
function formatTimeShort(d = new Date()) {
  return d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', hour12: false });
}
function pad(n) { return String(n).padStart(2, '0'); }

function timeDiff(t1, t2) {
  // t1, t2 = "HH:MM"
  if (!t1 || !t2 || t1 === '–' || t2 === '–') return '–';
  const [h1,m1] = t1.split(':').map(Number);
  const [h2,m2] = t2.split(':').map(Number);
  const diff = (h2 * 60 + m2) - (h1 * 60 + m1);
  if (diff <= 0) return '–';
  const h = Math.floor(diff / 60);
  const m = diff % 60;
  return `${h}j ${pad(m)}m`;
}

/* ──────────────────────────────────────────
   LIVE CLOCK
────────────────────────────────────────── */
function updateClock() {
  const now = new Date();
  const el  = document.getElementById('live-time');
  const ed  = document.getElementById('live-date');
  if (el) el.textContent = formatTime(now);
  if (ed) ed.textContent = formatDate(now);

  // Also update confirm time in attendance view
  const ct = document.getElementById('confirm-time');
  const cd = document.getElementById('confirm-date');
  if (ct) ct.textContent = formatTimeShort(now);
  if (cd) cd.textContent = `${dayNames[now.getDay()]}, ${now.getDate()} ${monthNames[now.getMonth()]}`;
}

setInterval(updateClock, 1000);
updateClock();

/* ──────────────────────────────────────────
   VIEW SWITCHING
────────────────────────────────────────── */
function switchView(viewId, navEl) {
  // Hide all views
  document.querySelectorAll('.view').forEach(v => {
    v.classList.remove('active');
  });
  // Show target
  const target = document.getElementById(`view-${viewId}`);
  if (target) target.classList.add('active');

  // Update nav active state
  document.querySelectorAll('.bottom-nav__item').forEach(b => b.classList.remove('active'));
  if (navEl) navEl.classList.add('active');

  state.currentView = viewId;

  // Lazy render history
  if (viewId === 'history') renderHistory('all');
}

function openAttendance(mode) {
  state.attendanceMode = mode;
  state.photoCaptured  = false;

  // Reset camera UI
  const shutter = document.getElementById('shutter-btn');
  if (shutter) shutter.classList.remove('captured');
  document.getElementById('capture-flash')?.classList.remove('flash');
  resetSteps();

  // Set title
  const title = document.getElementById('attendance-title');
  if (title) title.textContent = mode === 'in' ? 'Absen Masuk' : 'Absen Keluar';

  // Set confirm button colour for mode
  const btn = document.getElementById('btn-confirm');
  if (btn) {
    if (mode === 'in') {
      btn.style.background = 'linear-gradient(135deg, #1b5e20, #43a047)';
      btn.style.boxShadow  = '0 8px 32px rgba(46,125,50,.28)';
    } else {
      btn.style.background = 'linear-gradient(135deg, #7f0000, #e53935)';
      btn.style.boxShadow  = '0 8px 32px rgba(198,40,40,.28)';
    }
    btn.disabled = false;
  }

  // Show view (no nav update since we don't have a nav item for it)
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.getElementById('view-attendance')?.classList.add('active');
}

function goBack() {
  // Return to dashboard
  switchView('dashboard', document.querySelector('[data-view="dashboard"]'));
}

/* ──────────────────────────────────────────
   STEPS MANAGEMENT
────────────────────────────────────────── */
function resetSteps() {
  for (let i = 1; i <= 3; i++) {
    const el = document.getElementById(`step-${i}`);
    if (el) { el.classList.remove('active', 'done'); }
  }
  document.querySelectorAll('.step-line').forEach(l => l.classList.remove('done'));
  document.getElementById('step-1')?.classList.add('active');
}

function advanceStep(n) {
  for (let i = 1; i < n; i++) {
    const el = document.getElementById(`step-${i}`);
    if (el) { el.classList.remove('active'); el.classList.add('done'); }
  }
  // Mark step-lines done between 1..n-1
  const lines = document.querySelectorAll('.step-line');
  for (let i = 0; i < n - 1; i++) {
    if (lines[i]) lines[i].classList.add('done');
  }
  const current = document.getElementById(`step-${n}`);
  if (current) current.classList.add('active');
}

/* ──────────────────────────────────────────
   CAMERA CAPTURE
────────────────────────────────────────── */
function capturePhoto() {
  if (state.photoCaptured) return;
  state.photoCaptured = true;

  // Flash effect
  const flash = document.getElementById('capture-flash');
  if (flash) { flash.classList.add('flash'); setTimeout(() => flash.classList.remove('flash'), 600); }

  // Update shutter
  const shutter = document.getElementById('shutter-btn');
  if (shutter) shutter.classList.add('captured');

  // Replace placeholder with "captured" visual
  const placeholder = document.querySelector('.camera-placeholder');
  if (placeholder) {
    placeholder.innerHTML = `
      <div style="display:flex;flex-direction:column;align-items:center;gap:10px;">
        <div style="width:52px;height:52px;border-radius:50%;background:rgba(255,255,255,.15);display:flex;align-items:center;justify-content:center;">
          <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
        </div>
        <p style="font-size:13px;color:rgba(255,255,255,.9);font-weight:700;">Foto Berhasil!</p>
      </div>
    `;
  }

  // Stop scan animation
  const scan = document.querySelector('.scan-line');
  if (scan) scan.style.animation = 'none';

  // Advance to step 2
  setTimeout(() => advanceStep(2), 400);
}

/* ──────────────────────────────────────────
   CONFIRM ATTENDANCE
────────────────────────────────────────── */
function confirmAttendance() {
  if (!state.photoCaptured) {
    showToast('⚠️ Ambil foto terlebih dahulu!', true);
    return;
  }

  const btn = document.getElementById('btn-confirm');
  if (btn) { btn.disabled = true; btn.textContent = 'Memproses...'; }

  advanceStep(3);

  // Simulate API delay
  setTimeout(() => {
    const now    = new Date();
    const tStr   = formatTimeShort(now);

    if (state.attendanceMode === 'in') {
      state.clockedInToday = true;
      state.clockInTime    = tStr;
      document.getElementById('today-in').textContent  = tStr;
      document.getElementById('today-out').textContent = '–';
      document.getElementById('today-dur').textContent = '–';
      showToast('✅ Absen Masuk berhasil dicatat!');

      // Add to top of log
      attendanceLogs.unshift({
        date:    now.toISOString().split('T')[0],
        day:     dayNames[now.getDay()],
        timeIn:  tStr,
        timeOut: '–',
        status:  'hadir',
      });

    } else {
      state.clockedOutToday = true;
      state.clockOutTime    = tStr;
      document.getElementById('today-out').textContent = tStr;
      // Compute duration
      if (state.clockInTime) {
        document.getElementById('today-dur').textContent = timeDiff(state.clockInTime, tStr);
      }
      showToast('✅ Absen Keluar berhasil dicatat!');

      // Update first log entry's timeOut
      if (attendanceLogs.length > 0 && attendanceLogs[0].timeOut === '–') {
        attendanceLogs[0].timeOut = tStr;
      }
    }

    // Mark step 3 done
    const s3 = document.getElementById('step-3');
    if (s3) { s3.classList.remove('active'); s3.classList.add('done'); }
    document.querySelectorAll('.step-line').forEach(l => l.classList.add('done'));

    // Confirm btn
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg> Selesai!`;
    }

    // Auto return after 1.5s
    setTimeout(() => {
      goBack();
      renderHistory('all');
    }, 1500);

  }, 1200);
}

/* ──────────────────────────────────────────
   HISTORY RENDERING
────────────────────────────────────────── */
function renderHistory(filter = 'all') {
  const list = document.getElementById('log-list');
  if (!list) return;

  const filtered = filter === 'all'
    ? attendanceLogs
    : attendanceLogs.filter(l => l.status === filter);

  if (filtered.length === 0) {
    list.innerHTML = `
      <div style="text-align:center;padding:40px 20px;color:var(--gray-400);">
        <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" style="margin:0 auto 12px;opacity:.4;"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
        <p style="font-weight:600;font-size:14px;">Tidak ada data</p>
      </div>`;
    return;
  }

  list.innerHTML = filtered.map((log, i) => {
    const dateParts = log.date.split('-');
    const day  = dateParts[2];
    const mon  = monthShort[parseInt(dateParts[1], 10) - 1];
    const dur  = timeDiff(log.timeIn, log.timeOut);

    return `
      <div class="log-item" style="animation-delay:${i * 0.04}s">
        <div class="log-date-col">
          <span class="log-date-col__day">${day}</span>
          <span class="log-date-col__mon">${mon}</span>
        </div>
        <div class="log-divider"></div>
        <div class="log-info">
          <p class="log-info__day">${log.day}</p>
          <p class="log-info__times">
            ${log.timeIn} → ${log.timeOut}
            ${dur !== '–' ? `<span style="color:var(--blue-500);margin-left:4px;">(${dur})</span>` : ''}
          </p>
        </div>
        <span class="log-status log-status--${log.status}">${statusLabel[log.status] ?? log.status}</span>
      </div>`;
  }).join('');
}

function filterHistory(tabEl, filter) {
  document.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
  tabEl.classList.add('active');
  renderHistory(filter);
}

/* ──────────────────────────────────────────
   TOAST
────────────────────────────────────────── */
let toastTimer = null;
function showToast(msg, isWarn = false) {
  const toast    = document.getElementById('toast');
  const toastMsg = document.getElementById('toast-msg');
  if (!toast || !toastMsg) return;

  toastMsg.textContent = msg;
  toast.style.background = isWarn ? 'var(--amber-500)' : 'var(--gray-900)';
  toast.classList.add('show');

  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2800);
}

/* ──────────────────────────────────────────
   DARK MODE TOGGLE
────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.getElementById('dark-mode-toggle');
  if (toggle) {
    toggle.addEventListener('change', () => {
      document.body.classList.toggle('dark', toggle.checked);
    });
  }

  // Restore today's bar from state if needed
  if (state.clockInTime) {
    document.getElementById('today-in').textContent = state.clockInTime;
  }

  // Initial history pre-render (for snappy tab switch)
  renderHistory('all');
});

/* ──────────────────────────────────────────
   LUCIDE ICON INIT
   (called after all DOM is ready)
────────────────────────────────────────── */
window.addEventListener('load', () => {
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }
});

/* ──────────────────────────────────────────
   MOBILE TOUCH FEEDBACK
────────────────────────────────────────── */
document.addEventListener('touchstart', e => {
  const btn = e.target.closest('button');
  if (btn) btn.style.opacity = '.85';
}, { passive: true });

document.addEventListener('touchend', e => {
  const btn = e.target.closest('button');
  if (btn) { setTimeout(() => { btn.style.opacity = ''; }, 150); }
}, { passive: true });

/* ──────────────────────────────────────────
   PREVENT DOUBLE-TAP ZOOM on buttons (iOS)
────────────────────────────────────────── */
let lastTap = 0;
document.addEventListener('touchend', e => {
  const now = Date.now();
  if (e.target.tagName === 'BUTTON' && now - lastTap < 300) e.preventDefault();
  lastTap = now;
}, { passive: false });

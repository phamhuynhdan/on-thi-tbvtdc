/* ============================================================
   Ôn tập TBVTĐC — cổng đăng nhập riêng cho 2 người, 6 ngày
   ============================================================
   - Chỉ 2 tài khoản (dan / ban) đăng nhập được.
   - Phiên ôn tập kết thúc lúc EXPIRES_AT (6 ngày kể từ khi tạo).
   - "Kết thúc ôn tập" sẽ khóa vĩnh viễn tài khoản đó trên trình duyệt.
   - Dữ liệu ôn tập của mỗi tài khoản được tách riêng theo tiền tố
     window.__TBV_DATA_PREFIX__ (app.js dùng tiền tố này cho localStorage).
   ============================================================ */
(function () {
  'use strict';

  /* Hạn chót: 18:30 ngày 30/12/2026 (giờ Việt Nam, UTC+7) — 6 ngày kể từ khi tạo */
  const EXPIRES_AT = 1798630200000;
  const DEADLINE_LABEL = '18:30 · 30/12/2026 (giờ Việt Nam)';
  const PBKDF2_ITER = 210000;

  /* Chỉ lưu hash PBKDF2-SHA256, không lưu mật khẩu gốc.
     Tài khoản được cấp: dan / ban */
  const USERS = [
    { id: 'dan', name: 'Đan', salt: 'e18cb454c2a5bd60a42001871456c71c', hash: '9eee70319a3a34ba575e255f0f9c7859eed13384a01c0b2de1134472c3f4d687' },
    { id: 'ban', name: 'Bạn', salt: 'db1cd25e325c6776b3b29ebb7f2b34bb', hash: 'cc21d1691ecda180a30edc5820072cddcb37dd9b01182d79059bc82414ecc4e8' }
  ];

  const KEYS = { session: 'tbv_gate_session_v1', finished: 'tbv_gate_finished_v1', last: 'tbv_gate_last_v1' };

  let currentUser = null;
  let clockOffset = 0;
  let lastServerSync = 0;
  let appLoaded = false;
  let verifying = false;
  let syncing = false;
  let expired = false;
  let deadlineTimer = null;
  let tickTimer = null;

  const $ = (sel) => document.querySelector(sel);

  /* Gọi thẳng localStorage gốc để không bị ảnh hưởng bởi tiền tố dữ liệu app */
  const NATIVE = {
    get: Storage.prototype.getItem,
    set: Storage.prototype.setItem,
    del: Storage.prototype.removeItem
  };
  function storeGet(key, fallback) {
    try { const raw = NATIVE.get.call(localStorage, key); return raw ? JSON.parse(raw) : fallback; } catch (e) { return fallback; }
  }
  function storeSet(key, val) { try { NATIVE.set.call(localStorage, key, JSON.stringify(val)); } catch (e) { /* ignore */ } }
  function storeDel(key) { try { NATIVE.del.call(localStorage, key); } catch (e) { /* ignore */ } }

  /* ================= THỜI GIAN ================= */
  function nowMs() { return Date.now() + clockOffset; }

  /* Hỏi giờ từ server (header Date) để tránh sửa đồng hồ máy; mở file trực tiếp thì dùng giờ máy */
  async function resolveNow() {
    let serverTs = null;
    if (location.protocol === 'http:' || location.protocol === 'https:') {
      try {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 4000);
        const res = await fetch(location.href.split('#')[0], { method: 'HEAD', cache: 'no-store', signal: ctrl.signal });
        clearTimeout(timer);
        const header = res.headers.get('date');
        if (header) {
          const parsed = Date.parse(header);
          if (Number.isFinite(parsed)) serverTs = parsed;
        }
      } catch (e) { /* mất mạng: tạm dùng giờ máy */ }
    }
    const trusted = serverTs !== null ? serverTs : Date.now();
    clockOffset = trusted - Date.now();
    lastServerSync = Date.now();
    return trusted;
  }
  async function syncClock() {
    if (syncing) return;
    syncing = true;
    try { await resolveNow(); } finally { syncing = false; }
  }

  function remainingText(ms) {
    if (ms <= 0) return 'Đã hết hạn';
    const totalSec = Math.floor(ms / 1000);
    const d = Math.floor(totalSec / 86400);
    const h = Math.floor((totalSec % 86400) / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    if (d > 0) return d + ' ngày ' + h + ' giờ ' + m + ' phút';
    if (h > 0) return h + ' giờ ' + m + ' phút';
    if (m > 0) return m + ' phút ' + s + ' giây';
    return s + ' giây';
  }

  /* ================= MẬT KHẨU (PBKDF2-SHA256) ================= */
  function hexToBytes(hex) {
    const out = new Uint8Array(hex.length / 2);
    for (let i = 0; i < out.length; i++) out[i] = parseInt(hex.substr(i * 2, 2), 16);
    return out;
  }
  function bytesToHex(buf) {
    return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  function timingSafeEqualHex(a, b) {
    if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
    let diff = 0;
    for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
    return diff === 0;
  }
  async function hashPassword(password, saltHex) {
    const enc = new TextEncoder();
    const keyMaterial = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits(
      { name: 'PBKDF2', salt: hexToBytes(saltHex), iterations: PBKDF2_ITER, hash: 'SHA-256' },
      keyMaterial, 256
    );
    return bytesToHex(bits);
  }

  /* ================= HIỂN THỊ CỔNG ================= */
  function lockBody() {
    $('#gate').hidden = false;
    document.body.classList.add('gate-locked');
  }

  function showLogin() {
    ['#gateChecking', '#gateLogin', '#gateBlocked'].forEach((sel) => {
      const el = $(sel);
      if (el) el.hidden = sel !== '#gateLogin';
    });
    $('#gateFinishModal').hidden = true;
    lockBody();
    $('#gateDeadline').textContent = DEADLINE_LABEL;
    $('#gateRemain').textContent = remainingText(EXPIRES_AT - nowMs());
    $('#gateError').hidden = true;

    const last = storeGet(KEYS.last, null);
    const lastUser = last && USERS.find((u) => u.id === last);
    const userInput = $('#gateUser');
    const passInput = $('#gatePass');
    if (lastUser && !userInput.value) userInput.value = lastUser.id;
    setTimeout(() => { (userInput.value ? passInput : userInput).focus(); }, 40);
  }

  function showBlocked(title, msg, icon, showBack) {
    $('#gateBlockedTitle').textContent = title;
    $('#gateBlockedMsg').textContent = msg;
    $('#gateBlockedIc').textContent = icon;
    $('#gateBackBtn').hidden = !showBack;
    $('#gateChecking').hidden = true;
    $('#gateLogin').hidden = true;
    $('#gateBlocked').hidden = false;
    $('#gateFinishModal').hidden = true;
    lockBody();
    if (showBack) setTimeout(() => $('#gateBackBtn').focus(), 40);
  }

  function showError(msg) {
    const el = $('#gateError');
    el.textContent = msg;
    el.hidden = false;
    const pass = $('#gatePass');
    pass.focus();
    pass.select();
  }

  function lockExpired() {
    if (expired) return;
    expired = true;
    storeDel(KEYS.session);
    currentUser = null;
    if (deadlineTimer) { clearTimeout(deadlineTimer); deadlineTimer = null; }
    if (tickTimer) { clearInterval(tickTimer); tickTimer = null; }
    showBlocked(
      'Đã hết hạn ôn tập',
      'Khung 6 ngày ôn tập đã kết thúc lúc ' + DEADLINE_LABEL + '. Web đã khóa và không thể đăng nhập lại. Chúc bạn thi tốt!',
      '⏰', false
    );
  }

  /* ================= ĐĂNG NHẬP ================= */
  async function onLoginSubmit(e) {
    e.preventDefault();
    if (verifying) return;
    const errEl = $('#gateError');
    errEl.hidden = true;

    const userId = ($('#gateUser').value || '').trim().toLowerCase();
    const pass = $('#gatePass').value || '';
    if (!userId || !pass) { showError('Hãy nhập đầy đủ tài khoản và mật khẩu.'); return; }

    verifying = true;
    const btn = $('#gateSubmit');
    const oldLabel = btn.textContent;
    btn.disabled = true;
    btn.textContent = 'Đang kiểm tra…';
    try {
      await resolveNow();
      if (expired || nowMs() >= EXPIRES_AT) { lockExpired(); return; }

      const user = USERS.find((u) => u.id === userId);
      const finished = storeGet(KEYS.finished, {}) || {};
      if (!user) { showError('Sai tài khoản hoặc mật khẩu.'); return; }
      if (finished[user.id]) {
        showBlocked(
          'Tài khoản đã kết thúc',
          'Tài khoản "' + user.name + '" đã kết thúc ôn tập trên trình duyệt này và không thể đăng nhập lại.',
          '🎓', true
        );
        return;
      }
      if (!window.crypto || !window.crypto.subtle) {
        showError('Trình duyệt không hỗ trợ kiểm tra mật khẩu an toàn. Hãy dùng Chrome, Edge, Firefox hoặc Safari bản mới.');
        return;
      }
      let hash;
      try {
        hash = await hashPassword(pass, user.salt);
      } catch (err) {
        showError('Không kiểm tra được mật khẩu. Hãy tải lại trang và thử lại.');
        return;
      }
      if (!timingSafeEqualHex(hash, user.hash)) { showError('Sai tài khoản hoặc mật khẩu.'); return; }

      storeSet(KEYS.session, { user: user.id, at: Date.now() });
      storeSet(KEYS.last, user.id);
      $('#gatePass').value = '';
      errEl.hidden = true;
      unlock(user);
    } finally {
      verifying = false;
      btn.disabled = false;
      btn.textContent = oldLabel;
    }
  }

  /* ================= MỞ KHÓA & TẢI APP ================= */
  function unlock(user) {
    currentUser = user;
    $('#gate').hidden = true;
    document.body.classList.remove('gate-locked');
    addTopbarControls(user);
    scheduleDeadline();
    if (!appLoaded) loadApp();
  }

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = src;
      s.onload = () => resolve();
      s.onerror = () => reject(new Error('Không tải được ' + src));
      document.body.appendChild(s);
    });
  }

  async function loadApp() {
    if (appLoaded || !currentUser) return;
    appLoaded = true;
    /* Tách dữ liệu ôn tập (lịch sử, tiến độ, bài đang làm, giao diện) riêng cho từng tài khoản */
    window.__TBV_DATA_PREFIX__ = 'tbvtdc_u_' + currentUser.id + '__';
    try {
      await loadScript('questions.js');
      await loadScript('app.js');
    } catch (err) {
      appLoaded = false;
      alert('Không tải được dữ liệu ôn tập. Kiểm tra kết nối mạng rồi tải lại trang.');
    }
  }

  /* ================= HẾT GIỜ ================= */
  function scheduleDeadline() {
    if (deadlineTimer) clearTimeout(deadlineTimer);
    const left = EXPIRES_AT - nowMs();
    if (left <= 0) { lockExpired(); return; }
    deadlineTimer = setTimeout(async () => {
      deadlineTimer = null;
      await syncClock();
      if (nowMs() >= EXPIRES_AT) lockExpired();
      else scheduleDeadline();
    }, Math.min(left + 50, 2147483647));
  }

  function onTick() {
    if (expired) return;
    if (nowMs() >= EXPIRES_AT) { lockExpired(); return; }
    if (currentUser) {
      /* Đồng bộ lại giờ server mỗi phút để tránh chỉnh đồng hồ máy */
      if (Date.now() - lastServerSync > 60000 && document.visibilityState === 'visible') syncClock();
    } else if (!$('#gateLogin').hidden) {
      const remEl = $('#gateRemain');
      if (remEl) remEl.textContent = remainingText(EXPIRES_AT - nowMs());
    }
  }

  function startTick() {
    if (tickTimer) return;
    tickTimer = setInterval(onTick, 1000);
  }

  /* ================= THANH TRÊN CÙNG ================= */
  function addTopbarControls(user) {
    if (document.getElementById('gateFinishBtn')) return;
    const actions = document.querySelector('.topbar-actions');
    if (!actions) return;
    const frag = document.createDocumentFragment();

    const chip = document.createElement('span');
    chip.className = 'gate-chip';
    chip.title = 'Tài khoản đang ôn tập';
    chip.innerHTML = '<span class="gate-chip-dot" aria-hidden="true"></span><b></b>';
    chip.querySelector('b').textContent = user.name;
    frag.appendChild(chip);

    const finish = document.createElement('button');
    finish.type = 'button';
    finish.id = 'gateFinishBtn';
    finish.className = 'btn btn-soft btn-sm gate-finish-btn';
    finish.title = 'Kết thúc ôn tập và khóa tài khoản này vĩnh viễn';
    finish.setAttribute('aria-label', 'Kết thúc ôn tập và khóa tài khoản');
    finish.innerHTML = '<svg class="ic" aria-hidden="true"><use href="#i-flag"/></svg><span class="gate-btn-label">Kết thúc ôn tập</span>';
    finish.addEventListener('click', openFinishModal);
    frag.appendChild(finish);

    const logout = document.createElement('button');
    logout.type = 'button';
    logout.id = 'gateLogoutBtn';
    logout.className = 'icon-btn gate-logout-btn';
    logout.title = 'Đăng xuất';
    logout.setAttribute('aria-label', 'Đăng xuất');
    logout.innerHTML = '<svg class="ic" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/></svg>';
    logout.addEventListener('click', () => {
      if (!currentUser) return;
      if (!window.confirm('Đăng xuất khỏi tài khoản "' + currentUser.name + '"? Bạn vẫn có thể đăng nhập lại trước hạn ' + DEADLINE_LABEL + '.')) return;
      storeDel(KEYS.session);
      location.reload();
    });
    frag.appendChild(logout);

    actions.insertBefore(frag, actions.firstChild);
  }

  /* ================= KẾT THÚC ÔN TẬP ================= */
  function openFinishModal() {
    if (!currentUser) return;
    $('#gateFinishWho').textContent = currentUser.name;
    $('#gateFinishModal').hidden = false;
    $('#gateFinishCancel').focus();
  }
  function closeFinishModal() {
    $('#gateFinishModal').hidden = true;
  }
  function confirmFinish() {
    if (!currentUser) return;
    const user = currentUser;
    const finished = storeGet(KEYS.finished, {}) || {};
    finished[user.id] = Date.now();
    storeSet(KEYS.finished, finished);
    storeDel(KEYS.session);
    currentUser = null;
    showBlocked(
      'Đã kết thúc ôn tập',
      'Tài khoản "' + user.name + '" đã kết thúc ôn tập và bị khóa vĩnh viễn trên trình duyệt này. Bạn không thể đăng nhập lại bằng tài khoản này.',
      '🎓', true
    );
  }

  /* ================= KHỞI ĐỘNG ================= */
  function bindGate() {
    const form = $('#gateForm');
    if (form) form.addEventListener('submit', onLoginSubmit);
    const back = $('#gateBackBtn');
    if (back) back.addEventListener('click', () => location.reload());
    const cancel = $('#gateFinishCancel');
    if (cancel) cancel.addEventListener('click', closeFinishModal);
    const ok = $('#gateFinishOk');
    if (ok) ok.addEventListener('click', confirmFinish);
    const modal = $('#gateFinishModal');
    if (modal) modal.addEventListener('click', (e) => { if (e.target === modal) closeFinishModal(); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal && !modal.hidden) { e.preventDefault(); closeFinishModal(); }
    });
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState !== 'visible' || expired) return;
      syncClock().then(() => { if (nowMs() >= EXPIRES_AT) lockExpired(); });
    });
  }

  async function boot() {
    bindGate();
    await resolveNow();
    startTick();
    if (nowMs() >= EXPIRES_AT) { lockExpired(); return; }

    const session = storeGet(KEYS.session, null);
    const finished = storeGet(KEYS.finished, {}) || {};
    const user = session && USERS.find((u) => u.id === session.user);
    if (user && finished[user.id]) {
      storeDel(KEYS.session);
      showBlocked(
        'Tài khoản đã kết thúc',
        'Tài khoản "' + user.name + '" đã kết thúc ôn tập trên trình duyệt này và không thể đăng nhập lại.',
        '🎓', true
      );
      return;
    }
    if (user) { unlock(user); return; }
    showLogin();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

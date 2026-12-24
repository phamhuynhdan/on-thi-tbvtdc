/* ============================================================
   Ôn tập TBVTĐC — app logic
   ============================================================ */
(function () {
  'use strict';

  /* ================= HELPERS ================= */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const LETTERS = ['A', 'B', 'C', 'D'];
  const QMAP = new Map(QUESTIONS.map(q => [q.id, q]));
  const TOPIC_IDS = Object.keys(TOPICS);
  const LS = { hist: 'tbvtdc_history_v1', prog: 'tbvtdc_progress_v1', exam: 'tbvtdc_exam_v1', theme: 'tbvtdc_theme_v1' };

  /* Tiền tố dữ liệu riêng của từng tài khoản (do gate.js đặt trước khi nạp app.js) */
  const DATA_PREFIX = (typeof window !== 'undefined' && window.__TBV_DATA_PREFIX__) || '';
  function load(key, fallback) {
    try { const raw = localStorage.getItem(DATA_PREFIX + key); return raw ? JSON.parse(raw) : fallback; } catch (e) { return fallback; }
  }
  function save(key, val) { try { localStorage.setItem(DATA_PREFIX + key, JSON.stringify(val)); } catch (e) { /* ignore */ } }
  function remove(key) { try { localStorage.removeItem(DATA_PREFIX + key); } catch (e) { /* ignore */ } }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function icon(name, cls = 'ic') { return `<svg class="${cls}"><use href="#i-${name}"/></svg>`; }
  function norm(s) {
    return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
  }
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  function fmtClock(totalSec) {
    totalSec = Math.max(0, Math.round(totalSec));
    const m = Math.floor(totalSec / 60), s = totalSec % 60;
    return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  }
  function fmtDuration(totalSec) {
    totalSec = Math.max(0, Math.round(totalSec));
    if (totalSec < 60) return totalSec + ' giây';
    const m = Math.floor(totalSec / 60), s = totalSec % 60;
    return s ? `${m} phút ${s} giây` : `${m} phút`;
  }
  function fmtScore(n) { return String(Number(Number(n).toFixed(2))); }
  function fmtDate(ts) {
    const d = new Date(ts);
    return d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' }) + ' · ' +
      d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
  }
  function topicCount(topic) { return topic === 'all' ? QUESTIONS.length : QUESTIONS.filter(q => q.topic === topic).length; }
  function scrollToCard(el) {
    if (!el) return;
    const y = el.getBoundingClientRect().top + window.scrollY - 136;
    window.scrollTo(0, Math.max(0, y));
  }
  function topicTag(topic) {
    const t = TOPICS[topic];
    return `<span class="topic-tag" style="--tc:${t.color}">${icon(t.icon)}${esc(t.name)}</span>`;
  }

  /* ================= STATE ================= */
  let history = load(LS.hist, []);
  if (!Array.isArray(history)) history = [];
  let progress = load(LS.prog, {});
  if (!progress || typeof progress !== 'object' || Array.isArray(progress)) progress = {};
  const activeExam = load(LS.exam, null);

  let examState = null;
  let examTimerId = null;
  let practice = null;
  let lastResult = null;
  let reviewState = null;
  let bankFilter = { topic: 'all', search: '' };
  let setupCfg = { count: 'all', topic: 'all', minutes: 45, shuffle: true };
  let confirmCb = null;
  let currentScreen = 'home';
  let toastTimer = null;

  /* ================= MODALS / TOAST ================= */
  function anyModalOpen() { return $$('.modal-backdrop').some(m => !m.hidden); }
  function openModal(id) { $('#' + id).hidden = false; document.body.style.overflow = 'hidden'; }
  function closeModal(id) {
    $('#' + id).hidden = true;
    if (!anyModalOpen()) document.body.style.overflow = '';
  }
  function openConfirm(opts) {
    $('#confirmTitle').textContent = opts.title || 'Xác nhận';
    $('#confirmMessage').textContent = opts.message || '';
    const ok = $('#confirmOk');
    ok.textContent = opts.okText || 'Đồng ý';
    ok.className = 'btn ' + (opts.danger ? 'btn-danger' : 'btn-primary');
    $('#confirmCancel').textContent = opts.cancelText || 'Hủy';
    confirmCb = opts.onOk || null;
    openModal('confirmModal');
  }
  function bindConfirm() {
    $('#confirmCancel').addEventListener('click', () => { confirmCb = null; closeModal('confirmModal'); });
    $('#confirmModal').addEventListener('click', e => { if (e.target === e.currentTarget) { confirmCb = null; closeModal('confirmModal'); } });
    $('#confirmOk').addEventListener('click', () => {
      const cb = confirmCb; confirmCb = null; closeModal('confirmModal');
      if (cb) cb();
    });
  }
  function toast(msg) {
    const el = $('#toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
  }

  /* ================= THEME ================= */
  function applyTheme(t) {
    document.documentElement.dataset.theme = t;
    const use = $('#themeIcon');
    if (use) use.setAttribute('href', t === 'dark' ? '#i-sun' : '#i-moon');
  }
  function initTheme() {
    let theme = load(LS.theme, null);
    if (theme !== 'dark' && theme !== 'light') {
      theme = (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light';
    }
    applyTheme(theme);
    $('#themeBtn').addEventListener('click', () => {
      const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      save(LS.theme, next);
    });
  }

  /* ================= NAVIGATION ================= */
  function showScreen(name) {
    $$('.screen').forEach(s => s.classList.toggle('active', s.id === 'screen-' + name));
    currentScreen = name;
    const navKey = (name === 'home' || name === 'bank' || name === 'history') ? name : null;
    $$('.nav-link').forEach(b => b.classList.toggle('active', b.dataset.nav === navKey));
    window.scrollTo(0, 0);
  }
  function go(name) {
    if (name === 'home') renderHome();
    if (name === 'history') renderHistory();
    if (name === 'bank') renderBank();
    showScreen(name);
  }
  function navigate(target) {
    if (examState && currentScreen === 'exam' && target !== 'exam') {
      openConfirm({
        title: 'Rời phòng thi?',
        message: 'Bài làm đang dở sẽ bị hủy và không được chấm điểm. Bạn có chắc muốn thoát?',
        okText: 'Thoát và hủy bài', cancelText: 'Ở lại làm tiếp', danger: true,
        onOk: () => { abortExam(); go(target); }
      });
      return;
    }
    go(target);
  }

  /* ================= HOME ================= */
  function wrongIds() {
    return QUESTIONS.filter(q => progress[q.id] && progress[q.id].ok === false).map(q => q.id);
  }
  function masteryFor(ids) { let ok = 0; ids.forEach(id => { if (progress[id] && progress[id].ok) ok++; }); return ok; }

  function renderHome() {
    const exams = history.filter(a => a.mode === 'exam');
    const best = exams.length ? Math.max.apply(null, exams.map(a => a.score)) : null;
    $('#statAttempts').textContent = String(history.length);
    $('#statBest').textContent = best === null ? '—' : fmtScore(best) + '/10';

    const wrong = wrongIds();
    const meta = $('#wrongMeta'), btn = $('#btnReviewWrong');
    if (wrong.length) {
      meta.textContent = wrong.length + ' câu đang cần ôn lại';
      btn.disabled = false;
    } else {
      meta.textContent = 'Chưa có câu sai — làm bài để bắt đầu theo dõi';
      btn.disabled = true;
    }

    const touched = QUESTIONS.filter(q => progress[q.id]).length;
    const mastered = masteryFor(QUESTIONS.map(q => q.id));
    $('#overallProgressText').textContent = touched
      ? `Bạn đã nắm vững ${mastered}/${QUESTIONS.length} câu · đã luyện ${touched}/${QUESTIONS.length} câu.`
      : 'Chưa có dữ liệu — hãy làm bài để theo dõi tiến độ từng chủ đề.';

    $('#topicGrid').innerHTML = TOPIC_IDS.map(id => {
      const t = TOPICS[id];
      const qs = QUESTIONS.filter(q => q.topic === id);
      const total = qs.length;
      const ok = masteryFor(qs.map(q => q.id));
      const pct = total ? Math.round(ok / total * 100) : 0;
      return `<article class="topic-card" style="--tc:${t.color}">
        <div class="topic-head">
          <span class="topic-ic">${icon(t.icon)}</span>
          <div><div class="topic-name">${esc(t.name)}</div><div class="topic-desc">${esc(t.desc)}</div></div>
        </div>
        <div class="topic-progress">
          <div class="topic-progress-row"><span>Đã nắm vững</span><span><b>${ok}/${total}</b> câu</span></div>
          <div class="progress" style="--tc:${pct === 100 ? 'var(--green)' : t.color}"><i style="width:${pct}%"></i></div>
        </div>
        <div class="topic-actions">
          <button class="btn btn-soft btn-sm" type="button" data-topic-practice="${id}">${icon('play')} Luyện tập</button>
          <button class="btn btn-ghost btn-sm" type="button" data-topic-bank="${id}">Xem ${total} câu</button>
        </div>
      </article>`;
    }).join('');
  }

  function bindHome() {
    $('#btnPracticeAll').addEventListener('click', () => startPractice(QUESTIONS.map(q => q.id), { title: 'Luyện tập toàn bộ 65 câu' }));
    $('#btnReviewWrong').addEventListener('click', () => {
      const ids = wrongIds();
      if (ids.length) startPractice(ids, { title: 'Ôn lại câu sai' });
    });
    $('#topicGrid').addEventListener('click', e => {
      const p = e.target.closest('[data-topic-practice]');
      if (p) {
        const id = p.dataset.topicPractice;
        startPractice(QUESTIONS.filter(q => q.topic === id).map(q => q.id), { title: 'Luyện tập · ' + TOPICS[id].name });
        return;
      }
      const b = e.target.closest('[data-topic-bank]');
      if (b) { bankFilter = { topic: b.dataset.topicBank, search: '' }; navigate('bank'); }
    });
  }

  /* ================= SETUP MODAL ================= */
  const TIME_OPTIONS = [
    { v: 15, label: '15 phút' }, { v: 30, label: '30 phút' }, { v: 45, label: '45 phút' },
    { v: 60, label: '60 phút' }, { v: 'inf', label: 'Không giới hạn' }
  ];
  function scopeCount() { return topicCount(setupCfg.topic); }
  function resolvedCount() {
    const sc = scopeCount();
    return setupCfg.count === 'all' ? sc : Math.min(setupCfg.count, sc);
  }
  function renderSetup() {
    const sc = scopeCount();
    if (setupCfg.count !== 'all' && setupCfg.count > sc) setupCfg.count = 'all';
    const counts = [{ v: 'all', label: `Tất cả (${sc} câu)` }];
    [30, 20, 10].forEach(n => { if (n < sc) counts.push({ v: n, label: n + ' câu' }); });
    $('#setupCount').innerHTML = counts.map(c => `<button type="button" class="chip${setupCfg.count === c.v ? ' active' : ''}" data-count="${c.v}">${c.label}</button>`).join('');
    $('#setupTime').innerHTML = TIME_OPTIONS.map(t => `<button type="button" class="chip${setupCfg.minutes === t.v ? ' active' : ''}" data-time="${t.v}">${t.label}</button>`).join('');
    const n = resolvedCount();
    const topicTxt = setupCfg.topic === 'all' ? 'tất cả chủ đề' : TOPICS[setupCfg.topic].name;
    const timeTxt = setupCfg.minutes === 'inf' ? 'không giới hạn thời gian' : setupCfg.minutes + ' phút';
    $('#setupHint').innerHTML = `Đề sẽ gồm <b>${n} câu</b> · ${esc(topicTxt)} · <b>${timeTxt}</b> · ${setupCfg.shuffle ? 'thứ tự câu được trộn ngẫu nhiên' : 'giữ nguyên thứ tự gốc'}.`;
  }
  function openSetup() {
    setupCfg = { count: 'all', topic: 'all', minutes: 45, shuffle: true };
    const sel = $('#setupTopic');
    sel.innerHTML = `<option value="all">Tất cả chủ đề (${QUESTIONS.length} câu)</option>` +
      TOPIC_IDS.map(id => `<option value="${id}">${esc(TOPICS[id].name)} (${topicCount(id)} câu)</option>`).join('');
    $('#setupShuffle').checked = true;
    renderSetup();
    openModal('setupModal');
  }
  function bindSetup() {
    $('#btnOpenSetup').addEventListener('click', openSetup);
    $('#heroStart').addEventListener('click', openSetup);
    $('#setupClose').addEventListener('click', () => closeModal('setupModal'));
    $('#setupCancel').addEventListener('click', () => closeModal('setupModal'));
    $('#setupModal').addEventListener('click', e => { if (e.target === e.currentTarget) closeModal('setupModal'); });
    $('#setupCount').addEventListener('click', e => {
      const b = e.target.closest('[data-count]'); if (!b) return;
      setupCfg.count = b.dataset.count === 'all' ? 'all' : Number(b.dataset.count);
      renderSetup();
    });
    $('#setupTime').addEventListener('click', e => {
      const b = e.target.closest('[data-time]'); if (!b) return;
      setupCfg.minutes = b.dataset.time === 'inf' ? 'inf' : Number(b.dataset.time);
      renderSetup();
    });
    $('#setupTopic').addEventListener('change', e => { setupCfg.topic = e.target.value; setupCfg.count = 'all'; renderSetup(); });
    $('#setupShuffle').addEventListener('change', e => { setupCfg.shuffle = e.target.checked; renderSetup(); });
    $('#setupStart').addEventListener('click', () => {
      closeModal('setupModal');
      startExam({ topic: setupCfg.topic, count: resolvedCount(), minutes: setupCfg.minutes, shuffle: setupCfg.shuffle });
    });
  }

  /* ================= EXAM ================= */
  function saveExam() { save(LS.exam, examState); }
  function stopExamTimer() { if (examTimerId) { clearInterval(examTimerId); examTimerId = null; } }
  function abortExam() { stopExamTimer(); examState = null; remove(LS.exam); }

  function startExam(config) {
    const scope = config.topic === 'all' ? QUESTIONS.slice() : QUESTIONS.filter(q => q.topic === config.topic);
    let ids = scope.map(q => q.id);
    if (config.shuffle) ids = shuffle(ids);
    ids = ids.slice(0, Math.max(1, Math.min(config.count, ids.length)));
    const now = Date.now();
    examState = {
      config: { topic: config.topic, count: ids.length, minutes: config.minutes, shuffle: !!config.shuffle },
      qids: ids, answers: {}, flagged: {}, idx: 0, startedAt: now,
      deadline: config.minutes === 'inf' ? null : now + config.minutes * 60000
    };
    saveExam();
    go('exam');
    renderExamCard();
    renderPalette();
    updateExamProgress();
    startExamTimer();
  }

  function startExamTimer() {
    stopExamTimer();
    tickExamTimer();
    examTimerId = setInterval(tickExamTimer, 250);
  }
  function tickExamTimer() {
    if (!examState) { stopExamTimer(); return; }
    const box = $('#examTimer'), txt = $('#timerText');
    if (examState.deadline === null) {
      txt.textContent = fmtClock((Date.now() - examState.startedAt) / 1000);
      box.classList.remove('warn', 'danger');
      return;
    }
    const remain = Math.max(0, Math.ceil((examState.deadline - Date.now()) / 1000));
    txt.textContent = fmtClock(remain);
    box.classList.toggle('warn', remain <= 300 && remain > 60);
    box.classList.toggle('danger', remain <= 60);
    if (remain <= 0) {
      stopExamTimer();
      submitExam(true);
    }
  }

  function renderExamCard() {
    if (!examState) return;
    const { qids, answers, flagged, idx } = examState;
    const q = QMAP.get(qids[idx]);
    const chosen = answers[q.id];
    const isFlag = !!flagged[q.id];
    $('#examCard').innerHTML = `
      <div class="q-top">
        <div class="q-top-left"><span class="q-num">Câu ${idx + 1} / ${qids.length}</span>${topicTag(q.topic)}</div>
        <button type="button" class="flag-btn${isFlag ? ' active' : ''}" data-flag aria-pressed="${isFlag}">${icon('flag')}${isFlag ? 'Đã đánh dấu' : 'Đánh dấu xem lại'}</button>
      </div>
      <h2 class="q-text">${esc(q.q)}</h2>
      ${q.img ? `<figure class="q-image"><img src="${q.img}" alt="Hình minh họa câu ${q.id}"></figure>` : ''}
      <div class="options" role="group" aria-label="Các đáp án">
        ${q.options.map((opt, i) => `<button type="button" class="opt${chosen === i ? ' selected' : ''}" data-opt="${i}"><span class="opt-letter">${LETTERS[i]}</span><span class="opt-text">${esc(opt)}</span></button>`).join('')}
      </div>`;
  }

  function renderPalette() {
    if (!examState) return;
    const { qids, answers, flagged, idx } = examState;
    const html = qids.map((id, i) => {
      const cls = ['pal-btn'];
      if (answers[id] !== undefined) cls.push('answered');
      if (flagged[id]) cls.push('flagged');
      if (i === idx) cls.push('current');
      return `<button type="button" class="${cls.join(' ')}" data-pal="${i}" aria-label="Câu ${i + 1}${answers[id] !== undefined ? ', đã làm' : ', chưa làm'}${flagged[id] ? ', đã đánh dấu' : ''}">${i + 1}</button>`;
    }).join('');
    $('#examPalette').innerHTML = html;
    $('#examPaletteMobile').innerHTML = html;
    const done = qids.filter(id => answers[id] !== undefined).length;
    $('#examAnsweredCount').textContent = done + '/' + qids.length + ' câu';
    $('#paletteModalSub').textContent = `Đã làm ${done}/${qids.length} câu · chạm vào số để chuyển câu`;
  }

  function updateExamProgress() {
    if (!examState) return;
    const { qids, answers, idx, config } = examState;
    const done = qids.filter(id => answers[id] !== undefined).length;
    $('#examProgressBar').style.width = (qids.length ? done / qids.length * 100 : 0) + '%';
    $('#examCounter').textContent = `Câu ${idx + 1} / ${qids.length}`;
    $('#examPrev').disabled = idx === 0;
    $('#examNext').disabled = idx === qids.length - 1;
    $('#examPaletteToggleText').textContent = `Bảng câu hỏi · đã làm ${done}/${qids.length} câu`;
    $('#examMeta').textContent = `· ${qids.length} câu · ${config.minutes === 'inf' ? 'không giới hạn thời gian' : config.minutes + ' phút'}`;
  }

  function setExamIndex(i) {
    if (!examState) return;
    if (i < 0 || i >= examState.qids.length) return;
    examState.idx = i;
    saveExam();
    renderExamCard();
    renderPalette();
    updateExamProgress();
    scrollToCard($('#examCard'));
  }

  function selectExamOption(optIdx) {
    if (!examState) return;
    const qid = examState.qids[examState.idx];
    examState.answers[qid] = optIdx;
    saveExam();
    renderExamCard();
    renderPalette();
    updateExamProgress();
  }
  function toggleExamFlag() {
    if (!examState) return;
    const qid = examState.qids[examState.idx];
    if (examState.flagged[qid]) delete examState.flagged[qid]; else examState.flagged[qid] = true;
    saveExam();
    renderExamCard();
    renderPalette();
  }

  function confirmSubmitExam() {
    if (!examState) return;
    const n = examState.qids.length;
    const done = examState.qids.filter(id => examState.answers[id] !== undefined).length;
    const left = n - done;
    openConfirm({
      title: 'Nộp bài làm?',
      message: left > 0
        ? `Bạn còn ${left} câu chưa trả lời (đã làm ${done}/${n} câu). Sau khi nộp bài sẽ không thể sửa đáp án.`
        : `Bạn đã trả lời hết ${n}/${n} câu. Nộp bài để xem điểm và đáp án chi tiết nhé!`,
      okText: 'Nộp bài', cancelText: 'Tiếp tục làm',
      onOk: () => submitExam(false)
    });
  }

  function recordAttempt(attempt) {
    history.unshift(attempt);
    if (history.length > 60) history.length = 60;
    save(LS.hist, history);
    const now = Date.now();
    attempt.qids.forEach(id => {
      const chosen = attempt.answers[id];
      progress[id] = { ok: chosen !== null && chosen !== undefined && chosen === QMAP.get(id).answer, ts: now };
    });
    save(LS.prog, progress);
  }

  function submitExam(auto) {
    if (!examState) return;
    stopExamTimer();
    const st = examState;
    const answers = {};
    let correct = 0, wrong = 0, blank = 0;
    const wrongList = [];
    st.qids.forEach(id => {
      const q = QMAP.get(id);
      const chosen = st.answers[id];
      if (chosen === undefined) { blank++; answers[id] = null; wrongList.push(id); }
      else {
        answers[id] = chosen;
        if (chosen === q.answer) correct++; else { wrong++; wrongList.push(id); }
      }
    });
    const total = st.qids.length;
    const score = total ? Math.round((correct / total) * 10 * 100) / 100 : 0;
    const elapsed = Math.round((Date.now() - st.startedAt) / 1000);
    const timeSec = st.deadline === null ? elapsed : Math.min(st.config.minutes * 60, elapsed);
    const attempt = {
      id: 'a' + Date.now() + Math.random().toString(36).slice(2, 6),
      ts: Date.now(), mode: 'exam',
      title: st.config.topic === 'all' ? 'Thi thử toàn bộ' : 'Thi thử · ' + TOPICS[st.config.topic].name,
      config: st.config, qids: st.qids.slice(), answers,
      total, correct, wrong, blank, score, timeSec, wrongIds: wrongList
    };
    recordAttempt(attempt);
    examState = null;
    remove(LS.exam);
    lastResult = { attempt, auto: !!auto };
    go('result');
    renderResult();
  }

  function bindExam() {
    $('#examCard').addEventListener('click', e => {
      if (!examState) return;
      if (e.target.closest('[data-flag]')) { toggleExamFlag(); return; }
      const opt = e.target.closest('.opt[data-opt]');
      if (opt) selectExamOption(Number(opt.dataset.opt));
    });
    $('#examPrev').addEventListener('click', () => setExamIndex(examState.idx - 1));
    $('#examNext').addEventListener('click', () => setExamIndex(examState.idx + 1));
    const palHandler = e => {
      const b = e.target.closest('[data-pal]');
      if (!b || !examState) return;
      if (!$('#paletteModal').hidden) closeModal('paletteModal');
      setExamIndex(Number(b.dataset.pal));
    };
    $('#examPalette').addEventListener('click', palHandler);
    $('#examPaletteMobile').addEventListener('click', palHandler);
    $('#examPaletteToggle').addEventListener('click', () => openModal('paletteModal'));
    $('#paletteModalClose').addEventListener('click', () => closeModal('paletteModal'));
    $('#paletteModal').addEventListener('click', e => { if (e.target === e.currentTarget) closeModal('paletteModal'); });
    $('#examSubmitBtn').addEventListener('click', confirmSubmitExam);
    $('#examSubmitBtn2').addEventListener('click', confirmSubmitExam);
    $('#examExit').addEventListener('click', () => openConfirm({
      title: 'Thoát và hủy bài?',
      message: 'Toàn bộ câu trả lời đang làm sẽ bị xóa và không được chấm điểm. Bạn có chắc không?',
      okText: 'Thoát và hủy bài', cancelText: 'Ở lại làm tiếp', danger: true,
      onOk: () => { abortExam(); go('home'); }
    }));
  }

  /* ================= PRACTICE ================= */
  function startPractice(qids, opts) {
    opts = opts || {};
    const ids = qids.filter(id => QMAP.has(id));
    if (!ids.length) { toast('Không có câu hỏi nào để luyện tập'); return; }
    practice = {
      qids: opts.shuffle ? shuffle(ids) : ids.slice(),
      idx: 0, selected: null, results: {}, answers: {},
      title: opts.title || 'Luyện tập', startTs: Date.now(),
      done: false, saved: false, attemptId: null
    };
    go('practice');
    renderPractice();
  }

  function renderPractice() {
    if (!practice) { go('home'); return; }
    if (practice.idx >= practice.qids.length) { finishPractice(); renderPracticeDone(); return; }
    const { qids, idx, selected, results } = practice;
    const q = QMAP.get(qids[idx]);
    const answered = selected !== null;
    const okCount = Object.values(results).filter(Boolean).length;
    const badCount = Object.values(results).filter(v => v === false).length;
    const optsHtml = q.options.map((opt, i) => {
      let cls = 'opt';
      let mark = '';
      if (answered) {
        if (i === q.answer) { cls += ' correct'; mark = `<span class="opt-mark ok">${icon('check')}</span>`; }
        else if (i === selected) { cls += ' wrong'; mark = `<span class="opt-mark no">${icon('x')}</span>`; }
        else cls += ' dim';
      }
      return `<button type="button" class="${cls}" data-opt="${i}"${answered ? ' disabled' : ''}><span class="opt-letter">${LETTERS[i]}</span><span class="opt-text">${esc(opt)}</span>${mark}</button>`;
    }).join('');
    const isLast = idx === qids.length - 1;
    const pct = Math.round(((idx + (answered ? 1 : 0)) / qids.length) * 100);
    $('#screen-practice').innerHTML = `<div class="practice-wrap">
      <div class="practice-bar">
        <div class="practice-title"><span class="tag-ic">${icon('target')}</span><span>${esc(practice.title)}</span></div>
        <div class="practice-chips">
          <span class="pchip">Câu ${idx + 1}/${qids.length}</span>
          <span class="pchip ok">${icon('check')} Đúng ${okCount}</span>
          <span class="pchip bad">${icon('x')} Sai ${badCount}</span>
        </div>
      </div>
      <div class="practice-progress"><i style="width:${pct}%"></i></div>
      <article class="q-card" id="practiceCard">
        <div class="q-top">
          <div class="q-top-left"><span class="q-num">Câu ${idx + 1} / ${qids.length}</span>${topicTag(q.topic)}</div>
          <button type="button" class="link-btn" id="practiceQuit">Thoát</button>
        </div>
        <h2 class="q-text">${esc(q.q)}</h2>
        ${q.img ? `<figure class="q-image"><img src="${q.img}" alt="Hình minh họa câu ${q.id}"></figure>` : ''}
        <div class="options" role="group" aria-label="Các đáp án">${optsHtml}</div>
        ${answered ? `<div class="explain"><div class="explain-head">💡 Giải thích đáp án</div><p>${esc(q.exp)}</p><p class="explain-key">Đáp án đúng: <b>${LETTERS[q.answer]}. ${esc(q.options[q.answer])}</b></p></div>` : ''}
      </article>
      <div class="practice-nav">
        ${answered
          ? `<button type="button" class="btn btn-primary" id="practiceNext">${isLast ? 'Xem kết quả' : 'Câu tiếp theo'} ${icon('arrow-right')}</button>`
          : `<span class="practice-tip">Chọn một đáp án để biết kết quả ngay — hoặc bấm phím A, B, C, D</span>`}
      </div>
    </div>`;
  }

  function choosePracticeAnswer(i) {
    if (!practice || practice.selected !== null) return;
    if (practice.idx >= practice.qids.length) return;
    const qid = practice.qids[practice.idx];
    const q = QMAP.get(qid);
    practice.selected = i;
    practice.results[qid] = (i === q.answer);
    practice.answers[qid] = i;
    progress[qid] = { ok: i === q.answer, ts: Date.now() };
    save(LS.prog, progress);
    renderPractice();
    requestAnimationFrame(() => {
      const ex = $('#practiceCard .explain');
      if (ex && typeof ex.scrollIntoView === 'function') ex.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  }

  function advancePractice() {
    if (!practice || practice.selected === null) return;
    practice.idx++;
    practice.selected = null;
    if (practice.idx >= practice.qids.length) finishPractice();
    renderPractice();
    window.scrollTo(0, 0);
  }

  function finishPractice() {
    if (!practice || practice.saved) return;
    practice.saved = true;
    const total = practice.qids.length;
    let correct = 0;
    const wrongList = [];
    practice.qids.forEach(id => { if (practice.results[id]) correct++; else wrongList.push(id); });
    const wrong = total - correct;
    const attempt = {
      id: 'p' + Date.now() + Math.random().toString(36).slice(2, 6),
      ts: Date.now(), mode: 'practice', title: practice.title,
      config: null, qids: practice.qids.slice(), answers: Object.assign({}, practice.answers),
      total, correct, wrong, blank: 0,
      score: Math.round((correct / total) * 10 * 100) / 100,
      timeSec: Math.round((Date.now() - practice.startTs) / 1000),
      wrongIds: wrongList
    };
    history.unshift(attempt);
    if (history.length > 60) history.length = 60;
    save(LS.hist, history);
    practice.attemptId = attempt.id;
  }

  function renderPracticeDone() {
    const total = practice.qids.length;
    const ok = practice.qids.filter(id => practice.results[id]).length;
    const bad = total - ok;
    const pct = total ? Math.round(ok / total * 100) : 0;
    const emoji = pct >= 90 ? '🏆' : pct >= 70 ? '🎉' : pct >= 50 ? '💪' : '📚';
    const title = pct >= 90 ? 'Tuyệt vời!' : pct >= 70 ? 'Làm tốt lắm!' : pct >= 50 ? 'Khá ổn, cố thêm nhé!' : 'Đừng lo, ôn lại là nhớ ngay!';
    $('#screen-practice').innerHTML = `<div class="practice-wrap">
      <div class="card practice-done">
        <div class="done-emoji">${emoji}</div>
        <h2>${title}</h2>
        <p>Bạn đã hoàn thành bài luyện tập “${esc(practice.title)}”.</p>
        <div class="done-stats">
          <div class="done-stat ok"><b>${ok}</b><small>Trả lời đúng</small></div>
          <div class="done-stat bad"><b>${bad}</b><small>Trả lời sai</small></div>
          <div class="done-stat rate"><b>${pct}%</b><small>Tỉ lệ đúng</small></div>
        </div>
        <div class="done-actions">
          ${bad > 0 ? `<button type="button" class="btn btn-primary" id="practiceRedoWrong">${icon('refresh')} Luyện lại ${bad} câu sai</button>` : ''}
          <button type="button" class="btn btn-soft" id="practiceRedoAll">${icon('refresh')} Làm lại từ đầu</button>
          <button type="button" class="btn btn-ghost" id="practiceReviewBtn">${icon('book')} Xem chi tiết</button>
          <button type="button" class="btn btn-ghost" id="practiceHomeBtn">${icon('home')} Về trang chủ</button>
        </div>
      </div>
    </div>`;
  }

  function bindPractice() {
    const root = $('#screen-practice');
    root.addEventListener('click', e => {
      if (!practice) return;
      if (e.target.closest('#practiceQuit')) {
        openConfirm({
          title: 'Thoát luyện tập?', message: 'Bài luyện tập hiện tại sẽ dừng lại. Các câu đã làm vẫn được ghi nhận vào tiến độ.',
          okText: 'Thoát', cancelText: 'Làm tiếp', onOk: () => { practice = null; go('home'); }
        });
        return;
      }
      if (e.target.closest('#practiceNext')) { advancePractice(); return; }
      if (e.target.closest('#practiceRedoWrong')) {
        const ids = practice.qids.filter(id => practice.results[id] === false);
        if (ids.length) startPractice(ids, { title: 'Luyện lại câu sai' });
        return;
      }
      if (e.target.closest('#practiceRedoAll')) { startPractice(practice.qids, { title: practice.title }); return; }
      if (e.target.closest('#practiceReviewBtn')) {
        const at = history.find(a => a.id === practice.attemptId);
        if (at) { const keep = practice; openReview(at); practice = keep; }
        return;
      }
      if (e.target.closest('#practiceHomeBtn')) { practice = null; go('home'); return; }
      const opt = e.target.closest('.opt[data-opt]');
      if (opt && practice.selected === null) choosePracticeAnswer(Number(opt.dataset.opt));
    });
  }

  /* ================= RESULT ================= */
  function ratingFor(score) {
    if (score >= 9) return { label: '🏆 Xuất sắc', h: 'Xuất sắc!', cls: 'rating-green', ring: '#10b981', msg: 'Bạn nắm rất vững toàn bộ kiến thức. Tự tin bước vào phòng thi thôi!' };
    if (score >= 8) return { label: '🎯 Giỏi', h: 'Làm rất tốt!', cls: 'rating-green', ring: '#22c55e', msg: 'Chỉ còn vài câu sai nhỏ — xem lại phần chi tiết để đạt điểm tuyệt đối nhé.' };
    if (score >= 6.5) return { label: '👍 Khá', h: 'Khá lắm!', cls: 'rating-indigo', ring: '#6366f1', msg: 'Nền tảng đã chắc. Ôn lại các câu sai để nâng điểm lên mức giỏi nhé.' };
    if (score >= 5) return { label: '✅ Đạt', h: 'Đã đạt yêu cầu!', cls: 'rating-amber', ring: '#f59e0b', msg: 'Bạn đã vượt mốc 5 điểm. Luyện thêm các câu sai để điểm cao hơn nữa.' };
    return { label: '📚 Cần ôn thêm', h: 'Cần cố gắng thêm', cls: 'rating-red', ring: '#ef4444', msg: 'Xem kỹ phần giải thích và luyện lại các câu sai — bạn sẽ tiến bộ nhanh thôi!' };
  }

  function renderResult() {
    if (!lastResult) { go('home'); return; }
    const { attempt, auto } = lastResult;
    const r = ratingFor(attempt.score);
    const C = 2 * Math.PI * 52;
    const offset = C * (1 - Math.max(0, Math.min(1, attempt.score / 10)));
    const byTopic = TOPIC_IDS.map(id => {
      const qs = attempt.qids.filter(qid => QMAP.get(qid).topic === id);
      if (!qs.length) return '';
      const ok = qs.filter(qid => attempt.answers[qid] === QMAP.get(qid).answer).length;
      const pct = Math.round(ok / qs.length * 100);
      const t = TOPICS[id];
      const barColor = pct >= 80 ? 'var(--green)' : pct >= 50 ? 'var(--amber)' : 'var(--red)';
      return `<div class="bd-row">
        <div class="bd-head"><span class="bd-name"><i class="bd-dot" style="--tc:${t.color}"></i>${esc(t.name)}</span><span class="bd-num"><b>${ok}/${qs.length}</b> câu · ${pct}%</span></div>
        <div class="progress"><i style="width:${pct}%;background:${barColor}"></i></div>
      </div>`;
    }).join('');
    const isExam = attempt.mode === 'exam';
    const redoCount = attempt.wrongIds ? attempt.wrongIds.length : 0;
    $('#screen-result').innerHTML = `<div class="container result-wrap">
      ${auto ? `<div class="auto-note">⏰ Hết giờ làm bài — hệ thống đã tự động nộp bài giúp bạn.</div>` : ''}
      <div class="card result-hero">
        <div class="ring-box">
          <svg viewBox="0 0 120 120" aria-hidden="true">
            <circle class="ring-track" cx="60" cy="60" r="52"/>
            <circle class="ring-val" id="ringVal" cx="60" cy="60" r="52" stroke="${r.ring}" stroke-dasharray="${C.toFixed(2)}" stroke-dashoffset="${C.toFixed(2)}" data-offset="${offset.toFixed(2)}"/>
          </svg>
          <div class="ring-center"><b>${fmtScore(attempt.score)}</b><span>điểm / 10</span></div>
        </div>
        <div class="result-info">
          <span class="result-rating ${r.cls}">${r.label}</span>
          <h1>${r.h}</h1>
          <p class="result-sub">${r.msg}</p>
          <div class="result-stats">
            <div class="rs ok"><b>${attempt.correct}</b><small>Đúng</small></div>
            <div class="rs bad"><b>${attempt.wrong}</b><small>Sai</small></div>
            <div class="rs blank"><b>${attempt.blank}</b><small>Bỏ trống</small></div>
            <div class="rs"><b>${fmtClock(attempt.timeSec)}</b><small>Thời gian làm</small></div>
          </div>
          <div class="result-actions">
            <button type="button" class="btn btn-primary" id="resReviewBtn">${icon('book')} Xem chi tiết bài làm</button>
            ${redoCount > 0 ? `<button type="button" class="btn btn-soft" id="resRedoWrongBtn">${icon('refresh')} Luyện lại ${redoCount} câu sai</button>` : ''}
            <button type="button" class="btn btn-ghost" id="resRetryBtn">${icon('play')} Làm lại đề mới</button>
            <button type="button" class="btn btn-ghost" id="resHomeBtn">${icon('home')} Trang chủ</button>
          </div>
        </div>
      </div>
      <div class="card breakdown-card">
        <h3>Kết quả theo chủ đề</h3>
        <p>Thống kê dựa trên ${attempt.total} câu trong bài làm này.</p>
        <div class="bd-list">${byTopic || '<p class="muted">Không có dữ liệu chủ đề.</p>'}</div>
      </div>
    </div>`;
    requestAnimationFrame(() => {
      const ring = $('#ringVal');
      if (ring) requestAnimationFrame(() => { ring.style.strokeDashoffset = ring.dataset.offset; });
    });
    $('#resReviewBtn').addEventListener('click', () => openReview(attempt));
    const rw = $('#resRedoWrongBtn');
    if (rw) rw.addEventListener('click', () => startPractice(attempt.wrongIds, { title: 'Luyện lại câu sai' }));
    $('#resRetryBtn').addEventListener('click', () => {
      if (isExam && attempt.config) startExam(attempt.config); else openSetup();
    });
    $('#resHomeBtn').addEventListener('click', () => go('home'));
  }

  /* ================= REVIEW ================= */
  function questionReviewCard(q, numLabel, chosen) {
    const isBlank = chosen === null || chosen === undefined;
    const isOk = !isBlank && chosen === q.answer;
    const status = isBlank
      ? `<span class="ri-status blank">${icon('x')} Bỏ trống</span>`
      : isOk ? `<span class="ri-status ok">${icon('check')} Đúng</span>`
        : `<span class="ri-status bad">${icon('x')} Sai</span>`;
    const opts = q.options.map((opt, i) => {
      let cls = 'opt';
      let mark = '';
      if (i === q.answer) { cls += ' correct'; mark = `<span class="opt-mark ok">${icon('check')}</span>`; }
      else if (chosen === i) { cls += ' wrong'; mark = `<span class="opt-mark no">${icon('x')}</span>`; }
      else cls += ' dim';
      return `<button type="button" class="${cls}" disabled><span class="opt-letter">${LETTERS[i]}</span><span class="opt-text">${esc(opt)}</span>${mark}</button>`;
    }).join('');
    return `<article class="review-item" id="rv-${q.id}">
      <div class="q-top"><div class="q-top-left"><span class="q-num">${numLabel}</span>${topicTag(q.topic)}${status}</div></div>
      <h3 class="q-text">${esc(q.q)}</h3>
      ${q.img ? `<figure class="q-image"><img src="${q.img}" alt="Hình minh họa câu ${q.id}" loading="lazy"></figure>` : ''}
      <div class="options">${opts}</div>
      <div class="explain">
        <div class="explain-head">💡 Giải thích đáp án</div>
        <p>${esc(q.exp)}</p>
        <p class="explain-key">Đáp án đúng: <b>${LETTERS[q.answer]}. ${esc(q.options[q.answer])}</b></p>
      </div>
    </article>`;
  }

  function openReview(attempt) {
    reviewState = { attempt, filter: 'all' };
    go('review');
    renderReview();
  }

  function renderReview() {
    if (!reviewState) { go('home'); return; }
    const { attempt } = reviewState;
    const wrongIds = attempt.qids.filter(id => attempt.answers[id] !== QMAP.get(id).answer);
    const filters = [['all', 'Tất cả', attempt.total], ['correct', 'Đúng', attempt.correct], ['wrong', 'Sai', attempt.wrong], ['blank', 'Bỏ trống', attempt.blank]];
    $('#screen-review').innerHTML = `<div class="container review-wrap">
      <div class="review-top">
        <div>
          <span class="eyebrow">${attempt.mode === 'exam' ? '📝 Chi tiết bài thi' : '🎯 Chi tiết luyện tập'}</span>
          <h1>${esc(attempt.title)}</h1>
          <p>${fmtDate(attempt.ts)} · ${attempt.total} câu · ${fmtDuration(attempt.timeSec)}</p>
        </div>
        <div class="review-actions">
          ${wrongIds.length ? `<button type="button" class="btn btn-primary" id="rvRedoWrong">${icon('refresh')} Luyện lại ${wrongIds.length} câu sai</button>` : ''}
          <button type="button" class="btn btn-ghost" id="rvHomeBtn">${icon('home')} Về trang chủ</button>
        </div>
      </div>
      <div class="review-summary">
        <span class="rsum score">${icon('trophy')} Điểm <b>${fmtScore(attempt.score)}/10</b></span>
        <span class="rsum ok">Đúng <b>${attempt.correct}</b></span>
        <span class="rsum bad">Sai <b>${attempt.wrong}</b></span>
        <span class="rsum blank">Bỏ trống <b>${attempt.blank}</b></span>
      </div>
      <div class="filter-row" id="rvFilters">
        ${filters.map(f => `<button type="button" class="chip${reviewState.filter === f[0] ? ' active' : ''}" data-filter="${f[0]}">${f[1]} <small>${f[2]}</small></button>`).join('')}
      </div>
      <div class="review-list" id="rvList"></div>
    </div>`;
    renderReviewList();
    $('#rvFilters').addEventListener('click', e => {
      const b = e.target.closest('[data-filter]');
      if (!b) return;
      reviewState.filter = b.dataset.filter;
      $$('#rvFilters .chip').forEach(c => c.classList.toggle('active', c.dataset.filter === reviewState.filter));
      renderReviewList();
    });
    $('#rvHomeBtn').addEventListener('click', () => go('home'));
    const rw = $('#rvRedoWrong');
    if (rw) rw.addEventListener('click', () => startPractice(wrongIds, { title: 'Luyện lại câu sai' }));
  }

  function renderReviewList() {
    if (!reviewState) return;
    const { attempt, filter } = reviewState;
    const items = [];
    attempt.qids.forEach((id, i) => {
      const q = QMAP.get(id);
      const chosen = attempt.answers[id] === undefined ? null : attempt.answers[id];
      const isBlank = chosen === null;
      const isOk = !isBlank && chosen === q.answer;
      if (filter === 'correct' && !isOk) return;
      if (filter === 'wrong' && (isOk || isBlank)) return;
      if (filter === 'blank' && !isBlank) return;
      items.push(questionReviewCard(q, `Câu ${i + 1}`, chosen));
    });
    $('#rvList').innerHTML = items.length
      ? items.join('')
      : `<div class="empty-state"><div class="empty-ic">${icon('check')}</div><h3>Không có câu nào trong mục này</h3><p>Hãy chọn bộ lọc khác để xem chi tiết bài làm.</p></div>`;
  }

  /* ================= BANK ================= */
  function filteredBank() {
    const key = norm(bankFilter.search.trim());
    return QUESTIONS.filter(q => {
      if (bankFilter.topic !== 'all' && q.topic !== bankFilter.topic) return false;
      if (!key) return true;
      const hay = norm([q.q, q.options.join(' '), q.exp, 'cau ' + q.id].join(' '));
      return key.split(/\s+/).every(w => hay.indexOf(w) !== -1);
    });
  }

  function renderBank() {
    $('#bankSearch').value = bankFilter.search;
    $('#bankSearchClear').hidden = !bankFilter.search;
    const chips = [{ id: 'all', name: 'Tất cả', count: QUESTIONS.length }]
      .concat(TOPIC_IDS.map(id => ({ id, name: TOPICS[id].name, count: topicCount(id) })));
    $('#bankChips').innerHTML = chips.map(c => `<button type="button" class="chip${bankFilter.topic === c.id ? ' active' : ''}" data-btopic="${c.id}">${esc(c.name)} <small>${c.count}</small></button>`).join('');
    renderBankList();
  }

  function bankItemHTML(q) {
    const opts = q.options.map((opt, i) => {
      const ok = i === q.answer;
      return `<button type="button" class="opt${ok ? ' correct' : ' dim'}" disabled><span class="opt-letter">${LETTERS[i]}</span><span class="opt-text">${esc(opt)}</span>${ok ? `<span class="opt-mark ok">${icon('check')}</span>` : ''}</button>`;
    }).join('');
    return `<article class="bank-item" id="bank-q-${q.id}">
      <div class="q-top"><div class="q-top-left"><span class="q-num">Câu ${q.id}</span>${topicTag(q.topic)}</div></div>
      <h3 class="q-text">${esc(q.q)}</h3>
      ${q.img ? `<figure class="q-image"><img src="${q.img}" alt="Hình minh họa câu ${q.id}" loading="lazy"></figure>` : ''}
      <div class="options">${opts}</div>
      <div class="explain">
        <div class="explain-head">💡 Giải thích đáp án</div>
        <p>${esc(q.exp)}</p>
        <p class="explain-key">Đáp án đúng: <b>${LETTERS[q.answer]}. ${esc(q.options[q.answer])}</b></p>
      </div>
    </article>`;
  }

  function renderBankList() {
    const list = filteredBank();
    const kw = bankFilter.search.trim();
    $('#bankCount').textContent = `Hiển thị ${list.length}/${QUESTIONS.length} câu hỏi` +
      (bankFilter.topic !== 'all' ? ` · chủ đề ${TOPICS[bankFilter.topic].name}` : '') +
      (kw ? ` · từ khóa “${kw}”` : '');
    const btn = $('#bankPracticeBtn');
    btn.disabled = list.length === 0;
    btn.innerHTML = `${icon('play')} Luyện tập ${list.length} câu này`;
    $('#bankList').innerHTML = list.length
      ? list.map(bankItemHTML).join('')
      : `<div class="empty-state"><div class="empty-ic">${icon('search')}</div><h3>Không tìm thấy câu hỏi phù hợp</h3><p>Thử từ khóa khác hoặc bỏ bộ lọc chủ đề để xem toàn bộ 65 câu.</p><button type="button" class="btn btn-soft" id="bankResetBtn">Xóa bộ lọc</button></div>`;
  }

  function bindBank() {
    $('#bankSearch').addEventListener('input', e => {
      bankFilter.search = e.target.value;
      $('#bankSearchClear').hidden = !bankFilter.search;
      renderBankList();
    });
    $('#bankSearchClear').addEventListener('click', () => {
      bankFilter.search = '';
      $('#bankSearch').value = '';
      $('#bankSearchClear').hidden = true;
      renderBankList();
      $('#bankSearch').focus();
    });
    $('#bankChips').addEventListener('click', e => {
      const b = e.target.closest('[data-btopic]');
      if (!b) return;
      bankFilter.topic = b.dataset.btopic;
      $$('#bankChips .chip').forEach(c => c.classList.toggle('active', c.dataset.btopic === bankFilter.topic));
      renderBankList();
    });
    $('#bankPracticeBtn').addEventListener('click', () => {
      const list = filteredBank();
      if (!list.length) return;
      const title = bankFilter.topic === 'all' ? `Luyện tập ${list.length} câu` : 'Luyện tập · ' + TOPICS[bankFilter.topic].name;
      startPractice(list.map(q => q.id), { title });
    });
    $('#bankList').addEventListener('click', e => {
      if (e.target.closest('#bankResetBtn')) {
        bankFilter = { topic: 'all', search: '' };
        renderBank();
      }
    });
  }

  /* ================= HISTORY ================= */
  function renderHistory() {
    const wrap = $('#screen-history');
    if (!history.length) {
      wrap.innerHTML = `<div class="container page-wrap">
        <div class="page-head"><div><span class="eyebrow">🕘 Lịch sử</span><h1>Lịch sử làm bài</h1><p>Các bài thi thử và bài luyện tập bạn đã hoàn thành sẽ được lưu tại đây.</p></div></div>
        <div class="empty-state">
          <div class="empty-ic">${icon('history')}</div>
          <h3>Chưa có bài làm nào</h3>
          <p>Hãy vào phòng thi hoặc luyện tập để bắt đầu — kết quả sẽ được lưu lại để bạn theo dõi tiến bộ.</p>
          <button type="button" class="btn btn-primary" id="histStartBtn">${icon('play')} Vào phòng thi</button>
        </div>
      </div>`;
      $('#histStartBtn').addEventListener('click', openSetup);
      return;
    }
    wrap.innerHTML = `<div class="container page-wrap">
      <div class="page-head">
        <div><span class="eyebrow">🕘 Lịch sử</span><h1>Lịch sử làm bài</h1><p>Bạn đã hoàn thành ${history.length} bài. Bấm vào một bài để xem lại chi tiết từng câu.</p></div>
        <button type="button" class="btn btn-danger-ghost" id="histClearBtn">${icon('trash')} Xóa lịch sử</button>
      </div>
      <div class="history-list">
        ${history.map(a => {
          const tier = a.score >= 8 ? 'hs-good' : a.score >= 5 ? 'hs-mid' : 'hs-low';
          const timeNote = a.mode === 'exam' && a.config ? (a.config.minutes === 'inf' ? ' · không giới hạn' : ' · ' + a.config.minutes + ' phút') : '';
          return `<button type="button" class="hist-item" data-hist="${a.id}">
            <span class="hist-score ${tier}">${fmtScore(a.score)}</span>
            <span class="hist-main">
              <span class="hist-title"><span class="hist-badge ${a.mode === 'practice' ? 'practice' : ''}">${a.mode === 'exam' ? 'Thi thử' : 'Luyện tập'}</span>${esc(a.title)}</span>
              <span class="hist-meta">${fmtDate(a.ts)} · Đúng ${a.correct}/${a.total} câu · ${fmtDuration(a.timeSec)}${timeNote}</span>
            </span>
            <span class="hist-chevron">${icon('chevron')}</span>
          </button>`;
        }).join('')}
      </div>
    </div>`;
    $('#histClearBtn').addEventListener('click', () => openConfirm({
      title: 'Xóa toàn bộ lịch sử?',
      message: 'Tất cả bài làm, điểm số và tiến độ từng chủ đề sẽ bị xóa vĩnh viễn. Hành động này không thể hoàn tác.',
      okText: 'Xóa tất cả', cancelText: 'Hủy', danger: true,
      onOk: () => {
        history = [];
        progress = {};
        save(LS.hist, history);
        save(LS.prog, progress);
        toast('Đã xóa lịch sử làm bài');
        renderHistory();
      }
    }));
    $$('.hist-item', wrap).forEach(el => {
      el.addEventListener('click', () => {
        const a = history.find(x => x.id === el.dataset.hist);
        if (a) openReview(a);
      });
    });
  }

  /* ================= RESUME / KEYBOARD / INIT ================= */
  function resumeExamIfAny() {
    if (!activeExam || !Array.isArray(activeExam.qids) || !activeExam.qids.length || !activeExam.qids.every(id => QMAP.has(id))) {
      remove(LS.exam);
      return false;
    }
    examState = activeExam;
    if (examState.deadline !== null && examState.deadline <= Date.now()) {
      submitExam(true);
      return 'expired';
    }
    go('exam');
    renderExamCard();
    renderPalette();
    updateExamProgress();
    startExamTimer();
    toast('Đã khôi phục bài thi đang làm dở');
    return true;
  }

  function onKeyDown(e) {
    if (e.key === 'Escape') {
      if (!$('#paletteModal').hidden) { closeModal('paletteModal'); return; }
      if (!$('#confirmModal').hidden) { confirmCb = null; closeModal('confirmModal'); return; }
      if (!$('#setupModal').hidden) { closeModal('setupModal'); return; }
      return;
    }
    const tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.ctrlKey || e.metaKey || e.altKey) return;
    if (anyModalOpen()) return;
    const k = e.key.toLowerCase();
    let idx = -1;
    if (k === 'a' || k === '1') idx = 0;
    else if (k === 'b' || k === '2') idx = 1;
    else if (k === 'c' || k === '3') idx = 2;
    else if (k === 'd' || k === '4') idx = 3;

    if (currentScreen === 'exam' && examState) {
      if (idx >= 0) { e.preventDefault(); selectExamOption(idx); return; }
      if (e.key === 'ArrowLeft') { e.preventDefault(); setExamIndex(examState.idx - 1); return; }
      if (e.key === 'ArrowRight') { e.preventDefault(); setExamIndex(examState.idx + 1); return; }
      if (k === 'f') { e.preventDefault(); toggleExamFlag(); return; }
    } else if (currentScreen === 'practice' && practice && practice.idx < practice.qids.length) {
      if (practice.selected === null) {
        if (idx >= 0) { e.preventDefault(); choosePracticeAnswer(idx); }
      } else if (e.key === 'Enter' || e.key === 'ArrowRight') {
        e.preventDefault();
        advancePractice();
      }
    }
  }

  function bindGlobal() {
    document.addEventListener('click', e => {
      const nav = e.target.closest('[data-nav]');
      if (nav) { e.preventDefault(); navigate(nav.dataset.nav); }
    });
    document.addEventListener('keydown', onKeyDown);
  }

  function init() {
    initTheme();
    bindGlobal();
    bindConfirm();
    bindSetup();
    bindHome();
    bindExam();
    bindPractice();
    bindBank();
    const resumed = resumeExamIfAny();
    if (resumed === false) go('home');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

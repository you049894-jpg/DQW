// DQW すばやさ調整・こころ最適算出ツール メインアプリケーション

(() => {
  const STORAGE_KEY = 'dqw_speed_kokoro_optimizer_v1';

  const PRESET_VERSION = 8;
  const BONUS_STAT_KEYS = ['hp', 'mp', 'str', 'def', 'atkMag', 'healMag', 'speed', 'dex'];
  const BONUS_STAT_SHORT = { hp: 'HP', mp: 'MP', str: '力', def: '守', atkMag: '魔', healMag: '回', speed: '素', dex: '器' };

  const COLOR_JP_TO_KEY = {
    '赤': 'red', '青': 'blue', '黄': 'yellow', '紫': 'purple', '緑': 'green', '黒': 'black', '白': 'white', '虹': 'rainbow',
    'red': 'red', 'blue': 'blue', 'yellow': 'yellow', 'purple': 'purple', 'green': 'green', 'black': 'black', 'white': 'white', 'rainbow': 'rainbow'
  };

  // ==================== 状態管理 ====================
  let state = loadState();

  function buildDefaultKokorodoMap() {
    const map = {};
    for (const job of SPECIAL_JOBS) {
      map[job.id] = {};
      for (const r of job.routes) {
        map[job.id][r.id] = r.defaultSpeed;
      }
    }
    return map;
  }

  function normalizeCharacter(c, resetDefaultBaseSpeeds = false) {
    const defJobLevels = makeDefaultJobLevels(95);
    const mergedLevels = { ...defJobLevels, ...(c.jobLevels || {}) };
    if (c.jobId && c.jobId !== 'custom' && c.jobLevel && (!c.jobLevels || c.jobLevels[c.jobId] === undefined)) {
      mergedLevels[c.jobId] = Number(c.jobLevel) || 95;
    }
    const defBaseSpeeds = makeDefaultJobBaseSpeeds();
    const mergedBaseSpeeds = resetDefaultBaseSpeeds
      ? defBaseSpeeds
      : { ...defBaseSpeeds, ...(c.jobBaseSpeeds || {}) };
    const defProfs = makeDefaultProficiencies(0);
    const mergedProfs = { ...defProfs, ...(c.proficiencies || {}) };
    const jobId = c.jobId || SPECIAL_JOBS[0].id;
    const jobLevel = jobId !== 'custom' ? (Number(mergedLevels[jobId]) || 95) : (Number(c.jobLevel) || 95);
    const baseSpeed = resetDefaultBaseSpeeds
      ? (defBaseSpeeds[jobId] ?? 150)
      : (mergedBaseSpeeds[jobId] !== undefined ? Number(mergedBaseSpeeds[jobId]) : (Number(c.baseSpeed) || defBaseSpeeds[jobId] || 150));
    return {
      ...c,
      jobId,
      jobLevel,
      baseSpeed,
      ignoreCostLimit: Boolean(c.ignoreCostLimit),
      routeId: c.routeId || (jobId === 'custom' ? 'custom' : 'auto'),
      jobLevels: mergedLevels,
      jobBaseSpeeds: mergedBaseSpeeds,
      proficiencies: mergedProfs,
      kokorodoCustomChoices: c.kokorodoCustomChoices && typeof c.kokorodoCustomChoices === 'object' ? c.kokorodoCustomChoices : {}
    };
  }

  function createDefaultState() {
    return {
      kokoros: PRESET_KOKORO.map(k => ({ ...k })),
      characters: DEFAULT_CHARACTERS.map(c => normalizeCharacter({ ...c })),
      activeCharId: DEFAULT_CHARACTERS[0].id,
      kokorodoMap: buildDefaultKokorodoMap(),
      customSlots: [['rainbow'], ['red'], ['blue'], ['yellow']],
      bonusRate: 1.3,
      bonusRateVersion: 2,
      baseSpeedDefaultsVersion: 1,
      presetVersion: PRESET_VERSION,
      sim: {
        minSpeed: 1000,
        maxSpeed: '',
        targetStat: 'str',
        maxCost: '',
        customMaxCost: '',
        customCostRaw: true,
        topK: 10,
        shinju: { ...DEFAULT_SHINJU_CONFIG },
        pinnedIds: [],
        excludedIds: []
      }
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw);
      const def = createDefaultState();
      const mergedKokorodo = { ...def.kokorodoMap, ...(parsed.kokorodoMap || {}) };
      for (const job of SPECIAL_JOBS) {
        mergedKokorodo[job.id] = { ...def.kokorodoMap[job.id], ...(mergedKokorodo[job.id] || {}) };
      }
      const migratedBonusRate = (!parsed.bonusRateVersion && parsed.bonusRate === 1.2)
        ? 1.3
        : (parsed.bonusRate ?? 1.3);
      const prevPresetVer = parsed.presetVersion || 1;
      const shouldResetBaseSpeeds = (parsed.baseSpeedDefaultsVersion || 0) < 1;
      let mergedKokoros;
      if (prevPresetVer < 7 || !Array.isArray(parsed.kokoros) || parsed.kokoros.length === 0) {
        mergedKokoros = def.kokoros;
      } else {
        mergedKokoros = parsed.kokoros;
        if (prevPresetVer < PRESET_VERSION) {
          const existingIds = new Set(mergedKokoros.map(k => k.id));
          const newlyAdded = def.kokoros.filter(k => !existingIds.has(k.id));
          if (newlyAdded.length > 0) {
            mergedKokoros = [...newlyAdded, ...mergedKokoros];
          }
        }
      }
      const loadedChars = Array.isArray(parsed.characters) && parsed.characters.length > 0
        ? parsed.characters.map(c => normalizeCharacter(c, shouldResetBaseSpeeds))
        : def.characters;
      const mergedSim = {
        ...def.sim,
        ...(parsed.sim || {}),
        shinju: { ...DEFAULT_SHINJU_CONFIG, ...((parsed.sim && parsed.sim.shinju) || {}) }
      };
      return {
        ...def,
        ...parsed,
        bonusRate: migratedBonusRate,
        bonusRateVersion: 2,
        baseSpeedDefaultsVersion: 1,
        presetVersion: PRESET_VERSION,
        kokorodoMap: mergedKokorodo,
        sim: mergedSim,
        characters: loadedChars,
        kokoros: mergedKokoros
      };
    } catch (e) {
      console.warn('状態の読み込みに失敗したため初期化します:', e);
      return createDefaultState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn('状態の保存に失敗しました:', e);
    }
  }

  function getActiveChar() {
    let ch = state.characters.find(c => c.id === state.activeCharId);
    if (!ch) {
      ch = state.characters[0];
      state.activeCharId = ch.id;
    }
    return ch;
  }

  function getJobById(jobId) {
    return SPECIAL_JOBS.find(j => j.id === jobId) || SPECIAL_JOBS[0];
  }

  function getCharJobLevel(ch, jobId = ch.jobId) {
    if (jobId === 'custom') return Number(ch.jobLevel) || 95;
    if (ch.jobLevels && ch.jobLevels[jobId] !== undefined) {
      return Number(ch.jobLevels[jobId]) || 95;
    }
    return Number(ch.jobLevel) || 95;
  }

  function setCharJobLevel(ch, jobId, lv) {
    const val = Math.max(1, Math.min(95, Number(lv) || 95));
    if (!ch.jobLevels) ch.jobLevels = makeDefaultJobLevels(95);
    if (jobId !== 'custom') {
      ch.jobLevels[jobId] = val;
    }
    if (ch.jobId === jobId) {
      ch.jobLevel = val;
    }
  }

  function getCharBaseSpeed(ch, jobId = ch.jobId) {
    const job = getJobById(jobId);
    if (ch.jobBaseSpeeds && ch.jobBaseSpeeds[jobId] !== undefined) {
      return Number(ch.jobBaseSpeeds[jobId]);
    }
    return job.defaultBaseSpeed;
  }

  function setCharBaseSpeed(ch, jobId, val) {
    const num = Math.max(0, Number(val) || 0);
    if (!ch.jobBaseSpeeds) ch.jobBaseSpeeds = makeDefaultJobBaseSpeeds();
    ch.jobBaseSpeeds[jobId] = num;
    if (ch.jobId === jobId) {
      ch.baseSpeed = num;
    }
  }

  function getCurrentSlots(job) {
    if (job.id === 'custom') return state.customSlots;
    return job.slots;
  }

  function getKokorodoSpeed(jobId, routeId) {
    const jobMap = state.kokorodoMap[jobId];
    if (!jobMap) return 0;
    const val = jobMap[routeId];
    return typeof val === 'number' && !Number.isNaN(val) ? val : 0;
  }

  function getCharKokorodoCustomChoices(ch, jobId) {
    if (!ch.kokorodoCustomChoices) ch.kokorodoCustomChoices = {};
    if (!ch.kokorodoCustomChoices[jobId]) ch.kokorodoCustomChoices[jobId] = {};
    return ch.kokorodoCustomChoices[jobId];
  }

  function getRelevantProfJobs(jobId) {
    const kd = KOKORODO_DATA[jobId];
    if (!kd) return [];
    const ids = new Set();
    for (const t of kd.tiers) {
      if (t.left && t.left.prof) ids.add(t.left.prof.job);
      if (t.right && t.right.prof) ids.add(t.right.prof.job);
    }
    return ADVANCED_JOBS.filter(aj => ids.has(aj.id));
  }

  // ==================== DOM参照 ====================
  const el = {
    navTabs: document.querySelectorAll('.nav-tab'),
    tabPanels: document.querySelectorAll('.tab-panel'),
    navKokoroCount: document.getElementById('navKokoroCount'),

    // キャラ（シミュレーター側）
    charTabs: document.getElementById('charTabs'),
    btnGotoCharTab: document.getElementById('btnGotoCharTab'),
    btnAddChar: document.getElementById('btnAddChar'),
    btnDeleteChar: document.getElementById('btnDeleteChar'),
    inputCharName: document.getElementById('inputCharName'),
    inputPermanentSpeed: document.getElementById('inputPermanentSpeed'),
    inputBaseSpeed: document.getElementById('inputBaseSpeed'),
    baseSpeedHint: document.getElementById('baseSpeedHint'),
    inputEquipSpeed: document.getElementById('inputEquipSpeed'),
    inputSpeedPct: document.getElementById('inputSpeedPct'),

    // キャラ設定タブ側
    charPageTabs: document.getElementById('charPageTabs'),
    btnCharPageAdd: document.getElementById('btnCharPageAdd'),
    btnCharPageDelete: document.getElementById('btnCharPageDelete'),
    charPageName: document.getElementById('charPageName'),
    charPagePermSpeed: document.getElementById('charPagePermSpeed'),
    charPageBaseSpeed: document.getElementById('charPageBaseSpeed'),
    charProficienciesGrid: document.getElementById('charProficienciesGrid'),
    btnAllProf10: document.getElementById('btnAllProf10'),
    btnAllProf9: document.getElementById('btnAllProf9'),
    btnAllProf0: document.getElementById('btnAllProf0'),
    charJobLevelsGrid: document.getElementById('charJobLevelsGrid'),
    btnAllJobsLv95: document.getElementById('btnAllJobsLv95'),
    btnAllJobsLv80: document.getElementById('btnAllJobsLv80'),
    btnAllJobsLv70: document.getElementById('btnAllJobsLv70'),

    // 職業・枠・こころ道
    selectJob: document.getElementById('selectJob'),
    selectJobLevel: document.getElementById('selectJobLevel'),
    inputCustomMaxCost: document.getElementById('inputCustomMaxCost'),
    chkCustomCostRaw: document.getElementById('chkCustomCostRaw'),
    chkIgnoreCostLimit: document.getElementById('chkIgnoreCostLimit'),
    inputBonusRate: document.getElementById('inputBonusRate'),
    jobSlotsDisplay: document.getElementById('jobSlotsDisplay'),
    customSlotsEditor: document.getElementById('customSlotsEditor'),
    kokorodoProfBadge: document.getElementById('kokorodoProfBadge'),
    routeButtons: document.getElementById('routeButtons'),
    kokorodoSummaryBox: document.getElementById('kokorodoSummaryBox'),
    kokorodoCustomGrid: document.getElementById('kokorodoCustomGrid'),
    kokorodoManualWrap: document.getElementById('kokorodoManualWrap'),
    kokorodoRouteHint: document.getElementById('kokorodoRouteHint'),
    inputKokorodoSpeed: document.getElementById('inputKokorodoSpeed'),

    // 目標・条件（検索式必須・除外）
    inputMinSpeed: document.getElementById('inputMinSpeed'),
    inputMaxSpeed: document.getElementById('inputMaxSpeed'),
    dispNonKokoroSpeed: document.getElementById('dispNonKokoroSpeed'),
    dispBreakdownDetail: document.getElementById('dispBreakdownDetail'),
    dispRequiredKokoroSpeed: document.getElementById('dispRequiredKokoroSpeed'),
    chkShinjuAuto: document.getElementById('chkShinjuAuto'),
    shinjuConfigGrid: document.getElementById('shinjuConfigGrid'),
    selShinjuNormal: document.getElementById('selShinjuNormal'),
    selShinjuHargon: document.getElementById('selShinjuHargon'),
    selShinjuZoma: document.getElementById('selShinjuZoma'),
    selectTargetStat: document.getElementById('selectTargetStat'),
    selectTopK: document.getElementById('selectTopK'),
    constraintSummaryBadge: document.getElementById('constraintSummaryBadge'),
    inputSearchPin: document.getElementById('inputSearchPin'),
    pinSearchDropdown: document.getElementById('pinSearchDropdown'),
    pinnedChips: document.getElementById('pinnedChips'),
    inputSearchExclude: document.getElementById('inputSearchExclude'),
    excludeSearchDropdown: document.getElementById('excludeSearchDropdown'),
    excludedChips: document.getElementById('excludedChips'),
    btnClearExcluded: document.getElementById('btnClearExcluded'),
    btnSolve: document.getElementById('btnSolve'),

    // 結果 & 個別操作モーダル
    resultMeta: document.getElementById('resultMeta'),
    resultAlert: document.getElementById('resultAlert'),
    resultsContainer: document.getElementById('resultsContainer'),
    kokoroActionModal: document.getElementById('kokoroActionModal'),
    kokoroActionTitle: document.getElementById('kokoroActionTitle'),
    kokoroActionBody: document.getElementById('kokoroActionBody'),
    btnCloseActionModal: document.getElementById('btnCloseActionModal'),
    btnActionExcludeResolve: document.getElementById('btnActionExcludeResolve'),
    btnActionExcludeOnly: document.getElementById('btnActionExcludeOnly'),
    btnActionPinOnly: document.getElementById('btnActionPinOnly'),
    btnActionCancel: document.getElementById('btnActionCancel'),

    // DB管理
    btnNewKokoro: document.getElementById('btnNewKokoro'),
    btnExportJson: document.getElementById('btnExportJson'),
    btnImportJson: document.getElementById('btnImportJson'),
    fileImportJson: document.getElementById('fileImportJson'),
    btnExportCsv: document.getElementById('btnExportCsv'),
    btnImportCsv: document.getElementById('btnImportCsv'),
    fileImportCsv: document.getElementById('fileImportCsv'),
    btnResetPreset: document.getElementById('btnResetPreset'),
    dbSearch: document.getElementById('dbSearch'),
    dbColorFilter: document.getElementById('dbColorFilter'),
    dbGradeFilter: document.getElementById('dbGradeFilter'),
    dbOwnedFilter: document.getElementById('dbOwnedFilter'),
    dbSortBy: document.getElementById('dbSortBy'),
    btnOwnAll: document.getElementById('btnOwnAll'),
    btnUnownAll: document.getElementById('btnUnownAll'),
    kokoroTableBody: document.getElementById('kokoroTableBody'),

    // モーダル
    kokoroModal: document.getElementById('kokoroModal'),
    modalTitle: document.getElementById('modalTitle'),
    btnCloseModal: document.getElementById('btnCloseModal'),
    btnCancelModal: document.getElementById('btnCancelModal'),
    kokoroForm: document.getElementById('kokoroForm'),
    editKokoroId: document.getElementById('editKokoroId'),
    fImagePreview: document.getElementById('fImagePreview'),
    fImagePlaceholder: document.getElementById('fImagePlaceholder'),
    btnPickKokoroImage: document.getElementById('btnPickKokoroImage'),
    btnClearKokoroImage: document.getElementById('btnClearKokoroImage'),
    fImageFile: document.getElementById('fImageFile'),
    fName: document.getElementById('fName'),
    fColor: document.getElementById('fColor'),
    fColor2: document.getElementById('fColor2'),
    fCost: document.getElementById('fCost'),
    fSpeed: document.getElementById('fSpeed'),
    fHp: document.getElementById('fHp'),
    fMp: document.getElementById('fMp'),
    fStr: document.getElementById('fStr'),
    fDef: document.getElementById('fDef'),
    fAtkMag: document.getElementById('fAtkMag'),
    fHealMag: document.getElementById('fHealMag'),
    fDex: document.getElementById('fDex'),
    fGrade: document.getElementById('fGrade'),
    fOwned: document.getElementById('fOwned'),
    splusBonusSection: document.getElementById('splusBonusSection'),
    oiInputs: {
      hp: document.getElementById('oiHp'),
      mp: document.getElementById('oiMp'),
      str: document.getElementById('oiStr'),
      def: document.getElementById('oiDef'),
      atkMag: document.getElementById('oiAtkMag'),
      healMag: document.getElementById('oiHealMag'),
      speed: document.getElementById('oiSpeed'),
      dex: document.getElementById('oiDex')
    },
    psAll: document.getElementById('psAll'),

    toast: document.getElementById('toast')
  };

  // ==================== ユーティリティ ====================
  let toastTimer = null;
  function showToast(msg) {
    el.toast.textContent = msg;
    el.toast.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.toast.classList.add('hidden'), 2600);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function renderColorPill(colorKey) {
    const info = COLOR_INFO[colorKey] || COLOR_INFO.red;
    return `<span class="color-pill" style="background:${info.bg};border-color:${info.border};color:#fff;">${info.label}</span>`;
  }

  function renderKokoroColorPills(k) {
    if (k.color2) {
      return renderColorPill(k.color) + renderColorPill(k.color2);
    }
    return renderColorPill(k.color);
  }

  function getKokoroColorLabel(k) {
    const c1 = COLOR_INFO[k.color]?.label || k.color;
    if (k.color2) {
      const c2 = COLOR_INFO[k.color2]?.label || k.color2;
      return `${c1}/${c2}`;
    }
    return c1;
  }

  function isSPlus(k) {
    return k.grade === 'S+' || (k.name && k.name.includes('(覚醒)'));
  }

  function formatBonusTag(obj, prefix) {
    if (!obj) return '';
    const parts = [];
    for (const key of BONUS_STAT_KEYS) {
      const v = Number(obj[key]) || 0;
      if (v > 0) parts.push(`${BONUS_STAT_SHORT[key]}+${v}`);
    }
    return parts.length ? `${prefix}:${parts.join(' ')}` : '';
  }

  function getPlusSoulVal(k) {
    if (!k || !k.plusSoul) return 0;
    if (typeof k.plusSoul === 'number') return k.plusSoul;
    const vals = Object.values(k.plusSoul).map(Number).filter(v => v > 0);
    return vals.length ? Math.max(...vals) : 0;
  }

  function renderSPlusSummary(k) {
    const oi = formatBonusTag(k.oiKakusei, '追');
    const psVal = getPlusSoulVal(k);
    const ps = psVal > 0 ? `魂+${psVal}` : '';
    const joined = [oi, ps].filter(Boolean).join(' / ');
    return joined ? `<span class="bonus-summary-line">${escapeHtml(joined)}</span>` : '';
  }

  function formatTableStat(k, key) {
    const base = k[key] || 0;
    const oi = (k.oiKakusei && k.oiKakusei[key]) || 0;
    const ps = getPlusSoulVal(k);
    const extra = oi + ps;
    if (extra > 0) {
      return `${base}<span class="stat-plus-sub">+${extra}</span>`;
    }
    return String(base);
  }

  function getEffectiveSortStat(k, key) {
    return (k[key] || 0) + ((k.oiKakusei && k.oiKakusei[key]) || 0) + getPlusSoulVal(k);
  }

  function formatSlotStatNum(val) {
    const rounded = Math.round((Number(val) || 0) * 100) / 100;
    return Number.isInteger(rounded) ? String(rounded) : String(rounded);
  }

  function renderSlotOrb(slotColors) {
    if (slotColors.includes('rainbow')) {
      return `<div class="slot-orb" style="background:conic-gradient(#ef4444,#f59e0b,#22c55e,#3b82f6,#a855f7,#ef4444);">虹</div>`;
    }
    if (slotColors.length >= 2) {
      const c1 = COLOR_INFO[slotColors[0]]?.hex || '#64748b';
      const c2 = COLOR_INFO[slotColors[1]]?.hex || '#64748b';
      return `<div class="slot-orb" style="background:linear-gradient(90deg, ${c1} 50%, ${c2} 50%);">＋</div>`;
    }
    const c1 = COLOR_INFO[slotColors[0]]?.hex || '#64748b';
    return `<div class="slot-orb" style="background:${c1};">＋</div>`;
  }

  function getKokoroIconSrc(k) {
    if (k && k.customImage) return k.customImage;
    return `icons/${encodeURIComponent(k.id)}.png`;
  }

  function renderSlotColorsLabel(slotColors) {
    return slotColors.map(c => renderColorPill(c)).join('');
  }

  // ==================== 初期化 ====================
  function buildJobLevelOptionsHtml(selectedLv) {
    const lvOpts = [];
    for (let lv = 95; lv >= 1; lv--) {
      const c = JOB_LEVEL_COSTS[lv];
      lvOpts.push(`<option value="${lv}" ${lv === selectedLv ? 'selected' : ''}>Lv${lv} (最大コスト${c})</option>`);
    }
    return lvOpts.join('');
  }

  function initSelectOptions() {
    el.selectJob.innerHTML = SPECIAL_JOBS.map(j => `<option value="${j.id}">${escapeHtml(j.name)}</option>`).join('');
    el.selectJobLevel.innerHTML = buildJobLevelOptionsHtml(95);
    el.selectTargetStat.innerHTML = Object.entries(STAT_META)
      .map(([key, meta]) => `<option value="${key}">${escapeHtml(meta.label)}</option>`)
      .join('');
  }

  function switchTab(target) {
    el.navTabs.forEach(t => {
      const isActive = t.dataset.tab === target;
      t.classList.toggle('active', isActive);
      t.setAttribute('aria-selected', isActive ? 'true' : 'false');
    });
    el.tabPanels.forEach(p => p.classList.toggle('active', p.id === `tab-${target}`));
    if (target === 'characters') {
      renderCharSettingsPage();
    } else if (target === 'simulator') {
      renderCharTabs();
      syncCharInputs();
      renderJobAndKokorodo();
      updateSpeedBreakdown();
    }
  }

  function renderAll() {
    renderCharTabs();
    syncCharInputs();
    renderJobAndKokorodo();
    syncSimInputs();
    renderConstraintChips();
    updateSpeedBreakdown();
    renderCharSettingsPage();
    updateKokoroCountBadge();
    renderKokoroTable();
  }

  function updateKokoroCountBadge() {
    const owned = state.kokoros.filter(k => k.owned !== false).length;
    el.navKokoroCount.textContent = `${owned}/${state.kokoros.length}`;
  }

  // ==================== キャラクターUI（シミュレーター＆設定タブ連動） ====================
  function renderCharTabsHtml() {
    const active = getActiveChar();
    return state.characters.map(c => `
      <button type="button" class="char-tab ${c.id === active.id ? 'active' : ''}" data-char-id="${c.id}">
        ${escapeHtml(c.name)}
      </button>
    `).join('');
  }

  function renderCharTabs() {
    const html = renderCharTabsHtml();
    el.charTabs.innerHTML = html;
    el.btnDeleteChar.disabled = state.characters.length <= 1;
    if (el.charPageTabs) {
      el.charPageTabs.innerHTML = html;
      el.btnCharPageDelete.disabled = state.characters.length <= 1;
    }
  }

  function syncCharInputs() {
    const ch = getActiveChar();
    const job = getJobById(ch.jobId);
    el.inputCharName.value = ch.name;
    el.inputPermanentSpeed.value = ch.permanentSpeed;
    el.inputBaseSpeed.value = getCharBaseSpeed(ch, job.id);
    if (el.baseSpeedHint) {
      el.baseSpeedHint.textContent = `${job.name}デフォルト: ${job.defaultBaseSpeed}`;
    }
    el.inputEquipSpeed.value = ch.equipSpeed;
    el.inputSpeedPct.value = ch.speedPct || 0;
    el.selectJob.value = ch.jobId || SPECIAL_JOBS[0].id;
    el.selectJobLevel.value = String(getCharJobLevel(ch));
    el.chkIgnoreCostLimit.checked = Boolean(ch.ignoreCostLimit);
    el.inputBonusRate.value = state.bonusRate;
  }

  function renderCharSettingsPage() {
    const ch = getActiveChar();
    renderCharTabs();
    el.charPageName.value = ch.name;
    el.charPagePermSpeed.value = ch.permanentSpeed;
    el.charPageBaseSpeed.value = getCharBaseSpeed(ch);

    // 上級職熟練度（全8職・0〜10）
    const profs = ch.proficiencies || makeDefaultProficiencies(0);
    el.charProficienciesGrid.innerHTML = ADVANCED_JOBS.map(aj => {
      const val = Number(profs[aj.id]) || 0;
      const opts = [];
      for (let lv = 0; lv <= 10; lv++) {
        opts.push(`<option value="${lv}" ${lv === val ? 'selected' : ''}>練度 ${lv}</option>`);
      }
      return `
        <div class="prof-card">
          <label for="prof_${aj.id}">${escapeHtml(aj.name)}</label>
          <select id="prof_${aj.id}" data-prof-job="${aj.id}">${opts.join('')}</select>
        </div>
      `;
    }).join('');

    // 特級職ごとのレベル（全11職・Lv1〜Lv95）
    const levels = ch.jobLevels || makeDefaultJobLevels(95);
    el.charJobLevelsGrid.innerHTML = SPECIAL_JOBS.filter(j => j.id !== 'custom').map(j => {
      const lv = Number(levels[j.id]) || 95;
      const maxC = JOB_LEVEL_COSTS[lv] || 730;
      return `
        <div class="job-level-card">
          <div class="job-level-card-top">
            <span>${escapeHtml(j.name)}</span>
            <span class="job-level-cost" data-cost-for="${j.id}">最大コスト ${maxC}</span>
          </div>
          <select data-level-job="${j.id}">${buildJobLevelOptionsHtml(lv)}</select>
        </div>
      `;
    }).join('');
  }

  function addNewCharacter() {
    const num = state.characters.length + 1;
    const newChar = normalizeCharacter({
      id: 'char_' + Date.now(),
      name: `キャラ${num}`,
      permanentSpeed: 90,
      baseSpeed: 160,
      equipSpeed: 0,
      speedPct: 0,
      jobId: 'godhand',
      jobLevel: 95,
      ignoreCostLimit: false,
      routeId: 'auto',
      jobLevels: makeDefaultJobLevels(95),
      jobBaseSpeeds: makeDefaultJobBaseSpeeds(),
      proficiencies: makeDefaultProficiencies(0)
    });
    state.characters.push(newChar);
    state.activeCharId = newChar.id;
    saveState();
    renderCharTabs();
    syncCharInputs();
    renderJobAndKokorodo();
    updateSpeedBreakdown();
    renderCharSettingsPage();
    showToast(`${newChar.name}を追加しました`);
  }

  function deleteActiveCharacter() {
    if (state.characters.length <= 1) return;
    const ch = getActiveChar();
    if (!confirm(`「${ch.name}」を削除しますか？`)) return;
    state.characters = state.characters.filter(c => c.id !== ch.id);
    state.activeCharId = state.characters[0].id;
    saveState();
    renderCharTabs();
    syncCharInputs();
    renderJobAndKokorodo();
    updateSpeedBreakdown();
    renderCharSettingsPage();
    showToast('キャラクターを削除しました');
  }

  // ==================== 職業・枠・こころ道UI ====================
  function formatMiniStatsText(side, proficiencies) {
    if (!side) return '—';
    const parts = [];
    const st = side.stats || {};
    for (const key of BONUS_STAT_KEYS) {
      if (st[key]) parts.push(`${BONUS_STAT_SHORT[key]}+${st[key]}`);
    }
    let profHtml = '';
    if (side.prof) {
      const cur = Number((proficiencies && proficiencies[side.prof.job]) || 0);
      const met = cur >= side.prof.req;
      const aj = ADVANCED_JOBS.find(a => a.id === side.prof.job);
      const shortName = aj ? aj.short : side.prof.job;
      profHtml = `<span class="kd-prof-tag ${met ? 'met' : 'unmet'}">${escapeHtml(shortName)}${side.prof.req}:${BONUS_STAT_SHORT[side.prof.stat]}+${side.prof.val}</span>`;
    }
    const baseText = parts.length ? parts.join(' ') : 'ステなし';
    return `${escapeHtml(baseText)}${profHtml}`;
  }

  function formatKokorodoStatPillsHtml(stats) {
    const pills = [];
    for (const key of BONUS_STAT_KEYS) {
      const v = stats[key] || 0;
      if (v > 0) {
        const cls = key === 'speed' ? 'kd-stat-pill speed-pill' : 'kd-stat-pill';
        pills.push(`<span class="${cls}">${BONUS_STAT_SHORT[key]}+${v}</span>`);
      }
    }
    return pills.length ? `<div class="kd-stat-pills">${pills.join('')}</div>` : '<div class="muted">ステータス加算なし</div>';
  }

  function renderJobAndKokorodo() {
    const ch = getActiveChar();
    const job = getJobById(ch.jobId);
    const slots = getCurrentSlots(job);
    const jobLv = getCharJobLevel(ch);
    const kdData = KOKORODO_DATA[job.id];

    // 4枠プレビュー
    el.jobSlotsDisplay.innerHTML = slots.map((sc, i) => `
      <div class="slot-badge">
        <span class="slot-num">枠${i + 1}</span>
        <div class="color-dots">${renderSlotColorsLabel(sc)}</div>
      </div>
    `).join('');

    // カスタム枠エディタ
    if (job.id === 'custom') {
      el.customSlotsEditor.classList.remove('hidden');
      const allSlotChoices = ['rainbow', 'red', 'blue', 'yellow', 'purple', 'green', 'black', 'white'];
      el.customSlotsEditor.innerHTML = state.customSlots.map((sc, sIdx) => `
        <div class="custom-slot-row">
          <strong>枠${sIdx + 1}:</strong>
          ${allSlotChoices.map(c => {
            const active = sc.includes(c);
            const info = COLOR_INFO[c];
            const style = active ? `background:${info.bg};border-color:${info.border};` : '';
            return `<button type="button" class="color-toggle-btn ${active ? 'active' : ''}" data-slot="${sIdx}" data-color="${c}" style="${style}">${info.label}</button>`;
          }).join('')}
        </div>
      `).join('');
    } else {
      el.customSlotsEditor.classList.add('hidden');
    }

    // 関連する上級職熟練度バッジ
    const relProfs = getRelevantProfJobs(job.id);
    if (relProfs.length > 0) {
      const profText = relProfs.map(aj => `${aj.short}Lv${(ch.proficiencies && ch.proficiencies[aj.id]) || 0}`).join(' / ');
      el.kokorodoProfBadge.textContent = profText;
      el.kokorodoProfBadge.classList.remove('hidden');
    } else {
      el.kokorodoProfBadge.classList.add('hidden');
    }

    // ルートモードボタン
    const validRoute = job.routes.find(r => r.id === ch.routeId) ? ch.routeId : job.routes[0].id;
    ch.routeId = validRoute;

    el.routeButtons.innerHTML = job.routes.map(r => {
      let label = r.name;
      if (r.id === 'auto') label = '✨ 自動最適';
      else if (r.id === 'custom' && kdData) label = '🔧 個別指定';
      return `
        <button type="button" class="route-btn ${r.id === validRoute ? 'active' : ''}" data-route-id="${r.id}">
          ${escapeHtml(label)}
        </button>
      `;
    }).join('');

    if (!kdData) {
      // カスタム職業は手動入力
      el.kokorodoSummaryBox.classList.add('hidden');
      el.kokorodoCustomGrid.classList.add('hidden');
      el.kokorodoManualWrap.classList.remove('hidden');
      el.inputKokorodoSpeed.value = getKokorodoSpeed(job.id, validRoute);
      return;
    }

    el.kokorodoManualWrap.classList.add('hidden');
    el.kokorodoSummaryBox.classList.remove('hidden');

    const targetStatKey = el.selectTargetStat.value || state.sim.targetStat || 'str';
    const targetLabel = STAT_META[targetStatKey]?.label || targetStatKey;
    const customChoices = getCharKokorodoCustomChoices(ch, job.id);

    if (validRoute === 'auto') {
      const opts = buildKokorodoOptions(job.id, jobLv, ch.proficiencies, 'auto', customChoices, targetStatKey, 0);
      const minSpd = opts[0]?.speed || 0;
      const maxSpd = opts[opts.length - 1]?.speed || 0;
      const maxTarget = Math.max(...opts.map(o => o.targetStat));
      el.kokorodoSummaryBox.innerHTML = `
        <div><strong>✨ 自動最適モード（Lv${jobLv}解放分）</strong></div>
        <div style="margin-top:3px;">こころ4枠と同時に各Lvの「${escapeHtml(kdData.leftName)} / ${escapeHtml(kdData.rightName)}」を自動選択して <strong>${escapeHtml(targetLabel)}</strong> を最大化します。</div>
        <div class="kd-stat-pills">
          <span class="kd-stat-pill speed-pill">素早 +${minSpd}${maxSpd !== minSpd ? `〜+${maxSpd}` : ''}</span>
          <span class="kd-stat-pill">${escapeHtml(targetLabel)} 最大+${maxTarget}</span>
        </div>
      `;
      el.kokorodoCustomGrid.classList.add('hidden');
    } else {
      const summary = calcKokorodoStats(job.id, jobLv, ch.proficiencies, validRoute, customChoices);
      el.kokorodoSummaryBox.innerHTML = `
        <div><strong>${escapeHtml(summary.label)}（Lv${jobLv}時点の合計加算）</strong></div>
        ${formatKokorodoStatPillsHtml(summary.stats)}
      `;

      if (validRoute === 'custom') {
        el.kokorodoCustomGrid.classList.remove('hidden');
        el.kokorodoCustomGrid.innerHTML = kdData.tiers.map(tier => {
          const unlocked = tier.lv <= jobLv;
          const pick = customChoices[tier.lv] || 'left';
          return `
            <div class="kd-tier-row ${unlocked ? '' : 'locked'}">
              <span class="kd-tier-lv">Lv${tier.lv}</span>
              <button type="button" class="kd-tier-btn ${pick === 'left' ? 'active' : ''}" data-kd-lv="${tier.lv}" data-kd-side="left" ${unlocked ? '' : 'disabled'}>
                <strong>${escapeHtml(kdData.leftName)}</strong><br>${formatMiniStatsText(tier.left, ch.proficiencies)}
              </button>
              <button type="button" class="kd-tier-btn ${pick === 'right' ? 'active' : ''}" data-kd-lv="${tier.lv}" data-kd-side="right" ${unlocked ? '' : 'disabled'}>
                <strong>${escapeHtml(kdData.rightName)}</strong><br>${formatMiniStatsText(tier.right, ch.proficiencies)}
              </button>
              <button type="button" class="kd-tier-btn off-btn ${pick === 'off' ? 'active' : ''}" data-kd-lv="${tier.lv}" data-kd-side="off" ${unlocked ? '' : 'disabled'}>無</button>
            </div>
          `;
        }).join('');
      } else {
        el.kokorodoCustomGrid.classList.add('hidden');
      }
    }
  }

  function syncSimInputs() {
    el.inputMinSpeed.value = state.sim.minSpeed ?? '';
    el.inputMaxSpeed.value = state.sim.maxSpeed ?? '';
    el.inputCustomMaxCost.value = state.sim.customMaxCost ?? '';
    el.chkCustomCostRaw.checked = state.sim.customCostRaw !== false;
    el.selectTargetStat.value = state.sim.targetStat || 'str';
    el.selectTopK.value = String(state.sim.topK || 10);
    const sj = state.sim.shinju || DEFAULT_SHINJU_CONFIG;
    el.chkShinjuAuto.checked = Boolean(sj.enabled);
    el.selShinjuNormal.value = String(sj.normalCount ?? 2);
    el.selShinjuHargon.value = String(sj.hargonCount ?? 1);
    el.selShinjuZoma.value = String(sj.zomaCount ?? 2);
    el.shinjuConfigGrid.style.opacity = sj.enabled ? '1' : '0.45';
    el.shinjuConfigGrid.style.pointerEvents = sj.enabled ? 'auto' : 'none';
  }

  // ==================== リアルタイム必要すばやさ計算 ====================
  function getNonKokoroSpeedInfo() {
    const ch = getActiveChar();
    const jobLv = getCharJobLevel(ch);
    const base = getCharBaseSpeed(ch);
    const perm = Number(ch.permanentSpeed) || 0;
    const eq = Number(ch.equipSpeed) || 0;
    const pct = Number(ch.speedPct) || 0;
    const baseNoKd = base + perm + eq;

    const targetStatKey = el.selectTargetStat.value || state.sim.targetStat || 'str';
    const customChoices = getCharKokorodoCustomChoices(ch, ch.jobId);
    const manualKd = getKokorodoSpeed(ch.jobId, ch.routeId);
    const kdOptions = buildKokorodoOptions(ch.jobId, jobLv, ch.proficiencies, ch.routeId, customChoices, targetStatKey, manualKd);

    const kdMin = kdOptions[0]?.speed || 0;
    const kdMax = kdOptions[kdOptions.length - 1]?.speed || 0;
    const sjCfg = state.sim.shinju || DEFAULT_SHINJU_CONFIG;
    const sjMaxNormal = sjCfg.enabled ? (Math.min(2, Number(sjCfg.normalCount ?? 2)) * 40) : 0;
    const sjMaxSpecial = sjCfg.enabled ? buildShinjuOptions(sjCfg, true, true).slice(-1)[0].speed : 0;
    return {
      base,
      perm,
      eq,
      pct,
      baseNoKd,
      kdMin,
      kdMax,
      kdOptions,
      sjEnabled: Boolean(sjCfg.enabled),
      sjMaxNormal,
      sjMaxSpecial,
      totalMin: baseNoKd + kdMin,
      totalMax: baseNoKd + kdMax
    };
  }

  function updateSpeedBreakdown() {
    const info = getNonKokoroSpeedInfo();
    el.dispNonKokoroSpeed.textContent = info.totalMin === info.totalMax
      ? String(info.totalMin)
      : `${info.totalMin}〜${info.totalMax}`;
    const kdText = info.kdMin === info.kdMax ? `${info.kdMin}` : `${info.kdMin}〜${info.kdMax}`;
    const sjText = info.sjEnabled
      ? ` ＋ 心珠(通常最大+${info.sjMaxNormal}${info.sjMaxSpecial > info.sjMaxNormal ? ` / 特殊最大+${info.sjMaxSpecial}` : ''})`
      : '';
    el.dispBreakdownDetail.textContent =
      `基礎${info.base} + 永続${info.perm} + こころ道${kdText} + 装備${info.eq}${sjText}` +
      (info.pct ? ` （全体 ${info.pct > 0 ? '+' : ''}${info.pct}%補正）` : '');

    const minVal = el.inputMinSpeed.value === '' ? null : Number(el.inputMinSpeed.value);
    const maxVal = el.inputMaxSpeed.value === '' ? null : Number(el.inputMaxSpeed.value);
    const factor = Math.max(0.01, 1 + info.pct / 100);

    const calcMinKokoro = (target, nonKokoro) => {
      if (target === null || Number.isNaN(target)) return null;
      let k = Math.ceil(target / factor - nonKokoro);
      while (KokoroSolver.calcFinalSpeed(nonKokoro, k - 1, info.pct) >= target) k--;
      while (KokoroSolver.calcFinalSpeed(nonKokoro, k, info.pct) < target) k++;
      return Math.max(0, k);
    };

    const calcMaxKokoro = (target, nonKokoro) => {
      if (target === null || Number.isNaN(target)) return null;
      let k = Math.floor(target / factor - nonKokoro);
      while (KokoroSolver.calcFinalSpeed(nonKokoro, k + 1, info.pct) <= target) k++;
      while (KokoroSolver.calcFinalSpeed(nonKokoro, k, info.pct) > target) k--;
      return k;
    };

    const reqMin = calcMinKokoro(minVal, info.totalMax);
    const reqMax = calcMaxKokoro(maxVal, info.totalMin);
    const suffix = info.sjEnabled ? '（心珠込み）' : '';

    if (reqMin !== null && reqMax !== null) {
      if (reqMin > reqMax) {
        el.dispRequiredKokoroSpeed.textContent = '範囲エラー（下限 > 上限）';
      } else {
        el.dispRequiredKokoroSpeed.textContent = `${reqMin} 〜 ${reqMax}${suffix}`;
      }
    } else if (reqMin !== null) {
      el.dispRequiredKokoroSpeed.textContent = `${reqMin} 以上${suffix}`;
    } else if (reqMax !== null) {
      el.dispRequiredKokoroSpeed.textContent = `${reqMax} 以下${suffix}`;
    } else {
      el.dispRequiredKokoroSpeed.textContent = '制限なし';
    }
  }

  // ==================== 検索式 固定・除外こころUI ====================
  function searchKokorosForPicker(query, excludeIdSet) {
    const q = (query || '').trim().toLowerCase();
    const list = state.kokoros.filter(k => {
      if (excludeIdSet.has(k.id)) return false;
      if (!q) return true;
      const cLabel = getKokoroColorLabel(k).toLowerCase();
      return k.name.toLowerCase().includes(q) || cLabel.includes(q) || String(k.cost) === q;
    });
    list.sort((a, b) => {
      const oa = a.owned !== false ? 1 : 0;
      const ob = b.owned !== false ? 1 : 0;
      if (ob !== oa) return ob - oa;
      return (b.speed || 0) - (a.speed || 0);
    });
    return list.slice(0, 25);
  }

  function renderSearchDropdown(mode) {
    const isPin = mode === 'pin';
    const inputEl = isPin ? el.inputSearchPin : el.inputSearchExclude;
    const dropEl = isPin ? el.pinSearchDropdown : el.excludeSearchDropdown;
    const alreadySet = new Set(isPin ? state.sim.pinnedIds : state.sim.excludedIds);
    const matches = searchKokorosForPicker(inputEl.value, alreadySet);

    if (matches.length === 0) {
      dropEl.innerHTML = `<div class="search-dropdown-empty">該当するこころがありません</div>`;
    } else {
      dropEl.innerHTML = matches.map(k => `
        <button type="button" class="search-dropdown-item" data-pick-mode="${mode}" data-kokoro-id="${k.id}">
          <img src="${getKokoroIconSrc(k)}" alt="" loading="lazy" onerror="this.style.visibility='hidden'">
          <span>${renderKokoroColorPills(k)} <strong>${escapeHtml(k.name)}</strong></span>
          <span class="search-dropdown-meta">C${k.cost} / 素${k.speed}</span>
        </button>
      `).join('');
    }
    dropEl.classList.remove('hidden');
  }

  function closeAllSearchDropdowns() {
    el.pinSearchDropdown.classList.add('hidden');
    el.excludeSearchDropdown.classList.add('hidden');
  }

  function addPinnedKokoro(id) {
    if (!id || state.sim.pinnedIds.includes(id)) return false;
    if (state.sim.pinnedIds.length >= 4) {
      showToast('固定できるこころは最大4つまでです');
      return false;
    }
    state.sim.pinnedIds.push(id);
    state.sim.excludedIds = state.sim.excludedIds.filter(x => x !== id);
    saveState();
    renderConstraintChips();
    return true;
  }

  function addExcludedKokoro(id) {
    if (!id || state.sim.excludedIds.includes(id)) return false;
    state.sim.excludedIds.push(id);
    state.sim.pinnedIds = state.sim.pinnedIds.filter(x => x !== id);
    saveState();
    renderConstraintChips();
    return true;
  }

  function renderConstraintChips() {
    const map = new Map(state.kokoros.map(k => [k.id, k]));
    state.sim.pinnedIds = state.sim.pinnedIds.filter(id => map.has(id));
    state.sim.excludedIds = state.sim.excludedIds.filter(id => map.has(id));

    el.pinnedChips.innerHTML = state.sim.pinnedIds.map(id => {
      const k = map.get(id);
      return `<span class="chip">${renderKokoroColorPills(k)} ${escapeHtml(k.name)} <button type="button" data-remove-pin="${id}" aria-label="削除">✕</button></span>`;
    }).join('');

    el.excludedChips.innerHTML = state.sim.excludedIds.map(id => {
      const k = map.get(id);
      return `<span class="chip">${renderKokoroColorPills(k)} ${escapeHtml(k.name)} <button type="button" data-remove-exclude="${id}" aria-label="削除">✕</button></span>`;
    }).join('');

    el.btnClearExcluded.classList.toggle('hidden', state.sim.excludedIds.length === 0);

    const total = state.sim.pinnedIds.length + state.sim.excludedIds.length;
    if (total > 0) {
      el.constraintSummaryBadge.textContent = `固定${state.sim.pinnedIds.length} / 除外${state.sim.excludedIds.length}`;
      el.constraintSummaryBadge.classList.remove('hidden');
    } else {
      el.constraintSummaryBadge.classList.add('hidden');
    }
  }

  // ==================== 結果クリック時の個別操作モーダル ====================
  let actionTargetKokoroId = null;

  function openKokoroActionModal(kokoroId, slotInfoText) {
    const k = state.kokoros.find(x => x.id === kokoroId);
    if (!k) return;
    actionTargetKokoroId = kokoroId;
    el.kokoroActionTitle.textContent = 'こころの個別指定';
    el.kokoroActionBody.innerHTML = `
      <img src="${getKokoroIconSrc(k)}" alt="${escapeHtml(k.name)}" onerror="this.style.visibility='hidden'">
      <div class="kokoro-action-info">
        <h4>${renderKokoroColorPills(k)} ${escapeHtml(k.name)}</h4>
        <p>${escapeHtml(slotInfoText || `コスト${k.cost} / 素早さ${k.speed}`)}</p>
      </div>
    `;
    el.kokoroActionModal.classList.remove('hidden');
  }

  function closeKokoroActionModal() {
    actionTargetKokoroId = null;
    el.kokoroActionModal.classList.add('hidden');
  }

  // ==================== 最適化実行・結果表示 ====================
  function formatResultKokorodoTiers(jobId, choices) {
    const kdData = KOKORODO_DATA[jobId];
    if (!kdData || !choices) return '';
    const parts = [];
    for (const tier of kdData.tiers) {
      const pick = choices[tier.lv];
      if (!pick) continue;
      const sideLabel = pick === 'left' ? kdData.leftName[0] : (pick === 'right' ? kdData.rightName[0] : '無');
      parts.push(`Lv${tier.lv}:${sideLabel}`);
    }
    return parts.join(' ');
  }

  function runSolve() {
    const ch = getActiveChar();
    const job = getJobById(ch.jobId);
    const slots = getCurrentSlots(job);
    const speedInfo = getNonKokoroSpeedInfo();

    const minTotalSpeed = el.inputMinSpeed.value === '' ? null : Number(el.inputMinSpeed.value);
    const maxTotalSpeed = el.inputMaxSpeed.value === '' ? null : Number(el.inputMaxSpeed.value);
    const jobLv = getCharJobLevel(ch);
    const customMaxCostRaw = el.inputCustomMaxCost.value === '' ? null : Number(el.inputCustomMaxCost.value);
    const hasCustomMaxCost = customMaxCostRaw !== null && !Number.isNaN(customMaxCostRaw) && customMaxCostRaw > 0;
    const useCustomRawNoBonus = hasCustomMaxCost && el.chkCustomCostRaw.checked;
    const maxCost = ch.ignoreCostLimit
      ? null
      : (hasCustomMaxCost ? customMaxCostRaw : (JOB_LEVEL_COSTS[jobLv] || null));
    const targetStatKey = el.selectTargetStat.value;
    const topK = Number(el.selectTopK.value) || 10;

    if (minTotalSpeed !== null && maxTotalSpeed !== null && minTotalSpeed > maxTotalSpeed) {
      showResultAlert('error', '目標すばやさの下限が上限を上回っています。数値を修正してください。');
      return;
    }

    const res = KokoroSolver.solve({
      kokoros: state.kokoros,
      slots,
      bonusRate: state.bonusRate,
      baseNonKokoroSpeed: speedInfo.baseNoKd,
      kokorodoOptions: speedInfo.kdOptions,
      shinjuConfig: state.sim.shinju || DEFAULT_SHINJU_CONFIG,
      speedPct: speedInfo.pct,
      minTotalSpeed,
      maxTotalSpeed,
      targetStatKey,
      maxCost,
      ignoreCostBonus: useCustomRawNoBonus,
      pinnedIds: state.sim.pinnedIds,
      excludedIds: state.sim.excludedIds,
      topK
    });

    if (res.error) {
      showResultAlert('error', res.error);
      el.resultsContainer.innerHTML = '';
      el.resultMeta.textContent = '算出できませんでした。';
      return;
    }

    const statLabel = STAT_META[targetStatKey]?.label || targetStatKey;
    const rangeText =
      minTotalSpeed !== null && maxTotalSpeed !== null ? `${minTotalSpeed}〜${maxTotalSpeed}` :
      minTotalSpeed !== null ? `${minTotalSpeed}以上` :
      maxTotalSpeed !== null ? `${maxTotalSpeed}以下` : '指定なし';

    const lvLabel = ch.ignoreCostLimit
      ? `Lv${jobLv} (コスト制限なし)`
      : (hasCustomMaxCost
          ? `Lv${jobLv} (任意コスト上限${maxCost}${useCustomRawNoBonus ? '・実コスト' : '・+4/+10込'})`
          : `Lv${jobLv} (基礎コスト${maxCost})`);
    el.resultMeta.textContent =
      `${ch.name}（${job.name} ${lvLabel}）| 目標すばやさ: ${rangeText} | 最大化: ${statLabel}（こころ＋こころ道） | ` +
      `候補${res.candidateCount}個から ${res.results.length}件ヒット（${res.elapsedMs}ms）`;

    if (res.truncated) {
      showResultAlert('warn', '探索パターンが非常に多いため、上限ノード数で探索を打ち切り、それまでの最良解を表示しています。');
    } else if (res.results.length === 0) {
      showResultAlert('warn', '条件を満たすこころの組み合わせが見つかりませんでした。目標すばやさ・上限コスト・所持こころ設定を見直してください。');
    } else {
      hideResultAlert();
    }

    if (res.results.length === 0) {
      el.resultsContainer.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">🔍</div>
          <h3>該当する組み合わせがありません</h3>
          <p>目標すばやさが現在の所持こころ・こころ道・永続の合計で到達可能かご確認ください。</p>
        </div>
      `;
      return;
    }

    const targetShort = STAT_META[targetStatKey]?.short || statLabel;
    const hasKdData = Boolean(KOKORODO_DATA[job.id]);

    const clickHintHtml = `<div class="visual-click-hint">💡 各こころの写真をクリックすると、そのこころだけを個別に除外・必須指定できます</div>`;

    const slotHeaderHtml = `
      <div class="visual-slot-header">
        <div style="text-align:center;font-size:0.72rem;color:var(--text-dim);">順位</div>
        ${slots.map((sc, i) => `
          <div class="slot-orb-wrap">
            ${renderSlotOrb(sc)}
            <span class="slot-orb-label">枠${i + 1} (${sc.map(c => COLOR_INFO[c].short).join('/')})</span>
          </div>
        `).join('')}
        <div style="text-align:right;font-size:0.72rem;color:var(--text-dim);">${escapeHtml(statLabel)} / 最終すばやさ</div>
      </div>
    `;

    const statCols = [
      { key: 'hp', label: 'HP' },
      { key: 'mp', label: 'MP' },
      { key: 'str', label: '力' },
      { key: 'def', label: '守' },
      { key: 'atkMag', label: '攻魔' },
      { key: 'healMag', label: '回魔' },
      { key: 'speed', label: 'すばやさ', accent: true },
      { key: 'dex', label: '器用' }
    ];

    const rowsHtml = res.results.map(r => {
      const diffHtml = minTotalSpeed !== null
        ? `<span class="kpi-diff">(${r.finalSpeed - minTotalSpeed >= 0 ? '+' : ''}${r.finalSpeed - minTotalSpeed})</span>`
        : '';
      const costText = r.effectiveMaxCost
        ? `${r.costTotal}/${r.effectiveMaxCost}`
        : `${r.costTotal}`;
      const kd = r.kokorodo || { stats: makeEmptyStats8(), speed: 0, targetStat: 0, label: '', choices: {} };
      const kdTiersText = hasKdData ? formatResultKokorodoTiers(job.id, kd.choices) : '';
      const sj = r.shinju || { slots: [], speed: 0, freeSlots: 2, label: '' };
      const sjEnabled = Boolean(state.sim.shinju && state.sim.shinju.enabled);
      const shinjuPillsHtml = sjEnabled && sj.slots && sj.slots.length
        ? sj.slots.map((slotItem, idx) => `
            <span class="shinju-pill sj-${slotItem.id}">枠${idx + 1}: ${escapeHtml(slotItem.short)}</span>
          `).join('')
        : '';
      const pairBadges = [];
      if (r.hasHargonPair) pairBadges.push('<span class="shinju-pair-badge">✨ハーゴン心珠対象</span>');
      if (r.hasZomaPair) pairBadges.push('<span class="shinju-pair-badge">✨ゾーマ心珠対象</span>');
      const kpiBreakdown = targetStatKey === 'speed' && sjEnabled
        ? ` (心${r.kokoroTargetTotal}+道${kd.targetStat}+珠${sj.speed})`
        : (hasKdData ? ` (心${r.kokoroTargetTotal}+道${kd.targetStat})` : '（こころ計）');

      return `
        <div class="visual-row ${r.rank === 1 ? 'rank-1' : ''}">
          <div class="visual-row-main">
            <div class="visual-rank-col">
              <span class="rank-badge">#${r.rank}</span>
            </div>
            ${r.slots.map(s => {
              const psVal = getPlusSoulVal(s.kokoro);
              const whiteInfo = s.whiteBonusLabel ? ` [白:${s.whiteBonusLabel}]` : '';
              const effSpdStr = formatSlotStatNum(s.effSpeed);
              const effTgtStr = formatSlotStatNum(s.effTarget);
              const slotInfoText = `枠${s.slotIndex + 1} / すばやさ:${effSpdStr} ${targetShort}:${effTgtStr} / コスト:${s.kokoro.cost} (上限+${getKokoroCostBonus(s.kokoro)})${whiteInfo}`;
              const titleText = `${s.kokoro.name} (${getKokoroColorLabel(s.kokoro)}) / ${slotInfoText} — クリックで個別除外・必須指定`;
              return `
                <div class="visual-kokoro-cell clickable" data-kokoro-id="${s.kokoro.id}" data-slot-info="${escapeHtml(slotInfoText)}" title="${escapeHtml(titleText)}">
                  <div class="kokoro-img-box ${s.matched ? 'matched' : 'unmatched'}">
                    <img src="${getKokoroIconSrc(s.kokoro)}" alt="${escapeHtml(s.kokoro.name)}" loading="lazy" onerror="this.style.visibility='hidden'">
                    ${psVal > 0 ? `<span class="kokoro-soul-badge">+${psVal}</span>` : ''}
                    ${!s.matched ? `<span class="kokoro-unmatch-badge">×1.0</span>` : ''}
                    ${s.whiteBonusLabel ? `<span class="kokoro-white-badge">${escapeHtml(s.whiteBonusLabel)}</span>` : ''}
                  </div>
                  <div class="visual-kokoro-name">${escapeHtml(s.kokoro.name)}</div>
                  <div class="visual-kokoro-sub">素${effSpdStr} / ${escapeHtml(targetShort)}${effTgtStr}</div>
                </div>
              `;
            }).join('')}
            <div class="visual-kpi-col">
              <div class="visual-kpi-primary">${r.targetTotal}</div>
              <div class="visual-kpi-label">${escapeHtml(statLabel)}${kpiBreakdown}</div>
              <div class="visual-kpi-speed">すばやさ ${r.finalSpeed}${diffHtml}</div>
            </div>
          </div>

          ${sjEnabled ? `
            <div class="visual-shinju-bar">
              <span>🔮 推奨心珠:</span>
              ${shinjuPillsHtml}
              <strong>計 すばやさ+${sj.speed}</strong>
              ${pairBadges.join('')}
            </div>
          ` : ''}

          ${hasKdData ? `
            <div class="visual-kokorodo-bar">
              <span>🛣️ こころ道: <strong>${escapeHtml(kd.label)}</strong></span>
              <span>すばやさ+${kd.speed} / ${escapeHtml(targetShort)}+${kd.targetStat}</span>
              ${kdTiersText ? `<span class="visual-kd-tiers">${escapeHtml(kdTiersText)}</span>` : ''}
            </div>
          ` : ''}

          <div class="visual-speed-breakdown">
            🧮 すばやさ内訳: 基礎${speedInfo.base} + 永続${speedInfo.perm}${speedInfo.eq ? ` + 装備${speedInfo.eq}` : ''}${kd.speed ? ` + 道${kd.speed}` : ''} + 心${r.kokoroSpeedSum}${sj.speed > 0 ? ` + 珠${sj.speed}` : ''}${speedInfo.pct ? ` → ×${Math.round((1 + speedInfo.pct / 100) * 100) / 100}(切捨)` : ''} = <strong>${r.finalSpeed}</strong>
          </div>

          <div class="visual-stats-bar">
            ${statCols.map(col => {
              const kdVal = (kd.stats && kd.stats[col.key]) || 0;
              if (col.key === 'speed') {
                const sjVal = sjEnabled ? (sj.speed || 0) : 0;
                const speedDispVal = r.combinedStats.speed + sjVal;
                const labelParts = ['心'];
                if (hasKdData) labelParts.push('道');
                if (sjVal > 0) labelParts.push('珠');
                const subParts = [];
                if (hasKdData && kdVal > 0) subParts.push(`+道${kdVal}`);
                if (sjVal > 0) subParts.push(`+珠${sjVal}`);
                return `
                  <div class="vstat-item">
                    <span class="vstat-label">すばやさ(${labelParts.join('+')})</span>
                    <span class="vstat-val accent">${speedDispVal}</span>
                    ${subParts.length ? `<span class="vstat-sub">(${subParts.join(' ')})</span>` : ''}
                  </div>
                `;
              }
              const totalVal = r.combinedStats[col.key];
              return `
                <div class="vstat-item">
                  <span class="vstat-label">${col.label}</span>
                  <span class="vstat-val">${totalVal}</span>
                  ${hasKdData && kdVal > 0 ? `<span class="vstat-sub">(+道${kdVal})</span>` : ''}
                </div>
              `;
            }).join('')}
            <div class="vstat-item">
              <span class="vstat-label">コスト</span>
              <span class="vstat-val cost-val">${costText}</span>
              ${r.costBonusTotal > 0 ? `<span class="vstat-sub">(+${r.costBonusTotal})</span>` : (useCustomRawNoBonus ? `<span class="vstat-sub">(実コスト)</span>` : '')}
            </div>
          </div>
        </div>
      `;
    }).join('');

    el.resultsContainer.innerHTML = `<div class="visual-results-wrap">${clickHintHtml}${slotHeaderHtml}${rowsHtml}</div>`;
  }

  function showResultAlert(type, msg) {
    el.resultAlert.className = `alert alert-${type}`;
    el.resultAlert.textContent = msg;
    el.resultAlert.classList.remove('hidden');
  }

  function hideResultAlert() {
    el.resultAlert.classList.add('hidden');
  }

  // ==================== こころ管理テーブル ====================
  function getFilteredKokoros() {
    const q = el.dbSearch.value.trim().toLowerCase();
    const color = el.dbColorFilter.value;
    const grade = el.dbGradeFilter.value;
    const owned = el.dbOwnedFilter.value;
    const sortBy = el.dbSortBy.value;

    let list = state.kokoros.filter(k => {
      if (q && !k.name.toLowerCase().includes(q)) return false;
      if (color !== 'all' && k.color !== color && k.color2 !== color) return false;
      if (grade === 'S+' && !isSPlus(k)) return false;
      if (grade === 'S' && isSPlus(k)) return false;
      if (owned === 'owned' && k.owned === false) return false;
      if (owned === 'unowned' && k.owned !== false) return false;
      return true;
    });

    const [field, dir] = sortBy.split('_');
    list.sort((a, b) => {
      if (field === 'name') {
        return dir === 'asc' ? a.name.localeCompare(b.name, 'ja') : b.name.localeCompare(a.name, 'ja');
      }
      const valA = BONUS_STAT_KEYS.includes(field) ? getEffectiveSortStat(a, field) : (a[field] || 0);
      const valB = BONUS_STAT_KEYS.includes(field) ? getEffectiveSortStat(b, field) : (b[field] || 0);
      const diff = valB - valA;
      return dir === 'desc' ? diff : -diff;
    });

    return list;
  }

  function renderKokoroTable() {
    const list = getFilteredKokoros();
    if (list.length === 0) {
      el.kokoroTableBody.innerHTML = `<tr><td colspan="13" style="text-align:center;padding:24px;color:var(--text-muted);">条件に一致するこころがありません。</td></tr>`;
      return;
    }

    el.kokoroTableBody.innerHTML = list.map(k => `
      <tr class="${k.owned === false ? 'unowned' : ''}">
        <td class="col-own">
          <input type="checkbox" class="chk-owned" data-id="${k.id}" ${k.owned !== false ? 'checked' : ''} aria-label="${escapeHtml(k.name)}を所持">
        </td>
        <td>
          <div class="db-kokoro-cell">
            <img class="db-kokoro-thumb" src="${getKokoroIconSrc(k)}" alt="" loading="lazy" onerror="this.style.display='none'">
            <div>
              ${isSPlus(k) ? '<span class="splus-badge">S+</span>' : ''}<strong>${escapeHtml(k.name)}</strong>
              ${renderSPlusSummary(k)}
            </div>
          </div>
        </td>
        <td class="col-color">${renderKokoroColorPills(k)}</td>
        <td class="num">${k.cost}</td>
        <td class="num">${formatTableStat(k, 'hp')}</td>
        <td class="num">${formatTableStat(k, 'mp')}</td>
        <td class="num">${formatTableStat(k, 'str')}</td>
        <td class="num">${formatTableStat(k, 'def')}</td>
        <td class="num">${formatTableStat(k, 'atkMag')}</td>
        <td class="num">${formatTableStat(k, 'healMag')}</td>
        <td class="num highlight-col">${formatTableStat(k, 'speed')}</td>
        <td class="num">${formatTableStat(k, 'dex')}</td>
        <td class="col-actions">
          <button type="button" class="btn btn-xs btn-ghost btn-edit-kokoro" data-id="${k.id}">${isSPlus(k) ? 'S+設定/編集' : '編集'}</button>
          <button type="button" class="btn btn-xs btn-danger-ghost btn-del-kokoro" data-id="${k.id}">削除</button>
        </td>
      </tr>
    `).join('');
  }

  // ==================== モーダル（追加・編集・写真登録） ====================
  let modalCustomImage = null;

  function setModalImagePreview(src, hasCustomImage) {
    if (src) {
      el.fImagePreview.src = src;
      el.fImagePreview.classList.remove('hidden');
      el.fImagePlaceholder.classList.add('hidden');
    } else {
      el.fImagePreview.src = '';
      el.fImagePreview.classList.add('hidden');
      el.fImagePlaceholder.classList.remove('hidden');
    }
    el.btnClearKokoroImage.classList.toggle('hidden', !hasCustomImage);
  }

  function resizeImageFileToDataUrl(file, targetSize = 96) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('画像の読み込みに失敗しました'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('画像データの解析に失敗しました'));
        img.onload = () => {
          const canvas = document.createElement('canvas');
          canvas.width = targetSize;
          canvas.height = targetSize;
          const ctx = canvas.getContext('2d');
          // 中央正方形トリミングして縮小保存
          const side = Math.min(img.width, img.height);
          const sx = Math.floor((img.width - side) / 2);
          const sy = Math.floor((img.height - side) / 2);
          ctx.drawImage(img, sx, sy, side, side, 0, 0, targetSize, targetSize);
          let dataUrl = canvas.toDataURL('image/webp', 0.85);
          if (!dataUrl || !dataUrl.startsWith('data:image/webp')) {
            dataUrl = canvas.toDataURL('image/png');
          }
          resolve(dataUrl);
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  async function handleModalImageFile(file) {
    if (!file || !file.type.startsWith('image/')) {
      showToast('画像ファイルを選択してください');
      return;
    }
    try {
      const dataUrl = await resizeImageFileToDataUrl(file, 96);
      modalCustomImage = dataUrl;
      setModalImagePreview(dataUrl, true);
      showToast('写真をセットしました');
    } catch (err) {
      showToast(err.message || '写真の読み込みに失敗しました');
    }
  }

  function updateSPlusSectionVisibility() {
    el.splusBonusSection.classList.toggle('hidden', el.fGrade.value !== 'S+');
  }

  function openKokoroModal(kokoro = null) {
    el.fImageFile.value = '';
    if (kokoro) {
      el.modalTitle.textContent = isSPlus(kokoro) ? 'S+ こころを編集（追い覚醒・プラ魂設定）' : 'こころを編集';
      el.editKokoroId.value = kokoro.id;
      el.fName.value = kokoro.name;
      el.fColor.value = kokoro.color;
      el.fColor2.value = kokoro.color2 || '';
      el.fCost.value = kokoro.cost;
      el.fSpeed.value = kokoro.speed;
      el.fHp.value = kokoro.hp;
      el.fMp.value = kokoro.mp;
      el.fStr.value = kokoro.str;
      el.fDef.value = kokoro.def;
      el.fAtkMag.value = kokoro.atkMag;
      el.fHealMag.value = kokoro.healMag;
      el.fDex.value = kokoro.dex;
      el.fGrade.value = isSPlus(kokoro) ? 'S+' : 'S';
      el.fOwned.checked = kokoro.owned !== false;
      for (const key of BONUS_STAT_KEYS) {
        el.oiInputs[key].value = (kokoro.oiKakusei && kokoro.oiKakusei[key]) || 0;
      }
      el.psAll.value = getPlusSoulVal(kokoro);
      modalCustomImage = kokoro.customImage || null;
      const previewSrc = kokoro.customImage || (kokoro.id.startsWith('k_') && !kokoro.id.startsWith('k_user_') ? getKokoroIconSrc(kokoro) : '');
      setModalImagePreview(previewSrc, Boolean(modalCustomImage));
    } else {
      el.modalTitle.textContent = '新しいこころを追加';
      el.editKokoroId.value = '';
      el.kokoroForm.reset();
      el.fCost.value = 150;
      el.fColor2.value = '';
      el.fSpeed.value = 120;
      el.fHp.value = 130;
      el.fMp.value = 70;
      el.fStr.value = 120;
      el.fDef.value = 80;
      el.fAtkMag.value = 40;
      el.fHealMag.value = 40;
      el.fDex.value = 110;
      el.fGrade.value = 'S';
      el.fOwned.checked = true;
      for (const key of BONUS_STAT_KEYS) {
        el.oiInputs[key].value = 0;
      }
      el.psAll.value = 0;
      modalCustomImage = null;
      setModalImagePreview('', false);
    }
    updateSPlusSectionVisibility();
    el.kokoroModal.classList.remove('hidden');
    el.fName.focus();
  }

  function closeKokoroModal() {
    el.kokoroModal.classList.add('hidden');
  }

  // ==================== CSV / JSON 入出力 ====================
  function downloadFile(content, filename, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function exportJson() {
    const payload = {
      exportedAt: new Date().toISOString(),
      kokoros: state.kokoros,
      characters: state.characters,
      kokorodoMap: state.kokorodoMap
    };
    downloadFile(JSON.stringify(payload, null, 2), 'dqw-kokoro-data.json', 'application/json');
    showToast('JSONファイルを書き出しました');
  }

  function importJson(file) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);
        if (Array.isArray(data)) {
          state.kokoros = normalizeKokoroList(data);
        } else if (data && Array.isArray(data.kokoros)) {
          state.kokoros = normalizeKokoroList(data.kokoros);
          if (Array.isArray(data.characters) && data.characters.length > 0) {
            state.characters = data.characters.map(c => normalizeCharacter(c));
          }
          if (data.kokorodoMap) {
            state.kokorodoMap = { ...state.kokorodoMap, ...data.kokorodoMap };
          }
        } else {
          throw new Error('不正なJSON形式です');
        }
        saveState();
        renderAll();
        showToast(`JSONを読み込みました（こころ ${state.kokoros.length}件）`);
      } catch (e) {
        alert('JSONの読み込みに失敗しました: ' + e.message);
      }
    };
    reader.readAsText(file, 'utf-8');
  }

  function exportCsv() {
    const headers = ['name', 'color', 'cost', 'hp', 'mp', 'str', 'def', 'atkMag', 'healMag', 'speed', 'dex', 'owned'];
    const rows = [headers.join(',')];
    for (const k of state.kokoros) {
      const vals = headers.map(h => {
        const v = h === 'color' ? (k.color2 ? `${k.color}/${k.color2}` : k.color) : k[h];
        if (typeof v === 'string' && (v.includes(',') || v.includes('"'))) {
          return `"${v.replace(/"/g, '""')}"`;
        }
        return v;
      });
      rows.push(vals.join(','));
    }
    // Excelでも文字化けしないようにBOM付きUTF-8
    downloadFile('\uFEFF' + rows.join('\r\n'), 'dqw-kokoro-list.csv', 'text/csv;charset=utf-8');
    showToast('CSVファイルを書き出しました');
  }

  function parseCsvLine(line) {
    const result = [];
    let cur = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (inQuotes) {
        if (ch === '"' && line[i + 1] === '"') {
          cur += '"';
          i++;
        } else if (ch === '"') {
          inQuotes = false;
        } else {
          cur += ch;
        }
      } else {
        if (ch === '"') {
          inQuotes = true;
        } else if (ch === ',') {
          result.push(cur.trim());
          cur = '';
        } else {
          cur += ch;
        }
      }
    }
    result.push(cur.trim());
    return result;
  }

  function importCsv(file) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const text = reader.result.replace(/^\uFEFF/, '');
        const lines = text.split(/\r?\n/).filter(l => l.trim().length > 0);
        if (lines.length < 2) throw new Error('データ行が見つかりません');
        const headers = parseCsvLine(lines[0]).map(h => h.toLowerCase());
        const idx = (name) => headers.indexOf(name.toLowerCase());

        const imported = [];
        for (let i = 1; i < lines.length; i++) {
          const cols = parseCsvLine(lines[i]);
          const name = cols[idx('name')] || cols[0];
          if (!name) continue;
          const rawColor = (cols[idx('color')] || cols[1] || 'red').toLowerCase();
          const colorParts = rawColor.split(/[\/・,]/).map(s => COLOR_JP_TO_KEY[s.trim()]).filter(Boolean);
          const color = colorParts[0] || 'red';
          const color2 = colorParts[1] && colorParts[1] !== color ? colorParts[1] : '';
          const num = (colName, fallbackIdx) => {
            const p = idx(colName);
            const v = Number(cols[p >= 0 ? p : fallbackIdx]);
            return Number.isNaN(v) ? 0 : v;
          };
          const ownedIdx = idx('owned');
          const ownedRaw = ownedIdx >= 0 ? (cols[ownedIdx] || 'true').toLowerCase() : 'true';
          const owned = !(ownedRaw === 'false' || ownedRaw === '0' || ownedRaw === 'no');

          imported.push({
            id: 'k_csv_' + Date.now() + '_' + i,
            name,
            color,
            ...(color2 ? { color2 } : {}),
            cost: num('cost', 2),
            hp: num('hp', 3),
            mp: num('mp', 4),
            str: num('str', 5),
            def: num('def', 6),
            atkMag: num('atkmag', 7),
            healMag: num('healmag', 8),
            speed: num('speed', 9),
            dex: num('dex', 10),
            owned
          });
        }

        if (imported.length === 0) throw new Error('有効なこころデータがありませんでした');
        const replace = confirm(`${imported.length}件のこころを読み込みました。\n「OK」で既存リストに追加、「キャンセル」で既存リストをすべて置き換えます。`);
        if (replace) {
          state.kokoros = [...state.kokoros, ...imported];
        } else {
          state.kokoros = imported;
        }
        saveState();
        renderAll();
        showToast(`CSVから ${imported.length}件を読み込みました`);
      } catch (e) {
        alert('CSVの読み込みに失敗しました: ' + e.message);
      }
    };
    reader.readAsText(file, 'utf-8');
  }

  function normalizeBonusObj(obj) {
    if (!obj || typeof obj !== 'object') return undefined;
    const out = {};
    let hasAny = false;
    for (const key of BONUS_STAT_KEYS) {
      const v = Number(obj[key]) || 0;
      if (v > 0) {
        out[key] = v;
        hasAny = true;
      }
    }
    return hasAny ? out : undefined;
  }

  function normalizeKokoroList(list) {
    return list.map((k, i) => {
      const c1 = COLOR_JP_TO_KEY[String(k.color || 'red').toLowerCase()] || 'red';
      const c2Raw = k.color2 ? COLOR_JP_TO_KEY[String(k.color2).toLowerCase()] : '';
      const c2 = c2Raw && c2Raw !== c1 ? c2Raw : '';
      const oi = normalizeBonusObj(k.oiKakusei);
      const psNum = getPlusSoulVal(k);
      return {
        id: k.id || ('k_imp_' + Date.now() + '_' + i),
        name: String(k.name || '名称未設定'),
        color: c1,
        ...(c2 ? { color2: c2 } : {}),
        ...(k.grade === 'S+' ? { grade: 'S+' } : {}),
        ...(oi ? { oiKakusei: oi } : {}),
        ...(psNum > 0 ? { plusSoul: psNum } : {}),
        ...(k.customImage ? { customImage: k.customImage } : {}),
        cost: Number(k.cost) || 0,
        hp: Number(k.hp) || 0,
        mp: Number(k.mp) || 0,
        str: Number(k.str) || 0,
        def: Number(k.def) || 0,
        atkMag: Number(k.atkMag) || 0,
        healMag: Number(k.healMag) || 0,
        speed: Number(k.speed) || 0,
        dex: Number(k.dex) || 0,
        owned: k.owned !== false
      };
    });
  }

  // ==================== イベント登録 ====================
  function bindEvents() {
    // メインタブ切り替え
    el.navTabs.forEach(tab => {
      tab.addEventListener('click', () => switchTab(tab.dataset.tab));
    });

    el.btnGotoCharTab.addEventListener('click', () => switchTab('characters'));

    // キャラ切り替え（シミュレーター側・キャラ設定タブ側共通）
    const onSelectCharTab = (e) => {
      const btn = e.target.closest('.char-tab');
      if (!btn) return;
      state.activeCharId = btn.dataset.charId;
      saveState();
      renderCharTabs();
      syncCharInputs();
      renderJobAndKokorodo();
      updateSpeedBreakdown();
      renderCharSettingsPage();
    };
    el.charTabs.addEventListener('click', onSelectCharTab);
    el.charPageTabs.addEventListener('click', onSelectCharTab);

    // キャラ追加・削除
    el.btnAddChar.addEventListener('click', addNewCharacter);
    el.btnCharPageAdd.addEventListener('click', addNewCharacter);
    el.btnDeleteChar.addEventListener('click', deleteActiveCharacter);
    el.btnCharPageDelete.addEventListener('click', deleteActiveCharacter);

    // キャラ入力変更（シミュレーター側）
    el.inputCharName.addEventListener('input', () => {
      getActiveChar().name = el.inputCharName.value;
      saveState();
      renderCharTabs();
      el.charPageName.value = el.inputCharName.value;
    });

    const onCharNumChange = () => {
      const ch = getActiveChar();
      ch.permanentSpeed = Number(el.inputPermanentSpeed.value) || 0;
      setCharBaseSpeed(ch, ch.jobId, Number(el.inputBaseSpeed.value) || 0);
      ch.equipSpeed = Number(el.inputEquipSpeed.value) || 0;
      ch.speedPct = Number(el.inputSpeedPct.value) || 0;
      saveState();
      updateSpeedBreakdown();
    };
    [el.inputPermanentSpeed, el.inputBaseSpeed, el.inputEquipSpeed, el.inputSpeedPct].forEach(inp => {
      inp.addEventListener('input', onCharNumChange);
      inp.addEventListener('change', onCharNumChange);
    });

    // キャラ設定タブ側：基本入力
    el.charPageName.addEventListener('input', () => {
      getActiveChar().name = el.charPageName.value;
      saveState();
      renderCharTabs();
      el.inputCharName.value = el.charPageName.value;
    });

    const onCharPageNumChange = () => {
      const ch = getActiveChar();
      ch.permanentSpeed = Number(el.charPagePermSpeed.value) || 0;
      setCharBaseSpeed(ch, ch.jobId, Number(el.charPageBaseSpeed.value) || 0);
      saveState();
      syncCharInputs();
      updateSpeedBreakdown();
    };
    [el.charPagePermSpeed, el.charPageBaseSpeed].forEach(inp => {
      inp.addEventListener('input', onCharPageNumChange);
      inp.addEventListener('change', onCharPageNumChange);
    });

    // キャラ設定タブ側：上級職熟練度変更
    el.charProficienciesGrid.addEventListener('change', (e) => {
      const sel = e.target.closest('select[data-prof-job]');
      if (!sel) return;
      const ch = getActiveChar();
      if (!ch.proficiencies) ch.proficiencies = makeDefaultProficiencies(0);
      ch.proficiencies[sel.dataset.profJob] = Number(sel.value) || 0;
      saveState();
      renderJobAndKokorodo();
      updateSpeedBreakdown();
    });

    const setAllProficiencies = (val) => {
      const ch = getActiveChar();
      ch.proficiencies = makeDefaultProficiencies(val);
      saveState();
      renderCharSettingsPage();
      renderJobAndKokorodo();
      updateSpeedBreakdown();
      showToast(`${ch.name}の全上級職熟練度を ${val} に設定しました`);
    };
    el.btnAllProf10.addEventListener('click', () => setAllProficiencies(10));
    el.btnAllProf9.addEventListener('click', () => setAllProficiencies(9));
    el.btnAllProf0.addEventListener('click', () => setAllProficiencies(0));

    // キャラ設定タブ側：特級職ごとのレベル変更
    el.charJobLevelsGrid.addEventListener('change', (e) => {
      const sel = e.target.closest('select[data-level-job]');
      if (!sel) return;
      const ch = getActiveChar();
      const jobId = sel.dataset.levelJob;
      const lv = Number(sel.value) || 95;
      setCharJobLevel(ch, jobId, lv);
      const costSpan = el.charJobLevelsGrid.querySelector(`[data-cost-for="${jobId}"]`);
      if (costSpan) costSpan.textContent = `最大コスト ${JOB_LEVEL_COSTS[lv] || 730}`;
      saveState();
      syncCharInputs();
      renderJobAndKokorodo();
      updateSpeedBreakdown();
    });

    const setAllJobLevels = (lv) => {
      const ch = getActiveChar();
      ch.jobLevels = makeDefaultJobLevels(lv);
      if (ch.jobId !== 'custom') ch.jobLevel = lv;
      saveState();
      renderCharSettingsPage();
      syncCharInputs();
      renderJobAndKokorodo();
      updateSpeedBreakdown();
      showToast(`${ch.name}の全特級職を Lv${lv} に設定しました`);
    };
    el.btnAllJobsLv95.addEventListener('click', () => setAllJobLevels(95));
    el.btnAllJobsLv80.addEventListener('click', () => setAllJobLevels(80));
    el.btnAllJobsLv70.addEventListener('click', () => setAllJobLevels(70));

    // 職業変更（キャラに保存されたその職のLv・基礎すばやさを自動反映）
    el.selectJob.addEventListener('change', () => {
      const ch = getActiveChar();
      ch.jobId = el.selectJob.value;
      const job = getJobById(ch.jobId);
      if (!job.routes.find(r => r.id === ch.routeId)) {
        ch.routeId = job.routes[0].id;
      }
      ch.jobLevel = getCharJobLevel(ch, ch.jobId);
      ch.baseSpeed = getCharBaseSpeed(ch, ch.jobId);
      saveState();
      syncCharInputs();
      renderJobAndKokorodo();
      updateSpeedBreakdown();
    });

    // 職業レベル変更（キャラの職業別レベルへ保存＋こころ道解放段も連動更新）
    el.selectJobLevel.addEventListener('change', () => {
      const ch = getActiveChar();
      setCharJobLevel(ch, ch.jobId, Number(el.selectJobLevel.value));
      saveState();
      renderJobAndKokorodo();
      updateSpeedBreakdown();
    });

    // コスト制限なしトグル
    el.chkIgnoreCostLimit.addEventListener('change', () => {
      const ch = getActiveChar();
      ch.ignoreCostLimit = el.chkIgnoreCostLimit.checked;
      saveState();
    });

    // 枠ボーナス倍率
    el.inputBonusRate.addEventListener('input', () => {
      const v = Number(el.inputBonusRate.value);
      if (v >= 1.0 && v <= 2.5) {
        state.bonusRate = v;
        saveState();
      }
    });

    // カスタムスロット編集
    el.customSlotsEditor.addEventListener('click', (e) => {
      const btn = e.target.closest('.color-toggle-btn');
      if (!btn) return;
      const sIdx = Number(btn.dataset.slot);
      const color = btn.dataset.color;
      const arr = state.customSlots[sIdx];
      if (arr.includes(color)) {
        if (arr.length > 1) {
          state.customSlots[sIdx] = arr.filter(c => c !== color);
        }
      } else {
        state.customSlots[sIdx] = [...arr, color];
      }
      saveState();
      renderJobAndKokorodo();
    });

    // こころ道ルート切替
    el.routeButtons.addEventListener('click', (e) => {
      const btn = e.target.closest('.route-btn');
      if (!btn) return;
      const ch = getActiveChar();
      ch.routeId = btn.dataset.routeId;
      saveState();
      renderJobAndKokorodo();
      updateSpeedBreakdown();
    });

    // こころ道 個別指定グリッドクリック
    el.kokorodoCustomGrid.addEventListener('click', (e) => {
      const btn = e.target.closest('.kd-tier-btn');
      if (!btn || btn.disabled) return;
      const ch = getActiveChar();
      const choices = getCharKokorodoCustomChoices(ch, ch.jobId);
      choices[Number(btn.dataset.kdLv)] = btn.dataset.kdSide;
      saveState();
      renderJobAndKokorodo();
      updateSpeedBreakdown();
    });

    // カスタム職業用手動こころ道すばやさ変更
    el.inputKokorodoSpeed.addEventListener('input', () => {
      const ch = getActiveChar();
      const val = Number(el.inputKokorodoSpeed.value) || 0;
      if (!state.kokorodoMap[ch.jobId]) state.kokorodoMap[ch.jobId] = {};
      state.kokorodoMap[ch.jobId][ch.routeId] = val;
      saveState();
      updateSpeedBreakdown();
    });

    // 目標すばやさ・任意コスト・心珠・条件変更
    const onSimInputChange = () => {
      state.sim.minSpeed = el.inputMinSpeed.value === '' ? '' : Number(el.inputMinSpeed.value);
      state.sim.maxSpeed = el.inputMaxSpeed.value === '' ? '' : Number(el.inputMaxSpeed.value);
      state.sim.customMaxCost = el.inputCustomMaxCost.value === '' ? '' : Number(el.inputCustomMaxCost.value);
      state.sim.customCostRaw = el.chkCustomCostRaw.checked;
      state.sim.targetStat = el.selectTargetStat.value;
      state.sim.topK = Number(el.selectTopK.value) || 10;
      state.sim.shinju = {
        enabled: el.chkShinjuAuto.checked,
        normalCount: Number(el.selShinjuNormal.value),
        hargonCount: Number(el.selShinjuHargon.value),
        zomaCount: Number(el.selShinjuZoma.value)
      };
      el.shinjuConfigGrid.style.opacity = state.sim.shinju.enabled ? '1' : '0.45';
      el.shinjuConfigGrid.style.pointerEvents = state.sim.shinju.enabled ? 'auto' : 'none';
      saveState();
      renderJobAndKokorodo();
      updateSpeedBreakdown();
    };
    [
      el.inputMinSpeed, el.inputMaxSpeed, el.inputCustomMaxCost, el.chkCustomCostRaw,
      el.selectTargetStat, el.selectTopK,
      el.chkShinjuAuto, el.selShinjuNormal, el.selShinjuHargon, el.selShinjuZoma
    ].forEach(inp => {
      inp.addEventListener('input', onSimInputChange);
      inp.addEventListener('change', onSimInputChange);
    });

    // 検索式 必須・除外こころピッカー
    const bindSearchPicker = (inputEl, dropEl, mode) => {
      inputEl.addEventListener('focus', () => renderSearchDropdown(mode));
      inputEl.addEventListener('input', () => renderSearchDropdown(mode));
      inputEl.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          closeAllSearchDropdowns();
        } else if (e.key === 'Enter') {
          e.preventDefault();
          const firstItem = dropEl.querySelector('.search-dropdown-item');
          if (firstItem) firstItem.click();
        }
      });
      dropEl.addEventListener('click', (e) => {
        const item = e.target.closest('.search-dropdown-item');
        if (!item) return;
        const id = item.dataset.kokoroId;
        const k = state.kokoros.find(x => x.id === id);
        if (mode === 'pin') {
          if (addPinnedKokoro(id) && k) showToast(`「${k.name}」を必須（固定）に追加しました`);
        } else {
          if (addExcludedKokoro(id) && k) showToast(`「${k.name}」を除外リストに追加しました`);
        }
        inputEl.value = '';
        closeAllSearchDropdowns();
      });
    };
    bindSearchPicker(el.inputSearchPin, el.pinSearchDropdown, 'pin');
    bindSearchPicker(el.inputSearchExclude, el.excludeSearchDropdown, 'exclude');

    document.addEventListener('click', (e) => {
      if (!e.target.closest('.search-picker-wrap')) {
        closeAllSearchDropdowns();
      }
    });

    el.pinnedChips.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-remove-pin]');
      if (!btn) return;
      state.sim.pinnedIds = state.sim.pinnedIds.filter(id => id !== btn.dataset.removePin);
      saveState();
      renderConstraintChips();
    });

    el.excludedChips.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-remove-exclude]');
      if (!btn) return;
      state.sim.excludedIds = state.sim.excludedIds.filter(id => id !== btn.dataset.removeExclude);
      saveState();
      renderConstraintChips();
    });

    el.btnClearExcluded.addEventListener('click', () => {
      state.sim.excludedIds = [];
      saveState();
      renderConstraintChips();
      showToast('除外リストをすべて解除しました');
    });

    // 算出ボタン
    el.btnSolve.addEventListener('click', runSolve);

    // 結果内の個別こころ写真クリック → 個別除外・必須モーダルを開く
    el.resultsContainer.addEventListener('click', (e) => {
      const cell = e.target.closest('.visual-kokoro-cell.clickable');
      if (!cell) return;
      openKokoroActionModal(cell.dataset.kokoroId, cell.dataset.slotInfo);
    });

    // 個別操作モーダルボタン
    el.btnCloseActionModal.addEventListener('click', closeKokoroActionModal);
    el.btnActionCancel.addEventListener('click', closeKokoroActionModal);
    el.kokoroActionModal.addEventListener('click', (e) => {
      if (e.target === el.kokoroActionModal) closeKokoroActionModal();
    });

    el.btnActionExcludeResolve.addEventListener('click', () => {
      if (!actionTargetKokoroId) return;
      const k = state.kokoros.find(x => x.id === actionTargetKokoroId);
      addExcludedKokoro(actionTargetKokoroId);
      closeKokoroActionModal();
      if (k) showToast(`「${k.name}」を除外して再計算しました`);
      runSolve();
    });

    el.btnActionExcludeOnly.addEventListener('click', () => {
      if (!actionTargetKokoroId) return;
      const k = state.kokoros.find(x => x.id === actionTargetKokoroId);
      addExcludedKokoro(actionTargetKokoroId);
      closeKokoroActionModal();
      if (k) showToast(`「${k.name}」を除外リストに追加しました`);
    });

    el.btnActionPinOnly.addEventListener('click', () => {
      if (!actionTargetKokoroId) return;
      const k = state.kokoros.find(x => x.id === actionTargetKokoroId);
      const ok = addPinnedKokoro(actionTargetKokoroId);
      closeKokoroActionModal();
      if (ok && k) showToast(`「${k.name}」を必須（固定）に追加しました`);
    });

    // こころDBフィルタ
    [el.dbSearch, el.dbColorFilter, el.dbGradeFilter, el.dbOwnedFilter, el.dbSortBy].forEach(ctrl => {
      ctrl.addEventListener('input', renderKokoroTable);
      ctrl.addEventListener('change', renderKokoroTable);
    });

    el.btnOwnAll.addEventListener('click', () => {
      const targets = new Set(getFilteredKokoros().map(k => k.id));
      state.kokoros.forEach(k => { if (targets.has(k.id)) k.owned = true; });
      saveState();
      updateKokoroCountBadge();
      renderKokoroTable();
      showToast('表示中のこころをすべて所持にしました');
    });

    el.btnUnownAll.addEventListener('click', () => {
      const targets = new Set(getFilteredKokoros().map(k => k.id));
      state.kokoros.forEach(k => { if (targets.has(k.id)) k.owned = false; });
      saveState();
      updateKokoroCountBadge();
      renderKokoroTable();
      showToast('表示中のこころの所持を解除しました');
    });

    // テーブル内操作（所持トグル・編集・削除）
    el.kokoroTableBody.addEventListener('change', (e) => {
      const chk = e.target.closest('.chk-owned');
      if (!chk) return;
      const k = state.kokoros.find(x => x.id === chk.dataset.id);
      if (k) {
        k.owned = chk.checked;
        saveState();
        updateKokoroCountBadge();
        chk.closest('tr').classList.toggle('unowned', !k.owned);
      }
    });

    el.kokoroTableBody.addEventListener('click', (e) => {
      const editBtn = e.target.closest('.btn-edit-kokoro');
      if (editBtn) {
        const k = state.kokoros.find(x => x.id === editBtn.dataset.id);
        if (k) openKokoroModal(k);
        return;
      }
      const delBtn = e.target.closest('.btn-del-kokoro');
      if (delBtn) {
        const k = state.kokoros.find(x => x.id === delBtn.dataset.id);
        if (!k) return;
        if (!confirm(`「${k.name}」を削除しますか？`)) return;
        state.kokoros = state.kokoros.filter(x => x.id !== k.id);
        saveState();
        updateKokoroCountBadge();
        renderConstraintChips();
        renderKokoroTable();
        showToast(`「${k.name}」を削除しました`);
      }
    });

    // モーダル操作（写真選択・Ctrl+V貼り付け・クリア対応）
    el.btnNewKokoro.addEventListener('click', () => openKokoroModal(null));
    el.btnCloseModal.addEventListener('click', closeKokoroModal);
    el.btnCancelModal.addEventListener('click', closeKokoroModal);
    el.fGrade.addEventListener('change', updateSPlusSectionVisibility);
    el.kokoroModal.addEventListener('click', (e) => {
      if (e.target === el.kokoroModal) closeKokoroModal();
    });

    el.btnPickKokoroImage.addEventListener('click', () => el.fImageFile.click());
    el.fImageFile.addEventListener('change', (e) => {
      if (e.target.files && e.target.files[0]) {
        handleModalImageFile(e.target.files[0]);
      }
      e.target.value = '';
    });

    el.btnClearKokoroImage.addEventListener('click', () => {
      modalCustomImage = null;
      const editId = el.editKokoroId.value;
      const fallbackSrc = (editId && editId.startsWith('k_') && !editId.startsWith('k_user_'))
        ? `icons/${encodeURIComponent(editId)}.png`
        : '';
      setModalImagePreview(fallbackSrc, false);
      showToast('カスタム写真をクリアしました');
    });

    // モーダル表示中のCtrl+Vでスクショ画像を直接貼り付け
    document.addEventListener('paste', (e) => {
      if (el.kokoroModal.classList.contains('hidden')) return;
      const items = e.clipboardData && e.clipboardData.items;
      if (!items) return;
      for (let i = 0; i < items.length; i++) {
        if (items[i].type && items[i].type.startsWith('image/')) {
          const file = items[i].getAsFile();
          if (file) {
            e.preventDefault();
            handleModalImageFile(file);
            return;
          }
        }
      }
    });

    el.kokoroForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const id = el.editKokoroId.value;
      const c1 = el.fColor.value;
      const c2 = el.fColor2.value && el.fColor2.value !== c1 ? el.fColor2.value : '';
      const isSp = el.fGrade.value === 'S+';
      const oiRaw = {};
      if (isSp) {
        for (const key of BONUS_STAT_KEYS) {
          oiRaw[key] = Number(el.oiInputs[key].value) || 0;
        }
      }
      const oi = normalizeBonusObj(oiRaw);
      const psVal = isSp ? (Number(el.psAll.value) || 0) : 0;
      const payload = {
        id: id || ('k_user_' + Date.now()),
        name: el.fName.value.trim(),
        color: c1,
        ...(c2 ? { color2: c2 } : {}),
        ...(isSp ? { grade: 'S+' } : {}),
        ...(oi ? { oiKakusei: oi } : {}),
        ...(psVal > 0 ? { plusSoul: psVal } : {}),
        ...(modalCustomImage ? { customImage: modalCustomImage } : {}),
        cost: Number(el.fCost.value) || 0,
        speed: Number(el.fSpeed.value) || 0,
        hp: Number(el.fHp.value) || 0,
        mp: Number(el.fMp.value) || 0,
        str: Number(el.fStr.value) || 0,
        def: Number(el.fDef.value) || 0,
        atkMag: Number(el.fAtkMag.value) || 0,
        healMag: Number(el.fHealMag.value) || 0,
        dex: Number(el.fDex.value) || 0,
        owned: el.fOwned.checked
      };

      if (id) {
        const idx = state.kokoros.findIndex(k => k.id === id);
        if (idx >= 0) state.kokoros[idx] = payload;
        showToast(`「${payload.name}」を更新しました`);
      } else {
        state.kokoros.unshift(payload);
        showToast(`「${payload.name}」を追加しました`);
      }

      saveState();
      closeKokoroModal();
      updateKokoroCountBadge();
      renderConstraintChips();
      renderKokoroTable();
    });

    // JSON/CSV 入出力 & 初期化
    el.btnExportJson.addEventListener('click', exportJson);
    el.btnImportJson.addEventListener('click', () => el.fileImportJson.click());
    el.fileImportJson.addEventListener('change', (e) => {
      if (e.target.files[0]) importJson(e.target.files[0]);
      e.target.value = '';
    });

    el.btnExportCsv.addEventListener('click', exportCsv);
    el.btnImportCsv.addEventListener('click', () => el.fileImportCsv.click());
    el.fileImportCsv.addEventListener('change', (e) => {
      if (e.target.files[0]) importCsv(e.target.files[0]);
      e.target.value = '';
    });

    el.btnResetPreset.addEventListener('click', () => {
      if (!confirm('こころリストを初期プリセット状態に戻しますか？（キャラ・こころ道設定は維持されます）')) return;
      state.kokoros = PRESET_KOKORO.map(k => ({ ...k }));
      saveState();
      renderAll();
      showToast('プリセットを初期化しました');
    });
  }

  // ==================== 起動 ====================
  initSelectOptions();
  bindEvents();
  renderAll();
  // 初回表示時にデフォルト条件で一度算出しておく
  runSolve();
})();

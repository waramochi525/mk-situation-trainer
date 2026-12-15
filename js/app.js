/**
 * MK Situation Trainer — メインUIコントローラー
 */
(function () {
  const STORAGE_KEYS = {
    prefs: 'mk_sit_prefs_v1',
    saved: 'mk_sit_saved_v1',
    recent: 'mk_sit_recent_v1'
  };

  const state = {
    game: 'mk8dx',
    format: '66',
    routeMode: false,
    theme: 'dark',
    rankFilter: 'any',
    matchFilter: 'any',
    fieldFilter: 'any',
    locks: { course: false, match: false, standings: false },
    scenario: null,
    selectedTags: [],
    historyTab: 'saved',
    savedList: [],
    recentList: [],
    isSharedView: false
  };

  // DOM 参照
  const $ = (id) => document.getElementById(id);
  const el = {
    html: document.documentElement,
    tabMk8dx: $('tabMk8dx'),
    tabMkworld: $('tabMkworld'),
    format8dxBadge: $('format8dxBadge'),
    worldControls: $('worldControls'),
    btnFmt66: $('btnFmt66'),
    btnFmt64: $('btnFmt64'),
    chkRouteMode: $('chkRouteMode'),
    btnToggleFilters: $('btnToggleFilters'),
    filterDrawer: $('filterDrawer'),
    activeFilterDot: $('activeFilterDot'),
    btnResetFilters: $('btnResetFilters'),
    btnGenerate: $('btnGenerate'),
    btnToggleTheme: $('btnToggleTheme'),
    btnOpenHistory: $('btnOpenHistory'),
    btnCloseHistory: $('btnCloseHistory'),
    historyBackdrop: $('historyBackdrop'),
    historyDrawer: $('historyDrawer'),
    historyList: $('historyList'),
    savedCountBadge: $('savedCountBadge'),
    savedTabCount: $('savedTabCount'),
    sharedBanner: $('sharedBanner'),
    btnClearShared: $('btnClearShared'),
    scenarioRoot: $('scenarioRoot'),

    courseBadges: $('courseBadges'),
    courseName: $('courseName'),
    courseSub: $('courseSub'),
    progressLap: $('progressLap'),
    progressSpot: $('progressSpot'),
    progressBarFill: $('progressBarFill'),
    gapToFirst: $('gapToFirst'),
    packState: $('packState'),

    matchSituationTag: $('matchSituationTag'),
    raceCounter: $('raceCounter'),
    matchScoreBody: $('matchScoreBody'),

    myRankSummary: $('myRankSummary'),
    coinText: $('coinText'),
    coinBarFill: $('coinBarFill'),
    autoTrailBadge: $('autoTrailBadge'),
    frontItemIcon: $('frontItemIcon'),
    frontItemName: $('frontItemName'),
    frontItemTag: $('frontItemTag'),
    backItemIcon: $('backItemIcon'),
    backItemName: $('backItemName'),
    backItemTag: $('backItemTag'),

    thunderBox: $('thunderBox'),
    thunderBadge: $('thunderBadge'),
    thunderDetail: $('thunderDetail'),
    thunderMeter: $('thunderMeter'),
    spinyBox: $('spinyBox'),
    spinyBadge: $('spinyBadge'),
    spinyDetail: $('spinyDetail'),
    vcCallsList: $('vcCallsList'),

    standingsSub: $('standingsSub'),
    standingsLegend: $('standingsLegend'),
    standingsList: $('standingsList'),

    strategyTags: $('strategyTags'),
    memoInput: $('memoInput'),
    btnSaveMemo: $('btnSaveMemo'),
    btnCopyUrl: $('btnCopyUrl'),
    btnCopyText: $('btnCopyText'),
    btnDownloadImage: $('btnDownloadImage'),
    btnPostX: $('btnPostX'),
    toast: $('toast')
  };

  let toastTimer = null;
  function showToast(msg) {
    el.toast.textContent = msg;
    el.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.toast.classList.remove('show'), 2300);
  }

  function loadStorage() {
    try {
      const prefs = JSON.parse(localStorage.getItem(STORAGE_KEYS.prefs) || '{}');
      if (prefs.game === 'mk8dx' || prefs.game === 'mkworld') state.game = prefs.game;
      if (prefs.format === '66' || prefs.format === '64') state.format = prefs.format;
      if (typeof prefs.routeMode === 'boolean') state.routeMode = prefs.routeMode;
      if (prefs.theme === 'light' || prefs.theme === 'dark') state.theme = prefs.theme;
      state.savedList = JSON.parse(localStorage.getItem(STORAGE_KEYS.saved) || '[]');
      state.recentList = JSON.parse(localStorage.getItem(STORAGE_KEYS.recent) || '[]');
    } catch (e) {
      // ignore storage errors
    }
  }

  function savePrefs() {
    try {
      localStorage.setItem(STORAGE_KEYS.prefs, JSON.stringify({
        game: state.game,
        format: state.format,
        routeMode: state.routeMode,
        theme: state.theme
      }));
    } catch (e) {}
  }

  function persistLists() {
    try {
      localStorage.setItem(STORAGE_KEYS.saved, JSON.stringify(state.savedList.slice(0, 60)));
      localStorage.setItem(STORAGE_KEYS.recent, JSON.stringify(state.recentList.slice(0, 20)));
    } catch (e) {}
    updateSavedBadges();
  }

  function updateSavedBadges() {
    const count = state.savedList.length;
    el.savedTabCount.textContent = String(count);
    el.savedCountBadge.textContent = String(count);
    el.savedCountBadge.classList.toggle('hidden', count === 0);
  }

  /** UIのモード・テーマ状態を反映 */
  function syncHeaderUI() {
    el.html.setAttribute('data-theme', state.theme);
    el.html.setAttribute('data-game', state.game);

    const isWorld = state.game === 'mkworld';
    el.tabMk8dx.classList.toggle('active', !isWorld);
    el.tabMk8dx.setAttribute('aria-selected', String(!isWorld));
    el.tabMkworld.classList.toggle('active', isWorld);
    el.tabMkworld.setAttribute('aria-selected', String(isWorld));

    el.format8dxBadge.classList.toggle('hidden', isWorld);
    el.worldControls.classList.toggle('hidden', !isWorld);

    el.btnFmt66.classList.toggle('active', state.format === '66');
    el.btnFmt64.classList.toggle('active', state.format === '64');
    el.chkRouteMode.checked = state.routeMode;

    // フィルター有無ドット
    const hasFilter = state.rankFilter !== 'any' || state.matchFilter !== 'any' || state.fieldFilter !== 'any';
    el.activeFilterDot.classList.toggle('hidden', !hasFilter);

    // ロックボタン状態
    document.querySelectorAll('.lock-btn').forEach(btn => {
      const key = btn.dataset.lock;
      const locked = !!state.locks[key];
      btn.classList.toggle('locked', locked);
      btn.querySelector('.lock-icon').textContent = locked ? '🔒' : '🔓';
      btn.querySelector('.lock-text').textContent = locked ? '固定中' : '固定';
    });
  }

  function resetLocks() {
    state.locks = { course: false, match: false, standings: false };
  }

  function clearMemoUI() {
    state.selectedTags = [];
    el.memoInput.value = '';
    el.strategyTags.querySelectorAll('.strat-tag').forEach(btn => btn.classList.remove('selected'));
  }

  function applyMemoUI(memo, tags) {
    state.selectedTags = Array.isArray(tags) ? tags.slice() : [];
    el.memoInput.value = memo || '';
    el.strategyTags.querySelectorAll('.strat-tag').forEach(btn => {
      btn.classList.toggle('selected', state.selectedTags.includes(btn.dataset.tag));
    });
  }

  /** シチュエーション描画 */
  function renderScenario(scenario, animate) {
    state.scenario = scenario;
    const gd = window.MKData[scenario.game] || window.MKData.mk8dx;
    const fmt = gd.formats[scenario.format];

    if (animate) {
      el.scenarioRoot.classList.remove('rerolling');
      void el.scenarioRoot.offsetWidth;
      el.scenarioRoot.classList.add('rerolling');
    }

    // 1. コース＆進行度
    const badges = [];
    if (scenario.game === 'mkworld') {
      badges.push(scenario.course.isRoute
        ? `<span class="badge badge-route">🛣️ 道中ルート</span>`
        : `<span class="badge badge-circuit">🔄 周回コース</span>`);
    }
    badges.push(`<span class="badge badge-style-${scenario.course.style}">${window.MKGenerator.getStyleLabel(scenario.course.style)}</span>`);
    if (scenario.course.isSection) {
      badges.push(`<span class="badge badge-circuit">3セクション制</span>`);
    } else if (scenario.course.laps === 7) {
      badges.push(`<span class="badge badge-circuit">7周コース</span>`);
    }
    el.courseBadges.innerHTML = badges.join('');
    el.courseName.textContent = scenario.course.name;
    el.courseSub.textContent = scenario.course.subLabel;
    el.progressLap.textContent = scenario.progress.lapLabel;
    el.progressSpot.textContent = scenario.progress.detailLabel;
    el.progressBarFill.style.width = `${scenario.progress.percent}%`;
    el.gapToFirst.textContent = scenario.distance.gapToFirst;
    el.packState.textContent = scenario.distance.packState;

    // 2. 試合スコア
    el.matchSituationTag.textContent = scenario.match.situationTag;
    el.raceCounter.textContent = `第 ${scenario.match.raceNum} / ${scenario.match.totalRaces} レース（残り${scenario.match.remainingRaces}R）`;

    if (fmt.teams === 2) {
      const a = scenario.match.teams[0];
      const b = scenario.match.teams[1];
      const diff = a.prevScore - b.prevScore;
      const diffClass = diff > 0 ? 'diff-plus' : diff < 0 ? 'diff-minus' : 'diff-even';
      const diffLabel = diff > 0 ? `+${diff}` : diff === 0 ? '±0' : `${diff}`;
      const projDiff = (a.prevScore + a.liveRaceScore) - (b.prevScore + b.liveRaceScore);
      const projLabel = projDiff > 0 ? `+${projDiff}` : projDiff === 0 ? '±0' : `${projDiff}`;
      const raceDiff = a.liveRaceScore - b.liveRaceScore;
      const raceDiffLabel = raceDiff > 0 ? `+${raceDiff}` : `${raceDiff}`;

      el.matchScoreBody.innerHTML = `
        <div class="score-66-grid">
          <div class="score-team-box">
            <span class="score-team-name"><span class="team-dot dot-blue"></span>${a.name}</span>
            <span class="score-main-num">${a.prevScore} <small style="font-size:0.75rem;font-weight:700;color:var(--text-muted)">pt</small></span>
            <span class="score-live-add">今R暫定 +${a.liveRaceScore}pt</span>
          </div>
          <div class="score-diff-center">
            <span class="diff-badge ${diffClass}">${diffLabel}</span>
            <span class="projected-text">今R ${raceDiffLabel} → 想定 ${projLabel}</span>
          </div>
          <div class="score-team-box right">
            <span class="score-team-name">${b.name}<span class="team-dot dot-red"></span></span>
            <span class="score-main-num">${b.prevScore} <small style="font-size:0.75rem;font-weight:700;color:var(--text-muted)">pt</small></span>
            <span class="score-live-add">今R暫定 +${b.liveRaceScore}pt</span>
          </div>
        </div>
      `;
    } else {
      // 64（4チーム）
      const sorted = scenario.match.teams.slice().sort((x, y) => y.prevScore - x.prevScore);
      const rankMap = {};
      sorted.forEach((t, idx) => { rankMap[t.id] = idx + 1; });

      el.matchScoreBody.innerHTML = `
        <div class="score-64-grid">
          ${scenario.match.teams.map(t => `
            <div class="score-64-cell ${t.id === 'self' ? 'is-self' : ''}">
              <div class="score-64-top">
                <span class="score-team-name"><span class="team-dot dot-${t.color}"></span>${t.name}</span>
                <span class="score-64-rank">${rankMap[t.id]}位</span>
              </div>
              <div class="score-64-pts">${t.prevScore}<small style="font-size:0.7rem;color:var(--text-muted)">pt</small></div>
              <div class="score-64-live">今R +${t.liveRaceScore} → ${t.prevScore + t.liveRaceScore}</div>
            </div>
          `).join('')}
        </div>
      `;
    }

    // 3. 自分の状態（アイテム＆コイン）
    el.myRankSummary.textContent = `現在 ${scenario.myRank}位 / ${fmt.players}人`;
    el.coinText.textContent = `${scenario.player.coins} / ${scenario.player.maxCoins}`;
    el.coinBarFill.style.width = `${Math.round((scenario.player.coins / scenario.player.maxCoins) * 100)}%`;

    const fItem = gd.items[scenario.player.frontItem];
    const bItem = gd.items[scenario.player.backItem];
    el.autoTrailBadge.classList.toggle('hidden', !scenario.player.autoTrail);
    el.frontItemIcon.innerHTML = window.MKItemIcons.getSvg(scenario.player.frontItem);
    el.frontItemName.textContent = fItem.name;
    el.frontItemTag.textContent = fItem.tag;
    el.backItemIcon.innerHTML = window.MKItemIcons.getSvg(scenario.player.backItem);
    el.backItemName.textContent = bItem.name;
    el.backItemTag.textContent = bItem.tag;

    // 4. 場の状況＆VCコール
    el.thunderBox.className = `status-box level-${scenario.field.thunder.level}`;
    el.thunderBadge.textContent = scenario.field.thunder.label;
    el.thunderDetail.textContent = scenario.field.thunder.elapsedText;
    el.thunderMeter.style.width = `${scenario.field.thunder.gaugePercent}%`;

    el.spinyBox.className = `status-box level-${scenario.field.spiny.level}`;
    el.spinyBadge.textContent = scenario.field.spiny.label;
    el.spinyDetail.textContent = scenario.field.spiny.detail;

    el.vcCallsList.innerHTML = scenario.field.calls.map(c => {
      const badgeLabel = c.speaker === 'ally'
        ? `味方 ${c.rank}位`
        : c.speaker === 'enemy'
          ? `敵 ${c.rank}位`
          : '戦況メモ';
      return `
        <li class="vc-call-item">
          <span class="vc-pill ${c.speaker}">${badgeLabel}</span>
          <span>${escapeHtml(c.text)}</span>
        </li>
      `;
    }).join('');

    // 5. ライブ順位表
    el.standingsSub.textContent = `${fmt.fullLabel} 隊列`;
    el.standingsLegend.innerHTML = scenario.match.teams.map(t => `
      <span class="legend-item">
        <span class="team-dot dot-${t.color}"></span>
        ${t.name} (今R ${t.liveRaceScore}pt)
      </span>
    `).join('');

    const teamMap = {};
    scenario.match.teams.forEach(t => { teamMap[t.id] = t; });

    const renderRow = (row, compact) => {
      const t = teamMap[row.teamId];
      const gapHtml = row.gapBefore === 'gap' ? `<div class="rank-gap-divider"></div>` : '';
      const label = row.isMe
        ? `<span>自分</span><span class="you-badge">YOU</span>`
        : `<span>${compact ? t.name.replace('チーム', '') : t.name}</span>`;
      return `${gapHtml}
        <div class="rank-row team-${row.teamId} ${row.isMe ? 'is-me' : ''}">
          <span class="rank-num">${row.rank}</span>
          <span class="rank-label">
            <span class="team-dot dot-${t.color}"></span>
            ${label}
          </span>
          <span class="rank-pts">+${row.points}</span>
        </div>`;
    };

    if (fmt.players === 24) {
      el.standingsList.className = 'standings-list grid-24';
      const leftRows = scenario.standings.slice(0, 12).map(r => renderRow(r, true)).join('');
      const rightRows = scenario.standings.slice(12, 24).map(r => renderRow(r, true)).join('');
      el.standingsList.innerHTML = `
        <div class="standings-col">${leftRows}</div>
        <div class="standings-col">${rightRows}</div>
      `;
    } else {
      el.standingsList.className = 'standings-list';
      el.standingsList.innerHTML = scenario.standings.map(r => renderRow(r, false)).join('');
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /** 新規シチュエーション生成 */
  function generateNew(clearMemo = true) {
    state.isSharedView = false;
    el.sharedBanner.classList.add('hidden');
    if (window.location.hash.startsWith('#s=')) {
      history.replaceState(null, '', window.location.pathname + window.location.search);
    }

    const sc = window.MKGenerator.generate({
      game: state.game,
      format: state.game === 'mk8dx' ? '66' : state.format,
      routeMode: state.routeMode,
      rankFilter: state.rankFilter,
      matchFilter: state.matchFilter,
      fieldFilter: state.fieldFilter,
      locks: state.locks
    }, state.scenario);

    if (clearMemo) clearMemoUI();
    renderScenario(sc, true);

    // スピン演出
    el.btnGenerate.classList.remove('spinning');
    void el.btnGenerate.offsetWidth;
    el.btnGenerate.classList.add('spinning');

    // 履歴追加
    state.recentList.unshift({
      savedAt: Date.now(),
      scenario: sc,
      memo: '',
      tags: []
    });
    if (state.recentList.length > 20) state.recentList.pop();
    persistLists();
  }

  /** 履歴／保存ドロワー描画 */
  function renderHistoryDrawer() {
    const list = state.historyTab === 'saved' ? state.savedList : state.recentList;
    if (!list.length) {
      el.historyList.innerHTML = `<div class="empty-state">${state.historyTab === 'saved' ? '保存されたメモはまだありません。<br>下の「💾 メモを保存」で残せます。' : '最近の履歴はまだありません。'}</div>`;
      return;
    }

    el.historyList.innerHTML = list.map((item, idx) => {
      const sc = item.scenario;
      const gd = window.MKData[sc.game] || window.MKData.mk8dx;
      const fItem = gd.items[sc.player.frontItem];
      const bItem = gd.items[sc.player.backItem];
      const dateStr = new Date(item.savedAt).toLocaleString('ja-JP', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' });
      const memoBlock = (item.memo || (item.tags && item.tags.length))
        ? `<div class="history-memo">${item.tags && item.tags.length ? `[${item.tags.join('・')}] ` : ''}${escapeHtml(item.memo || '')}</div>`
        : '';
      const delBtn = state.historyTab === 'saved'
        ? `<button type="button" class="history-del-btn" data-del-idx="${idx}" title="削除">削除</button>`
        : '';

      return `
        <div class="history-item" data-load-idx="${idx}">
          <div class="history-item-top">
            <span class="history-badge">${gd.shortName} ${sc.format} • ${sc.myRank}位 • 第${sc.match.raceNum}R</span>
            <div style="display:flex;align-items:center;gap:6px;">
              <span style="font-size:0.7rem;color:var(--text-muted)">${dateStr}</span>
              ${delBtn}
            </div>
          </div>
          <div class="history-course">${escapeHtml(sc.course.name)}</div>
          <div class="history-meta">${escapeHtml(sc.progress.lapLabel)} / 表:${fItem.name}・裏:${bItem.name}</div>
          ${memoBlock}
        </div>
      `;
    }).join('');
  }

  function openHistoryDrawer() {
    renderHistoryDrawer();
    el.historyBackdrop.classList.remove('hidden');
    el.historyDrawer.classList.remove('hidden');
  }

  function closeHistoryDrawer() {
    el.historyBackdrop.classList.add('hidden');
    el.historyDrawer.classList.add('hidden');
  }

  /** イベント結線 */
  function bindEvents() {
    // タイトル切替（8DX <-> World）
    [el.tabMk8dx, el.tabMkworld].forEach(tab => {
      tab.addEventListener('click', () => {
        const nextGame = tab.dataset.game;
        if (state.game === nextGame) return;
        state.game = nextGame;
        if (nextGame === 'mk8dx') state.format = '66';
        resetLocks();
        savePrefs();
        syncHeaderUI();
        generateNew(true);
      });
    });

    // World 形式切替 (66 <-> 64)
    [el.btnFmt66, el.btnFmt64].forEach(btn => {
      btn.addEventListener('click', () => {
        const nextFmt = btn.dataset.format;
        if (state.format === nextFmt) return;
        state.format = nextFmt;
        resetLocks();
        savePrefs();
        syncHeaderUI();
        generateNew(true);
      });
    });

    // 道中あり/なし切替
    el.chkRouteMode.addEventListener('change', () => {
      state.routeMode = el.chkRouteMode.checked;
      state.locks.course = false;
      savePrefs();
      syncHeaderUI();
      generateNew(true);
      showToast(state.routeMode ? '道中ルートを「あり」にしました' : '周回コースのみにしました');
    });

    // 生成ボタン
    el.btnGenerate.addEventListener('click', () => generateNew(true));

    // 条件絞り込みトグル
    el.btnToggleFilters.addEventListener('click', () => {
      const isHidden = el.filterDrawer.classList.toggle('hidden');
      el.btnToggleFilters.setAttribute('aria-expanded', String(!isHidden));
    });

    // フィルターチップ
    document.querySelectorAll('.chip-row').forEach(row => {
      const filterKey = row.dataset.filter;
      row.addEventListener('click', (e) => {
        const chip = e.target.closest('.chip');
        if (!chip) return;
        state[filterKey] = chip.dataset.val;
        row.querySelectorAll('.chip').forEach(c => c.classList.toggle('active', c === chip));
        syncHeaderUI();
        generateNew(true);
      });
    });

    el.btnResetFilters.addEventListener('click', () => {
      state.rankFilter = 'any';
      state.matchFilter = 'any';
      state.fieldFilter = 'any';
      document.querySelectorAll('.chip-row').forEach(row => {
        row.querySelectorAll('.chip').forEach(c => c.classList.toggle('active', c.dataset.val === 'any'));
      });
      syncHeaderUI();
      generateNew(true);
      showToast('絞り込み条件をリセットしました');
    });

    // ロックボタン
    document.querySelectorAll('.lock-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.lock;
        state.locks[key] = !state.locks[key];
        syncHeaderUI();
      });
    });

    // テーマ切替
    el.btnToggleTheme.addEventListener('click', () => {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      savePrefs();
      syncHeaderUI();
    });

    // 方針タグ
    el.strategyTags.addEventListener('click', (e) => {
      const btn = e.target.closest('.strat-tag');
      if (!btn) return;
      const tag = btn.dataset.tag;
      const idx = state.selectedTags.indexOf(tag);
      if (idx >= 0) {
        state.selectedTags.splice(idx, 1);
        btn.classList.remove('selected');
      } else {
        state.selectedTags.push(tag);
        btn.classList.add('selected');
      }
    });

    // メモ保存
    el.btnSaveMemo.addEventListener('click', () => {
      if (!state.scenario) return;
      const memo = el.memoInput.value.trim();
      const entry = {
        savedAt: Date.now(),
        scenario: state.scenario,
        memo,
        tags: state.selectedTags.slice()
      };
      // 同一IDが既に保存済みなら上書き更新
      const existingIdx = state.savedList.findIndex(x => x.scenario.id === state.scenario.id);
      if (existingIdx >= 0) {
        state.savedList[existingIdx] = entry;
      } else {
        state.savedList.unshift(entry);
      }
      persistLists();
      showToast('💾 お題とメモを保存しました！');
    });

    // お題URLコピー
    el.btnCopyUrl.addEventListener('click', async () => {
      if (!state.scenario) return;
      const url = window.MKShare.buildShareUrl(state.scenario);
      try {
        await navigator.clipboard.writeText(url);
        showToast('🔗 このお題の共有URLをコピーしました！');
      } catch (e) {
        prompt('このURLをコピーしてください:', url);
      }
    });

    // テキストコピー
    el.btnCopyText.addEventListener('click', async () => {
      if (!state.scenario) return;
      const txt = window.MKShare.buildShareText(state.scenario, el.memoInput.value, state.selectedTags, true);
      try {
        await navigator.clipboard.writeText(txt);
        showToast('📋 Discord・X用テキストをコピーしました！');
      } catch (e) {
        prompt('テキストをコピーしてください:', txt);
      }
    });

    // 画像ダウンロード
    el.btnDownloadImage.addEventListener('click', async () => {
      if (!state.scenario) return;
      try {
        await window.MKShare.downloadCardImage(state.scenario, el.memoInput.value, state.selectedTags);
        showToast('🖼️ お題カード画像を保存しました！');
      } catch (e) {
        showToast('画像の生成に失敗しました');
      }
    });

    // Xポスト
    el.btnPostX.addEventListener('click', () => {
      if (!state.scenario) return;
      const url = window.MKShare.buildXPostUrl(state.scenario, el.memoInput.value, state.selectedTags);
      window.open(url, '_blank', 'noopener,noreferrer');
    });

    // 共有バナー解除
    el.btnClearShared.addEventListener('click', () => generateNew(true));

    // 履歴ドロワー
    el.btnOpenHistory.addEventListener('click', openHistoryDrawer);
    el.btnCloseHistory.addEventListener('click', closeHistoryDrawer);
    el.historyBackdrop.addEventListener('click', closeHistoryDrawer);

    document.querySelectorAll('.drawer-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        state.historyTab = tab.dataset.htab;
        document.querySelectorAll('.drawer-tab').forEach(t => t.classList.toggle('active', t === tab));
        renderHistoryDrawer();
      });
    });

    el.historyList.addEventListener('click', (e) => {
      const delBtn = e.target.closest('.history-del-btn');
      if (delBtn) {
        e.stopPropagation();
        const idx = Number(delBtn.dataset.delIdx);
        state.savedList.splice(idx, 1);
        persistLists();
        renderHistoryDrawer();
        showToast('保存済みから削除しました');
        return;
      }
      const card = e.target.closest('.history-item');
      if (!card) return;
      const idx = Number(card.dataset.loadIdx);
      const list = state.historyTab === 'saved' ? state.savedList : state.recentList;
      const entry = list[idx];
      if (!entry) return;

      state.game = entry.scenario.game;
      state.format = entry.scenario.format;
      state.routeMode = !!entry.scenario.routeMode;
      resetLocks();
      syncHeaderUI();
      renderScenario(entry.scenario, true);
      applyMemoUI(entry.memo, entry.tags);
      closeHistoryDrawer();
      showToast('お題を復元しました');
    });

    // キーボードショートカット（Space / R で再生成）
    document.addEventListener('keydown', (e) => {
      const tag = document.activeElement && document.activeElement.tagName;
      if (tag === 'TEXTAREA' || tag === 'INPUT') return;
      if (e.code === 'Space' || e.key === 'r' || e.key === 'R') {
        if (!el.historyDrawer.classList.contains('hidden')) return;
        e.preventDefault();
        generateNew(true);
      } else if (e.key === 'Escape') {
        closeHistoryDrawer();
      }
    });
  }

  /** 初期化 */
  function init() {
    loadStorage();
    bindEvents();
    updateSavedBadges();

    // URLハッシュから共有お題を復元できるかチェック
    const hash = window.location.hash || '';
    if (hash.startsWith('#s=')) {
      const decoded = window.MKGenerator.decodeScenario(hash.slice(3));
      if (decoded) {
        state.game = decoded.game;
        state.format = decoded.format;
        state.routeMode = !!decoded.routeMode;
        state.isSharedView = true;
        syncHeaderUI();
        renderScenario(decoded, false);
        el.sharedBanner.classList.remove('hidden');
        return;
      }
    }

    syncHeaderUI();
    generateNew(true);
  }

  init();
})();

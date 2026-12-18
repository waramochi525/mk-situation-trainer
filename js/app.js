/**
 * MK Situation Trainer v2.0 — メインUIコントローラー
 * 味方VC情報統合順位表 / 近辺敵の目視フィルター / 論点チェックトグル
 */
(function () {
  const STORAGE_KEYS = {
    prefs: 'mk_sit_prefs_v2',
    saved: 'mk_sit_saved_v2',
    recent: 'mk_sit_recent_v2'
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
    spotCodeBadge: $('spotCodeBadge'),
    progressLap: $('progressLap'),
    progressSpot: $('progressSpot'),
    progressBarFill: $('progressBarFill'),
    gapLabel: $('gapLabel'),
    gapToFirst: $('gapToFirst'),
    packLabel: $('packLabel'),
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
    btnToggleCheckpoints: $('btnToggleCheckpoints'),
    decisionPanel: $('decisionPanel'),
    decisionRoleBand: $('decisionRoleBand'),
    decisionTheme: $('decisionTheme'),
    decisionQuestion: $('decisionQuestion'),
    btnRevealAnswer: $('btnRevealAnswer'),
    decisionChoices: $('decisionChoices'),
    decisionResult: $('decisionResult'),
    decisionVerdict: $('decisionVerdict'),
    decisionSummary: $('decisionSummary'),
    checkpointsList: $('checkpointsList'),

    standingsSub: $('standingsSub'),
    standingsLegend: $('standingsLegend'),
    standingsList: $('standingsList'),
    standingsFootnote: $('standingsFootnote'),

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

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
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
    } catch (e) {}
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

    const hasFilter = state.rankFilter !== 'any' || state.matchFilter !== 'any' || state.fieldFilter !== 'any';
    el.activeFilterDot.classList.toggle('hidden', !hasFilter);

    const lockLabels = { course: 'コース', match: '点差', standings: '隊列' };
    document.querySelectorAll('.lock-btn').forEach(btn => {
      const key = btn.dataset.lock;
      const locked = !!state.locks[key];
      btn.classList.toggle('locked', locked);
      btn.querySelector('.lock-icon').textContent = locked ? '🔒' : '🔓';
      btn.querySelector('.lock-text').textContent = locked ? `${lockLabels[key]}固定` : lockLabels[key];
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

  function collapseCheckpoints() {
    el.decisionPanel.classList.add('hidden');
    el.decisionResult.classList.add('hidden');
    el.btnToggleCheckpoints.setAttribute('aria-expanded', 'false');
  }

  function revealDecision(selectedIdx) {
    if (!state.scenario || !state.scenario.decision) return;
    const d = state.scenario.decision;
    const buttons = el.decisionChoices.querySelectorAll('.decision-choice-btn');

    buttons.forEach((btn, idx) => {
      const ch = d.choices[idx];
      btn.disabled = true;
      btn.classList.remove('is-correct', 'is-wrong', 'is-dimmed');
      if (ch.isCorrect) {
        btn.classList.add('is-correct');
      } else if (idx === selectedIdx) {
        btn.classList.add('is-wrong');
      } else {
        btn.classList.add('is-dimmed');
      }
      const fb = btn.querySelector('.choice-fb');
      if (fb) fb.classList.remove('hidden');
    });

    if (selectedIdx === null) {
      el.decisionVerdict.className = 'decision-verdict info';
      el.decisionVerdict.textContent = '📖 チーム戦セオリー解説';
    } else if (d.choices[selectedIdx] && d.choices[selectedIdx].isCorrect) {
      el.decisionVerdict.className = 'decision-verdict ok';
      el.decisionVerdict.textContent = '✅ 正解！チーム戦セオリーに沿った最適判断です';
    } else {
      el.decisionVerdict.className = 'decision-verdict ng';
      el.decisionVerdict.textContent = '❌ 不正解（個人戦基準／チーム戦NG行動）— 緑枠のセオリーを確認！';
    }

    el.decisionSummary.textContent = d.theorySummary;
    el.decisionResult.classList.remove('hidden');
  }

  /** 順位表1行分のインテル表示（味方=表/裏公開, 近辺敵=目視可能表のみ, 遠方敵=非公開） */
  function renderRowIntel(row, gd, compact) {
    if (row.teamId === 'self' && row.allyInfo) {
      const fMeta = gd.items[row.allyInfo.front];
      const bMeta = gd.items[row.allyInfo.back];
      const fSvg = window.MKItemIcons.getSvg(row.allyInfo.front);
      const bSvg = window.MKItemIcons.getSvg(row.allyInfo.back);
      const tip = `表: ${fMeta.name} / 裏: ${bMeta.name} / コイン ${row.allyInfo.coins}/${gd.maxCoins}${row.allyInfo.tag ? ' [' + row.allyInfo.tag + ']' : ''}`;

      if (compact) {
        return `
          <div class="rank-intel" title="${escapeHtml(tip)}">
            <span class="mini-item-chip">${fSvg}<span>${escapeHtml(fMeta.short)}</span></span>
            <span class="mini-item-chip is-back">${bSvg}<span>${escapeHtml(bMeta.short)}</span></span>
          </div>`;
      }

      const tagHtml = row.allyInfo.tag
        ? `<span class="ally-role-tag">${escapeHtml(row.allyInfo.tag)}</span>`
        : '';
      const coinHtml = `<span class="ally-coin-mini">🪙${row.allyInfo.coins}</span>`;

      return `
        <div class="rank-intel" title="${escapeHtml(tip)}">
          <span class="mini-item-chip">${fSvg}<span>${escapeHtml(fMeta.short)}</span></span>
          <span class="mini-item-chip is-back">${bSvg}<span>${escapeHtml(bMeta.short)}</span></span>
          ${tagHtml}
          ${coinHtml}
        </div>`;
    }

    // 敵チーム
    const sight = row.enemySight || { type: 'hidden' };
    if (sight.type === 'visible_item' && sight.item) {
      const meta = gd.items[sight.item];
      const svg = window.MKItemIcons.getSvg(sight.item);
      const tip = `視界内の敵：表アイテム「${meta.name}」を目視確認（※裏アイテムは不明）`;
      return `
        <div class="rank-intel" title="${escapeHtml(tip)}">
          <span class="sight-visible-chip">👁️${svg}<span>${escapeHtml(meta.short)}</span></span>
        </div>`;
    }
    if (sight.type === 'no_trail') {
      const tip = gd.id === 'mkworld'
        ? '視界内だが後ろに自動装備なし（キノコ・金キノ・スター・キラー・巨大キノコ・花系・コイン等で見えない）'
        : '視界内だがケツ付け/周回装備なし（キノコ・金キノ・無敵・コイン・クラクション等または未装備）';
      return `
        <div class="rank-intel" title="${escapeHtml(tip)}">
          <span class="sight-notrail-chip">👁️ ${compact ? '装備無' : '視界内（装備なし）'}</span>
        </div>`;
    }
    if (sight.type === 'map_hint' && sight.note) {
      return `
        <div class="rank-intel" title="${escapeHtml(sight.note)}">
          <span class="map-hint-chip">🗺️ ${escapeHtml(compact ? sight.note.replace('マップ: ', '') : sight.note)}</span>
        </div>`;
    }

    return `<div class="rank-intel"><span class="fog-hidden">---</span></div>`;
  }

  /** シチュエーション描画 */
  function renderScenario(scenario, animate) {
    state.scenario = scenario;
    const gd = window.MKData[scenario.game] || window.MKData.mk8dx;
    const fmt = gd.formats[scenario.format];
    const isWorld = scenario.game === 'mkworld';

    if (animate) {
      el.scenarioRoot.classList.remove('rerolling');
      void el.scenarioRoot.offsetWidth;
      el.scenarioRoot.classList.add('rerolling');
    }

    // 1. コース＆進行度
    const badges = [];
    if (isWorld) {
      badges.push(scenario.course.isRoute
        ? `<span class="badge badge-style-route">🛣️ 道中ルート</span>`
        : `<span class="badge badge-circuit">🔄 周回</span>`);
    }
    if (!scenario.course.isRoute) {
      badges.push(`<span class="badge badge-style-${scenario.course.style}">${window.MKGenerator.getStyleLabel(scenario.course.style)}</span>`);
    }
    if (scenario.course.isSection) badges.push(`<span class="badge badge-circuit">3セクション</span>`);
    else if (scenario.course.laps === 7) badges.push(`<span class="badge badge-circuit">7周</span>`);

    el.courseBadges.innerHTML = badges.join('');
    el.courseName.textContent = scenario.course.name;
    el.courseSub.textContent = scenario.course.subLabel;

    el.spotCodeBadge.textContent = scenario.progress.code || '';
    el.progressLap.textContent = scenario.progress.lapLabel;
    el.progressSpot.textContent = scenario.progress.detailLabel;
    el.progressBarFill.style.width = `${scenario.progress.percent}%`;
    el.gapLabel.textContent = scenario.myRank === 1 ? '2位差:' : '1位差:';
    el.packLabel.textContent = scenario.myRank === 1 ? '後続:' : (scenario.myRank === fmt.players ? '前方:' : '前後:');
    el.gapToFirst.textContent = scenario.distance.gapToFirst;
    el.packState.textContent = scenario.distance.packState;

    // 2. 試合スコア
    el.raceCounter.textContent = `第 ${scenario.match.raceNum} / ${scenario.match.totalRaces} レース（残り${scenario.match.remainingRaces}R）`;
    el.matchSituationTag.textContent = scenario.match.situationTag;

    if (fmt.teams === 2) {
      const a = scenario.match.teams[0];
      const b = scenario.match.teams[1];
      const diff = a.prevScore - b.prevScore;
      const diffClass = diff > 0 ? 'diff-plus' : diff < 0 ? 'diff-minus' : 'diff-even';
      const diffLabel = diff > 0 ? `+${diff}` : diff === 0 ? '±0' : `${diff}`;
      const raceDiff = a.liveRaceScore - b.liveRaceScore;
      const raceDiffLabel = raceDiff > 0 ? `+${raceDiff}` : `${raceDiff}`;
      const projDiff = diff + raceDiff;
      const projLabel = projDiff > 0 ? `+${projDiff}` : projDiff === 0 ? '±0' : `${projDiff}`;
      const toWin = Math.max(0, fmt.winLine - a.prevScore);
      const raceWinTag = a.liveRaceScore >= 42 ? '42+勝ち' : a.liveRaceScore === 41 ? '平均41' : '41未満';

      el.matchScoreBody.innerHTML = `
        <div class="score-66-grid">
          <div class="score-team-box">
            <span class="score-team-name"><span class="team-dot dot-blue"></span>${a.name}</span>
            <span class="score-main-num">${a.prevScore}<small style="font-size:0.7rem;color:var(--text-muted);margin-left:2px">pt</small></span>
            <span class="score-live-add">今R +${a.liveRaceScore}（${raceWinTag}）</span>
          </div>
          <div class="score-diff-center">
            <span class="diff-badge ${diffClass}">${diffLabel}</span>
            <span class="projected-text">今R ${raceDiffLabel} → 想定 ${projLabel}</span>
            <span class="winline-text">勝利493まで あと${toWin}pt</span>
          </div>
          <div class="score-team-box right">
            <span class="score-team-name">${b.name}<span class="team-dot dot-red"></span></span>
            <span class="score-main-num">${b.prevScore}<small style="font-size:0.7rem;color:var(--text-muted);margin-left:2px">pt</small></span>
            <span class="score-live-add">今R +${b.liveRaceScore}</span>
          </div>
        </div>`;
    } else {
      const sorted = scenario.match.teams.slice().sort((x, y) => (y.prevScore - x.prevScore) || (y.liveRaceScore - x.liveRaceScore));
      const rankMap = {};
      sorted.forEach((t, idx) => { rankMap[t.id] = idx + 1; });
      const rivalId = scenario.match.priorityRivalId;

      el.matchScoreBody.innerHTML = `
        <div class="score-64-grid">
          ${scenario.match.teams.map(t => {
            const isRival = t.id === rivalId;
            const vsAvg = t.liveRaceScore - 36;
            const vsAvgStr = vsAvg > 0 ? `+${vsAvg}` : `${vsAvg}`;
            return `
            <div class="score-64-cell ${t.id === 'self' ? 'is-self' : ''} ${isRival ? 'is-rival' : ''}">
              <div class="score-64-top">
                <span class="score-team-name"><span class="team-dot dot-${t.color}"></span>${t.name}</span>
                ${isRival ? `<span class="rival-pill">🎯警戒</span>` : `<span class="score-64-rank">${rankMap[t.id]}位</span>`}
              </div>
              <div class="score-64-pts">${t.prevScore}<small style="font-size:0.66rem;color:var(--text-muted)">pt${isRival ? ` (${rankMap[t.id]}位)` : ''}</small></div>
              <div class="score-64-live">今R +${t.liveRaceScore} (平均比${vsAvgStr})</div>
            </div>`;
          }).join('')}
        </div>`;
    }

    // 3. 自分の手持ち
    const bandLabel = scenario.decision && scenario.decision.roleBand ? `・${scenario.decision.roleBand.label.split(' ')[0]}` : '';
    el.myRankSummary.textContent = `現在 ${scenario.myRank}位 / ${fmt.players}人${bandLabel}`;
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

    // 4. サンダー・トゲ・VCコール・論点チェック
    el.thunderBox.className = `status-box level-${scenario.field.thunder.level}`;
    el.thunderBadge.textContent = scenario.field.thunder.label;
    el.thunderDetail.textContent = scenario.field.thunder.elapsedText;
    el.thunderMeter.style.width = `${scenario.field.thunder.gaugePercent}%`;

    el.spinyBox.className = `status-box level-${scenario.field.spiny.level}`;
    el.spinyBadge.textContent = scenario.field.spiny.label;
    el.spinyDetail.textContent = scenario.field.spiny.detail;

    el.vcCallsList.innerHTML = scenario.field.calls.map(c => {
      const label = c.speaker === 'ally' ? `味方 ${c.rank}位` : c.speaker === 'sight' ? `👁️ 自分視界` : `敵 ${c.rank}位`;
      return `
        <li class="vc-call-item">
          <span class="vc-pill ${c.speaker}">${label}</span>
          <span>${escapeHtml(c.text)}</span>
        </li>`;
    }).join('');

    collapseCheckpoints();
    const dec = scenario.decision || (window.MKDecision ? window.MKDecision.buildDecision(scenario) : null);
    if (dec) {
      scenario.decision = dec;
      el.decisionRoleBand.textContent = dec.roleBand.label;
      el.decisionTheme.textContent = dec.themeTitle;
      el.decisionQuestion.textContent = dec.question || '';
      el.decisionQuestion.classList.toggle('hidden', !dec.question);
      const letters = ['A', 'B', 'C', 'D'];
      el.decisionChoices.innerHTML = dec.choices.map((ch, idx) => `
        <button type="button" class="decision-choice-btn" data-choice-idx="${idx}">
          <span class="choice-letter">${letters[idx] || idx + 1}</span>
          <span>
            <span>${escapeHtml(ch.text)}</span>
            <span class="choice-fb hidden">${escapeHtml(ch.feedback)}</span>
          </span>
        </button>
      `).join('');
    }
    el.checkpointsList.innerHTML = (scenario.field.checkpoints || []).map(pt =>
      `<li>${escapeHtml(pt)}</li>`
    ).join('');

    // 5. 情報統合型 ライブ順位表
    el.standingsSub.textContent = fmt.teams === 4
      ? `6666（24人・144pt / 平均36）`
      : `6v6（12人・82pt / 平均41）`;
    el.standingsLegend.innerHTML = scenario.match.teams.map(t => {
      const rivalMark = (fmt.teams === 4 && t.id === scenario.match.priorityRivalId) ? '🎯' : '';
      return `
      <span class="legend-item">
        <span class="team-dot dot-${t.color}"></span>
        ${rivalMark}${t.name} (今R ${t.liveRaceScore}pt)
      </span>`;
    }).join('');

    el.standingsFootnote.innerHTML = isWorld
      ? `<span>点線＝隊列ギャップ / 👁️装備なし＝自動後ろ装備が付かない枠（金キノ・キノコ・無敵・巨大・花系等）</span>`
      : `<span>点線＝隊列ギャップ / 👁️装備なし＝ケツ付け/周回していない枠（キノコ・金キノ・無敵・クラ・未装備等）</span>`;

    const teamMap = {};
    scenario.match.teams.forEach(t => { teamMap[t.id] = t; });

    const renderRow = (row, compact) => {
      const t = teamMap[row.teamId];
      const gapHtml = row.gapBefore === 'gap' ? `<div class="rank-gap-divider"></div>` : '';
      const whoHtml = row.isMe
        ? `<span class="you-badge">YOU</span>`
        : `<span>${compact ? t.short : t.name.replace('チーム', '')}</span>`;
      const enemySightClass = (row.teamId !== 'self' && row.inSight) ? 'enemy-in-sight' : '';

      return `${gapHtml}
        <div class="rank-row team-${row.teamId} ${row.isMe ? 'is-me' : ''} ${enemySightClass}">
          <span class="rank-num">${row.rank}</span>
          <span class="rank-who">
            <span class="team-dot dot-${t.color}"></span>
            ${whoHtml}
          </span>
          ${renderRowIntel(row, gd, compact)}
          <span class="rank-pts">+${row.points}</span>
        </div>`;
    };

    if (fmt.players === 24) {
      el.standingsList.className = 'standings-list grid-24';
      const leftRows = scenario.standings.slice(0, 12).map(r => renderRow(r, true)).join('');
      const rightRows = scenario.standings.slice(12, 24).map(r => renderRow(r, true)).join('');
      el.standingsList.innerHTML = `
        <div class="standings-col">${leftRows}</div>
        <div class="standings-col">${rightRows}</div>`;
    } else {
      el.standingsList.className = 'standings-list';
      el.standingsList.innerHTML = scenario.standings.map(r => renderRow(r, false)).join('');
    }
  }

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

    el.btnGenerate.classList.remove('spinning');
    void el.btnGenerate.offsetWidth;
    el.btnGenerate.classList.add('spinning');

    state.recentList.unshift({ savedAt: Date.now(), scenario: sc, memo: '', tags: [] });
    if (state.recentList.length > 20) state.recentList.pop();
    persistLists();
  }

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
        ? `<button type="button" class="history-del-btn" data-del-idx="${idx}">削除</button>`
        : '';

      return `
        <div class="history-item" data-load-idx="${idx}">
          <div class="history-item-top">
            <span class="history-badge">${gd.shortName} ${sc.format} • ${sc.myRank}位 • 第${sc.match.raceNum}R</span>
            <div style="display:flex;align-items:center;gap:6px;">
              <span style="font-size:0.69rem;color:var(--text-muted)">${dateStr}</span>
              ${delBtn}
            </div>
          </div>
          <div class="history-course">${escapeHtml(sc.course.name)}</div>
          <div class="history-meta">${escapeHtml(sc.progress.code || sc.progress.lapLabel)} / 表:${fItem.short}・裏:${bItem.short}</div>
          ${memoBlock}
        </div>`;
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

  function bindEvents() {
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

    el.chkRouteMode.addEventListener('change', () => {
      state.routeMode = el.chkRouteMode.checked;
      state.locks.course = false;
      savePrefs();
      syncHeaderUI();
      generateNew(true);
      showToast(state.routeMode ? '道中ルートを「あり」にしました' : '周回コースのみにしました');
    });

    el.btnGenerate.addEventListener('click', () => generateNew(true));

    el.btnToggleFilters.addEventListener('click', () => {
      const isHidden = el.filterDrawer.classList.toggle('hidden');
      el.btnToggleFilters.setAttribute('aria-expanded', String(!isHidden));
    });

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

    document.querySelectorAll('.lock-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.lock;
        state.locks[key] = !state.locks[key];
        syncHeaderUI();
      });
    });

    el.btnToggleTheme.addEventListener('click', () => {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      savePrefs();
      syncHeaderUI();
    });

    el.btnToggleCheckpoints.addEventListener('click', () => {
      const isHidden = el.decisionPanel.classList.toggle('hidden');
      el.btnToggleCheckpoints.setAttribute('aria-expanded', String(!isHidden));
    });

    el.decisionChoices.addEventListener('click', (e) => {
      const btn = e.target.closest('.decision-choice-btn');
      if (!btn || btn.disabled) return;
      revealDecision(Number(btn.dataset.choiceIdx));
    });

    el.btnRevealAnswer.addEventListener('click', () => {
      revealDecision(null);
    });

    el.strategyTags.addEventListener('click', (e) => {
      const btn = e.target.closest('.strat-tag');
      if (!btn) return;
      const tag = btn.dataset.tag;
      const idx = state.selectedTags.indexOf(tag);
      if (idx >= 0) { state.selectedTags.splice(idx, 1); btn.classList.remove('selected'); }
      else { state.selectedTags.push(tag); btn.classList.add('selected'); }
    });

    el.btnSaveMemo.addEventListener('click', () => {
      if (!state.scenario) return;
      const entry = {
        savedAt: Date.now(),
        scenario: state.scenario,
        memo: el.memoInput.value.trim(),
        tags: state.selectedTags.slice()
      };
      const existingIdx = state.savedList.findIndex(x => x.scenario.id === state.scenario.id);
      if (existingIdx >= 0) state.savedList[existingIdx] = entry;
      else state.savedList.unshift(entry);
      persistLists();
      showToast('💾 お題とメモを保存しました！');
    });

    el.btnCopyUrl.addEventListener('click', async () => {
      if (!state.scenario) return;
      const url = window.MKShare.buildShareUrl(state.scenario);
      try {
        await navigator.clipboard.writeText(url);
        showToast('🔗 共有URLをコピーしました！');
      } catch (e) {
        prompt('このURLをコピーしてください:', url);
      }
    });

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

    el.btnDownloadImage.addEventListener('click', async () => {
      if (!state.scenario) return;
      try {
        await window.MKShare.downloadCardImage(state.scenario, el.memoInput.value, state.selectedTags);
        showToast('🖼️ お題カード画像を保存しました！');
      } catch (e) {
        showToast('画像の生成に失敗しました');
      }
    });

    el.btnPostX.addEventListener('click', () => {
      if (!state.scenario) return;
      window.open(window.MKShare.buildXPostUrl(state.scenario, el.memoInput.value, state.selectedTags), '_blank', 'noopener,noreferrer');
    });

    el.btnClearShared.addEventListener('click', () => generateNew(true));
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
        state.savedList.splice(Number(delBtn.dataset.delIdx), 1);
        persistLists();
        renderHistoryDrawer();
        showToast('保存済みから削除しました');
        return;
      }
      const card = e.target.closest('.history-item');
      if (!card) return;
      const list = state.historyTab === 'saved' ? state.savedList : state.recentList;
      const entry = list[Number(card.dataset.loadIdx)];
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

  function init() {
    loadStorage();
    bindEvents();
    updateSavedBadges();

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

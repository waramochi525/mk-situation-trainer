/**
 * マリオカート交流戦 実戦ジレンマ型 状況生成エンジン (v2.0)
 *
 * 設計思想:
 * - 全プレイヤーの戦況を1つの「交流戦実戦アーキタイプ」に沿って整合的に生成
 * - 味方6人: VC連携前提で全味方の表・裏アイテム・コイン帯・役割を順位表に公開
 * - 敵チーム: 基本は非公開。自分の近辺（視界内）の敵のみ、ゲーム仕様上外から見える
 *   表アイテム（visibleTrail === true）だけ目視表示。金キノ・無敵・花系等の見えない
 *   アイテムは「視界内・装備なし」として実戦の読み合いを再現。
 * - 「この局面の論点チェック（開閉式）」を実数値連動で動的生成。
 */
window.MKGenerator = (function () {
  const STYLE_LABELS = {
    front: '前張り',
    semi_front: '準前',
    semi_bag: '準打開',
    bag: '打開',
    route: '道中・打開寄り'
  };

  const TEAM_META_66 = [
    { id: 'self', name: '自チーム', short: '自', color: 'blue' },
    { id: 't2',   name: '敵チーム', short: '敵', color: 'red' }
  ];

  const TEAM_META_64 = [
    { id: 'self', name: '自チーム', short: '青', color: 'blue' },
    { id: 't2',   name: '赤チーム', short: '赤', color: 'red' },
    { id: 't3',   name: '黄チーム', short: '黄', color: 'amber' },
    { id: 't4',   name: '緑チーム', short: '緑', color: 'green' }
  ];

  const INVINCIBLE_ITEMS = new Set(['star', 'bullet_bill', 'boo', 'mega_shroom']);
  const DEFENSE_ITEMS = new Set(['banana', 'triple_banana', 'green_shell', 'triple_green', 'red_shell', 'triple_red', 'super_horn', 'bob_omb', 'feather']);
  const SC_ITEMS = new Set(['mushroom', 'triple_shroom', 'golden_shroom', 'star', 'bullet_bill', 'mega_shroom']);
  const NO_DUP_ITEMS = new Set(['lightning', 'bullet_bill', 'spiny_shell', 'crazy_eight', 'boo', 'kamek', 'star', 'mega_shroom']);

  function rand(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function pickWeighted(entries) {
    const total = entries.reduce((s, e) => s + e[1], 0);
    let r = Math.random() * total;
    for (const [val, weight] of entries) {
      r -= weight;
      if (r <= 0) return val;
    }
    return entries[entries.length - 1][0];
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function getStyleLabel(style) {
    return STYLE_LABELS[style] || '準前';
  }

  /** 実戦アーキタイプ選定 */
  function selectArchetype(params) {
    const { game, format, routeMode, rankFilter, matchFilter, fieldFilter } = params;
    const pool = [];

    const add = (id, w) => pool.push([id, w]);

    if (fieldFilter === 'spiny') {
      add('spiny_yield', 70);
      add('red_care', 15);
      add('clutch_score', 15);
      return pickWeighted(pool);
    }
    if (fieldFilter === 'thunder') {
      add('thunder_carry', 55);
      add('ally_thunder', 35);
      add('final_sc', 10);
      return pickWeighted(pool);
    }
    if (matchFilter === 'clutch') {
      add('clutch_score', 45);
      if (format === '64') add('four_team_border', 30);
      add('final_sc', 15);
      add('red_care', 10);
      return pickWeighted(pool);
    }

    // 順位フィルターに合わせて自然なアーキタイプを重み付け
    if (rankFilter === 'top') {
      add('red_care', 32);
      add('spiny_yield', 26);
      add('final_sc', 20);
      add('clutch_score', 22);
      if (format === '64') add('four_team_border', 18);
    } else if (rankFilter === 'mid') {
      add('front_support', 26);
      add('bag_or_push', 26);
      add('thunder_carry', 22);
      add('final_sc', 16);
      if (format === '64') add('four_team_border', 22);
      if (game === 'mkworld' && routeMode) add('world_intermission', 20);
    } else if (rankFilter === 'bottom') {
      add('thunder_carry', 36);
      add('ally_thunder', 30);
      add('bag_or_push', 18);
      if (game === 'mkworld' && routeMode) add('world_intermission', 22);
      if (format === '64') add('four_team_border', 14);
    } else {
      add('red_care', 16);
      add('spiny_yield', 13);
      add('thunder_carry', 17);
      add('ally_thunder', 13);
      add('bag_or_push', 14);
      add('front_support', 12);
      add('final_sc', 14);
      add('clutch_score', 14);
      if (game === 'mkworld' && routeMode) add('world_intermission', 18);
      if (format === '64') add('four_team_border', 16);
    }

    return pickWeighted(pool);
  }

  /** コース選定（アーキタイプと噛み合わせる） */
  function generateCourse(gameData, routeMode, archetype) {
    if (gameData.id === 'mkworld' && routeMode && (archetype === 'world_intermission' || Math.random() < 0.45)) {
      const candidates = gameData.courses.filter(c => c.next && c.next.length > 0);
      const fromC = pick(candidates);
      const toId = pick(fromC.next);
      const toC = gameData.courses.find(c => c.id === toId) || fromC;
      return {
        id: `${fromC.id}__${toC.id}`,
        name: `${fromC.name} → ${toC.name}`,
        fromName: fromC.name,
        toName: toC.name,
        subLabel: `${fromC.area} → ${toC.area}`,
        style: 'route',
        isRoute: true,
        laps: 1,
        boxes: 3,
        isSection: false
      };
    }

    let pool = gameData.courses;
    if (archetype === 'bag_or_push') {
      const bagCourses = pool.filter(c => c.style === 'bag' || c.style === 'semi_bag');
      if (bagCourses.length) pool = bagCourses;
    } else if (archetype === 'red_care') {
      const frontCourses = pool.filter(c => c.style === 'front' || c.style === 'semi_front');
      if (frontCourses.length) pool = frontCourses;
    }

    const c = pick(pool);
    return {
      id: c.id,
      name: c.name,
      fromName: null,
      toName: c.name,
      subLabel: c.cup ? `${c.cup}カップ` : (c.area || ''),
      style: c.style,
      isRoute: false,
      laps: c.laps || 3,
      boxes: c.boxes || 3,
      isSection: !!c.isSection
    };
  }

  /** レース進行度＆アイテム位置表記（2-3手前 / 3-1直後 等）＋経過秒数 */
  function generateProgress(course, archetype, fieldFilter) {
    const needLate = archetype === 'final_sc' || archetype === 'clutch_score' || archetype === 'world_intermission';
    const needMid = archetype === 'bag_or_push';
    const needAfter30s = needLate || needMid || archetype === 'thunder_carry' || archetype === 'ally_thunder' || archetype === 'spiny_yield' || fieldFilter === 'thunder' || fieldFilter === 'spiny';

    if (course.isRoute) {
      const stages = needLate
        ? [
            { code: '道中終盤', lapLabel: '道中エリア 終盤', detailLabel: '現地入り前ダブル手前（打開合戦直前）', percent: 72, phaseKey: 'late', raceSec: rand(75, 92) },
            { code: '現地1周', lapLabel: '現地1ラップ 序盤', detailLabel: '現地第1アイテム直後（ラストスパート）', percent: 83, phaseKey: 'late', raceSec: rand(92, 108) },
            { code: '現地終盤', lapLabel: '現地1ラップ 終盤', detailLabel: '最終アイテム通過後・ラストSC前', percent: 93, phaseKey: 'final', raceSec: rand(108, 125) }
          ]
        : [
            { code: '道中中盤', lapLabel: '道中エリア 中盤', detailLabel: '道中ダブルアイテム手前（直線・団子）', percent: 50, phaseKey: 'mid', raceSec: rand(48, 68) },
            { code: '道中終盤', lapLabel: '道中エリア 終盤', detailLabel: '現地入り前ダブル手前', percent: 70, phaseKey: 'late', raceSec: rand(72, 90) },
            { code: '現地1周', lapLabel: '現地1ラップ 中盤', detailLabel: '現地アイテム交換ゾーン直前', percent: 86, phaseKey: 'final', raceSec: rand(95, 115) }
          ];
      return pick(stages);
    }

    if (course.isSection) {
      const stages = needLate
        ? [
            { code: 'Sec3-1', lapLabel: 'セクション3 序盤', detailLabel: 'Sec3 第1アイテム手前（3-1手前）', percent: 76, phaseKey: 'late', raceSec: rand(82, 96) },
            { code: 'Sec3-2', lapLabel: 'セクション3 後半', detailLabel: '最終アイテム通過直後・終盤SC前', percent: 91, phaseKey: 'final', raceSec: rand(100, 118) }
          ]
        : [
            { code: 'Sec2-1', lapLabel: 'セクション2 中盤', detailLabel: 'Sec2 アイテム手前（ダブルあり）', percent: 52, phaseKey: 'mid', raceSec: rand(46, 62) },
            { code: 'Sec2-2', lapLabel: 'セクション2 終盤', detailLabel: 'Sec2 最終アイテム直後', percent: 66, phaseKey: 'mid', raceSec: rand(64, 78) },
            { code: 'Sec3-1', lapLabel: 'セクション3 序盤', detailLabel: 'Sec3 第1アイテム手前', percent: 78, phaseKey: 'late', raceSec: rand(82, 96) },
            { code: 'Sec3-2', lapLabel: 'セクション3 後半', detailLabel: '最終アイテム直後・ゴール前', percent: 92, phaseKey: 'final', raceSec: rand(100, 118) }
          ];
      return pick(stages);
    }

    if (course.laps === 7) {
      const lap = needLate ? rand(6, 7) : rand(4, 6);
      const phaseKey = lap <= 4 ? 'mid' : lap === 6 ? 'late' : 'final';
      return {
        code: `Lap${lap}`,
        lapLabel: `${lap}周目 / 7周`,
        detailLabel: pick(['ヘアピン明けダブル手前', 'ホームストレート側アイテム直後', '最終コーナー入口（超混戦）']),
        percent: Math.round((lap / 7) * 94),
        phaseKey,
        raceSec: lap * 15 + rand(0, 10)
      };
    }

    const totalLaps = course.laps || 3;
    const b = course.boxes || 3;
    if (needLate) {
      return pick([
        { code: `${totalLaps}-1手前`, lapLabel: `${totalLaps}周目（ファイナル）序盤`, detailLabel: `${totalLaps}-1 ダブルアイテム手前`, percent: 73, phaseKey: 'late', raceSec: rand(80, 94) },
        { code: `${totalLaps}-2手前`, lapLabel: `${totalLaps}周目（ファイナル）中盤`, detailLabel: `${totalLaps}-2 アイテム手前（SCゾーン付近）`, percent: 84, phaseKey: 'late', raceSec: rand(95, 108) },
        { code: `${totalLaps}-${b}直後`, lapLabel: `${totalLaps}周目（ファイナル）終盤`, detailLabel: `最終アイテム（${totalLaps}-${b}）通過直後・ラストSC前`, percent: 93, phaseKey: 'final', raceSec: rand(108, 124) }
      ]);
    }
    if (needMid) {
      return pick([
        { code: '2-1直後', lapLabel: '2周目 序盤', detailLabel: '2-1 アイテム通過直後（打開/前張り分岐）', percent: 42, phaseKey: 'mid', raceSec: rand(44, 56) },
        { code: '2-2手前', lapLabel: '2周目 中盤', detailLabel: '2-2 ダブルアイテム手前', percent: 54, phaseKey: 'mid', raceSec: rand(56, 68) },
        { code: '2-3手前', lapLabel: '2周目 後半', detailLabel: `2-${b} アイテム手前（サンダーケア区間）`, percent: 65, phaseKey: 'mid', raceSec: rand(68, 80) }
      ]);
    }

    const stages = [
      { code: '2-1手前', lapLabel: '2周目 序盤', detailLabel: '2-1 ダブルアイテム手前', percent: 40, phaseKey: 'mid', raceSec: rand(42, 54) },
      { code: '2-2手前', lapLabel: '2周目 中盤', detailLabel: '2-2 アイテム手前', percent: 53, phaseKey: 'mid', raceSec: rand(55, 68) },
      { code: `2-${b}手前`, lapLabel: '2周目 後半', detailLabel: `2-${b} ダブル手前（3周目入り直前）`, percent: 65, phaseKey: 'mid', raceSec: rand(68, 82) },
      { code: `${totalLaps}-1手前`, lapLabel: `${totalLaps}周目 序盤`, detailLabel: `${totalLaps}-1 アイテム手前`, percent: 75, phaseKey: 'late', raceSec: rand(82, 95) },
      { code: `${totalLaps}-2手前`, lapLabel: `${totalLaps}周目 中盤`, detailLabel: `${totalLaps}-2 アイテム手前（終盤SC前）`, percent: 85, phaseKey: 'late', raceSec: rand(95, 110) },
      { code: `${totalLaps}-${b}直後`, lapLabel: `${totalLaps}周目 終盤`, detailLabel: `最終アイテム（${totalLaps}-${b}）直後・ゴール前`, percent: 94, phaseKey: 'final', raceSec: rand(110, 125) }
    ];
    if (!needAfter30s && Math.random() < 0.14) {
      stages.unshift({ code: `1-${b}手前`, lapLabel: '1周目 後半', detailLabel: `1-${b} アイテム手前（序盤コイン回収）`, percent: 28, phaseKey: 'early', raceSec: rand(24, 34) });
    }
    return pick(stages);
  }

  /**
   * リアルな隊列（チーム配置）と自分の順位を生成
   * 単純シャッフルではなく、交流戦で起きやすい形（上位固め・打開待機・拮抗）を反映
   */
  function generateStandingsSkeleton(formatInfo, archetype, rankFilter) {
    const n = formatInfo.players;
    const teamMetas = formatInfo.teams === 2 ? TEAM_META_66 : TEAM_META_64;

    // チーム配置のベース配列を作成
    const pool = [];
    for (const tm of teamMetas) {
      for (let i = 0; i < formatInfo.teamSize; i++) pool.push(tm.id);
    }
    let order = shuffle(pool);

    // アーキタイプに応じて隊列にリアリティ（構造）を持たせる（配置済み枠はpinnedで保護）
    const pinned = new Set();
    const ensureSelfAt = (rank1Based) => {
      const idx = rank1Based - 1;
      if (idx < 0 || idx >= n || pinned.has(idx)) return;
      if (order[idx] === 'self') { pinned.add(idx); return; }
      const otherSelf = order.findIndex((t, i) => t === 'self' && i !== idx && !pinned.has(i));
      if (otherSelf >= 0) {
        [order[idx], order[otherSelf]] = [order[otherSelf], order[idx]];
        pinned.add(idx);
      }
    };
    const ensureEnemyAt = (rank1Based, specificTeamId) => {
      const idx = rank1Based - 1;
      if (idx < 0 || idx >= n || pinned.has(idx)) return;
      const match = (t) => specificTeamId ? t === specificTeamId : t !== 'self';
      if (match(order[idx])) { pinned.add(idx); return; }
      const other = order.findIndex((t, i) => match(t) && i !== idx && !pinned.has(i));
      if (other >= 0) {
        [order[idx], order[other]] = [order[other], order[idx]];
        pinned.add(idx);
      }
    };

    // 自分の目標順位を決定
    let minR = 1, maxR = n;
    if (rankFilter === 'top') { minR = 1; maxR = n === 12 ? 4 : 6; }
    else if (rankFilter === 'mid') { minR = n === 12 ? 5 : 7; maxR = n === 12 ? 8 : 16; }
    else if (rankFilter === 'bottom') { minR = n === 12 ? 9 : 17; maxR = n; }
    else {
      if (archetype === 'red_care') { minR = 1; maxR = n === 12 ? 3 : 5; }
      else if (archetype === 'spiny_yield') { minR = 1; maxR = 2; }
      // 無敵運搬・回避待ちは最下位(サンダー回し枠)ではなく中下位担当
      else if (archetype === 'thunder_carry') { minR = n === 12 ? 6 : 11; maxR = n === 12 ? 10 : 20; }
      else if (archetype === 'ally_thunder') { minR = n === 12 ? 2 : 4; maxR = n; }
      else if (archetype === 'bag_or_push') { minR = n === 12 ? 5 : 9; maxR = n === 12 ? 8 : 16; }
      else if (archetype === 'front_support') { minR = n === 12 ? 4 : 7; maxR = n === 12 ? 7 : 14; }
      else if (archetype === 'final_sc') { minR = n === 12 ? 2 : 3; maxR = n === 12 ? 7 : 12; }
      else if (archetype === 'world_intermission') { minR = n === 12 ? 4 : 8; maxR = n === 12 ? 10 : 19; }
    }

    const myRank = rand(minR, maxR);
    ensureSelfAt(myRank);

    // アーキタイプ固有の周囲配置
    if (archetype === 'red_care') {
      // 自分のすぐ後ろに必ず敵を配置
      if (myRank < n) ensureEnemyAt(myRank + 1);
      // 味方上位も1人近くに配置して前張り隊列感を作る
      if (myRank === 1) ensureSelfAt(Math.random() < 0.5 ? 3 : 4);
      else if (myRank >= 2) ensureSelfAt(1);
    } else if (archetype === 'spiny_yield') {
      if (myRank === 1) {
        // 2位が味方（自1-2）か敵（自1-敵2）を半々で再現
        if (Math.random() < 0.5) ensureSelfAt(2);
        else ensureEnemyAt(2);
      } else {
        // 自分が2位 → 1位を味方or敵に
        if (Math.random() < 0.55) ensureSelfAt(1);
        else ensureEnemyAt(1);
      }
    } else if (archetype === 'front_support') {
      // 味方が1位と2〜3位を占拠している前張り展開
      ensureSelfAt(1);
      ensureSelfAt(Math.random() < 0.6 ? 2 : 3);
      if (myRank < n) ensureEnemyAt(myRank + 1);
      if (myRank > 1 && myRank - 1 > 3) ensureEnemyAt(myRank - 1);
    } else if (archetype === 'ally_thunder') {
      // 自分か味方下位（最下位付近）に自陣を1人確保
      if (myRank < n - 2) ensureSelfAt(rand(n - 2, n));
    } else if (archetype === 'final_sc') {
      if (myRank < n) ensureEnemyAt(myRank + 1);
      if (myRank > 1) ensureEnemyAt(myRank - 1);
    } else if (archetype === 'four_team_border' && formatInfo.teams === 4) {
      // すぐ前に赤チーム（総合ライバル想定）を配置
      if (myRank > 1) ensureEnemyAt(myRank - 1, 't2');
      if (myRank < n) ensureEnemyAt(myRank + 1, 't3');
    }

    // パック＆ギャップ生成（近辺の敵がちゃんと視界に入るよう調整）
    const rows = order.map((teamId, idx) => {
      const rank = idx + 1;
      let gapBefore = 'none';
      if (idx > 0) {
        // 自分の直前・直後はアーキタイプ上近接させる
        if ((rank === myRank || rank === myRank + 1) && (archetype === 'red_care' || archetype === 'spiny_yield' || archetype === 'final_sc' || archetype === 'front_support')) {
          gapBefore = 'tight';
        } else {
          const r = Math.random();
          gapBefore = r < 0.22 ? 'gap' : r < 0.72 ? 'tight' : 'normal';
        }
      }
      return {
        rank,
        teamId,
        isMe: rank === myRank,
        points: formatInfo.points[idx],
        gapBefore
      };
    });

    return { rows, myRank };
  }

  /** 単一プレイヤーのアイテム抽選（8DX/World仕様準拠） */
  function rollItemsForRank(gameData, formatInfo, rank, distanceTier, phaseKey, forcedFront, forcedBack) {
    const pool = gameData.id === 'mk8dx'
      ? gameData.getItemPool(rank, distanceTier)
      : gameData.getItemPool(rank, formatInfo.players, distanceTier);

    let front = forcedFront || pickWeighted(pool);
    if (phaseKey === 'early' && front === 'lightning') front = 'star';

    let back = forcedBack;
    if (back && gameData.id === 'mk8dx' && rank === 1 && front === 'coin' && back === 'coin') {
      back = 'banana';
    }
    if (!back) {
      const filtered = pool.filter(([id]) => {
        if (id === front && NO_DUP_ITEMS.has(id)) return false;
        if (gameData.id === 'mk8dx' && rank === 1 && front === 'coin' && id === 'coin') return false;
        if (phaseKey === 'early' && id === 'lightning') return false;
        // 同じアイテム2連発を減らして状況の面白さを高める
        if (id === front && Math.random() < 0.65) return false;
        return true;
      });
      back = pickWeighted(filtered.length ? filtered : pool);
    }
    return { front, back };
  }

  /**
   * 視界判定（自分の近辺にいる敵かどうか）
   * 間に 'gap' がなく、順位差±2以内の敵を「近辺（視界内）」とする
   */
  function computeInSightSet(rows, myRank) {
    const inSight = new Set();
    const myIdx = myRank - 1;
    // 前方探索（最大2つ前まで、gapが挟まったら視界外）
    for (let step = 1; step <= 2; step++) {
      const idx = myIdx - step;
      if (idx < 0) break;
      // idx+1 の gapBefore が 'gap' ならそこで大きく離れている
      if (rows[idx + 1].gapBefore === 'gap') break;
      inSight.add(rows[idx].rank);
    }
    // 後方探索（最大2つ後ろまで、gapが挟まったら視界外）
    for (let step = 1; step <= 2; step++) {
      const idx = myIdx + step;
      if (idx >= rows.length) break;
      if (rows[idx].gapBefore === 'gap') break;
      inSight.add(rows[idx].rank);
    }
    return inSight;
  }

  /** 最下位サンダー回しゾーン判定（12人戦: 12位 / 24人戦: 23〜24位） */
  function isLastZone(rank, totalPlayers) {
    return totalPlayers === 12 ? rank === 12 : rank >= totalPlayers - 1;
  }

  /** 先にサンダーの基本時間帯を決定（最下位のサンダー回し挙動と完全整合させる） */
  function decideThunderWindow(progress, archetype, fieldFilter) {
    if (archetype === 'ally_thunder') return 'danger';
    if (progress.phaseKey === 'early') return 'early';
    if (archetype === 'thunder_carry' || fieldFilter === 'thunder') {
      return pickWeighted([['danger', 75], ['warn', 25]]);
    }
    return pickWeighted([['safe', 28], ['warn', 36], ['danger', 36]]);
  }

  /** 味方の役割/状況ラベルをアイテムと順位から自動決定 */
  function deriveAllyTag(rank, totalPlayers, front, back, coins, maxCoins, canHuntThunder) {
    if (front === 'lightning' || back === 'lightning') return '⚡サンダー';
    if (front === 'spiny_shell' || back === 'spiny_shell') return '🔵トゲ持';
    if (canHuntThunder && isLastZone(rank, totalPlayers)) return 'サンダー狙い';
    const hasInv = INVINCIBLE_ITEMS.has(front) || INVINCIBLE_ITEMS.has(back);
    if (hasInv && rank <= Math.ceil(totalPlayers * 0.55)) return '運搬中';
    if (hasInv) return '回避あり';
    if (rank <= 3) {
      if (front === 'super_horn' || back === 'super_horn') return 'クラあり';
      const hasDef = DEFENSE_ITEMS.has(front) || DEFENSE_ITEMS.has(back);
      if (!hasDef) return '防御なし';
      if (coins >= maxCoins - 2) return 'コイン満';
      return '前張り';
    }
    if (SC_ITEMS.has(front) || SC_ITEMS.has(back)) return 'SC可';
    if (rank >= totalPlayers - 3) return '打開中';
    return '';
  }

  /** 全員のアイテム・視界情報・自分の状態を整合的に構築 */
  function populatePlayersAndSight(gameData, formatInfo, rows, myRank, progress, archetype, thunderWindow) {
    const n = formatInfo.players;
    const maxCoins = gameData.maxCoins;
    const inSightSet = computeInSightSet(rows, myRank);
    const isWorld = gameData.id === 'mkworld';
    // サンダー出現可能＆引き直す余裕がある時間帯（最下位は無敵保持せずサンダー回しする）
    const canHuntThunder = (thunderWindow === 'warn' || thunderWindow === 'danger') && progress.phaseKey !== 'final';

    // 自分の距離ティア推定
    const myRatio = (myRank - 1) / Math.max(1, n - 1);
    const myDistTier = myRank === 1 ? 'front' : myRatio <= 0.25 ? 'close' : myRatio <= 0.65 ? 'mid' : 'far';

    // アーキタイプに応じた「自分の表・裏アイテム」の自然な制約
    let myForcedFront = null;
    let myForcedBack = null;
    let thunderHolderRank = null; // 味方or自分のサンダー保持者（1レース重複防止）

    if (archetype === 'red_care') {
      myForcedFront = myRank === 1
        ? pick(['banana', 'green_shell'])
        : pick(['banana', 'green_shell', 'red_shell']);
      myForcedBack = myRank === 1
        ? pick(isWorld ? ['coin', 'feather', 'question_blk', 'banana', 'super_horn'] : ['coin', 'banana', 'green_shell', 'super_horn'])
        : pick(isWorld ? ['coin', 'mushroom', 'feather', 'coin_shell', 'banana'] : ['coin', 'mushroom', 'banana', 'super_horn']);
    } else if (archetype === 'spiny_yield') {
      if (myRank === 1) {
        // 1位では通常キノコは出ない（1位テーブル準拠）
        myForcedFront = pick(['banana', 'green_shell', 'coin']);
        myForcedBack = pick(isWorld ? ['coin', 'banana', 'green_shell', 'feather', 'question_blk'] : ['coin', 'banana', 'green_shell']);
      } else {
        myForcedFront = pick(['red_shell', 'mushroom', 'green_shell']);
        myForcedBack = pick(['banana', 'mushroom', 'triple_shroom', 'red_shell']);
      }
    } else if (archetype === 'thunder_carry') {
      myForcedFront = pick(isWorld ? ['triple_shroom', 'mushroom', 'boomerang', 'hammer', 'mega_shroom'] : ['triple_shroom', 'mushroom', 'boomerang', 'red_shell']);
      myForcedBack = pick(isWorld ? ['star', 'bullet_bill', 'boo', 'mega_shroom'] : ['star', 'bullet_bill', 'boo']);
    } else if (archetype === 'ally_thunder') {
      // 自分が下位なら自分がサンダー持ち、自分が中上位なら味方最下位にサンダーを持たせる
      if (myRank >= n - 2) {
        myForcedFront = 'lightning';
        myForcedBack = pick(isWorld ? ['golden_shroom', 'triple_shroom', 'mega_shroom'] : ['golden_shroom', 'triple_shroom', 'star']);
        thunderHolderRank = myRank;
      } else {
        const lowestAlly = rows.slice().reverse().find(r => r.teamId === 'self' && !r.isMe);
        if (lowestAlly) thunderHolderRank = lowestAlly.rank;
      }
    } else if (archetype === 'bag_or_push') {
      myForcedFront = pick(isWorld ? ['green_shell', 'banana', 'coin_shell', 'fire_flower', 'ice_flower'] : ['green_shell', 'banana', 'fire_flower', 'blooper']);
      myForcedBack = pick(['mushroom', 'coin', 'banana', 'green_shell']);
    } else if (archetype === 'front_support') {
      myForcedFront = pick(isWorld ? ['red_shell', 'triple_red', 'boomerang', 'hammer', 'bob_omb'] : ['red_shell', 'triple_red', 'boomerang', 'bob_omb', 'fire_flower']);
      myForcedBack = pick(['mushroom', 'triple_shroom', 'banana', 'star', 'green_shell']);
    } else if (archetype === 'final_sc') {
      myForcedFront = pick(['banana', 'green_shell', 'red_shell']);
      myForcedBack = pick(isWorld ? ['mushroom', 'triple_shroom', 'golden_shroom', 'mega_shroom'] : ['mushroom', 'triple_shroom', 'golden_shroom']);
    } else if (archetype === 'world_intermission') {
      myForcedFront = pick(['triple_shroom', 'mega_shroom', 'boomerang', 'hammer', 'golden_shroom']);
      myForcedBack = pick(['star', 'bullet_bill', 'golden_shroom', 'triple_shroom', 'mega_shroom']);
    }

    // 自分が最下位サンダー回しゾーン＆サンダー可能時間帯＆まだサンダー未所持の場合、
    // 無敵を抱えて居座る不自然な配牌を避け「サンダー引きに行く」or「サンダー引いた」構成にする
    if (canHuntThunder && isLastZone(myRank, n) && thunderHolderRank !== myRank) {
      if (Math.random() < 0.35) {
        myForcedFront = 'lightning';
        myForcedBack = pick(['golden_shroom', 'triple_shroom']);
        thunderHolderRank = myRank;
      } else {
        myForcedFront = pick(['golden_shroom', 'triple_shroom']);
        myForcedBack = myForcedFront === 'golden_shroom' ? 'triple_shroom' : 'golden_shroom';
      }
    }

    let myCoins;
    if (archetype === 'bag_or_push') myCoins = rand(2, Math.round(maxCoins * 0.45));
    else if (progress.phaseKey === 'early') myCoins = rand(3, Math.round(maxCoins * 0.6));
    else if (myRank <= 3) myCoins = rand(Math.round(maxCoins * 0.65), maxCoins);
    else myCoins = rand(Math.round(maxCoins * 0.35), maxCoins);

    // 1位の場合は常に1位テーブルに実在するアイテムのみに制限（赤・キノコ・攻撃花等の不自然な配牌を完全防止）
    if (myRank === 1) {
      const valid1st = new Set(isWorld
        ? ['coin', 'banana', 'green_shell', 'question_blk', 'super_horn', 'feather', 'bob_omb']
        : ['coin', 'banana', 'green_shell', 'super_horn', 'bob_omb']);
      if (myForcedFront && !valid1st.has(myForcedFront)) myForcedFront = null;
      if (myForcedBack && !valid1st.has(myForcedBack)) myForcedBack = null;
    }

    // 自分のアイテム確定
    const myItems = rollItemsForRank(gameData, formatInfo, myRank, myDistTier, progress.phaseKey, myForcedFront, myForcedBack);
    if (myItems.front === 'lightning' || myItems.back === 'lightning') {
      thunderHolderRank = myRank;
    }

    // 味方・敵の全員分を構築
    let allyInvincibleCount = (INVINCIBLE_ITEMS.has(myItems.front) || INVINCIBLE_ITEMS.has(myItems.back)) ? 1 : 0;
    let seenEnemyThreats = []; // 論点チェックや視界要約用

    const standings = rows.map(row => {
      const ratio = (row.rank - 1) / Math.max(1, n - 1);
      const dTier = row.rank === 1 ? 'front' : ratio <= 0.25 ? 'close' : ratio <= 0.65 ? 'mid' : 'far';
      const inLastZone = isLastZone(row.rank, n);

      if (row.isMe) {
        return {
          ...row,
          inSight: true,
          allyInfo: {
            front: myItems.front,
            back: myItems.back,
            coins: myCoins,
            tag: deriveAllyTag(row.rank, n, myItems.front, myItems.back, myCoins, maxCoins, canHuntThunder && !thunderHolderRank)
          },
          enemySight: null
        };
      }

      if (row.teamId === 'self') {
        // 味方（VC連携で全味方の表・裏が分かる）
        let fFront = null, fBack = null;
        if (thunderHolderRank === row.rank) {
          fFront = 'lightning';
          fBack = pick(['golden_shroom', 'triple_shroom']);
        } else if (canHuntThunder && inLastZone && !thunderHolderRank) {
          // 最下位味方は無敵保持して居座らずサンダーを引きに行っている（吐きながら割り直し中）
          fFront = pick(['golden_shroom', 'triple_shroom']);
          fBack = fFront === 'golden_shroom' ? 'triple_shroom' : 'golden_shroom';
        } else if (archetype === 'ally_thunder' && row.rank >= Math.ceil(n * 0.45) && !inLastZone && allyInvincibleCount < 2) {
          fFront = pick(['triple_shroom', 'mushroom', 'red_shell']);
          fBack = pick(['star', 'bullet_bill', 'boo']);
        }

        const it = rollItemsForRank(gameData, formatInfo, row.rank, dTier, progress.phaseKey, fFront, fBack);
        // 既にサンダー保持者がいるなら重複させない
        if (thunderHolderRank && thunderHolderRank !== row.rank) {
          if (it.front === 'lightning') it.front = 'golden_shroom';
          if (it.back === 'lightning') it.back = 'triple_shroom';
        }
        // サンダー可能時間帯の最下位味方が無敵保持になるのを防ぐ
        if (canHuntThunder && inLastZone && thunderHolderRank !== row.rank) {
          if (INVINCIBLE_ITEMS.has(it.front)) it.front = 'golden_shroom';
          if (INVINCIBLE_ITEMS.has(it.back)) it.back = 'triple_shroom';
        }

        if (INVINCIBLE_ITEMS.has(it.front) || INVINCIBLE_ITEMS.has(it.back)) allyInvincibleCount++;
        const aCoins = row.rank <= 3 ? rand(Math.round(maxCoins * 0.6), maxCoins) : rand(Math.round(maxCoins * 0.25), maxCoins);

        return {
          ...row,
          inSight: inSightSet.has(row.rank),
          allyInfo: {
            front: it.front,
            back: it.back,
            coins: aCoins,
            tag: deriveAllyTag(row.rank, n, it.front, it.back, aCoins, maxCoins, canHuntThunder && !thunderHolderRank)
          },
          enemySight: null
        };
      }

      // === 敵チーム（非公開が原則！近辺にいる敵の目視可能な表アイテムのみ見える）===
      const isNear = inSightSet.has(row.rank);
      let enemySight = { type: 'hidden', item: null, note: null };

      if (isNear) {
        let forcedEnemyFront = null;
        if (archetype === 'red_care' && row.rank === myRank + 1) {
          forcedEnemyFront = Math.random() < 0.7 ? 'red_shell' : 'triple_red';
        } else if (canHuntThunder && inLastZone) {
          // 最下位の敵は無敵保持ではなくサンダーを引きに行っている（金キノ/キノ3/サンダー狙い）
          forcedEnemyFront = pick(['golden_shroom', 'triple_shroom', 'lightning']);
        }
        const eItems = rollItemsForRank(gameData, formatInfo, row.rank, dTier, progress.phaseKey, forcedEnemyFront, null);
        const frontMeta = gameData.items[eItems.front];

        // 最下位の敵がサンダー時間帯にミラ8等で居座らないよう補正
        const canTrail = frontMeta && frontMeta.visibleTrail && !(canHuntThunder && inLastZone && eItems.front === 'crazy_eight');
        const isTrailing = canTrail && (isWorld || forcedEnemyFront || Math.random() < 0.85);

        if (isTrailing) {
          enemySight = { type: 'visible_item', item: eItems.front, note: null };
          seenEnemyThreats.push({ rank: row.rank, teamId: row.teamId, item: eItems.front, isBehind: row.rank > myRank });
        } else {
          // 視界内だが外から見える装備がない（最下位ならサンダー狙い/金キノ、中上位ならキノコ/無敵/花系等）
          enemySight = { type: 'no_trail', item: null, note: null };
        }
      } else {
        // 視界外の敵：アイテムは一切不明！実戦のミニマップ観察のみ稀に付与
        if (inLastZone && canHuntThunder && !thunderHolderRank && Math.random() < 0.45) {
          // 最下位の敵はサンダーを引きに行っている（無敵保持・無敵発動は絶対に付かない）
          enemySight = { type: 'map_hint', item: null, note: pick(['マップ: サンダー回し', 'マップ: 減速割り']) };
        } else if (row.rank >= n - 2 && !inLastZone && progress.phaseKey !== 'early' && Math.random() < 0.2) {
          enemySight = { type: 'map_hint', item: null, note: 'マップ: 減速割り' };
        } else if (row.rank >= Math.ceil(n * 0.55) && !inLastZone && progress.phaseKey !== 'early' && Math.random() < 0.08) {
          // スター・キラー発動中が確認されるのは上がり始めた中下位のみ（最下位は除外）
          enemySight = { type: 'map_hint', item: null, note: pick(['キラー走行中', 'スター発動確認']) };
        }
      }

      return {
        ...row,
        inSight: isNear,
        allyInfo: null,
        enemySight
      };
    });

    const frontMeta = gameData.items[myItems.front];
    const player = {
      frontItem: myItems.front,
      backItem: myItems.back,
      coins: myCoins,
      maxCoins,
      autoTrail: isWorld && !!(frontMeta && frontMeta.autoTrail)
    };

    return { standings, player, thunderHolderRank, seenEnemyThreats, canHuntThunder };
  }

  /** 距離感生成 */
  function generateDistance(myRank, totalPlayers, standings, progress) {
    const ratio = (myRank - 1) / Math.max(1, totalPlayers - 1);
    const me = standings[myRank - 1];
    const next = standings[myRank] || null;
    const tightF = me.gapBefore === 'tight';
    const tightB = next && next.gapBefore === 'tight';

    let tier = 'close';
    let gapToFirst = '';
    let packState = '';

    if (myRank === 1) {
      tier = 'front';
      const lead = tightB ? (0.3 + Math.random() * 0.7).toFixed(1) : (1.2 + Math.random() * 2.2).toFixed(1);
      gapToFirst = `1位走行中（2位と+${lead}秒）`;
      packState = tightB ? `2位（${next.teamId === 'self' ? '味方' : '敵'}）がすぐ背後` : '2位と距離あり（単独逃げ）';
    } else {
      const sec = Math.max(0.3, ratio * (progress.phaseKey === 'early' ? 3.0 : 5.8) + (Math.random() - 0.35) * 1.4);
      const secStr = sec.toFixed(1);
      tier = sec < 1.8 ? 'close' : sec < 3.8 ? 'mid' : 'far';
      gapToFirst = `1位と -${secStr}秒`;

      if (tightF && tightB) packState = '前後0.4秒以内の混戦パック';
      else if (tightF) packState = `直前(${myRank - 1}位)と0.3秒差`;
      else if (tightB) packState = `直後(${myRank + 1}位)がすぐ背後`;
      else packState = '前後1秒以上の空きあり';
    }

    return { tier, gapToFirst, packState };
  }

  /** 試合スコア生成（厳密に総得点整合） */
  function generateMatch(formatInfo, standings, matchFilter, archetype) {
    let raceNum;
    if (matchFilter === 'early') raceNum = rand(1, 4);
    else if (matchFilter === 'mid') raceNum = rand(5, 9);
    else if (matchFilter === 'clutch' || archetype === 'clutch_score') raceNum = rand(11, 12);
    else if (archetype === 'four_team_border') raceNum = rand(8, 12);
    else raceNum = rand(2, 12);

    const remainingRaces = 12 - raceNum + 1;
    const completedRaces = raceNum - 1;
    const totalPrevPts = completedRaces * formatInfo.totalRacePoints;

    const teamMetas = formatInfo.teams === 2 ? TEAM_META_66 : TEAM_META_64;
    const liveScores = {};
    teamMetas.forEach(t => { liveScores[t.id] = 0; });
    standings.forEach(s => { liveScores[s.teamId] += s.points; });

    const prevScores = {};
    if (completedRaces === 0) {
      teamMetas.forEach(t => { prevScores[t.id] = 0; });
    } else if (formatInfo.teams === 2) {
      const avg = totalPrevPts / 2;
      const maxSwing = (matchFilter === 'clutch' || archetype === 'clutch_score')
        ? Math.min(18, completedRaces * 6)
        : Math.min(72, completedRaces * 12);
      const halfDiff = rand(-maxSwing, maxSwing);
      prevScores.self = Math.round(avg + halfDiff);
      prevScores.t2 = totalPrevPts - prevScores.self;
    } else {
      const avg = totalPrevPts / 4;
      const spread = (matchFilter === 'clutch' || archetype === 'clutch_score' || archetype === 'four_team_border')
        ? Math.min(18, completedRaces * 5)
        : Math.min(54, completedRaces * 9);
      let raw = teamMetas.map(() => Math.max(0, Math.round(avg + rand(-spread, spread))));
      if (archetype === 'four_team_border') {
        // 赤チーム(t2)を接戦ライバルに寄せる
        raw[1] = raw[0] + rand(-10, 14);
      }
      const sumRaw = raw.reduce((a, b) => a + b, 0) || 1;
      let scaled = raw.map(v => Math.round((v / sumRaw) * totalPrevPts));
      scaled[0] += totalPrevPts - scaled.reduce((a, b) => a + b, 0);
      teamMetas.forEach((t, i) => { prevScores[t.id] = scaled[i]; });
    }

    const teams = teamMetas.map(t => ({
      ...t,
      prevScore: prevScores[t.id],
      liveRaceScore: liveScores[t.id]
    }));

    let situationTag = '中盤戦';
    if (raceNum === 1) situationTag = '開幕 1R';
    else if (formatInfo.teams === 2) {
      const diff = teams[0].prevScore - teams[1].prevScore;
      if (raceNum === 12) situationTag = Math.abs(diff) <= 20 ? '最終12R 超接戦' : diff > 20 ? '最終12R 勝ち切り' : '最終12R 逆転勝負';
      else if (raceNum >= 10) situationTag = Math.abs(diff) <= 24 ? '終盤 接戦' : diff > 24 ? '終盤 リード維持' : '終盤 追い上げ';
      else if (raceNum <= 4) situationTag = '序盤戦';
      else situationTag = diff >= 30 ? '優勢（安定重視）' : diff <= -30 ? '劣勢（リスク勝負）' : '中盤 拮抗';
    } else {
      const sorted = teams.slice().sort((a, b) => b.prevScore - a.prevScore);
      const myPos = sorted.findIndex(t => t.id === 'self') + 1;
      const topGap = sorted[0].prevScore - teams[0].prevScore;
      if (raceNum === 12) situationTag = myPos === 1 ? '最終12R 首位防衛' : topGap <= 20 ? '最終12R 優勝圏内' : `最終12R 現在${myPos}位`;
      else if (raceNum >= 10) situationTag = myPos === 1 ? '終盤 総合1位' : `終盤 ${myPos}位（首位-${topGap}）`;
      else situationTag = `現在 総合${myPos}位`;
    }

    return { raceNum, totalRaces: 12, remainingRaces, teams, situationTag };
  }

  /** 場の状況（サンダー・トゲゾー・リアル短縮VCコール）＋「論点チェック」生成 */
  function generateFieldAndPoints(gameData, formatInfo, course, standings, myRank, player, progress, match, archetype, thunderHolderRank, seenEnemyThreats, fieldFilter, thunderWindow, canHuntThunder) {
    const isWorld = gameData.id === 'mkworld';
    const n = formatInfo.players;
    const hasSpiny = player.frontItem === 'spiny_shell' || player.backItem === 'spiny_shell';
    const allySpiny = standings.find(s => s.teamId === 'self' && !s.isMe && (s.allyInfo.front === 'spiny_shell' || s.allyInfo.back === 'spiny_shell'));
    const enemyInLast = standings.find(s => s.teamId !== 'self' && isLastZone(s.rank, n));
    const allyHunter = standings.find(s => s.teamId === 'self' && !s.isMe && s.allyInfo && s.allyInfo.tag === 'サンダー狙い');

    // --- サンダー状況（先に決めた thunderWindow と完全整合）---
    let thunder;
    if (thunderHolderRank === myRank) {
      thunder = {
        level: 'danger',
        label: '自分がサンダー所持！',
        elapsedText: isWorld
          ? `経過${progress.raceSec}秒 / 自分より上位全員に落下（味方とカウント連携）`
          : `経過${progress.raceSec}秒 / 自分以外全員に落下（味方の回避タイミング確認）`,
        gaugePercent: 100
      };
    } else if (thunderHolderRank) {
      thunder = {
        level: 'danger',
        label: `味方(${thunderHolderRank}位)がサンダー所持`,
        elapsedText: isWorld
          ? `味方${thunderHolderRank}位より前に落下 / 回避合わせ＆吐き判断`
          : `味方${thunderHolderRank}位以外全員に落下 / 回避合わせ＆吐き判断`,
        gaugePercent: 100
      };
    } else if (thunderWindow === 'early') {
      thunder = {
        level: 'early',
        label: '解禁前〜解禁直後',
        elapsedText: `レース経過 約${progress.raceSec}秒（30秒解禁ライン付近）`,
        gaugePercent: 22
      };
    } else if (thunderWindow === 'safe') {
      const ago = rand(6, 20);
      thunder = {
        level: 'safe',
        label: `${ago}秒前に発生済み`,
        elapsedText: isWorld
          ? `新規出現クール中（※ワールドは最大3本ストック可のため2本目警戒は微残）`
          : `30秒クールタイム中（あと約${30 - ago}秒は新規出現なし）`,
        gaugePercent: Math.round((ago / 45) * 100)
      };
    } else if (thunderWindow === 'warn') {
      const ago = rand(32, 44);
      thunder = {
        level: 'warn',
        label: `未発生 ${ago}秒経過`,
        elapsedText: enemyInLast
          ? `敵(${enemyInLast.rank}位)が最下位でサンダー引きに行っている時間帯（無敵温存を意識）`
          : `下位ボックスから出始めている時間帯（最下位サンダー回し進行中）`,
        gaugePercent: 72
      };
    } else {
      const ago = rand(48, Math.max(54, Math.min(78, progress.raceSec)));
      thunder = {
        level: 'danger',
        label: `超高警戒（${ago}秒未発生）`,
        elapsedText: enemyInLast
          ? `敵(${enemyInLast.rank}位)がサンダー回し中・既に保持の可能性高（${progress.code}ケア必須）`
          : `敵下位が既に抱えている可能性高（${progress.code}での回避・ケア必須）`,
        gaugePercent: 96
      };
    }

    // --- トゲゾー状況 ---
    let spiny;
    const leader = standings[0];
    if (hasSpiny) {
      spiny = { level: 'held', label: '自分がトゲ所持', detail: `現在1位は${leader.teamId === 'self' ? '味方' : '敵'}。投げるか温存か判断` };
    } else if (allySpiny) {
      spiny = { level: 'held', label: `味方(${allySpiny.rank}位)がトゲ所持`, detail: `現在1位は${leader.teamId === 'self' ? '味方' : '敵'}。発射タイミングをVC連携` };
    } else if (archetype === 'spiny_yield' || fieldFilter === 'spiny') {
      spiny = {
        level: 'active',
        label: 'トゲゾー飛来中！',
        detail: leader.isMe
          ? `1位（自分）へ飛来中！2位は${standings[1].teamId === 'self' ? '味方' : '敵'}（近接）`
          : `1位（${leader.teamId === 'self' ? '味方' : '敵'}）へ飛来中！爆風巻き込み＆順位交代に注意`
      };
    } else if (progress.phaseKey === 'early') {
      spiny = { level: 'none', label: '発生なし', detail: '序盤のため未確認' };
    } else {
      const sType = pickWeighted([['none', 62], ['recent', 22], ['active', 16]]);
      if (sType === 'none') spiny = { level: 'none', label: '未発生', detail: '中下位からの出現警戒のみ' };
      else if (sType === 'recent') spiny = { level: 'recent', label: '直前着弾済み', detail: '約15秒前に1位着弾（連続飛来リスク低）' };
      else spiny = {
        level: 'active',
        label: 'トゲゾー飛来中！',
        detail: `1位（${leader.isMe ? '自分' : leader.teamId === 'self' ? '味方' : '敵'}）へ飛来中`
      };
    }

    // --- リアルな短縮VCコール（順位表の全味方データと100%完全同期！）---
    const calls = [];
    const getShort = (id) => (gameData.items[id] ? gameData.items[id].short : id);
    const allies = standings.filter(s => s.teamId === 'self' && !s.isMe);

    // 1. サンダー所持者のコール（最優先）
    if (thunderHolderRank && thunderHolderRank !== myRank) {
      calls.push({
        speaker: 'ally',
        rank: thunderHolderRank,
        text: `「サンダー自前あり！${progress.code}で撃つ？回避持ちタイミング合わせて」`
      });
    } else if (thunderHolderRank === myRank) {
      const invAlly = allies.find(a => INVINCIBLE_ITEMS.has(a.allyInfo.front) || INVINCIBLE_ITEMS.has(a.allyInfo.back));
      if (invAlly) {
        calls.push({
          speaker: 'ally',
          rank: invAlly.rank,
          text: `「${getShort(invAlly.allyInfo.front)}/${getShort(invAlly.allyInfo.back)}持ち、カウントくれたら回避合わせられるよ」`
        });
      }
    }

    // 2. 1〜2位味方の簡潔コール
    const frontAlly = allies.find(a => a.rank <= 2);
    if (frontAlly && calls.length < 3) {
      const fi = frontAlly.allyInfo;
      if (spiny.level === 'active' && frontAlly.rank === 1) {
        const hasHornOrShroom = fi.front === 'super_horn' || fi.back === 'super_horn' || fi.front === 'mushroom' || fi.back === 'mushroom';
        calls.push({
          speaker: 'ally',
          rank: 1,
          text: hasHornOrShroom
            ? `「1位トゲ来てるけど${getShort(fi.front)}/${getShort(fi.back)}で回避いける！」`
            : `「1位トゲ飛来中、回避なし！2位(${standings[1].isMe ? '自分' : standings[1].teamId === 'self' ? '味方' : '敵'})に譲るかそのまま受けるか」`
        });
      } else {
        calls.push({
          speaker: 'ally',
          rank: frontAlly.rank,
          text: `「${frontAlly.rank}位、${getShort(fi.front)}/${getShort(fi.back)}・コイン${fi.coins}枚${!DEFENSE_ITEMS.has(fi.front) && !DEFENSE_ITEMS.has(fi.back) ? '（防御切れ！）' : ''}」`
        });
      }
    }

    // 3. 最下位サンダー回し味方 or 回避持ち味方のコール
    if (allyHunter && calls.length < 3) {
      calls.push({
        speaker: 'ally',
        rank: allyHunter.rank,
        text: `「${allyHunter.rank}位回し中、まだサンダー引けてない（次ダブルで引きに行く）」`
      });
    }
    const invAlly = allies.find(a => a.rank !== thunderHolderRank && a.rank > 2 && !isLastZone(a.rank, n) && (INVINCIBLE_ITEMS.has(a.allyInfo.front) || INVINCIBLE_ITEMS.has(a.allyInfo.back)));
    if (invAlly && calls.length < 3) {
      const ii = invAlly.allyInfo;
      calls.push({
        speaker: 'ally',
        rank: invAlly.rank,
        text: `「${invAlly.rank}位 ${getShort(ii.front)}/${getShort(ii.back)}運搬中${thunder.level === 'danger' ? '、サンダーケアで温存してる' : ''}」`
      });
    }

    // 4. 自分の目視情報（近辺の敵の見えている表アイテム / 装備なし情報）
    const nearEnemies = standings.filter(s => s.teamId !== 'self' && s.inSight);
    if (nearEnemies.length > 0 && calls.length < 3) {
      const target = nearEnemies.find(e => e.enemySight.type === 'visible_item') || nearEnemies[0];
      const posWord = target.rank < myRank ? `前(${target.rank}位)` : `後ろ(${target.rank}位)`;
      const tName = formatInfo.teams === 4 ? match.teams.find(t => t.id === target.teamId).name : '敵';
      if (target.enemySight.type === 'visible_item') {
        calls.push({
          speaker: 'sight',
          rank: target.rank,
          text: `${posWord}の${tName}に【${gameData.items[target.enemySight.item].name}】を目視確認（※裏は不明）`
        });
      } else {
        calls.push({
          speaker: 'sight',
          rank: target.rank,
          text: `${posWord}の${tName}は外から見える装備なし（加速・無敵・花系等の可能性あり）`
        });
      }
    }

    // --- 💡 この局面の論点チェック（思考後に開くチェックリスト・実数値連動）---
    const checkpoints = [];

    // 観点1：点差とリスク許容度
    if (formatInfo.teams === 2) {
      const a = match.teams[0], b = match.teams[1];
      const prevDiff = a.prevScore - b.prevScore;
      const raceDiff = a.liveRaceScore - b.liveRaceScore;
      const projDiff = prevDiff + raceDiff;
      if (match.raceNum >= 11) {
        checkpoints.push(`【点差計算】現在累計 ${prevDiff >= 0 ? '+' : ''}${prevDiff}、今R暫定 ${raceDiff >= 0 ? '+' : ''}${raceDiff}（このまま終了でトータル ${projDiff >= 0 ? '+' : ''}${projDiff}）。攻めるべきか、被弾ゼロで現在順位を死守すべきか？`);
      } else {
        checkpoints.push(`【チーム配置＆点差】今R暫定 ${a.liveRaceScore}-${b.liveRaceScore}（${raceDiff >= 0 ? '+' : ''}${raceDiff}）。上位固めを守るのか、打開組の上がりを待って爆発させるのか役割を整理。`);
      }
    } else {
      const sorted = match.teams.slice().sort((x, y) => y.prevScore - x.prevScore);
      const myPos = sorted.findIndex(t => t.id === 'self') + 1;
      const leaderTeam = sorted[0];
      const borderTeam = sorted[1];
      checkpoints.push(`【64・4チーム点差】自チーム現在総合${myPos}位（首位${leaderTeam.name} ${leaderTeam.prevScore}pt / 2位${borderTeam.name} ${borderTeam.prevScore}pt）。優先して妨害すべきチームと、無駄撃ちを避けるべき相手を確認。`);
    }

    // 観点2：サンダー＆トゲ＆アイテム管理
    if (thunderHolderRank === myRank) {
      checkpoints.push(`【サンダー発射判断】味方の回避持ち・上位の防御状況を確認。${isWorld ? 'ワールド仕様で自分より前のみ落下＋復帰が早めなため、敵のボックス直後や味方の無敵合わせを狙えるか？' : '味方の無敵回避カウントを合わせ、敵のダブル直後やグライダー・SC地点で刺せるか？'}`);
    } else if (thunder.level === 'danger') {
      const enemyLastNote = enemyInLast ? `敵(${enemyInLast.rank}位)が最下位でサンダーを引きに行っている状況。` : '';
      checkpoints.push(`【サンダーケア】${thunder.label}。${enemyLastNote}${INVINCIBLE_ITEMS.has(player.frontItem) || INVINCIBLE_ITEMS.has(player.backItem) ? '手持ち無敵をいつ吐いて回避を狙うか（温存して裏交換するか）？' : '無敵なしのため、被弾前提で先にアイテムを消化・交換しておくか？'}`);
    } else if (spiny.level === 'active') {
      checkpoints.push(`【トゲゾー処理】飛来中のトゲで1位が被弾する前提で、2位との距離・巻き込み回避・ブレーキ譲りの是非を判断。`);
    } else {
      checkpoints.push(`【アイテム＆コース特性】${course.name}（${getStyleLabel(course.style)}）の${progress.code}。表「${gameData.items[player.frontItem].short}」・裏「${gameData.items[player.backItem].short}」を今のボックスで回すか温存するか？`);
    }

    // 観点3：視界内の敵＆コイン
    const visibleThreat = seenEnemyThreats[0];
    if (visibleThreat) {
      checkpoints.push(`【視界内の敵ケア】${visibleThreat.isBehind ? '背後' : '前方'}(${visibleThreat.rank}位)の敵に「${gameData.items[visibleThreat.item].name}」を確認済み。裏アイテム不明を前提に、被弾ケア・防御温存・ライン選択をどう取るか？`);
    } else if (nearEnemies.length > 0) {
      checkpoints.push(`【見えない装備の警戒】近辺の敵は外見装備なし＝キノコ・金キノ・無敵・攻撃花系を抱えている可能性あり。SC抜けや無敵被せを想定した立ち位置が取れるか？`);
    } else {
      checkpoints.push(`【コイン＆位置取り】現在コイン ${player.coins}/${player.maxCoins}枚。最高速を上げる回収優先か、イン突き・打開ライン優先かを判断。`);
    }

    return { thunder, spiny, calls, checkpoints };
  }

  /** メイン生成関数 */
  function generate(params, prevScenario) {
    const {
      game = 'mk8dx',
      format = '66',
      routeMode = false,
      rankFilter = 'any',
      matchFilter = 'any',
      fieldFilter = 'any',
      locks = {}
    } = params;

    const gameData = window.MKData[game] || window.MKData.mk8dx;
    const validFormat = gameData.formats[format] ? format : '66';
    const formatInfo = gameData.formats[validFormat];
    const sameBase = prevScenario && prevScenario.game === game && prevScenario.format === validFormat;

    const archetype = selectArchetype({ game, format: validFormat, routeMode, rankFilter, matchFilter, fieldFilter });

    const course = (locks.course && sameBase)
      ? prevScenario.course
      : generateCourse(gameData, routeMode, archetype);

    const progress = generateProgress(course, archetype, fieldFilter);
    const thunderWindow = decideThunderWindow(progress, archetype, fieldFilter);
    let canHuntThunder = (thunderWindow === 'warn' || thunderWindow === 'danger') && progress.phaseKey !== 'final';

    let standings, myRank, player, thunderHolderRank = null, seenEnemyThreats = [];
    if (locks.standings && sameBase) {
      standings = prevScenario.standings;
      myRank = prevScenario.myRank;
      player = prevScenario.player;
      const holder = standings.find(s => s.teamId === 'self' && s.allyInfo && (s.allyInfo.front === 'lightning' || s.allyInfo.back === 'lightning'));
      thunderHolderRank = holder ? holder.rank : null;
      standings.forEach(s => {
        if (s.teamId !== 'self' && s.enemySight && s.enemySight.type === 'visible_item') {
          seenEnemyThreats.push({ rank: s.rank, teamId: s.teamId, item: s.enemySight.item, isBehind: s.rank > myRank });
        }
      });
    } else {
      const skel = generateStandingsSkeleton(formatInfo, archetype, rankFilter);
      myRank = skel.myRank;
      const pop = populatePlayersAndSight(gameData, formatInfo, skel.rows, myRank, progress, archetype, thunderWindow);
      standings = pop.standings;
      player = pop.player;
      thunderHolderRank = pop.thunderHolderRank;
      seenEnemyThreats = pop.seenEnemyThreats;
      canHuntThunder = pop.canHuntThunder;
    }

    const distance = generateDistance(myRank, formatInfo.players, standings, progress);

    let match;
    if (locks.match && sameBase) {
      const liveScores = {};
      prevScenario.match.teams.forEach(t => { liveScores[t.id] = 0; });
      standings.forEach(row => { liveScores[row.teamId] = (liveScores[row.teamId] || 0) + row.points; });
      match = {
        ...prevScenario.match,
        teams: prevScenario.match.teams.map(t => ({ ...t, liveRaceScore: liveScores[t.id] || 0 }))
      };
    } else {
      match = generateMatch(formatInfo, standings, matchFilter, archetype);
    }

    const field = generateFieldAndPoints(
      gameData, formatInfo, course, standings, myRank, player, progress, match,
      archetype, thunderHolderRank, seenEnemyThreats, fieldFilter, thunderWindow, canHuntThunder
    );

    return {
      v: 2,
      id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      game,
      format: validFormat,
      routeMode: game === 'mkworld' ? !!routeMode : false,
      archetype,
      course,
      progress,
      distance,
      match,
      standings,
      myRank,
      player,
      field
    };
  }

  /** URLハッシュ共有（UTF-8 Base64URL） */
  function encodeScenario(scenario) {
    try {
      const json = JSON.stringify(scenario);
      const bytes = new TextEncoder().encode(json);
      let bin = '';
      for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
      return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    } catch (e) {
      return '';
    }
  }

  function decodeScenario(hashStr) {
    try {
      if (!hashStr) return null;
      let b64 = hashStr.replace(/-/g, '+').replace(/_/g, '/');
      while (b64.length % 4) b64 += '=';
      const bin = atob(b64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      const json = new TextDecoder().decode(bytes);
      const obj = JSON.parse(json);
      if (obj && obj.v === 2 && obj.game && obj.standings && obj.player) {
        return obj;
      }
      return null;
    } catch (e) {
      return null;
    }
  }

  return {
    generate,
    encodeScenario,
    decodeScenario,
    getStyleLabel
  };
})();

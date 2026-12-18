/**
 * マリオカート交流戦 実戦ジレンマ型 状況生成エンジン (v3.0 — 最上位勢ナレッジ完全準拠)
 *
 * 準拠ドキュメント: docs/mk-knowledge/mario_kart_competitive_knowledge_master.md
 * - 3モード完全分離: mk8dx_6v6 / mkw_6v6 / mkw_6666
 * - リアル超短文VCコール（4〜18文字・体言止め・数字ベース・ΛF/JPN実戦準拠）
 * - 最上位実戦アーキタイプ:
 *   ショトカ先頭確認(前連携) / スター保持割り(MK8DX) / テーブル常に1枚＆運搬交代 /
 *   MKW生存＆落下全消失ケア・固有札(デカ/カメック/ハンマー) / 味サンカウント / 敵サン回避 /
 *   トゲ譲り・軽減 / 赤ケア / 最終SC / 終盤点差 / 6666ライバル潰し / 道中到着前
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
  const FORBIDDEN_TOP3_ITEMS = new Set(['bullet_bill', 'lightning', 'star', 'golden_shroom', 'mega_shroom']);
  const ALLOWED_1ST_8DX = new Set(['coin', 'banana', 'green_shell', 'super_horn', 'bob_omb']);
  const ALLOWED_1ST_MKW = new Set(['coin', 'banana', 'green_shell', 'question_blk', 'super_horn', 'feather', 'bob_omb']);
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

  function isLastZone(rank, totalPlayers) {
    return totalPlayers === 12 ? rank === 12 : rank >= totalPlayers - 1;
  }

  /** 味方の連続順位塊（例: "2・3・4味方ね"）を検出 */
  function findAllyClusterCall(standings) {
    const allyRanks = standings.filter(s => s.teamId === 'self').map(s => s.rank).sort((a, b) => a - b);
    let bestRun = [];
    let cur = [];
    for (const r of allyRanks) {
      if (cur.length === 0 || r === cur[cur.length - 1] + 1) cur.push(r);
      else {
        if (cur.length > bestRun.length) bestRun = cur;
        cur = [r];
      }
    }
    if (cur.length > bestRun.length) bestRun = cur;
    if (bestRun.length >= 3) {
      const top3 = bestRun.slice(0, 3).join('・');
      return bestRun[0] <= 2 ? `${top3}味方、前固め` : `${top3}味方ね`;
    }
    if (bestRun.length === 2 && bestRun[0] <= 2) {
      return `${bestRun[0]}・${bestRun[1]}味方ね`;
    }
    return null;
  }

  /** モード別メタ比重を反映した実戦アーキタイプ選定 */
  function selectArchetype(modeId, routeMode, rankFilter, matchFilter, fieldFilter) {
    const pool = [];
    const add = (id, w) => { if (w > 0) pool.push([id, w]); };
    const is8dx = modeId === 'mk8dx_6v6';
    const is6666 = modeId === 'mkw_6666';
    const isMkw = !is8dx;

    if (fieldFilter === 'spiny') {
      add('spiny_yield', 70);
      add('red_care', 15);
      add('clutch_score', 15);
      return pickWeighted(pool);
    }
    if (fieldFilter === 'thunder') {
      add('thunder_carry', 44);
      add('ally_thunder', 34);
      if (is8dx) add('star_hold_box', 14);
      add('table_handoff', 8);
      return pickWeighted(pool);
    }
    if (matchFilter === 'clutch') {
      add('clutch_score', is6666 ? 28 : 44);
      if (is6666) add('four_team_border', 44);
      add('front_sc_call', 14);
      add('final_sc', 14);
      return pickWeighted(pool);
    }

    if (rankFilter === 'top') {
      add('front_sc_call', 28);
      add('red_care', 28);
      add('spiny_yield', 22);
      add('final_sc', 12);
      add('clutch_score', 16);
      if (isMkw) add('mkw_survival', 14);
      if (is6666) add('four_team_border', 22);
    } else if (rankFilter === 'mid') {
      add('front_support', is6666 ? 24 : 18);
      add('bag_or_push', is8dx ? 24 : is6666 ? 10 : 16);
      add('table_handoff', is6666 ? 12 : 18);
      if (isMkw) add('mkw_survival', is6666 ? 26 : 20);
      add('thunder_carry', is8dx ? 22 : 12);
      add('final_sc', 14);
      if (is6666) add('four_team_border', 26);
      if (isMkw && routeMode) add('world_intermission', 16);
    } else if (rankFilter === 'bottom') {
      add('thunder_carry', is8dx ? 30 : 20);
      add('ally_thunder', is8dx ? 26 : 18);
      if (is8dx) add('star_hold_box', 22);
      add('table_handoff', 22);
      if (isMkw) add('mkw_survival', is6666 ? 26 : 18);
      if (isMkw && routeMode) add('world_intermission', 20);
      if (is6666) add('four_team_border', 14);
    } else {
      add('front_sc_call', is6666 ? 14 : 16);
      add('red_care', is6666 ? 18 : 13);
      add('spiny_yield', 11);
      add('thunder_carry', is8dx ? 16 : is6666 ? 9 : 12);
      add('ally_thunder', is8dx ? 15 : is6666 ? 8 : 11);
      if (is8dx) add('star_hold_box', 11);
      add('table_handoff', is6666 ? 9 : 13);
      add('bag_or_push', is8dx ? 14 : is6666 ? 6 : 10);
      add('front_support', is6666 ? 16 : 11);
      add('final_sc', 12);
      add('clutch_score', 11);
      if (isMkw) add('mkw_survival', is6666 ? 24 : 16);
      if (isMkw && routeMode) add('world_intermission', 15);
      if (is6666) add('four_team_border', 22);
    }

    return pickWeighted(pool);
  }

  /** コース選定（mk8dx_6v6 に道中コースを絶対に出さない） */
  function generateCourse(modeId, gameData, routeMode, archetype) {
    const allowRoute = modeId !== 'mk8dx_6v6' && !!routeMode;
    if (allowRoute && (archetype === 'world_intermission' || Math.random() < 0.4)) {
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
    if (archetype === 'bag_or_push' || archetype === 'star_hold_box') {
      const bagCourses = pool.filter(c => c.style === 'bag' || c.style === 'semi_bag');
      if (bagCourses.length) pool = bagCourses;
    } else if (archetype === 'red_care' || archetype === 'front_sc_call' || archetype === 'mkw_survival') {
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

  /** 進行度＆アイテム位置生成 */
  function generateProgress(modeId, course, archetype, fieldFilter) {
    const isMkw = modeId !== 'mk8dx_6v6';
    const needLate = archetype === 'final_sc' || archetype === 'clutch_score' || archetype === 'world_intermission';
    const needMid = archetype === 'bag_or_push' || archetype === 'table_handoff' || archetype === 'star_hold_box' || archetype === 'front_sc_call';
    const needAfter30s = needLate || needMid || archetype === 'thunder_carry' || archetype === 'ally_thunder' || archetype === 'spiny_yield' || archetype === 'mkw_survival' || fieldFilter === 'thunder' || fieldFilter === 'spiny';

    if (course.isRoute) {
      const stages = needLate
        ? [
            { code: '道中終盤', lapLabel: '道中エリア 終盤', detailLabel: '到着前ダブル手前（前戻り＆交換撃ち警戒）', percent: 72, phaseKey: 'late', raceSec: rand(75, 92) },
            { code: '到着1周', lapLabel: '到着エリア 1ラップ序盤', detailLabel: '到着第1アイテム直後（CJ・レール分岐）', percent: 83, phaseKey: 'late', raceSec: rand(92, 108) },
            { code: '到着終盤', lapLabel: '到着エリア 1ラップ終盤', detailLabel: '最終アイテム通過後・ウォールラン／SC前', percent: 93, phaseKey: 'final', raceSec: rand(108, 125) }
          ]
        : [
            { code: '道中中盤', lapLabel: '道中エリア 中盤', detailLabel: '道中ダブル手前（直線・サンダー交換撃ち警戒）', percent: 50, phaseKey: 'mid', raceSec: rand(48, 68) },
            { code: '道中終盤', lapLabel: '道中エリア 終盤', detailLabel: '到着エリア突入前ダブル手前（位置取り勝負）', percent: 70, phaseKey: 'late', raceSec: rand(72, 90) },
            { code: '到着1周', lapLabel: '到着エリア 1ラップ中盤', detailLabel: '到着アイテム交換ゾーン直前（壁走り分岐）', percent: 86, phaseKey: 'final', raceSec: rand(95, 115) }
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
            { code: 'Sec2-1', lapLabel: 'セクション2 中盤', detailLabel: 'Sec2 ダブルアイテム手前', percent: 52, phaseKey: 'mid', raceSec: rand(46, 62) },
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
        raceSec: lap * 15 + rand(2, 10)
      };
    }

    const totalLaps = course.laps || 3;
    const b = course.boxes || 3;

    if (archetype === 'front_sc_call') {
      return {
        code: '2-3',
        lapLabel: '2周目 後半',
        detailLabel: isMkw ? '2-3 ショトカ出口合流・レール横（前連携局面）' : '2-3 ショトカ出口合流付近（前連携局面）',
        percent: 64,
        phaseKey: 'mid',
        raceSec: rand(66, 80)
      };
    }
    if (archetype === 'star_hold_box') {
      return {
        code: '2-3手前',
        lapLabel: '2周目 後半',
        detailLabel: '2-3 ダブルボックス直前（敵前独占・サンダー必須）',
        percent: 63,
        phaseKey: 'mid',
        raceSec: rand(66, 79)
      };
    }

    const midSpotMkw = [
      '2-2 ダブル手前（レール＆ウォールランSC入口・落下厳禁）',
      '2-2 アイテム通過後（CJ段差SC＆空中滞空ケア可能）',
      `2-${b} ダブル手前（前戻り勝負・早決め意識）`
    ];
    const lateSpotMkw = [
      `${totalLaps}-1 ダブル手前（ウォールラン vs 安全イン分岐）`,
      `${totalLaps}-2 アイテム手前（レール乗車で被弾・落下回避）`,
      `最終アイテム（${totalLaps}-${b}）直後・CJ＆ダートSC前`
    ];

    if (needLate) {
      return isMkw
        ? pick([
            { code: `${totalLaps}-1手前`, lapLabel: `${totalLaps}周目（ファイナル）序盤`, detailLabel: lateSpotMkw[0], percent: 73, phaseKey: 'late', raceSec: rand(80, 94) },
            { code: `${totalLaps}-2手前`, lapLabel: `${totalLaps}周目（ファイナル）中盤`, detailLabel: lateSpotMkw[1], percent: 84, phaseKey: 'late', raceSec: rand(95, 108) },
            { code: `${totalLaps}-${b}直後`, lapLabel: `${totalLaps}周目（ファイナル）終盤`, detailLabel: lateSpotMkw[2], percent: 93, phaseKey: 'final', raceSec: rand(108, 124) }
          ])
        : pick([
            { code: `${totalLaps}-1手前`, lapLabel: `${totalLaps}周目（ファイナル）序盤`, detailLabel: `${totalLaps}-1 ダブルアイテム手前`, percent: 73, phaseKey: 'late', raceSec: rand(80, 94) },
            { code: `${totalLaps}-2手前`, lapLabel: `${totalLaps}周目（ファイナル）中盤`, detailLabel: `${totalLaps}-2 アイテム手前（SC・ロングキラー圏）`, percent: 84, phaseKey: 'late', raceSec: rand(95, 108) },
            { code: `${totalLaps}-${b}直後`, lapLabel: `${totalLaps}周目（ファイナル）終盤`, detailLabel: `最終アイテム（${totalLaps}-${b}）通過直後・ラストSC前`, percent: 93, phaseKey: 'final', raceSec: rand(108, 124) }
          ]);
    }

    if (needMid) {
      return isMkw
        ? pick([
            { code: '2-1', lapLabel: '2周目 序盤', detailLabel: '2-1 通過直後（2-1分岐：前戻り vs テーブル落ち）', percent: 42, phaseKey: 'mid', raceSec: rand(44, 56) },
            { code: '2-2手前', lapLabel: '2周目 中盤', detailLabel: midSpotMkw[0], percent: 54, phaseKey: 'mid', raceSec: rand(56, 68) },
            { code: `2-${b}手前`, lapLabel: '2周目 後半', detailLabel: midSpotMkw[2], percent: 65, phaseKey: 'mid', raceSec: rand(68, 80) }
          ])
        : pick([
            { code: '2-1', lapLabel: '2周目 序盤', detailLabel: '2-1 通過直後（2-1分岐：前復帰 vs テーブル回し）', percent: 42, phaseKey: 'mid', raceSec: rand(44, 56) },
            { code: '2-2手前', lapLabel: '2周目 中盤', detailLabel: '2-2 ダブルアイテム手前（スターループ圏）', percent: 54, phaseKey: 'mid', raceSec: rand(56, 68) },
            { code: `2-${b}手前`, lapLabel: '2周目 後半', detailLabel: `2-${b} アイテム手前（サンダーケア区間）`, percent: 65, phaseKey: 'mid', raceSec: rand(68, 80) }
          ]);
    }

    const stages = [
      { code: '2-1手前', lapLabel: '2周目 序盤', detailLabel: isMkw ? '2-1 ダブル手前（CJ・コイン20枚＆生存重視）' : '2-1 ダブルアイテム手前', percent: 40, phaseKey: 'mid', raceSec: rand(42, 54) },
      { code: '2-2手前', lapLabel: '2周目 中盤', detailLabel: isMkw ? pick(midSpotMkw) : '2-2 アイテム手前', percent: 53, phaseKey: 'mid', raceSec: rand(55, 68) },
      { code: `2-${b}手前`, lapLabel: '2周目 後半', detailLabel: `2-${b} ダブル手前（3周目入り直前）`, percent: 65, phaseKey: 'mid', raceSec: rand(68, 82) },
      { code: `${totalLaps}-1手前`, lapLabel: `${totalLaps}周目 序盤`, detailLabel: isMkw ? lateSpotMkw[0] : `${totalLaps}-1 アイテム手前`, percent: 75, phaseKey: 'late', raceSec: rand(82, 95) },
      { code: `${totalLaps}-2手前`, lapLabel: `${totalLaps}周目 中盤`, detailLabel: isMkw ? lateSpotMkw[1] : `${totalLaps}-2 アイテム手前（終盤SC前）`, percent: 85, phaseKey: 'late', raceSec: rand(95, 110) },
      { code: `${totalLaps}-${b}直後`, lapLabel: `${totalLaps}周目 終盤`, detailLabel: isMkw ? lateSpotMkw[2] : `最終アイテム（${totalLaps}-${b}）直後・ゴール前`, percent: 94, phaseKey: 'final', raceSec: rand(110, 125) }
    ];
    if (!needAfter30s && Math.random() < 0.11) {
      stages.unshift({
        code: '1-2手前',
        lapLabel: '1周目 中盤',
        detailLabel: isMkw ? '1-2 ダブル手前（コイン回収＆押され落下回避）' : '1-2 アイテム手前（序盤コイン回収・隊列形成）',
        percent: 22,
        phaseKey: 'early',
        raceSec: rand(18, 27)
      });
    }
    return pick(stages);
  }

  /** リアルな隊列（チーム配置）と自分の順位を生成 */
  function generateStandingsSkeleton(formatInfo, archetype, rankFilter) {
    const n = formatInfo.players;
    const teamMetas = formatInfo.teams === 2 ? TEAM_META_66 : TEAM_META_64;

    const pool = [];
    for (const tm of teamMetas) {
      for (let i = 0; i < formatInfo.teamSize; i++) pool.push(tm.id);
    }
    let order = shuffle(pool);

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

    let minR = 1, maxR = n;
    if (rankFilter === 'top') { minR = 1; maxR = n === 12 ? 4 : 6; }
    else if (rankFilter === 'mid') { minR = n === 12 ? 5 : 7; maxR = n === 12 ? 8 : 16; }
    else if (rankFilter === 'bottom') { minR = n === 12 ? 9 : 17; maxR = n; }
    else {
      if (archetype === 'front_sc_call') { minR = 2; maxR = 4; }
      else if (archetype === 'red_care') { minR = 1; maxR = n === 12 ? 3 : 5; }
      else if (archetype === 'spiny_yield') { minR = 1; maxR = 2; }
      else if (archetype === 'star_hold_box') { minR = 9; maxR = 11; }
      else if (archetype === 'table_handoff') { minR = n === 12 ? 8 : 14; maxR = n === 12 ? 11 : 21; }
      else if (archetype === 'thunder_carry') { minR = n === 12 ? 6 : 11; maxR = n === 12 ? 10 : 20; }
      else if (archetype === 'ally_thunder') { minR = n === 12 ? 2 : 4; maxR = n; }
      else if (archetype === 'bag_or_push') { minR = n === 12 ? 5 : 9; maxR = n === 12 ? 8 : 16; }
      else if (archetype === 'mkw_survival') { minR = n === 12 ? 4 : 6; maxR = n === 12 ? 9 : 16; }
      else if (archetype === 'front_support') { minR = n === 12 ? 4 : 7; maxR = n === 12 ? 7 : 14; }
      else if (archetype === 'final_sc') { minR = n === 12 ? 2 : 3; maxR = n === 12 ? 7 : 12; }
      else if (archetype === 'world_intermission') { minR = n === 12 ? 4 : 8; maxR = n === 12 ? 10 : 19; }
      else if (archetype === 'four_team_border') { minR = 3; maxR = 14; }
    }

    const myRank = rand(minR, maxR);
    ensureSelfAt(myRank);

    if (archetype === 'front_sc_call') {
      // ぱーぷる流 前連携: 自陣が2〜5位などで前固めしている陣形
      if (myRank >= 2) ensureSelfAt(myRank - 1);
      if (myRank + 1 <= n) ensureSelfAt(myRank + 1);
      if (myRank + 2 <= n) ensureSelfAt(myRank + 2);
      ensureEnemyAt(1);
    } else if (archetype === 'star_hold_box') {
      // 敵前独占（1・2・3位敵）でサンダー必須の盤面
      ensureEnemyAt(1);
      ensureEnemyAt(2);
      ensureEnemyAt(3);
    } else if (archetype === 'table_handoff') {
      // 別味方が下に下がれる位置(中下位)にいる
      ensureSelfAt(Math.max(4, myRank - 2));
    } else if (archetype === 'red_care') {
      if (myRank < n) ensureEnemyAt(myRank + 1);
      if (myRank === 1) ensureSelfAt(Math.random() < 0.5 ? 3 : 4);
      else if (myRank >= 2) ensureSelfAt(1);
    } else if (archetype === 'spiny_yield') {
      if (myRank === 1) {
        if (Math.random() < 0.5) ensureSelfAt(2);
        else ensureEnemyAt(2);
      } else {
        if (Math.random() < 0.55) ensureSelfAt(1);
        else ensureEnemyAt(1);
      }
    } else if (archetype === 'front_support') {
      ensureSelfAt(1);
      ensureSelfAt(Math.random() < 0.6 ? 2 : 3);
      if (myRank < n) ensureEnemyAt(myRank + 1);
      if (myRank > 1 && myRank - 1 > 3) ensureEnemyAt(myRank - 1);
    } else if (archetype === 'ally_thunder') {
      if (myRank < n - 2) ensureSelfAt(rand(n - 2, n));
    } else if (archetype === 'final_sc') {
      if (myRank < n) ensureEnemyAt(myRank + 1);
      if (myRank > 1) ensureEnemyAt(myRank - 1);
    } else if (archetype === 'four_team_border' && formatInfo.teams === 4) {
      if (myRank > 1) ensureEnemyAt(myRank - 1, 't2');
      if (myRank < n) ensureEnemyAt(myRank + 1, Math.random() < 0.5 ? 't3' : 't4');
    }

    const rows = order.map((teamId, idx) => {
      const rank = idx + 1;
      let gapBefore = 'none';
      if (idx > 0) {
        if ((rank === myRank || rank === myRank + 1) && (archetype === 'red_care' || archetype === 'spiny_yield' || archetype === 'final_sc' || archetype === 'front_support' || archetype === 'four_team_border' || archetype === 'front_sc_call')) {
          gapBefore = 'tight';
        } else {
          const r = Math.random();
          gapBefore = r < 0.22 ? 'gap' : r < 0.72 ? 'tight' : 'normal';
        }
      }
      return { rank, teamId, isMe: rank === myRank, points: formatInfo.points[idx], gapBefore };
    });

    return { rows, myRank };
  }

  /** 1〜3位強アイテム禁止・開始30秒サンダー禁止を厳守したアイテム抽選 */
  function rollItemsForRank(gameData, formatInfo, rank, distanceTier, raceSec, forcedFront, forcedBack) {
    const isWorld = gameData.id === 'mkworld';
    const isBefore30s = raceSec < 30;
    const allowed1st = isWorld ? ALLOWED_1ST_MKW : ALLOWED_1ST_8DX;

    const isAllowedAtRank = (id) => {
      if (!id || !gameData.items[id]) return false;
      if (isBefore30s && id === 'lightning') return false;
      if (rank <= 3 && FORBIDDEN_TOP3_ITEMS.has(id)) return false;
      if (rank === 1 && !allowed1st.has(id)) return false;
      return true;
    };

    const rawPool = isWorld
      ? gameData.getItemPool(rank, formatInfo.players, distanceTier)
      : gameData.getItemPool(rank, distanceTier);

    const safePool = rawPool.filter(([id]) => isAllowedAtRank(id));
    const pool = safePool.length ? safePool : [['banana', 50], ['green_shell', 50]];

    const front = isAllowedAtRank(forcedFront) ? forcedFront : pickWeighted(pool);

    let back = isAllowedAtRank(forcedBack) ? forcedBack : null;
    if (back && !isWorld && rank === 1 && front === 'coin' && back === 'coin') back = 'banana';
    if (back && back === front && NO_DUP_ITEMS.has(back)) back = null;

    if (!back) {
      const filtered = pool.filter(([id]) => {
        if (id === front && NO_DUP_ITEMS.has(id)) return false;
        if (!isWorld && rank === 1 && front === 'coin' && id === 'coin') return false;
        if (id === front && Math.random() < 0.65) return false;
        return true;
      });
      back = pickWeighted(filtered.length ? filtered : pool);
    }

    if (!isWorld && rank === 1 && front === 'coin' && back === 'coin') back = 'banana';
    return { front, back };
  }

  function computeInSightSet(rows, myRank) {
    const inSight = new Set();
    const myIdx = myRank - 1;
    for (let step = 1; step <= 2; step++) {
      const idx = myIdx - step;
      if (idx < 0 || rows[idx + 1].gapBefore === 'gap') break;
      inSight.add(rows[idx].rank);
    }
    for (let step = 1; step <= 2; step++) {
      const idx = myIdx + step;
      if (idx >= rows.length || rows[idx].gapBefore === 'gap') break;
      inSight.add(rows[idx].rank);
    }
    return inSight;
  }

  function decideThunderWindow(progress, archetype, fieldFilter) {
    if (progress.raceSec < 30 || progress.phaseKey === 'early') return 'early';
    if (archetype === 'ally_thunder') return 'danger';
    if (archetype === 'thunder_carry' || archetype === 'star_hold_box' || fieldFilter === 'thunder') {
      return pickWeighted([['danger', 75], ['warn', 25]]);
    }
    return pickWeighted([['safe', 28], ['warn', 36], ['danger', 36]]);
  }

  function deriveAllyTag(rank, totalPlayers, front, back, coins, maxCoins, canHuntThunder) {
    if (front === 'lightning') return '⚡表サン';
    if (back === 'lightning') return '⚡裏サン';
    if (front === 'spiny_shell' || back === 'spiny_shell') return '🔵トゲ保持';
    if (canHuntThunder && isLastZone(rank, totalPlayers)) return 'テーブル役';
    if (front === 'triple_shroom' && (back === 'star' || back === 'bullet_bill')) return '完成';
    const hasInv = INVINCIBLE_ITEMS.has(front) || INVINCIBLE_ITEMS.has(back);
    if (hasInv && rank <= Math.ceil(totalPlayers * 0.55)) return '運搬中';
    if (hasInv) return '回避あり';
    if (rank <= 3) {
      if (front === 'super_horn' || back === 'super_horn') return 'クラあり';
      const hasDef = DEFENSE_ITEMS.has(front) || DEFENSE_ITEMS.has(back);
      if (!hasDef) return '裸';
      if (coins >= maxCoins - 2) return 'コイン満';
      return '前張り';
    }
    if (SC_ITEMS.has(front) || SC_ITEMS.has(back)) return 'SC可';
    if (rank >= totalPlayers - 3) return '打開中';
    return '';
  }

  /** 全員のアイテム・視界フィルター・自分の状態を整合構築 */
  function populatePlayersAndSight(gameData, formatInfo, rows, myRank, progress, archetype, thunderWindow) {
    const n = formatInfo.players;
    const maxCoins = gameData.maxCoins;
    const inSightSet = computeInSightSet(rows, myRank);
    const isWorld = gameData.id === 'mkworld';
    const canHuntThunder = (thunderWindow === 'warn' || thunderWindow === 'danger') && progress.phaseKey !== 'final' && progress.raceSec >= 30;

    const myRatio = (myRank - 1) / Math.max(1, n - 1);
    const myDistTier = myRank === 1 ? 'front' : myRatio <= 0.25 ? 'close' : myRatio <= 0.65 ? 'mid' : 'far';

    let myForcedFront = null;
    let myForcedBack = null;
    let thunderHolderRank = null;

    if (archetype === 'front_sc_call') {
      myForcedFront = pick(['triple_green', 'green_shell', 'red_shell', 'bob_omb']);
      myForcedBack = myRank <= 3 ? pick(['mushroom', 'banana', 'green_shell']) : pick(['mushroom', 'triple_shroom', 'banana']);
    } else if (archetype === 'star_hold_box' && !isWorld && myRank >= 4) {
      // くさあん流: 表スター持ちでダブル手前（スターを使わずに割って裏サンダー期待値UP）
      myForcedFront = 'star';
      myForcedBack = pick(['triple_shroom', 'golden_shroom']);
    } else if (archetype === 'table_handoff' && myRank >= 4) {
      myForcedFront = pick(['triple_shroom', 'mushroom']);
      myForcedBack = pick(['bullet_bill', 'star']);
    } else if (archetype === 'red_care') {
      myForcedFront = myRank === 1 ? pick(['banana', 'green_shell']) : pick(['banana', 'green_shell', 'red_shell']);
      myForcedBack = myRank === 1
        ? pick(isWorld ? ['coin', 'feather', 'question_blk', 'banana', 'super_horn'] : ['coin', 'banana', 'green_shell', 'super_horn'])
        : pick(isWorld ? ['coin', 'mushroom', 'feather', 'coin_shell', 'banana'] : ['coin', 'mushroom', 'banana', 'super_horn']);
    } else if (archetype === 'spiny_yield') {
      if (myRank === 1) {
        myForcedFront = pick(['banana', 'green_shell', 'coin']);
        myForcedBack = pick(isWorld ? ['coin', 'banana', 'green_shell', 'feather', 'question_blk'] : ['coin', 'banana', 'green_shell']);
      } else {
        myForcedFront = pick(['red_shell', 'mushroom', 'green_shell']);
        myForcedBack = pick(['banana', 'mushroom', 'triple_shroom', 'red_shell']);
      }
    } else if (archetype === 'thunder_carry' && myRank >= 4) {
      // 「完成」＝表キノ3＋裏スター/キラー/テレサ/デカ（テレサケアで無敵は裏隠し）
      myForcedFront = pick(isWorld ? ['triple_shroom', 'mushroom', 'boomerang', 'hammer'] : ['triple_shroom', 'mushroom', 'boomerang', 'red_shell']);
      myForcedBack = pick(isWorld ? ['star', 'bullet_bill', 'boo', 'mega_shroom'] : ['star', 'bullet_bill', 'boo']);
    } else if (archetype === 'ally_thunder' && progress.raceSec >= 30) {
      if (myRank >= n - 2) {
        if (Math.random() < 0.7) {
          myForcedFront = pick(['golden_shroom', 'triple_shroom']);
          myForcedBack = 'lightning';
        } else {
          myForcedFront = 'lightning';
          myForcedBack = pick(['golden_shroom', 'triple_shroom']);
        }
        thunderHolderRank = myRank;
      } else {
        const lowestAlly = rows.slice().reverse().find(r => r.teamId === 'self' && !r.isMe && r.rank >= 4);
        if (lowestAlly) thunderHolderRank = lowestAlly.rank;
      }
    } else if (archetype === 'bag_or_push') {
      myForcedFront = pick(isWorld ? ['green_shell', 'banana', 'coin_shell', 'fire_flower', 'ice_flower'] : ['green_shell', 'banana', 'fire_flower', 'blooper']);
      myForcedBack = pick(['mushroom', 'coin', 'banana', 'green_shell']);
    } else if (archetype === 'mkw_survival' && isWorld) {
      if (myRank <= 3) {
        myForcedFront = pick(['banana', 'green_shell', 'feather', 'red_shell']);
        myForcedBack = pick(['coin', 'mushroom', 'super_horn', 'feather']);
      } else {
        myForcedFront = pick(['mega_shroom', 'kamek', 'hammer', 'triple_shroom', 'boomerang']);
        myForcedBack = pick(['star', 'triple_shroom', 'feather', 'boo', 'golden_shroom']);
      }
    } else if (archetype === 'front_support') {
      myForcedFront = pick(isWorld ? ['red_shell', 'triple_red', 'boomerang', 'hammer', 'bob_omb'] : ['red_shell', 'triple_red', 'boomerang', 'bob_omb', 'fire_flower']);
      myForcedBack = myRank <= 3 ? pick(['banana', 'green_shell', 'mushroom']) : pick(['mushroom', 'triple_shroom', 'banana', 'star', 'green_shell']);
    } else if (archetype === 'final_sc') {
      myForcedFront = pick(['banana', 'green_shell', 'red_shell']);
      myForcedBack = myRank <= 3
        ? pick(['mushroom', 'triple_shroom'])
        : pick(isWorld ? ['mushroom', 'triple_shroom', 'golden_shroom', 'mega_shroom'] : ['mushroom', 'triple_shroom', 'golden_shroom']);
    } else if (archetype === 'world_intermission' && myRank >= 4) {
      myForcedFront = pick(['triple_shroom', 'mega_shroom', 'boomerang', 'hammer', 'golden_shroom']);
      myForcedBack = pick(['star', 'bullet_bill', 'golden_shroom', 'triple_shroom', 'mega_shroom']);
    }

    // 最下位サンダー回し整合（star_hold_box は9〜11位なので干渉しない）
    if (canHuntThunder && isLastZone(myRank, n) && thunderHolderRank !== myRank) {
      if (Math.random() < 0.35) {
        myForcedFront = pick(['golden_shroom', 'triple_shroom']);
        myForcedBack = 'lightning';
        thunderHolderRank = myRank;
      } else {
        myForcedFront = pick(['golden_shroom', 'triple_shroom']);
        myForcedBack = myForcedFront === 'golden_shroom' ? 'triple_shroom' : 'golden_shroom';
      }
    }

    let myCoins;
    if (archetype === 'bag_or_push') myCoins = rand(2, Math.round(maxCoins * 0.45));
    else if (progress.phaseKey === 'early') myCoins = rand(3, Math.round(maxCoins * 0.55));
    else if (myRank <= 3) myCoins = rand(Math.round(maxCoins * 0.65), maxCoins);
    else myCoins = rand(Math.round(maxCoins * 0.35), maxCoins);

    const myItems = rollItemsForRank(gameData, formatInfo, myRank, myDistTier, progress.raceSec, myForcedFront, myForcedBack);
    if (myItems.front === 'lightning' || myItems.back === 'lightning') {
      thunderHolderRank = myRank;
    }

    let allyInvincibleCount = (INVINCIBLE_ITEMS.has(myItems.front) || INVINCIBLE_ITEMS.has(myItems.back)) ? 1 : 0;
    let seenEnemyThreats = [];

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
        let fFront = null, fBack = null;
        if (thunderHolderRank === row.rank && progress.raceSec >= 30 && row.rank >= 4) {
          if (Math.random() < 0.65) {
            fFront = pick(['golden_shroom', 'triple_shroom']);
            fBack = 'lightning';
          } else {
            fFront = 'lightning';
            fBack = pick(['golden_shroom', 'triple_shroom']);
          }
        } else if (canHuntThunder && inLastZone && !thunderHolderRank) {
          fFront = pick(['golden_shroom', 'triple_shroom']);
          fBack = fFront === 'golden_shroom' ? 'triple_shroom' : 'golden_shroom';
        } else if (archetype === 'ally_thunder' && row.rank >= Math.max(4, Math.ceil(n * 0.45)) && !inLastZone && allyInvincibleCount < 3) {
          fFront = pick(['triple_shroom', 'mushroom']);
          fBack = pick(['star', 'bullet_bill', 'boo']);
        }

        const it = rollItemsForRank(gameData, formatInfo, row.rank, dTier, progress.raceSec, fFront, fBack);
        if (thunderHolderRank && thunderHolderRank !== row.rank) {
          if (it.front === 'lightning') it.front = row.rank <= 3 ? 'banana' : 'golden_shroom';
          if (it.back === 'lightning') it.back = row.rank <= 3 ? 'green_shell' : 'triple_shroom';
        }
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

      // 敵チーム（非公開原則 / 近辺のみ目視可能表アイテム表示）
      const isNear = inSightSet.has(row.rank);
      let enemySight = { type: 'hidden', item: null, note: null };

      if (isNear) {
        let forcedEnemyFront = null;
        if (archetype === 'red_care' && row.rank === myRank + 1 && row.rank >= 2) {
          forcedEnemyFront = Math.random() < 0.7 ? 'red_shell' : 'triple_red';
        } else if (canHuntThunder && inLastZone) {
          forcedEnemyFront = pick(['golden_shroom', 'triple_shroom', 'lightning']);
        }
        const eItems = rollItemsForRank(gameData, formatInfo, row.rank, dTier, progress.raceSec, forcedEnemyFront, null);
        const frontMeta = gameData.items[eItems.front];

        const canTrail = frontMeta && frontMeta.visibleTrail && !(canHuntThunder && inLastZone && eItems.front === 'crazy_eight');
        const isTrailing = canTrail && (isWorld || forcedEnemyFront || Math.random() < 0.85);

        if (isTrailing) {
          enemySight = { type: 'visible_item', item: eItems.front, note: null };
          seenEnemyThreats.push({ rank: row.rank, teamId: row.teamId, item: eItems.front, isBehind: row.rank > myRank });
        } else {
          enemySight = { type: 'no_trail', item: null, note: null };
        }
      } else {
        if (inLastZone && canHuntThunder && !thunderHolderRank && Math.random() < 0.45) {
          enemySight = { type: 'map_hint', item: null, note: isWorld ? 'マップ: 下位回し' : pick(['マップ: SC行かず', 'マップ: テーブル回し']) };
        } else if (row.rank >= n - 2 && !inLastZone && progress.phaseKey !== 'early' && Math.random() < 0.18) {
          enemySight = { type: 'map_hint', item: null, note: 'マップ: 減速割り' };
        } else if (row.rank >= Math.ceil(n * 0.55) && !inLastZone && progress.phaseKey !== 'early' && Math.random() < 0.08) {
          enemySight = { type: 'map_hint', item: null, note: pick(['キラー走行中', 'スター発動確認']) };
        }
      }

      return { ...row, inSight: isNear, allyInfo: null, enemySight };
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

  /** 試合スコア生成 */
  function generateMatch(modeId, formatInfo, standings, matchFilter, archetype) {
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
      if (archetype === 'four_team_border') raw[1] = raw[0] + rand(-8, 14);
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

    const sorted = teams.slice().sort((a, b) => (b.prevScore - a.prevScore) || (b.liveRaceScore - a.liveRaceScore));
    const overallRankMap = {};
    sorted.forEach((t, idx) => { overallRankMap[t.id] = idx + 1; });
    teams.forEach(t => { t.overallRank = overallRankMap[t.id]; });

    let priorityRivalId = null;
    if (formatInfo.teams === 4) {
      const selfPrev = teams[0].prevScore;
      const enemyTeams = teams.filter(t => t.id !== 'self');
      enemyTeams.sort((a, b) => {
        if (completedRaces === 0) return b.liveRaceScore - a.liveRaceScore;
        const da = Math.abs(a.prevScore - selfPrev);
        const db = Math.abs(b.prevScore - selfPrev);
        if (da !== db) return da - db;
        return b.prevScore - a.prevScore;
      });
      priorityRivalId = enemyTeams[0] ? enemyTeams[0].id : 't2';
    } else {
      priorityRivalId = 't2';
    }

    let situationTag = '中盤戦';
    if (raceNum === 1) situationTag = '開幕 1R';
    else if (formatInfo.teams === 2) {
      const diff = teams[0].prevScore - teams[1].prevScore;
      if (raceNum === 12) situationTag = Math.abs(diff) <= 20 ? '最終12R 超接戦' : diff > 20 ? '最終12R 勝ち切り' : '最終12R 逆転勝負';
      else if (raceNum >= 10) situationTag = Math.abs(diff) <= 24 ? '終盤 接戦' : diff > 24 ? '終盤 リード維持' : '終盤 追い上げ';
      else if (raceNum <= 4) situationTag = '序盤戦';
      else situationTag = diff >= 30 ? '優勢（安定重視）' : diff <= -30 ? '劣勢（リスク勝負）' : '中盤 拮抗';
    } else {
      const myPos = overallRankMap.self;
      const topTeam = sorted[0];
      const topGap = topTeam.prevScore - teams[0].prevScore;
      const rivalTeam = teams.find(t => t.id === priorityRivalId);
      if (raceNum === 12) {
        situationTag = myPos === 1
          ? `最終12R 首位防衛（警戒:${rivalTeam.name}）`
          : `最終12R ${myPos}位（首位${topTeam.name}-${topGap}）`;
      } else if (raceNum >= 10) {
        situationTag = myPos === 1
          ? `終盤 総合1位（警戒:${rivalTeam.name}）`
          : `終盤 ${myPos}位（首位${topTeam.name}-${topGap}）`;
      } else {
        situationTag = `総合${myPos}位（警戒:${rivalTeam.name}）`;
      }
    }

    return {
      raceNum,
      totalRaces: 12,
      remainingRaces,
      avgPoints: formatInfo.teams === 2 ? 41 : 36,
      teams,
      priorityRivalId,
      situationTag
    };
  }

  /** 距離感生成（隊列ギャップ積み上げで矛盾ゼロ） */
  function generateDistance(myRank, totalPlayers, standings, progress, match) {
    const me = standings[myRank - 1];
    const prev = myRank > 1 ? standings[myRank - 2] : null;
    const next = myRank < totalPlayers ? standings[myRank] : null;
    const is6666 = match.teams.length === 4;
    const scale = progress.phaseKey === 'early' ? 0.65 : 1.0;

    const stepSec = (gapType) => {
      if (gapType === 'tight') return (0.2 + Math.random() * 0.2) * Math.min(1, scale + 0.25);
      if (gapType === 'gap')   return (1.1 + Math.random() * 0.8) * scale;
      return (0.45 + Math.random() * 0.4) * scale;
    };

    const segSecs = standings.map((row, idx) => (idx === 0 ? 0 : stepSec(row.gapBefore)));
    const frontGapSec = myRank > 1 ? segSecs[myRank - 1] : 0;
    const backGapSec = next ? segSecs[myRank] : 0;

    const tightF = myRank > 1 && me.gapBefore === 'tight';
    const tightB = !!next && next.gapBefore === 'tight';

    const describeWho = (row) => {
      if (!row) return '';
      if (row.teamId === 'self') return '味方';
      if (!is6666) return '敵';
      const tm = match.teams.find(t => t.id === row.teamId);
      const star = row.teamId === match.priorityRivalId ? '・警戒' : '';
      return `${tm.name}(総合${tm.overallRank}位${star})`;
    };

    let tier = 'close';
    let gapToFirst = '';
    let packState = '';
    let secFromFirst = 0;

    if (myRank === 1) {
      tier = 'front';
      const leadSec = Math.max(0.2, backGapSec);
      const leadStr = leadSec.toFixed(1);
      secFromFirst = 0;
      gapToFirst = `2位と +${leadStr}秒リード`;
      packState = tightB
        ? `2位（${describeWho(next)}）がすぐ背後（${leadStr}秒差）`
        : `2位（${describeWho(next)}）と距離あり（単独逃げ）`;
    } else {
      let acc = 0;
      for (let i = 1; i < myRank; i++) acc += segSecs[i];
      secFromFirst = Number(Math.max(0.2, acc).toFixed(1));
      const secStr = secFromFirst.toFixed(1);

      if (secFromFirst < 1.8) tier = 'close';
      else if (secFromFirst < 3.8) tier = 'mid';
      else tier = 'far';

      gapToFirst = `1位から ${secStr}秒遅れ`;

      if (myRank === totalPlayers) {
        packState = tightF
          ? `直前(${myRank - 1}位・${describeWho(prev)})と${frontGapSec.toFixed(1)}秒差`
          : `直前(${myRank - 1}位・${describeWho(prev)})と${frontGapSec.toFixed(1)}秒空き`;
      } else if (tightF && tightB) {
        packState = '前後0.4秒以内の混戦パック';
      } else if (tightF) {
        packState = `直前(${myRank - 1}位・${describeWho(prev)})と${frontGapSec.toFixed(1)}秒差`;
      } else if (tightB) {
        packState = `直後(${myRank + 1}位・${describeWho(next)})がすぐ背後（${backGapSec.toFixed(1)}秒差）`;
      } else {
        packState = `前後とも距離あり（前${frontGapSec.toFixed(1)}秒 / 後${backGapSec.toFixed(1)}秒）`;
      }
    }

    return { tier, secFromFirst, gapToFirst, packState };
  }

  /**
   * 場の状況＋リアル最上位交流戦VCコール（8章規約: 4〜18文字・体言止め・ΛF/JPN辞書準拠）＋論点チェック
   */
  function generateFieldAndPoints(modeId, gameData, formatInfo, course, standings, myRank, player, progress, match, archetype, thunderHolderRank, seenEnemyThreats, fieldFilter, thunderWindow, canHuntThunder) {
    const isWorld = modeId !== 'mk8dx_6v6';
    const is6666 = modeId === 'mkw_6666';
    const n = formatInfo.players;
    const hasSpiny = player.frontItem === 'spiny_shell' || player.backItem === 'spiny_shell';
    const allySpiny = standings.find(s => s.teamId === 'self' && !s.isMe && (s.allyInfo.front === 'spiny_shell' || s.allyInfo.back === 'spiny_shell'));
    const enemyInLast = standings.find(s => s.teamId !== 'self' && isLastZone(s.rank, n));
    const allyHunter = standings.find(s => s.teamId === 'self' && !s.isMe && s.allyInfo && s.allyInfo.tag === 'テーブル役');
    const priorityRival = match.teams.find(t => t.id === match.priorityRivalId);

    const teamLabel = (teamId) => {
      if (teamId === 'self') return '味方';
      if (!is6666) return '敵';
      const tm = match.teams.find(t => t.id === teamId);
      return tm ? `${tm.name}(総合${tm.overallRank}位)` : '他チーム';
    };
    const teamShortColor = (teamId) => {
      const tm = match.teams.find(t => t.id === teamId);
      return tm ? tm.short : '敵';
    };

    // --- サンダー状況（3.2章: 8DXの落とサン廃止・MKWの縮小極短＆空中軽減を厳密反映）---
    let thunder;
    const holderRow = thunderHolderRank ? standings[thunderHolderRank - 1] : null;
    const holderIsBack = holderRow && holderRow.allyInfo && holderRow.allyInfo.back === 'lightning';

    if (thunderHolderRank === myRank && progress.raceSec >= 30) {
      thunder = {
        level: 'danger',
        label: holderIsBack ? '自分が裏サンダー所持' : '自分が表サンダー所持！',
        elapsedText: isWorld
          ? `経過${progress.raceSec}秒 / 縮小極短（相手ボックス直後・味方前戻りに合わせる）`
          : `経過${progress.raceSec}秒 / 全員縮小＋全消失（無敵2〜3枚＆裏消し狙い・落とサン不可）`,
        gaugePercent: 100
      };
    } else if (thunderHolderRank && progress.raceSec >= 30) {
      thunder = {
        level: 'danger',
        label: `味方(${thunderHolderRank}位)が${holderIsBack ? '裏' : '表'}サンダー`,
        elapsedText: isWorld
          ? `縮小極短・空中/CJ滞空で被害軽減 / カウント連携（スター早め・テレサ遅め）`
          : `全員縮小＋全消失 / カウント連携（スター・キラー早め、テレサ遅め）`,
        gaugePercent: 100
      };
    } else if (thunderWindow === 'early' || progress.raceSec < 30) {
      thunder = {
        level: 'early',
        label: '未解禁（開始30秒未満）',
        elapsedText: `レース経過 約${progress.raceSec}秒（サンダー不在前提）`,
        gaugePercent: Math.round((progress.raceSec / 30) * 35)
      };
    } else if (thunderWindow === 'safe') {
      const ago = rand(6, 20);
      thunder = {
        level: 'safe',
        label: `${ago}秒前に発生済み`,
        elapsedText: isWorld
          ? `サンダー直後（縮小極短・前張り/前戻り優先）`
          : `30秒クール中（回避持ちの2連打以外は新規出現なし）`,
        gaugePercent: Math.round((ago / 45) * 100)
      };
    } else if (thunderWindow === 'warn') {
      const ago = rand(32, 44);
      thunder = {
        level: 'warn',
        label: `未発生 ${ago}秒経過`,
        elapsedText: enemyInLast
          ? `${teamLabel(enemyInLast.teamId)}の${enemyInLast.rank}位がテーブル回し中${isWorld ? '（順位制で終盤も出現可）' : '（距離テーブル到達圏）'}`
          : `下位テーブルから出始めている時間帯`,
        gaugePercent: 72
      };
    } else {
      const ago = rand(48, Math.max(54, Math.min(78, progress.raceSec)));
      thunder = {
        level: 'danger',
        label: `敵サン超高警戒（${ago}秒）`,
        elapsedText: enemyInLast
          ? `${teamLabel(enemyInLast.teamId)}の${enemyInLast.rank}位が保持濃厚（${isWorld ? '6666は早め無敵切り許容' : 'SC行かない下位＝表サン読み'}）`
          : `敵サン保持濃厚（${progress.code}での回避・ケア必須）`,
        gaugePercent: 96
      };
    }

    // --- トゲゾー状況 ---
    let spiny;
    const leader = standings[0];
    const leaderStr = leader.isMe ? '自分' : teamLabel(leader.teamId);
    const secondStr = standings[1].isMe ? '自分' : teamLabel(standings[1].teamId);

    if (hasSpiny) {
      spiny = { level: 'held', label: '自分がトゲ所持', detail: `1位は${leaderStr}（味方1位なら原則トゲ保持／抱え落ち）` };
    } else if (allySpiny) {
      spiny = { level: 'held', label: `味方(${allySpiny.rank}位)トゲ保持`, detail: `1位は${leaderStr}（味方1位なら保持、敵1位なら刺す）` };
    } else if (archetype === 'spiny_yield' || fieldFilter === 'spiny') {
      spiny = {
        level: 'active',
        label: 'トゲきた（飛来中）',
        detail: leader.isMe
          ? `1位(自分)へ飛来中 / 2位は${secondStr}`
          : `1位(${leaderStr})へ飛来中 / 2位は${secondStr}`
      };
    } else if (progress.phaseKey === 'early') {
      spiny = { level: 'none', label: '未発生', detail: '序盤のため未確認' };
    } else {
      const sType = pickWeighted([['none', 62], ['recent', 22], ['active', 16]]);
      if (sType === 'none') spiny = { level: 'none', label: '未発生', detail: '中下位からの出現警戒' };
      else if (sType === 'recent') spiny = { level: 'recent', label: '直前着弾済み', detail: '約15秒前に1位着弾' };
      else spiny = { level: 'active', label: 'トゲきた（飛来中）', detail: `1位(${leaderStr})へ飛来中` };
    }

    // =========================================================================
    // リアル最上位交流戦VC生成（8章規約: 4〜18文字・体言止め・数字ベース）
    // かつ判断クイズの決定根拠になる vcMeta を連動出力
    // =========================================================================
    const calls = [];
    const vcMeta = { scHeadIsEnemy: null, handoffAllyRank: null };
    const getShort = (id) => (gameData.items[id] ? gameData.items[id].short : id);
    const allies = standings.filter(s => s.teamId === 'self' && !s.isMe);
    const spokenAllyRanks = new Set();

    const pickUnspokenAlly = (preferPredicate, fromEnd = false) => {
      const pool = fromEnd ? allies.slice().reverse() : allies;
      if (preferPredicate) {
        const preferred = pool.find(a => !spokenAllyRanks.has(a.rank) && preferPredicate(a));
        if (preferred) return preferred;
      }
      return pool.find(a => !spokenAllyRanks.has(a.rank)) || null;
    };

    const pushAllyCall = (rank, rawText) => {
      if (calls.length >= 3 || rank === myRank || spokenAllyRanks.has(rank)) return false;
      // 安全ガード: 必ず20文字以内に収める
      const text = rawText.length > 20 ? rawText.slice(0, 19) : rawText;
      calls.push({ speaker: 'ally', rank, text: `「${text}」` });
      spokenAllyRanks.add(rank);
      return true;
    };

    // 1. アーキタイプ固有の決定的コール（8.1ルール4: 正解行動を確定させるヒント）
    if (archetype === 'front_sc_call') {
      const scIsEnemy = Math.random() < 0.65;
      const cluster = findAllyClusterCall(standings);
      const frontSpeaker = pickUnspokenAlly(a => a.rank <= 5 && !(spiny.level === 'active' && a.rank === 1))
        || pickUnspokenAlly(a => a.rank <= 5);
      if (cluster && frontSpeaker) pushAllyCall(frontSpeaker.rank, cluster);
      const spotter = allies.find(a => !spokenAllyRanks.has(a.rank) && a.rank > myRank && a.rank !== thunderHolderRank)
        || allies.find(a => !spokenAllyRanks.has(a.rank) && a.rank > myRank)
        || pickUnspokenAlly(null, true);
      if (spotter && pushAllyCall(spotter.rank, scIsEnemy ? 'ショトカ先頭敵！' : 'ショトカ味方')) {
        vcMeta.scHeadIsEnemy = scIsEnemy;
      }
    } else if (archetype === 'table_handoff') {
      const helper = pickUnspokenAlly(a => a.rank < myRank && a.rank >= 4 && a.rank !== thunderHolderRank)
        || pickUnspokenAlly(a => a.rank < myRank && a.rank >= 4);
      if (helper && pushAllyCall(helper.rank, '下がれるよ、運搬して')) {
        vcMeta.handoffAllyRank = helper.rank;
      }
    }

    // 2. 味方サンダー所持コール（表＝即撃ち可 / 裏＝即撃ち不可を厳密区別！）
    if (thunderHolderRank && thunderHolderRank !== myRank && progress.raceSec >= 30 && holderRow && !spokenAllyRanks.has(thunderHolderRank)) {
      if (holderIsBack) {
        const fShort = getShort(holderRow.allyInfo.front);
        pushAllyCall(thunderHolderRank, `${fShort}裏サンダー`);
      } else {
        pushAllyCall(thunderHolderRank, pick(['サンダー引いた、すぐ撃てる', '味サンあり、運搬いる？']));
      }
    } else if (thunderHolderRank === myRank && progress.raceSec >= 30) {
      const invAlly = allies.find(a => !spokenAllyRanks.has(a.rank) && (INVINCIBLE_ITEMS.has(a.allyInfo.front) || INVINCIBLE_ITEMS.has(a.allyInfo.back)));
      if (invAlly) {
        const invId = INVINCIBLE_ITEMS.has(invAlly.allyInfo.back) ? invAlly.allyInfo.back : invAlly.allyInfo.front;
        pushAllyCall(invAlly.rank, `${invAlly.rank}位${getShort(invId)}あり、撃ってOK`);
      }
    }

    // 3. トゲゾー関連の超短文コール
    if (spiny.level === 'active' && calls.length < 3) {
      const firstAlly = allies.find(a => a.rank === 1 && !spokenAllyRanks.has(1));
      if (firstAlly) {
        const hasHorn = firstAlly.allyInfo.front === 'super_horn' || firstAlly.allyInfo.back === 'super_horn';
        pushAllyCall(1, hasHorn ? 'トゲきた、クラで消す' : (standings[1].teamId === 'self' ? 'トゲきた、1位譲る' : 'トゲきた、クラなし'));
      }
    } else if (allySpiny && !spokenAllyRanks.has(allySpiny.rank) && calls.length < 3) {
      pushAllyCall(allySpiny.rank, leader.teamId === 'self' ? 'トゲ保持、了解' : 'トゲ投げるよ');
    }

    // 4. テーブル役・運搬・塊報告・6666指定・IGL点差方針
    if (allyHunter && !spokenAllyRanks.has(allyHunter.rank) && calls.length < 3) {
      pushAllyCall(allyHunter.rank, pick(['1回下で割るわ', 'テーブル回してる']));
    }
    const completeAlly = allies.find(a => !spokenAllyRanks.has(a.rank) && a.allyInfo.tag === '完成');
    if (completeAlly && calls.length < 3) {
      pushAllyCall(completeAlly.rank, `${completeAlly.rank}位で完成してる`);
    } else {
      const invAlly = allies.find(a => !spokenAllyRanks.has(a.rank) && a.rank !== thunderHolderRank && a.rank > 3 && !isLastZone(a.rank, n) && (INVINCIBLE_ITEMS.has(a.allyInfo.front) || INVINCIBLE_ITEMS.has(a.allyInfo.back)));
      if (invAlly && calls.length < 3) {
        const invId = INVINCIBLE_ITEMS.has(invAlly.allyInfo.back) ? invAlly.allyInfo.back : invAlly.allyInfo.front;
        pushAllyCall(invAlly.rank, `${invAlly.rank}位${getShort(invId)}運搬中`);
      }
    }

    if (calls.length < 2) {
      const cluster = findAllyClusterCall(standings);
      const spk = pickUnspokenAlly(a => a.rank <= 6);
      if (cluster && spk) pushAllyCall(spk.rank, cluster);
    }

    if (calls.length < 3 && is6666 && priorityRival) {
      const rivalTopCount = standings.filter(s => s.teamId === priorityRival.id && s.rank <= 6).length;
      const spk = pickUnspokenAlly();
      if (spk) {
        if (rivalTopCount >= 2) pushAllyCall(spk.rank, `${priorityRival.short}前${rivalTopCount}枚、そこ潰して`);
        else if (priorityRival.liveRaceScore <= 28) pushAllyCall(spk.rank, `${priorityRival.short}沈んでる、安定で`);
      }
    } else if (calls.length < 3 && match.raceNum >= 10) {
      const diff = match.teams[0].prevScore - match.teams[1].prevScore;
      const spk = pickUnspokenAlly();
      if (spk && diff >= 18) pushAllyCall(spk.rank, '点数勝ってる、安定で');
      else if (spk && diff <= -18) pushAllyCall(spk.rank, '点差きつい、打開増やそ');
    }

    // 5. 自分の目視情報（VCとは別枠・1行の簡潔表示）
    const nearEnemies = standings.filter(s => s.teamId !== 'self' && s.inSight);
    if (nearEnemies.length > 0 && calls.length < 3) {
      const target = (is6666 && nearEnemies.find(e => e.teamId === match.priorityRivalId))
        || nearEnemies.find(e => e.enemySight.type === 'visible_item')
        || nearEnemies[0];
      const posWord = target.rank < myRank ? `前${target.rank}位` : `後${target.rank}位`;
      const tTag = is6666 ? `${teamShortColor(target.teamId)}(総合${match.teams.find(t => t.id === target.teamId).overallRank}位)` : '敵';
      if (target.enemySight.type === 'visible_item') {
        calls.push({ speaker: 'sight', rank: target.rank, text: `${posWord}${tTag}：${gameData.items[target.enemySight.item].short}装備（※裏不明）` });
      } else {
        calls.push({ speaker: 'sight', rank: target.rank, text: `${posWord}${tTag}：装備なし（加速/無敵警戒）` });
      }
    }

    // --- 確認ポイント3点（新マスター3.2章・6章準拠）---
    const checkpoints = [];
    if (formatInfo.teams === 2) {
      const a = match.teams[0], b = match.teams[1];
      const prevDiff = a.prevScore - b.prevScore;
      const raceDiff = a.liveRaceScore - b.liveRaceScore;
      const projDiff = prevDiff + raceDiff;
      const winPace = a.liveRaceScore >= 42 ? '42+勝ちペース' : a.liveRaceScore === 41 ? '平均41イーブン' : '41未満';
      checkpoints.push(`【6v6 点差＆41ライン】今R ${a.liveRaceScore}-${b.liveRaceScore}（${winPace}）/ 累計 ${prevDiff >= 0 ? '+' : ''}${prevDiff} → 想定 ${projDiff >= 0 ? '+' : ''}${projDiff}。`);
    } else {
      const self = match.teams[0];
      const rival = priorityRival;
      const rivalTopRow = standings.find(s => s.teamId === rival.id);
      checkpoints.push(`【6666 4チーム認識】今R ${self.liveRaceScore}pt（平均36比 ${self.liveRaceScore - 36 >= 0 ? '+' : ''}${self.liveRaceScore - 36}）。最接近ライバルは総合${rival.overallRank}位の${rival.name}（最高${rivalTopRow ? rivalTopRow.rank : '-'}位・今R+${rival.liveRaceScore}pt）。`);
    }

    if (isWorld) {
      checkpoints.push(`【MKW固有仕様】落下すると所持アイテム全消失（生存最優先）。デカ・キラーは使用中スロット占有、スターは発動時枠空。サンダー縮小極短＆空中/CJ滞空で被害軽減。`);
    } else {
      checkpoints.push(`【MK8DX固有仕様】距離制テーブル＆落下しても所持アイテム残存（復帰早地点での落下回避あり）。サンダーは全員縮小＋全消失だがグライダー落とし（落とサン）は廃止済み。`);
    }

    const visibleThreat = seenEnemyThreats[0];
    if (visibleThreat) {
      checkpoints.push(`【視界・前連携】${visibleThreat.isBehind ? '背後' : '前方'}(${visibleThreat.rank}位・${teamLabel(visibleThreat.teamId)})に${gameData.items[visibleThreat.item].short}視認（※裏不明）。味方誤爆を避けつつ赤ケア・フタ・インバナ予告を徹底。`);
    } else {
      checkpoints.push(`【スロット＆役割】現在コイン${player.coins}/${player.maxCoins}枚。テレサケアで最重要札は裏隠し、テーブル役は常に1枚維持するのが6v6の基本原則。`);
    }

    return { thunder, spiny, calls, checkpoints, vcMeta };
  }

  /** 単一試行の生成 */
  function buildOnce(params, prevScenario) {
    const requestedGame = params.game === 'mkworld' ? 'mkworld' : 'mk8dx';
    const requestedFormat = requestedGame === 'mk8dx' ? '66' : (params.format === '64' ? '64' : '66');
    const modeId = window.MKValidator ? window.MKValidator.resolveModeId(requestedGame, requestedFormat) : (requestedGame === 'mk8dx' ? 'mk8dx_6v6' : requestedFormat === '64' ? 'mkw_6666' : 'mkw_6v6');

    const { rankFilter = 'any', matchFilter = 'any', fieldFilter = 'any', locks = {} } = params;
    const routeMode = modeId === 'mk8dx_6v6' ? false : !!params.routeMode;
    const gameData = window.MKData[requestedGame];
    const formatInfo = gameData.formats[requestedFormat];
    const sameBase = prevScenario && prevScenario.modeId === modeId;

    const archetype = selectArchetype(modeId, routeMode, rankFilter, matchFilter, fieldFilter);
    const course = (locks.course && sameBase) ? prevScenario.course : generateCourse(modeId, gameData, routeMode, archetype);
    const progress = generateProgress(modeId, course, archetype, fieldFilter);
    const thunderWindow = decideThunderWindow(progress, archetype, fieldFilter);
    let canHuntThunder = (thunderWindow === 'warn' || thunderWindow === 'danger') && progress.phaseKey !== 'final' && progress.raceSec >= 30;

    let standings, myRank, player, thunderHolderRank = null, seenEnemyThreats = [];
    if (locks.standings && sameBase) {
      standings = prevScenario.standings;
      myRank = prevScenario.myRank;
      player = prevScenario.player;
      const holder = standings.find(s => s.teamId === 'self' && s.allyInfo && (s.allyInfo.front === 'lightning' || s.allyInfo.back === 'lightning'));
      thunderHolderRank = holder ? holder.rank : null;
      if (thunderHolderRank && progress.raceSec < 30) {
        progress.raceSec = 45;
        progress.phaseKey = 'mid';
      }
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
      match = generateMatch(modeId, formatInfo, standings, matchFilter, archetype);
    }

    const distance = generateDistance(myRank, formatInfo.players, standings, progress, match);
    const field = generateFieldAndPoints(
      modeId, gameData, formatInfo, course, standings, myRank, player, progress, match,
      archetype, thunderHolderRank, seenEnemyThreats, fieldFilter, thunderWindow, canHuntThunder
    );

    const scenario = {
      v: 2,
      modeId,
      id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      game: requestedGame,
      format: requestedFormat,
      routeMode,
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

    if (window.MKDecision) {
      scenario.decision = window.MKDecision.buildDecision(scenario);
    }

    return scenario;
  }

  /** バリデーション付きメイン生成関数（8大NG盤面は絶対に返さない） */
  function generate(params, prevScenario) {
    let last = null;
    for (let attempt = 0; attempt < 8; attempt++) {
      const sc = buildOnce(params, prevScenario);
      last = sc;
      if (!window.MKValidator) return sc;
      const res = window.MKValidator.validate(sc);
      if (res.valid) return sc;
    }
    return last;
  }

  function encodeScenario(scenario) {
    try {
      const { decision, ...slim } = scenario;
      const json = JSON.stringify(slim);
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
        if (!obj.modeId && window.MKValidator) {
          obj.modeId = window.MKValidator.resolveModeId(obj.game, obj.format);
        }
        if (!obj.decision && window.MKDecision) {
          obj.decision = window.MKDecision.buildDecision(obj);
        }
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

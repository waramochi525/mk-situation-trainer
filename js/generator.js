/**
 * マリオカート交流戦 状況生成エンジン & URLエンコーダー/デコーダー
 * 順位・距離・アイテム・スコア・サンダー/トゲゾー・VCコールの整合性を完全保持
 */
window.MKGenerator = (function () {
  const STYLE_LABELS = {
    front: '前張り寄り',
    bag: '打開寄り',
    balanced: 'バランス',
    chaos: '混戦・運要素強'
  };

  const TEAM_META_66 = [
    { id: 'self', name: '自チーム', short: '自', color: 'blue' },
    { id: 't2',   name: '相手チーム', short: '敵', color: 'red' }
  ];

  const TEAM_META_64 = [
    { id: 'self', name: '自チーム', short: '青', color: 'blue' },
    { id: 't2',   name: '赤チーム', short: '赤', color: 'red' },
    { id: 't3',   name: '黄チーム', short: '黄', color: 'amber' },
    { id: 't4',   name: '緑チーム', short: '緑', color: 'green' }
  ];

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
    return STYLE_LABELS[style] || 'バランス';
  }

  /** コース選定 */
  function generateCourse(gameData, routeMode) {
    if (gameData.id === 'mkworld' && routeMode && Math.random() < 0.55) {
      const candidates = gameData.courses.filter(c => c.next && c.next.length > 0);
      const fromCourse = pick(candidates);
      const toId = pick(fromCourse.next);
      const toCourse = gameData.courses.find(c => c.id === toId) || fromCourse;
      return {
        id: `${fromCourse.id}__${toCourse.id}`,
        name: `${fromCourse.name} → ${toCourse.name}`,
        fromName: fromCourse.name,
        toName: toCourse.name,
        subLabel: `${fromCourse.area} → ${toCourse.area}`,
        style: toCourse.style,
        isRoute: true,
        laps: 1,
        isSection: false
      };
    }
    const c = pick(gameData.courses);
    return {
      id: c.id,
      name: c.name,
      fromName: null,
      toName: c.name,
      subLabel: c.cup || c.area || '',
      style: c.style,
      isRoute: false,
      laps: c.laps || 3,
      isSection: !!c.isSection
    };
  }

  /** レース進行度生成 */
  function generateProgress(course, fieldFilter) {
    const requireMidOrLate = fieldFilter === 'thunder' || fieldFilter === 'spiny';

    const spotDetails = {
      early: ['第1アイテム割った直後', 'ダブルアイテム手前', '序盤のコイン回収区間', '最初のSCポイント手前'],
      mid:   ['ダブルアイテム直前', 'アイテム交換ゾーン通過直後', '中盤のダートSC手前', 'グライダー／分岐エリア付近', '直線〜中盤コーナー入口'],
      late:  ['終盤のダブルアイテム手前', 'ラスト前の大型SC付近', 'アイテム割った直後（残り半周）', '終盤の混戦コーナー入口'],
      final: ['最終アイテム割った直後', '最後のSCポイント直前', '最終コーナー手前（ゴールまで約8秒）', 'ゴール前ストレート入口']
    };

    if (course.isRoute) {
      const stages = requireMidOrLate
        ? [
            { lapLabel: '道中エリア 中盤', percent: 48, phaseKey: 'mid' },
            { lapLabel: '道中エリア 終盤（現地突入直前）', percent: 70, phaseKey: 'late' },
            { lapLabel: '最終周（現地1ラップ 序盤）', percent: 80, phaseKey: 'late' },
            { lapLabel: '最終周（現地1ラップ 終盤）', percent: 93, phaseKey: 'final' }
          ]
        : [
            { lapLabel: '道中エリア 序盤', percent: 24, phaseKey: 'early' },
            { lapLabel: '道中エリア 中盤', percent: 48, phaseKey: 'mid' },
            { lapLabel: '道中エリア 終盤（現地突入直前）', percent: 70, phaseKey: 'late' },
            { lapLabel: '最終周（現地1ラップ 序盤）', percent: 82, phaseKey: 'late' },
            { lapLabel: '最終周（現地1ラップ 終盤）', percent: 93, phaseKey: 'final' }
          ];
      const st = pick(stages);
      return { ...st, detailLabel: pick(spotDetails[st.phaseKey]) };
    }

    if (course.isSection) {
      const stages = requireMidOrLate
        ? [
            { lapLabel: 'セクション2 中盤', percent: 50, phaseKey: 'mid' },
            { lapLabel: 'セクション2 終盤', percent: 65, phaseKey: 'mid' },
            { lapLabel: 'セクション3 序盤', percent: 76, phaseKey: 'late' },
            { lapLabel: 'セクション3 後半', percent: 92, phaseKey: 'final' }
          ]
        : [
            { lapLabel: 'セクション1 後半', percent: 28, phaseKey: 'early' },
            { lapLabel: 'セクション2 中盤', percent: 50, phaseKey: 'mid' },
            { lapLabel: 'セクション2 終盤', percent: 65, phaseKey: 'mid' },
            { lapLabel: 'セクション3 序盤', percent: 78, phaseKey: 'late' },
            { lapLabel: 'セクション3 後半', percent: 92, phaseKey: 'final' }
          ];
      const st = pick(stages);
      return { ...st, detailLabel: pick(spotDetails[st.phaseKey]) };
    }

    if (course.laps === 7) {
      // ベビィパーク専用
      const lap = requireMidOrLate ? rand(4, 7) : rand(2, 7);
      const phaseKey = lap <= 2 ? 'early' : lap <= 5 ? 'mid' : lap === 6 ? 'late' : 'final';
      return {
        lapLabel: `${lap}周目 / 7周`,
        detailLabel: pick(spotDetails[phaseKey]),
        percent: Math.round((lap / 7) * 95),
        phaseKey
      };
    }

    const totalLaps = course.laps || 3;
    const stages = requireMidOrLate
      ? [
          { lapLabel: `2周目 中盤`, percent: 50, phaseKey: 'mid' },
          { lapLabel: `2周目 後半`, percent: 64, phaseKey: 'mid' },
          { lapLabel: `${totalLaps}周目（ファイナル）序盤`, percent: 74, phaseKey: 'late' },
          { lapLabel: `${totalLaps}周目（ファイナル）中盤`, percent: 84, phaseKey: 'late' },
          { lapLabel: `${totalLaps}周目（ファイナル）終盤`, percent: 94, phaseKey: 'final' }
        ]
      : [
          { lapLabel: `1周目 後半`, percent: 26, phaseKey: 'early' },
          { lapLabel: `2周目 序盤`, percent: 40, phaseKey: 'mid' },
          { lapLabel: `2周目 中盤`, percent: 52, phaseKey: 'mid' },
          { lapLabel: `2周目 後半`, percent: 64, phaseKey: 'mid' },
          { lapLabel: `${totalLaps}周目（ファイナル）序盤`, percent: 74, phaseKey: 'late' },
          { lapLabel: `${totalLaps}周目（ファイナル）中盤`, percent: 84, phaseKey: 'late' },
          { lapLabel: `${totalLaps}周目（ファイナル）終盤`, percent: 94, phaseKey: 'final' }
        ];
    const st = pick(stages);
    return { ...st, detailLabel: pick(spotDetails[st.phaseKey]) };
  }

  /** 順位表（チーム配置＆隊列ギャップ）生成 */
  function generateStandings(formatInfo, rankFilter) {
    const teamMetas = formatInfo.teams === 2 ? TEAM_META_66 : TEAM_META_64;
    const pool = [];
    for (const tm of teamMetas) {
      for (let i = 0; i < formatInfo.teamSize; i++) {
        pool.push(tm.id);
      }
    }
    const shuffledTeams = shuffle(pool);

    // 自分の順位を決定
    let minRank = 1;
    let maxRank = formatInfo.players;
    if (rankFilter === 'top') {
      minRank = 1;
      maxRank = formatInfo.players === 12 ? 4 : 6;
    } else if (rankFilter === 'mid') {
      minRank = formatInfo.players === 12 ? 5 : 7;
      maxRank = formatInfo.players === 12 ? 8 : 16;
    } else if (rankFilter === 'bottom') {
      minRank = formatInfo.players === 12 ? 9 : 17;
      maxRank = formatInfo.players;
    }

    // 自チームの順位一覧からフィルター内の順位を1つ選ぶ
    let selfIndices = [];
    shuffledTeams.forEach((tid, idx) => {
      if (tid === 'self') selfIndices.push(idx);
    });
    let eligible = selfIndices.filter(idx => (idx + 1) >= minRank && (idx + 1) <= maxRank);
    if (eligible.length === 0) {
      // 該当枠に自チームがいなければ、枠内ランダム位置と自チーム1人をスワップ
      const targetIdx = rand(minRank - 1, maxRank - 1);
      const swapFrom = pick(selfIndices);
      [shuffledTeams[targetIdx], shuffledTeams[swapFrom]] = [shuffledTeams[swapFrom], shuffledTeams[targetIdx]];
      eligible = [targetIdx];
    }
    const myIdx = pick(eligible);

    // 隊列のパック（団子/ギャップ）生成
    const standings = shuffledTeams.map((teamId, idx) => {
      let gapBefore = 'none';
      if (idx > 0) {
        const r = Math.random();
        gapBefore = r < 0.24 ? 'gap' : r < 0.72 ? 'tight' : 'normal';
      }
      return {
        rank: idx + 1,
        teamId,
        isMe: idx === myIdx,
        points: formatInfo.points[idx],
        gapBefore
      };
    });

    return { standings, myRank: myIdx + 1 };
  }

  /** 1位との距離感＆前後の間隔生成 */
  function generateDistance(myRank, totalPlayers, standings, progress) {
    const ratio = (myRank - 1) / Math.max(1, totalPlayers - 1);
    const me = standings[myRank - 1];
    const next = standings[myRank] || null;
    const isTightFront = me.gapBefore === 'tight';
    const isTightBack = next && next.gapBefore === 'tight';

    let tier = 'close';
    let gapToFirst = '';
    let packState = '';

    if (myRank === 1) {
      tier = 'front';
      const leadSec = progress.phaseKey === 'early'
        ? (0.4 + Math.random() * 1.1).toFixed(1)
        : (0.3 + Math.random() * 3.2).toFixed(1);
      gapToFirst = Number(leadSec) >= 2.2
        ? `単独1位（2位と約${leadSec}秒差の独走）`
        : `1位走行中（2位が約${leadSec}秒後ろに迫る）`;
      packState = isTightBack ? '2位がすぐ背後（スリップ圏内）' : '後続とやや距離あり（安全圏）';
    } else {
      const baseSec = ratio * (progress.phaseKey === 'early' ? 3.2 : 6.2);
      const jitter = (Math.random() - 0.35) * 1.8;
      const sec = Math.max(0.3, baseSec + jitter);
      const secStr = sec.toFixed(1);

      if (sec < 1.8) tier = 'close';
      else if (sec < 4.0) tier = 'mid';
      else tier = 'far';

      if (tier === 'close') gapToFirst = `1位と約${secStr}秒差（十分射程圏内）`;
      else if (tier === 'mid') gapToFirst = `1位と約${secStr}秒差（中距離パック）`;
      else gapToFirst = `1位と約${secStr}秒差（大きく離れて打開距離）`;

      if (isTightFront && isTightBack) {
        packState = '前後0.4秒以内の大混戦パック（被弾注意）';
      } else if (isTightFront) {
        packState = `直前(${myRank - 1}位)と0.3秒差（抜き合い・被弾圏）`;
      } else if (isTightBack) {
        packState = `直後(${myRank + 1}位)にぴったり付かれている`;
      } else {
        packState = '前後に1秒以上のスペースあり（走りやすい）';
      }
    }

    return { tier, gapToFirst, packState };
  }

  /** 試合スコア・残りレース数生成 */
  function generateMatch(formatInfo, standings, matchFilter) {
    let raceNum;
    if (matchFilter === 'early') raceNum = rand(1, 4);
    else if (matchFilter === 'mid') raceNum = rand(5, 9);
    else if (matchFilter === 'clutch') raceNum = rand(10, 12);
    else raceNum = rand(1, 12);

    const remainingRaces = 12 - raceNum + 1; // このレースを含めた残りレース数
    const completedRaces = raceNum - 1;
    const totalPrevPts = completedRaces * formatInfo.totalRacePoints;

    // 暫定（このレースの現在順位での）チーム得点
    const liveScores = {};
    const teamMetas = formatInfo.teams === 2 ? TEAM_META_66 : TEAM_META_64;
    teamMetas.forEach(t => { liveScores[t.id] = 0; });
    standings.forEach(row => {
      liveScores[row.teamId] = (liveScores[row.teamId] || 0) + row.points;
    });

    const prevScores = {};
    if (completedRaces === 0) {
      teamMetas.forEach(t => { prevScores[t.id] = 0; });
    } else if (formatInfo.teams === 2) {
      const avg = totalPrevPts / 2;
      const maxSwing = matchFilter === 'clutch'
        ? Math.min(26, completedRaces * 8)
        : Math.min(85, completedRaces * 14);
      const diffHalf = rand(-maxSwing, maxSwing);
      prevScores.self = Math.round(avg + diffHalf);
      prevScores.t2 = totalPrevPts - prevScores.self;
    } else {
      // 4チーム（64）分配
      const avg = totalPrevPts / 4;
      const spread = matchFilter === 'clutch'
        ? Math.min(24, completedRaces * 6)
        : Math.min(60, completedRaces * 10);
      let raw = teamMetas.map(() => Math.max(0, Math.round(avg + rand(-spread, spread))));
      const sumRaw = raw.reduce((a, b) => a + b, 0) || 1;
      let scaled = raw.map(v => Math.round((v / sumRaw) * totalPrevPts));
      const diffSum = totalPrevPts - scaled.reduce((a, b) => a + b, 0);
      scaled[0] += diffSum;
      teamMetas.forEach((t, i) => { prevScores[t.id] = scaled[i]; });
    }

    const teams = teamMetas.map(t => ({
      ...t,
      prevScore: prevScores[t.id],
      liveRaceScore: liveScores[t.id]
    }));

    // 状況タグ付け
    let situationTag = '中盤の主導権争い';
    if (raceNum === 1) {
      situationTag = '開幕戦（第1レース）';
    } else if (formatInfo.teams === 2) {
      const diff = teams[0].prevScore - teams[1].prevScore;
      if (raceNum === 12) {
        if (Math.abs(diff) <= 20) situationTag = '最終レース 超接戦！';
        else if (diff > 20) situationTag = '最終レース 勝ち切り局面';
        else situationTag = '最終レース 奇跡の逆転狙い';
      } else if (raceNum >= 10) {
        if (Math.abs(diff) <= 25) situationTag = '終盤の超接戦';
        else if (diff > 25) situationTag = '終盤 リード防衛中';
        else situationTag = '終盤 追い上げ必須';
      } else if (raceNum <= 4) {
        situationTag = '序盤戦（流れを掴む局面）';
      } else if (diff >= 35) {
        situationTag = '大量リード中（安定重視）';
      } else if (diff <= -35) {
        situationTag = '大幅ビハインド（リスク勝負）';
      }
    } else {
      // 64（4チーム）
      const sorted = teams.slice().sort((a, b) => b.prevScore - a.prevScore);
      const myPos = sorted.findIndex(t => t.id === 'self') + 1;
      const gapToFirst = sorted[0].prevScore - teams[0].prevScore;
      if (raceNum === 12) {
        situationTag = myPos === 1 ? '最終レース 首位防衛戦！' : gapToFirst <= 25 ? '最終レース 優勝圏内！' : `最終レース 現在${myPos}位`;
      } else if (raceNum >= 10) {
        situationTag = myPos === 1 ? '終盤 総合1位キープ中' : `終盤 現在${myPos}位（首位まで-${gapToFirst}pt）`;
      } else if (raceNum <= 4) {
        situationTag = '序盤戦（4チーム混戦）';
      } else {
        situationTag = `中盤戦 現在総合${myPos}位`;
      }
    }

    return {
      raceNum,
      totalRaces: 12,
      remainingRaces,
      teams,
      situationTag
    };
  }

  /** 自分の手持ちアイテム・コイン生成 */
  function generatePlayerState(gameData, formatInfo, myRank, distance, progress) {
    const pool = gameData.id === 'mk8dx'
      ? gameData.getItemPool(myRank, distance.tier)
      : gameData.getItemPool(myRank, formatInfo.players, distance.tier);

    const frontItem = pickWeighted(pool);

    // 裏アイテム抽選（不自然な重複を除外）
    const noDupItems = new Set(['lightning', 'bullet_bill', 'spiny_shell', 'crazy_eight', 'boo', 'kamek']);
    const filteredPool = pool.filter(([id]) => {
      if (id === frontItem && noDupItems.has(id)) return false;
      // 8DXの1位コイン持ちは裏にコインが出ない仕様
      if (gameData.id === 'mk8dx' && myRank === 1 && frontItem === 'coin' && id === 'coin') return false;
      // 1周目序盤でサンダーは出ない（30秒ルール）
      if (progress.phaseKey === 'early' && id === 'lightning') return false;
      return true;
    });

    // 表アイテムが1周目序盤サンダーだった場合の補正
    let safeFront = frontItem;
    if (progress.phaseKey === 'early' && safeFront === 'lightning') {
      safeFront = 'star';
    }

    const backItem = pickWeighted(filteredPool.length ? filteredPool : pool);

    // コイン枚数（進行度と順位に応じた自然な分布）
    const maxCoins = gameData.maxCoins;
    let coins;
    if (progress.phaseKey === 'early') {
      coins = rand(2, Math.round(maxCoins * 0.65));
    } else if (myRank <= 3) {
      coins = rand(Math.round(maxCoins * 0.5), maxCoins);
    } else {
      coins = rand(Math.round(maxCoins * 0.2), maxCoins);
    }

    const frontMeta = gameData.items[safeFront];
    return {
      frontItem: safeFront,
      backItem,
      coins,
      maxCoins,
      autoTrail: gameData.id === 'mkworld' && !!(frontMeta && frontMeta.autoTrail)
    };
  }

  /** 場の状況（サンダー・トゲゾー・VCコール）生成 */
  function generateField(gameData, formatInfo, standings, myRank, player, progress, match, fieldFilter) {
    const hasLightning = player.frontItem === 'lightning' || player.backItem === 'lightning';
    const hasSpiny = player.frontItem === 'spiny_shell' || player.backItem === 'spiny_shell';

    // --- サンダー状況 ---
    let thunder;
    if (hasLightning) {
      thunder = {
        level: 'danger',
        label: '自分がサンダー保持中！',
        elapsedText: 'いつでも発動可能（味方の無敵・位置と要連携）',
        gaugePercent: 100
      };
    } else if (progress.phaseKey === 'early') {
      thunder = {
        level: 'early',
        label: '解禁前 / 解禁直後',
        elapsedText: 'レース開始から約20〜28秒（まもなく解禁）',
        gaugePercent: 20
      };
    } else {
      const thunderPool = fieldFilter === 'thunder'
        ? [['danger', 70], ['warn', 30]]
        : [['safe', 28], ['warn', 36], ['danger', 36]];
      const tType = pickWeighted(thunderPool);
      if (tType === 'safe') {
        const sec = rand(5, 22);
        thunder = {
          level: 'safe',
          label: '直前に発生（安全圏）',
          elapsedText: `${sec}秒前にサンダー発生済み（クールタイム中）`,
          gaugePercent: Math.round((sec / 45) * 100)
        };
      } else if (tType === 'warn') {
        const sec = rand(30, 44);
        thunder = {
          level: 'warn',
          label: '警戒ゾーン',
          elapsedText: `前回／開始から約${sec}秒経過（下位が出し始めている）`,
          gaugePercent: 72
        };
      } else {
        const sec = rand(48, 72);
        thunder = {
          level: 'danger',
          label: '超高警戒！いつ降ってもおかしくない',
          elapsedText: `約${sec}秒未発生（誰かが温存中の可能性大）`,
          gaugePercent: 96
        };
      }
    }

    // --- トゲゾー状況 ---
    let spiny;
    if (hasSpiny) {
      spiny = {
        level: 'held',
        label: '自分が保持中',
        detail: '1位の味方／敵の状況を見て投げるタイミングを判断'
      };
    } else if (progress.phaseKey === 'early') {
      spiny = {
        level: 'none',
        label: '発生なし',
        detail: 'まだトゲゾーは確認されていない'
      };
    } else {
      const spinyPool = fieldFilter === 'spiny'
        ? [['active', 55], ['held', 45]]
        : [['none', 52], ['recent', 20], ['active', 14], ['held', 14]];
      const sType = pickWeighted(spinyPool);
      const leader = standings[0];
      const leaderIsAlly = leader.teamId === 'self';
      if (sType === 'none') {
        spiny = { level: 'none', label: '発生なし', detail: '直近のトゲゾーは未確認（中下位から出る可能性あり）' };
      } else if (sType === 'recent') {
        spiny = { level: 'recent', label: '直前に着弾済み', detail: '約15秒前に1位へ着弾したばかり（しばらく安全寄り）' };
      } else if (sType === 'active') {
        spiny = {
          level: 'active',
          label: 'トゲゾー飛来中！',
          detail: leaderIsAlly
            ? '現在の1位（味方）に向かって飛来中！巻き込み＆順位交代に注意'
            : '現在の1位（敵）に向かって飛来中！上位で巻き込まれ注意'
        };
      } else {
        spiny = {
          level: 'held',
          label: '下位で保持報告あり',
          detail: '中下位のプレイヤーがトゲゾーを構えているとの情報'
        };
      }
    }

    // --- VCコール＆敵アイテム予測（順位表と100%整合！）---
    const calls = [];
    const allies = standings.filter(s => s.teamId === 'self' && !s.isMe);
    const enemies = standings.filter(s => s.teamId !== 'self');
    const getTeamLabel = (tid) => {
      const t = match.teams.find(x => x.id === tid);
      return t ? t.name : '敵';
    };

    const topAlly = allies.find(a => a.rank <= 3);
    const midAlly = allies.find(a => a.rank >= 4 && a.rank <= (formatInfo.players === 12 ? 8 : 15));
    const lowAlly = allies.slice().reverse().find(a => a.rank >= (formatInfo.players === 12 ? 9 : 16));
    const behindEnemy = standings[myRank] && standings[myRank].teamId !== 'self' ? standings[myRank] : null;
    const aheadEnemy = myRank > 1 && standings[myRank - 2].teamId !== 'self' ? standings[myRank - 2] : null;
    const lowEnemy = enemies.slice().reverse().find(e => e.rank >= (formatInfo.players === 12 ? 9 : 17));

    // 1つ目のコール：サンダー持ち特別コール or 味方コール
    if (hasLightning) {
      if (topAlly) {
        calls.push({ speaker: 'ally', rank: topAlly.rank, text: `「前張ってる！敵の無敵少ないし、タイミング合えばサンダーいつでもOK！」` });
      }
      if (lowAlly) {
        calls.push({ speaker: 'ally', rank: lowAlly.rank, text: `「こっちスター持ってるから、カウントくれたら回避合わせるよ！」` });
      }
    } else {
      if (topAlly && Math.random() < 0.72) {
        const opts = (spiny.level === 'active' && topAlly.rank === 1)
          ? [
              `「トゲゾー飛んできてる！クラクションないからこのまま受けるしかない」`,
              `「1位にトゲ飛来中！ブレーキ踏んで2位に譲るか迷ってる」`,
              `「トゲ来てるけどキノコ（またはクラクション）で回避できそう！」`
            ]
          : [
              `「防御1枚だけ、後ろの${standings[topAlly.rank] ? (standings[topAlly.rank].teamId === 'self' ? '味方' : getTeamLabel(standings[topAlly.rank].teamId)) : '後続'}が近い」`,
              `「クラクション持ち！このまま前張り切りたい」`,
              `「コインほぼカンスト、防御切れたから被弾怖い」`,
              `「前張り安定してる、トゲ来たら譲るか受けるか判断したい」`
            ];
        calls.push({ speaker: 'ally', rank: topAlly.rank, text: pick(opts) });
      }
      if (lowAlly && (thunder.level === 'danger' || thunder.level === 'warn' || Math.random() < 0.6)) {
        const opts = thunder.level === 'danger'
          ? [
              `「スター保持中！サンダー警戒してまだ温存してる」`,
              `「キラー＆キノコ持ち、サンダー見てから一気に打開する」`,
              `「サンダーはこっち引けてない、敵の下位が持ってるかも！」`
            ]
          : [
              `「表キラー裏スターの最強打開セット！最終周で上がる」`,
              `「パワフルキノコでSC狙って中位まで一気に詰める」`,
              `「下位で敵と被ってる、もう1回割ってから上がるわ」`
            ];
        calls.push({ speaker: 'ally', rank: lowAlly.rank, text: pick(opts) });
      } else if (midAlly && calls.length < 2) {
        const opts = [
          `「中位めちゃくちゃ荒れてる、ブーメラン／赤甲羅飛び交ってる」`,
          `「トリキノ温存中、SCで上位パックに追いつけそう」`,
          `「テレサ持ってる、サンダーに合わせて切るつもり」`
        ];
        calls.push({ speaker: 'ally', rank: midAlly.rank, text: pick(opts) });
      }
    }

    // 2〜3つ目のコール：自分の前後の敵や下位の敵予測
    if (behindEnemy && Math.random() < 0.65) {
      const tLabel = getTeamLabel(behindEnemy.teamId);
      const opts = gameData.id === 'mkworld'
        ? [
            `すぐ後ろの${tLabel}(${behindEnemy.rank}位)がアカこうらを後ろ装備で構えている`,
            `すぐ後ろの${tLabel}(${behindEnemy.rank}位)がハンマー／ブーメラン持ちで攻撃圏内`,
            `すぐ後ろの${tLabel}(${behindEnemy.rank}位)がキノコでインを刺そうとしている`
          ]
        : [
            `すぐ後ろの${tLabel}(${behindEnemy.rank}位)がアカこうらを構えているのが見えた`,
            `すぐ後ろの${tLabel}(${behindEnemy.rank}位)がミドリこうら持ちでスナイプ狙い`,
            `すぐ後ろの${tLabel}(${behindEnemy.rank}位)がトリプルアカでプレッシャーをかけてきている`
          ];
      calls.push({ speaker: 'enemy', rank: behindEnemy.rank, text: pick(opts) });
    } else if (aheadEnemy && Math.random() < 0.65) {
      const tLabel = getTeamLabel(aheadEnemy.teamId);
      const opts = [
        `目の前の${tLabel}(${aheadEnemy.rank}位)は防御アイテムなし（バナナ消費済み）`,
        `目の前の${tLabel}(${aheadEnemy.rank}位)がボムへいをケツ付け中（接近注意）`,
        `目の前の${tLabel}(${aheadEnemy.rank}位)は表防御あり・裏に加速系を抱えていそう`
      ];
      calls.push({ speaker: 'enemy', rank: aheadEnemy.rank, text: pick(opts) });
    }

    if (lowEnemy && calls.length < 3) {
      const tLabel = getTeamLabel(lowEnemy.teamId);
      const opts = [
        `${tLabel}(${lowEnemy.rank}位)がさっきアイテム前で減速してダブル割り（強打開アイテム濃厚）`,
        `${tLabel}(${lowEnemy.rank}位)がしばらく下位に張り付き中（サンダー／キラー警戒）`,
        `${tLabel}(${lowEnemy.rank}位)がスターを既に消費したのを確認`
      ];
      calls.push({ speaker: 'enemy', rank: lowEnemy.rank, text: pick(opts) });
    }

    // 64モード専用の総合首位チーム情報
    if (formatInfo.teams === 4 && match.raceNum >= 3) {
      const sorted = match.teams.slice().sort((a, b) => b.prevScore - a.prevScore);
      const rivalTop = sorted.find(t => t.id !== 'self');
      if (rivalTop) {
        const rivalTopRank = standings.find(s => s.teamId === rivalTop.id);
        if (rivalTopRank) {
          calls.push({
            speaker: 'system',
            rank: null,
            text: `総合ライバルの${rivalTop.name}（現在累計${rivalTop.prevScore}pt）は現在最高${rivalTopRank.rank}位・このレース暫定${rivalTop.liveRaceScore}pt`
          });
        }
      }
    }

    return { thunder, spiny, calls: calls.slice(0, 3) };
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

    const course = (locks.course && sameBase)
      ? prevScenario.course
      : generateCourse(gameData, routeMode);

    const progress = generateProgress(course, fieldFilter);

    const { standings, myRank } = (locks.standings && sameBase)
      ? { standings: prevScenario.standings, myRank: prevScenario.myRank }
      : generateStandings(formatInfo, rankFilter);

    const distance = generateDistance(myRank, formatInfo.players, standings, progress);

    let match;
    if (locks.match && sameBase) {
      // 試合スコア（累計）は固定しつつ、このレースの暫定点だけ最新順位表に合わせて再計算
      const liveScores = {};
      prevScenario.match.teams.forEach(t => { liveScores[t.id] = 0; });
      standings.forEach(row => { liveScores[row.teamId] = (liveScores[row.teamId] || 0) + row.points; });
      match = {
        ...prevScenario.match,
        teams: prevScenario.match.teams.map(t => ({ ...t, liveRaceScore: liveScores[t.id] || 0 }))
      };
    } else {
      match = generateMatch(formatInfo, standings, matchFilter);
    }

    const player = generatePlayerState(gameData, formatInfo, myRank, distance, progress);
    const field = generateField(gameData, formatInfo, standings, myRank, player, progress, match, fieldFilter);

    return {
      v: 1,
      id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      game,
      format: validFormat,
      routeMode: game === 'mkworld' ? !!routeMode : false,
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

  /** URLハッシュ共有用シリアライズ（UTF-8安全なBase64URL） */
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
      if (obj && obj.v === 1 && obj.game && obj.standings && obj.player) {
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

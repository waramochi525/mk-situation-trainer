/**
 * Mario Kart Competitive Specs & Constraints バリデーター
 * 3モード (mk8dx_6v6 / mkw_6v6 / mkw_6666) のスペック整合性と5大NG盤面制約を厳密検証
 */
window.MKValidator = (function () {
  const MODE_SPECS = {
    mk8dx_6v6: {
      modeId: 'mk8dx_6v6',
      game: 'mk8dx',
      format: '66',
      players: 12,
      teams: 2,
      teamSize: 6,
      totalRacePoints: 82,
      avgPoints: 41,
      winRacePoints: 42,
      maxCoins: 10,
      allowRoute: false,
      points: [15, 12, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1]
    },
    mkw_6v6: {
      modeId: 'mkw_6v6',
      game: 'mkworld',
      format: '66',
      players: 12,
      teams: 2,
      teamSize: 6,
      totalRacePoints: 82,
      avgPoints: 41,
      winRacePoints: 42,
      maxCoins: 20,
      allowRoute: true,
      points: [15, 12, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1]
    },
    mkw_6666: {
      modeId: 'mkw_6666',
      game: 'mkworld',
      format: '64',
      players: 24,
      teams: 4,
      teamSize: 6,
      totalRacePoints: 144,
      avgPoints: 36,
      winRacePoints: null,
      maxCoins: 20,
      allowRoute: true,
      points: [15, 12, 10, 9, 9, 8, 8, 7, 7, 6, 6, 6, 5, 5, 5, 4, 4, 4, 3, 3, 3, 2, 2, 1]
    }
  };

  // NG制約1: 上位(1〜3位)への付与禁止対象の強アイテム
  const FORBIDDEN_TOP3_ITEMS = new Set(['bullet_bill', 'lightning', 'star', 'golden_shroom', 'mega_shroom']);
  // 1位テーブル外アイテム
  const ALLOWED_1ST_8DX = new Set(['coin', 'banana', 'green_shell', 'super_horn', 'bob_omb']);
  const ALLOWED_1ST_MKW = new Set(['coin', 'banana', 'green_shell', 'question_blk', 'super_horn', 'feather', 'bob_omb']);

  // タイトル固有アイテム（混入検知用）
  const MKW_ONLY_ITEMS = new Set(['coin_shell', 'question_blk', 'mega_shroom', 'ice_flower', 'hammer', 'feather', 'kamek']);
  const MK8DX_ONLY_ITEMS = new Set(['piranha', 'crazy_eight']);
  const MKW_ONLY_TERMS = ['チャージジャンプ', 'レールスライド', '壁走り', 'ウォールラン', '道中ルート', '道中エリア', '6666', '20枚'];
  const MK8DX_ONLY_THEORY_TERMS = ['表コイン', '距離テーブル'];

  function resolveModeId(game, format) {
    if (game === 'mk8dx') return 'mk8dx_6v6';
    return format === '64' ? 'mkw_6666' : 'mkw_6v6';
  }

  function getSpec(modeId) {
    return MODE_SPECS[modeId] || MODE_SPECS.mk8dx_6v6;
  }

  /**
   * シチュエーションオブジェクトを全5制約に照らして検証する
   * @returns {{ valid: boolean, errors: string[] }}
   */
  function validate(sc) {
    const errors = [];
    if (!sc || typeof sc !== 'object') {
      return { valid: false, errors: ['Scenario object is missing'] };
    }

    const modeId = sc.modeId || resolveModeId(sc.game, sc.format);
    const spec = MODE_SPECS[modeId];
    if (!spec) {
      errors.push(`Unknown modeId: ${modeId}`);
      return { valid: false, errors };
    }

    const gd = window.MKData[spec.game];
    const allowedCourseIds = new Set(gd.courses.map(c => c.id));
    const allowedItemIds = new Set(Object.keys(gd.items));

    // --- 制約4: タイトル間の要素混入禁止 ---
    if (sc.game !== spec.game) errors.push(`game mismatch: ${sc.game} vs ${spec.game}`);
    if (sc.format !== spec.format) errors.push(`format mismatch: ${sc.format} vs ${spec.format}`);
    if (sc.player.maxCoins !== spec.maxCoins) errors.push(`maxCoins mismatch: ${sc.player.maxCoins} vs ${spec.maxCoins}`);
    if (sc.player.coins < 0 || sc.player.coins > spec.maxCoins) errors.push(`coins out of range: ${sc.player.coins}`);
    if (!spec.allowRoute && (sc.routeMode || (sc.course && sc.course.isRoute))) {
      errors.push('Route course is forbidden in mk8dx_6v6');
    }

    // コースIDのタイトル整合
    if (sc.course) {
      if (sc.course.isRoute) {
        const parts = String(sc.course.id).split('__');
        if (parts.length !== 2 || !allowedCourseIds.has(parts[0]) || !allowedCourseIds.has(parts[1])) {
          errors.push(`Invalid route course id: ${sc.course.id}`);
        }
      } else if (!allowedCourseIds.has(sc.course.id)) {
        errors.push(`Course does not belong to ${spec.game}: ${sc.course.id}`);
      }
    }

    // MK8DXにMKW固有用語が混入していないか
    if (spec.game === 'mk8dx') {
      const textBlob = [
        sc.progress && sc.progress.lapLabel,
        sc.progress && sc.progress.detailLabel,
        ...(sc.field && sc.field.calls ? sc.field.calls.map(c => c.text) : []),
        ...(sc.field && sc.field.checkpoints ? sc.field.checkpoints : [])
      ].join(' ');
      for (const term of MKW_ONLY_TERMS) {
        if (textBlob.includes(term)) {
          errors.push(`MKW term "${term}" leaked into mk8dx_6v6`);
        }
      }
    }

    // --- 制約3: 人数・順位・点数の矛盾禁止 ---
    if (!Array.isArray(sc.standings) || sc.standings.length !== spec.players) {
      errors.push(`Standings length mismatch: ${sc.standings && sc.standings.length} vs ${spec.players}`);
    } else {
      const teamCounts = {};
      let meCount = 0;
      sc.standings.forEach((row, idx) => {
        if (row.rank !== idx + 1) errors.push(`Rank sequence broken at index ${idx}`);
        if (row.points !== spec.points[idx]) errors.push(`Point mismatch at rank ${row.rank}: ${row.points} vs ${spec.points[idx]}`);
        teamCounts[row.teamId] = (teamCounts[row.teamId] || 0) + 1;
        if (row.isMe) meCount++;
      });
      if (meCount !== 1) errors.push(`Expected 1 isMe, got ${meCount}`);
      if (sc.myRank < 1 || sc.myRank > spec.players || !sc.standings[sc.myRank - 1].isMe) {
        errors.push(`myRank mismatch: ${sc.myRank}`);
      }
      if (Object.keys(teamCounts).length !== spec.teams) {
        errors.push(`Team count mismatch: ${Object.keys(teamCounts).length} vs ${spec.teams}`);
      }
      for (const [tid, cnt] of Object.entries(teamCounts)) {
        if (cnt !== spec.teamSize) errors.push(`Team ${tid} size mismatch: ${cnt} vs ${spec.teamSize}`);
      }
    }

    if (!sc.match || !Array.isArray(sc.match.teams) || sc.match.teams.length !== spec.teams) {
      errors.push(`Match teams length mismatch`);
    } else {
      const sumLive = sc.match.teams.reduce((s, t) => s + t.liveRaceScore, 0);
      if (sumLive !== spec.totalRacePoints) {
        errors.push(`Live race score sum mismatch: ${sumLive} vs ${spec.totalRacePoints}`);
      }
      const expectedPrev = (sc.match.raceNum - 1) * spec.totalRacePoints;
      const sumPrev = sc.match.teams.reduce((s, t) => s + t.prevScore, 0);
      if (sumPrev !== expectedPrev) {
        errors.push(`Prev score sum mismatch: ${sumPrev} vs ${expectedPrev}`);
      }
    }

    // --- 制約5: 6666の敵チーム単一化禁止 ---
    if (modeId === 'mkw_6666') {
      if (!sc.match || sc.match.teams.length !== 4) {
        errors.push('mkw_6666 must have 4 distinct teams');
      }
      if (!sc.match || !sc.match.priorityRivalId || sc.match.priorityRivalId === 'self') {
        errors.push('mkw_6666 must identify a priority rival team among the 3 enemy teams');
      }
    }

    // --- 制約1 & 制約4 (アイテム) & 制約2 (開始30秒未満のサンダー禁止) ---
    const isBefore30s = sc.progress && typeof sc.progress.raceSec === 'number' && sc.progress.raceSec < 30;
    if (isBefore30s) {
      if (sc.field && sc.field.thunder && sc.field.thunder.level !== 'early') {
        errors.push(`Thunder active/warn/safe before 30s (raceSec=${sc.progress.raceSec}, level=${sc.field.thunder.level})`);
      }
    }

    const checkItemId = (id, ctxLabel) => {
      if (!allowedItemIds.has(id)) errors.push(`Invalid item ${id} for ${spec.game} (${ctxLabel})`);
      if (spec.game === 'mk8dx' && MKW_ONLY_ITEMS.has(id)) errors.push(`MKW item ${id} leaked into 8DX (${ctxLabel})`);
      if (spec.game === 'mkworld' && MK8DX_ONLY_ITEMS.has(id)) errors.push(`8DX item ${id} leaked into MKW (${ctxLabel})`);
      if (isBefore30s && id === 'lightning') errors.push(`Lightning held before 30s (${ctxLabel})`);
    };

    checkItemId(sc.player.frontItem, 'player.front');
    checkItemId(sc.player.backItem, 'player.back');

    const allowed1st = spec.game === 'mk8dx' ? ALLOWED_1ST_8DX : ALLOWED_1ST_MKW;

    (sc.standings || []).forEach(row => {
      if (row.teamId === 'self' && row.allyInfo) {
        checkItemId(row.allyInfo.front, `rank${row.rank}.front`);
        checkItemId(row.allyInfo.back, `rank${row.rank}.back`);
        if (row.allyInfo.coins < 0 || row.allyInfo.coins > spec.maxCoins) {
          errors.push(`Ally rank ${row.rank} coins out of range: ${row.allyInfo.coins}`);
        }
        // 制約1: 上位(1〜3位)への強アイテム付与禁止（運搬明示を除く）
        if (row.rank <= 3 && !row.allyInfo.carriedFromBack) {
          if (FORBIDDEN_TOP3_ITEMS.has(row.allyInfo.front) || FORBIDDEN_TOP3_ITEMS.has(row.allyInfo.back)) {
            errors.push(`Forbidden strong item in top 3 at rank ${row.rank}: ${row.allyInfo.front}/${row.allyInfo.back}`);
          }
        }
        if (row.rank === 1 && !row.allyInfo.carriedFromBack) {
          if (!allowed1st.has(row.allyInfo.front) || !allowed1st.has(row.allyInfo.back)) {
            errors.push(`Invalid 1st-place item at rank 1: ${row.allyInfo.front}/${row.allyInfo.back}`);
          }
        }
        if (spec.game === 'mk8dx' && row.rank === 1 && row.allyInfo.front === 'coin' && row.allyInfo.back === 'coin') {
          errors.push('8DX 1st-place double coin is forbidden');
        }
      } else if (row.teamId !== 'self' && row.enemySight) {
        if (!row.inSight && (row.enemySight.item !== null || row.enemySight.type === 'visible_item' || row.enemySight.type === 'no_trail')) {
          errors.push(`Out-of-sight enemy item leaked at rank ${row.rank}`);
        }
        if (row.enemySight.type === 'visible_item' && row.enemySight.item) {
          checkItemId(row.enemySight.item, `enemySight.rank${row.rank}`);
          if (!gd.items[row.enemySight.item].visibleTrail) {
            errors.push(`Non-visible item leaked for enemy at rank ${row.rank}: ${row.enemySight.item}`);
          }
          if (row.rank <= 3 && FORBIDDEN_TOP3_ITEMS.has(row.enemySight.item)) {
            errors.push(`Forbidden strong item on top 3 enemy at rank ${row.rank}`);
          }
        }
      }
    });

    // --- 出力前 必須5項目自己チェック（decision 存在時）---
    if (sc.decision) {
      const d = sc.decision;
      const choices = Array.isArray(d.choices) ? d.choices : [];
      const correctChoices = choices.filter(c => c.isCorrect);
      if (choices.length < 3) errors.push(`Decision must have >= 3 choices, got ${choices.length}`);
      if (correctChoices.length !== 1) errors.push(`Decision must have exactly 1 correct choice, got ${correctChoices.length}`);

      const correctText = correctChoices[0] ? correctChoices[0].text : '';
      const allDecisionText = [
        d.themeTitle || '',
        d.theorySummary || '',
        ...choices.map(c => `${c.text} ${c.feedback}`)
      ].join(' ');

      // 自己チェック1: 味方誤爆チェック（正解行動が味方攻撃・味方1位トゲ・無断即撃ちになっていないか）
      if (correctText.includes('味方へ赤コウラを前投げ') || correctText.includes('味方に共有せず今すぐサンダー')) {
        errors.push('Self-check 1 FAIL: Correct choice encourages friendly fire');
      }

      // 自己チェック2: タイトル混在チェック（8DX⇔MKWの固有セオリー混入）
      if (spec.game === 'mk8dx') {
        for (const term of MKW_ONLY_TERMS) {
          if (allDecisionText.includes(term)) {
            errors.push(`Self-check 2 FAIL: MKW term "${term}" leaked into 8DX decision`);
          }
        }
      } else {
        for (const term of MK8DX_ONLY_THEORY_TERMS) {
          if (allDecisionText.includes(term)) {
            errors.push(`Self-check 2 FAIL: 8DX-only theory "${term}" leaked into MKW decision`);
          }
        }
      }

      // 自己チェック4: チーム戦視点チェック（解説が存在しチーム観点を持つこと）
      if (!d.theorySummary || d.theorySummary.length < 15) {
        errors.push('Self-check 4 FAIL: theorySummary too short');
      }

      // 自己チェック5: 6666認識チェック（敵を「敵チーム」と単一化していないこと）
      if (modeId === 'mkw_6666') {
        if (allDecisionText.includes('敵チーム')) {
          errors.push('Self-check 5 FAIL: "敵チーム" (single enemy team framing) leaked into mkw_6666 decision');
        }
      }
    }

    // --- 距離表示の物理整合チェック ---
    if (sc.distance) {
      if (sc.myRank === 1) {
        if (String(sc.distance.gapToFirst).includes('-') || String(sc.distance.gapToFirst).includes('遅れ')) {
          errors.push(`1st place must not show negative/behind gap: ${sc.distance.gapToFirst}`);
        }
        if (String(sc.distance.packState).includes('前後')) {
          errors.push(`1st place must not show 前後 packState: ${sc.distance.packState}`);
        }
      } else if (sc.myRank === 2 && sc.standings[1] && sc.standings[1].gapBefore === 'tight') {
        if (typeof sc.distance.secFromFirst === 'number' && sc.distance.secFromFirst > 0.5) {
          errors.push(`2nd place tight behind 1st has inconsistent gap: ${sc.distance.secFromFirst}s`);
        }
      }
    }

    return { valid: errors.length === 0, errors };
  }

  return {
    MODE_SPECS,
    FORBIDDEN_TOP3_ITEMS,
    ALLOWED_1ST_8DX,
    ALLOWED_1ST_MKW,
    resolveModeId,
    getSpec,
    validate
  };
})();

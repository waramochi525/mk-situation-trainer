/**
 * Mario Kart Competitive Specs & 8大NG盤面 バリデーター (v3.0)
 * 準拠: docs/mk-knowledge/mario_kart_competitive_knowledge_master.md (10.2章 & 11.1章)
 *
 * 1. 上位(1〜3位)強アイテム禁止
 * 2. 開始30秒未満(1-1等)サンダー禁止
 * 3. 人数・点数(82 / 144)矛盾禁止
 * 4. 落下・グライダー仕様の誤認禁止（MK8DX落とサン廃止＆落下残存 / MKW落下全消失）
 * 5. タイトル要素混入禁止（8DX⇔MKW完全分離）
 * 6. 6666の2チーム扱い禁止（「敵チーム」「敵全員」禁止）
 * 7. 味方誤爆・役割無視の正解化禁止
 * 8. 不自然なVC禁止（味方VCは4〜20文字以内・丁寧語禁止）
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

  const FORBIDDEN_TOP3_ITEMS = new Set(['bullet_bill', 'lightning', 'star', 'golden_shroom', 'mega_shroom']);
  const ALLOWED_1ST_8DX = new Set(['coin', 'banana', 'green_shell', 'super_horn', 'bob_omb']);
  const ALLOWED_1ST_MKW = new Set(['coin', 'banana', 'green_shell', 'question_blk', 'super_horn', 'feather', 'bob_omb']);

  const MKW_ONLY_ITEMS = new Set(['coin_shell', 'question_blk', 'mega_shroom', 'ice_flower', 'hammer', 'feather', 'kamek']);
  const MK8DX_ONLY_ITEMS = new Set(['piranha', 'crazy_eight']);

  // NG制約5: タイトル要素混入キーワード
  const MKW_ONLY_TERMS = ['チャージジャンプ', 'レールスライド', '壁走り', 'ウォールラン', '道中ルート', '道中エリア', '6666', '20枚', 'ジュゲムダッシュ', 'デカ'];
  const MK8DX_ONLY_THEORY_TERMS = ['L長押しでケツ付け', 'スターループ', '距離制前提で最終盤はサンダーが出ない'];
  // NG制約8: VC丁寧語・不自然口調の禁止パターン
  const VC_POLITE_TERMS = ['です', 'ます', 'でしょうか', 'ください', 'しましょう', 'みんな、'];

  function resolveModeId(game, format) {
    if (game === 'mk8dx') return 'mk8dx_6v6';
    return format === '64' ? 'mkw_6666' : 'mkw_6v6';
  }

  function getSpec(modeId) {
    return MODE_SPECS[modeId] || MODE_SPECS.mk8dx_6v6;
  }

  function validate(sc) {
    const errors = [];
    if (!sc || typeof sc !== 'object') {
      return { valid: false, errors: ['Scenario object is missing'] };
    }

    const modeId = sc.modeId || resolveModeId(sc.game, sc.format);
    const spec = MODE_SPECS[modeId];
    if (!spec) {
      return { valid: false, errors: [`Unknown modeId: ${modeId}`] };
    }

    const gd = window.MKData[spec.game];
    const allowedCourseIds = new Set(gd.courses.map(c => c.id));
    const allowedItemIds = new Set(Object.keys(gd.items));

    // --- NG制約5: タイトル要素混入禁止 ---
    if (sc.game !== spec.game) errors.push(`game mismatch: ${sc.game} vs ${spec.game}`);
    if (sc.format !== spec.format) errors.push(`format mismatch: ${sc.format} vs ${spec.format}`);
    if (sc.player.maxCoins !== spec.maxCoins) errors.push(`maxCoins mismatch: ${sc.player.maxCoins} vs ${spec.maxCoins}`);
    if (sc.player.coins < 0 || sc.player.coins > spec.maxCoins) errors.push(`coins out of range: ${sc.player.coins}`);
    if (!spec.allowRoute && (sc.routeMode || (sc.course && sc.course.isRoute))) {
      errors.push('Route course is forbidden in mk8dx_6v6');
    }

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

    // --- NG制約3: 人数・順位・点数の矛盾禁止 ---
    if (!Array.isArray(sc.standings) || sc.standings.length !== spec.players) {
      errors.push(`Standings length mismatch: ${sc.standings && sc.standings.length} vs ${spec.players}`);
    } else {
      const teamCounts = {};
      let meCount = 0;
      sc.standings.forEach((row, idx) => {
        if (row.rank !== idx + 1) errors.push(`Rank sequence broken at index ${idx}`);
        if (row.points !== spec.points[idx]) errors.push(`Point mismatch at rank ${row.rank}`);
        teamCounts[row.teamId] = (teamCounts[row.teamId] || 0) + 1;
        if (row.isMe) meCount++;
      });
      if (meCount !== 1) errors.push(`Expected 1 isMe, got ${meCount}`);
      if (sc.myRank < 1 || sc.myRank > spec.players || !sc.standings[sc.myRank - 1].isMe) {
        errors.push(`myRank mismatch: ${sc.myRank}`);
      }
      if (Object.keys(teamCounts).length !== spec.teams) {
        errors.push(`Team count mismatch`);
      }
      for (const [tid, cnt] of Object.entries(teamCounts)) {
        if (cnt !== spec.teamSize) errors.push(`Team ${tid} size mismatch: ${cnt}`);
      }
    }

    if (!sc.match || !Array.isArray(sc.match.teams) || sc.match.teams.length !== spec.teams) {
      errors.push(`Match teams length mismatch`);
    } else {
      const sumLive = sc.match.teams.reduce((s, t) => s + t.liveRaceScore, 0);
      if (sumLive !== spec.totalRacePoints) errors.push(`Live race score sum mismatch: ${sumLive}`);
      const expectedPrev = (sc.match.raceNum - 1) * spec.totalRacePoints;
      const sumPrev = sc.match.teams.reduce((s, t) => s + t.prevScore, 0);
      if (sumPrev !== expectedPrev) errors.push(`Prev score sum mismatch: ${sumPrev}`);
    }

    // --- NG制約6: 6666の2チーム扱い禁止 ---
    if (modeId === 'mkw_6666') {
      if (!sc.match || sc.match.teams.length !== 4) errors.push('mkw_6666 must have 4 teams');
      if (!sc.match || !sc.match.priorityRivalId || sc.match.priorityRivalId === 'self') {
        errors.push('mkw_6666 must identify priorityRivalId');
      }
    }

    // --- NG制約2: 開始30秒未満サンダー禁止 ---
    const isBefore30s = sc.progress && typeof sc.progress.raceSec === 'number' && sc.progress.raceSec < 30;
    if (isBefore30s && sc.field && sc.field.thunder && sc.field.thunder.level !== 'early') {
      errors.push(`Thunder active before 30s (raceSec=${sc.progress.raceSec})`);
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
          errors.push(`Ally rank ${row.rank} coins out of range`);
        }
        // NG制約1: 上位(1〜3位)強アイテム禁止
        if (row.rank <= 3 && !row.allyInfo.carriedFromBack) {
          if (FORBIDDEN_TOP3_ITEMS.has(row.allyInfo.front) || FORBIDDEN_TOP3_ITEMS.has(row.allyInfo.back)) {
            errors.push(`NG1: Forbidden strong item in top 3 at rank ${row.rank}`);
          }
        }
        if (row.rank === 1 && !row.allyInfo.carriedFromBack) {
          if (!allowed1st.has(row.allyInfo.front) || !allowed1st.has(row.allyInfo.back)) {
            errors.push(`NG1: Invalid 1st-place item at rank 1`);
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
            errors.push(`NG1: Forbidden strong item on top 3 enemy`);
          }
        }
      }
    });

    // --- NG制約8: 不自然なVCチェック（4〜20文字・丁寧語禁止・同一順位の重複発言禁止）---
    if (sc.field && Array.isArray(sc.field.calls)) {
      const seenAllyRanks = new Set();
      sc.field.calls.forEach((c) => {
        if (c.speaker === 'ally') {
          if (seenAllyRanks.has(c.rank)) {
            errors.push(`NG8: Duplicate ally VC speaker rank ${c.rank}`);
          }
          seenAllyRanks.add(c.rank);
          if (c.rank === sc.myRank) {
            errors.push(`NG8: Self rank ${c.rank} used as ally VC speaker`);
          }
          const clean = String(c.text || '').replace(/[「」]/g, '').trim();
          if (clean.length < 4 || clean.length > 20) {
            errors.push(`NG8: Ally VC length out of 4..20 (${clean.length}): "${clean}"`);
          }
          for (const polite of VC_POLITE_TERMS) {
            if (clean.includes(polite)) {
              errors.push(`NG8: Polite/unnatural VC term "${polite}" in "${clean}"`);
            }
          }
        }
      });
    }

    // --- NG制約4・5・6・7: テキスト・判断クイズ・解説の自己チェック ---
    const progressBlob = [
      sc.progress && sc.progress.lapLabel,
      sc.progress && sc.progress.detailLabel,
      ...(sc.field && sc.field.calls ? sc.field.calls.map(c => c.text) : []),
      ...(sc.field && sc.field.checkpoints ? sc.field.checkpoints : [])
    ].join(' ');

    if (spec.game === 'mk8dx') {
      for (const term of MKW_ONLY_TERMS) {
        if (progressBlob.includes(term)) errors.push(`NG5: MKW term "${term}" leaked into 8DX field`);
      }
    }

    if (sc.decision) {
      const d = sc.decision;
      const choices = Array.isArray(d.choices) ? d.choices : [];
      const correctChoices = choices.filter(c => c.isCorrect);
      if (choices.length < 3) errors.push(`Decision must have >= 3 choices`);
      if (correctChoices.length !== 1) errors.push(`Decision must have exactly 1 correct choice`);

      const correctText = correctChoices[0] ? correctChoices[0].text : '';
      const decisionPositiveBlob = [d.themeTitle || '', d.question || '', d.theorySummary || '', correctText].join(' ');
      const allDecisionBlob = [decisionPositiveBlob, ...choices.map(c => `${c.text} ${c.feedback}`)].join(' ');

      // NG制約7: 味方誤爆の正解化禁止
      if (correctText.includes('味方へ赤コウラを前投げ') || correctText.includes('味方へ共有せず即撃ち') || correctText.includes('味方に共有せず今すぐ即撃ち')) {
        errors.push('NG7: Correct choice encourages friendly fire');
      }

      // NG制約4: 落下・グライダー仕様の誤認チェック（正解行動に誤認が入っていないか）
      if (spec.game === 'mk8dx') {
        if (correctText.includes('グライダーを閉じて') || correctText.includes('落下すると所持アイテムがすべて消える')) {
          errors.push('NG4: Outdated MK8DX glider/fall rule in correct choice');
        }
        for (const term of MKW_ONLY_TERMS) {
          if (allDecisionBlob.includes(term)) errors.push(`NG5: MKW term "${term}" leaked into 8DX decision`);
        }
      } else {
        if (correctText.includes('所持アイテムを温存したまま落下回避') || correctText.includes('落下しても所持アイテムが残る')) {
          errors.push('NG4: Wrong MKW fall rule in correct choice');
        }
        for (const term of MK8DX_ONLY_THEORY_TERMS) {
          if (allDecisionBlob.includes(term)) errors.push(`NG5: 8DX term "${term}" leaked into MKW decision`);
        }
      }

      // NG制約6: 6666の2チーム扱い禁止
      if (modeId === 'mkw_6666') {
        if (allDecisionBlob.includes('敵チーム') || allDecisionBlob.includes('敵全員')) {
          errors.push('NG6: Single enemy team wording leaked into mkw_6666');
        }
      }
    }

    // --- 距離表示の物理整合チェック ---
    if (sc.distance) {
      if (sc.myRank === 1) {
        if (String(sc.distance.gapToFirst).includes('-') || String(sc.distance.gapToFirst).includes('遅れ')) {
          errors.push(`1st place must not show negative/behind gap`);
        }
        if (String(sc.distance.packState).includes('前後')) {
          errors.push(`1st place must not show 前後 packState`);
        }
      } else if (sc.myRank === 2 && sc.standings[1] && sc.standings[1].gapBefore === 'tight') {
        if (typeof sc.distance.secFromFirst === 'number' && sc.distance.secFromFirst > 0.5) {
          errors.push(`2nd place tight gap inconsistency: ${sc.distance.secFromFirst}s`);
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

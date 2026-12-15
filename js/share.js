/**
 * 共有機能 v2.0（Discord/X用テキスト・URL共有・Xポスト・戦況統合PNGカード出力）
 */
window.MKShare = (function () {
  function getGameData(scenario) {
    return window.MKData[scenario.game] || window.MKData.mk8dx;
  }

  function buildShareUrl(scenario) {
    const encoded = window.MKGenerator.encodeScenario(scenario);
    const base = window.location.href.split('#')[0];
    return `${base}#s=${encoded}`;
  }

  /** 味方VC情報＋近辺敵目視を反映した戦況サマリー */
  function buildStandingsSummary(scenario) {
    const gd = getGameData(scenario);
    const teamShort = {};
    scenario.match.teams.forEach(t => { teamShort[t.id] = t.short; });

    const alliesLine = scenario.standings
      .filter(s => s.teamId === 'self')
      .map(s => {
        const f = gd.items[s.allyInfo.front].short;
        const b = gd.items[s.allyInfo.back].short;
        return `${s.isMe ? '★' : ''}${s.rank}位(${f}/${b})`;
      })
      .join(' ');

    const nearEnemies = scenario.standings
      .filter(s => s.teamId !== 'self' && s.inSight)
      .map(s => {
        const prefix = `${s.rank}位${teamShort[s.teamId]}`;
        if (s.enemySight.type === 'visible_item') return `${prefix}:👁️${gd.items[s.enemySight.item].short}`;
        return `${prefix}:👁️装備無`;
      });

    return {
      alliesLine,
      sightLine: nearEnemies.length ? nearEnemies.join(' / ') : '近辺に敵なし'
    };
  }

  function buildShareText(scenario, memo, tags, includeUrl) {
    const gd = getGameData(scenario);
    const fmt = gd.formats[scenario.format];
    const fItem = gd.items[scenario.player.frontItem];
    const bItem = gd.items[scenario.player.backItem];
    const routeTag = scenario.course.isRoute ? ' [道中]' : ` [${window.MKGenerator.getStyleLabel(scenario.course.style)}]`;
    const { alliesLine, sightLine } = buildStandingsSummary(scenario);

    let scoreLine = '';
    if (fmt.teams === 2) {
      const a = scenario.match.teams[0], b = scenario.match.teams[1];
      const diff = a.prevScore - b.prevScore;
      const rDiff = a.liveRaceScore - b.liveRaceScore;
      scoreLine = `累計 ${a.prevScore}-${b.prevScore} (${diff >= 0 ? '+' : ''}${diff}) / 今R暫定 ${rDiff >= 0 ? '+' : ''}${rDiff}`;
    } else {
      const sorted = scenario.match.teams.slice().sort((x, y) => (y.prevScore - x.prevScore) || (y.liveRaceScore - x.liveRaceScore));
      const myPos = sorted.findIndex(t => t.id === 'self') + 1;
      const rival = scenario.match.teams.find(t => t.id === scenario.match.priorityRivalId);
      const board = scenario.match.teams.map(t => `${t.id === scenario.match.priorityRivalId ? '🎯' : ''}${t.short}${t.prevScore}(+${t.liveRaceScore})`).join(' / ');
      scoreLine = `総合${myPos}位 [警戒:${rival ? rival.name : ''}] | ${board}`;
    }

    const lines = [
      `🏎️ 【${gd.shortName} ${fmt.label} 交流戦 状況判断】`,
      `📍 ${scenario.course.name}${routeTag} — ${scenario.progress.code}（${scenario.progress.lapLabel}）`,
      `🏁 第${scenario.match.raceNum}/12R | ${scoreLine}`,
      `👤 自分：${scenario.myRank}位 | 表:${fItem.name} / 裏:${bItem.name} | 🪙${scenario.player.coins}/${scenario.player.maxCoins}`,
      `🔵 味方(VC)：${alliesLine}`,
      `👁️ 近辺の敵：${sightLine}（※遠方敵＆敵裏は非公開）`,
      `⚡ サンダー：${scenario.field.thunder.label} / 🔵 トゲ：${scenario.field.spiny.label}`
    ];

    if (tags && tags.length) lines.push(`🏷️ 方針：${tags.map(t => `[${t}]`).join(' ')}`);
    if (memo && memo.trim()) lines.push(`💭 考え：${memo.trim()}`);
    if (includeUrl && window.location.protocol.startsWith('http')) lines.push(buildShareUrl(scenario));
    lines.push(scenario.game === 'mkworld' ? '#マリオカートワールド #MKWorld' : '#マリオカート8DX #MK8DX');
    return lines.join('\n');
  }

  function buildXPostUrl(scenario, memo, tags) {
    const gd = getGameData(scenario);
    const fmt = gd.formats[scenario.format];
    const fItem = gd.items[scenario.player.frontItem];
    const bItem = gd.items[scenario.player.backItem];
    const { sightLine } = buildStandingsSummary(scenario);

    const lines = [
      `🏎️ 【${gd.shortName} ${fmt.label} この状況どうする？】`,
      `📍 ${scenario.course.name}（${scenario.progress.code} / 第${scenario.match.raceNum}R）`,
      `👤 ${scenario.myRank}位 表:${fItem.short}/裏:${bItem.short} 🪙${scenario.player.coins}/${scenario.player.maxCoins}`,
      `👁️ 近辺敵：${sightLine}`,
      `⚡ ${scenario.field.thunder.label}`
    ];
    if (tags && tags.length) lines.push(`💭 判断：${tags.slice(0, 3).join('・')}`);
    if (memo && memo.trim()) {
      const s = memo.trim().length > 55 ? memo.trim().slice(0, 53) + '…' : memo.trim();
      lines.push(`「${s}」`);
    }
    const shareUrl = window.location.protocol.startsWith('http') ? buildShareUrl(scenario) : '';
    const text = lines.join('\n') + `\n${scenario.game === 'mkworld' ? '#マリオカートワールド' : '#マリオカート8DX'}`;
    const params = new URLSearchParams({ text });
    if (shareUrl) params.set('url', shareUrl);
    return `https://x.com/intent/tweet?${params.toString()}`;
  }

  function svgToImage(svgString) {
    return new Promise((resolve) => {
      const img = new Image();
      const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgString);
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = url;
    });
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawWrappedText(ctx, text, x, y, maxWidth, lineHeight, maxLines) {
    const chars = Array.from(text);
    let line = '';
    let lineCount = 0;
    for (let i = 0; i < chars.length; i++) {
      const test = line + chars[i];
      if (ctx.measureText(test).width > maxWidth && line.length > 0) {
        lineCount++;
        if (lineCount >= maxLines) {
          ctx.fillText(line.slice(0, -1) + '…', x, y + (lineCount - 1) * lineHeight);
          return;
        }
        ctx.fillText(line, x, y + (lineCount - 1) * lineHeight);
        line = chars[i];
      } else {
        line = test;
      }
    }
    if (line) ctx.fillText(line, x, y + lineCount * lineHeight);
  }

  /** 1200x675 戦況統合PNGカード生成（右順位表に味方アイテム＋近辺敵目視を描画） */
  async function downloadCardImage(scenario, memo, tags) {
    const gd = getGameData(scenario);
    const fmt = gd.formats[scenario.format];
    const fItem = gd.items[scenario.player.frontItem];
    const bItem = gd.items[scenario.player.backItem];
    const isWorld = scenario.game === 'mkworld';

    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 675;
    const ctx = canvas.getContext('2d');

    const bgGrad = ctx.createLinearGradient(0, 0, 1200, 675);
    bgGrad.addColorStop(0, '#0a0e17');
    bgGrad.addColorStop(1, isWorld ? '#1c110d' : '#0c1526');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, 1200, 675);

    const accent = isWorld ? '#f97316' : '#38bdf8';

    // Top bar
    roundRect(ctx, 28, 20, 230, 32, 16);
    ctx.fillStyle = isWorld ? 'rgba(249,115,22,0.22)' : 'rgba(56,189,248,0.2)';
    ctx.fill();
    ctx.fillStyle = accent;
    ctx.font = '800 15px "Inter", "Noto Sans JP", sans-serif';
    ctx.fillText(`${gd.shortName}  |  ${fmt.fullLabel}`, 44, 41);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '700 14px "Inter", "Noto Sans JP", sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('MK Situation — 味方VC共有 / 近辺敵のみ表目視', 1172, 41);
    ctx.textAlign = 'left';

    // 左カラム (x: 28, w: 620)
    // 1. コース＆試合スコア
    roundRect(ctx, 28, 66, 620, 198, 16);
    ctx.fillStyle = '#141a27';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.09)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = accent;
    ctx.font = '800 13px "Noto Sans JP", sans-serif';
    ctx.fillText(`${scenario.progress.code}  •  ${window.MKGenerator.getStyleLabel(scenario.course.style)}  •  ${scenario.course.subLabel}`, 46, 92);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '800 25px "Noto Sans JP", sans-serif';
    drawWrappedText(ctx, scenario.course.name, 46, 126, 584, 30, 1);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '600 14px "Noto Sans JP", sans-serif';
    ctx.fillText(`${scenario.progress.lapLabel}（${scenario.progress.detailLabel}）`, 46, 154);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 13px "Noto Sans JP", sans-serif';
    ctx.fillText(`${scenario.distance.gapToFirst}  |  ${scenario.distance.packState}`, 46, 178);

    // 試合スコア帯
    roundRect(ctx, 44, 194, 588, 54, 10);
    ctx.fillStyle = '#1b2334';
    ctx.fill();
    ctx.fillStyle = '#f8fafc';
    ctx.font = '800 15px "Noto Sans JP", sans-serif';
    ctx.fillText(`第${scenario.match.raceNum}/12R（${scenario.match.situationTag}）`, 58, 217);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '700 13px "Noto Sans JP", sans-serif';
    if (fmt.teams === 2) {
      const a = scenario.match.teams[0], b = scenario.match.teams[1];
      const diff = a.prevScore - b.prevScore;
      const rDiff = a.liveRaceScore - b.liveRaceScore;
      ctx.fillText(`累計 自${a.prevScore} - 敵${b.prevScore} (${diff >= 0 ? '+' : ''}${diff})  /  今R暫定 ${a.liveRaceScore}-${b.liveRaceScore} (${rDiff >= 0 ? '+' : ''}${rDiff})`, 58, 239);
    } else {
      ctx.fillText(scenario.match.teams.map(t => `${t.short}${t.prevScore}(+${t.liveRaceScore})`).join('  |  '), 58, 239);
    }

    // 2. 自分の手持ち (y: 276, h: 146)
    roundRect(ctx, 28, 276, 620, 146, 16);
    ctx.fillStyle = '#141a27';
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#60a5fa';
    ctx.font = '800 15px "Noto Sans JP", sans-serif';
    ctx.fillText(`YOUR LOADOUT — 現在 ${scenario.myRank}位 / ${fmt.players}人`, 46, 303);
    ctx.fillStyle = '#fbbf24';
    ctx.textAlign = 'right';
    ctx.fillText(`COIN ${scenario.player.coins} / ${scenario.player.maxCoins}`, 630, 303);
    ctx.textAlign = 'left';

    const [frontImg, backImg] = await Promise.all([
      svgToImage(window.MKItemIcons.getSvg(scenario.player.frontItem)),
      svgToImage(window.MKItemIcons.getSvg(scenario.player.backItem))
    ]);

    const slots = [
      { x: 46, label: '表アイテム', item: fItem, img: frontImg, primary: true },
      { x: 344, label: '裏アイテム', item: bItem, img: backImg, primary: false }
    ];
    for (const sl of slots) {
      roundRect(ctx, sl.x, 318, 286, 86, 12);
      ctx.fillStyle = '#1c2436';
      ctx.fill();
      ctx.strokeStyle = sl.primary ? accent : 'rgba(255,255,255,0.1)';
      ctx.lineWidth = sl.primary ? 2 : 1;
      ctx.stroke();
      if (sl.img) ctx.drawImage(sl.img, sl.x + 12, 330, 58, 58);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '700 11px "Noto Sans JP", sans-serif';
      ctx.fillText(sl.label, sl.x + 80, 342);
      ctx.fillStyle = '#f8fafc';
      ctx.font = '800 17px "Noto Sans JP", sans-serif';
      ctx.fillText(sl.item.name, sl.x + 80, 367);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '500 12px "Noto Sans JP", sans-serif';
      ctx.fillText(sl.item.tag, sl.x + 80, 388);
    }

    // 3. サンダー・トゲ・VC・メモ (y: 434, h: 218)
    roundRect(ctx, 28, 434, 620, 218, 16);
    ctx.fillStyle = '#141a27';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.09)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#fbbf24';
    ctx.font = '800 14px "Noto Sans JP", sans-serif';
    ctx.fillText(`⚡ ${scenario.field.thunder.label}`, 46, 461);
    ctx.fillStyle = '#38bdf8';
    ctx.fillText(`🔵 ${scenario.field.spiny.label}`, 340, 461);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '600 13px "Noto Sans JP", sans-serif';
    let cy = 490;
    scenario.field.calls.slice(0, 2).forEach(c => {
      const p = c.speaker === 'ally' ? `[味方${c.rank}位] ` : c.speaker === 'sight' ? '[視界] ' : `[敵${c.rank}位] `;
      drawWrappedText(ctx, p + c.text, 46, cy, 584, 19, 1);
      cy += 24;
    });

    roundRect(ctx, 44, 548, 588, 86, 10);
    ctx.fillStyle = '#1b2334';
    ctx.fill();
    ctx.fillStyle = accent;
    ctx.font = '800 12px "Noto Sans JP", sans-serif';
    ctx.fillText(tags && tags.length ? `方針：${tags.join(' / ')}` : 'YOUR CALL（自分ならどう動く？）', 58, 570);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '500 13px "Noto Sans JP", sans-serif';
    drawWrappedText(ctx, (memo && memo.trim()) ? memo.trim() : '味方VC・近辺敵の装備・点差・サンダー管理を踏まえて最適解を考えよう！', 58, 594, 560, 19, 2);

    // 右カラム：戦況統合順位表 (x: 664, y: 66, w: 508, h: 586)
    roundRect(ctx, 664, 66, 508, 586, 16);
    ctx.fillStyle = '#141a27';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.09)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#94a3b8';
    ctx.font = '800 12px "Inter", "Noto Sans JP", sans-serif';
    ctx.fillText(`TACTICAL STANDINGS (${fmt.fullLabel})`, 682, 92);

    const teamColors = {
      self: { bg: 'rgba(59,130,246,0.22)', dot: '#3b82f6', label: '自' },
      t2:   { bg: 'rgba(239,68,68,0.17)',  dot: '#ef4444', label: fmt.teams === 2 ? '敵' : '赤' },
      t3:   { bg: 'rgba(245,158,11,0.18)', dot: '#f59e0b', label: '黄' },
      t4:   { bg: 'rgba(34,197,94,0.18)',  dot: '#22c55e', label: '緑' }
    };

    const getIntelLabel = (row) => {
      if (row.teamId === 'self' && row.allyInfo) {
        return `${gd.items[row.allyInfo.front].short} / ${gd.items[row.allyInfo.back].short}`;
      }
      const s = row.enemySight || { type: 'hidden' };
      if (s.type === 'visible_item' && s.item) return `👁️ ${gd.items[s.item].short}`;
      if (s.type === 'no_trail') return '👁️ 装備なし';
      if (s.type === 'map_hint' && s.note) return s.note.replace('マップ: ', '');
      return '---';
    };

    if (fmt.players === 12) {
      scenario.standings.forEach((row, idx) => {
        const ry = 108 + idx * 44;
        const tc = teamColors[row.teamId] || teamColors.t2;
        roundRect(ctx, 680, ry, 476, 37, 9);
        ctx.fillStyle = row.isMe ? 'rgba(56,189,248,0.34)' : tc.bg;
        ctx.fill();
        if (row.isMe) {
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 2;
          ctx.stroke();
        } else if (row.teamId !== 'self' && row.inSight) {
          ctx.strokeStyle = 'rgba(245,158,11,0.45)';
          ctx.lineWidth = 1;
          ctx.stroke();
        }

        ctx.fillStyle = '#f8fafc';
        ctx.font = '800 14px "Inter", sans-serif';
        ctx.fillText(`${row.rank}`, 694, ry + 24);

        ctx.beginPath();
        ctx.arc(726, ry + 19, 5, 0, Math.PI * 2);
        ctx.fillStyle = tc.dot;
        ctx.fill();

        ctx.fillStyle = '#f1f5f9';
        ctx.font = row.isMe ? '800 14px "Noto Sans JP", sans-serif' : '700 13px "Noto Sans JP", sans-serif';
        ctx.fillText(row.isMe ? 'YOU' : tc.label, 738, ry + 24);

        const intelText = getIntelLabel(row);
        ctx.fillStyle = (row.enemySight && row.enemySight.type === 'visible_item') ? '#fde68a'
          : (row.teamId === 'self') ? '#e0f2fe' : '#94a3b8';
        ctx.font = '700 13px "Noto Sans JP", sans-serif';
        ctx.fillText(intelText, 796, ry + 24);

        ctx.fillStyle = '#94a3b8';
        ctx.textAlign = 'right';
        ctx.font = '700 13px "Inter", sans-serif';
        ctx.fillText(`+${row.points}`, 1144, ry + 24);
        ctx.textAlign = 'left';
      });
    } else {
      scenario.standings.forEach((row, idx) => {
        const col = idx < 12 ? 0 : 1;
        const rIdx = idx % 12;
        const rx = col === 0 ? 678 : 922;
        const ry = 108 + rIdx * 44;
        const tc = teamColors[row.teamId] || teamColors.t2;
        roundRect(ctx, rx, ry, 236, 37, 8);
        ctx.fillStyle = row.isMe ? 'rgba(56,189,248,0.34)' : tc.bg;
        ctx.fill();
        if (row.isMe) {
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 2;
          ctx.stroke();
        } else if (row.teamId !== 'self' && row.inSight) {
          ctx.strokeStyle = 'rgba(245,158,11,0.45)';
          ctx.lineWidth = 1;
          ctx.stroke();
        }

        ctx.fillStyle = '#f8fafc';
        ctx.font = '800 12px "Inter", sans-serif';
        ctx.fillText(`${row.rank}`, rx + 7, ry + 23);

        ctx.beginPath();
        ctx.arc(rx + 31, ry + 19, 4, 0, Math.PI * 2);
        ctx.fillStyle = tc.dot;
        ctx.fill();

        ctx.fillStyle = '#f1f5f9';
        ctx.font = row.isMe ? '800 12px "Noto Sans JP", sans-serif' : '700 11px "Noto Sans JP", sans-serif';
        ctx.fillText(row.isMe ? 'YOU' : tc.label, rx + 39, ry + 23);

        const intelText = getIntelLabel(row);
        ctx.fillStyle = (row.enemySight && row.enemySight.type === 'visible_item') ? '#fde68a'
          : (row.teamId === 'self') ? '#e0f2fe' : '#94a3b8';
        ctx.font = '700 11px "Noto Sans JP", sans-serif';
        drawWrappedText(ctx, intelText, rx + 74, ry + 23, 134, 14, 1);

        ctx.fillStyle = '#94a3b8';
        ctx.textAlign = 'right';
        ctx.font = '700 11px "Inter", sans-serif';
        ctx.fillText(`+${row.points}`, rx + 230, ry + 23);
        ctx.textAlign = 'left';
      });
    }

    const link = document.createElement('a');
    link.download = `mk-situation-${scenario.game}-${scenario.format}-r${scenario.match.raceNum}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  }

  return {
    buildShareUrl,
    buildShareText,
    buildXPostUrl,
    downloadCardImage
  };
})();

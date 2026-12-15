/**
 * 共有機能（テキスト生成・URL共有・Xポスト・Canvas PNGカード出力）
 */
window.MKShare = (function () {
  function getGameData(scenario) {
    return window.MKData[scenario.game] || window.MKData.mk8dx;
  }

  /** 共有URLを生成 */
  function buildShareUrl(scenario) {
    const encoded = window.MKGenerator.encodeScenario(scenario);
    const base = window.location.href.split('#')[0];
    return `${base}#s=${encoded}`;
  }

  /** 順位表のコンパクト文字列 */
  function buildStandingsLine(scenario) {
    const teamShort = {};
    scenario.match.teams.forEach(t => { teamShort[t.id] = t.short; });
    return scenario.standings.map(s => {
      if (s.isMe) return `★${s.rank}(自)`;
      return `${s.rank}${teamShort[s.teamId] || ''}`;
    }).join(' ');
  }

  /** Discord / X 用 整形テキスト */
  function buildShareText(scenario, memo, tags, includeUrl) {
    const gd = getGameData(scenario);
    const fmt = gd.formats[scenario.format];
    const fItem = gd.items[scenario.player.frontItem];
    const bItem = gd.items[scenario.player.backItem];
    const routeTag = scenario.course.isRoute ? ' [道中ルート]' : '';

    let scoreLine = '';
    if (fmt.teams === 2) {
      const a = scenario.match.teams[0];
      const b = scenario.match.teams[1];
      const diff = a.prevScore - b.prevScore;
      const diffStr = diff > 0 ? `+${diff}` : `${diff}`;
      scoreLine = `自${a.prevScore} - 敵${b.prevScore} (${diffStr}) / 今R暫定 ${a.liveRaceScore}-${b.liveRaceScore}`;
    } else {
      const sorted = scenario.match.teams.slice().sort((x, y) => y.prevScore - x.prevScore);
      const myPos = sorted.findIndex(t => t.id === 'self') + 1;
      const top = sorted[0];
      const self = scenario.match.teams[0];
      const gap = self.prevScore - top.prevScore;
      scoreLine = `現在総合${myPos}位 (${self.prevScore}pt / 首位差${gap === 0 ? '±0' : gap})`;
    }

    const lines = [
      `🏎️ 【${gd.shortName} ${fmt.label} 交流戦 状況判断お題】`,
      `📍 ${scenario.course.name}${routeTag}`,
      `⏱️ ${scenario.progress.lapLabel}（${scenario.progress.detailLabel}）`,
      `🏁 第${scenario.match.raceNum}/12レース | ${scoreLine}`,
      `👤 自分：${scenario.myRank}位 | 表:${fItem.name} / 裏:${bItem.name} | 🪙${scenario.player.coins}/${scenario.player.maxCoins}`,
      `📊 順位：${buildStandingsLine(scenario)}`,
      `⚡ サンダー：${scenario.field.thunder.label}`,
      `🔵 トゲゾー：${scenario.field.spiny.label}`
    ];

    if (scenario.field.calls.length > 0) {
      lines.push(`🎙️ ${scenario.field.calls[0].text}`);
    }
    if (tags && tags.length > 0) {
      lines.push(`🏷️ 方針：${tags.map(t => `[${t}]`).join(' ')}`);
    }
    if (memo && memo.trim()) {
      lines.push(`💭 考え：${memo.trim()}`);
    }
    if (includeUrl && window.location.protocol.startsWith('http')) {
      lines.push(buildShareUrl(scenario));
    }
    lines.push(scenario.game === 'mkworld' ? '#マリオカートワールド #MKWorld' : '#マリオカート8DX #MK8DX');
    return lines.join('\n');
  }

  /** Xポスト用（140字目安に収まる短縮テキスト） */
  function buildXPostUrl(scenario, memo, tags) {
    const gd = getGameData(scenario);
    const fmt = gd.formats[scenario.format];
    const fItem = gd.items[scenario.player.frontItem];
    const bItem = gd.items[scenario.player.backItem];
    const lines = [
      `🏎️ 【${gd.shortName} ${fmt.label} この状況どうする？】`,
      `📍 ${scenario.course.name}${scenario.course.isRoute ? ' [道中]' : ''}（${scenario.progress.lapLabel}）`,
      `👤 ${scenario.myRank}位 / 表:${fItem.name}・裏:${bItem.name} / 🪙${scenario.player.coins}/${scenario.player.maxCoins}`,
      `⚡ ${scenario.field.thunder.label} / 第${scenario.match.raceNum}R (${scenario.match.situationTag})`
    ];
    if (tags && tags.length > 0) {
      lines.push(`💭 自分の判断：${tags.slice(0, 3).join('・')}`);
    }
    if (memo && memo.trim()) {
      const shortMemo = memo.trim().length > 60 ? memo.trim().slice(0, 58) + '…' : memo.trim();
      lines.push(`「${shortMemo}」`);
    }
    const shareUrl = window.location.protocol.startsWith('http') ? buildShareUrl(scenario) : '';
    const text = lines.join('\n') + `\n${scenario.game === 'mkworld' ? '#マリオカートワールド' : '#マリオカート8DX'}`;
    const params = new URLSearchParams({ text });
    if (shareUrl) params.set('url', shareUrl);
    return `https://x.com/intent/tweet?${params.toString()}`;
  }

  /** SVG文字列をImageオブジェクトに変換 */
  function svgToImage(svgString) {
    return new Promise((resolve) => {
      const img = new Image();
      const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgString);
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = url;
    });
  }

  /** 角丸矩形ヘルパー */
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  /** テキスト折り返し描画 */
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
    if (line) {
      ctx.fillText(line, x, y + lineCount * lineHeight);
    }
  }

  /** 1200x675 の美麗PNGお題カードを生成してダウンロード */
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

    // 背景
    const bgGrad = ctx.createLinearGradient(0, 0, 1200, 675);
    bgGrad.addColorStop(0, '#0b0f19');
    bgGrad.addColorStop(1, isWorld ? '#1c1210' : '#0d1629');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, 1200, 675);

    // 上部アクセントグロー
    const glow = ctx.createRadialGradient(260, 0, 20, 260, 0, 520);
    glow.addColorStop(0, isWorld ? 'rgba(249,115,22,0.22)' : 'rgba(59,130,246,0.22)');
    glow.addColorStop(1, 'transparent');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 1200, 400);

    // トップバー
    const accent = isWorld ? '#f97316' : '#38bdf8';
    roundRect(ctx, 36, 26, 210, 34, 17);
    ctx.fillStyle = isWorld ? 'rgba(249,115,22,0.22)' : 'rgba(56,189,248,0.2)';
    ctx.fill();
    ctx.fillStyle = accent;
    ctx.font = '800 16px "Inter", "Noto Sans JP", sans-serif';
    ctx.fillText(`${gd.shortName}  |  ${fmt.fullLabel}`, 54, 49);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '700 15px "Inter", "Noto Sans JP", sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('MK Situation Trainer — この状況どう動く？', 1164, 48);
    ctx.textAlign = 'left';

    // 左メインカード群 (x: 36, w: 730)
    // 1. コースカード
    roundRect(ctx, 36, 76, 730, 148, 18);
    ctx.fillStyle = '#151b28';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.09)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#94a3b8';
    ctx.font = '700 13px "Inter", "Noto Sans JP", sans-serif';
    const courseTag = `${scenario.course.isRoute ? '道中ルート • ' : ''}${window.MKGenerator.getStyleLabel(scenario.course.style)} • ${scenario.course.subLabel}`;
    ctx.fillText(courseTag, 58, 104);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '800 28px "Noto Sans JP", sans-serif';
    drawWrappedText(ctx, scenario.course.name, 58, 142, 686, 34, 1);

    ctx.fillStyle = accent;
    ctx.font = '700 16px "Noto Sans JP", sans-serif';
    ctx.fillText(`${scenario.progress.lapLabel}  /  ${scenario.progress.detailLabel}`, 58, 176);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '600 14px "Noto Sans JP", sans-serif';
    ctx.fillText(`${scenario.distance.gapToFirst}　|　${scenario.distance.packState}`, 58, 205);

    // 2. 試合スコア＆自分のアイテム (y: 238, h: 176)
    roundRect(ctx, 36, 238, 730, 178, 18);
    ctx.fillStyle = '#151b28';
    ctx.fill();
    ctx.stroke();

    // 上段：試合＆自分の順位＆コイン
    ctx.fillStyle = '#f8fafc';
    ctx.font = '800 17px "Noto Sans JP", sans-serif';
    ctx.fillText(`第 ${scenario.match.raceNum} / 12 レース（${scenario.match.situationTag}）`, 58, 268);

    ctx.fillStyle = '#fbbf24';
    ctx.textAlign = 'right';
    ctx.font = '800 17px "Inter", "Noto Sans JP", sans-serif';
    ctx.fillText(`現在 ${scenario.myRank}位   |   COIN ${scenario.player.coins}/${scenario.player.maxCoins}`, 744, 268);
    ctx.textAlign = 'left';

    // スコアサマリー1行
    ctx.fillStyle = '#94a3b8';
    ctx.font = '700 14px "Noto Sans JP", sans-serif';
    if (fmt.teams === 2) {
      const a = scenario.match.teams[0], b = scenario.match.teams[1];
      const diff = a.prevScore - b.prevScore;
      ctx.fillText(`累計スコア：自チーム ${a.prevScore}pt vs 相手 ${b.prevScore}pt (${diff >= 0 ? '+' : ''}${diff})　/　今レース暫定：${a.liveRaceScore} - ${b.liveRaceScore}`, 58, 294);
    } else {
      const summary = scenario.match.teams.map(t => `${t.name} ${t.prevScore}(+${t.liveRaceScore})`).join('  |  ');
      ctx.fillText(summary, 58, 294);
    }

    // アイテム2枠
    const [frontImg, backImg] = await Promise.all([
      svgToImage(window.MKItemIcons.getSvg(scenario.player.frontItem)),
      svgToImage(window.MKItemIcons.getSvg(scenario.player.backItem))
    ]);

    const slots = [
      { x: 58, label: '表アイテム', item: fItem, img: frontImg, primary: true },
      { x: 406, label: '裏アイテム', item: bItem, img: backImg, primary: false }
    ];
    for (const sl of slots) {
      roundRect(ctx, sl.x, 312, 336, 86, 14);
      ctx.fillStyle = '#1e2536';
      ctx.fill();
      ctx.strokeStyle = sl.primary ? accent : 'rgba(255,255,255,0.1)';
      ctx.lineWidth = sl.primary ? 2 : 1;
      ctx.stroke();

      if (sl.img) {
        ctx.drawImage(sl.img, sl.x + 14, 323, 64, 64);
      }
      ctx.fillStyle = '#94a3b8';
      ctx.font = '700 12px "Noto Sans JP", sans-serif';
      ctx.fillText(sl.label, sl.x + 90, 338);
      ctx.fillStyle = '#f8fafc';
      ctx.font = '800 19px "Noto Sans JP", sans-serif';
      ctx.fillText(sl.item.name, sl.x + 90, 365);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '500 13px "Noto Sans JP", sans-serif';
      ctx.fillText(sl.item.tag, sl.x + 90, 386);
    }

    // 3. 場の状況＆メモカード (y: 430, h: 214)
    roundRect(ctx, 36, 430, 730, 214, 18);
    ctx.fillStyle = '#151b28';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.09)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#fbbf24';
    ctx.font = '800 15px "Noto Sans JP", sans-serif';
    ctx.fillText(`⚡ サンダー：${scenario.field.thunder.label}`, 58, 460);
    ctx.fillStyle = '#38bdf8';
    ctx.fillText(`🔵 トゲゾー：${scenario.field.spiny.label}`, 430, 460);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '600 14px "Noto Sans JP", sans-serif';
    let callY = 492;
    scenario.field.calls.slice(0, 2).forEach(c => {
      const prefix = c.speaker === 'ally' ? `[味方${c.rank}位] ` : c.speaker === 'enemy' ? `[敵${c.rank}位] ` : '[情報] ';
      drawWrappedText(ctx, prefix + c.text, 58, callY, 686, 20, 1);
      callY += 26;
    });

    // メモ領域
    roundRect(ctx, 56, 548, 690, 78, 12);
    ctx.fillStyle = '#1d2434';
    ctx.fill();
    ctx.fillStyle = accent;
    ctx.font = '800 13px "Noto Sans JP", sans-serif';
    const tagLine = tags && tags.length ? `方針タグ：${tags.join(' / ')}` : 'YOUR DECISION（あなたならどう動く？）';
    ctx.fillText(tagLine, 72, 572);

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '500 14px "Noto Sans JP", sans-serif';
    const memoDisplay = memo && memo.trim() ? memo.trim() : 'この状況でのアイテムの使い方・コース取り・VCコールを考えてみよう！';
    drawWrappedText(ctx, memoDisplay, 72, 597, 658, 20, 2);

    // 右カラム：ライブ順位表 (x: 786, y: 76, w: 378, h: 568)
    roundRect(ctx, 786, 76, 378, 568, 18);
    ctx.fillStyle = '#151b28';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.09)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#94a3b8';
    ctx.font = '800 13px "Inter", "Noto Sans JP", sans-serif';
    ctx.fillText(`LIVE STANDINGS (${fmt.fullLabel})`, 806, 106);

    const teamColors = {
      self: { bg: 'rgba(59,130,246,0.22)', dot: '#3b82f6', label: '自チーム' },
      t2:   { bg: 'rgba(239,68,68,0.18)',  dot: '#ef4444', label: fmt.teams === 2 ? '相手チーム' : '赤チーム' },
      t3:   { bg: 'rgba(245,158,11,0.2)',  dot: '#f59e0b', label: '黄チーム' },
      t4:   { bg: 'rgba(34,197,94,0.2)',   dot: '#22c55e', label: '緑チーム' }
    };

    if (fmt.players === 12) {
      scenario.standings.forEach((row, idx) => {
        const ry = 122 + idx * 42;
        const tc = teamColors[row.teamId] || teamColors.t2;
        roundRect(ctx, 804, ry, 342, 35, 9);
        ctx.fillStyle = row.isMe ? 'rgba(56,189,248,0.34)' : tc.bg;
        ctx.fill();
        if (row.isMe) {
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 2;
          ctx.stroke();
        }
        ctx.fillStyle = '#f8fafc';
        ctx.font = '800 15px "Inter", sans-serif';
        ctx.fillText(`${row.rank}`, 818, ry + 23);

        ctx.beginPath();
        ctx.arc(854, ry + 18, 5, 0, Math.PI * 2);
        ctx.fillStyle = tc.dot;
        ctx.fill();

        ctx.fillStyle = '#f1f5f9';
        ctx.font = row.isMe ? '800 15px "Noto Sans JP", sans-serif' : '600 14px "Noto Sans JP", sans-serif';
        ctx.fillText(row.isMe ? '自分（YOU）' : tc.label, 868, ry + 23);

        ctx.fillStyle = '#94a3b8';
        ctx.textAlign = 'right';
        ctx.font = '700 13px "Inter", sans-serif';
        ctx.fillText(`+${row.points}pt`, 1134, ry + 23);
        ctx.textAlign = 'left';
      });
    } else {
      // 24人：2カラム (1-12 左, 13-24 右)
      scenario.standings.forEach((row, idx) => {
        const col = idx < 12 ? 0 : 1;
        const rIdx = idx % 12;
        const rx = col === 0 ? 802 : 980;
        const ry = 122 + rIdx * 42;
        const tc = teamColors[row.teamId] || teamColors.t2;
        roundRect(ctx, rx, ry, 168, 35, 8);
        ctx.fillStyle = row.isMe ? 'rgba(56,189,248,0.34)' : tc.bg;
        ctx.fill();
        if (row.isMe) {
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 2;
          ctx.stroke();
        }
        ctx.fillStyle = '#f8fafc';
        ctx.font = '800 13px "Inter", sans-serif';
        ctx.fillText(`${row.rank}`, rx + 8, ry + 22);

        ctx.beginPath();
        ctx.arc(rx + 36, ry + 18, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = tc.dot;
        ctx.fill();

        ctx.fillStyle = '#f1f5f9';
        ctx.font = row.isMe ? '800 13px "Noto Sans JP", sans-serif' : '600 12px "Noto Sans JP", sans-serif';
        ctx.fillText(row.isMe ? 'YOU' : tc.label.replace('チーム', ''), rx + 47, ry + 22);

        ctx.fillStyle = '#94a3b8';
        ctx.textAlign = 'right';
        ctx.font = '700 12px "Inter", sans-serif';
        ctx.fillText(`+${row.points}`, rx + 160, ry + 22);
        ctx.textAlign = 'left';
      });
    }

    // PNGダウンロード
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

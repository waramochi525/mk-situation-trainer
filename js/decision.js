/**
 * Competitive Mario Kart Decision Engine (js/decision.js)
 *
 * 「Competitive Mario Kart Decision Rules (完全版)」に基づき、
 * 生成された盤面ごとにチーム戦基準の
 * - 判断クイズ（3択〜4択：ベスト判断 vs FFA誤答・NG行動）
 * - 具体的なチーム戦セオリー解説＆論点チェック
 * を矛盾・味方誤爆・タイトル混在ゼロで動的生成する。
 */
window.MKDecision = (function () {
  const INVINCIBLE_ITEMS = new Set(['star', 'bullet_bill', 'boo', 'mega_shroom']);
  const DEFENSE_ITEMS = new Set(['banana', 'triple_banana', 'green_shell', 'triple_green', 'red_shell', 'triple_red', 'super_horn', 'bob_omb', 'feather']);
  const ATTACK_THROW_ITEMS = new Set(['red_shell', 'triple_red', 'green_shell', 'triple_green', 'bob_omb', 'boomerang', 'fire_flower', 'ice_flower', 'hammer']);

  function getRoleBand(rank, players) {
    if (players === 12) {
      if (rank <= 3) return { key: 'front', label: '前衛 (1〜3位)' };
      if (rank <= 8) return { key: 'mid', label: '中衛 (4〜8位)' };
      return { key: 'back', label: '後衛 (9〜12位)' };
    }
    if (rank <= 5) return { key: 'front', label: '前衛 (1〜5位)' };
    if (rank <= 14) return { key: 'mid', label: '中衛 (6〜14位)' };
    return { key: 'back', label: '後衛 (15〜24位)' };
  }

  function shuffleWithSeed(arr, seedStr) {
    let h = 2166136261;
    for (let i = 0; i < seedStr.length; i++) {
      h ^= seedStr.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      h = Math.imul(h ^ (h >>> 15), 2246822507);
      const j = (h >>> 0) % (i + 1);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  /**
   * 盤面の完全解析から「判断クイズ（選択肢＋正解判定＋解説）」と「セオリー観点」を生成
   */
  function buildDecision(sc) {
    const modeId = sc.modeId || (sc.game === 'mk8dx' ? 'mk8dx_6v6' : sc.format === '64' ? 'mkw_6666' : 'mkw_6v6');
    const is8dx = modeId === 'mk8dx_6v6';
    const is6666 = modeId === 'mkw_6666';
    const isWorld = !is8dx;

    const gd = window.MKData[sc.game];
    const fmt = gd.formats[sc.format];
    const n = fmt.players;
    const myRank = sc.myRank;
    const band = getRoleBand(myRank, n);

    const fId = sc.player.frontItem;
    const bId = sc.player.backItem;
    const fMeta = gd.items[fId];
    const bMeta = gd.items[bId];

    const ahead = myRank > 1 ? sc.standings[myRank - 2] : null;
    const behind = myRank < n ? sc.standings[myRank] : null;
    const leader = sc.standings[0];
    const second = sc.standings[1];

    const allies = sc.standings.filter(s => s.teamId === 'self');
    const allyFrontCount = allies.filter(a => a.rank <= (n === 12 ? 3 : 5)).length;
    const allyHas123 = n === 12 && allies.some(a => a.rank === 1) && allies.some(a => a.rank === 2) && allies.some(a => a.rank === 3);
    const allyCarrier = allies.find(a => !a.isMe && a.allyInfo && (INVINCIBLE_ITEMS.has(a.allyInfo.front) || INVINCIBLE_ITEMS.has(a.allyInfo.back)));
    const allyThunderHolder = allies.find(a => a.allyInfo && (a.allyInfo.front === 'lightning' || a.allyInfo.back === 'lightning'));
    const hasMyLightning = fId === 'lightning' || bId === 'lightning';
    const hasMySpiny = fId === 'spiny_shell' || bId === 'spiny_shell';
    const hasMyHorn = fId === 'super_horn' || bId === 'super_horn';
    const hasMyBoo = fId === 'boo' || bId === 'boo';
    const hasMyBullet = fId === 'bullet_bill' || bId === 'bullet_bill';
    const hasMyInv = INVINCIBLE_ITEMS.has(fId) || INVINCIBLE_ITEMS.has(bId);
    const hasMyRed = fId === 'red_shell' || bId === 'red_shell' || fId === 'triple_red' || bId === 'triple_red';

    const selfTeam = sc.match.teams[0];
    const rivalTeam = sc.match.teams.find(t => t.id === sc.match.priorityRivalId) || sc.match.teams[1];
    const teamLabel = (tid) => {
      if (tid === 'self') return '味方';
      if (!is6666) return '敵チーム';
      const tm = sc.match.teams.find(t => t.id === tid);
      return tm ? `${tm.name}(総合${tm.overallRank}位)` : '他チーム';
    };

    // 点差状況の判定
    const isClutch = sc.match.raceNum >= 11;
    let scorePosture = 'neutral'; // 'lead_safe' | 'behind_desperate' | 'neutral'
    let scoreContext = '';
    if (!is6666) {
      const prevDiff = selfTeam.prevScore - rivalTeam.prevScore;
      const raceDiff = selfTeam.liveRaceScore - rivalTeam.liveRaceScore;
      const projDiff = prevDiff + raceDiff;
      if (isClutch && prevDiff >= 16) scorePosture = 'lead_safe';
      else if (isClutch && prevDiff <= -16) scorePosture = 'behind_desperate';
      const winNote = allyHas123
        ? '現在1-2-3（37pt）独占中で残り3人が下位でも42点超え勝ちペース'
        : selfTeam.liveRaceScore >= 42
          ? `今R暫定${selfTeam.liveRaceScore}pt（42点超え勝ちペース）`
          : `今R暫定${selfTeam.liveRaceScore}pt（42点目標まであと${42 - selfTeam.liveRaceScore}pt）`;
      scoreContext = `累計${prevDiff >= 0 ? '+' : ''}${prevDiff} / ${winNote}（このまま終了でトータル${projDiff >= 0 ? '+' : ''}${projDiff}）`;
    } else {
      const rivalTopRow = sc.standings.find(s => s.teamId === rivalTeam.id);
      const rivalSinking = rivalTeam.liveRaceScore <= 28;
      const prevGap = selfTeam.prevScore - rivalTeam.prevScore;
      if (isClutch && selfTeam.overallRank === 1 && prevGap >= 14) scorePosture = 'lead_safe';
      else if (isClutch && prevGap <= -16) scorePosture = 'behind_desperate';
      scoreContext = `4チーム中総合${selfTeam.overallRank}位（最接近警戒：${rivalTeam.name} 総合${rivalTeam.overallRank}位・差${prevGap >= 0 ? '+' : ''}${prevGap}pt / 今R+${rivalTeam.liveRaceScore}pt${rivalSinking ? 'と沈み気味' : rivalTopRow ? `・最高${rivalTopRow.rank}位` : ''}）`;
    }

    // =========================================================================
    // 優先度順に「この盤面の核心テーマ」を特定し、完全版ルール準拠の3択＋解説を生成
    // =========================================================================
    let themeTitle = '';
    let choices = []; // { id, text, isCorrect, feedback }
    let theorySummary = '';

    // --- ケース1: 自分がサンダー所持中（味サン判断） ---
    if (hasMyLightning && sc.progress.raceSec >= 30) {
      themeTitle = '味サン発動タイミング＆テレサケア判断';
      const lightningInFront = fId === 'lightning';
      const enemyWord = is6666 ? `${rivalTeam.name}らの打開勢や上位陣` : '敵チームの打開勢や上位陣';
      const carrierNote = allyCarrier
        ? `味方${allyCarrier.rank}位が${gd.items[allyCarrier.allyInfo.front].short}/${gd.items[allyCarrier.allyInfo.back].short}を運搬中`
        : '味方上位・中位のアイテム配置を確認';

      choices = [
        {
          id: 'best',
          isCorrect: true,
          text: `${allyCarrier ? `味方(${allyCarrier.rank}位)と上位陣に事前コールして回避・調整を待ち、` : '味方陣に事前コールしたうえで、'}${enemyWord}のボックス直後（裏消し）やダート/グライダー上を狙って撃つ${lightningInFront ? '（テレサ奪取ケアも意識）' : '（裏保持でテレサケアしつつ）'}`,
          feedback: '正解！味サンは「味方運搬役・上位陣への事前共有」＋「敵のボックス通過直後の裏消し／復帰の遅い地点」に合わせるのが鉄則です。'
        },
        {
          id: 'ng_solo',
          isCorrect: false,
          text: `味方に共有せず今すぐサンダーを即撃ちし、自分の${bId === 'lightning' ? fMeta.short : bMeta.short}で真っ先に前へ追い上げる`,
          feedback: `NG（個人戦ムーブ・味方被害）。${carrierNote}なのに無断即撃ちすると味方の強アイテムや防衛札まで消してしまい、チーム合計点が大きく崩れます。`
        },
        {
          id: 'ng_hold_forever',
          isCorrect: false,
          text: '最終コーナー直前までサンダーを温存し続け、自分がゴール前で数人抜くためだけに使う',
          feedback: 'NG。ゴール直前まで抱えすぎると敵サンに先打ちされたり、裏消し・復帰遅延によるチーム全体のリターンを逃します。'
        }
      ];
      theorySummary = `【味サン原則】${scoreContext}。${carrierNote}。サンダーは「敵ボックス直後（裏消し）」「敵上位のグライダー/落下/ダート」「味方への事前コール後」が理想です。${lightningInFront ? '現在表（1枠目）にあるため敵テレサによる強奪リスクも高い点に注意。' : '裏（2枠目）に隠しているため敵テレサから安全に保持できています。'}`;
    }

    // --- ケース2: 自分がトゲゾー所持中 ---
    else if (hasMySpiny) {
      themeTitle = 'トゲゾー甲羅の発射／保持判断';
      const leaderIsAlly = leader.teamId === 'self';
      const leaderHasHorn = leaderIsAlly && leader.allyInfo && (leader.allyInfo.front === 'super_horn' || leader.allyInfo.back === 'super_horn');
      const leaderName = teamLabel(leader.teamId);

      if (leaderIsAlly && !leaderHasHorn) {
        choices = [
          {
            id: 'best',
            isCorrect: true,
            text: '現在1位は味方（回避手段なし）なのでトゲは撃たず、1位が他チームに変わるまで保持または抱え落ちする',
            feedback: '正解！味方が1位で明確な回避手段（クラクション・無敵発動中）がない場合、トゲは絶対に撃たないのがチーム戦の厳守ルールです。'
          },
          {
            id: 'ng_ff',
            isCorrect: false,
            text: '枠を空けて次のダブルボックスで加速アイテムを引き直したいので、今すぐトゲを投げてしまう',
            feedback: 'NG（味方誤爆）。味方1位を自爆させてしまう最悪の個人戦ムーブです。1位15点の価値とチーム点を最優先してください。'
          },
          {
            id: 'ng_hope',
            isCorrect: false,
            text: '味方1位が避けてくれるのを期待して、コールなしでトゲを発射する',
            feedback: 'NG。味方1位にクラクション等の回避手段がないのに投げるのは味方潰しになります。'
          }
        ];
        theorySummary = `【トゲ厳守ルール】現在1位は味方（${gd.items[leader.allyInfo.front].short}/${gd.items[leader.allyInfo.back].short}）で明確な回避手段なし。1位が他チームに交代するまで撃たない／抱え落ちが絶対セオリーです。`;
      } else if (leaderIsAlly && leaderHasHorn) {
        choices = [
          {
            id: 'best',
            isCorrect: true,
            text: '味方1位にクラクション所持を確認し、VCでタイミングを伝えてクラ消し前提で処理（または1位交代待ち）を連携する',
            feedback: '正解！味方1位がクラクション持ちの例外ケースでも、必ず事前コールしてクラ温存の要否（他チームからのトゲ警戒）を含めて連携判断します。'
          },
          {
            id: 'ng_silent',
            isCorrect: false,
            text: '味方1位がクラクションを持っているので、何も言わず即投げして自分の枠を空ける',
            feedback: 'NG。無言発射で味方1位の最強防衛札（クラクション）を無駄に消費させると、直後の敵トゲを防げなくなります。'
          },
          {
            id: 'ng_ffa',
            isCorrect: false,
            text: '味方1位が落ちても自分が上がれれば問題ないので、味方が密集している瞬間に撃つ',
            feedback: 'NG（個人戦思考）。味方の1位15点と後続の味方まで巻き込むリスクがあり、チーム戦として誤りです。'
          }
        ];
        theorySummary = `【トゲ例外ルール】味方1位がクラクション保持中。原則は撃たず、枠処理で撃つ場合も必ずVCでクラ使用の可否を確認します。`;
      } else {
        const allyNear1st = second && second.teamId === 'self';
        choices = [
          {
            id: 'best',
            isCorrect: true,
            text: `${allyNear1st ? '2位の味方が1位に張り付いて巻き込まれないタイミング、かつ' : ''}${leaderName}の1位がダート・グライダー・復帰の遅い地点に入った瞬間を狙って撃つ`,
            feedback: `正解！他チーム1位へのトゲは、味方の巻き込みを避けつつ復帰が遅れる地点（ダート・グライダー上）に刺すのが最大リターンです。`
          },
          {
            id: 'ng_blind',
            isCorrect: false,
            text: '味方2位との位置関係やコース地点を見ずに、引いた瞬間に即投げする',
            feedback: 'NG。味方が1位直後に張り付いていると爆風に巻き込んでしまい、復帰の早い直線だと被害も小さくなります。'
          },
          {
            id: 'ng_keep',
            isCorrect: false,
            text: `1位が${leaderName}でもトゲは温存し続け、自分が上位に上がるまで絶対に撃たない`,
            feedback: `NG。${leaderName}が1位で独走・リードを広げるのを放置するメリットはなく、適切な地点で刺すべきです。`
          }
        ];
        theorySummary = `【トゲ攻撃ルール】現在1位は${leaderName}。${scoreContext}。味方が1位直後に張り付いていないタイミング＋復帰の遅い地点を狙って刺しましょう。`;
      }
    }

    // --- ケース3: トゲゾー飛来中（自分が1位 or 2位） ---
    else if (sc.field.spiny.level === 'active' && myRank <= 2) {
      themeTitle = 'トゲゾー飛来時の1位処理＆防衛判断';
      if (myRank === 1) {
        const secondIsAlly = second && second.teamId === 'self';
        const secondName = teamLabel(second.teamId);
        if (hasMyHorn) {
          choices = [
            {
              id: 'best',
              isCorrect: true,
              text: '温存していたスーパークラクションでトゲゾーを確実に破壊し、1位（15pt）とラインを死守する',
              feedback: '正解！1〜2位のスーパークラクションはトゲ消し用の最強防衛札です。確実に破壊して15点を守ります。'
            },
            {
              id: 'ng_yield',
              isCorrect: false,
              text: 'クラクションを後の赤対策に残すため、あえてブレーキして2位に1位を譲る',
              feedback: 'NG。トゲを消せる状況でクラクションを温存する意味はなく、そのまま破壊して1位をキープするのが圧倒的に強いです。'
            },
            {
              id: 'ng_waste',
              isCorrect: false,
              text: 'トゲ着弾前にクラクションを威嚇で早切りして周囲を吹き飛ばす',
              feedback: 'NG。クラクションはトゲが頭上に来た瞬間に合わせて確実に破壊するべき札です。'
            }
          ];
        } else if (secondIsAlly) {
          choices = [
            {
              id: 'best',
              isCorrect: true,
              text: '2位は味方なので、味方を爆風に巻き込まない位置まで減速して1位を味方へ譲る（または離れた位置で単独受け）',
              feedback: '正解！2位が味方なら「味方を巻き込まずに1位を譲る」ことで自チームの1位（15pt）を確実に温存できます。'
            },
            {
              id: 'ng_drag_ally',
              isCorrect: false,
              text: '自分の1位を死守するため2位の味方と並走したまま走り、一緒にトゲの爆風を受ける',
              feedback: 'NG（個人戦ムーブ・味方巻き込み）。自陣1-2が同時被弾すると後続の他チームに一気に抜かれて大損します。'
            },
            {
              id: 'ng_drop_back',
              isCorrect: false,
              text: '後ろのアイテムで2位の味方を妨害して距離を離してからトゲを受ける',
              feedback: 'NG（味方誤爆）。味方への妨害・イン潰しは交流戦の絶対NG行動です。'
            }
          ];
        } else {
          choices = [
            {
              id: 'best',
              isCorrect: true,
              text: `2位は${secondName}なので、距離が近ければ減速して${secondName}をトゲ爆風に巻き込む（または1位を押し付けて受けさせる）`,
              feedback: `正解！2位が${secondName}なら巻き込み／押し付けを狙うことで、自チームの実質ダメージを最小化しつつ相手の足を止められます。`
            },
            {
              id: 'ng_clean_give',
              isCorrect: false,
              text: `${secondName}を巻き込まないよう綺麗に道を開けて、自分だけ安全にイン側で単独被弾する`,
              feedback: `NG。${secondName}に無傷で1位（15pt）を献上するだけになり、チーム点差で大きく損をします。`
            },
            {
              id: 'ng_throw_def',
              isCorrect: false,
              text: 'どうせ被弾するので今のうちに手持ちの防衛アイテムを適当に全部投げ捨てる',
              feedback: 'NG。トゲ被弾自体は防げなくても、復帰直後の後続ケアや後ろの相手への牽制リソースを雑に捨てるのは悪手です。'
            }
          ];
        }
        theorySummary = `【前衛・トゲ対策】1位でトゲ飛来中（2位は${secondName}）。${scoreContext}。2位が味方なら巻き込まず譲り、2位が他チームなら巻き込み／クラ消しが鉄則です。`;
      } else {
        // 自分が2位で1位へトゲ飛来中
        const firstIsAlly = leader.teamId === 'self';
        const firstName = teamLabel(leader.teamId);
        choices = [
          {
            id: 'best',
            isCorrect: true,
            text: firstIsAlly
              ? '1位の味方がトゲを受ける/譲る動きに合わせ、爆風に巻き込まれないラインを取ってスムーズに1位を引き継ぐ（攻撃厳禁）'
              : `1位の${firstName}がトゲで減速・巻き込みを狙ってくるのを警戒し、ラインをずらして爆風を回避しつつ確実に1位を奪う`,
            feedback: firstIsAlly
              ? '正解！自陣1-2で同時被弾しないよう距離とラインを合わせ、確実にチームで1位（15pt）をキープします。'
              : `正解！${firstName}の1位は巻き込みを狙ってくるため、ラインをずらして無傷で追い抜くのがベストです。`
          },
          {
            id: 'ng_tailgate',
            isCorrect: false,
            text: `1位（${firstName}）の真後ろにぴったり張り付き続け、トゲ着弾の瞬間にインを無理やりこじ開ける`,
            feedback: 'NG。1位のトゲ爆風にそのまま巻き込まれてしまい、後続に抜かれる大きな事故につながります。'
          },
          {
            id: 'ng_attack_ally',
            isCorrect: false,
            text: firstIsAlly
              ? 'どうせ味方1位はトゲで落ちるので、今のうちに自分の攻撃アイテムで味方を抜いておく'
              : '後ろの3位以下を気にせず、手持ちの防衛アイテムを1位へ全部前投げする',
            feedback: firstIsAlly
              ? 'NG（味方誤爆）。味方への攻撃は絶対禁止です。'
              : 'NG。トゲで確実に落ちる1位へ防衛札を無駄撃ちすると、自分が1位に上がった直後に後続から無防備で被弾します。'
          }
        ];
        theorySummary = `【2位・トゲ飛来判断】1位(${firstName})へトゲ飛来中。爆風の巻き込み回避と、防衛札を残したまま1位へ立つライン取りが重要です。`;
      }
    }

    // --- ケース4: 1〜2位でスーパークラクション所持（通常時） ---
    else if (hasMyHorn && myRank <= 2) {
      themeTitle = '前衛スーパークラクションの温存＆ライン防衛';
      const behindIsEnemy = behind && behind.teamId !== 'self';
      const behindName = behind ? teamLabel(behind.teamId) : '後続';
      choices = [
        {
          id: 'best',
          isCorrect: true,
          text: `スーパークラクションはトゲゾー消し用の最強防衛札として温存し、${behindIsEnemy ? `${behindName}への赤ケアはもう片方の防衛札やライン取りで対応する` : '味方との競り合いを避けて安定ラインで逃げる'}`,
          feedback: '正解！1〜2位のスーパークラクションはトゲ消し用として温存するのが絶対定石です。'
        },
        {
          id: 'ng_waste_horn',
          isCorrect: false,
          text: `すぐ後ろの${behindName}を牽制・撃墜するため、今すぐスーパークラクションを威嚇で使って次のボックスで引き直す`,
          feedback: 'NG。トゲの可能性が残っているのにクラクションを赤消しや威嚇で雑に切るのは最大の悪手です。'
        },
        {
          id: 'ng_ffa_fight',
          isCorrect: false,
          text: '自分のコインとタイムを最優先し、味方が近くに来てもインを譲らず全力で押し出す',
          feedback: 'NG（個人戦ムーブ）。前衛で味方同士がインを潰し合うと他チームに前を許してしまいます。'
        }
      ];
      theorySummary = `【クラクション＆前衛原則】${scoreContext}。1〜2位のクラクションはトゲ消し専用札として温存し、味方前衛と競り合わず「フタ」を徹底します。`;
    }

    // --- ケース5: MK8DX 1位・表コイン仕様の判断 ---
    else if (is8dx && myRank === 1 && fId === 'coin') {
      themeTitle = 'MK8DX 1位・表コイン維持（裏防衛確定）判断';
      choices = [
        {
          id: 'best',
          isCorrect: true,
          text: `表コインを今すぐ消費せず保持したまま次のアイテムボックスを割り、裏（2枠目）に必ずコイン以外の防衛札を確定させる（現在裏:${bMeta.short}）`,
          feedback: '正解！MK8DXの1位独走時は「表コイン」を持ったままボックスを割ることで裏の防衛札を確定させるのが基本定石です。'
        },
        {
          id: 'ng_pop_coin',
          isCorrect: false,
          text: '速度を上げるためボックス手前で即座に表コインを消費し、裏の防衛札を前に出してから割る',
          feedback: 'NG。表コインを消費してから割ると再びコインを引いてしまい、防衛札が減って赤ケアできなくなるリスクが高まります。'
        },
        {
          id: 'ng_throw_back',
          isCorrect: false,
          text: `後ろの2位（${teamLabel(second.teamId)}）へ向けて裏の${bMeta.short}を早めに消費して距離を離そうとする`,
          feedback: second.teamId === 'self'
            ? 'NG（味方誤爆）。2位は味方なので後ろ投げは絶対禁止です。'
            : 'NG。1位で防衛札を雑に吐くと後続からの赤コウラに対して無防備になります。'
        }
      ];
      theorySummary = `【MK8DX固有・表コイン定石】MK8DXでは1枠目（表）にコインを保持したまま割ると2枠目（裏）は必ずコイン以外が出ます。${scoreContext}。`;
    }

    // --- ケース6: 味方サンダー所持中（自分は別順位） ---
    else if (allyThunderHolder && !hasMyLightning && sc.progress.raceSec >= 30) {
      themeTitle = '味サン連携・回避合わせ＆アイテム調整';
      const holderRank = allyThunderHolder.rank;
      choices = [
        {
          id: 'best',
          isCorrect: true,
          text: hasMyInv
            ? `味方(${holderRank}位)のサンダーカウントに合わせ、手持ちの無敵（${INVINCIBLE_ITEMS.has(fId) ? fMeta.short : bMeta.short}）を確実に回避に合わせるようVC連携する`
            : `無敵なしのため、味方(${holderRank}位)の発射カウント前に不要な手持ちを消化・ボックス直前で撃ってもらうようVCでタイミングを合わせる`,
          feedback: hasMyInv
            ? '正解！味サンのカウントに合わせて無敵回避を決めれば、敵だけ縮小させて自チームが一気に大量得点を奪えます。'
            : '正解！無敵がない味方は発射タイミングを共有してもらい、ボックス直前で撃ってもらう／手持ちを先に有効消費するのがベストです。'
        },
        {
          id: 'ng_early_burn',
          isCorrect: false,
          text: hasMyInv
            ? '味方のサンダーを待たずに今すぐ無敵を先切りして、目の前の1人を抜いて順位を上げる'
            : '味方のサンダーを気にせず、敵がいない直線で防衛札を温存したままそのまま被弾して消す',
          feedback: hasMyInv
            ? 'NG。サンダー直前に無敵を先切りして直後に縮小＋アイテム消失すると最悪のロスになります。'
            : 'NG。味サンの直前は「消える前に有効消費する」か「ボックス直前発射を要求する」連携が必須です。'
        },
        {
          id: 'ng_tell_spam',
          isCorrect: false,
          text: '敵のボックス位置や味方運搬役の状態に関係なく、今すぐ味方にサンダーを即撃ちさせる',
          feedback: 'NG。味サンは敵の打開ボックス直後（裏消し）や味方回避合わせのタイミングに撃つからこそ最大価値が出ます。'
        }
      ];
      theorySummary = `【味サン連携】味方${holderRank}位がサンダー保持中。${scoreContext}。${isWorld ? 'MKWはサンダー縮小時間が8DXより短いため、敵ボックス直後や前戻り合わせの精度が特に重要です。' : '8DXはサンダー影響が非常に大きいため、回避合わせと裏消しの連携で一気に試合が決まります。'}`;
    }

    // --- ケース7: 敵サンダー警戒（超高警戒）× 無敵・テレサ・キラー所持 ---
    else if ((sc.field.thunder.level === 'danger' || sc.field.thunder.level === 'warn') && hasMyInv) {
      themeTitle = `敵サンダー警戒・無敵回避判断（${is6666 ? '24人乱戦ケア' : '12人戦ケア'}）`;
      const invName = INVINCIBLE_ITEMS.has(fId) ? fMeta.name : bMeta.name;
      const invInFront = INVINCIBLE_ITEMS.has(fId);

      choices = [
        {
          id: 'best',
          isCorrect: true,
          text: is6666
            ? `24人乱戦（6666）は被弾・サンダーリスクが高いため、${sc.progress.code}付近で6v6より気持ち早めに${invName}を切って回避＋前戻りを狙う${invInFront ? '（表持ちなのでテレサ奪取も警戒）' : '（裏隠しでテレサケア継続）'}`
            : `${sc.progress.code}のアイテムボックス手前で敵サンダー濃厚のため、${invName}を雑に消費せず回避＆ショートカット／終盤捲りに合わせて切る${invInFront ? '（表はテレサ奪取注意）' : '（裏保持でテレサケア）'}`,
          feedback: is6666
            ? '正解！mkw_6666は24人乱戦で被弾・サンダーリスクが高いため、6v6より気持ち早めに無敵を切って前戻りする判断が極めて有効です。'
            : `正解！${hasMyBoo ? 'テレサは発動中無敵（サンダー・赤回避）として切る判断が非常に強力です。' : hasMyBullet ? 'キラーは延長強ポイント＋サンダー回避を兼ねた使用が最強です。' : '敵サンダー濃厚帯では無敵の温存・回避合わせが勝負を分けます。'}`
        },
        {
          id: 'ng_straight_waste',
          isCorrect: false,
          text: hasMyBullet
            ? '見通しの良い直線だが、今すぐキラーを切って1〜2つ順位を上げてしまう'
            : `サンダーが来る前に${invName}を即切りして、中位パックへ突っ込んで揉まれに行く`,
          feedback: hasMyBullet
            ? 'NG。直線での目的のないキラー消費は延長もサンダー回避も逃す悪手です。'
            : 'NG。敵サンダー濃厚帯での先切り→直後被弾は最も避けるべきミスです。'
        },
        {
          id: 'ng_ignore_team',
          isCorrect: false,
          text: `サンダーは無視して${invName}を捨て、次のボックスで赤コウラを引いて目の前の${ahead ? teamLabel(ahead.teamId) : '前車'}を攻撃しに行く`,
          feedback: ahead && ahead.teamId === 'self'
            ? 'NG（味方誤爆＋サンダー無警戒）。すぐ前は味方であり、さらに無敵を捨てるのは致命的です。'
            : 'NG。敵サンダー警戒時間帯に最強の回避・打開札を手放すのはチーム戦として誤りです。'
        }
      ];
      theorySummary = `【後衛/中衛・サンダー回避＆テレサケア】${scoreContext}。${is6666 ? 'mkw_6666では24人乱戦での被弾・サンダーリスクが高いため、6v6より気持ち早めの無敵切り＋前戻りが正解に入ります。' : '2-3〜3-1手前での敵サンダー警戒時は、無敵を裏（2枠目）に隠してテレサケアしつつ回避＆SCに合わせるのが定石です。'}`;
    }

    // --- ケース8: 序盤（1周目 / 開始30秒未満） ---
    else if (sc.progress.phaseKey === 'early' || sc.progress.raceSec < 30) {
      themeTitle = '序盤（1周目・サンダー未解禁）の立ち回り判断';
      const coinTarget = is8dx ? '10枚' : '20枚';
      choices = [
        {
          id: 'best',
          isCorrect: true,
          text: band.key === 'back'
            ? `開始直後はサンダー未解禁。中途半端に中位へ戻って揉まれるより、コイン(${coinTarget}上限)を集めつつ早めに下位テーブルで強アイテムを確保する`
            : `開始直後はサンダー未解禁のため過度なサンダー警戒は不要。コイン回収(${coinTarget}上限)と自チームの前張り枚数確保を最優先する`,
          feedback: `正解！序盤はサンダーが出ないため、コイン回収（上限${coinTarget}）と前張り確保、または大きく遅れた際の早めの打開切り替えが鉄則です。`
        },
        {
          id: 'ng_thunder_wait',
          isCorrect: false,
          text: '1周目から敵サンダーに備えて手持ちを一切使わず温存し、コインも拾わずに後ろへ下がる',
          feedback: 'NG。開始30秒未満はサンダーが出現しないため、序盤からサンダー警戒で温存するのは誤りです。'
        },
        {
          id: 'ng_ally_bump',
          isCorrect: false,
          text: ahead && ahead.teamId === 'self'
            ? '序盤から自分が1位に立つため、すぐ前の味方に攻撃アイテムを投げてインを奪う'
            : 'コイン枚数は無視して、1周目から手持ちの防衛札をすべて前投げしてバトルを仕掛ける',
          feedback: ahead && ahead.teamId === 'self'
            ? 'NG（味方誤爆・個人戦ムーブ）。味方への攻撃・潰し合いは絶対禁止です。'
            : 'NG。序盤のコイン不足はレース全体での最高速ロスに直結し、防衛札も失って崩れやすくなります。'
        }
      ];
      theorySummary = `【序盤基本方針】開始30秒未満はサンダーなし。最優先はコイン回収（上限${coinTarget}）と自チームの前張り枚数確保（現在前衛${allyFrontCount}人）。`;
    }

    // --- ケース9: 中衛（4〜8位 / 6〜14位）の「前戻り vs 下げ打開（2-1ルール）」または「赤コウラ・援護」 ---
    else if (band.key === 'mid') {
      const aheadIsAlly = ahead && ahead.teamId === 'self';
      const behindIsAlly = behind && behind.teamId === 'self';
      const aheadIsRival = ahead && is6666 && ahead.teamId === rivalTeam.id;

      if (hasMyRed && aheadIsAlly) {
        themeTitle = '中衛・赤コウラ所持（直前が味方）の厳守判断';
        choices = [
          {
            id: 'best',
            isCorrect: true,
            text: `すぐ前(${ahead.rank}位)は味方なので赤コウラの前投げは絶対禁止。${behind && behind.teamId !== 'self' ? `後ろの${teamLabel(behind.teamId)}への防衛・足止め（フタ）に使うか、` : ''}順位が入れ替わり他チームが前に出るまで保持する`,
            feedback: '正解！すぐ前が味方のときの赤前投げは絶対禁止です。自陣前衛を守るフタ役・後続防衛として使うのがチーム戦の正解です。'
          },
          {
            id: 'ng_red_ally',
            isCorrect: false,
            text: '自分が上位へ抜けるのが最優先なので、すぐ前の味方へ赤コウラを前投げして追い抜く',
            feedback: 'NG（味方誤爆・絶対禁止）。直前の味方への赤前投げは最もやってはいけない個人戦ムーブです。'
          },
          {
            id: 'ng_mid_stall',
            isCorrect: false,
            text: '赤も防衛札もすべて雑に捨て、強アイテムを持たないまま中位の危険帯で揉まれ続ける',
            feedback: 'NG。中衛は最も被弾率が高い危険帯であり、リソースを失って揉まれ続けるジリ貧状態は最悪です。'
          }
        ];
        theorySummary = `【赤コウラ厳守＆中衛援護】直前(${ahead.rank}位)が味方のため前投げ厳禁。${scoreContext}。`;
      } else {
        themeTitle = isWorld
          ? `中衛判断：前戻り vs 打開・ライバル妨害（${sc.progress.code}）`
          : `中衛判断：2-1ルール（前戻り vs 打開切替）＆援護（${sc.progress.code}）`;

        const preferPush = isWorld || scorePosture === 'lead_safe' || sc.course.style === 'front' || sc.course.style === 'semi_front' || (is6666 && rivalTeam.liveRaceScore <= 28);
        const targetEnemyLabel = ahead && ahead.teamId !== 'self'
          ? teamLabel(ahead.teamId)
          : is6666 ? `${rivalTeam.name}(総合${rivalTeam.overallRank}位)` : '敵上位';

        choices = [
          {
            id: 'best',
            isCorrect: true,
            text: preferPush
              ? `${is6666 && rivalTeam.liveRaceScore <= 28 ? `${rivalTeam.name}が下位に沈んでいるため無理なギャンブルは避け、` : ''}中位で揉まれ続けるのを防ぎ、${aheadIsRival ? `直前の${targetEnemyLabel}を的確に崩しながら` : '味方への誤爆を避けつつ'}早めに「前戻り（上位確保）」を決断する`
              : `${scorePosture === 'behind_desperate' ? '終盤大幅ビハインドで堅実まとめでは逆転不可のため、' : '2-1ルールに従い前復帰が見込みにくい中位ジリ貧を避け、'}早めに下位へ落として強アイテム・サンダーテーブル回しへ切り替える`,
            feedback: preferPush
              ? `正解！${isWorld ? 'MKW（特に24人戦）は安易な打開より「前張り・前戻り」の価値が高く、' : ''}中位で揉まれ続けず素早く前へ抜ける／競合相手を止めるのがベストです。`
              : `正解！${is8dx ? 'MK8DXは距離制＆打開比重が高いため、2-1以降に前復帰が厳しい中位で消耗するより早めに距離を離して打開テーブルへ落とす判断が有効です。' : '劣勢終盤ではハイリスク高リターンな下位打開への切り替えが必要です。'}`
          },
          {
            id: 'ng_grind_mid',
            isCorrect: false,
            text: '前へ抜ける判断も下げる判断もせず、手持ちをその場で消費しながら中位パックの中で走り続ける',
            feedback: 'NG。中衛（最も被弾率が高い危険帯）でアイテムを消費し続けるジリ貧状態はチーム戦でもっとも避けるべき展開です。'
          },
          {
            id: 'ng_wrong_target',
            isCorrect: false,
            text: aheadIsAlly
              ? `すぐ前(${ahead.rank}位)の味方をどかすために攻撃アイテムを前投げして、自分の順位を1つ上げる`
              : behindIsAlly
                ? `すぐ後ろ(${behind.rank}位)が味方だが、安全確認のため攻撃アイテムをバック投げして牽制する`
                : is6666
                  ? `総合点差や警戒チーム（${rivalTeam.name}）は無視し、一番近くにいる総合下位チームへ全力で攻撃札を使い切る`
                  : 'チームの現在点差や味方配置は見ず、自分の個人順位だけ1つ上がる行動を優先する',
            feedback: aheadIsAlly || behindIsAlly
              ? 'NG（味方誤爆）。味方への前投げ・バック投げは厳禁です。'
              : is6666
                ? `NG（6666のターゲット誤り）。敵3チームは利害が異なるため、総合点で最も近い警戒対象（${rivalTeam.name}）を最優先で狙うべきです。`
                : 'NG（個人戦基準）。交流戦では自分の1順位よりチーム合計点最大化が最優先です。'
          }
        ];
        theorySummary = `【中衛の即決＆点数管理】${scoreContext}。中衛は「前戻り」か「下位テーブル回し」かを素早く決め、ジリ貧を避けるのが鉄則です。`;
      }
    }

    // --- ケース10: 前衛（1〜3位 / 1〜5位）の防衛・赤ケア・点数確定 ---
    else if (band.key === 'front') {
      const behindIsEnemy = behind && behind.teamId !== 'self';
      const aheadIsAlly = ahead && ahead.teamId === 'self';
      const behindName = behind ? teamLabel(behind.teamId) : '後続';
      const isFinalPhase = sc.progress.phaseKey === 'final' || sc.progress.phaseKey === 'late';

      themeTitle = isFinalPhase ? '終盤前衛・防衛徹底＆チーム点数確定' : '前衛・ラインキープ＆フタ（赤ケア）';
      choices = [
        {
          id: 'best',
          isCorrect: true,
          text: `${allyFrontCount >= 2 ? '味方前衛と競り合わずラインを分けてフタ（ブロック）を徹底し、' : ''}${behindIsEnemy ? `背後の${behindName}に対して防衛札を温存${isFinalPhase ? '（ゴール直前ならバック投げで蹴落とし・防衛）' : 'しつつ3-1/3-2ダブルを確実に割る'}` : '防衛札を保持して安定ラインで逃げ切る'}`,
          feedback: '正解！前衛は味方同士でインを潰し合わず、防衛札の温存と後続の他チームへのフタ・バック防衛でチーム合計点を最大化します。'
        },
        {
          id: 'ng_dump_def',
          isCorrect: false,
          text: aheadIsAlly
            ? `自分が1位に立つため、すぐ前の味方(${ahead.rank}位)とインを競り合って攻撃アイテムを前投げする`
            : `手持ちの防衛札を前へ投げ捨てて攻め切り、無防備のまま${behindName}の目の前を走る`,
          feedback: aheadIsAlly
            ? 'NG（味方同士の潰し合い・誤爆）。前衛で味方同士が競り合うと後続の他チームに一気に抜かれます。'
            : 'NG。前衛で防衛アイテムを捨てて無意味に攻撃すると、後続からの赤コウラ一発で大きく順位を落とします。'
        },
        {
          id: 'ng_gamble_drop',
          isCorrect: false,
          text: scorePosture === 'behind_desperate'
            ? '前衛の防衛を放棄してコース外で止まり、最終周から単独で12位打開に切り替える'
            : '1〜3位の好位置だが、より強いアイテムを求めて意図的に中位パックへ下がって割り直す',
          feedback: 'NG。既に確保している前衛の高得点（15〜10pt）を自ら捨てるのはチーム合計点として大きな損失です。'
        }
      ];
      theorySummary = `【前衛原則＆点数管理】${scoreContext}。前衛（現在自陣${allyFrontCount}人）は「逃走・防衛・フタ」を徹底し、3-2以降は自チームの合計点最大化を最優先します。`;
    }

    // --- ケース11: 後衛（9〜12位 / 15〜24位）のサンダー回し・打開・前戻り ---
    else {
      const isLast = n === 12 ? myRank === 12 : myRank >= n - 1;
      const isFinalPhase = sc.progress.phaseKey === 'final';
      themeTitle = isLast && !isFinalPhase ? '最下位サンダー回し＆打開判断' : '後衛・打開＆終盤の捲り判断';

      choices = [
        {
          id: 'best',
          isCorrect: true,
          text: isLast && !isFinalPhase && (sc.field.thunder.level === 'warn' || sc.field.thunder.level === 'danger')
            ? `最下位枠で無敵を抱えて居座らず、手持ち加速を吐いて次のダブルを割りサンダーを引きに行く（引けたら裏隠し＋VC共有）`
            : `${is8dx ? '1位との距離を意識しつつ強アイテムを確保し、' : 'MKWでは深追い打開の乱戦被弾に注意しつつ、'}${sc.progress.code}のダブル交換とSC・無敵を噛み合わせて終盤の捲り／前戻りを狙う`,
          feedback: isLast && !isFinalPhase
            ? '正解！サンダー出現可能時間帯の最下位はサンダーを引きに行く（テーブル回し）のが最優先であり、引いたらテレサケアで裏に隠して味方と連携します。'
            : '正解！後衛は雑な即切りを避け、ボックス交換・SC・サンダー回避を噛み合わせて一気に順位を回収します。'
        },
        {
          id: 'ng_blind_burn',
          isCorrect: false,
          text: 'ボックス手前や見通しの良い直線で手持ちの加速・打開札をすべて即消費し、アイテム空で中位パックに突っ込む',
          feedback: 'NG。リソースを使い切って最も危険な中位パックへ裸で突っ込むと、被弾して再び最下位へ戻される最悪の展開になります。'
        },
        {
          id: 'ng_ff_throw',
          isCorrect: false,
          text: ahead && ahead.teamId === 'self'
            ? `すぐ前(${ahead.rank}位)が味方だが、追い抜くためにアイテムで味方を蹴落としてから上がる`
            : '味方の順位配置や残りレースの点数差は無視して、ゴール直前まで下位に居座り続ける',
          feedback: ahead && ahead.teamId === 'self'
            ? 'NG（味方誤爆）。後衛でも味方への攻撃は絶対禁止です。'
            : 'NG。終盤までに上がりきれなければチーム点が底抜けします。残り周回とボックス数から逆算して仕掛ける必要があります。'
        }
      ];
      theorySummary = `【後衛・打開＆サンダー管理】${scoreContext}。${is8dx ? 'MK8DXは距離テーブル＆打開比重が高いため、下位テーブル回しとテレサケア（裏隠し）が勝負を分けます。' : 'MKW（特に6666）はサンダー拘束力が弱く乱戦リスクが高いため、適切なタイミングで前戻りへ切り替える判断も重要です。'}`;
    }

    // 選択肢を決定論的にシャッフル
    const shuffledChoices = shuffleWithSeed(choices, sc.id || 'mk');

    return {
      roleBand: band,
      themeTitle,
      scorePosture,
      scoreContext,
      choices: shuffledChoices,
      theorySummary
    };
  }

  return {
    buildDecision,
    getRoleBand
  };
})();

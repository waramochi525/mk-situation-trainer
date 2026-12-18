/**
 * Competitive Mario Kart Decision Engine v3.0 (js/decision.js)
 *
 * 準拠: docs/mk-knowledge/mario_kart_competitive_knowledge_master.md
 * くさあん・ぱーぷる・ΛF・JPN等の国内最上位競技勢の実戦セオリーに基づき、
 * 盤面ごとに問いかけ文(question)・3択(choices)・チーム戦セオリー解説(theorySummary)を動的生成する。
 */
window.MKDecision = (function () {
  const INVINCIBLE_ITEMS = new Set(['star', 'bullet_bill', 'boo', 'mega_shroom']);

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
    const allyInvList = allies.filter(a => !a.isMe && a.allyInfo && (INVINCIBLE_ITEMS.has(a.allyInfo.front) || INVINCIBLE_ITEMS.has(a.allyInfo.back)));
    const allyCarrier = allyInvList[0] || null;
    const allyThunderHolder = allies.find(a => a.allyInfo && (a.allyInfo.front === 'lightning' || a.allyInfo.back === 'lightning'));

    const hasMyLightning = fId === 'lightning' || bId === 'lightning';
    const hasMySpiny = fId === 'spiny_shell' || bId === 'spiny_shell';
    const hasMyHorn = fId === 'super_horn' || bId === 'super_horn';
    const hasMyBoo = fId === 'boo' || bId === 'boo';
    const hasMyBullet = fId === 'bullet_bill' || bId === 'bullet_bill';
    const hasMyStar = fId === 'star' || bId === 'star';
    const hasMyMega = fId === 'mega_shroom' || bId === 'mega_shroom';
    const hasMyKamek = fId === 'kamek' || bId === 'kamek';
    const hasMyHammer = fId === 'hammer' || bId === 'hammer';
    const hasMyInv = INVINCIBLE_ITEMS.has(fId) || INVINCIBLE_ITEMS.has(bId);
    const hasMyRed = fId === 'red_shell' || bId === 'red_shell' || fId === 'triple_red' || bId === 'triple_red';

    const selfTeam = sc.match.teams[0];
    const rivalTeam = sc.match.teams.find(t => t.id === sc.match.priorityRivalId) || sc.match.teams[1];
    const vcMeta = (sc.field && sc.field.vcMeta) || {};

    const teamLabel = (tid) => {
      if (tid === 'self') return '味方';
      if (!is6666) return '敵チーム';
      const tm = sc.match.teams.find(t => t.id === tid);
      return tm ? `${tm.name}(総合${tm.overallRank}位)` : '他チーム';
    };

    const isClutch = sc.match.raceNum >= 11;
    let scorePosture = 'neutral';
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
      scoreContext = `累計${prevDiff >= 0 ? '+' : ''}${prevDiff} / ${winNote}（想定トータル${projDiff >= 0 ? '+' : ''}${projDiff}）`;
    } else {
      const rivalTopRow = sc.standings.find(s => s.teamId === rivalTeam.id);
      const rivalSinking = rivalTeam.liveRaceScore <= 28;
      const prevGap = selfTeam.prevScore - rivalTeam.prevScore;
      if (isClutch && selfTeam.overallRank === 1 && prevGap >= 14) scorePosture = 'lead_safe';
      else if (isClutch && prevGap <= -16) scorePosture = 'behind_desperate';
      scoreContext = `4チーム中総合${selfTeam.overallRank}位（最接近ライバル：${rivalTeam.name} 総合${rivalTeam.overallRank}位・差${prevGap >= 0 ? '+' : ''}${prevGap}pt / 今R+${rivalTeam.liveRaceScore}pt${rivalSinking ? 'と沈没中' : rivalTopRow ? `・最高${rivalTopRow.rank}位` : ''}）`;
    }

    let themeTitle = '';
    let question = '';
    let choices = [];
    let theorySummary = '';

    // --- ケースA: ぱーぷる流・前連携「ショトカ先頭敵／味方」 ---
    if (sc.archetype === 'front_sc_call' && vcMeta.scHeadIsEnemy !== null && vcMeta.scHeadIsEnemy !== undefined) {
      const scIsEnemy = vcMeta.scHeadIsEnemy;
      themeTitle = '前連携・ショトカ先頭確認からの前陣形キープ';
      question = `あなたは${myRank}位（表${fMeta.short}・裏${bMeta.short}）。VCで「${scIsEnemy ? 'ショトカ先頭敵！' : 'ショトカ味方'}」の報告が入った瞬間、どう動くのが最適か？`;
      if (scIsEnemy) {
        choices = [
          {
            id: 'best',
            isCorrect: true,
            text: `「ショトカ先頭敵」の報告を受け、味方誤爆の心配がないためショトカ出口のややアウト側へ${fMeta.short}を前投げし、相手1枚を確実に潰して前陣形をキープする`,
            feedback: '正解！VCで「ショトカ先頭敵」と確定した瞬間は誤爆リスクがないため、出口のラインを読んで前投げで潰すのが最善の前連携です。'
          },
          {
            id: 'ng_hold_compete',
            isCorrect: false,
            text: `味方に当たるかもしれないので${fMeta.short}は一切投げず、前の味方を抜いて自分の1位だけを狙いに行く`,
            feedback: 'NG。先頭が相手と確定しているのに放置すると前陣形を崩され、さらに味方同士で順位を競うのはチーム戦として悪手です。'
          },
          {
            id: 'ng_silent_back',
            isCorrect: false,
            text: 'コールせずにカーブのイン側へバック投げ・設置して後続をまとめて牽制する',
            feedback: 'NG（味方誤爆）。後ろに味方が追走している状況での無言インバナ・インバックは最悪の事故を招きます。'
          }
        ];
      } else {
        choices = [
          {
            id: 'best',
            isCorrect: true,
            text: '「ショトカ味方」の報告を受け前投げを即止め、味方の進入ラインを塞がないよう寄せて後続への防衛・フタに徹する',
            feedback: '正解！ショトカから来るのが味方と分かったら前投げ厳禁＋進路確保（左寄せ等）で味方をスムーズに合流させ、前陣形を維持します。'
          },
          {
            id: 'ng_throw_sc',
            isCorrect: false,
            text: `出口に誰が来ても止めるため、${fMeta.short}をショトカ出口へ向けて迷わず前投げする`,
            feedback: 'NG（味方誤爆）。VCで「ショトカ味方」と共有されているのに前投げするのは典型的な個人戦ミスです。'
          },
          {
            id: 'ng_block_line',
            isCorrect: false,
            text: '自分の順位を落とさないため、ショトカから合流してくる味方の進入コースに被せて進路を塞ぐ',
            feedback: 'NG。味方のSC・NISC進入ルートを塞ぐのはチーム合計点を大きく落とす悪手です。'
          }
        ];
      }
      theorySummary = `【ぱーぷる流・前連携】${scoreContext}。前衛で攻撃札を持つときは「ショトカ先頭どっち？」を確認し、敵確定なら前投げ、味方なら進路確保＆フタが鉄則。インバナ・インバックは必ず事前コールします。`;
    }

    // --- ケースB: くさあん流・MK8DX専用「スター保持割り」サンダー確率最大化 ---
    else if (is8dx && sc.archetype === 'star_hold_box' && fId === 'star') {
      themeTitle = 'MK8DX サンダー確率最適化（スター保持割り）';
      question = `敵が前を独占中でサンダーが必須の盤面。あなたは${myRank}位・表スターで2-3ダブルボックス直前。どう割るのが期待値最大か？`;
      choices = [
        {
          id: 'best',
          isCorrect: true,
          text: 'スターを使わずに表スター保持のままボックスを割って裏を引き、その後スターを使って再度ボックスを割る',
          feedback: '正解（くさあん流）！スターは2個同時出現不可のため、表にスターを持ったまま割るとスター分の確率がサンダー等に再配分され、サンダーを引く期待値が上がります。'
        },
        {
          id: 'ng_use_before',
          isCorrect: false,
          text: 'サンダー回避と加速を優先し、ボックス手前で先にスターを切ってから2枠まとめて引き直す',
          feedback: 'NG。先にスターを消費すると再びスターが抽選枠に戻ってしまい、最優先で引きたいサンダーの出現期待値が下がります。'
        },
        {
          id: 'ng_push_solo',
          isCorrect: false,
          text: 'サンダー狙いは諦め、今すぐスターと裏アイテムを全部吐いて単独で中位へ戻りに行く',
          feedback: 'NG。敵前独占でサンダーなしでは逆転できない盤面で中位へ戻っても、強アイテムを失ってジリ貧になるだけです。'
        }
      ];
      theorySummary = `【くさあん流・サンダー期待値テク（MK8DX）】スターは2個同時出現不可のため、表スター（または切れ際の金キノ）を保持したまま割ることでサンダー等の出現確率を底上げできます。${scoreContext}。`;
    }

    // --- ケースC: ぱーぷる流「テーブル常に1枚＆運搬交代」 ---
    else if (sc.archetype === 'table_handoff' && vcMeta.handoffAllyRank && hasMyInv) {
      const invName = INVINCIBLE_ITEMS.has(bId) ? bMeta.name : fMeta.name;
      themeTitle = 'テーブル役と運搬役の交代（常にテーブル1枚）';
      question = `あなたは下位で${invName}を引いたところ、味方${vcMeta.handoffAllyRank}位から「下がれるよ、運搬して」とコール。どう動く？`;
      choices = [
        {
          id: 'best',
          isCorrect: true,
          text: `テーブル役を味方${vcMeta.handoffAllyRank}位へ即引き継ぎ、自分は下位に留まらず${invName}を裏隠し（テレサケア）しながら運搬・前戻りへ移行する`,
          feedback: '正解！6v6では「テーブル常に1枚」を維持しつつ、運搬札（キラー・スター等）を引いた本人は即交代して前戻り・運搬へ移るのが最高効率です。'
        },
        {
          id: 'ng_stay_dump',
          isCorrect: false,
          text: `せっかく下位にいるので交代せず、引いた${invName}を雑に捨てて自分でもう一度テーブルを回し続ける`,
          feedback: 'NG。せっかく引いた最強の運搬・打開札を捨てるのは大きなロス。下がれる味方がいるなら即交代すべきです。'
        },
        {
          id: 'ng_both_up',
          isCorrect: false,
          text: '誰もテーブルに下がらないよう伝えて全員で前へ戻り、相手にサンダーテーブルを完全に渡す',
          feedback: 'NG。下位テーブルが0枚になると相手にサンダーを独占され、試合後半に一方的に崩されます。'
        }
      ];
      theorySummary = `【テーブル常に1枚＆運搬交代】${scoreContext}。テーブル役が運搬札を引いたら別の味方が「下がれる」で引き継ぎ、本人は即運搬・前戻りへ移るのが最上位6v6の黄金連携です。`;
    }

    // --- ケースD: MKW固有（落下全消失ケア・デカ/カメック/ハンマーの特性判断） ---
    else if (isWorld && sc.archetype === 'mkw_survival' && (hasMyMega || hasMyKamek || hasMyHammer)) {
      if (hasMyMega) {
        themeTitle = 'MKW デカ（巨大キノコ）のスロット占有＆生存判断';
        question = `あなたは${myRank}位・デカ（巨大キノコ）所持。${sc.progress.code}付近での使い方として最適なのは？`;
        choices = [
          {
            id: 'best',
            isCorrect: true,
            text: 'デカは使用中もスロットを占有して交換不可＋落下すると所持アイテム全消失する仕様を踏まえ、安全なラインで味方の進路を塞がずサンダー回避・SC・前戻りに合わせて切る',
            feedback: '正解！MKWのデカはスターと違い使用中もスロットが空きません。交換不可＆落下全消失の仕様を前提に、生存重視で味方を邪魔せず前戻りするのがベストです。'
          },
          {
            id: 'ng_swap_expect',
            isCorrect: false,
            text: 'ボックス直前でデカを発動してスロットを空け、デカ状態のままダブルボックスで即座に2枠入れ替える',
            feedback: 'NG（MKW仕様誤認）。スターは発動と同時にスロットが空きますが、デカとキラーは使用中もスロットを占有するため入れ替えできません。'
          },
          {
            id: 'ng_fall_avoid',
            isCorrect: false,
            text: '強アイテムを抱えたままコース外へ落下してジュゲム無敵で攻撃をやり過ごし、アイテム温存のまま復帰する',
            feedback: 'NG（MKW落下仕様誤認）。MKWは落下すると所持アイテムが一切残らず全消失します。強アイテム持ちでの落下は致命傷です。'
          }
        ];
        theorySummary = `【MKW仕様：デカ＆落下全消失】${scoreContext}。MKWは落下で所持アイテム全消失、デカ・キラーは使用中スロット占有（スターのみ枠空）。生存と前戻りを最優先します。`;
      } else if (hasMyKamek) {
        const allyDominant = allyFrontCount >= 3;
        themeTitle = 'MKW カメック（変身＋JA/ドリ強制解除）の使用判断';
        question = `あなたは${myRank}位・カメック所持（現在自陣前衛${allyFrontCount}人）。どう扱うのが最適か？`;
        choices = allyDominant
          ? [
              {
                id: 'best',
                isCorrect: true,
                text: '自チームが前を固めているため味方のJA・ドリフトを強制解除してしまう誤爆リスクが高く、前陣形が崩れるか相手が前を奪うまで温存（または安全処理）する',
                feedback: '正解！カメックは前方のプレイヤーを変身させJAやドリフトを強制解除するため、味方前独占時の無計画な使用は味方の走りを壊します。'
              },
              {
                id: 'ng_kamek_ally',
                isCorrect: false,
                text: '自分の後ろの相手を妨害できると期待し、自チーム前独占のままウォールラン区間で即カメックを使う',
                feedback: 'NG（味方妨害）。カメックは前方に作用してJA・ドリフトを解除するため、前を走る味方のウォールランを崩して落下・アイテム全消失を招きます。'
              },
              {
                id: 'ng_kamek_drop',
                isCorrect: false,
                text: '不要なのでコース外へ落下してジュゲム復帰でカメックだけ消してリフレッシュする',
                feedback: 'NG。MKWで落下すると裏の大切なアイテムも全消失＋大きなタイムロスになります。'
              }
            ]
          : [
              {
                id: 'best',
                isCorrect: true,
                text: `${is6666 ? `${rivalTeam.name}ら` : '敵'}が前を固めているウォールラン・急カーブ区間を狙ってカメックを使い、相手のJA・ドリフトを強制解除して前陣形を崩す`,
                feedback: '正解！相手が前を固めるテクニカル区間でのカメックは、JA・ドリフト強制解除で相手の前衛を一気に崩せる強力なチーム戦札です。'
              },
              {
                id: 'ng_kamek_straight',
                isCorrect: false,
                text: '相手が何もない直線にいるタイミングだが、枠空けだけのために適当に即消費する',
                feedback: 'NG。カーブ・ウォールラン等の難所に合わせないとJA/ドリ解除の妨害効果が半減します。'
              },
              {
                id: 'ng_kamek_fall',
                isCorrect: false,
                text: '強アイテムを引くためにあえて落下してジュゲムダッシュで下位テーブルへ落ちる',
                feedback: 'NG。MKWは落下で所持アイテム全消失するため、無意味な落下はチームに大損害です。'
              }
            ];
        theorySummary = `【MKW固有・カメック】前のプレイヤーを変身させてJA・ドリフトを強制解除します。味方前独占時は誤爆に注意し、相手前固めの難所区間で刺すのが強力。${scoreContext}。`;
      } else {
        // ハンマー
        themeTitle = 'MKW ハンマー（4投交換不可・防御不可）の運用判断';
        question = `あなたは${myRank}位・ハンマー所持（5個×4投・防御不可）。${sc.progress.code}手前でどう使う？`;
        choices = [
          {
            id: 'best',
            isCorrect: true,
            text: `ハンマーは防御不可かつ4投使い切るまで交換できないため、味方への前投げを絶対に避けつつ${ahead && ahead.teamId !== 'self' ? `前の${teamLabel(ahead.teamId)}の展開系を貫通して` : 'ボックス手前で早めに消費し切り、'}次のボックスで確実に交換できるようにする`,
            feedback: '正解！ハンマーは展開アイテム貫通の高火力ですが防御不可＆4投まで交換不可。味方誤爆を避けつつ、ボックスを回すなら早めに4投消化するのが鉄則です。'
          },
          {
            id: 'ng_hammer_ally',
            isCorrect: false,
            text: '火力が高いので前が味方でも構わず5連ハンマーを連射して一気に道を切り開く',
            feedback: 'NG（味方誤爆）。ハンマーは展開系すら貫通するため、味方密集地帯への前投げは壊滅的な被害を出します。'
          },
          {
            id: 'ng_hammer_def',
            isCorrect: false,
            text: 'ハンマーを自動後ろ装備の盾として温存したまま、後ろからの赤コウラを防ぐ',
            feedback: 'NG（アイテム仕様誤認）。ハンマーは防御不可アイテムのため後ろからの赤コウラは防げません。'
          }
        ];
        theorySummary = `【MKW固有・ハンマー】5個×4回投げの高火力貫通札だが防御不可＆4投まで交換不可。味方前投げ厳禁、交換したいときは早めに4投消化します。${scoreContext}。`;
      }
    }

    // --- ケース1: 自分がサンダー所持中（味サン判断） ---
    else if (hasMyLightning && sc.progress.raceSec >= 30) {
      const lightningInBack = bId === 'lightning';
      const invCount = allyInvList.length;
      themeTitle = lightningInBack ? '裏サンダー運用＆味サンカウント連携' : '味サン発動タイミング＆テレサケア判断';
      question = `あなたは${myRank}位で${lightningInBack ? `「${fMeta.short}裏サンダー」` : '表サンダー'}を所持（味方無敵${invCount}枚）。どう連携して撃つのが最適か？`;
      const enemyWord = is6666 ? `${rivalTeam.name}らの打開勢や上位陣` : '敵チームの打開勢や上位陣';

      choices = [
        {
          id: 'best',
          isCorrect: true,
          text: `${lightningInBack ? `即撃ち不可（${fMeta.short}裏サンダー）と即コールし、` : '「サンダー引いた、すぐ撃てる」と即コールし、'}味方無敵2〜3枚目安・運搬役とタイミングを合わせ、${enemyWord}のボックス直後（裏消し）やダート/SC直前を狙って撃つ`,
          feedback: `正解！味サンは「即撃ち可否の即共有」「味方無敵2〜3枚ライン（待ちすぎない）」「敵ボックス直後の裏消し・ダート/SC直前」が実戦の最適解です。`
        },
        {
          id: 'ng_solo',
          isCorrect: false,
          text: is8dx
            ? '敵上位がグライダーで飛んだ瞬間に味方へ共有せず即撃ちして、グライダーを閉じて全員落とす（落とサン）'
            : '味方に共有せず今すぐ即撃ちし、自分が前へ上がるためだけに使う',
          feedback: is8dx
            ? 'NG（仕様誤認＆味方被害）。現行MK8DX（Ver.2.3.0以降）ではグライダー中の「落とサン」は廃止済みであり、無断即撃ちは味方の運搬札まで消してしまいます。'
            : 'NG（個人戦ムーブ）。無断即撃ちで味方の強札を消すのは最悪のミス。必ず味方へ共有してカウントを合わせます。'
        },
        {
          id: 'ng_wait_5',
          isCorrect: false,
          text: '味方全員（4〜5枚）に無敵が揃うまで最終コーナー直前まで絶対に撃たずに待ち続ける',
          feedback: 'NG。4〜5枚待ちすぎると敵サンに先打ちされて無意味になり、裏消しリターンも逃します。無敵2〜3枚揃えば撃つのが実戦的です。'
        }
      ];
      theorySummary = `【味サン原則】${scoreContext}。味方無敵2〜3枚あれば発射ライン。${is8dx ? 'MK8DXでは落とサン廃止済みのため「裏消し」「ダート・SC直前」が本命。' : 'MKWは縮小極短＆空中/CJ滞空で軽減されるため、相手ボックス直後・味方前戻り合わせが重要。'}${lightningInBack ? '裏隠し中なのでテレサ対策は万全、表消化タイミングを事前共有します。' : '表保持中は敵テレサ強奪に注意。'}`;
    }

    // --- ケース2: 自分がトゲゾー所持中 ---
    else if (hasMySpiny) {
      themeTitle = 'トゲゾー甲羅の発射／トゲ保持（抱え落ち）判断';
      const leaderIsAlly = leader.teamId === 'self';
      const leaderHasHorn = leaderIsAlly && leader.allyInfo && (leader.allyInfo.front === 'super_horn' || leader.allyInfo.back === 'super_horn');
      const leaderName = teamLabel(leader.teamId);
      question = `あなたは${myRank}位でトゲゾーを所持。現在1位は${leaderName}${leaderHasHorn ? '（クラクション所持）' : ''}。どう扱う？`;

      if (leaderIsAlly && !leaderHasHorn) {
        choices = [
          {
            id: 'best',
            isCorrect: true,
            text: '「トゲ保持、了解」とコールして撃たず、1位が他チームに変わるまで保持（またはそのまま抱え落ち）する',
            feedback: '正解！味方が1位で明確な回避手段がない場合、トゲは原則「トゲ保持（抱え落ち）」がチーム戦の絶対ルールです。'
          },
          {
            id: 'ng_ff',
            isCorrect: false,
            text: '枠を空けて次のダブルボックスで加速を引きたいので、今すぐトゲを投げてしまう',
            feedback: 'NG（味方誤爆）。味方1位（15pt）を自爆させてしまう個人戦ムーブです。'
          },
          {
            id: 'ng_hope',
            isCorrect: false,
            text: '味方1位が軽減か何かで避けてくれるのを期待して、無言でトゲを発射する',
            feedback: 'NG。味方1位から「投げていい」と明言されない限り撃ってはいけません。'
          }
        ];
      } else if (leaderIsAlly && leaderHasHorn) {
        choices = [
          {
            id: 'best',
            isCorrect: true,
            text: '味方1位がクラクション所持であることを確認し、VCで「投げていい？」と許可を得てから処理（または他トゲ警戒で保持）する',
            feedback: '正解！味方1位にクラクションがあっても無言発射せず、他チームからのトゲ警戒を含めてVC確認で決めます。'
          },
          {
            id: 'ng_silent',
            isCorrect: false,
            text: '味方1位がクラクション持ちなので無言で即投げし、自分のスロットを空ける',
            feedback: 'NG。無言発射で最強のトゲ防衛札を消費させると、直後の相手トゲを防げなくなります。'
          },
          {
            id: 'ng_ffa',
            isCorrect: false,
            text: '味方1位が落ちても自分が上がれれば問題ないので、味方密集タイミングで撃つ',
            feedback: 'NG（個人戦思考）。味方の15点と後続味方の巻き込みで大損します。'
          }
        ];
      } else {
        const allyNear1st = second && second.teamId === 'self';
        choices = [
          {
            id: 'best',
            isCorrect: true,
            text: `${allyNear1st ? '2位の味方を爆風に巻き込まないタイミングを見極め、' : ''}${leaderName}の1位が復帰しづらい地点（ダート・コーナー等）を狙って撃つ`,
            feedback: `正解！他チーム1位へのトゲは、味方の巻き込みを避けつつ復帰が遅れる地点で刺すのが最大リターンです。`
          },
          {
            id: 'ng_blind',
            isCorrect: false,
            text: '味方2位との距離やコース地点を一切見ず、引いた瞬間に思考停止で即投げする',
            feedback: 'NG。味方が1位直後に張り付いていると爆風に巻き込んでしまいます。'
          },
          {
            id: 'ng_keep',
            isCorrect: false,
            text: `1位が${leaderName}でもトゲは温存し続け、自分が上位に上がるまで絶対に撃たない`,
            feedback: `NG。${leaderName}の1位独走（15pt）を放置するメリットはありません。`
          }
        ];
      }
      theorySummary = `【トゲ厳守ルール】現在1位は${leaderName}。味方1位なら原則「トゲ保持（抱え落ち）」、回避手段ありでも必ずVC確認。相手1位なら味方巻き込みを避けて刺します。${scoreContext}。`;
    }

    // --- ケース3: トゲゾー飛来中（自分が1位 or 2位） ---
    else if (sc.field.spiny.level === 'active' && myRank <= 2) {
      themeTitle = 'トゲゾー飛来時の1位処理（譲り・軽減・落下仕様差）';
      if (myRank === 1) {
        const secondIsAlly = second && second.teamId === 'self';
        const secondName = teamLabel(second.teamId);
        question = `あなたは1位（表${fMeta.short}・裏${bMeta.short}）、トゲ飛来中！2位は${secondName}。どう処理する？`;
        if (hasMyHorn) {
          choices = [
            {
              id: 'best',
              isCorrect: true,
              text: '「トゲ消した」とコールしつつ温存していたクラクションで確実に破壊し、1位（15pt）を死守する',
              feedback: `正解！1〜2位のクラクションはトゲ破壊用の最強防衛札です${isWorld ? '（MKWではテレサにも盗られません）' : ''}。`
            },
            {
              id: 'ng_yield',
              isCorrect: false,
              text: 'クラクションを後の赤ケアに残すため、ブレーキして2位に1位を譲る',
              feedback: 'NG。トゲ破壊がクラクション最大の仕事であり、確実に破壊して1位をキープすべきです。'
            },
            {
              id: 'ng_waste',
              isCorrect: false,
              text: 'トゲ着弾前にクラクションを早切りして周囲を威嚇する',
              feedback: 'NG。トゲが頭上に来た瞬間に合わせて確実に破壊する必要があります。'
            }
          ];
        } else if (secondIsAlly) {
          choices = [
            {
              id: 'best',
              isCorrect: true,
              text: '「1位譲る」とコールし、2位の味方を爆風に巻き込まない位置まで減速・ラインずらしをして味方に1位を譲る',
              feedback: '正解！2位が味方なら味方を巻き込まずに1位を譲ることで、自チームの1位（15pt）を確実に守れます。'
            },
            {
              id: 'ng_drag_ally',
              isCorrect: false,
              text: '自分の1位を守るため2位の味方と並走したまま走り、自陣1-2で同時にトゲ爆風を受ける',
              feedback: 'NG（個人戦ムーブ・同時被弾）。自陣1-2が同時被弾すると後続の他チームに一気に前を奪われます。'
            },
            {
              id: 'ng_drop_back',
              isCorrect: false,
              text: '手持ちアイテムを後ろに投げて2位の味方を止めてから単独でトゲを受ける',
              feedback: 'NG（味方誤爆）。味方への妨害は絶対禁止です。'
            }
          ];
        } else {
          choices = [
            {
              id: 'best',
              isCorrect: true,
              text: is8dx
                ? `2位は${secondName}。距離が近ければ巻き込み（または1位押し付け）、バナナ踏み等の被弾無敵による「軽減」や、復帰の早い地点ならアイテムが残る「落下回避」を検討する`
                : `2位は${secondName}。距離が近ければ減速して巻き込み（または1位押し付け）、あるいはバナナ踏み等の被弾無敵による「軽減」を狙う（※MKWは落下するとアイテム全消失のため所持アイテムを残したいなら落下しない）`,
              feedback: is8dx
                ? `正解！2位が${secondName}なら巻き込み・軽減・（MK8DXは落下してもアイテムが残るため復帰早地点での）落下回避が有力な選択肢になります。`
                : `正解！2位が${secondName}なら巻き込みや軽減を狙います。MKWは落下で所持アイテムが全消失するため、防衛札を残したい場面での安易な落下回避は避けます。`
            },
            {
              id: 'ng_clean_give',
              isCorrect: false,
              text: `${secondName}を巻き込まないよう綺麗に道を開け、無傷で1位（15pt）を譲って自分だけ単独被弾する`,
              feedback: `NG。${secondName}に無傷で15点を献上するだけになり、チーム点差で大きく損します。`
            },
            {
              id: 'ng_wrong_fall',
              isCorrect: false,
              text: isWorld
                ? '所持している表・裏アイテムをすべて温存したままトゲを避けるため、あえてコース外へ落下回避する'
                : 'どうせ被弾するので手持ちの防衛札をすべて前へ投げ捨てて裸のままトゲを受ける',
              feedback: isWorld
                ? 'NG（MKW落下仕様誤認）。MKWでは落下すると所持アイテムは一切残らず全消失するため、アイテム温存目的の落下回避は成立しません。'
                : 'NG。復帰直後の後続ケアに必要な防衛リソースを雑に捨てるのは悪手です。'
            }
          ];
        }
        theorySummary = `【1位トゲ処理＆落下仕様差】${scoreContext}。${is8dx ? 'MK8DXは落下しても所持アイテムが残るため復帰早地点の落下回避が成立。' : 'MKWは落下で所持アイテム全消失（ジュゲムダッシュあり）のため、基本は巻き込み・軽減・クラ消しで処理。'}`;
      } else {
        const firstIsAlly = leader.teamId === 'self';
        const firstName = teamLabel(leader.teamId);
        question = `あなたは2位、1位(${firstName})へトゲ飛来中！どうライン取りする？`;
        choices = [
          {
            id: 'best',
            isCorrect: true,
            text: firstIsAlly
              ? '1位味方の減速・譲りコールに合わせ、爆風に巻き込まれないラインへずらして無傷で1位を引き継ぐ（攻撃厳禁）'
              : `1位の${firstName}が巻き込みを狙ってブレーキしてくるのを警戒し、ラインを大きくずらして無傷で1位を奪う`,
            feedback: firstIsAlly
              ? '正解！自陣1-2で同時被弾しないようラインをずらし、防衛札を残したままチームで1位（15pt）を引き継ぎます。'
              : `正解！${firstName}は巻き込み狙いで減速するため、ラインをずらして無傷で追い抜くのがベストです。`
          },
          {
            id: 'ng_tailgate',
            isCorrect: false,
            text: `1位(${firstName})の真後ろにぴったり張り付き、トゲ着弾の瞬間にインをこじ開ける`,
            feedback: 'NG。1位のトゲ爆風にそのまま巻き込まれて大事故になります。'
          },
          {
            id: 'ng_waste_atk',
            isCorrect: false,
            text: firstIsAlly
              ? '味方1位はどうせトゲで落ちるので、今のうちにアイテムを当てて追い抜く'
              : '後ろの3位以下を気にせず、手持ちの防衛札を1位へ全部前投げする',
            feedback: firstIsAlly ? 'NG（味方誤爆）。味方攻撃は絶対禁止です。' : 'NG。トゲで落ちる1位へ防衛札を無駄撃ちすると、1位に上がった直後に後続から無防備で被弾します。'
          }
        ];
        theorySummary = `【2位・トゲ飛来対応】1位(${firstName})へトゲ飛来中。爆風回避と防衛札温存が最優先。${scoreContext}。`;
      }
    }

    // --- ケース4: 味方サンダー所持中（自分は別順位：カウント時の切りタイミング微差！） ---
    else if (allyThunderHolder && !hasMyLightning && sc.progress.raceSec >= 30) {
      const holderRank = allyThunderHolder.rank;
      const holderIsBack = allyThunderHolder.allyInfo.back === 'lightning';
      themeTitle = '味サンカウント連携（無敵切りタイミング微差＆調整）';
      question = `味方${holderRank}位が${holderIsBack ? '裏サンダー' : '即撃ち可サンダー'}所持。あなたは${myRank}位（表${fMeta.short}・裏${bMeta.short}）。どう合わせる？`;

      if (hasMyBoo) {
        choices = [
          {
            id: 'best',
            isCorrect: true,
            text: `味方${holderRank}位のカウントに合わせ、前の味方の強アイテムを誤って奪わないようテレサは「カウント遅め」に切ってサンダー回避する`,
            feedback: '正解（最上位セオリー）！テレサは発動すると前のプレイヤーの表を奪うため、味サンカウント時は「遅め」に切るのが鉄則です。'
          },
          {
            id: 'ng_boo_early',
            isCorrect: false,
            text: '味サンカウントのかなり早めにテレサを切り、前の味方の表アイテムを奪って回避に備える',
            feedback: 'NG。テレサをカウント早めに切ると、前の味方の重要な表アイテムを奪って味方を裸にしてしまいます。'
          },
          {
            id: 'ng_boo_ignore',
            isCorrect: false,
            text: 'カウントを待たず今すぐテレサを消化し、味方のサンダーは素受けする',
            feedback: 'NG。テレサは無敵回避札として最強クラスなのに、カウント前に無駄消費するのは大きな損です。'
          }
        ];
      } else if (hasMyStar || hasMyBullet || hasMyMega) {
        const invShort = (INVINCIBLE_ITEMS.has(bId) ? bMeta : fMeta).short;
        choices = [
          {
            id: 'best',
            isCorrect: true,
            text: `味方${holderRank}位のカウントに合わせ、敵テレサに盗られるリスクを避けるため${invShort}は「カウント早め」に切って確実に回避する`,
            feedback: '正解（最上位セオリー）！スター・キラー（・デカ）は敵テレサ強奪を防ぐため、カウントの「早め」に切るのが鉄則です（テレサは逆に遅め）。'
          },
          {
            id: 'ng_late_risk',
            isCorrect: false,
            text: 'ギリギリまで引っ張りすぎて敵テレサに強奪されたり、カウントに間に合わず被弾して無敵を消す',
            feedback: 'NG。スター・キラーは早め切りで確実にテレサ強奪と遅れ事故を防ぎます。'
          },
          {
            id: 'ng_burn_now',
            isCorrect: false,
            text: '味方のカウントを待たず今すぐ無敵を先切りして、サンダー直前に効果が切れるように使う',
            feedback: 'NG。味サン直前の先切り→被弾はチーム戦でもっとも避けるべきミスです。'
          }
        ];
      } else {
        choices = [
          {
            id: 'best',
            isCorrect: true,
            text: `無敵なしのため「アイテム前で撃って」とボックス直前のカウントを要求するか、${is8dx ? '復帰の早い地点ならアイテムが残る落下回避・グライダー被害軽減' : '空中（CJ・グライダー・レール滞空）での被害軽減'}と手持ちの先消化を合わせる`,
            feedback: '正解！無敵なしでも「アイテム直前で撃ってもらう」「空中/グライダー軽減」「不要札の先消化」で被弾ロスを最小化できます。'
          },
          {
            id: 'ng_eat_after_box',
            isCorrect: false,
            text: 'ボックスを割った直後に撃ってもらうよう要求し、引いたばかりの2枠をそのままサンダーで全消しする',
            feedback: 'NG。ボックス直後に味サンをもらうと自分のアイテムがすべて消え、最も損なタイミングになります。'
          },
          {
            id: 'ng_spam_call',
            isCorrect: false,
            text: '他味方の運搬状況や相手ボックス位置を見ずに、今すぐ即撃ちするよう急かす',
            feedback: 'NG。味サンは運搬役の確認＋相手の裏消しやダート上に合わせて撃つことで最大価値が出ます。'
          }
        ];
      }
      theorySummary = `【カウント時の微差】スター・キラーはテレサ強奪回避のため「カウント早め」、テレサは前の味方の強札を奪わないよう「カウント遅め」が鉄則。${scoreContext}。`;
    }

    // --- ケース5: 1〜2位スーパークラクション温存 ---
    else if (hasMyHorn && myRank <= 2) {
      themeTitle = '前衛クラクション温存＆周囲の味方配慮';
      question = `あなたは${myRank}位・クラクション所持（表${fMeta.short}・裏${bMeta.short}）。どう立ち回る？`;
      choices = [
        {
          id: 'best',
          isCorrect: true,
          text: `クラクションはトゲ消し用の最強防衛札として温存し${isWorld ? '（MKWではテレサ無効）' : ''}、味方のNISCやショトカ進入と干渉しない位置取りで逃げ切る`,
          feedback: '正解！1〜2位のクラクションはトゲ破壊のために温存し、使うときも周囲の味方の位置を確認するのが最上位基準です。'
        },
        {
          id: 'ng_waste_horn',
          isCorrect: false,
          text: '後ろの牽制・威嚇のため、トゲが来ていないのに今すぐクラクションを切って枠を空ける',
          feedback: 'NG。トゲの可能性が残っているのに威嚇や単なる赤消しでクラクションを雑消費するのは悪手です。'
        },
        {
          id: 'ng_bump_ally',
          isCorrect: false,
          text: '味方が隣でNISCに入ろうとしていても気にせずインを被せて押し出す',
          feedback: 'NG（味方妨害）。前衛の味方進路を塞ぐのはチーム点を大きく落とします。'
        }
      ];
      theorySummary = `【クラクション＆前衛連携】1〜2位クラクションはトゲ消し温存が絶対定石。${scoreContext}。`;
    }

    // --- ケース6: 1位・表コイン保持定石（MK8DX/MKW両対応） ---
    else if (myRank === 1 && fId === 'coin') {
      themeTitle = '1位・表コイン保持（裏防御確定＆テレサ対策）';
      question = `あなたは1位（表コイン・裏${bMeta.short} / コイン${sc.player.coins}/${sc.player.maxCoins}）。次のボックス手前でどう処理する？`;
      choices = [
        {
          id: 'best',
          isCorrect: true,
          text: '表コインを即消費せず保持したままボックスを割り、裏（2枠目）に防御札を確定させつつ敵テレサ対策（表をコインで吸わせる）も兼ねる',
          feedback: '正解！1位独走時は表コインを保持したまま割ることで裏の防御札を確保し、敵テレサに裏の防御を盗られるリスクも防げます。'
        },
        {
          id: 'ng_pop_coin',
          isCorrect: false,
          text: '速度アップを急いでボックス手前で即表コインを使い、裏の防御を表に出してから割る',
          feedback: 'NG。表コインを先に切ると再びコインを引いたり、表に出た防御札を敵テレサに奪われるリスクが上がります。'
        },
        {
          id: 'ng_throw_def',
          isCorrect: false,
          text: `2位(${teamLabel(second.teamId)})へ裏の${bMeta.short}を投げて距離を離そうとする`,
          feedback: second.teamId === 'self' ? 'NG（味方誤爆）。2位は味方なので後ろ投げ厳禁です。' : 'NG。1位で防御札を雑消費すると直後の赤コウラに無防備になります。'
        }
      ];
      theorySummary = `【表コイン定石】1位独走時は表コインを保持して裏の防御札確定＋テレサケアを両立させます。${scoreContext}。`;
    }

    // --- ケース7: 敵サン警戒 × 無敵所持 ---
    else if ((sc.field.thunder.level === 'danger' || sc.field.thunder.level === 'warn') && hasMyInv) {
      const invName = INVINCIBLE_ITEMS.has(bId) ? bMeta.name : fMeta.name;
      const invInFront = INVINCIBLE_ITEMS.has(fId);
      themeTitle = `敵サン警戒・無敵回避判断（${is6666 ? '6666早め切り' : is8dx ? '8DX表サン読み' : 'MKW前戻り'}）`;
      question = `敵サン警戒中（${sc.progress.code}）。あなたは${myRank}位・${invName}所持。いつどう切る？`;
      choices = [
        {
          id: 'best',
          isCorrect: true,
          text: is6666
            ? `24人乱戦（6666）は被弾・順位制サンダーのリスクが高いため、6v6より気持ち早めに${invName}を切って回避＋前戻りを狙う${invInFront ? '（表持ちはテレサ警戒）' : '（裏隠し維持）'}`
            : `${is8dx ? 'マップ上でSCに行かない下位敵＝表サンダー持ちを読みつつ、' : 'MKWの落下全消失を避けつつ、'}${sc.progress.code}のボックス手前・SC地点に合わせて${invName}を切る${invInFront ? '（表持ちはテレサ注意）' : '（裏隠しでテレサケア）'}`,
          feedback: is6666
            ? '正解！mkw_6666は24人乱戦＋順位制サンダーのため、6v6より気持ち早めに無敵を切って前戻りする判断が極めて実戦的です。'
            : `正解！${hasMyBoo ? 'テレサは発動中無敵（サンダー・赤回避）として強力です。' : hasMyBullet ? 'キラーはマップで前の人数を見てロングキラー地点で切るのが最強です。' : '裏隠し（テレサケア）しつつ敵サン濃厚地点で回避＋SCに合わせるのが定石です。'}`
        },
        {
          id: 'ng_straight_waste',
          isCorrect: false,
          text: hasMyBullet
            ? '見通しの良い直線だが、今すぐキラーを切って1〜2つ順位を上げる'
            : `敵サンが来る前に${invName}を雑に即切りして、効果切れ直後に中位パックへ突っ込む`,
          feedback: hasMyBullet ? 'NG。直線での目的のないキラー消費はロングキラー延長もサンダー回避も逃します。' : 'NG。敵サン濃厚帯での無計画な先切り→直後被弾は最大のミスです。'
        },
        {
          id: 'ng_wrong_drop',
          isCorrect: false,
          text: isWorld
            ? `強アイテムの${invName}を温存するため、危なくなったらコース外へ落下してジュゲム復帰でやり過ごす`
            : `サンダーは無視して${invName}を捨て、次のボックスで赤を引いて前の${ahead ? teamLabel(ahead.teamId) : '前車'}を攻撃する`,
          feedback: isWorld
            ? 'NG（MKW落下仕様誤認）。MKWでは落下すると所持アイテムが一切残らず全消失します。'
            : 'NG。敵サン警戒帯に最強の回避・打開札を手放すのはチーム戦として誤りです。'
        }
      ];
      theorySummary = `【敵サン警戒＆無敵運用】${scoreContext}。${is6666 ? '6666は乱戦リスクが高いため気持ち早めの無敵切り＋前戻りが有効。' : is8dx ? 'MK8DXは2-3〜3-1手前が最警戒、SCに行かない下位敵＝表サン読み。' : 'MKWは落下全消失を避けつつ、生存＆前戻りに合わせて無敵を使います。'}`;
    }

    // --- ケース8: 序盤（開始30秒未満） ---
    else if (sc.progress.phaseKey === 'early' || sc.progress.raceSec < 30) {
      const coinTarget = is8dx ? '10枚' : '20枚';
      themeTitle = '序盤（1周目・サンダー不在）の生存＆コイン回収';
      question = `レース序盤（${sc.progress.code}・開始30秒未満）。あなたは${myRank}位（コイン${sc.player.coins}/${coinTarget}）。最優先は？`;
      choices = [
        {
          id: 'best',
          isCorrect: true,
          text: band.key === 'back'
            ? `序盤はサンダー不在前提。中途半端に中位へ戻って揉まれるより、コイン(${coinTarget}上限)を集めつつテーブル役として強アイテムを確保する`
            : `序盤はサンダー不在のため過剰な温存は不要。押されて落ちない生存意識・コイン回収(${coinTarget}上限)・自チーム前張り確保を最優先し、無意味な前投げを避ける`,
          feedback: `正解！序盤はコイン回収（上限${coinTarget}）・生存・前張り枚数確保が最優先。序盤の無意味な前投げは防御を失い次テーブルも弱くする二重の損になります。`
        },
        {
          id: 'ng_thunder_wait',
          isCorrect: false,
          text: '1周目から敵サンダーに備えてコインも拾わず手持ちを温存し続け、後ろへ下がる',
          feedback: 'NG。開始30秒未満はサンダー不在前提であり、序盤からサンダー警戒で温存するのは誤りです。'
        },
        {
          id: 'ng_early_spam',
          isCorrect: false,
          text: ahead && ahead.teamId === 'self'
            ? '序盤から自分が前に出るため、すぐ前の味方へ攻撃アイテムを前投げする'
            : 'コイン枚数は無視して、1周目から防衛札をすべて前投げして単独バトルを仕掛ける',
          feedback: ahead && ahead.teamId === 'self' ? 'NG（味方誤爆）。味方への攻撃は絶対禁止です。' : 'NG。序盤の無意味な前投げは防御喪失＋コイン不足を招く二重の損です。'
        }
      ];
      theorySummary = `【序盤基本方針】開始30秒未満はサンダー不在。生存（特にMKWは落下全消失回避）・コイン回収（上限${coinTarget}）・前張り枚数確保（現在${allyFrontCount}人）が最優先。`;
    }

    // --- ケース9: 中衛（4〜8位 / 6〜14位） ---
    else if (band.key === 'mid') {
      const aheadIsAlly = ahead && ahead.teamId === 'self';
      const behindIsAlly = behind && behind.teamId === 'self';
      const aheadIsRival = ahead && is6666 && ahead.teamId === rivalTeam.id;

      if (hasMyRed && aheadIsAlly) {
        themeTitle = '中衛・赤コウラ（直前が味方）の厳守＆フタ';
        question = `あなたは${myRank}位で赤コウラ所持、直前(${ahead.rank}位)は味方。どう使う？`;
        choices = [
          {
            id: 'best',
            isCorrect: true,
            text: `直前(${ahead.rank}位)が味方のため前投げ絶対禁止。${behind && behind.teamId !== 'self' ? `後ろの${teamLabel(behind.teamId)}への防衛・フタに使うか、` : ''}順位が入れ替わり裸の相手が前に出るまで保持する`,
            feedback: '正解！すぐ前が味方の赤前投げは絶対禁止。自陣前衛を守る防衛ラインとして機能するのが中衛の役割です。'
          },
          {
            id: 'ng_red_ally',
            isCorrect: false,
            text: '自分が前へ抜けるため、すぐ前の味方へ赤コウラを前投げして追い抜く',
            feedback: 'NG（味方誤爆・絶対禁止）。個人戦ムーブの典型です。'
          },
          {
            id: 'ng_mid_stall',
            isCorrect: false,
            text: '赤も防衛札も雑に捨て、強アイテムなしで中位パックに居座り続ける',
            feedback: 'NG。中衛の危険帯でアイテムを消費し続けるジリ貧状態は最悪です。'
          }
        ];
        theorySummary = `【赤コウラ厳守＆中衛援護】直前が味方なら前投げ厳禁、直後が味方ならバック投げ厳禁。${scoreContext}。`;
      } else {
        themeTitle = isWorld
          ? `中衛判断：前戻り・生存 vs テーブル落ち（${sc.progress.code}）`
          : `中衛判断：2-1分岐（前復帰 vs テーブル回し）（${sc.progress.code}）`;
        question = `危険帯の中衛${myRank}位（${sc.progress.code} / 表${fMeta.short}・裏${bMeta.short}）。ここで取るべき方針は？`;

        const preferPush = isWorld || scorePosture === 'lead_safe' || sc.course.style === 'front' || sc.course.style === 'semi_front' || (is6666 && rivalTeam.liveRaceScore <= 28);
        const targetEnemyLabel = ahead && ahead.teamId !== 'self'
          ? teamLabel(ahead.teamId)
          : is6666 ? `${rivalTeam.name}(総合${rivalTeam.overallRank}位)` : '相手上位';

        choices = [
          {
            id: 'best',
            isCorrect: true,
            text: preferPush
              ? `${is6666 && rivalTeam.liveRaceScore <= 28 ? `${rivalTeam.name}が下位に沈没中のため無理な乱戦は避け、` : ''}中位ジリ貧を避けて${aheadIsRival ? `直前の${targetEnemyLabel}を的確に崩しつつ` : '味方誤爆を避けて'}早めに前戻り・生存ラインを確保する`
              : `${scorePosture === 'behind_desperate' ? '終盤大幅ビハインドのため安全運転では逆転不可。' : '2-1ルールに従い前復帰が厳しいため、'}中位で消耗せず即テーブル役へ落ちてサンダー・強アイテムを回す`,
            feedback: preferPush
              ? `正解！${isWorld ? 'MKW（特に6666）は個人技ベースの前張り・前戻り・生存重視が基本線です。' : '好条件の中衛からは素早く前戻りしてチーム点を固めます。'}`
              : `正解！${is8dx ? 'MK8DXは距離制＋打開性能が高いため、2-1で前復帰不可なら即下位テーブル役へ切り替えるのが鉄則です。' : '終盤劣勢ではテーブル回し・打開へ振り切る判断が必要です。'}`
          },
          {
            id: 'ng_grind_mid',
            isCorrect: false,
            text: '前戻りもテーブル落ちも決めず、手持ちをその場で消費しながら中位で揉まれ続ける',
            feedback: 'NG。最も被弾率が高い中衛でアイテムを浪費し続けるジリ貧状態はチーム戦で最悪の展開です。'
          },
          {
            id: 'ng_wrong_target',
            isCorrect: false,
            text: aheadIsAlly
              ? `すぐ前(${ahead.rank}位)の味方に攻撃アイテムを前投げして自分の順位を1つ上げる`
              : behindIsAlly
                ? `すぐ後ろ(${behind.rank}位)が味方だが、予告なしでバック投げして牽制する`
                : is6666
                  ? `ライバルチーム（${rivalTeam.name}）の順位は無視して、総合最下位の無関係なチームを執拗に叩く`
                  : 'チームの点数差や味方配置は見ず、自分の個人順位が1つ上がる行動だけを優先する',
            feedback: aheadIsAlly || behindIsAlly
              ? 'NG（味方誤爆）。味方への前投げ・無言バック投げは絶対禁止です。'
              : is6666
                ? `NG（6666ターゲット誤り）。総合最下位を叩いてライバル（${rivalTeam.name}）を逃がすのは悪手です。`
                : 'NG（個人戦基準）。チーム合計点の最大化を最優先してください。'
          }
        ];
        theorySummary = `【中衛の即決（2-1ルール＆役割分担）】${scoreContext}。前戻りかテーブル役落ちかを素早く決め、中位ジリ貧を避けます。`;
      }
    }

    // --- ケース10: 前衛（1〜3位 / 1〜5位） ---
    else if (band.key === 'front') {
      const behindIsEnemy = behind && behind.teamId !== 'self';
      const aheadIsAlly = ahead && ahead.teamId === 'self';
      const behindName = behind ? teamLabel(behind.teamId) : '後続';
      const isFinalPhase = sc.progress.phaseKey === 'final' || sc.progress.phaseKey === 'late';

      themeTitle = isFinalPhase ? '終盤前衛・防衛徹底＆チーム点数確定' : '前衛・ラインキープ＆フタ（インバナ予告）';
      question = `前衛${myRank}位（${sc.progress.code} / 表${fMeta.short}・裏${bMeta.short}）。チーム点を最大化する動きは？`;
      choices = [
        {
          id: 'best',
          isCorrect: true,
          text: `${allyFrontCount >= 2 ? '味方前衛と競り合わずフタを徹底（設置時は「インバナ置いた」等即コール）し、' : ''}${behindIsEnemy ? `背後の${behindName}に対し防衛札を温存${isFinalPhase ? '（ゴール直前ならバック投げで防衛・蹴落とし）' : 'しつつダブルボックスを確実に確保する'}` : '防衛札を保持して安定ラインで逃げ切る'}`,
          feedback: '正解！前衛は味方同士で競り合わず、防衛保持・フタ・設置コール徹底で3-2以降のチーム合計点を確定させます。'
        },
        {
          id: 'ng_dump_def',
          isCorrect: false,
          text: aheadIsAlly
            ? `自分の1位を狙って直前の味方(${ahead.rank}位)とインを潰し合い、攻撃札を前投げする`
            : `手持ちの防衛札を雑に前投げして無防備のまま${behindName}の前を走る`,
          feedback: aheadIsAlly ? 'NG（味方潰し合い・誤爆）。前衛の味方同士で競り合うと後続に一気に抜かれます。' : 'NG。前衛で防衛を捨てるのは赤一発で崩れる悪手です。'
        },
        {
          id: 'ng_gamble',
          isCorrect: false,
          text: isWorld
            ? '無理なウォールランや押されやすい際どいインに強引に突っ込み、落下リスクを冒して0.1秒縮めに行く'
            : '前衛の好順位だが、より強いアイテムを引くため意図的に中位パックへ下がる',
          feedback: isWorld ? 'NG。MKWは落下でアイテム全消失＋大ロスになるため、前衛ほど生存重視の安全ラインが鉄則です。' : 'NG。確保している高得点（15〜10pt）を自ら捨てるのはチームとして大損です。'
        }
      ];
      theorySummary = `【前衛原則＆3-2以降の点数確定】${scoreContext}。前衛（現在自陣${allyFrontCount}人）は味方同士で競り合わず、インバナ/インバック予告とフタで陣形を維持します。`;
    }

    // --- ケース11: 後衛（9〜12位 / 15〜24位） ---
    else {
      const isLast = n === 12 ? myRank === 12 : myRank >= n - 1;
      const isFinalPhase = sc.progress.phaseKey === 'final';
      themeTitle = isLast && !isFinalPhase ? 'テーブル役（最下位サンダー回し）判断' : '後衛・打開＆運搬／前戻り判断';
      question = `後衛${myRank}位（${sc.progress.code} / 表${fMeta.short}・裏${bMeta.short}）。チーム戦での最適ムーブは？`;

      choices = [
        {
          id: 'best',
          isCorrect: true,
          text: isLast && !isFinalPhase && (sc.field.thunder.level === 'warn' || sc.field.thunder.level === 'danger')
            ? 'テーブル役として最下位で無敵を抱えて居座らず、手持ち加速を吐いて次のダブルでサンダーを引きに行く（引いたら裏隠し＋即コール）'
            : `${is8dx ? '1位との距離（距離テーブル）を意識しつつ強アイテム・完成（表キノ3＋裏スター）を狙い、' : 'MKWは落下全消失と乱戦被弾を避けつつ、'}${sc.progress.code}のボックス交換とSCを噛み合わせて終盤捲り・前戻りを決める`,
          feedback: isLast && !isFinalPhase
            ? '正解！サンダー可能時間帯の最下位はテーブル役としてサンダーを引きに行くのが最優先。引けたらテレサケアで裏に隠して即VC共有します。'
            : '正解！後衛は雑な即切りを避け、ボックス交換・SC・サンダー回避を噛み合わせて一気に順位を回収します。'
        },
        {
          id: 'ng_blind_burn',
          isCorrect: false,
          text: 'ボックス手前や直線で手持ちの加速・打開札をすべて即消費し、裸のまま中位パックに突っ込む',
          feedback: 'NG。リソースを使い切って最も危険な中位パックへ突っ込むと被弾して再沈没します。'
        },
        {
          id: 'ng_ff_throw',
          isCorrect: false,
          text: ahead && ahead.teamId === 'self'
            ? `直前(${ahead.rank}位)が味方だが、早く上がるために味方へアイテムを当てて追い抜く`
            : 'チーム点差や残り周回を見ず、ゴール直前まで下位に居座り続けて1点・2点で終わる',
          feedback: ahead && ahead.teamId === 'self' ? 'NG（味方誤爆）。後衛でも味方攻撃は絶対禁止です。' : 'NG。残りボックスと周回から逆算して上がり切らないとチーム点が底抜けします。'
        }
      ];
      theorySummary = `【後衛・テーブル回し＆打開】${scoreContext}。${is8dx ? 'MK8DXは距離制＆スターループ／ロングキラーが強力。' : 'MKWは順位制で終盤もサンダーが出うる一方、落下全消失リスクが高いため生存意識を持って前戻りします。'}`;
    }

    const shuffledChoices = shuffleWithSeed(choices, sc.id || 'mk');

    return {
      roleBand: band,
      themeTitle,
      question,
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

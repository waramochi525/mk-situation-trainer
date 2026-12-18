/**
 * マリオカート ワールド（MKWorld）競技メタ準拠マスターデータ
 * 全30ベースコース（4分類＋隣接道中グラフ）
 * 全27アイテム（自動後ろ装備で他者から目視できるか visibleTrail を厳密設定）
 * 66(12人・計82点) / 64(6v6v6v6・24人・計144点)
 */
window.MKData = window.MKData || {};

window.MKData.mkworld = {
  id: 'mkworld',
  name: 'マリオカート ワールド',
  shortName: 'MKWorld',
  maxCoins: 20,
  totalRaces: 12,
  thunderRule: '順位制出現・縮小極短・空中/CJ滞空で被害軽減（落下時アイテム全消失）',
  formats: {
    '66': {
      id: '66',
      label: '66',
      fullLabel: '6v6（12人）',
      players: 12,
      teams: 2,
      teamSize: 6,
      points: [15, 12, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1],
      totalRacePoints: 82,
      winLine: 493
    },
    '64': {
      id: '64',
      label: '64',
      fullLabel: '6v6v6v6（24人）',
      players: 24,
      teams: 4,
      teamSize: 6,
      points: [15, 12, 10, 9, 9, 8, 8, 7, 7, 6, 6, 6, 5, 5, 5, 4, 4, 4, 3, 3, 3, 2, 2, 1],
      totalRacePoints: 144,
      winLine: null
    }
  },

  // style: front(前張り) / semi_front(準前) / semi_bag(準打開) / bag(打開)
  courses: [
    { id: 'w_mbc',  name: 'マリオブラザーズサーキット', area: '西・サバンナ',     style: 'semi_bag',   laps: 3, boxes: 3, next: ['w_tc', 'w_ws', 'w_tf', 'w_cm', 'w_wtr', 'w_sd'] },
    { id: 'w_tc',   name: 'トロフィーシティ',           area: '中央・シティ',     style: 'semi_front', laps: 3, boxes: 3, next: ['w_mbc', 'w_cm', 'w_mmm', 'w_ps', 'w_fo', 'w_ktb', 'w_dks', 'w_wtr'] },
    { id: 'w_wtr',  name: 'シュポポコースター',         area: '南西・キャニオン', style: 'front',      laps: 3, boxes: 3, next: ['w_mbc', 'w_tc', 'w_dks', 'w_sd', 'w_ktb'] },
    { id: 'w_dks',  name: 'DKうちゅうセンター',         area: '南西・沿岸',       style: 'front',      laps: 3, boxes: 3, next: ['w_wtr', 'w_tc', 'w_ktb', 'w_sd'] },
    { id: 'w_sd',   name: 'サンサンさばく',             area: '西・砂漠',         style: 'bag',        laps: 3, boxes: 3, next: ['w_mbc', 'w_wtr', 'w_shb', 'w_ws'] },
    { id: 'w_shb',  name: 'ヘイホーカーニバル',         area: '西・オアシス',     style: 'semi_front', laps: 3, boxes: 3, next: ['w_sd', 'w_ws', 'w_af', 'w_tf'] },
    { id: 'w_ws',   name: 'ワリオスタジアム',           area: '北西・荒野',       style: 'front',      laps: 3, boxes: 3, next: ['w_mbc', 'w_sd', 'w_shb', 'w_af', 'w_tf', 'w_cm'] },
    { id: 'w_af',   name: 'キラーシップ',               area: '北西・火山縁',     style: 'front',      laps: 3, boxes: 3, next: ['w_ws', 'w_shb', 'w_bc', 'w_tf', 'w_dbt'] },
    { id: 'w_bc',   name: 'クッパキャッスル',           area: '北西・溶岩',       style: 'front',      laps: 3, boxes: 3, next: ['w_af', 'w_dbt', 'w_tf', 'w_bc2'] },
    { id: 'w_dbt',  name: 'ホネホネツイスター',         area: '北・火山帯',       style: 'semi_bag',   laps: 3, boxes: 3, next: ['w_bc', 'w_af', 'w_bc2', 'w_mc', 'w_ah'] },
    { id: 'w_bc2',  name: 'おばけシネマ',               area: '北・霧森',         style: 'semi_front', laps: 3, boxes: 3, next: ['w_bc', 'w_dbt', 'w_mc', 'w_sr', 'w_dkp'] },
    { id: 'w_tf',   name: 'キノピオファクトリー',       area: '中央北西・工場',   style: 'semi_front', laps: 3, boxes: 3, next: ['w_mbc', 'w_ws', 'w_af', 'w_cm', 'w_mmm', 'w_mc'] },
    { id: 'w_cm',   name: 'チョコマウンテン',           area: '中央西・山岳',     style: 'semi_bag',   laps: 3, boxes: 3, next: ['w_mbc', 'w_tc', 'w_ws', 'w_tf', 'w_mmm', 'w_ps'] },
    { id: 'w_mmm',  name: 'モーモーカントリー',         area: '中央・牧場',       style: 'bag',        laps: 3, boxes: 3, next: ['w_tc', 'w_cm', 'w_tf', 'w_mc', 'w_ps', 'w_cf'] },
    { id: 'w_mc',   name: 'マリオサーキット',           area: '中央北・平原',     style: 'semi_bag',   laps: 3, boxes: 3, next: ['w_tf', 'w_mmm', 'w_ah', 'w_dbt', 'w_bc2', 'w_ps', 'w_sr'] },
    { id: 'w_ah',   name: 'どんぐりツリーハウス',       area: '北・森林',         style: 'front',      laps: 3, boxes: 3, next: ['w_mc', 'w_dbt', 'w_sr', 'w_dkp'] },
    { id: 'w_sr',   name: 'ショーニューロード',         area: '北東・雪山麓',     style: 'front',      laps: 3, boxes: 3, next: ['w_mc', 'w_ah', 'w_bc2', 'w_dkp', 'w_shs', 'w_cf'] },
    { id: 'w_dkp',  name: 'DKスノーマウンテン',         area: '北東・雪山',       style: 'front',      laps: 3, boxes: 3, next: ['w_sr', 'w_ah', 'w_ro', 'w_shs', 'w_cf'] },
    { id: 'w_ro',   name: 'ロゼッタてんもんだい',       area: '北東・氷峰',       style: 'front',      laps: 3, boxes: 3, next: ['w_dkp', 'w_shs', 'w_wg'] },
    { id: 'w_shs',  name: 'アイスビルディング',         area: '東・氷雪地帯',     style: 'semi_front', laps: 3, boxes: 2, next: ['w_dkp', 'w_ro', 'w_sr', 'w_wg', 'w_ss'] },
    { id: 'w_wg',   name: 'ワリオシップ',               area: '東・氷海',         style: 'front',      laps: 3, boxes: 3, next: ['w_ro', 'w_shs', 'w_ss', 'w_pb'] },
    { id: 'w_ss',   name: 'ソルティータウン',           area: '東・港町',         style: 'semi_front', laps: 3, boxes: 3, next: ['w_shs', 'w_wg', 'w_pb', 'w_cf', 'w_ps'] },
    { id: 'w_pb',   name: 'ピーチビーチ',               area: '南東・海岸',       style: 'bag',        laps: 3, boxes: 3, next: ['w_wg', 'w_ss', 'w_ddj', 'w_gbr', 'w_fo'] },
    { id: 'w_cf',   name: 'プクプクフォールズ',         area: '中央東・渓流',     style: 'front',      laps: 3, boxes: 3, next: ['w_mmm', 'w_ps', 'w_sr', 'w_dkp', 'w_ss', 'w_fo'] },
    { id: 'w_ps',   name: 'ピーチスタジアム',           area: '中央・スタジアム', style: 'semi_bag',   laps: 3, boxes: 3, next: ['w_tc', 'w_cm', 'w_mmm', 'w_mc', 'w_cf', 'w_ss', 'w_fo', 'w_rr'] },
    { id: 'w_fo',   name: 'リバーサイドサファリ',       area: '南・サバンナ川',   style: 'bag',        laps: 3, boxes: 3, next: ['w_tc', 'w_ps', 'w_cf', 'w_pb', 'w_ddj', 'w_gbr', 'w_ktb'] },
    { id: 'w_ktb',  name: 'ノコノコビーチ',             area: '南・砂浜',         style: 'bag',        laps: 3, boxes: 2, next: ['w_tc', 'w_wtr', 'w_dks', 'w_fo', 'w_ddj'] },
    { id: 'w_ddj',  name: 'ディノディノジャングル',     area: '南東・密林',       style: 'semi_bag',   laps: 3, boxes: 3, next: ['w_fo', 'w_ktb', 'w_pb', 'w_gbr'] },
    { id: 'w_gbr',  name: 'ハテナしんでん',             area: '南東・遺跡',       style: 'semi_front', laps: 3, boxes: 3, next: ['w_ddj', 'w_pb', 'w_fo'] },
    { id: 'w_rr',   name: 'レインボーロード',           area: '天空・スペシャル', style: 'front',      laps: 4, boxes: 3, isSpecial: true, next: [] }
  ],

  /**
   * visibleTrail: MKWorld仕様で他プレイヤーから近辺目視できる表アイテムのみ true
   * 物理後ろ装備（バナナ系・こうら系・ボム）のみ他プレイヤーから視認可能。
   * 金キノ・キノコ・スター・キラー・巨大キノコ・テレサ・サンダー・花系・ハンマー・カメック・ハネ・コイン等は非表示(false)。
   */
  items: {
    coin:          { id: 'coin',          name: 'コイン',             short: 'コイン',   tag: '表保持で防御確定',     role: 'economy',  autoTrail: false, visibleTrail: false },
    coin_shell:    { id: 'coin_shell',    name: 'ゴールデンこうら',   short: '金甲羅',   tag: '中央走行・防御貫通',   role: 'economy',  autoTrail: false, visibleTrail: false },
    question_blk:  { id: 'question_blk',  name: 'ハテナブロック',     short: 'ハテナ',   tag: '防御不可・コイン最大+8', role: 'economy', autoTrail: false, visibleTrail: false },
    banana:        { id: 'banana',        name: 'バナナ',             short: 'バナナ',   tag: '自動後ろ防御・罠',     role: 'defense',  autoTrail: true,  visibleTrail: true  },
    triple_banana: { id: 'triple_banana', name: 'トリプルバナナ',     short: 'バナ3',    tag: '自動防御×3・展開注意', role: 'defense',  autoTrail: true,  visibleTrail: true  },
    green_shell:   { id: 'green_shell',   name: 'ミドリこうら',       short: '緑',       tag: '自動後ろ防御・狙撃',   role: 'defense',  autoTrail: true,  visibleTrail: true  },
    triple_green:  { id: 'triple_green',  name: 'トリプルミドリ',     short: '緑3',      tag: '自動防御/前投げ×3',   role: 'offense',  autoTrail: true,  visibleTrail: true  },
    red_shell:     { id: 'red_shell',     name: 'アカこうら',         short: '赤',       tag: '自動防御・追尾攻撃',   role: 'offense',  autoTrail: true,  visibleTrail: true  },
    triple_red:    { id: 'triple_red',    name: 'トリプルアカ',       short: '赤3',      tag: '自動防御・強追尾×3',  role: 'offense',  autoTrail: true,  visibleTrail: true  },
    spiny_shell:   { id: 'spiny_shell',   name: 'トゲゾーこうら',     short: 'トゲ',     tag: '1位爆破・味方1位保持', role: 'disrupt',  autoTrail: false, visibleTrail: false },
    bob_omb:       { id: 'bob_omb',       name: 'ボムへい',           short: 'ボム',     tag: '自動装備・自爆なし',   role: 'offense',  autoTrail: true,  visibleTrail: true  },
    mushroom:      { id: 'mushroom',      name: 'ダッシュキノコ',     short: 'キノ',     tag: 'SC・トゲ回避可',       role: 'speed',    autoTrail: false, visibleTrail: false },
    triple_shroom: { id: 'triple_shroom', name: 'トリプルキノコ',     short: 'キノ3',    tag: 'SC×3・前戻り/完成',   role: 'speed',    autoTrail: false, visibleTrail: false },
    golden_shroom: { id: 'golden_shroom', name: 'パワフルキノコ',     short: '金キノ',   tag: '連続SC・ぱなし可',     role: 'speed',    autoTrail: false, visibleTrail: false },
    mega_shroom:   { id: 'mega_shroom',   name: 'きょだいキノコ',     short: 'デカ',     tag: '無敵・使用中スロット占有', role: 'comeback', autoTrail: false, visibleTrail: false },
    bullet_bill:   { id: 'bullet_bill',   name: 'キラー',             short: 'キラー',   tag: '無敵・使用中スロット占有', role: 'comeback', autoTrail: false, visibleTrail: false },
    star:          { id: 'star',          name: 'スーパースター',     short: 'スター',   tag: '無敵・発動時スロット空', role: 'comeback', autoTrail: false, visibleTrail: false },
    fire_flower:   { id: 'fire_flower',   name: 'ファイアフラワー',   short: 'FB',       tag: '貫通連射・消費に時間', role: 'offense',  autoTrail: false, visibleTrail: false },
    ice_flower:    { id: 'ice_flower',    name: 'アイスフラワー',     short: 'アイス',   tag: '凍結貫通・消費に時間', role: 'offense',  autoTrail: false, visibleTrail: false },
    boomerang:     { id: 'boomerang',     name: 'ブーメランフラワー', short: 'ブメ',     tag: '貫通×3・味方誤爆注意', role: 'offense',  autoTrail: false, visibleTrail: false },
    hammer:        { id: 'hammer',        name: 'ハンマー',           short: 'ハンマー', tag: '5個×4投・防御/交換不可', role: 'offense', autoTrail: false, visibleTrail: false },
    feather:       { id: 'feather',       name: 'ハネ',               short: 'ハネ',     tag: '甲羅回避・壁越えSC',   role: 'defense',  autoTrail: false, visibleTrail: false },
    kamek:         { id: 'kamek',         name: 'カメック',           short: 'カメック', tag: '変身＋JA/ドリ強制解除', role: 'disrupt', autoTrail: false, visibleTrail: false },
    blooper:       { id: 'blooper',       name: 'ゲッソー',           short: 'ゲッソー', tag: '視界妨害',             role: 'disrupt',  autoTrail: false, visibleTrail: false },
    super_horn:    { id: 'super_horn',    name: 'スーパークラクション', short: 'クラ',   tag: 'トゲ破壊・テレサ無効', role: 'defense',  autoTrail: false, visibleTrail: false },
    lightning:     { id: 'lightning',     name: 'サンダー',           short: 'サンダー', tag: '順位制・縮小極短',     role: 'comeback', autoTrail: false, visibleTrail: false },
    boo:           { id: 'boo',           name: 'テレサ',             short: 'テレサ',   tag: '一桁出現・無敵強奪',   role: 'comeback', autoTrail: false, visibleTrail: false }
  },

  getItemPool(rank, totalPlayers, distanceTier) {
    const ratio = (rank - 1) / Math.max(1, totalPlayers - 1);
    if (rank === 1) {
      return [['coin', 30], ['banana', 24], ['green_shell', 18], ['question_blk', 10], ['super_horn', 8], ['feather', 7], ['bob_omb', 3]];
    }
    if (ratio <= 0.15) {
      return [['red_shell', 22], ['green_shell', 16], ['banana', 14], ['mushroom', 12], ['coin', 10], ['coin_shell', 8], ['feather', 6], ['super_horn', 5], ['triple_banana', 4], ['ice_flower', 3]];
    }
    if (ratio <= 0.36) {
      // MKWは一桁順位でもテレサ出現あり
      return [['red_shell', 17], ['mushroom', 15], ['triple_green', 10], ['boomerang', 10], ['fire_flower', 7], ['ice_flower', 7], ['hammer', 7], ['triple_banana', 6], ['coin_shell', 6], ['triple_shroom', 6], ['bob_omb', 5], ['feather', 4], ['triple_red', 4], ['question_blk', 3], ['boo', 5]];
    }
    if (ratio <= 0.62) {
      if (distanceTier === 'far') {
        return [['triple_shroom', 18], ['mega_shroom', 15], ['star', 14], ['golden_shroom', 12], ['boo', 10], ['triple_red', 10], ['boomerang', 8], ['hammer', 6], ['kamek', 4], ['spiny_shell', 3]];
      }
      return [['mushroom', 14], ['triple_shroom', 14], ['boomerang', 12], ['triple_red', 10], ['hammer', 10], ['ice_flower', 9], ['fire_flower', 8], ['mega_shroom', 8], ['bob_omb', 7], ['boo', 7], ['kamek', 6], ['star', 5], ['blooper', 4]];
    }
    if (ratio <= 0.82) {
      return [['triple_shroom', 18], ['star', 16], ['mega_shroom', 16], ['golden_shroom', 14], ['boo', 10], ['bullet_bill', 8], ['triple_red', 7], ['kamek', 6], ['spiny_shell', 5], ['hammer', 4]];
    }
    return [['star', 22], ['bullet_bill', 22], ['golden_shroom', 18], ['mega_shroom', 14], ['triple_shroom', 10], ['lightning', 9], ['boo', 5]];
  }
};

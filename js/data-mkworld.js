/**
 * マリオカート ワールド（MKWorld）マスターデータ
 * 全30ベースコース ＋ 隣接道中ルートグラフ / 全アイテム / 66(12人) & 64(6v6v6v6・24人) ルール定義
 */
window.MKData = window.MKData || {};

window.MKData.mkworld = {
  id: 'mkworld',
  name: 'マリオカート ワールド',
  shortName: 'MKWorld',
  maxCoins: 20,
  totalRaces: 12,
  formats: {
    '66': {
      id: '66',
      label: '66',
      fullLabel: '6v6（12人）',
      players: 12,
      teams: 2,
      teamSize: 6,
      points: [15, 12, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1], // 計82点/レース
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
      // 24人戦標準ポイント配分（15〜1点、計144点/レース）
      points: [15, 12, 10, 9, 9, 8, 8, 7, 7, 6, 6, 6, 5, 5, 5, 4, 4, 4, 3, 3, 3, 2, 2, 1],
      totalRacePoints: 144,
      winLine: null // 4チーム中1位狙い
    }
  },

  // 全30ベースコース（エリア・コース傾向・隣接接続先ID）
  courses: [
    { id: 'w_mbc',  name: 'マリオブラザーズサーキット', area: '西・サバンナ',   style: 'balanced', laps: 3, next: ['w_tc', 'w_ws', 'w_tf', 'w_cm', 'w_wtr', 'w_sd'] },
    { id: 'w_tc',   name: 'トロフィーシティ',           area: '中央・シティ',   style: 'front',    laps: 3, next: ['w_mbc', 'w_cm', 'w_mmm', 'w_ps', 'w_fo', 'w_ktb', 'w_dks', 'w_wtr'] },
    { id: 'w_wtr',  name: 'シュポポコースター',         area: '南西・キャニオン', style: 'front',  laps: 3, next: ['w_mbc', 'w_tc', 'w_dks', 'w_sd', 'w_ktb'] },
    { id: 'w_dks',  name: 'DKうちゅうセンター',         area: '南西・沿岸',     style: 'front',    laps: 3, next: ['w_wtr', 'w_tc', 'w_ktb', 'w_sd'] },
    { id: 'w_sd',   name: 'サンサンさばく',             area: '西・砂漠',       style: 'bag',      laps: 3, next: ['w_mbc', 'w_wtr', 'w_shb', 'w_ws'] },
    { id: 'w_shb',  name: 'ヘイホーカーニバル',         area: '西・砂漠オアシス', style: 'balanced', laps: 3, next: ['w_sd', 'w_ws', 'w_af', 'w_tf'] },
    { id: 'w_ws',   name: 'ワリオスタジアム',           area: '北西・荒野',     style: 'front',    laps: 3, next: ['w_mbc', 'w_sd', 'w_shb', 'w_af', 'w_tf', 'w_cm'] },
    { id: 'w_af',   name: 'キラーシップ',               area: '北西・火山縁',   style: 'front',    laps: 3, next: ['w_ws', 'w_shb', 'w_bc', 'w_tf', 'w_dbt'] },
    { id: 'w_bc',   name: 'クッパキャッスル',           area: '北西・溶岩',     style: 'front',    laps: 3, next: ['w_af', 'w_dbt', 'w_tf', 'w_bc2'] },
    { id: 'w_dbt',  name: 'ホネホネツイスター',         area: '北・火山帯',     style: 'balanced', laps: 3, next: ['w_bc', 'w_af', 'w_bc2', 'w_mc', 'w_ah'] },
    { id: 'w_bc2',  name: 'おばけシネマ',               area: '北・霧森',       style: 'balanced', laps: 3, next: ['w_bc', 'w_dbt', 'w_mc', 'w_sr', 'w_dkp'] },
    { id: 'w_tf',   name: 'キノピオファクトリー',       area: '中央北西・工場', style: 'balanced', laps: 3, next: ['w_mbc', 'w_ws', 'w_af', 'w_cm', 'w_mmm', 'w_mc'] },
    { id: 'w_cm',   name: 'チョコマウンテン',           area: '中央西・山岳',   style: 'balanced', laps: 3, next: ['w_mbc', 'w_tc', 'w_ws', 'w_tf', 'w_mmm', 'w_ps'] },
    { id: 'w_mmm',  name: 'モーモーカントリー',         area: '中央・牧場',     style: 'bag',      laps: 3, next: ['w_tc', 'w_cm', 'w_tf', 'w_mc', 'w_ps', 'w_cf'] },
    { id: 'w_mc',   name: 'マリオサーキット',           area: '中央北・平原',   style: 'balanced', laps: 3, next: ['w_tf', 'w_mmm', 'w_ah', 'w_dbt', 'w_bc2', 'w_ps', 'w_sr'] },
    { id: 'w_ah',   name: 'どんぐりツリーハウス',       area: '北・森林',       style: 'front',    laps: 3, next: ['w_mc', 'w_dbt', 'w_sr', 'w_dkp'] },
    { id: 'w_sr',   name: 'ショーニューロード',         area: '北東・雪山麓',   style: 'front',    laps: 3, next: ['w_mc', 'w_ah', 'w_bc2', 'w_dkp', 'w_shs', 'w_cf'] },
    { id: 'w_dkp',  name: 'DKスノーマウンテン',         area: '北東・雪山',     style: 'balanced', laps: 3, next: ['w_sr', 'w_ah', 'w_ro', 'w_shs', 'w_cf'] },
    { id: 'w_ro',   name: 'ロゼッタてんもんだい',       area: '北東・氷峰',     style: 'front',    laps: 3, next: ['w_dkp', 'w_shs', 'w_wg'] },
    { id: 'w_shs',  name: 'アイスビルディング',         area: '東・氷雪地帯',   style: 'chaos',    laps: 3, next: ['w_dkp', 'w_ro', 'w_sr', 'w_wg', 'w_ss'] },
    { id: 'w_wg',   name: 'ワリオシップ',               area: '東・氷海',       style: 'front',    laps: 3, next: ['w_ro', 'w_shs', 'w_ss', 'w_pb'] },
    { id: 'w_ss',   name: 'ソルティータウン',           area: '東・港町',       style: 'balanced', laps: 3, next: ['w_shs', 'w_wg', 'w_pb', 'w_cf', 'w_ps'] },
    { id: 'w_pb',   name: 'ピーチビーチ',               area: '南東・海岸',     style: 'bag',      laps: 3, next: ['w_wg', 'w_ss', 'w_ddj', 'w_gbr', 'w_fo'] },
    { id: 'w_cf',   name: 'プクプクフォールズ',         area: '中央東・渓流',   style: 'front',    laps: 3, next: ['w_mmm', 'w_ps', 'w_sr', 'w_dkp', 'w_ss', 'w_fo'] },
    { id: 'w_ps',   name: 'ピーチスタジアム',           area: '中央・スタジアム', style: 'balanced', laps: 3, next: ['w_tc', 'w_cm', 'w_mmm', 'w_mc', 'w_cf', 'w_ss', 'w_fo', 'w_rr'] },
    { id: 'w_fo',   name: 'リバーサイドサファリ',       area: '南・サバンナ川', style: 'bag',      laps: 3, next: ['w_tc', 'w_ps', 'w_cf', 'w_pb', 'w_ddj', 'w_gbr', 'w_ktb'] },
    { id: 'w_ktb',  name: 'ノコノコビーチ',             area: '南・砂浜',       style: 'chaos',    laps: 3, next: ['w_tc', 'w_wtr', 'w_dks', 'w_fo', 'w_ddj'] },
    { id: 'w_ddj',  name: 'ディノディノジャングル',     area: '南東・密林',     style: 'balanced', laps: 3, next: ['w_fo', 'w_ktb', 'w_pb', 'w_gbr'] },
    { id: 'w_gbr',  name: 'ハテナしんでん',             area: '南東・遺跡',     style: 'front',    laps: 3, next: ['w_ddj', 'w_pb', 'w_fo'] },
    { id: 'w_rr',   name: 'レインボーロード',           area: '天空・スペシャル', style: 'front',  laps: 4, isSpecial: true, next: [] }
  ],

  items: {
    coin:         { id: 'coin',         name: 'コイン',             tag: '加速・コイン+2',      role: 'economy',  autoTrail: false },
    coin_shell:   { id: 'coin_shell',   name: 'ゴールデンこうら',   tag: '道筋コイン生成+攻撃', role: 'economy',  autoTrail: false },
    question_blk: { id: 'question_blk', name: 'ハテナブロック',     tag: '連打でコイン最大+8',  role: 'economy',  autoTrail: false },
    banana:       { id: 'banana',       name: 'バナナ',             tag: '自動後ろ防御・罠',    role: 'defense',  autoTrail: true },
    triple_banana:{ id: 'triple_banana',name: 'トリプルバナナ',     tag: '強防御・罠×3',       role: 'defense',  autoTrail: true },
    green_shell:  { id: 'green_shell',  name: 'ミドリこうら',       tag: '自動後ろ防御・狙撃',  role: 'defense',  autoTrail: true },
    triple_green: { id: 'triple_green', name: 'トリプルミドリ',     tag: '強防御・攻撃×3',     role: 'offense',  autoTrail: true },
    red_shell:    { id: 'red_shell',    name: 'アカこうら',         tag: '防御・追尾攻撃',      role: 'offense',  autoTrail: true },
    triple_red:   { id: 'triple_red',   name: 'トリプルアカ',       tag: '強追尾×3',           role: 'offense',  autoTrail: true },
    spiny_shell:  { id: 'spiny_shell',  name: 'トゲゾーこうら',     tag: '1位爆破・巻き込み',   role: 'disrupt',  autoTrail: false },
    bob_omb:      { id: 'bob_omb',      name: 'ボムへい',           tag: '範囲爆破・自動装備',  role: 'offense',  autoTrail: true },
    mushroom:     { id: 'mushroom',     name: 'ダッシュキノコ',     tag: 'SC・トゲ回避可',      role: 'speed',    autoTrail: false },
    triple_shroom:{ id: 'triple_shroom',name: 'トリプルキノコ',     tag: 'SC×3・追い上げ',     role: 'speed',    autoTrail: false },
    golden_shroom:{ id: 'golden_shroom',name: 'パワフルキノコ',     tag: '連続SC・打開',        role: 'speed',    autoTrail: false },
    mega_shroom:  { id: 'mega_shroom',  name: 'きょだいキノコ',     tag: '巨大化無敵・踏み潰し', role: 'comeback', autoTrail: false },
    bullet_bill:  { id: 'bullet_bill',  name: 'キラー',             tag: '無敵打開・回避',      role: 'comeback', autoTrail: false },
    star:         { id: 'star',         name: 'スーパースター',     tag: '無敵・サンダー回避',  role: 'comeback', autoTrail: false },
    fire_flower:  { id: 'fire_flower',  name: 'ファイアフラワー',   tag: '中位制圧・連射',      role: 'offense',  autoTrail: false },
    ice_flower:   { id: 'ice_flower',   name: 'アイスフラワー',     tag: '凍結スピン・連射',    role: 'offense',  autoTrail: false },
    boomerang:    { id: 'boomerang',    name: 'ブーメランフラワー', tag: '貫通×3・混戦最強格', role: 'offense',  autoTrail: false },
    hammer:       { id: 'hammer',       name: 'ハンマー',           tag: '前方/後方5連投擲',    role: 'offense',  autoTrail: false },
    feather:      { id: 'feather',      name: 'ハネ',               tag: 'ジャンプ回避・SC',    role: 'defense',  autoTrail: false },
    kamek:        { id: 'kamek',        name: 'カメック',           tag: '前方一斉変身妨害',    role: 'disrupt',  autoTrail: false },
    blooper:      { id: 'blooper',      name: 'ゲッソー',           tag: '視界妨害',            role: 'disrupt',  autoTrail: false },
    super_horn:   { id: 'super_horn',   name: 'スーパークラクション', tag: 'トゲ破壊・全方位',  role: 'defense',  autoTrail: false },
    lightning:    { id: 'lightning',    name: 'サンダー',           tag: '上位縮小・連携必須',  role: 'comeback', autoTrail: false },
    boo:          { id: 'boo',          name: 'テレサ',             tag: '無敵回避・強奪',      role: 'comeback', autoTrail: false }
  },

  /**
   * 順位(1〜12 or 1〜24)と距離に応じたMKWorldアイテム抽選プール
   */
  getItemPool(rank, totalPlayers, distanceTier) {
    const ratio = (rank - 1) / Math.max(1, totalPlayers - 1); // 0.0(1位) 〜 1.0(最下位)

    if (rank === 1) {
      return [
        ['coin', 32], ['banana', 24], ['green_shell', 18], ['question_blk', 10],
        ['super_horn', 8], ['feather', 6], ['bob_omb', 2]
      ];
    }
    if (ratio <= 0.14) {
      // 上位 (12人: 2位 / 24人: 2〜4位)
      return [
        ['red_shell', 22], ['green_shell', 16], ['banana', 14], ['mushroom', 12],
        ['coin', 10], ['coin_shell', 8], ['feather', 6], ['super_horn', 5],
        ['triple_banana', 4], ['ice_flower', 3]
      ];
    }
    if (ratio <= 0.36) {
      // 上〜中上位 (12人: 3〜4位 / 24人: 5〜9位)
      return [
        ['red_shell', 18], ['mushroom', 16], ['triple_green', 10], ['boomerang', 10],
        ['fire_flower', 8], ['ice_flower', 8], ['hammer', 8], ['triple_banana', 6],
        ['coin_shell', 6], ['triple_shroom', 6], ['bob_omb', 5], ['feather', 4],
        ['triple_red', 4], ['question_blk', 3]
      ];
    }
    if (ratio <= 0.62) {
      // 中位混戦ゾーン (12人: 5〜7位 / 24人: 10〜15位)
      if (distanceTier === 'far') {
        return [
          ['triple_shroom', 18], ['mega_shroom', 14], ['star', 14], ['golden_shroom', 12],
          ['boo', 10], ['triple_red', 10], ['boomerang', 8], ['hammer', 6],
          ['kamek', 5], ['spiny_shell', 3]
        ];
      }
      return [
        ['mushroom', 14], ['triple_shroom', 14], ['boomerang', 12], ['triple_red', 10],
        ['hammer', 10], ['ice_flower', 9], ['fire_flower', 8], ['mega_shroom', 8],
        ['bob_omb', 7], ['boo', 7], ['kamek', 6], ['star', 5], ['blooper', 4]
      ];
    }
    if (ratio <= 0.82) {
      // 中下位 (12人: 8〜9位 / 24人: 16〜19位)
      return [
        ['triple_shroom', 18], ['star', 16], ['mega_shroom', 16], ['golden_shroom', 14],
        ['boo', 10], ['bullet_bill', 8], ['triple_red', 7], ['kamek', 6],
        ['spiny_shell', 5], ['hammer', 4]
      ];
    }
    // 最下位・打開ゾーン (12人: 10〜12位 / 24人: 20〜24位)
    return [
      ['star', 22], ['bullet_bill', 22], ['golden_shroom', 18], ['mega_shroom', 14],
      ['triple_shroom', 10], ['lightning', 9], ['boo', 5]
    ];
  }
};

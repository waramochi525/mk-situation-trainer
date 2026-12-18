/**
 * マリオカート8 デラックス（MK8DX）競技メタ準拠マスターデータ
 * 全96コース（4分類: front/semi_front/semi_bag/bag）
 * 全22レースアイテム（目視可能フラグ visibleTrail / 略称 short 付き）
 */
window.MKData = window.MKData || {};

window.MKData.mk8dx = {
  id: 'mk8dx',
  name: 'マリオカート8 デラックス',
  shortName: 'MK8DX',
  maxCoins: 10,
  totalRaces: 12,
  thunderRule: '開始/前回から約30秒不出現・全員縮小＆アイテム全消失（落とサン廃止済み）',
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
    }
  },

  // style: front(前張り) / semi_front(準前) / semi_bag(準打開) / bag(打開)
  // boxes: 1周あたりの主要アイテムセット数（2-3, 3-1 等の表記に使用）
  courses: [
    // キノコカップ
    { id: '8_mks', name: 'マリオカートスタジアム', cup: 'キノコ', style: 'semi_bag', laps: 3, boxes: 3 },
    { id: '8_wp', name: 'ウォーターパーク', cup: 'キノコ', style: 'semi_front', laps: 3, boxes: 3 },
    { id: '8_ssc', name: 'スイーツキャニオン', cup: 'キノコ', style: 'semi_front', laps: 3, boxes: 3 },
    { id: '8_tr', name: 'ドッスンいせき', cup: 'キノコ', style: 'semi_front', laps: 3, boxes: 3 },
    // フラワーカップ
    { id: '8_mc', name: 'マリオサーキット', cup: 'フラワー', style: 'semi_bag', laps: 3, boxes: 3 },
    { id: '8_th', name: 'キノピオハーバー', cup: 'フラワー', style: 'front', laps: 3, boxes: 3 },
    { id: '8_tm', name: 'ねじれマンション', cup: 'フラワー', style: 'semi_front', laps: 3, boxes: 3 },
    { id: '8_sgf', name: 'ヘイホーこうざん', cup: 'フラワー', style: 'front', laps: 3, boxes: 3 },
    // スターカップ
    { id: '8_sa', name: 'サンシャインくうこう', cup: 'スター', style: 'semi_front', laps: 3, boxes: 3 },
    { id: '8_ds', name: 'ドルフィンみさき', cup: 'スター', style: 'front', laps: 3, boxes: 3 },
    { id: '8_ed', name: 'エレクトロドリーム', cup: 'スター', style: 'semi_front', laps: 3, boxes: 3 },
    { id: '8_mw', name: 'ワリオスノーマウンテン', cup: 'スター', style: 'front', laps: 3, boxes: 2, isSection: true },
    // スペシャルカップ
    { id: '8_cc', name: 'スカイハイウェイ', cup: 'スペシャル', style: 'semi_bag', laps: 3, boxes: 3 },
    { id: '8_bdd', name: 'ホネホネさばく', cup: 'スペシャル', style: 'bag', laps: 3, boxes: 3 },
    { id: '8_bc', name: 'クッパキャッスル', cup: 'スペシャル', style: 'front', laps: 3, boxes: 3 },
    { id: '8_rr', name: 'レインボーロード', cup: 'スペシャル', style: 'front', laps: 3, boxes: 3 },
    // こうらカップ
    { id: '8_mmm', name: 'Wii モーモーカントリー', cup: 'こうら', style: 'bag', laps: 3, boxes: 3 },
    { id: '8_gba_mc', name: 'GBA マリオサーキット', cup: 'こうら', style: 'bag', laps: 3, boxes: 3 },
    { id: '8_ccb', name: 'DS プクプクビーチ', cup: 'こうら', style: 'semi_bag', laps: 3, boxes: 3 },
    { id: '8_tt', name: 'N64 キノピオハイウェイ', cup: 'こうら', style: 'semi_bag', laps: 3, boxes: 3 },
    // バナナカップ
    { id: '8_ddd', name: 'GC カラカラさばく', cup: 'バナナ', style: 'bag', laps: 3, boxes: 3 },
    { id: '8_dp3', name: 'SFC ドーナツへいや3', cup: 'バナナ', style: 'bag', laps: 3, boxes: 2 },
    { id: '8_rry', name: 'N64 ピーチサーキット', cup: 'バナナ', style: 'semi_bag', laps: 3, boxes: 3 },
    { id: '8_dkj', name: '3DS DKジャングル', cup: 'バナナ', style: 'front', laps: 3, boxes: 3 },
    // このはカップ
    { id: '8_ws', name: 'DS ワリオスタジアム', cup: 'このは', style: 'front', laps: 3, boxes: 3 },
    { id: '8_sl', name: 'GC シャーベットランド', cup: 'このは', style: 'bag', laps: 3, boxes: 3 },
    { id: '8_mp', name: '3DS ミュージックパーク', cup: 'このは', style: 'semi_front', laps: 3, boxes: 3 },
    { id: '8_yv', name: 'N64 ヨッシーバレー', cup: 'このは', style: 'bag', laps: 3, boxes: 3 },
    // サンダーカップ
    { id: '8_ttc', name: 'DS チクタクロック', cup: 'サンダー', style: 'front', laps: 3, boxes: 3 },
    { id: '8_pps', name: '3DS パックンスライダー', cup: 'サンダー', style: 'semi_front', laps: 3, boxes: 3 },
    { id: '8_gv', name: 'Wii グラグラかざん', cup: 'サンダー', style: 'front', laps: 3, boxes: 3 },
    { id: '8_n64_rr', name: 'N64 レインボーロード', cup: 'サンダー', style: 'front', laps: 3, boxes: 2, isSection: true },
    // たまごカップ
    { id: '8_yc', name: 'GC ヨッシーサーキット', cup: 'たまご', style: 'semi_front', laps: 3, boxes: 3 },
    { id: '8_ea', name: 'エキサイトバイク', cup: 'たまご', style: 'semi_bag', laps: 3, boxes: 3 },
    { id: '8_dd', name: 'ドラゴンロード', cup: 'たまご', style: 'front', laps: 3, boxes: 3 },
    { id: '8_mute', name: 'ミュートシティ', cup: 'たまご', style: 'front', laps: 3, boxes: 3 },
    // ゼルダカップ
    { id: '8_wgm', name: 'Wii ワリオこうざん', cup: 'ゼルダ', style: 'front', laps: 3, boxes: 3 },
    { id: '8_sfc_rr', name: 'SFC レインボーロード', cup: 'ゼルダ', style: 'front', laps: 3, boxes: 2 },
    { id: '8_iio', name: 'ツルツルツイスター', cup: 'ゼルダ', style: 'semi_front', laps: 3, boxes: 3 },
    { id: '8_hc', name: 'ハイラルサーキット', cup: 'ゼルダ', style: 'semi_front', laps: 3, boxes: 3 },
    // どうぶつカップ
    { id: '8_bp', name: 'GC ベビィパーク', cup: 'どうぶつ', style: 'semi_bag', laps: 7, boxes: 2 },
    { id: '8_cl', name: 'GBA チーズランド', cup: 'どうぶつ', style: 'bag', laps: 3, boxes: 3 },
    { id: '8_ww', name: 'ネイチャーロード', cup: 'どうぶつ', style: 'front', laps: 3, boxes: 3 },
    { id: '8_ac', name: 'どうぶつの森', cup: 'どうぶつ', style: 'semi_bag', laps: 3, boxes: 3 },
    // ベルカップ
    { id: '8_nbc', name: '3DS ネオクッパシティ', cup: 'ベル', style: 'front', laps: 3, boxes: 3 },
    { id: '8_rbr', name: 'GBA リボンロード', cup: 'ベル', style: 'bag', laps: 3, boxes: 3 },
    { id: '8_sbs', name: 'リンリンメトロ', cup: 'ベル', style: 'front', laps: 3, boxes: 3 },
    { id: '8_bb', name: 'ビッグブルー', cup: 'ベル', style: 'front', laps: 3, boxes: 2, isSection: true },
    // パワフルカップ
    { id: '8_pp', name: 'Tour パリプロムナード', cup: 'パワフル', style: 'semi_bag', laps: 3, boxes: 3 },
    { id: '8_tc', name: '3DS キノピオサーキット', cup: 'パワフル', style: 'bag', laps: 3, boxes: 2 },
    { id: '8_cm', name: 'N64 チョコマウンテン', cup: 'パワフル', style: 'semi_bag', laps: 3, boxes: 3 },
    { id: '8_cmo', name: 'Wii ココナッツモール', cup: 'パワフル', style: 'semi_front', laps: 3, boxes: 3 },
    // まねきネコカップ
    { id: '8_tb', name: 'Tour トーキョースクランブル', cup: 'まねきネコ', style: 'front', laps: 3, boxes: 2 },
    { id: '8_sr', name: 'DS キノコリッジウェイ', cup: 'まねきネコ', style: 'semi_front', laps: 3, boxes: 3 },
    { id: '8_sg', name: 'GBA スカイガーデン', cup: 'まねきネコ', style: 'semi_bag', laps: 3, boxes: 2 },
    { id: '8_nh', name: 'Tour ニンニンドージョー', cup: 'まねきネコ', style: 'front', laps: 3, boxes: 3 },
    // カブカップ
    { id: '8_nym', name: 'Tour ニューヨークドリーム', cup: 'カブ', style: 'front', laps: 3, boxes: 2 },
    { id: '8_mc3', name: 'SFC マリオサーキット3', cup: 'カブ', style: 'bag', laps: 3, boxes: 2 },
    { id: '8_kd', name: 'N64 カラカラさばく', cup: 'カブ', style: 'bag', laps: 3, boxes: 3 },
    { id: '8_wpb', name: 'DS ワルイージピンボール', cup: 'カブ', style: 'front', laps: 3, boxes: 3 },
    // プロペラカップ
    { id: '8_ss', name: 'Tour シドニーサンシャイン', cup: 'プロペラ', style: 'semi_front', laps: 3, boxes: 3 },
    { id: '8_gba_sl', name: 'GBA スノーランド', cup: 'プロペラ', style: 'bag', laps: 3, boxes: 3 },
    { id: '8_mg', name: 'Wii キノコキャニオン', cup: 'プロペラ', style: 'bag', laps: 3, boxes: 3 },
    { id: '8_shs', name: 'アイスビルディング', cup: 'プロペラ', style: 'semi_front', laps: 3, boxes: 2 },
    // ゴロいわカップ
    { id: '8_ll', name: 'Tour ロンドンアベニュー', cup: 'ゴロいわ', style: 'semi_bag', laps: 3, boxes: 3 },
    { id: '8_bl', name: 'GBA テレサレイク', cup: 'ゴロいわ', style: 'semi_front', laps: 3, boxes: 2 },
    { id: '8_rrm', name: '3DS ロックロックマウンテン', cup: 'ゴロいわ', style: 'semi_bag', laps: 3, boxes: 3 },
    { id: '8_mt', name: 'Wii メイプルツリーハウス', cup: 'ゴロいわ', style: 'semi_front', laps: 3, boxes: 3 },
    // ムーンカップ
    { id: '8_bbw', name: 'Tour ベルリンシュトラーセ', cup: 'ムーン', style: 'semi_bag', laps: 3, boxes: 3 },
    { id: '8_pg', name: 'DS ピーチガーデン', cup: 'ムーン', style: 'bag', laps: 3, boxes: 3 },
    { id: '8_mm', name: 'Tour メリーメリーマウンテン', cup: 'ムーン', style: 'front', laps: 3, boxes: 3 },
    { id: '8_3ds_rr', name: '3DS レインボーロード', cup: 'ムーン', style: 'front', laps: 3, boxes: 2, isSection: true },
    // フルーツカップ
    { id: '8_ad', name: 'Tour アムステルダムブルーム', cup: 'フルーツ', style: 'semi_bag', laps: 3, boxes: 3 },
    { id: '8_rp', name: 'GBA リバーサイドパーク', cup: 'フルーツ', style: 'semi_bag', laps: 3, boxes: 2 },
    { id: '8_dks', name: 'Wii DKスノーボードクロス', cup: 'フルーツ', style: 'semi_front', laps: 3, boxes: 3 },
    { id: '8_yi', name: 'ヨッシーアイランド', cup: 'フルーツ', style: 'semi_bag', laps: 3, boxes: 3 },
    // ブーメランカップ
    { id: '8_br', name: 'Tour バンコクラッシュ', cup: 'ブーメラン', style: 'front', laps: 3, boxes: 3 },
    { id: '8_ds_mc', name: 'DS マリオサーキット', cup: 'ブーメラン', style: 'bag', laps: 3, boxes: 3 },
    { id: '8_wls', name: 'GC ワルイージスタジアム', cup: 'ブーメラン', style: 'semi_front', laps: 3, boxes: 3 },
    { id: '8_sp', name: 'Tour シンガポールスプラッシュ', cup: 'ブーメラン', style: 'front', laps: 3, boxes: 3 },
    // ハネカップ
    { id: '8_ath', name: 'Tour アテネポリス', cup: 'ハネ', style: 'front', laps: 3, boxes: 3 },
    { id: '8_dc', name: 'GC デイジークルーザー', cup: 'ハネ', style: 'semi_front', laps: 3, boxes: 3 },
    { id: '8_mh', name: 'Wii ムーンリッジ&ハイウェイ', cup: 'ハネ', style: 'semi_bag', laps: 3, boxes: 3 },
    { id: '8_scs', name: 'シャボンロード', cup: 'ハネ', style: 'semi_front', laps: 3, boxes: 3 },
    // チェリーカップ
    { id: '8_la', name: 'Tour ロサンゼルスコースト', cup: 'チェリー', style: 'semi_bag', laps: 3, boxes: 2, isSection: true },
    { id: '8_sw', name: 'GBA サンセットこうや', cup: 'チェリー', style: 'bag', laps: 3, boxes: 2 },
    { id: '8_kc', name: 'Wii ノコノコみさき', cup: 'チェリー', style: 'front', laps: 3, boxes: 3 },
    { id: '8_vv', name: 'Tour バンクーバーバレー', cup: 'チェリー', style: 'front', laps: 3, boxes: 3 },
    // ドングリカップ
    { id: '8_ra', name: 'Tour ローマアバンティ', cup: 'ドングリ', style: 'semi_front', laps: 3, boxes: 3 },
    { id: '8_dkm', name: 'GC DKマウンテン', cup: 'ドングリ', style: 'semi_front', laps: 3, boxes: 3 },
    { id: '8_dci', name: 'Wii デイジーサーキット', cup: 'ドングリ', style: 'front', laps: 3, boxes: 3 },
    { id: '8_ppc', name: 'Tour パックンしんでん', cup: 'ドングリ', style: 'semi_front', laps: 3, boxes: 3 },
    // トゲゾーカップ
    { id: '8_md', name: 'Tour マドリードグランデ', cup: 'トゲゾー', style: 'semi_bag', laps: 3, boxes: 3 },
    { id: '8_riw', name: '3DS ロゼッタプラネット', cup: 'トゲゾー', style: 'semi_front', laps: 3, boxes: 3 },
    { id: '8_bc3', name: 'SFC クッパじょう3', cup: 'トゲゾー', style: 'front', laps: 3, boxes: 2 },
    { id: '8_wii_rr', name: 'Wii レインボーロード', cup: 'トゲゾー', style: 'front', laps: 3, boxes: 3 }
  ],

  /**
   * visibleTrail: 他プレイヤーが近辺（視界内）にいるとき外見から目視できるか
   * 8DXではケツ付け/周回装備するアイテムのみ目視可能（単キノコ・金キノ・無敵・コイン・クラ・トゲ等は見えない）
   */
  items: {
    coin:          { id: 'coin',          name: 'コイン',             short: 'コイン', tag: '加速・コイン+2',      role: 'economy',  visibleTrail: false },
    banana:        { id: 'banana',        name: 'バナナ',             short: 'バナナ', tag: '防御・罠',            role: 'defense',  visibleTrail: true  },
    triple_banana: { id: 'triple_banana', name: 'トリプルバナナ',     short: 'バナ3',  tag: '防御×3・設置',       role: 'defense',  visibleTrail: true  },
    green_shell:   { id: 'green_shell',   name: 'ミドリこうら',       short: '緑',     tag: '防御・スナイプ',      role: 'defense',  visibleTrail: true  },
    triple_green:  { id: 'triple_green',  name: 'トリプルミドリ',     short: '緑3',    tag: '防御/攻撃×3',        role: 'offense',  visibleTrail: true  },
    red_shell:     { id: 'red_shell',     name: 'アカこうら',         short: '赤',     tag: '防御・追尾攻撃',      role: 'offense',  visibleTrail: true  },
    triple_red:    { id: 'triple_red',    name: 'トリプルアカ',       short: '赤3',    tag: '強攻撃×3',           role: 'offense',  visibleTrail: true  },
    spiny_shell:   { id: 'spiny_shell',   name: 'トゲゾーこうら',     short: 'トゲ',   tag: '1位爆破',             role: 'disrupt',  visibleTrail: false },
    bob_omb:       { id: 'bob_omb',       name: 'ボムへい',           short: 'ボム',   tag: 'ケツ防御・自爆注意',  role: 'offense',  visibleTrail: true  },
    mushroom:      { id: 'mushroom',      name: 'ダッシュキノコ',     short: 'キノ',   tag: 'SC・トゲ回避',        role: 'speed',    visibleTrail: false },
    triple_shroom: { id: 'triple_shroom', name: 'トリプルキノコ',     short: 'キノ3',  tag: 'SC×3・完成パーツ',   role: 'speed',    visibleTrail: true  },
    golden_shroom: { id: 'golden_shroom', name: 'パワフルキノコ',     short: '金キノ', tag: '連続SC・切れ際割り',  role: 'speed',    visibleTrail: false },
    bullet_bill:   { id: 'bullet_bill',   name: 'キラー',             short: 'キラー', tag: '無敵打開・使用中占有', role: 'comeback', visibleTrail: false },
    star:          { id: 'star',          name: 'スーパースター',     short: 'スター', tag: '無敵・発動時枠空',    role: 'comeback', visibleTrail: false },
    fire_flower:   { id: 'fire_flower',   name: 'ファイアフラワー',   short: 'FB',     tag: '中位制圧',            role: 'offense',  visibleTrail: false },
    boomerang:     { id: 'boomerang',     name: 'ブーメランフラワー', short: 'ブメ',   tag: '貫通×3・味方注意',   role: 'offense',  visibleTrail: false },
    piranha:       { id: 'piranha',       name: 'パックンフラワー',   short: 'パックン', tag: '加速・接近妨害',    role: 'offense',  visibleTrail: false },
    blooper:       { id: 'blooper',       name: 'ゲッソー',           short: 'ゲッソー', tag: '視界妨害',          role: 'disrupt',  visibleTrail: false },
    super_horn:    { id: 'super_horn',    name: 'スーパークラクション', short: 'クラ', tag: 'トゲ破壊・全方位',    role: 'defense',  visibleTrail: false },
    lightning:     { id: 'lightning',     name: 'サンダー',           short: 'サンダー', tag: '全員縮小・全消失',  role: 'comeback', visibleTrail: false },
    boo:           { id: 'boo',           name: 'テレサ',             short: 'テレサ', tag: '無敵回避・奪取遅延',  role: 'comeback', visibleTrail: false },
    crazy_eight:   { id: 'crazy_eight',   name: 'ミラクル8',          short: 'ミラ8',  tag: '8種複合・スター込',   role: 'comeback', visibleTrail: true  }
  },

  getItemPool(rank, distanceTier) {
    if (rank === 1) {
      return [['coin', 40], ['banana', 30], ['green_shell', 20], ['super_horn', 8], ['bob_omb', 2]];
    }
    if (rank === 2) {
      if (distanceTier === 'front' || distanceTier === 'close') {
        return [['red_shell', 28], ['green_shell', 20], ['banana', 18], ['coin', 12], ['mushroom', 10], ['super_horn', 5], ['triple_banana', 4], ['bob_omb', 3]];
      }
      return [['mushroom', 24], ['red_shell', 22], ['triple_shroom', 14], ['green_shell', 14], ['banana', 10], ['triple_green', 6], ['bob_omb', 5], ['super_horn', 5]];
    }
    if (rank <= 4) {
      return [['red_shell', 22], ['mushroom', 20], ['green_shell', 14], ['triple_green', 10], ['banana', 8], ['triple_banana', 7], ['boomerang', 7], ['fire_flower', 6], ['bob_omb', 6], ['triple_shroom', 6], ['super_horn', 4], ['triple_red', 4]];
    }
    if (rank <= 7) {
      if (distanceTier === 'far') {
        return [['triple_shroom', 20], ['star', 16], ['golden_shroom', 14], ['boo', 12], ['triple_red', 10], ['mushroom', 10], ['boomerang', 8], ['piranha', 6], ['spiny_shell', 4]];
      }
      return [['mushroom', 18], ['triple_shroom', 16], ['red_shell', 14], ['triple_red', 10], ['boomerang', 10], ['fire_flower', 9], ['piranha', 8], ['bob_omb', 7], ['boo', 7], ['star', 6], ['blooper', 5], ['triple_green', 6]];
    }
    if (rank <= 9) {
      return [['triple_shroom', 20], ['star', 18], ['golden_shroom', 16], ['boo', 12], ['bullet_bill', 8], ['triple_red', 8], ['crazy_eight', 6], ['piranha', 6], ['spiny_shell', 6], ['blooper', 4]];
    }
    return [['star', 24], ['bullet_bill', 22], ['golden_shroom', 20], ['triple_shroom', 14], ['lightning', 9], ['crazy_eight', 6], ['boo', 5]];
  }
};

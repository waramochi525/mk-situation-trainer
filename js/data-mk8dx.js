/**
 * マリオカート8 デラックス（MK8DX）マスターデータ
 * 全96コース / レース用全22アイテム / 6v6(66)ルール定義
 */
window.MKData = window.MKData || {};

window.MKData.mk8dx = {
  id: 'mk8dx',
  name: 'マリオカート8 デラックス',
  shortName: 'MK8DX',
  maxCoins: 10,
  totalRaces: 12,
  formats: {
    '66': {
      id: '66',
      label: '66',
      fullLabel: '6v6（12人）',
      players: 12,
      teams: 2,
      teamSize: 6,
      points: [15, 12, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1], // 合計82点/レース
      totalRacePoints: 82,
      winLine: 493, // 984 / 2 + 1
    }
  },
  // コース特性: front(前張り), bag(打開), balanced(バランス), chaos(混戦)
  courses: [
    // キノコカップ
    { id: '8_mks', name: 'マリオカートスタジアム', cup: 'キノコカップ', style: 'balanced', laps: 3 },
    { id: '8_wp', name: 'ウォーターパーク', cup: 'キノコカップ', style: 'front', laps: 3 },
    { id: '8_ssc', name: 'スイーツキャニオン', cup: 'キノコカップ', style: 'front', laps: 3 },
    { id: '8_tr', name: 'ドッスンいせき', cup: 'キノコカップ', style: 'balanced', laps: 3 },
    // フラワーカップ
    { id: '8_mc', name: 'マリオサーキット', cup: 'フラワーカップ', style: 'balanced', laps: 3 },
    { id: '8_th', name: 'キノピオハーバー', cup: 'フラワーカップ', style: 'front', laps: 3 },
    { id: '8_tm', name: 'ねじれマンション', cup: 'フラワーカップ', style: 'front', laps: 3 },
    { id: '8_sgf', name: 'ヘイホーこうざん', cup: 'フラワーカップ', style: 'front', laps: 3 },
    // スターカップ
    { id: '8_sa', name: 'サンシャインくうこう', cup: 'スターカップ', style: 'balanced', laps: 3 },
    { id: '8_ds', name: 'ドルフィンみさき', cup: 'スターカップ', style: 'front', laps: 3 },
    { id: '8_ed', name: 'エレクトロドリーム', cup: 'スターカップ', style: 'front', laps: 3 },
    { id: '8_mw', name: 'ワリオスノーマウンテン', cup: 'スターカップ', style: 'front', laps: 3, isSection: true },
    // スペシャルカップ
    { id: '8_cc', name: 'スカイハイウェイ', cup: 'スペシャルカップ', style: 'balanced', laps: 3 },
    { id: '8_bdd', name: 'ホネホネさばく', cup: 'スペシャルカップ', style: 'bag', laps: 3 },
    { id: '8_bc', name: 'クッパキャッスル', cup: 'スペシャルカップ', style: 'front', laps: 3 },
    { id: '8_rr', name: 'レインボーロード', cup: 'スペシャルカップ', style: 'front', laps: 3 },
    // こうらカップ
    { id: '8_mmm', name: 'Wii モーモーカントリー', cup: 'こうらカップ', style: 'bag', laps: 3 },
    { id: '8_gba_mc', name: 'GBA マリオサーキット', cup: 'こうらカップ', style: 'bag', laps: 3 },
    { id: '8_ccb', name: 'DS プクプクビーチ', cup: 'こうらカップ', style: 'balanced', laps: 3 },
    { id: '8_tt', name: 'N64 キノピオハイウェイ', cup: 'こうらカップ', style: 'balanced', laps: 3 },
    // バナナカップ
    { id: '8_ddd', name: 'GC カラカラさばく', cup: 'バナナカップ', style: 'bag', laps: 3 },
    { id: '8_dp3', name: 'SFC ドーナツへいや3', cup: 'バナナカップ', style: 'bag', laps: 3 },
    { id: '8_rry', name: 'N64 ピーチサーキット', cup: 'バナナカップ', style: 'balanced', laps: 3 },
    { id: '8_dkj', name: '3DS DKジャングル', cup: 'バナナカップ', style: 'front', laps: 3 },
    // このはカップ
    { id: '8_ws', name: 'DS ワリオスタジアム', cup: 'このはカップ', style: 'front', laps: 3 },
    { id: '8_sl', name: 'GC シャーベットランド', cup: 'このはカップ', style: 'bag', laps: 3 },
    { id: '8_mp', name: '3DS ミュージックパーク', cup: 'このはカップ', style: 'front', laps: 3 },
    { id: '8_yv', name: 'N64 ヨッシーバレー', cup: 'このはカップ', style: 'balanced', laps: 3 },
    // サンダーカップ
    { id: '8_ttc', name: 'DS チクタクロック', cup: 'サンダーカップ', style: 'front', laps: 3 },
    { id: '8_pps', name: '3DS パックンスライダー', cup: 'サンダーカップ', style: 'front', laps: 3 },
    { id: '8_gv', name: 'Wii グラグラかざん', cup: 'サンダーカップ', style: 'front', laps: 3 },
    { id: '8_n64_rr', name: 'N64 レインボーロード', cup: 'サンダーカップ', style: 'front', laps: 3, isSection: true },
    // たまごカップ
    { id: '8_yc', name: 'GC ヨッシーサーキット', cup: 'たまごカップ', style: 'front', laps: 3 },
    { id: '8_ea', name: 'エキサイトバイク', cup: 'たまごカップ', style: 'chaos', laps: 3 },
    { id: '8_dd', name: 'ドラゴンロード', cup: 'たまごカップ', style: 'front', laps: 3 },
    { id: '8_mute', name: 'ミュートシティ', cup: 'たまごカップ', style: 'front', laps: 3 },
    // ゼルダカップ
    { id: '8_wgm', name: 'Wii ワリオこうざん', cup: 'ゼルダカップ', style: 'front', laps: 3 },
    { id: '8_sfc_rr', name: 'SFC レインボーロード', cup: 'ゼルダカップ', style: 'front', laps: 3 },
    { id: '8_iio', name: 'ツルツルツイスター', cup: 'ゼルダカップ', style: 'balanced', laps: 3 },
    { id: '8_hc', name: 'ハイラルサーキット', cup: 'ゼルダカップ', style: 'balanced', laps: 3 },
    // どうぶつカップ
    { id: '8_bp', name: 'GC ベビィパーク', cup: 'どうぶつカップ', style: 'chaos', laps: 7 },
    { id: '8_cl', name: 'GBA チーズランド', cup: 'どうぶつカップ', style: 'bag', laps: 3 },
    { id: '8_ww', name: 'ネイチャーロード', cup: 'どうぶつカップ', style: 'front', laps: 3 },
    { id: '8_ac', name: 'どうぶつの森', cup: 'どうぶつカップ', style: 'balanced', laps: 3 },
    // ベルカップ
    { id: '8_nbc', name: '3DS ネオクッパシティ', cup: 'ベルカップ', style: 'front', laps: 3 },
    { id: '8_rbr', name: 'GBA リボンロード', cup: 'ベルカップ', style: 'bag', laps: 3 },
    { id: '8_sbs', name: 'リンリンメトロ', cup: 'ベルカップ', style: 'front', laps: 3 },
    { id: '8_bb', name: 'ビッグブルー', cup: 'ベルカップ', style: 'front', laps: 3, isSection: true },
    // パワフルカップ (DLC1)
    { id: '8_pp', name: 'Tour パリプロムナード', cup: 'パワフルカップ', style: 'balanced', laps: 3 },
    { id: '8_tc', name: '3DS キノピオサーキット', cup: 'パワフルカップ', style: 'bag', laps: 3 },
    { id: '8_cm', name: 'N64 チョコマウンテン', cup: 'パワフルカップ', style: 'balanced', laps: 3 },
    { id: '8_cmo', name: 'Wii ココナッツモール', cup: 'パワフルカップ', style: 'balanced', laps: 3 },
    // まねきネコカップ (DLC1)
    { id: '8_tb', name: 'Tour トーキョースクランブル', cup: 'まねきネコカップ', style: 'front', laps: 3 },
    { id: '8_sr', name: 'DS キノコリッジウェイ', cup: 'まねきネコカップ', style: 'balanced', laps: 3 },
    { id: '8_sg', name: 'GBA スカイガーデン', cup: 'まねきネコカップ', style: 'chaos', laps: 3 },
    { id: '8_nh', name: 'Tour ニンニンドージョー', cup: 'まねきネコカップ', style: 'front', laps: 3 },
    // カブカップ (DLC2)
    { id: '8_nym', name: 'Tour ニューヨークドリーム', cup: 'カブカップ', style: 'front', laps: 3 },
    { id: '8_mc3', name: 'SFC マリオサーキット3', cup: 'カブカップ', style: 'bag', laps: 3 },
    { id: '8_kd', name: 'N64 カラカラさばく', cup: 'カブカップ', style: 'bag', laps: 3 },
    { id: '8_wpb', name: 'DS ワルイージピンボール', cup: 'カブカップ', style: 'front', laps: 3 },
    // プロペラカップ (DLC2)
    { id: '8_ss', name: 'Tour シドニーサンシャイン', cup: 'プロペラカップ', style: 'balanced', laps: 3 },
    { id: '8_gba_sl', name: 'GBA スノーランド', cup: 'プロペラカップ', style: 'bag', laps: 3 },
    { id: '8_mg', name: 'Wii キノコキャニオン', cup: 'プロペラカップ', style: 'bag', laps: 3 },
    { id: '8_shs', name: 'アイスビルディング', cup: 'プロペラカップ', style: 'chaos', laps: 3 },
    // ゴロいわカップ (DLC3)
    { id: '8_ll', name: 'Tour ロンドンアベニュー', cup: 'ゴロいわカップ', style: 'balanced', laps: 3 },
    { id: '8_bl', name: 'GBA テレサレイク', cup: 'ゴロいわカップ', style: 'balanced', laps: 3 },
    { id: '8_rrm', name: '3DS ロックロックマウンテン', cup: 'ゴロいわカップ', style: 'balanced', laps: 3 },
    { id: '8_mt', name: 'Wii メイプルツリーハウス', cup: 'ゴロいわカップ', style: 'balanced', laps: 3 },
    // ムーンカップ (DLC3)
    { id: '8_bbw', name: 'Tour ベルリンシュトラーセ', cup: 'ムーンカップ', style: 'balanced', laps: 3 },
    { id: '8_pg', name: 'DS ピーチガーデン', cup: 'ムーンカップ', style: 'bag', laps: 3 },
    { id: '8_mm', name: 'Tour メリーメリーマウンテン', cup: 'ムーンカップ', style: 'front', laps: 3 },
    { id: '8_3ds_rr', name: '3DS レインボーロード', cup: 'ムーンカップ', style: 'front', laps: 3, isSection: true },
    // フルーツカップ (DLC4)
    { id: '8_ad', name: 'Tour アムステルダムブルーム', cup: 'フルーツカップ', style: 'balanced', laps: 3 },
    { id: '8_rp', name: 'GBA リバーサイドパーク', cup: 'フルーツカップ', style: 'balanced', laps: 3 },
    { id: '8_dks', name: 'Wii DKスノーボードクロス', cup: 'フルーツカップ', style: 'balanced', laps: 3 },
    { id: '8_yi', name: 'ヨッシーアイランド', cup: 'フルーツカップ', style: 'balanced', laps: 3 },
    // ブーメランカップ (DLC4)
    { id: '8_br', name: 'Tour バンコクラッシュ', cup: 'ブーメランカップ', style: 'front', laps: 3 },
    { id: '8_ds_mc', name: 'DS マリオサーキット', cup: 'ブーメランカップ', style: 'bag', laps: 3 },
    { id: '8_wls', name: 'GC ワルイージスタジアム', cup: 'ブーメランカップ', style: 'balanced', laps: 3 },
    { id: '8_sp', name: 'Tour シンガポールスプラッシュ', cup: 'ブーメランカップ', style: 'front', laps: 3 },
    // ハネカップ (DLC5)
    { id: '8_ath', name: 'Tour アテネポリス', cup: 'ハネカップ', style: 'front', laps: 3 },
    { id: '8_dc', name: 'GC デイジークルーザー', cup: 'ハネカップ', style: 'balanced', laps: 3 },
    { id: '8_mh', name: 'Wii ムーンリッジ&ハイウェイ', cup: 'ハネカップ', style: 'balanced', laps: 3 },
    { id: '8_scs', name: 'シャボンロード', cup: 'ハネカップ', style: 'balanced', laps: 3 },
    // チェリーカップ (DLC5)
    { id: '8_la', name: 'Tour ロサンゼルスコースト', cup: 'チェリーカップ', style: 'balanced', laps: 3, isSection: true },
    { id: '8_sw', name: 'GBA サンセットこうや', cup: 'チェリーカップ', style: 'bag', laps: 3 },
    { id: '8_kc', name: 'Wii ノコノコみさき', cup: 'チェリーカップ', style: 'front', laps: 3 },
    { id: '8_vv', name: 'Tour バンクーバーバレー', cup: 'チェリーカップ', style: 'front', laps: 3 },
    // ドングリカップ (DLC6)
    { id: '8_ra', name: 'Tour ローマアバンティ', cup: 'ドングリカップ', style: 'front', laps: 3 },
    { id: '8_dkm', name: 'GC DKマウンテン', cup: 'ドングリカップ', style: 'balanced', laps: 3 },
    { id: '8_dci', name: 'Wii デイジーサーキット', cup: 'ドングリカップ', style: 'front', laps: 3 },
    { id: '8_ppc', name: 'Tour パックンしんでん', cup: 'ドングリカップ', style: 'balanced', laps: 3 },
    // トゲゾーカップ (DLC6)
    { id: '8_md', name: 'Tour マドリードグランデ', cup: 'トゲゾーカップ', style: 'balanced', laps: 3 },
    { id: '8_riw', name: '3DS ロゼッタプラネット', cup: 'トゲゾーカップ', style: 'balanced', laps: 3 },
    { id: '8_bc3', name: 'SFC クッパじょう3', cup: 'トゲゾーカップ', style: 'front', laps: 3 },
    { id: '8_wii_rr', name: 'Wii レインボーロード', cup: 'トゲゾーカップ', style: 'front', laps: 3 }
  ],

  items: {
    coin:         { id: 'coin',         name: 'コイン',             tag: '加速・コイン+2',   role: 'economy' },
    banana:       { id: 'banana',       name: 'バナナ',             tag: '防御・罠',         role: 'defense' },
    triple_banana:{ id: 'triple_banana',name: 'トリプルバナナ',     tag: '強防御・罠×3',    role: 'defense' },
    green_shell:  { id: 'green_shell',  name: 'ミドリこうら',       tag: '防御・スナイプ',   role: 'defense' },
    triple_green: { id: 'triple_green', name: 'トリプルミドリ',     tag: '強防御・攻撃×3',  role: 'offense' },
    red_shell:    { id: 'red_shell',    name: 'アカこうら',         tag: '防御・追尾攻撃',   role: 'offense' },
    triple_red:   { id: 'triple_red',   name: 'トリプルアカ',       tag: '強攻撃×3',        role: 'offense' },
    spiny_shell:  { id: 'spiny_shell',  name: 'トゲゾーこうら',     tag: '1位攻撃',          role: 'disrupt' },
    bob_omb:      { id: 'bob_omb',      name: 'ボムへい',           tag: '範囲爆破・防御',   role: 'offense' },
    mushroom:     { id: 'mushroom',     name: 'ダッシュキノコ',     tag: 'SC・トゲ回避可',   role: 'speed' },
    triple_shroom:{ id: 'triple_shroom',name: 'トリプルキノコ',     tag: 'SC×3・追い上げ',  role: 'speed' },
    golden_shroom:{ id: 'golden_shroom',name: 'パワフルキノコ',     tag: '連続SC・打開',     role: 'speed' },
    bullet_bill:  { id: 'bullet_bill',  name: 'キラー',             tag: '無敵打開・回避',   role: 'comeback' },
    star:         { id: 'star',         name: 'スーパースター',     tag: '無敵・サンダー回避', role: 'comeback' },
    fire_flower:  { id: 'fire_flower',  name: 'ファイアフラワー',   tag: '中位制圧',         role: 'offense' },
    boomerang:    { id: 'boomerang',    name: 'ブーメランフラワー', tag: '貫通×3・味方注意', role: 'offense' },
    piranha:      { id: 'piranha',      name: 'パックンフラワー',   tag: '加速・接近妨害',   role: 'offense' },
    blooper:      { id: 'blooper',      name: 'ゲッソー',           tag: '視界妨害',         role: 'disrupt' },
    super_horn:   { id: 'super_horn',   name: 'スーパークラクション', tag: 'トゲ破壊・全方位', role: 'defense' },
    lightning:    { id: 'lightning',    name: 'サンダー',           tag: '全体縮小・連携要', role: 'comeback' },
    boo:          { id: 'boo',          name: 'テレサ',             tag: '無敵回避・強奪',   role: 'comeback' },
    crazy_eight:  { id: 'crazy_eight',  name: 'ミラクル8',          tag: '8種複合・スター込', role: 'comeback' }
  },

  /**
   * 順位と1位からの距離感に応じたアイテム重みテーブル（MK8DXの距離制仕様を近似）
   */
  getItemPool(rank, distanceTier) {
    // distanceTier: 'front'(先頭付近) | 'close'(接戦) | 'mid'(中距離) | 'far'(大きく離れ)
    if (rank === 1) {
      return [
        ['coin', 38], ['banana', 30], ['green_shell', 22], ['super_horn', 8], ['bob_omb', 2]
      ];
    }
    if (rank === 2) {
      if (distanceTier === 'front' || distanceTier === 'close') {
        return [
          ['red_shell', 26], ['green_shell', 20], ['banana', 18], ['coin', 12],
          ['mushroom', 10], ['super_horn', 6], ['triple_banana', 4], ['bob_omb', 4]
        ];
      }
      return [
        ['mushroom', 24], ['red_shell', 22], ['triple_shroom', 12], ['green_shell', 14],
        ['banana', 10], ['triple_green', 8], ['bob_omb', 5], ['super_horn', 5]
      ];
    }
    if (rank <= 4) {
      return [
        ['red_shell', 22], ['mushroom', 20], ['green_shell', 14], ['triple_green', 10],
        ['banana', 8], ['triple_banana', 7], ['boomerang', 7], ['fire_flower', 6],
        ['bob_omb', 6], ['triple_shroom', 6], ['super_horn', 4], ['triple_red', 4]
      ];
    }
    if (rank <= 7) {
      if (distanceTier === 'far') {
        return [
          ['triple_shroom', 20], ['star', 16], ['golden_shroom', 14], ['boo', 12],
          ['triple_red', 10], ['mushroom', 10], ['boomerang', 8], ['piranha', 6],
          ['spiny_shell', 4]
        ];
      }
      return [
        ['mushroom', 18], ['triple_shroom', 16], ['red_shell', 14], ['triple_red', 10],
        ['boomerang', 10], ['fire_flower', 9], ['piranha', 8], ['bob_omb', 7],
        ['boo', 7], ['star', 6], ['blooper', 5], ['triple_green', 6]
      ];
    }
    if (rank <= 9) {
      return [
        ['triple_shroom', 20], ['star', 18], ['golden_shroom', 16], ['boo', 12],
        ['bullet_bill', 8], ['triple_red', 8], ['crazy_eight', 6], ['piranha', 6],
        ['spiny_shell', 6], ['blooper', 4]
      ];
    }
    // 10〜12位（打開ゾーン）
    return [
      ['star', 24], ['bullet_bill', 22], ['golden_shroom', 20], ['triple_shroom', 14],
      ['lightning', 9], ['crazy_eight', 6], ['boo', 5]
    ];
  }
};

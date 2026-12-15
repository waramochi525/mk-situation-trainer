/**
 * MK8DX & MKWorld 全アイテム用 カスタムSVGアイコン集
 * 視認性が高く、Canvasへの画像出力(SVG->Image)にも対応
 */
window.MKItemIcons = (function () {
  const wrap = (inner, bg1, bg2) => `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">
      <defs>
        <radialGradient id="g" cx="35%" cy="30%" r="75%">
          <stop offset="0%" stop-color="${bg1}"/>
          <stop offset="100%" stop-color="${bg2}"/>
        </radialGradient>
      </defs>
      <rect x="2" y="2" width="60" height="60" rx="14" fill="url(#g)" opacity="0.22"/>
      ${inner}
    </svg>`.trim();

  const icons = {
    coin: wrap(`
      <ellipse cx="32" cy="32" rx="16" ry="20" fill="#fbbf24" stroke="#b45309" stroke-width="3"/>
      <ellipse cx="32" cy="32" rx="10" ry="14" fill="#fde047" stroke="#d97706" stroke-width="1.5"/>
      <rect x="29" y="22" width="6" height="20" rx="2.5" fill="#b45309"/>
    `, '#fef08a', '#f59e0b'),

    coin_shell: wrap(`
      <ellipse cx="32" cy="35" rx="19" ry="15" fill="#f59e0b" stroke="#92400e" stroke-width="3"/>
      <path d="M16 35 Q32 14 48 35" fill="#fde047" stroke="#92400e" stroke-width="2.5"/>
      <path d="M14 38 Q32 45 50 38" fill="none" stroke="#fef9c3" stroke-width="4" stroke-linecap="round"/>
      <circle cx="24" cy="24" r="3" fill="#fef08a"/>
      <circle cx="40" cy="24" r="3" fill="#fef08a"/>
      <circle cx="32" cy="18" r="3.5" fill="#fef9c3"/>
    `, '#fef08a', '#d97706'),

    question_blk: wrap(`
      <rect x="13" y="13" width="38" height="38" rx="6" fill="#f59e0b" stroke="#92400e" stroke-width="3"/>
      <rect x="17" y="17" width="30" height="30" rx="3" fill="#fbbf24"/>
      <circle cx="19" cy="19" r="1.8" fill="#92400e"/><circle cx="45" cy="19" r="1.8" fill="#92400e"/>
      <circle cx="19" cy="45" r="1.8" fill="#92400e"/><circle cx="45" cy="45" r="1.8" fill="#92400e"/>
      <text x="32" y="42" text-anchor="middle" font-family="sans-serif" font-weight="900" font-size="28" fill="#fffbeb" stroke="#92400e" stroke-width="1.5">?</text>
    `, '#fde68a', '#d97706'),

    banana: wrap(`
      <path d="M22 46 C18 32, 26 18, 36 14 C38 22, 46 34, 48 44 C40 42, 30 48, 22 46 Z" fill="#facc15" stroke="#a16207" stroke-width="3" stroke-linejoin="round"/>
      <path d="M35 14 L38 10" stroke="#713f12" stroke-width="4" stroke-linecap="round"/>
      <circle cx="30" cy="31" r="2" fill="#1e293b"/><circle cx="37" cy="31" r="2" fill="#1e293b"/>
    `, '#fef08a', '#eab308'),

    triple_banana: wrap(`
      <g transform="translate(-10,4) scale(0.72)"><path d="M22 46 C18 32, 26 18, 36 14 C38 22, 46 34, 48 44 C40 42, 30 48, 22 46 Z" fill="#facc15" stroke="#a16207" stroke-width="3.5"/></g>
      <g transform="translate(20,4) scale(0.72)"><path d="M22 46 C18 32, 26 18, 36 14 C38 22, 46 34, 48 44 C40 42, 30 48, 22 46 Z" fill="#facc15" stroke="#a16207" stroke-width="3.5"/></g>
      <g transform="translate(5,12) scale(0.78)"><path d="M22 46 C18 32, 26 18, 36 14 C38 22, 46 34, 48 44 C40 42, 30 48, 22 46 Z" fill="#fde047" stroke="#a16207" stroke-width="3.5"/></g>
      <circle cx="51" cy="14" r="9" fill="#0f172a"/><text x="51" y="18" text-anchor="middle" font-family="sans-serif" font-weight="800" font-size="11" fill="#fde047">×3</text>
    `, '#fef08a', '#ca8a04'),

    green_shell: wrap(`
      <ellipse cx="32" cy="36" rx="19" ry="15" fill="#22c55e" stroke="#14532d" stroke-width="3"/>
      <path d="M16 34 Q32 14 48 34" fill="#4ade80" stroke="#14532d" stroke-width="2.5"/>
      <polygon points="32,22 25,31 32,38 39,31" fill="#16a34a" stroke="#14532d" stroke-width="2"/>
      <path d="M14 40 Q32 47 50 40" fill="none" stroke="#f8fafc" stroke-width="4.5" stroke-linecap="round"/>
    `, '#86efac', '#16a34a'),

    triple_green: wrap(`
      <g transform="translate(-8,-2) scale(0.66)"><ellipse cx="32" cy="36" rx="19" ry="15" fill="#22c55e" stroke="#14532d" stroke-width="3.5"/><path d="M14 40 Q32 47 50 40" fill="none" stroke="#f8fafc" stroke-width="5"/></g>
      <g transform="translate(22,-2) scale(0.66)"><ellipse cx="32" cy="36" rx="19" ry="15" fill="#22c55e" stroke="#14532d" stroke-width="3.5"/><path d="M14 40 Q32 47 50 40" fill="none" stroke="#f8fafc" stroke-width="5"/></g>
      <g transform="translate(7,14) scale(0.72)"><ellipse cx="32" cy="36" rx="19" ry="15" fill="#4ade80" stroke="#14532d" stroke-width="3.5"/><path d="M14 40 Q32 47 50 40" fill="none" stroke="#f8fafc" stroke-width="5"/></g>
      <circle cx="51" cy="14" r="9" fill="#0f172a"/><text x="51" y="18" text-anchor="middle" font-family="sans-serif" font-weight="800" font-size="11" fill="#4ade80">×3</text>
    `, '#86efac', '#15803d'),

    red_shell: wrap(`
      <ellipse cx="32" cy="36" rx="19" ry="15" fill="#ef4444" stroke="#7f1d1d" stroke-width="3"/>
      <path d="M16 34 Q32 14 48 34" fill="#f87171" stroke="#7f1d1d" stroke-width="2.5"/>
      <polygon points="32,22 25,31 32,38 39,31" fill="#dc2626" stroke="#7f1d1d" stroke-width="2"/>
      <path d="M14 40 Q32 47 50 40" fill="none" stroke="#f8fafc" stroke-width="4.5" stroke-linecap="round"/>
    `, '#fca5a5', '#dc2626'),

    triple_red: wrap(`
      <g transform="translate(-8,-2) scale(0.66)"><ellipse cx="32" cy="36" rx="19" ry="15" fill="#ef4444" stroke="#7f1d1d" stroke-width="3.5"/><path d="M14 40 Q32 47 50 40" fill="none" stroke="#f8fafc" stroke-width="5"/></g>
      <g transform="translate(22,-2) scale(0.66)"><ellipse cx="32" cy="36" rx="19" ry="15" fill="#ef4444" stroke="#7f1d1d" stroke-width="3.5"/><path d="M14 40 Q32 47 50 40" fill="none" stroke="#f8fafc" stroke-width="5"/></g>
      <g transform="translate(7,14) scale(0.72)"><ellipse cx="32" cy="36" rx="19" ry="15" fill="#f87171" stroke="#7f1d1d" stroke-width="3.5"/><path d="M14 40 Q32 47 50 40" fill="none" stroke="#f8fafc" stroke-width="5"/></g>
      <circle cx="51" cy="14" r="9" fill="#0f172a"/><text x="51" y="18" text-anchor="middle" font-family="sans-serif" font-weight="800" font-size="11" fill="#f87171">×3</text>
    `, '#fca5a5', '#b91c1c'),

    spiny_shell: wrap(`
      <ellipse cx="32" cy="37" rx="19" ry="14" fill="#2563eb" stroke="#1e3a8a" stroke-width="3"/>
      <polygon points="32,12 27,24 37,24" fill="#f8fafc" stroke="#1e3a8a" stroke-width="2"/>
      <polygon points="16,22 22,30 14,32" fill="#f8fafc" stroke="#1e3a8a" stroke-width="2"/>
      <polygon points="48,22 42,30 50,32" fill="#f8fafc" stroke="#1e3a8a" stroke-width="2"/>
      <path d="M14 42 Q32 49 50 42" fill="none" stroke="#f8fafc" stroke-width="4" stroke-linecap="round"/>
    `, '#93c5fd', '#1d4ed8'),

    bob_omb: wrap(`
      <circle cx="31" cy="37" r="15" fill="#1e293b" stroke="#0f172a" stroke-width="3"/>
      <rect x="26" y="18" width="10" height="6" rx="2" fill="#64748b"/>
      <path d="M31 18 Q36 10 44 13" fill="none" stroke="#cbd5e1" stroke-width="3" stroke-linecap="round"/>
      <circle cx="46" cy="13" r="4.5" fill="#f97316"/>
      <circle cx="46" cy="13" r="2" fill="#fef08a"/>
      <ellipse cx="26" cy="36" rx="2.5" ry="4.5" fill="#f8fafc"/>
      <ellipse cx="35" cy="36" rx="2.5" ry="4.5" fill="#f8fafc"/>
      <ellipse cx="23" cy="51" rx="6" ry="3.5" fill="#f59e0b"/>
      <ellipse cx="39" cy="51" rx="6" ry="3.5" fill="#f59e0b"/>
    `, '#94a3b8', '#334155'),

    mushroom: wrap(`
      <path d="M14 35 C14 17, 50 17, 50 35 Z" fill="#ef4444" stroke="#7f1d1d" stroke-width="3"/>
      <circle cx="32" cy="24" r="5.5" fill="#fff"/>
      <circle cx="20" cy="30" r="3.5" fill="#fff"/>
      <circle cx="44" cy="30" r="3.5" fill="#fff"/>
      <rect x="22" y="34" width="20" height="16" rx="6" fill="#fef3c7" stroke="#92400e" stroke-width="2.5"/>
      <line x1="28" y1="39" x2="28" y2="44" stroke="#1e293b" stroke-width="2.5" stroke-linecap="round"/>
      <line x1="36" y1="39" x2="36" y2="44" stroke="#1e293b" stroke-width="2.5" stroke-linecap="round"/>
    `, '#fecaca', '#ef4444'),

    triple_shroom: wrap(`
      <g transform="translate(-8,-3) scale(0.68)"><path d="M14 35 C14 17, 50 17, 50 35 Z" fill="#ef4444" stroke="#7f1d1d" stroke-width="3.5"/><circle cx="32" cy="24" r="5" fill="#fff"/><rect x="22" y="34" width="20" height="14" rx="5" fill="#fef3c7" stroke="#92400e" stroke-width="2.5"/></g>
      <g transform="translate(20,-3) scale(0.68)"><path d="M14 35 C14 17, 50 17, 50 35 Z" fill="#ef4444" stroke="#7f1d1d" stroke-width="3.5"/><circle cx="32" cy="24" r="5" fill="#fff"/><rect x="22" y="34" width="20" height="14" rx="5" fill="#fef3c7" stroke="#92400e" stroke-width="2.5"/></g>
      <g transform="translate(6,13) scale(0.74)"><path d="M14 35 C14 17, 50 17, 50 35 Z" fill="#f87171" stroke="#7f1d1d" stroke-width="3.5"/><circle cx="32" cy="24" r="5" fill="#fff"/><rect x="22" y="34" width="20" height="14" rx="5" fill="#fef3c7" stroke="#92400e" stroke-width="2.5"/></g>
      <circle cx="51" cy="14" r="9" fill="#0f172a"/><text x="51" y="18" text-anchor="middle" font-family="sans-serif" font-weight="800" font-size="11" fill="#fca5a5">×3</text>
    `, '#fecaca', '#dc2626'),

    golden_shroom: wrap(`
      <polygon points="24,18 27,10 32,16 37,10 40,18" fill="#fef08a" stroke="#a16207" stroke-width="2"/>
      <path d="M14 37 C14 19, 50 19, 50 37 Z" fill="#f59e0b" stroke="#92400e" stroke-width="3"/>
      <circle cx="32" cy="27" r="5.5" fill="#fef9c3"/>
      <circle cx="20" cy="32" r="3" fill="#fef9c3"/>
      <circle cx="44" cy="32" r="3" fill="#fef9c3"/>
      <rect x="22" y="36" width="20" height="15" rx="6" fill="#fef08a" stroke="#92400e" stroke-width="2.5"/>
      <line x1="28" y1="41" x2="28" y2="45" stroke="#1e293b" stroke-width="2.5" stroke-linecap="round"/>
      <line x1="36" y1="41" x2="36" y2="45" stroke="#1e293b" stroke-width="2.5" stroke-linecap="round"/>
    `, '#fef08a', '#d97706'),

    mega_shroom: wrap(`
      <path d="M10 37 C10 12, 54 12, 54 37 Z" fill="#f97316" stroke="#7c2d12" stroke-width="3"/>
      <circle cx="32" cy="23" r="6.5" fill="#dc2626"/>
      <circle cx="18" cy="30" r="4" fill="#dc2626"/>
      <circle cx="46" cy="30" r="4" fill="#dc2626"/>
      <rect x="19" y="36" width="26" height="17" rx="7" fill="#fef3c7" stroke="#92400e" stroke-width="2.5"/>
      <line x1="27" y1="41" x2="27" y2="47" stroke="#1e293b" stroke-width="3" stroke-linecap="round"/>
      <line x1="37" y1="41" x2="37" y2="47" stroke="#1e293b" stroke-width="3" stroke-linecap="round"/>
    `, '#fed7aa', '#ea580c'),

    bullet_bill: wrap(`
      <path d="M12 32 C12 21, 22 18, 36 18 L50 18 L50 46 L36 46 C22 46, 12 43, 12 32 Z" fill="#1e293b" stroke="#0f172a" stroke-width="3"/>
      <path d="M50 20 L55 23 L55 41 L50 44 Z" fill="#475569"/>
      <path d="M21 27 L31 30 L22 33 Z" fill="#f8fafc"/>
      <circle cx="24" cy="30" r="1.8" fill="#0f172a"/>
      <path d="M35 37 C40 37, 45 36, 46 39 C47 42, 40 43, 35 41 Z" fill="#f8fafc" stroke="#0f172a" stroke-width="1.5"/>
    `, '#94a3b8', '#1e293b'),

    star: wrap(`
      <polygon points="32,9 38.5,23 54,25 42.5,35.5 45.5,51 32,43.5 18.5,51 21.5,35.5 10,25 25.5,23" fill="#facc15" stroke="#b45309" stroke-width="3" stroke-linejoin="round"/>
      <line x1="27.5" y1="27" x2="27.5" y2="35" stroke="#1e293b" stroke-width="3" stroke-linecap="round"/>
      <line x1="36.5" y1="27" x2="36.5" y2="35" stroke="#1e293b" stroke-width="3" stroke-linecap="round"/>
    `, '#fef08a', '#eab308'),

    fire_flower: wrap(`
      <ellipse cx="32" cy="26" rx="18" ry="13" fill="#ef4444" stroke="#991b1b" stroke-width="2.5"/>
      <ellipse cx="32" cy="26" rx="12" ry="8.5" fill="#f97316"/>
      <ellipse cx="32" cy="26" rx="7" ry="5" fill="#fef08a"/>
      <line x1="29" y1="24" x2="29" y2="28" stroke="#1e293b" stroke-width="2" stroke-linecap="round"/>
      <line x1="35" y1="24" x2="35" y2="28" stroke="#1e293b" stroke-width="2" stroke-linecap="round"/>
      <path d="M32 39 L32 54" stroke="#16a34a" stroke-width="4" stroke-linecap="round"/>
      <ellipse cx="23" cy="48" rx="7" ry="4" transform="rotate(-20 23 48)" fill="#22c55e" stroke="#14532d" stroke-width="2"/>
      <ellipse cx="41" cy="48" rx="7" ry="4" transform="rotate(20 41 48)" fill="#22c55e" stroke="#14532d" stroke-width="2"/>
    `, '#fed7aa', '#ef4444'),

    ice_flower: wrap(`
      <ellipse cx="32" cy="26" rx="18" ry="13" fill="#38bdf8" stroke="#0369a1" stroke-width="2.5"/>
      <ellipse cx="32" cy="26" rx="12" ry="8.5" fill="#7dd3fc"/>
      <ellipse cx="32" cy="26" rx="7" ry="5" fill="#f0f9ff"/>
      <line x1="29" y1="24" x2="29" y2="28" stroke="#0c4a6e" stroke-width="2" stroke-linecap="round"/>
      <line x1="35" y1="24" x2="35" y2="28" stroke="#0c4a6e" stroke-width="2" stroke-linecap="round"/>
      <path d="M32 39 L32 54" stroke="#0284c7" stroke-width="4" stroke-linecap="round"/>
      <ellipse cx="23" cy="48" rx="7" ry="4" transform="rotate(-20 23 48)" fill="#38bdf8" stroke="#0369a1" stroke-width="2"/>
      <ellipse cx="41" cy="48" rx="7" ry="4" transform="rotate(20 41 48)" fill="#38bdf8" stroke="#0369a1" stroke-width="2"/>
    `, '#bae6fd', '#0284c7'),

    boomerang: wrap(`
      <path d="M16 20 C28 12, 46 20, 48 48 C39 48, 36 33, 28 29 C22 26, 16 27, 16 20 Z" fill="#38bdf8" stroke="#0369a1" stroke-width="3" stroke-linejoin="round"/>
      <path d="M22 21 C29 19, 36 24, 40 33" fill="none" stroke="#f8fafc" stroke-width="3.5" stroke-linecap="round"/>
    `, '#bae6fd', '#0284c7'),

    hammer: wrap(`
      <rect x="29" y="24" width="7" height="30" rx="3" fill="#d97706" stroke="#78350f" stroke-width="2.5" transform="rotate(25 32 39)"/>
      <rect x="16" y="13" width="28" height="16" rx="4" fill="#334155" stroke="#0f172a" stroke-width="3" transform="rotate(25 30 21)"/>
      <line x1="20" y1="17" x2="40" y2="26" stroke="#94a3b8" stroke-width="2.5" stroke-linecap="round"/>
    `, '#cbd5e1', '#475569'),

    feather: wrap(`
      <path d="M18 48 C18 28, 34 12, 48 12 C48 26, 36 44, 18 48 Z" fill="#f8fafc" stroke="#475569" stroke-width="2.5"/>
      <path d="M15 51 L43 17" stroke="#94a3b8" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M27 33 L36 33" stroke="#cbd5e1" stroke-width="2"/>
      <path d="M33 25 L41 25" stroke="#cbd5e1" stroke-width="2"/>
    `, '#e0f2fe', '#64748b'),

    kamek: wrap(`
      <polygon points="32,10 14,34 50,34" fill="#2563eb" stroke="#1e3a8a" stroke-width="2.5" stroke-linejoin="round"/>
      <ellipse cx="32" cy="34" rx="21" ry="5" fill="#1d4ed8" stroke="#1e3a8a" stroke-width="2"/>
      <circle cx="25" cy="43" r="6" fill="#fef08a" stroke="#1e293b" stroke-width="2.5"/>
      <circle cx="39" cy="43" r="6" fill="#fef08a" stroke="#1e293b" stroke-width="2.5"/>
      <circle cx="25" cy="43" r="2" fill="#0f172a"/><circle cx="39" cy="43" r="2" fill="#0f172a"/>
      <line x1="31" y1="43" x2="33" y2="43" stroke="#1e293b" stroke-width="2.5"/>
    `, '#93c5fd', '#4f46e5'),

    piranha: wrap(`
      <circle cx="32" cy="26" r="14" fill="#dc2626" stroke="#7f1d1d" stroke-width="2.5"/>
      <circle cx="25" cy="21" r="3" fill="#fff"/><circle cx="39" cy="20" r="2.5" fill="#fff"/><circle cx="32" cy="31" r="2.5" fill="#fff"/>
      <path d="M24 14 L32 23 L40 14" fill="#f8fafc" stroke="#7f1d1d" stroke-width="2"/>
      <rect x="24" y="40" width="16" height="13" rx="2" fill="#22c55e" stroke="#14532d" stroke-width="2.5"/>
      <rect x="21" y="38" width="22" height="5" rx="1.5" fill="#4ade80" stroke="#14532d" stroke-width="2"/>
    `, '#fca5a5', '#16a34a'),

    blooper: wrap(`
      <path d="M32 12 L48 34 L39 36 L43 50 L35 43 L32 52 L29 43 L21 50 L25 36 L16 34 Z" fill="#f8fafc" stroke="#334155" stroke-width="2.5" stroke-linejoin="round"/>
      <rect x="23" y="27" width="18" height="7" rx="3.5" fill="#0f172a"/>
      <circle cx="28" cy="30.5" r="2" fill="#f8fafc"/><circle cx="36" cy="30.5" r="2" fill="#f8fafc"/>
    `, '#e2e8f0', '#475569'),

    super_horn: wrap(`
      <path d="M18 39 L26 23 L48 16 L44 48 L22 41 Z" fill="#ef4444" stroke="#7f1d1d" stroke-width="2.5" stroke-linejoin="round"/>
      <ellipse cx="46" cy="32" rx="6" ry="15" fill="#fbbf24" stroke="#7f1d1d" stroke-width="2.5"/>
      <path d="M54 22 Q59 32 54 42" fill="none" stroke="#f59e0b" stroke-width="3" stroke-linecap="round"/>
    `, '#fecaca', '#dc2626'),

    lightning: wrap(`
      <polygon points="36,8 17,34 31,34 25,56 48,28 34,28" fill="#facc15" stroke="#a16207" stroke-width="3" stroke-linejoin="round"/>
    `, '#fef08a', '#eab308'),

    boo: wrap(`
      <circle cx="32" cy="34" r="18" fill="#f8fafc" stroke="#64748b" stroke-width="2.5"/>
      <circle cx="25" cy="29" r="2.8" fill="#0f172a"/><circle cx="39" cy="29" r="2.8" fill="#0f172a"/>
      <path d="M23 36 Q32 45 41 36 Z" fill="#ef4444" stroke="#7f1d1d" stroke-width="1.8"/>
      <rect x="26" y="36" width="3" height="3" fill="#fff"/><rect x="35" y="36" width="3" height="3" fill="#fff"/>
    `, '#f1f5f9', '#94a3b8'),

    crazy_eight: wrap(`
      <circle cx="32" cy="32" r="18" fill="none" stroke="#818cf8" stroke-width="3" stroke-dasharray="6 4"/>
      <circle cx="32" cy="14" r="5" fill="#facc15"/><circle cx="48" cy="23" r="5" fill="#ef4444"/>
      <circle cx="48" cy="41" r="5" fill="#22c55e"/><circle cx="32" cy="50" r="5" fill="#1e293b"/>
      <circle cx="16" cy="41" r="5" fill="#fbbf24"/><circle cx="16" cy="23" r="5" fill="#f8fafc"/>
      <text x="32" y="38" text-anchor="middle" font-family="sans-serif" font-weight="900" font-size="20" fill="#4f46e5">8</text>
    `, '#c7d2fe', '#6366f1')
  };

  function getSvg(itemId) {
    return icons[itemId] || icons.coin;
  }

  return { getSvg };
})();

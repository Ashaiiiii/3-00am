/* ==========================================================================
   《意識之途：無盡命運》 — 統一暗金線性 SVG 圖示庫
   全面取代缺字方框（✦ / ∞ / ♾️）與彩色 Emoji，維持暗黑奇幻質感
   ========================================================================== */

const ICON_PATHS = {
  // 取代缺字元 ✦ / ∞
  spark: `<path d="M12 2.5 14.3 9.7 21.5 12 14.3 14.3 12 21.5 9.7 14.3 2.5 12 9.7 9.7Z"/>`,
  infinity: `<path d="M18.178 8c5.096 0 5.096 8 0 8-5.095 0-7.133-8-12.739-8-4.585 0-4.585 8 0 8 5.606 0 7.644-8 12.74-8Z"/>`,

  // 導覽與控制
  back: `<polyline points="15 18 9 12 15 6"/>`,
  settings: `<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.08a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.08a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"/>`,
  medal: `<circle cx="12" cy="14" r="6"/><path d="M8.5 8.5 6 3h12l-2.5 5.5"/><path d="m12 11.2.9 1.8 2 .3-1.45 1.4.34 2-1.79-.95-1.79.95.34-2L9.1 13.3l2-.3Z"/>`,
  scroll: `<path d="M19 4H7a2 2 0 0 0-2 2v12"/><path d="M5 18a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V6a2 2 0 0 1 2-2"/><path d="M9 9h6"/><path d="M9 13h5"/>`,
  trophy: `<path d="M6 9H4a2 2 0 0 1 0-4h2"/><path d="M18 9h2a2 2 0 0 0 0-4h-2"/><path d="M6 4h12v5a6 6 0 0 1-12 0V4Z"/><path d="M12 15v4"/><path d="M8 21h8"/>`,
  compass: `<circle cx="12" cy="12" r="9"/><polygon points="15.8 8.2 13.7 13.7 8.2 15.8 10.3 10.3 15.8 8.2"/>`,
  dice: `<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r="1" fill="currentColor" stroke="none"/><circle cx="15" cy="9" r="1" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="9" cy="15" r="1" fill="currentColor" stroke="none"/><circle cx="15" cy="15" r="1" fill="currentColor" stroke="none"/>`,
  cloud: `<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>`,
  copy: `<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>`,
  plus: `<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>`,
  refresh: `<polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>`,
  lock: `<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>`,
  close: `<line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/>`,
  reset: `<polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/>`,
  soundOn: `<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>`,
  soundOff: `<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/>`,
  reunion: `<circle cx="9" cy="8" r="3"/><circle cx="16.5" cy="9" r="2.5"/><path d="M3.5 19c.6-3.2 2.9-5 5.5-5s4.9 1.8 5.5 5"/><path d="M14.5 15c2.2.2 4.1 1.7 5 4"/>`,
  trump: `<polygon points="12 2 15 9 22 9.8 16.7 14.6 18.2 21.5 12 17.8 5.8 21.5 7.3 14.6 2 9.8 9 9 12 2"/>`,
  rank1: `<circle cx="12" cy="14" r="6"/><path d="M8 8.5 6 3h12l-2 5.5"/><path d="M12 11v6M10.5 12.5 12 11"/>`,
  rank2: `<circle cx="12" cy="14" r="6"/><path d="M8 8.5 6 3h12l-2 5.5"/><path d="M10.5 12.2c0-.9.7-1.4 1.5-1.4s1.5.5 1.5 1.3c0 1.4-3 2.1-3 3.9h3"/>`,
  rank3: `<circle cx="12" cy="14" r="6"/><path d="M8 8.5 6 3h12l-2 5.5"/><path d="M10.5 11.4h3l-1.5 2c1.1 0 1.7.7 1.7 1.6s-.8 1.5-1.8 1.5c-.7 0-1.2-.2-1.5-.6"/>`,

  // 奇幻紋章圖示（起點、稱號、結局、印記共用）
  crown: `<path d="M3 18h18l-2-10-4.5 4L12 6l-2.5 6L5 8Z"/><line x1="4" y1="21" x2="20" y2="21"/>`,
  sword: `<path d="m14.5 4.5 5 5-9.5 9.5H5v-5Z"/><path d="m12 7 5 5"/><path d="m4 20 3.5-3.5"/>`,
  blade: `<path d="M19 3 9 13"/><path d="m19 3-3 1-8 8 2 2 8-8 1-3Z"/><path d="m7 11 6 6"/><path d="m4 20 4-4"/>`,
  shield: `<path d="M12 3 5 6v6c0 4.6 3.1 7.9 7 9 3.9-1.1 7-4.4 7-9V6Z"/>`,
  skull: `<path d="M12 3a7 7 0 0 0-7 7c0 2.7 1.3 4.8 3 6v3h8v-3c1.7-1.2 3-3.3 3-6a7 7 0 0 0-7-7Z"/><circle cx="9.5" cy="11" r="1.2" fill="currentColor" stroke="none"/><circle cx="14.5" cy="11" r="1.2" fill="currentColor" stroke="none"/><line x1="10" y1="19" x2="10" y2="16.5"/><line x1="14" y1="19" x2="14" y2="16.5"/>`,
  eye: `<path d="M2 12s3.8-6.5 10-6.5S22 12 22 12s-3.8 6.5-10 6.5S2 12 2 12Z"/><circle cx="12" cy="12" r="2.8"/>`,
  hourglass: `<path d="M6 3h12"/><path d="M6 21h12"/><path d="M7 3c0 4.5 5 5.5 5 9s-5 4.5-5 9"/><path d="M17 3c0 4.5-5 5.5-5 9s5 4.5 5 9"/>`,
  flame: `<path d="M12 22c4 0 7-3 7-7 0-4.2-3.5-6.7-5-11-1.5 2-2.2 3.8-2.5 5.5-1.2-1-2-2.2-2.2-3.5C6.8 8.6 5 11.4 5 15c0 4 3 7 7 7Z"/>`,
  tower: `<path d="M8 21V9l4-5 4 5v12"/><path d="M6 21h12"/><path d="M10 13h4"/><path d="M10 17h4"/>`,
  dragon: `<path d="M4 16c1.5-5 5.5-9 10-9 2.2 0 4 .8 6 2-2 1-3 2-3 4 0 3.2-2.5 6-6.5 6-2 0-4-.8-6.5-3Z"/><path d="m14 7 1-3 2 2"/><circle cx="15" cy="11" r=".9" fill="currentColor" stroke="none"/>`,
  tree: `<path d="M12 21v-7"/><path d="M12 4 6 12h12Z"/><path d="M12 8.5 5 16h14Z"/>`,
  mirror: `<ellipse cx="12" cy="11" rx="6" ry="8"/><path d="M9 21h6"/><path d="m9.5 8 5 5"/>`,
  potion: `<path d="M9 3h6"/><path d="M10 3v5l-4.5 8.2A3 3 0 0 0 8.1 20.5h7.8a3 3 0 0 0 2.6-4.3L14 8V3"/><line x1="8" y1="15" x2="16" y2="15"/>`,
  anchor: `<circle cx="12" cy="5.5" r="2"/><line x1="12" y1="7.5" x2="12" y2="21"/><path d="M5 13c0 4.5 3.1 8 7 8s7-3.5 7-8"/><line x1="8" y1="11" x2="16" y2="11"/>`,
  pillar: `<path d="M4 20h16"/><path d="M6 8h12"/><path d="M3 8l9-5 9 5"/><path d="M8 8v12"/><path d="M12 8v12"/><path d="M16 8v12"/>`,
  sun: `<circle cx="12" cy="12" r="4"/><path d="M12 2v2.5M12 19.5V22M4.93 4.93l1.77 1.77M17.3 17.3l1.77 1.77M2 12h2.5M19.5 12H22M4.93 19.07l1.77-1.77M17.3 6.7l1.77-1.77"/>`,
  leaf: `<path d="M5 20c0-8 5-14 14-14 0 9-6 14-14 14Z"/><path d="M5 20 14 11"/>`,
  star: `<polygon points="12 3 14.8 8.7 21 9.6 16.5 14 17.6 20.2 12 17.2 6.4 20.2 7.5 14 3 9.6 9.2 8.7 12 3"/>`,
  moon: `<path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z"/>`,
  bolt: `<polygon points="13 2 4 14 11 14 10 22 20 10 13 10 13 2"/>`,
  book: `<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22.5Z"/><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>`,
  heartbreak: `<path d="M12 20.5s-7.5-4.7-9-9.7A5.2 5.2 0 0 1 12 6.8a5.2 5.2 0 0 1 9 4c-1.5 5-9 9.7-9 9.7Z"/><path d="m12 6.8-1.6 4.4 2.8 1.5-2 4.3"/>`,
  abyss: `<circle cx="12" cy="12" r="9"/><path d="M12 12c2.5 0 4.5-1.6 4.5-3.6S14.5 4.8 12 4.8 7 7 7 11c0 4.5 3.2 8 7.5 8"/>`,
  feather: `<path d="M20.2 4.2c-3.8-.3-8.4 2.3-11.3 6.2L4 20l9.6-4.9c3.9-2.9 6.5-7.5 6.6-10.9Z"/><path d="M4 20 14 10"/>`,
  sprout: `<path d="M12 21v-8"/><path d="M12 13C12 8.5 8.5 5 4 5c0 4.5 3.5 8 8 8Z"/><path d="M12 11c0-3.5 2.8-6.5 7-6.5 0 3.7-2.8 6.5-7 6.5Z"/>`,
  clock: `<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/>`,
  web: `<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><line x1="12" y1="3" x2="12" y2="21"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="5.6" y1="5.6" x2="18.4" y2="18.4"/><line x1="18.4" y1="5.6" x2="5.6" y2="18.4"/>`,
  candle: `<rect x="9" y="10" width="6" height="11" rx="1"/><path d="M12 3c1.5 2 2 3.2 2 4.2a2 2 0 1 1-4 0C10 6.2 10.5 5 12 3Z"/><line x1="7" y1="21" x2="17" y2="21"/>`,
  horns: `<path d="M5 6c0 4 2.5 6.5 7 6.5S19 10 19 6"/><path d="M7 12.2 12 20l5-7.8"/><path d="M9.5 11.5h5"/>`,
  target: `<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none"/>`,
  wolf: `<path d="M4 10 6 4l4 4h4l4-4 2 6-3 7-5 4-5-4Z"/><circle cx="9.5" cy="12" r=".9" fill="currentColor" stroke="none"/><circle cx="14.5" cy="12" r=".9" fill="currentColor" stroke="none"/>`,
  drop: `<path d="M12 3s6 6.8 6 11a6 6 0 1 1-12 0c0-4.2 6-11 6-11Z"/>`,
  galaxy: `<circle cx="12" cy="12" r="2.2"/><ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(-24 12 12)"/><ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(24 12 12)"/>`,
  burst: `<path d="M12 2v5M12 17v5M2 12h5M17 12h5M5 5l3.5 3.5M15.5 15.5 19 19M19 5l-3.5 3.5M8.5 15.5 5 19"/><circle cx="12" cy="12" r="2.6"/>`,

  // 6 大意識起點對應別名
  origin_exiled_throne: `<path d="M3 18h18l-2-10-4.5 4L12 6l-2.5 6L5 8Z"/><line x1="4" y1="21" x2="20" y2="21"/>`,
  origin_wasteland_wanderer: `<circle cx="12" cy="12" r="9"/><polygon points="15.8 8.2 13.7 13.7 8.2 15.8 10.3 10.3 15.8 8.2"/>`,
  origin_forbidden_apprentice: `<path d="M19 4H7a2 2 0 0 0-2 2v12"/><path d="M5 18a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V6a2 2 0 0 1 2-2"/><path d="M9 9h6"/><path d="M9 13h5"/>`,
  origin_abyss_gambler: `<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r="1" fill="currentColor" stroke="none"/><circle cx="15" cy="9" r="1" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="9" cy="15" r="1" fill="currentColor" stroke="none"/><circle cx="15" cy="15" r="1" fill="currentColor" stroke="none"/>`,
  origin_astral_phantom: `<path d="M12 2.5 14.3 9.7 21.5 12 14.3 14.3 12 21.5 9.7 14.3 2.5 12 9.7 9.7Z"/>`,
  origin_dream_weaver: `<path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z"/>`
};

const TITLE_ICON_MAP = {
  T01: "sprout",
  T02: "clock",
  T03: "infinity",
  T04: "web",
  T05: "skull",
  T06: "eye",
  T07: "crown",
  T08: "drop",
  T09: "blade",
  T10: "tower",
  T11: "sword",
  T12: "wolf",
  T13: "potion",
  T14: "scroll",
  T15: "dice",
  T16: "bolt",
  T17: "horns",
  T18: "anchor",
  T19: "infinity",
  T20: "target",
  T21: "hourglass",
  T22: "refresh",
  T23: "dragon",
  T24: "tree",
  T25: "abyss",
  T26: "candle",
  T27: "flame",
  T28: "galaxy",
  T29: "mirror",
  T30: "potion"
};

const ENDING_ICON_MAP = {
  E01: "sun",
  E02: "leaf",
  E03: "blade",
  E04: "crown",
  E05: "drop",
  E06: "flame",
  E07: "tower",
  E08: "heartbreak",
  E09: "abyss",
  E10: "sword",
  E11: "hourglass",
  E12: "star",
  E13: "pillar",
  E14: "horns",
  E15: "bolt",
  E16: "galaxy",
  E17: "infinity",
  E18: "candle",
  E19: "burst",
  E20: "book",
  E21: "flame",
  E22: "galaxy"
};

const IMPRINT_ICON_MAP = {
  killed_demon: "blade",
  cheated_demon: "dice",
  golden_king: "pillar",
  tyrant_overthrown: "flame",
  was_immortal: "infinity",
  killed_by_godslayer: "sword",
  saved_dragon: "dragon",
  spark_legacy: "candle",
  devoured_mirror: "mirror",
  betrayed_shadow: "blade",
  time_looped: "hourglass",
  demon_debt_claimed: "drop"
};

export function svgIcon(name, size = 16, extraClass = "") {
  const inner = ICON_PATHS[name] || ICON_PATHS.spark;
  const cls = extraClass ? `ui-svg icon-svg ${extraClass}` : "ui-svg icon-svg";
  return `<svg class="${cls}" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
}

export function getOriginIcon(originId, size = 22, extraClass = "") {
  return svgIcon(`origin_${originId}`, size, extraClass);
}

export function getTitleIcon(titleId, size = 16, extraClass = "icon-gold") {
  return svgIcon(TITLE_ICON_MAP[titleId] || "medal", size, extraClass);
}

export function getEndingIcon(endingId, size = 20, extraClass = "icon-gold") {
  return svgIcon(ENDING_ICON_MAP[endingId] || "spark", size, extraClass);
}

export function getImprintIcon(imprintId, size = 16, extraClass = "icon-gold") {
  return svgIcon(IMPRINT_ICON_MAP[imprintId] || "spark", size, extraClass);
}

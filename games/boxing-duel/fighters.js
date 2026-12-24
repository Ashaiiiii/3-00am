/* ==========================================================================
   《拳擊手大對決》 — 港漫粗線條 SVG 拳手、招式圖示、AI 頭像、觀眾人海與道具
   window.BoxingFighters
   ========================================================================== */
(function () {
  "use strict";

  const INK = "#090807";

  const PALETTES = {
    p1: {
      primary: "#1d6fe8",
      dark: "#0f3c85",
      light: "#5aa0ff",
      trim: "#f5efe6",
      skin: "#f3be8d",
      skinShadow: "#d49663",
      boot: "#1454b8",
      shield: "#4fa3ff"
    },
    p2: {
      primary: "#e12d2d",
      dark: "#7f1414",
      light: "#ff6666",
      trim: "#f5efe6",
      skin: "#ebb282",
      skinShadow: "#c98b5b",
      boot: "#b91c1c",
      shield: "#ff5a5a"
    }
  };

  function getHeadwearSvg(hatId, palette) {
    switch (hatId) {
      case "sunglasses":
        return `
          <g class="hat-art hat-sunglasses">
            <line x1="66" y1="62" x2="115" y2="62" stroke="${INK}" stroke-width="4.2"/>
            <rect x="69" y="53" width="22" height="15" rx="2" fill="#14110f" stroke="${INK}" stroke-width="2.6"/>
            <rect x="94" y="53" width="22" height="15" rx="2" fill="#14110f" stroke="${INK}" stroke-width="2.6"/>
            <polygon points="73,55 80,55 75,65 71,65" fill="#f5efe6" opacity="0.55"/>
            <polygon points="98,55 105,55 100,65 96,65" fill="#f5efe6" opacity="0.55"/>
          </g>`;
      case "afro":
        return `
          <g class="hat-art hat-afro">
            <path d="M53,61 C47,48 56,33 67,31 C70,15 95,9 109,21 C123,23 129,40 120,53 C114,42 74,41 64,56 C61,62 56,66 53,61 Z" fill="#1d1815" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
            <path d="M72,22 C82,15 96,15 104,23" fill="none" stroke="#4a3f38" stroke-width="3" stroke-linecap="round"/>
          </g>`;
      case "towel":
        return `
          <g class="hat-art hat-towel">
            <path d="M62,48 C74,39 104,39 116,49 L115,60 C102,52 75,52 63,59 Z" fill="#f5efe6" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
            <line x1="66" y1="53" x2="112" y2="53" stroke="#b91c1c" stroke-width="2" stroke-dasharray="6 4"/>
            <path d="M62,53 L46,43 L49,36 L65,49 Z" fill="#e6dccd" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
            <path d="M62,56 L44,62 L48,70 L65,59 Z" fill="#f5efe6" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
            <circle cx="63" cy="54" r="5.5" fill="#e6dccd" stroke="${INK}" stroke-width="2.4"/>
          </g>`;
      case "helmet":
        return `
          <g class="hat-art hat-helmet">
            <path d="M59,55 C59,24 117,22 118,55 Z" fill="#ffcc00" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
            <path d="M54,54 L123,54 L121,61 L56,61 Z" fill="#ff9e00" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
            <rect x="83" y="28" width="11" height="24" fill="#fff5cc" stroke="${INK}" stroke-width="2"/>
            <line x1="68" y1="60" x2="77" y2="85" stroke="#5c2d0c" stroke-width="3"/>
            <circle cx="88.5" cy="40" r="6" fill="#e12d2d" stroke="${INK}" stroke-width="2"/>
          </g>`;
      default:
        return "";
    }
  }

  function getPersonaFlairSvg(personaTag) {
    if (personaTag === "uncle") {
      return `
        <path d="M72,88 L72,135 M103,88 L103,135" stroke="#f5efe6" stroke-width="7" stroke-linecap="square"/>
        <path d="M72,88 L72,135 M103,88 L103,135" stroke="${INK}" stroke-width="1.4" stroke-dasharray="1 0" opacity="0.28"/>
        <path d="M68,125 L108,125 L109,138 L67,138 Z" fill="#f5efe6" stroke="${INK}" stroke-width="2.4"/>`;
    }
    if (personaTag === "rascal") {
      return `
        <path d="M72,90 Q88,116 105,90" fill="none" stroke="${INK}" stroke-width="7.2" stroke-linecap="round"/>
        <path d="M72,90 Q88,116 105,90" fill="none" stroke="#ffcc00" stroke-width="4" stroke-linecap="round"/>
        <rect x="84" y="102" width="10" height="10" transform="rotate(45 89 107)" fill="#ffcc00" stroke="${INK}" stroke-width="2.2"/>`;
    }
    if (personaTag === "mindreader") {
      return `
        <path d="M69,91 L109,129" stroke="#f5efe6" stroke-width="9" stroke-linecap="butt"/>
        <path d="M69,91 L109,129" stroke="${INK}" stroke-width="2" stroke-dasharray="5 5" opacity="0.5"/>
        <path d="M67,128 L108,92" stroke="#e6dccd" stroke-width="7" stroke-linecap="butt"/>
        <path d="M67,128 L108,92" stroke="${INK}" stroke-width="1.8" stroke-dasharray="4 5" opacity="0.45"/>`;
    }
    return "";
  }

  function createFighterMarkup(side, options) {
    const opts = options || {};
    const pal = PALETTES[side] || PALETTES.p1;
    const hatId = opts.hatId || "none";
    const personaTag = opts.personaTag || "";
    const isMenu = Boolean(opts.isMenu);
    const uid = `fx-${side}-${isMenu ? "m" : "g"}-${Math.random().toString(36).slice(2, 6)}`;

    const mindreaderHeadBand = personaTag === "mindreader"
      ? `
        <g class="persona-bandage">
          <path d="M63,46 L114,48 L114,56 L63,54 Z" fill="#f5efe6" stroke="${INK}" stroke-width="2.2"/>
          <path d="M70,46 L76,55 M88,47 L94,55 M104,48 L109,56" stroke="#b9a993" stroke-width="1.5"/>
          <rect x="96" y="67" width="13" height="6" transform="rotate(-10 102 70)" fill="#f5efe6" stroke="${INK}" stroke-width="1.8"/>
          <path d="M74,55 L86,58 M108,55 L96,58" stroke="${INK}" stroke-width="3.2" stroke-linecap="square"/>
        </g>`
      : "";

    return `
      <div class="fighter-mirror" data-uid="${uid}">
        <svg class="fighter-svg" viewBox="0 0 180 240" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <!-- 地面硬陰影 -->
          <ellipse class="svg-shadow" cx="90" cy="223" rx="48" ry="8" fill="#090807" opacity="0.58"/>

          <!-- 港漫粗黑框爆氣氣場與地面氣環 -->
          <g class="svg-aura">
            <ellipse class="aura-ring aura-ring-1" cx="90" cy="220" rx="54" ry="11" fill="none" stroke="#ffcc00" stroke-width="5"/>
            <ellipse class="aura-ring aura-ring-2" cx="90" cy="220" rx="54" ry="11" fill="none" stroke="#ff6b00" stroke-width="4"/>
            <polygon class="aura-outer" points="24,224 14,166 36,158 26,96 50,110 56,36 74,78 92,8 108,74 126,32 132,104 156,88 144,154 166,164 156,224" fill="#ff6b00" stroke="${INK}" stroke-width="3.5" stroke-linejoin="miter"/>
            <polygon class="aura-inner" points="42,222 36,174 52,162 46,112 64,122 72,62 84,96 94,38 106,96 118,58 124,116 140,104 134,162 146,176 138,222" fill="#ffcc00" stroke="${INK}" stroke-width="2.5" stroke-linejoin="miter"/>
          </g>

          <g class="body-rig">
            <!-- 後腿 -->
            <g class="limb-leg-back">
              <path d="M74,158 L64,198" stroke="${INK}" stroke-width="23" stroke-linecap="round"/>
              <path d="M74,158 L64,198" stroke="${pal.skinShadow}" stroke-width="17" stroke-linecap="round"/>
              <rect x="46" y="196" width="28" height="23" rx="3" fill="${pal.dark}" stroke="${INK}" stroke-width="2.8"/>
              <path d="M45,213 L79,213 L79,222 L44,222 Z" fill="${pal.trim}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
            </g>

            <!-- 後手臂 -->
            <g class="limb-arm-back">
              <path d="M106,100 L132,110 L144,92" fill="none" stroke="${INK}" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M106,100 L132,110 L144,92" fill="none" stroke="${pal.skinShadow}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>
              <g class="glove-back" transform="translate(144 86)">
                <rect x="-11" y="6" width="16" height="10" rx="2" fill="${pal.trim}" stroke="${INK}" stroke-width="2.4"/>
                <circle cx="2" cy="-2" r="14.5" fill="${pal.dark}" stroke="${INK}" stroke-width="2.8"/>
                <path d="M-4,-8 L5,-10" stroke="#f5efe6" stroke-width="2.4" stroke-linecap="round" opacity="0.65"/>
              </g>
            </g>

            <!-- 前腿 -->
            <g class="limb-leg-front">
              <path d="M100,158 L114,198" stroke="${INK}" stroke-width="24" stroke-linecap="round"/>
              <path d="M100,158 L114,198" stroke="${pal.skin}" stroke-width="18" stroke-linecap="round"/>
              <rect x="99" y="196" width="28" height="23" rx="3" fill="${pal.boot}" stroke="${INK}" stroke-width="2.8"/>
              <path d="M98,213 L135,213 L135,222 L98,222 Z" fill="${pal.trim}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
            </g>

            <!-- 身體與拳褲 -->
            <g class="torso-group">
              <path d="M63,92 C63,83 113,83 115,94 L109,144 L67,144 Z" fill="${pal.skin}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
              <path d="M64,100 L76,143 L67,143 Z" fill="${pal.skinShadow}"/>
              <path d="M75,108 Q84,114 91,108 M93,108 Q102,114 109,108" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
              <path d="M84,122 L96,122 M85,130 L95,130" fill="none" stroke="${pal.skinShadow}" stroke-width="2.4" stroke-linecap="round"/>
              ${getPersonaFlairSvg(personaTag)}

              <!-- 拳擊短褲 -->
              <path d="M64,136 L112,136 L119,169 L94,169 L89,156 L84,169 L57,169 Z" fill="${pal.primary}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
              <rect x="64" y="132" width="48" height="10" rx="1" fill="${pal.trim}" stroke="${INK}" stroke-width="2.6"/>
              <rect x="81" y="132" width="14" height="10" fill="#ffcc00" stroke="${INK}" stroke-width="2.4"/>
              <path d="M68,143 L63,167" stroke="${pal.trim}" stroke-width="4" stroke-linecap="butt"/>
              <path d="M107,143 L113,167" stroke="${pal.trim}" stroke-width="4" stroke-linecap="butt"/>
            </g>

            <!-- 頭部與動態表情 -->
            <g class="head-rig">
              <rect x="81" y="79" width="16" height="12" rx="2" fill="${pal.skinShadow}" stroke="${INK}" stroke-width="2.4"/>
              <circle cx="62" cy="64" r="6" fill="${pal.skinShadow}" stroke="${INK}" stroke-width="2.4"/>
              <ellipse cx="89" cy="62" rx="25" ry="26" fill="${pal.skin}" stroke="${INK}" stroke-width="3"/>
              <path class="base-hair" d="M64,54 C67,31 111,31 114,52 C104,42 77,41 64,54 Z" fill="${personaTag === "uncle" ? "#d6cfc5" : "#181412"}" stroke="${INK}" stroke-width="2"/>

              <!-- 低血量瘀青／膠布／汗珠（純視覺） -->
              <g class="low-hp-marks">
                <ellipse cx="77" cy="70" rx="6" ry="3.8" fill="#6b21a8" opacity="0.5"/>
                <rect x="97" y="68" width="13" height="5.5" transform="rotate(-14 103 70)" fill="#f5efe6" stroke="${INK}" stroke-width="1.6"/>
                <path class="sweat-drop s1" d="M57,46 C53,53 54,59 57,59 C60,59 61,53 57,46 Z" fill="#4fc3f7" stroke="${INK}" stroke-width="1.4"/>
                <path class="sweat-drop s2" d="M120,44 C116,51 117,57 120,57 C123,57 124,51 120,44 Z" fill="#4fc3f7" stroke="${INK}" stroke-width="1.4"/>
              </g>

              <!-- 7 種港漫粗黑動態表情 -->
              <g class="expr expr-idle">
                <path d="M73,53 L86,57" stroke="${INK}" stroke-width="3" stroke-linecap="square"/>
                <path d="M109,54 L97,57" stroke="${INK}" stroke-width="3" stroke-linecap="square"/>
                <rect x="78" y="59" width="6" height="6" fill="${INK}"/>
                <rect x="99" y="59" width="6" height="6" fill="${INK}"/>
                <path d="M84,74 L101,72" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="square"/>
              </g>

              <g class="expr expr-charge">
                <path d="M71,52 L87,59" stroke="${INK}" stroke-width="3.6" stroke-linecap="square"/>
                <path d="M111,52 L95,59" stroke="${INK}" stroke-width="3.6" stroke-linecap="square"/>
                <line x1="76" y1="62" x2="86" y2="62" stroke="${INK}" stroke-width="3.5"/>
                <line x1="97" y1="62" x2="107" y2="62" stroke="${INK}" stroke-width="3.5"/>
                <rect x="81" y="70" width="22" height="9" fill="#f5efe6" stroke="${INK}" stroke-width="2.4"/>
                <line x1="88" y1="70" x2="88" y2="79" stroke="${INK}" stroke-width="1.8"/>
                <line x1="96" y1="70" x2="96" y2="79" stroke="${INK}" stroke-width="1.8"/>
                <path d="M67,41 L73,46 L67,50 M78,41 L74,46 L78,50" fill="none" stroke="#e12d2d" stroke-width="2.6" stroke-linecap="square"/>
              </g>

              <g class="expr expr-attack">
                <path d="M71,50 L87,58" stroke="${INK}" stroke-width="3.8" stroke-linecap="square"/>
                <path d="M112,50 L96,58" stroke="${INK}" stroke-width="3.8" stroke-linecap="square"/>
                <rect x="77" y="58" width="7" height="7" fill="${INK}"/>
                <rect x="99" y="58" width="7" height="7" fill="${INK}"/>
                <rect x="80" y="59" width="2.5" height="2.5" fill="#ffcc00"/>
                <rect x="102" y="59" width="2.5" height="2.5" fill="#ffcc00"/>
                <path d="M80,69 L105,69 L102,82 L83,82 Z" fill="#8f1111" stroke="${INK}" stroke-width="2.4"/>
                <rect x="83" y="70" width="19" height="4" fill="#f5efe6"/>
              </g>

              <g class="expr expr-guard">
                <path d="M73,56 L86,54" stroke="${INK}" stroke-width="3" stroke-linecap="square"/>
                <path d="M109,56 L96,54" stroke="${INK}" stroke-width="3" stroke-linecap="square"/>
                <path d="M76,60 L85,63 L76,66" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="square" stroke-linejoin="miter"/>
                <path d="M107,60 L98,63 L107,66" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="square" stroke-linejoin="miter"/>
                <path d="M82,75 L88,73 L93,75 L98,73 L103,75" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="square"/>
              </g>

              <g class="expr expr-hurt">
                <circle cx="81" cy="60" r="5.5" fill="#f5efe6" stroke="${INK}" stroke-width="2.4"/>
                <circle cx="102" cy="60" r="5.5" fill="#f5efe6" stroke="${INK}" stroke-width="2.4"/>
                <circle cx="81" cy="60" r="2.2" fill="${INK}"/>
                <circle cx="102" cy="60" r="2.2" fill="${INK}"/>
                <ellipse cx="92" cy="75" rx="7" ry="8" fill="#7f1414" stroke="${INK}" stroke-width="2.4"/>
                <path d="M68,46 L82,47" stroke="${INK}" stroke-width="2.6"/>
              </g>

              <g class="expr expr-ko">
                <path d="M75,55 L86,66 M86,55 L75,66" stroke="${INK}" stroke-width="3.4" stroke-linecap="square"/>
                <path d="M97,55 L108,66 M108,55 L97,66" stroke="${INK}" stroke-width="3.4" stroke-linecap="square"/>
                <ellipse cx="92" cy="75" rx="8.5" ry="4.2" fill="${INK}"/>
                <path d="M94,77 C96,85 103,84 102,76" fill="#ff6680" stroke="${INK}" stroke-width="1.8"/>
              </g>

              <g class="expr expr-win">
                <path d="M74,56 Q81,48 88,56" fill="none" stroke="${INK}" stroke-width="3.4" stroke-linecap="square"/>
                <path d="M96,56 Q102,48 109,56" fill="none" stroke="${INK}" stroke-width="3.4" stroke-linecap="square"/>
                <path d="M78,68 Q92,84 106,67 Z" fill="#f5efe6" stroke="${INK}" stroke-width="2.6"/>
                <path d="M84,74 Q92,79 100,74" fill="none" stroke="#e12d2d" stroke-width="2.4"/>
              </g>

              ${mindreaderHeadBand}

              <!-- 搞笑頭飾插槽 -->
              <g class="headwear-slot">${getHeadwearSvg(hatId, pal)}</g>
              <!-- KO 頭頂轉星星 -->
              <g class="ko-stars-orbit" aria-hidden="true">
                <polygon points="62,21 64.5,27 70,27 65.5,31 67,36 62,32.5 57,36 58.5,31 54,27 59.5,27" fill="#ffcc00" stroke="${INK}" stroke-width="1.8"/>
                <polygon points="90,9 92.5,15 98,15 93.5,19 95,24 90,20.5 85,24 86.5,19 82,15 87.5,15" fill="#fff07a" stroke="${INK}" stroke-width="1.8"/>
                <polygon points="118,21 120.5,27 126,27 121.5,31 123,36 118,32.5 113,36 114.5,31 110,27 115.5,27" fill="#ff9e00" stroke="${INK}" stroke-width="1.8"/>
              </g>
            </g>

            <!-- 前手臂 -->
            <g class="limb-arm-front">
              <path d="M72,102 L68,128 L104,116" fill="none" stroke="${INK}" stroke-width="21" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M72,102 L68,128 L104,116" fill="none" stroke="${pal.skin}" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>
              <g class="glove-front" transform="translate(108 112)">
                <polygon class="heavy-charge-glow" points="4,-34 14,-15 36,-19 20,-1 36,16 14,13 4,32 -6,13 -28,16 -12,-1 -28,-19 -6,-15" fill="#ff6b00" stroke="#ffcc00" stroke-width="4"/>
                <rect x="-12" y="6" width="16" height="11" rx="2" fill="${pal.trim}" stroke="${INK}" stroke-width="2.4"/>
                <circle cx="4" cy="-1" r="16.5" fill="${pal.primary}" stroke="${INK}" stroke-width="3"/>
                <path d="M-4,-8 L5,-11" stroke="#f5efe6" stroke-width="2.8" stroke-linecap="round" opacity="0.72"/>
                <ellipse cx="-5" cy="5" rx="6" ry="5" fill="${pal.dark}" stroke="${INK}" stroke-width="2.2"/>
              </g>
            </g>
          </g>

          <!-- 防禦護盾（粗線條街機版） -->
          <g class="guard-barrier" data-guard="none">
            <path class="shield-arc" d="M126,38 C164,74 166,144 128,186" fill="none" stroke="${INK}" stroke-width="13" stroke-linecap="butt"/>
            <path class="shield-arc" d="M126,38 C164,74 166,144 128,186" fill="none" stroke="${pal.shield}" stroke-width="7.5" stroke-linecap="butt"/>
            <path class="shield-fill" d="M122,42 C158,76 160,142 124,182 L114,174 C144,139 144,82 114,50 Z" fill="${pal.shield}" opacity="0.28"/>
            <g class="shield-cracks" stroke="#ffcc00" stroke-width="3.6" stroke-linecap="square">
              <path d="M138,72 L152,86 L142,96 L156,110"/>
              <path d="M140,124 L154,136 L144,150"/>
            </g>
            <g class="shield-shards" fill="${pal.shield}" stroke="${INK}" stroke-width="2.2">
              <polygon points="146,58 164,50 156,70"/>
              <polygon points="154,104 174,96 164,118"/>
              <polygon points="142,150 162,142 152,164"/>
            </g>
          </g>
        </svg>
      </div>`;
  }

  /* ---------- 統一粗黑描邊招式圖示（7 招 + 發呆） ---------- */
  function getActionIconSvg(code) {
    switch (code) {
      case "CHARGE":
        return `<svg viewBox="0 0 36 36" width="28" height="28" aria-hidden="true">
          <path d="M18,3 L25,13 L31,11 L27,26 L21,33 L15,33 L9,26 L5,11 L11,13 Z" fill="#ff6b00" stroke="${INK}" stroke-width="2.6" stroke-linejoin="miter"/>
          <path d="M18,10 L23,20 L18,29 L13,20 Z" fill="#ffcc00" stroke="${INK}" stroke-width="2.2" stroke-linejoin="miter"/>
        </svg>`;
      case "JAB":
        return `<svg viewBox="0 0 36 36" width="28" height="28" aria-hidden="true">
          <line x1="2" y1="12" x2="12" y2="12" stroke="#f5efe6" stroke-width="2.8" stroke-linecap="square"/>
          <line x1="1" y1="18" x2="11" y2="18" stroke="#4fc3f7" stroke-width="3" stroke-linecap="square"/>
          <line x1="3" y1="24" x2="13" y2="24" stroke="#f5efe6" stroke-width="2.8" stroke-linecap="square"/>
          <rect x="10" y="13" width="8" height="10" fill="#1d6fe8" stroke="${INK}" stroke-width="2.4"/>
          <rect x="17" y="9" width="16" height="18" rx="4" fill="#ffcc00" stroke="${INK}" stroke-width="2.6"/>
          <line x1="21" y1="16" x2="29" y2="16" stroke="${INK}" stroke-width="2"/>
        </svg>`;
      case "HEAVY":
        return `<svg viewBox="0 0 36 36" width="28" height="28" aria-hidden="true">
          <polygon points="18,2 22,9 32,6 28,15 35,20 26,24 27,34 18,28 10,34 11,24 2,20 9,15 5,6 14,9" fill="#ff6b00" stroke="${INK}" stroke-width="2.2" stroke-linejoin="miter"/>
          <circle cx="18" cy="19" r="9" fill="#ffcc00" stroke="${INK}" stroke-width="2.6"/>
          <path d="M13,17 L23,17 M14,22 L22,22" stroke="${INK}" stroke-width="2.2" stroke-linecap="square"/>
        </svg>`;
      case "UPPERCUT":
        return `<svg viewBox="0 0 36 36" width="28" height="28" aria-hidden="true">
          <path d="M9,32 C12,24 22,22 21,12" fill="none" stroke="#ff6b00" stroke-width="6.5" stroke-linecap="butt"/>
          <path d="M9,32 C12,24 22,22 21,12" fill="none" stroke="${INK}" stroke-width="1.8" stroke-dasharray="3 3"/>
          <polygon points="21,2 28,10 24,10 24,15 18,15 18,10 14,10" fill="#ffcc00" stroke="${INK}" stroke-width="2.2" stroke-linejoin="miter"/>
          <rect x="13" y="14" width="15" height="12" rx="3" fill="#e12d2d" stroke="${INK}" stroke-width="2.6"/>
          <line x1="16" y1="20" x2="25" y2="20" stroke="#f5efe6" stroke-width="2.2"/>
        </svg>`;
      case "SCISSORS":
        return `<svg viewBox="0 0 36 36" width="28" height="28" aria-hidden="true">
          <path d="M4,6 L32,30" stroke="#e12d2d" stroke-width="5.5" stroke-linecap="square"/>
          <path d="M32,6 L4,30" stroke="#ffcc00" stroke-width="5.5" stroke-linecap="square"/>
          <path d="M5,7 L31,29 M31,7 L5,29" stroke="${INK}" stroke-width="2.2"/>
          <rect x="2" y="3" width="11" height="8" rx="1" fill="#e12d2d" stroke="${INK}" stroke-width="2.2"/>
          <rect x="23" y="3" width="11" height="8" rx="1" fill="#ffcc00" stroke="${INK}" stroke-width="2.2"/>
          <circle cx="18" cy="18" r="5" fill="#f5efe6" stroke="${INK}" stroke-width="2.4"/>
        </svg>`;
      case "GUARD":
        return `<svg viewBox="0 0 36 36" width="28" height="28" aria-hidden="true">
          <path d="M18,3 L31,8 L29,21 L18,33 L7,21 L5,8 Z" fill="#1d6fe8" stroke="${INK}" stroke-width="2.8" stroke-linejoin="miter"/>
          <path d="M18,8 L26,11 L24.5,19.5 L18,27 L11.5,19.5 L10,11 Z" fill="#4fa3ff" stroke="${INK}" stroke-width="2"/>
          <path d="M14,13 L22,22 M22,13 L14,22" stroke="#f5efe6" stroke-width="3" stroke-linecap="square"/>
        </svg>`;
      case "DUCK":
        return `<svg viewBox="0 0 36 36" width="28" height="28" aria-hidden="true">
          <line x1="4" y1="7" x2="32" y2="7" stroke="#e12d2d" stroke-width="3.5" stroke-dasharray="5 3"/>
          <polygon points="18,32 7,19 14,19 14,11 22,11 22,19 29,19" fill="#1db954" stroke="${INK}" stroke-width="2.6" stroke-linejoin="miter"/>
        </svg>`;
      default:
        return `<svg viewBox="0 0 36 36" width="28" height="28" aria-hidden="true">
          <rect x="6" y="6" width="24" height="24" rx="4" fill="#6b5d52" stroke="${INK}" stroke-width="2.6"/>
          <path d="M12,16 L24,16 M14,23 L22,23" stroke="#f5efe6" stroke-width="2.8" stroke-linecap="square"/>
        </svg>`;
    }
  }

  /* ---------- 統一粗黑頭飾選擇圖示（5 款） ---------- */
  function getHeadwearIconSvg(hatId) {
    switch (hatId) {
      case "sunglasses":
        return `<svg viewBox="0 0 40 32" width="34" height="26" aria-hidden="true">
          <line x1="2" y1="16" x2="38" y2="16" stroke="${INK}" stroke-width="3.5"/>
          <rect x="4" y="10" width="14" height="12" rx="1" fill="#14110f" stroke="${INK}" stroke-width="2.4"/>
          <rect x="22" y="10" width="14" height="12" rx="1" fill="#14110f" stroke="${INK}" stroke-width="2.4"/>
          <polygon points="7,12 11,12 8,20 5,20" fill="#f5efe6" opacity="0.7"/>
          <polygon points="25,12 29,12 26,20 23,20" fill="#f5efe6" opacity="0.7"/>
        </svg>`;
      case "afro":
        return `<svg viewBox="0 0 40 32" width="34" height="26" aria-hidden="true">
          <circle cx="20" cy="14" r="10" fill="#1d1815" stroke="${INK}" stroke-width="2.4"/>
          <circle cx="11" cy="19" r="7" fill="#1d1815" stroke="${INK}" stroke-width="2.2"/>
          <circle cx="29" cy="19" r="7" fill="#1d1815" stroke="${INK}" stroke-width="2.2"/>
          <path d="M14,10 Q20,6 26,10" fill="none" stroke="#5a4c42" stroke-width="2.2" stroke-linecap="round"/>
        </svg>`;
      case "towel":
        return `<svg viewBox="0 0 40 32" width="34" height="26" aria-hidden="true">
          <path d="M4,12 Q20,6 36,12 L35,22 Q20,16 5,22 Z" fill="#f5efe6" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
          <line x1="7" y1="16" x2="33" y2="16" stroke="#e12d2d" stroke-width="2" stroke-dasharray="4 3"/>
          <polygon points="34,15 39,10 39,23" fill="#e6dccd" stroke="${INK}" stroke-width="2"/>
        </svg>`;
      case "helmet":
        return `<svg viewBox="0 0 40 32" width="34" height="26" aria-hidden="true">
          <path d="M6,22 C6,5 34,5 34,22 Z" fill="#ffcc00" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
          <rect x="3" y="21" width="34" height="6" fill="#ff9e00" stroke="${INK}" stroke-width="2.4"/>
          <circle cx="20" cy="14" r="4" fill="#e12d2d" stroke="${INK}" stroke-width="1.8"/>
        </svg>`;
      default:
        return `<svg viewBox="0 0 40 32" width="34" height="26" aria-hidden="true">
          <circle cx="20" cy="16" r="10" fill="#2e231c" stroke="#a69585" stroke-width="2.4"/>
          <line x1="12" y1="8" x2="28" y2="24" stroke="#e12d2d" stroke-width="3.2"/>
        </svg>`;
    }
  }

  /* ---------- 3 個港味 AI 迷你版 SVG 拳手大頭像 ---------- */
  function getAiAvatarSvg(aiId) {
    if (aiId === "uncle") {
      return `<svg viewBox="0 0 64 64" width="46" height="46" aria-hidden="true">
        <rect x="2" y="2" width="60" height="60" fill="#2d4a3a" stroke="${INK}" stroke-width="3.5"/>
        <!-- 白背心肩帶 -->
        <path d="M12,62 L18,46 L46,46 L52,62 Z" fill="#f3be8d" stroke="${INK}" stroke-width="2.6"/>
        <path d="M18,46 L25,46 L24,62 L12,62 Z" fill="#f5efe6" stroke="${INK}" stroke-width="2.2"/>
        <path d="M46,46 L39,46 L40,62 L52,62 Z" fill="#f5efe6" stroke="${INK}" stroke-width="2.2"/>
        <!-- 頭與白髮 -->
        <ellipse cx="32" cy="30" rx="16" ry="18" fill="#f3be8d" stroke="${INK}" stroke-width="2.8"/>
        <path d="M15,27 C14,10 50,10 49,27 C42,19 22,19 15,27 Z" fill="#d8d1c7" stroke="${INK}" stroke-width="2.4"/>
        <!-- 白毛巾頭帶 -->
        <path d="M15,22 Q32,17 49,22 L49,29 Q32,24 15,29 Z" fill="#f5efe6" stroke="${INK}" stroke-width="2.2"/>
        <line x1="18" y1="25" x2="46" y2="25" stroke="#e12d2d" stroke-width="1.6" stroke-dasharray="4 3"/>
        <!-- 笑眼同皺紋 -->
        <path d="M22,34 Q26,30 30,34 M34,34 Q38,30 42,34" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="square"/>
        <path d="M25,40 Q32,46 39,40 Z" fill="#f5efe6" stroke="${INK}" stroke-width="2"/>
      </svg>`;
    }
    if (aiId === "rascal") {
      return `<svg viewBox="0 0 64 64" width="46" height="46" aria-hidden="true">
        <rect x="2" y="2" width="60" height="60" fill="#5e1f1f" stroke="${INK}" stroke-width="3.5"/>
        <!-- 肩膀與粗金鏈 -->
        <path d="M10,62 L18,46 L46,46 L54,62 Z" fill="#ebb282" stroke="${INK}" stroke-width="2.6"/>
        <path d="M20,46 Q32,59 44,46" fill="none" stroke="${INK}" stroke-width="7"/>
        <path d="M20,46 Q32,59 44,46" fill="none" stroke="#ffcc00" stroke-width="3.8"/>
        <rect x="29" y="51" width="6" height="6" transform="rotate(45 32 54)" fill="#ffcc00" stroke="${INK}" stroke-width="1.8"/>
        <!-- 頭與型格黑髮 -->
        <ellipse cx="32" cy="30" rx="16" ry="18" fill="#ebb282" stroke="${INK}" stroke-width="2.8"/>
        <path d="M14,26 L18,11 L28,15 L36,9 L48,16 L50,27 C42,19 22,19 14,26 Z" fill="#181412" stroke="${INK}" stroke-width="2.4" stroke-linejoin="miter"/>
        <!-- 粗框墨鏡 -->
        <line x1="15" y1="30" x2="49" y2="30" stroke="${INK}" stroke-width="3.2"/>
        <rect x="17" y="25" width="13" height="10" fill="#14110f" stroke="${INK}" stroke-width="2.2"/>
        <rect x="34" y="25" width="13" height="10" fill="#14110f" stroke="${INK}" stroke-width="2.2"/>
        <polygon points="20,26 24,26 21,34 18,34" fill="#f5efe6" opacity="0.65"/>
        <polygon points="37,26 41,26 38,34 35,34" fill="#f5efe6" opacity="0.65"/>
        <!-- 歪嘴囂張笑 -->
        <path d="M26,41 L38,39" stroke="${INK}" stroke-width="2.8" stroke-linecap="square"/>
      </svg>`;
    }
    return `<svg viewBox="0 0 64 64" width="46" height="46" aria-hidden="true">
      <rect x="2" y="2" width="60" height="60" fill="#1f1b24" stroke="${INK}" stroke-width="3.5"/>
      <!-- 十字繃帶胸口 -->
      <path d="M10,62 L18,46 L46,46 L54,62 Z" fill="#d49663" stroke="${INK}" stroke-width="2.6"/>
      <path d="M16,46 L48,62 M48,46 L16,62" stroke="#f5efe6" stroke-width="6"/>
      <path d="M16,46 L48,62 M48,46 L16,62" stroke="${INK}" stroke-width="1.4" opacity="0.45"/>
      <!-- 頭與陰影面 -->
      <ellipse cx="32" cy="30" rx="16" ry="18" fill="#e6ac7b" stroke="${INK}" stroke-width="2.8"/>
      <path d="M16,24 C17,9 47,9 48,24 Z" fill="#161312" stroke="${INK}" stroke-width="2.4"/>
      <!-- 額頭與面頰繃帶 -->
      <path d="M15,20 L49,22 L49,28 L15,26 Z" fill="#f5efe6" stroke="${INK}" stroke-width="2.2"/>
      <line x1="25" y1="20" x2="29" y2="27" stroke="#9e8e7b" stroke-width="1.5"/>
      <rect x="35" y="34" width="11" height="5" transform="rotate(-10 40 36)" fill="#f5efe6" stroke="${INK}" stroke-width="1.8"/>
      <!-- 冷酷眼神 -->
      <path d="M19,29 L30,32 M45,29 L34,32" stroke="${INK}" stroke-width="3.2" stroke-linecap="square"/>
      <rect x="22" y="32" width="6" height="4" fill="${INK}"/>
      <rect x="36" y="32" width="6" height="4" fill="${INK}"/>
      <rect x="25" y="33" width="2" height="2" fill="#ffcc00"/>
      <rect x="37" y="33" width="2" height="2" fill="#ffcc00"/>
      <line x1="26" y1="42" x2="38" y2="42" stroke="${INK}" stroke-width="2.8" stroke-linecap="square"/>
    </svg>`;
  }

  /* ---------- 簡潔單色／雙色 UI 向量圖示（零 Emoji） ---------- */
  function getUiIconSvg(name) {
    switch (name) {
      case "sound-on":
        return `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true"><polygon points="4,9 9,9 14,5 14,19 9,15 4,15" fill="currentColor"/><path d="M18,8 C20,10 20,14 18,16"/><path d="M21,5 C24,9 24,15 21,19"/></svg>`;
      case "sound-off":
        return `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true"><polygon points="4,9 9,9 14,5 14,19 9,15 4,15" fill="currentColor"/><line x1="17" y1="9" x2="22" y2="15"/><line x1="22" y1="9" x2="17" y2="15"/></svg>`;
      case "lock":
        return `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="square" aria-hidden="true"><rect x="5" y="11" width="14" height="10" fill="currentColor"/><path d="M8,11 V7 A4,4 0 0 1 16,7 V11"/></svg>`;
      case "timer":
        return `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="square" aria-hidden="true"><circle cx="12" cy="13" r="8"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="13" x2="15" y2="15"/><line x1="9" y1="2" x2="15" y2="2"/></svg>`;
      case "medal-1":
        return `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><polygon points="8,2 16,2 14,9 10,9" fill="#e12d2d" stroke="${INK}" stroke-width="2"/><circle cx="12" cy="15" r="7" fill="#ffcc00" stroke="${INK}" stroke-width="2.4"/><text x="12" y="19" text-anchor="middle" font-size="10" font-weight="900" fill="${INK}">1</text></svg>`;
      case "medal-2":
        return `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><polygon points="8,2 16,2 14,9 10,9" fill="#1d6fe8" stroke="${INK}" stroke-width="2"/><circle cx="12" cy="15" r="7" fill="#e5e7eb" stroke="${INK}" stroke-width="2.4"/><text x="12" y="19" text-anchor="middle" font-size="10" font-weight="900" fill="${INK}">2</text></svg>`;
      case "medal-3":
        return `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><polygon points="8,2 16,2 14,9 10,9" fill="#1db954" stroke="${INK}" stroke-width="2"/><circle cx="12" cy="15" r="7" fill="#d97706" stroke="${INK}" stroke-width="2.4"/><text x="12" y="19" text-anchor="middle" font-size="10" font-weight="900" fill="${INK}">3</text></svg>`;
      default:
        return "";
    }
  }

  /* ---------- 有層次、會跳動嘅剪影觀眾人海（取代等距黑圓點） ---------- */
  function createCrowdSvg() {
    const back = [];
    const front = [];
    const backHeights = [96, 84, 108, 92, 112, 88, 102, 86, 114, 94, 104, 82, 110, 90, 106, 88, 100, 92];
    const frontHeights = [118, 106, 128, 114, 122, 104, 130, 112, 124, 108, 126, 116, 120, 108, 128, 114];

    backHeights.forEach((h, i) => {
      const x = i * 56 + (i % 2 === 0 ? 4 : -2);
      const top = 180 - h;
      const headR = 14 + (i % 3) * 2;
      const arm = i % 4 === 1
        ? `<rect x="${x + 2}" y="${top - 18}" width="10" height="32" transform="rotate(-16 ${x + 7} ${top})" fill="#1c1411"/>`
        : i % 5 === 2
          ? `<rect x="${x + 34}" y="${top - 14}" width="10" height="30" transform="rotate(14 ${x + 39} ${top})" fill="#1c1411"/>`
          : "";
      const hat = i % 6 === 0
        ? `<rect x="${x + 8}" y="${top - 4}" width="32" height="7" fill="#1c1411"/>`
        : "";
      back.push(`
        ${arm}
        <path d="M${x},${180} L${x + 4},${top + 24} L${x + 48},${top + 24} L${x + 54},180 Z" fill="#1c1411"/>
        <circle cx="${x + 26}" cy="${top + 10}" r="${headR}" fill="#1c1411"/>
        ${hat}
      `);
    });

    frontHeights.forEach((h, i) => {
      const x = i * 64 + 14;
      const top = 190 - h;
      const headR = 16 + (i % 2) * 3;
      const raised = i % 3 === 0
        ? `<path d="M${x + 4},${top + 32} L${x - 6},${top - 12} L${x + 6},${top - 14} L${x + 15},${top + 28} Z" fill="#0d0908"/>`
        : i % 3 === 2
          ? `<path d="M${x + 46},${top + 30} L${x + 56},${top - 10} L${x + 44},${top - 13} L${x + 36},${top + 28} Z" fill="#0d0908"/>`
          : "";
      front.push(`
        ${raised}
        <path d="M${x - 4},190 L${x + 4},${top + 24} L${x + 52},${top + 24} L${x + 60},190 Z" fill="#0d0908"/>
        <circle cx="${x + 28}" cy="${top + 10}" r="${headR}" fill="#0d0908"/>
      `);
    });

    return `<svg class="crowd-svg" viewBox="0 0 1000 180" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <g class="crowd-row crowd-row-back">${back.join("")}</g>
      <g class="crowd-row crowd-row-front">${front.join("")}</g>
    </svg>`;
  }

  function setExpression(actorEl, expr) {
    if (!actorEl) return;
    actorEl.setAttribute("data-expr", expr || "idle");
  }

  function setHeadwear(actorEl, side, hatId, intact = true) {
    if (!actorEl) return;
    const slot = actorEl.querySelector(".headwear-slot");
    if (!slot) return;
    const pal = PALETTES[side] || PALETTES.p1;
    slot.innerHTML = intact ? getHeadwearSvg(hatId, pal) : "";
    actorEl.setAttribute("data-hat", intact ? hatId : "none");
  }

  function setLowHp(actorEl, isLow) {
    if (!actorEl) return;
    actorEl.classList.toggle("is-low-hp", Boolean(isLow));
  }

  function setGuardVisual(actorEl, state) {
    if (!actorEl) return;
    const barrier = actorEl.querySelector(".guard-barrier");
    if (barrier) barrier.setAttribute("data-guard", state || "none");
  }

  function createPropSvg(type, color) {
    switch (type) {
      case "sunglasses":
        return `<svg viewBox="0 0 60 28" width="46" height="22"><line x1="2" y1="12" x2="58" y2="12" stroke="${INK}" stroke-width="4.5"/><rect x="5" y="4" width="21" height="16" rx="2" fill="#14110f" stroke="${INK}" stroke-width="2.5"/><rect x="34" y="4" width="21" height="16" rx="2" fill="#14110f" stroke="${INK}" stroke-width="2.5"/></svg>`;
      case "afro":
        return `<svg viewBox="0 0 60 44" width="52" height="38"><circle cx="30" cy="22" r="18" fill="#1d1815" stroke="${INK}" stroke-width="2.8"/><circle cx="15" cy="26" r="12" fill="#1d1815" stroke="${INK}" stroke-width="2.5"/><circle cx="45" cy="26" r="12" fill="#1d1815" stroke="${INK}" stroke-width="2.5"/></svg>`;
      case "towel":
        return `<svg viewBox="0 0 60 28" width="46" height="22"><path d="M4,10 Q30,2 56,12 L54,22 Q30,12 6,20 Z" fill="#f5efe6" stroke="${INK}" stroke-width="2.5"/></svg>`;
      case "helmet":
        return `<svg viewBox="0 0 60 42" width="48" height="34"><path d="M6,30 C6,4 54,4 54,30 Z" fill="#ffcc00" stroke="${INK}" stroke-width="2.8"/><rect x="2" y="29" width="56" height="8" fill="#ff9e00" stroke="${INK}" stroke-width="2.6"/><circle cx="30" cy="18" r="5" fill="#e12d2d" stroke="${INK}" stroke-width="2"/></svg>`;
      case "mouthguard":
        return `<svg viewBox="0 0 36 20" width="26" height="15"><path d="M4,6 C8,18 28,18 32,6 L28,4 C25,11 11,11 8,4 Z" fill="#f5efe6" stroke="${INK}" stroke-width="2.4"/></svg>`;
      case "white_towel":
        return `<svg viewBox="0 0 64 40" width="56" height="36"><path d="M6,14 Q28,2 58,12 L54,34 Q28,24 4,34 Z" fill="#f5efe6" stroke="${INK}" stroke-width="2.8"/><line x1="12" y1="22" x2="48" y2="19" stroke="#e12d2d" stroke-width="2" stroke-dasharray="5 3"/></svg>`;
      case "star":
        return `<svg viewBox="0 0 28 28" width="24" height="24"><polygon points="14,2 17.5,10 26,10.5 19.5,16 21.5,24.5 14,20 6.5,24.5 8.5,16 2,10.5 10.5,10" fill="${color || "#ffcc00"}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="miter"/></svg>`;
      case "sweat":
        return `<svg viewBox="0 0 18 24" width="14" height="18"><path d="M9,2 C3,11 3,20 9,20 C15,20 15,11 9,2 Z" fill="#4fc3f7" stroke="${INK}" stroke-width="2"/></svg>`;
      case "spark":
        return `<svg viewBox="0 0 26 26" width="22" height="22"><polygon points="13,1 16,10 25,13 16,16 13,25 10,16 1,13 10,10" fill="${color || "#ffcc00"}" stroke="${INK}" stroke-width="2" stroke-linejoin="miter"/></svg>`;
      case "comic_burst":
        return `<svg viewBox="0 0 120 120" width="112" height="112"><polygon points="60,4 74,34 108,18 90,50 118,64 86,74 100,106 68,86 58,116 46,86 16,104 32,74 2,60 34,48 18,18 48,34" fill="${color || "#ffcc00"}" stroke="${INK}" stroke-width="4" stroke-linejoin="miter"/><polygon points="60,24 68,46 90,38 78,58 96,68 74,72 80,92 60,78 44,92 50,72 28,66 46,56 36,36 54,46" fill="#fff5cc" stroke="${INK}" stroke-width="2.5" stroke-linejoin="miter"/></svg>`;
      case "tooth":
        return `<svg viewBox="0 0 20 22" width="15" height="16"><path d="M4,4 C6,1 14,1 16,4 C18,9 15,19 12,19 L10,13 L8,19 C5,19 2,9 4,4 Z" fill="#f5efe6" stroke="${INK}" stroke-width="2"/></svg>`;
      case "jab_streak":
        return `<svg viewBox="0 0 110 18" width="106" height="16"><line x1="2" y1="9" x2="104" y2="9" stroke="#f5efe6" stroke-width="4" stroke-linecap="square"/><line x1="18" y1="4" x2="96" y2="4" stroke="#4fc3f7" stroke-width="2.4" stroke-linecap="square"/><line x1="24" y1="14" x2="88" y2="14" stroke="${INK}" stroke-width="1.6" stroke-linecap="square"/></svg>`;
      case "heavy_arc":
        return `<svg viewBox="0 0 96 120" width="90" height="112"><path d="M16,6 C74,18 92,62 22,114 C62,72 58,34 16,6 Z" fill="#ff6b00" stroke="${INK}" stroke-width="3.5" stroke-linejoin="miter"/><path d="M28,16 C64,28 74,62 32,102 C56,68 54,38 28,16 Z" fill="#ffcc00"/></svg>`;
      case "pebble":
        return `<svg viewBox="0 0 18 16" width="14" height="12"><polygon points="3,13 1,7 6,2 14,3 17,9 12,14" fill="#8f7e6e" stroke="${INK}" stroke-width="2.2"/></svg>`;
      case "ki_orb":
        return `<svg viewBox="0 0 18 18" width="12" height="12"><polygon points="9,1 16,9 9,17 2,9" fill="#ffcc00" stroke="${INK}" stroke-width="2"/></svg>`;
      case "smoke_puff":
        return `<svg viewBox="0 0 64 46" width="58" height="42"><path d="M8,36 C2,26 10,14 22,16 C26,6 42,6 46,18 C58,18 62,30 54,38 Z" fill="#e6dccd" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/></svg>`;
      case "clamp_ring":
        return `<svg viewBox="0 0 100 100" width="92" height="92"><circle cx="50" cy="50" r="30" fill="none" stroke="${INK}" stroke-width="11" stroke-dasharray="18 10"/><circle cx="50" cy="50" r="30" fill="none" stroke="#ffcc00" stroke-width="6" stroke-dasharray="18 10"/><circle cx="50" cy="50" r="42" fill="none" stroke="#ff6b00" stroke-width="3.5"/></svg>`;
      case "bubble_ki":
        return getActionIconSvg("CHARGE");
      case "bubble_turtle":
        return getActionIconSvg("GUARD");
      case "bubble_what":
        return `<svg viewBox="0 0 36 36" width="28" height="28"><circle cx="18" cy="18" r="15" fill="#ffcc00" stroke="${INK}" stroke-width="2.6"/><text x="18" y="25" text-anchor="middle" font-size="22" font-weight="900" fill="${INK}">?</text></svg>`;
      default:
        return `<svg viewBox="0 0 20 20" width="16" height="16"><rect x="3" y="3" width="14" height="14" fill="${color || "#ffcc00"}" stroke="${INK}" stroke-width="2.4"/></svg>`;
    }
  }

  window.BoxingFighters = {
    createFighterMarkup,
    setExpression,
    setHeadwear,
    setLowHp,
    setGuardVisual,
    createPropSvg,
    getHeadwearSvg,
    getActionIconSvg,
    getHeadwearIconSvg,
    getAiAvatarSvg,
    getUiIconSvg,
    createCrowdSvg
  };
})();

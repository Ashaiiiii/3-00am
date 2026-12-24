/* ==========================================================================
   《拳擊手大對決》 — 動態表情 SVG 拳手、頭飾配件與飛行小道具產生器
   window.BoxingFighters
   ========================================================================== */
(function () {
  "use strict";

  const PALETTES = {
    p1: {
      primary: "#2563eb",
      dark: "#1e3a8a",
      light: "#60a5fa",
      trim: "#e0f2fe",
      skin: "#f6c9a0",
      skinShadow: "#dfaa7e",
      boot: "#1d4ed8",
      aura: "rgba(96, 165, 250, 0.72)",
      shield: "#60a5fa"
    },
    p2: {
      primary: "#dc2626",
      dark: "#7f1d1d",
      light: "#f87171",
      trim: "#fee2e2",
      skin: "#f2c097",
      skinShadow: "#d89f74",
      boot: "#b91c1c",
      aura: "rgba(248, 113, 113, 0.72)",
      shield: "#f87171"
    }
  };

  function getHeadwearSvg(hatId, palette) {
    switch (hatId) {
      case "sunglasses":
        return `
          <g class="hat-art hat-sunglasses">
            <line x1="68" y1="62" x2="114" y2="62" stroke="#111827" stroke-width="3.5"/>
            <rect x="70" y="54" width="21" height="14" rx="4" fill="#0f172a" stroke="#1f2937" stroke-width="2"/>
            <rect x="95" y="54" width="21" height="14" rx="4" fill="#0f172a" stroke="#1f2937" stroke-width="2"/>
            <line x1="74" y1="57" x2="80" y2="64" stroke="rgba(255,255,255,0.45)" stroke-width="2" stroke-linecap="round"/>
            <line x1="99" y1="57" x2="105" y2="64" stroke="rgba(255,255,255,0.45)" stroke-width="2" stroke-linecap="round"/>
          </g>`;
      case "afro":
        return `
          <g class="hat-art hat-afro">
            <circle cx="88" cy="36" r="24" fill="#1f1b18"/>
            <circle cx="67" cy="46" r="16" fill="#1f1b18"/>
            <circle cx="109" cy="44" r="16" fill="#1f1b18"/>
            <circle cx="76" cy="24" r="14" fill="#2a2420"/>
            <circle cx="100" cy="25" r="14" fill="#2a2420"/>
            <path d="M74,22 C80,15 96,15 102,22" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="3" stroke-linecap="round"/>
            <circle cx="61" cy="59" r="9" fill="#1f1b18"/>
          </g>`;
      case "towel":
        return `
          <g class="hat-art hat-towel">
            <path d="M62,48 C74,40 104,40 116,49 L115,60 C102,52 75,52 63,59 Z" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/>
            <line x1="65" y1="53" x2="112" y2="53" stroke="#94a3b8" stroke-width="1.4" stroke-dasharray="4 3"/>
            <path d="M62,53 L47,45 L50,38 L64,49 Z" fill="#e2e8f0" stroke="#cbd5e1" stroke-width="1.5"/>
            <path d="M62,56 L45,62 L49,69 L65,59 Z" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>
            <circle cx="63" cy="54" r="5" fill="#e2e8f0" stroke="#cbd5e1" stroke-width="1.5"/>
          </g>`;
      case "helmet":
        return `
          <g class="hat-art hat-helmet">
            <path d="M60,55 C60,26 116,24 117,55 Z" fill="#f59e0b" stroke="#b45309" stroke-width="2.5"/>
            <path d="M55,55 L122,55 C122,59 118,61 114,61 L63,61 C58,61 55,59 55,55 Z" fill="#fbbf24" stroke="#b45309" stroke-width="2"/>
            <rect x="82" y="29" width="12" height="26" rx="4" fill="#fef3c7" opacity="0.65"/>
            <line x1="68" y1="59" x2="78" y2="85" stroke="#78350f" stroke-width="2.5"/>
            <circle cx="88" cy="40" r="5" fill="#dc2626"/>
            <line x1="88" y1="36" x2="88" y2="44" stroke="#fff" stroke-width="2"/>
            <line x1="84" y1="40" x2="92" y2="40" stroke="#fff" stroke-width="2"/>
          </g>`;
      default:
        return "";
    }
  }

  function getPersonaFlairSvg(personaTag) {
    if (personaTag === "uncle") {
      return `
        <path d="M74,88 L74,132 M102,88 L102,132" stroke="#f8fafc" stroke-width="6" stroke-linecap="round" opacity="0.9"/>
        <path d="M71,126 L105,126 L107,138 L69,138 Z" fill="#f8fafc" opacity="0.88"/>
        <path d="M78,84 L96,84" stroke="#cbd5e1" stroke-width="2" stroke-dasharray="3 2"/>`;
    }
    if (personaTag === "rascal") {
      return `
        <path d="M74,90 Q88,112 104,90" fill="none" stroke="#facc15" stroke-width="4" stroke-linecap="round"/>
        <path d="M74,90 Q88,112 104,90" fill="none" stroke="#b45309" stroke-width="1.2" stroke-dasharray="4 3"/>
        <circle cx="89" cy="105" r="5" fill="#fbbf24" stroke="#92400e" stroke-width="1.5"/>`;
    }
    if (personaTag === "mindreader") {
      return `
        <circle cx="88" cy="105" r="10" fill="rgba(56,189,248,0.22)" stroke="#38bdf8" stroke-width="2"/>
        <circle cx="88" cy="105" r="4" fill="#e0f2fe"/>`;
    }
    return "";
  }

  function createFighterMarkup(side, options) {
    const opts = options || {};
    const pal = PALETTES[side] || PALETTES.p1;
    const hatId = opts.hatId || "none";
    const personaTag = opts.personaTag || "";
    const isMenu = Boolean(opts.isMenu);
    const clipId = `shield-${side}-${isMenu ? "m" : "g"}-${Math.random().toString(36).slice(2, 6)}`;

    return `
      <div class="fighter-mirror">
        <svg class="fighter-svg" viewBox="0 0 180 240" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <defs>
            <linearGradient id="${clipId}-aura" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stop-color="#facc15" stop-opacity="0.82"/>
              <stop offset="55%" stop-color="${pal.light}" stop-opacity="0.45"/>
              <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
            </linearGradient>
            <linearGradient id="${clipId}-torso" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="${pal.skin}"/>
              <stop offset="100%" stop-color="${pal.skinShadow}"/>
            </linearGradient>
            <radialGradient id="${clipId}-heavy" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="#fef08a" stop-opacity="1"/>
              <stop offset="45%" stop-color="#f97316" stop-opacity="0.88"/>
              <stop offset="100%" stop-color="#dc2626" stop-opacity="0"/>
            </radialGradient>
            <linearGradient id="${clipId}-ki-inner" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stop-color="#fef9c3" stop-opacity="0.95"/>
              <stop offset="60%" stop-color="#facc15" stop-opacity="0.65"/>
              <stop offset="100%" stop-color="#f59e0b" stop-opacity="0"/>
            </linearGradient>
          </defs>

          <!-- 地面影子 -->
          <ellipse class="svg-shadow" cx="90" cy="222" rx="48" ry="9" fill="rgba(0,0,0,0.46)"/>

          <!-- 龍珠風格多層爆氣光環與擴散氣浪圓環 -->
          <g class="svg-aura">
            <ellipse class="aura-ring aura-ring-1" cx="90" cy="220" rx="54" ry="12" fill="none" stroke="#fde047" stroke-width="4"/>
            <ellipse class="aura-ring aura-ring-2" cx="90" cy="220" rx="54" ry="12" fill="none" stroke="#f97316" stroke-width="3"/>
            <path class="aura-outer" d="M24,224 C10,164 34,116 48,70 C48,96 58,104 64,34 C72,72 82,58 92,8 C104,64 116,42 124,78 C130,104 140,94 138,60 C156,118 172,170 156,224 Z" fill="url(#${clipId}-aura)"/>
            <path class="aura-inner" d="M44,222 C36,176 52,132 62,88 C66,110 74,108 80,58 C86,90 92,76 96,42 C102,84 112,72 118,98 C124,124 134,118 130,96 C140,142 146,184 136,222 Z" fill="url(#${clipId}-ki-inner)"/>
          </g>

          <g class="body-rig">
            <!-- 後腿 -->
            <g class="limb-leg-back">
              <path d="M74,158 L64,198" stroke="${pal.skinShadow}" stroke-width="18" stroke-linecap="round"/>
              <rect x="46" y="198" width="28" height="22" rx="7" fill="${pal.dark}" stroke="#111827" stroke-width="2.5"/>
              <path d="M46,214 L78,214 C82,214 82,222 76,222 L45,222 Z" fill="${pal.trim}" stroke="#111827" stroke-width="2"/>
            </g>

            <!-- 後手臂（上身後方） -->
            <g class="limb-arm-back">
              <path d="M106,100 L132,110 L144,92" fill="none" stroke="${pal.skinShadow}" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>
              <g class="glove-back" transform="translate(144 86)">
                <rect x="-11" y="6" width="16" height="10" rx="3" fill="${pal.trim}" stroke="#111827" stroke-width="2"/>
                <circle cx="2" cy="-2" r="14" fill="${pal.dark}" stroke="#111827" stroke-width="2.5"/>
                <path d="M-4,-8 C2,-12 9,-9 11,-3" fill="none" stroke="rgba(255,255,255,0.38)" stroke-width="2.5" stroke-linecap="round"/>
              </g>
            </g>

            <!-- 前腿 -->
            <g class="limb-leg-front">
              <path d="M100,158 L114,198" stroke="${pal.skin}" stroke-width="19" stroke-linecap="round"/>
              <rect x="99" y="198" width="28" height="22" rx="7" fill="${pal.boot}" stroke="#111827" stroke-width="2.5"/>
              <path d="M98,214 L134,214 C138,214 138,222 132,222 L98,222 Z" fill="${pal.trim}" stroke="#111827" stroke-width="2"/>
            </g>

            <!-- 身體與拳褲 -->
            <g class="torso-group">
              <path d="M64,92 C64,84 112,84 114,94 L108,144 L68,144 Z" fill="url(#${clipId}-torso)" stroke="#111827" stroke-width="2.8" stroke-linejoin="round"/>
              <!-- 胸肌線條 -->
              <path d="M75,108 Q84,114 91,108 M93,108 Q102,114 109,108" fill="none" stroke="${pal.skinShadow}" stroke-width="2.4" stroke-linecap="round"/>
              <path d="M84,122 L96,122 M85,130 L95,130" fill="none" stroke="${pal.skinShadow}" stroke-width="2" stroke-linecap="round"/>
              ${getPersonaFlairSvg(personaTag)}

              <!-- 拳擊短褲 -->
              <path d="M64,136 L112,136 L118,168 L94,168 L89,156 L84,168 L58,168 Z" fill="${pal.primary}" stroke="#111827" stroke-width="2.8" stroke-linejoin="round"/>
              <!-- 褲頭腰帶 -->
              <rect x="64" y="133" width="48" height="10" rx="3" fill="${pal.trim}" stroke="#111827" stroke-width="2.4"/>
              <rect x="81" y="133" width="14" height="10" rx="2" fill="#f59e0b" stroke="#111827" stroke-width="2"/>
              <!-- 褲邊直紋 -->
              <path d="M68,143 L64,167" stroke="${pal.trim}" stroke-width="3.5" stroke-linecap="round" opacity="0.85"/>
              <path d="M107,143 L112,167" stroke="${pal.trim}" stroke-width="3.5" stroke-linecap="round" opacity="0.85"/>
            </g>

            <!-- 頭部與動態表情 -->
            <g class="head-rig">
              <!-- 頸 -->
              <rect x="81" y="79" width="16" height="12" rx="4" fill="${pal.skinShadow}" stroke="#111827" stroke-width="2"/>
              <!-- 左耳 -->
              <circle cx="62" cy="64" r="6" fill="${pal.skinShadow}" stroke="#111827" stroke-width="2.2"/>
              <!-- 臉型 -->
              <ellipse cx="89" cy="62" rx="25" ry="26" fill="${pal.skin}" stroke="#111827" stroke-width="2.8"/>
              <!-- 預設短髮底座（無爆炸頭/頭盔時顯露） -->
              <path class="base-hair" d="M65,54 C67,33 110,33 113,52 C104,43 78,42 65,54 Z" fill="${personaTag === "uncle" ? "#94a3b8" : "#1f2937"}"/>
              <!-- 腮紅與低血量瘀青／膠布 -->
              <g class="low-hp-marks">
                <ellipse cx="77" cy="70" rx="5.5" ry="3.5" fill="rgba(126,34,206,0.38)"/>
                <rect x="97" y="68" width="12" height="5" rx="1.5" transform="rotate(-14 103 70)" fill="#fef3c7" stroke="#92400e" stroke-width="1"/>
                <path class="sweat-drop s1" d="M58,46 C54,53 55,58 58,58 C61,58 62,53 58,46 Z" fill="#38bdf8"/>
                <path class="sweat-drop s2" d="M119,44 C115,51 116,56 119,56 C122,56 123,51 119,44 Z" fill="#38bdf8"/>
              </g>

              <!-- 7 種動態表情群組 -->
              <g class="expr expr-idle">
                <path d="M74,54 L86,57" stroke="#111827" stroke-width="2.6" stroke-linecap="round"/>
                <path d="M108,55 L97,57" stroke="#111827" stroke-width="2.6" stroke-linecap="round"/>
                <ellipse cx="81" cy="61" rx="3" ry="3.6" fill="#111827"/>
                <ellipse cx="102" cy="61" rx="3" ry="3.6" fill="#111827"/>
                <circle cx="82" cy="59.8" r="1" fill="#fff"/>
                <circle cx="103" cy="59.8" r="1" fill="#fff"/>
                <path d="M84,74 Q94,77 101,72" fill="none" stroke="#111827" stroke-width="2.6" stroke-linecap="round"/>
              </g>

              <g class="expr expr-charge">
                <path d="M72,53 L87,59" stroke="#111827" stroke-width="3.2" stroke-linecap="round"/>
                <path d="M110,53 L95,59" stroke="#111827" stroke-width="3.2" stroke-linecap="round"/>
                <path d="M76,62 L86,62" stroke="#111827" stroke-width="3.2" stroke-linecap="round"/>
                <path d="M97,62 L107,62" stroke="#111827" stroke-width="3.2" stroke-linecap="round"/>
                <rect x="81" y="70" width="22" height="9" rx="3" fill="#fff" stroke="#111827" stroke-width="2"/>
                <line x1="88" y1="70" x2="88" y2="79" stroke="#111827" stroke-width="1.5"/>
                <line x1="96" y1="70" x2="96" y2="79" stroke="#111827" stroke-width="1.5"/>
                <!-- 爆青筋 -->
                <path d="M68,42 L73,46 L68,49 M77,42 L74,46 L77,49" fill="none" stroke="#ef4444" stroke-width="2.2" stroke-linecap="round"/>
              </g>

              <g class="expr expr-attack">
                <path d="M72,51 L87,58" stroke="#111827" stroke-width="3.4" stroke-linecap="round"/>
                <path d="M111,51 L96,58" stroke="#111827" stroke-width="3.4" stroke-linecap="round"/>
                <ellipse cx="81" cy="61" rx="3.4" ry="3.8" fill="#111827"/>
                <ellipse cx="103" cy="61" rx="3.4" ry="3.8" fill="#111827"/>
                <circle cx="82.5" cy="59.5" r="1.2" fill="#facc15"/>
                <circle cx="104.5" cy="59.5" r="1.2" fill="#facc15"/>
                <path d="M81,69 C88,67 99,67 104,70 C104,80 99,83 92,83 C84,83 80,79 81,69 Z" fill="#991b1b" stroke="#111827" stroke-width="2.2"/>
                <rect x="84" y="69" width="16" height="4" rx="1" fill="#fff"/>
              </g>

              <g class="expr expr-guard">
                <path d="M74,56 L86,54" stroke="#111827" stroke-width="2.6" stroke-linecap="round"/>
                <path d="M108,56 L96,54" stroke="#111827" stroke-width="2.6" stroke-linecap="round"/>
                <path d="M77,61 L85,63 L77,65" fill="none" stroke="#111827" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
                <path d="M106,61 L98,63 L106,65" fill="none" stroke="#111827" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
                <path d="M83,75 L88,73 L93,75 L98,73 L102,75" fill="none" stroke="#111827" stroke-width="2.4" stroke-linecap="round"/>
              </g>

              <g class="expr expr-hurt">
                <circle cx="81" cy="60" r="5" fill="#fff" stroke="#111827" stroke-width="2"/>
                <circle cx="102" cy="60" r="5" fill="#fff" stroke="#111827" stroke-width="2"/>
                <circle cx="81" cy="60" r="1.8" fill="#111827"/>
                <circle cx="102" cy="60" r="1.8" fill="#111827"/>
                <ellipse cx="92" cy="75" rx="7" ry="8" fill="#7f1d1d" stroke="#111827" stroke-width="2.2"/>
                <path d="M68,46 Q74,40 82,47" fill="none" stroke="#111827" stroke-width="2.2"/>
              </g>

              <g class="expr expr-ko">
                <path d="M76,56 L86,66 M86,56 L76,66" stroke="#111827" stroke-width="3" stroke-linecap="round"/>
                <path d="M97,56 L107,66 M107,56 L97,66" stroke="#111827" stroke-width="3" stroke-linecap="round"/>
                <ellipse cx="92" cy="75" rx="8" ry="4" fill="#111827"/>
                <path d="M94,77 C96,84 103,83 102,76" fill="#fb7185" stroke="#111827" stroke-width="1.5"/>
              </g>

              <g class="expr expr-win">
                <path d="M74,56 Q81,49 87,56" fill="none" stroke="#111827" stroke-width="3" stroke-linecap="round"/>
                <path d="M96,56 Q102,49 109,56" fill="none" stroke="#111827" stroke-width="3" stroke-linecap="round"/>
                <path d="M79,68 Q92,83 105,67 Z" fill="#fff" stroke="#111827" stroke-width="2.3"/>
                <path d="M84,74 Q92,79 100,74" fill="none" stroke="#ef4444" stroke-width="2"/>
              </g>

              ${personaTag === "mindreader" ? `<rect x="70" y="54" width="44" height="10" rx="4" fill="rgba(56,189,248,0.22)" stroke="#38bdf8" stroke-width="1.5" class="persona-visor"/>` : ""}

              <!-- 搞笑頭飾插槽 -->
              <g class="headwear-slot">${getHeadwearSvg(hatId, pal)}</g>
              <!-- KO 暈眩轉星星 -->
              <g class="ko-stars-orbit" aria-hidden="true">
                <polygon points="62,22 64,27 69,27 65,30 66.5,35 62,32 57.5,35 59,30 55,27 60,27" fill="#fde047" stroke="#92400e" stroke-width="1"/>
                <polygon points="90,10 92,15 97,15 93,18 94.5,23 90,20 85.5,23 87,18 83,15 88,15" fill="#fef08a" stroke="#92400e" stroke-width="1"/>
                <polygon points="118,22 120,27 125,27 121,30 122.5,35 118,32 113.5,35 115,30 111,27 116,27" fill="#facc15" stroke="#92400e" stroke-width="1"/>
              </g>
            </g>

            <!-- 前手臂 -->
            <g class="limb-arm-front">
              <path d="M72,102 L68,128 L104,116" fill="none" stroke="${pal.skin}" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>
              <g class="glove-front" transform="translate(108 112)">
                <circle class="heavy-charge-glow" cx="4" cy="-1" r="28" fill="url(#${clipId}-heavy)"/>
                <rect x="-12" y="6" width="16" height="11" rx="3" fill="${pal.trim}" stroke="#111827" stroke-width="2"/>
                <circle cx="4" cy="-1" r="16" fill="${pal.primary}" stroke="#111827" stroke-width="2.8"/>
                <ellipse cx="0" cy="-6" rx="6" ry="3.5" transform="rotate(-24 0 -6)" fill="rgba(255,255,255,0.42)"/>
                <ellipse cx="-5" cy="5" rx="6" ry="5" fill="${pal.dark}" stroke="#111827" stroke-width="1.8"/>
              </g>
            </g>
          </g>

          <!-- 防禦護盾（含連防裂紋與破防碎片） -->
          <g class="guard-barrier" data-guard="none">
            <path class="shield-arc" d="M126,38 C164,74 166,144 128,186" fill="none" stroke="${pal.shield}" stroke-width="8" stroke-linecap="round"/>
            <path class="shield-fill" d="M122,42 C158,76 160,142 124,182 L114,174 C144,139 144,82 114,50 Z" fill="${pal.shield}" opacity="0.28"/>
            <g class="shield-cracks" stroke="#fde047" stroke-width="3" stroke-linecap="round">
              <path d="M138,72 L150,86 L142,96 L154,110"/>
              <path d="M140,124 L152,136 L144,150"/>
            </g>
            <g class="shield-shards" fill="${pal.shield}" stroke="#fef08a" stroke-width="1.5">
              <polygon points="146,58 160,52 154,68"/>
              <polygon points="154,104 170,98 162,116"/>
              <polygon points="142,150 158,144 150,162"/>
            </g>
          </g>
        </svg>
      </div>`;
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
        return `<svg viewBox="0 0 60 28" width="46" height="22"><line x1="2" y1="12" x2="58" y2="12" stroke="#111827" stroke-width="4"/><rect x="5" y="4" width="21" height="16" rx="4" fill="#0f172a" stroke="#e2e8f0" stroke-width="2"/><rect x="34" y="4" width="21" height="16" rx="4" fill="#0f172a" stroke="#e2e8f0" stroke-width="2"/></svg>`;
      case "afro":
        return `<svg viewBox="0 0 60 44" width="52" height="38"><circle cx="30" cy="22" r="18" fill="#1f1b18"/><circle cx="15" cy="26" r="12" fill="#1f1b18"/><circle cx="45" cy="26" r="12" fill="#1f1b18"/><circle cx="22" cy="14" r="11" fill="#2a2420"/></svg>`;
      case "towel":
        return `<svg viewBox="0 0 60 28" width="46" height="22"><path d="M4,10 Q30,2 56,12 L54,22 Q30,12 6,20 Z" fill="#f8fafc" stroke="#94a3b8" stroke-width="2"/></svg>`;
      case "helmet":
        return `<svg viewBox="0 0 60 42" width="48" height="34"><path d="M6,30 C6,4 54,4 54,30 Z" fill="#f59e0b" stroke="#92400e" stroke-width="2.5"/><rect x="2" y="29" width="56" height="8" rx="4" fill="#fbbf24" stroke="#92400e" stroke-width="2"/><circle cx="30" cy="18" r="5" fill="#dc2626"/></svg>`;
      case "mouthguard":
        return `<svg viewBox="0 0 36 20" width="26" height="15"><path d="M4,6 C8,18 28,18 32,6 L28,4 C25,11 11,11 8,4 Z" fill="#f8fafc" stroke="#94a3b8" stroke-width="2"/></svg>`;
      case "white_towel":
        return `<svg viewBox="0 0 64 40" width="56" height="36"><path d="M6,14 Q28,2 58,12 L54,34 Q28,24 4,34 Z" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2.5"/><line x1="12" y1="22" x2="48" y2="19" stroke="#cbd5e1" stroke-width="2" stroke-dasharray="5 3"/></svg>`;
      case "star":
        return `<svg viewBox="0 0 28 28" width="22" height="22"><polygon points="14,2 17.5,10 26,10.5 19.5,16 21.5,24.5 14,20 6.5,24.5 8.5,16 2,10.5 10.5,10" fill="${color || "#facc15"}" stroke="#92400e" stroke-width="1.5"/></svg>`;
      case "sweat":
        return `<svg viewBox="0 0 18 24" width="14" height="18"><path d="M9,2 C3,11 3,20 9,20 C15,20 15,11 9,2 Z" fill="#38bdf8" stroke="#0284c7" stroke-width="1.5"/></svg>`;
      case "spark":
        return `<svg viewBox="0 0 24 24" width="20" height="20"><polygon points="12,0 14.5,9.5 24,12 14.5,14.5 12,24 9.5,14.5 0,12 9.5,9.5" fill="${color || "#fde047"}"/></svg>`;
      case "tooth":
        return `<svg viewBox="0 0 20 22" width="15" height="16"><path d="M4,4 C6,1 14,1 16,4 C18,9 15,19 12,19 L10,13 L8,19 C5,19 2,9 4,4 Z" fill="#fff" stroke="#cbd5e1" stroke-width="1.5"/></svg>`;
      case "jab_streak":
        return `<svg viewBox="0 0 110 18" width="106" height="16"><line x1="2" y1="9" x2="104" y2="9" stroke="#f8fafc" stroke-width="3.2" stroke-linecap="round"/><line x1="18" y1="4" x2="96" y2="4" stroke="#7dd3fc" stroke-width="1.6" stroke-linecap="round" opacity="0.8"/><line x1="24" y1="14" x2="88" y2="14" stroke="#ffffff" stroke-width="1.4" stroke-linecap="round" opacity="0.65"/></svg>`;
      case "heavy_arc":
        return `<svg viewBox="0 0 96 120" width="90" height="112"><path d="M18,8 C72,18 90,62 24,112 C62,72 58,34 18,8 Z" fill="#f97316" opacity="0.92"/><path d="M28,16 C64,28 74,62 32,102 C56,68 54,38 28,16 Z" fill="#fef08a" opacity="0.95"/></svg>`;
      case "pebble":
        return `<svg viewBox="0 0 18 16" width="14" height="12"><polygon points="3,13 1,7 6,2 14,3 17,9 12,14" fill="#78716c" stroke="#292524" stroke-width="1.5"/></svg>`;
      case "ki_orb":
        return `<svg viewBox="0 0 18 18" width="12" height="12"><circle cx="9" cy="9" r="7" fill="#fef08a" opacity="0.9"/><circle cx="9" cy="9" r="4" fill="#fff"/></svg>`;
      case "smoke_puff":
        return `<svg viewBox="0 0 64 46" width="58" height="42"><circle cx="18" cy="28" r="14" fill="#e5e7eb" opacity="0.88"/><circle cx="34" cy="20" r="18" fill="#f3f4f6" opacity="0.9"/><circle cx="48" cy="28" r="12" fill="#d1d5db" opacity="0.85"/></svg>`;
      case "clamp_ring":
        return `<svg viewBox="0 0 100 100" width="92" height="92"><circle cx="50" cy="50" r="30" fill="none" stroke="#fef08a" stroke-width="6" stroke-dasharray="16 10"/><circle cx="50" cy="50" r="42" fill="none" stroke="#f97316" stroke-width="3" opacity="0.85"/></svg>`;
      default:
        return `<svg viewBox="0 0 20 20" width="16" height="16"><circle cx="10" cy="10" r="8" fill="${color || "#facc15"}"/></svg>`;
    }
  }

  window.BoxingFighters = {
    createFighterMarkup,
    setExpression,
    setHeadwear,
    setLowHp,
    setGuardVisual,
    createPropSvg,
    getHeadwearSvg
  };
})();

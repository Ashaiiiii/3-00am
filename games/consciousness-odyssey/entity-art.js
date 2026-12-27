/* ==========================================================================
   《意識之途：無盡命運》 — 暗黑寫實明暗剪影顯靈渲染器（Entity Apparitions）
   為待補油畫立繪嘅 15 個實體提供高壓迫感電影感剪影＋輪廓光與特徵焦點
   （絕非 Emoji／卡通風，並支援 visuals.js 隨時以 hasArt: true 熱替換真圖）
   ========================================================================== */

const SHARED_DEFS = `
  <defs>
    <filter id="app-glow" x="-40%" y="-40%" width="180%" height="180%">
      <feGaussianBlur stdDeviation="5.5" result="b1" />
      <feGaussianBlur stdDeviation="14" result="b2" />
      <feMerge>
        <feMergeNode in="b2" />
        <feMergeNode in="b1" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
    <filter id="app-soft" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="3" result="s" />
      <feMerge>
        <feMergeNode in="s" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
    <radialGradient id="app-vignette" cx="50%" cy="46%" r="50%">
      <stop offset="0%" stop-color="#05040a" stop-opacity="0.72" />
      <stop offset="68%" stop-color="#05040a" stop-opacity="0.24" />
      <stop offset="100%" stop-color="#05040a" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="rim-crimson" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#fb7185" stop-opacity="0.88" />
      <stop offset="55%" stop-color="#9f1239" stop-opacity="0.55" />
      <stop offset="100%" stop-color="#090307" stop-opacity="0.95" />
    </linearGradient>
    <linearGradient id="rim-cyan" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#bae6fd" stop-opacity="0.9" />
      <stop offset="55%" stop-color="#0284c7" stop-opacity="0.5" />
      <stop offset="100%" stop-color="#050814" stop-opacity="0.95" />
    </linearGradient>
    <linearGradient id="rim-gold" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#fef3c7" stop-opacity="0.92" />
      <stop offset="50%" stop-color="#d97706" stop-opacity="0.6" />
      <stop offset="100%" stop-color="#0a0603" stop-opacity="0.95" />
    </linearGradient>
    <linearGradient id="rim-silver" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#f8fafc" stop-opacity="0.92" />
      <stop offset="55%" stop-color="#64748b" stop-opacity="0.58" />
      <stop offset="100%" stop-color="#07080d" stop-opacity="0.95" />
    </linearGradient>
    <linearGradient id="rim-emerald" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#a7f3d0" stop-opacity="0.88" />
      <stop offset="55%" stop-color="#059669" stop-opacity="0.48" />
      <stop offset="100%" stop-color="#040b09" stop-opacity="0.95" />
    </linearGradient>
    <linearGradient id="rim-astral" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#e9d5ff" stop-opacity="0.9" />
      <stop offset="50%" stop-color="#6366f1" stop-opacity="0.5" />
      <stop offset="100%" stop-color="#070614" stop-opacity="0.95" />
    </linearGradient>
    <radialGradient id="lantern-glow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#fecaca" stop-opacity="0.95" />
      <stop offset="40%" stop-color="#e11d48" stop-opacity="0.48" />
      <stop offset="100%" stop-color="#e11d48" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="warm-glow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#fef3c7" stop-opacity="0.85" />
      <stop offset="45%" stop-color="#d97706" stop-opacity="0.35" />
      <stop offset="100%" stop-color="#d97706" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="teal-glow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#d1fae5" stop-opacity="0.85" />
      <stop offset="45%" stop-color="#10b981" stop-opacity="0.38" />
      <stop offset="100%" stop-color="#064e3b" stop-opacity="0" />
    </radialGradient>
  </defs>
`;

const BODY_MAP = {
  redhead_demon_heir: `
    <circle cx="200" cy="240" r="175" fill="url(#app-vignette)" />
    <circle cx="290" cy="318" r="68" fill="url(#lantern-glow)" />
    <!-- Flowing crimson-tinted dark hair -->
    <path d="M132,126 C118,196 108,266 96,356 L142,374 L148,472 L252,472 L258,368 L302,340 C286,262 276,184 260,122 C240,86 154,84 132,126 Z" fill="#10060a" stroke="url(#rim-crimson)" stroke-width="2" />
    <!-- Horns -->
    <path d="M168,128 C148,96 140,68 158,46 C158,76 172,96 184,116 Z" fill="#1c080e" stroke="#fb7185" stroke-width="1.3" />
    <path d="M232,128 C252,96 260,68 242,46 C242,76 228,96 216,116 Z" fill="#1c080e" stroke="#fb7185" stroke-width="1.3" />
    <!-- High gothic collar & gown shoulders -->
    <path d="M116,290 C138,242 162,222 200,222 C238,222 262,242 284,290 L308,480 L92,480 Z" fill="#0d0508" stroke="url(#rim-crimson)" stroke-width="2.2" />
    <path d="M174,228 L200,278 L226,228" fill="none" stroke="#f59e0b" stroke-width="1.6" opacity="0.7" />
    <!-- Face silhouette -->
    <path d="M164,158 C164,114 236,114 236,158 C236,196 218,222 200,224 C182,222 164,196 164,158 Z" fill="#16070c" stroke="#fda4af" stroke-width="1.2" opacity="0.92" />
    <!-- Ruby eyes -->
    <g filter="url(#app-glow)">
      <path d="M178,166 Q187,161 194,167 Q187,171 178,166 Z" fill="#fb7185" />
      <path d="M206,167 Q213,161 222,166 Q213,171 206,167 Z" fill="#fb7185" />
    </g>
    <!-- Crimson lantern -->
    <line x1="290" y1="262" x2="290" y2="288" stroke="#fbbf24" stroke-width="2" />
    <rect x="275" y="288" width="30" height="48" rx="6" fill="#2a0712" stroke="#fda4af" stroke-width="1.8" />
    <ellipse cx="290" cy="312" rx="7" ry="12" fill="#fda4af" filter="url(#app-glow)" />
  `,

  demon_collector: `
    <circle cx="200" cy="240" r="185" fill="url(#app-vignette)" />
    <path d="M78,480 L94,250 C106,158 144,98 200,82 C256,98 294,158 306,250 L322,480 Z" fill="#090407" stroke="url(#rim-crimson)" stroke-width="2.4" />
    <path d="M138,148 C148,96 252,96 262,148 C258,214 236,246 200,254 C164,246 142,214 138,148 Z" fill="#060204" stroke="#f43f5e" stroke-width="1.4" />
    <!-- Cracked ivory bone half-mask -->
    <path d="M162,158 L238,158 L232,208 L200,224 L168,208 Z" fill="#2d2624" stroke="#e7e5e4" stroke-width="1.3" opacity="0.82" />
    <path d="M200,158 L194,182 L205,198" fill="none" stroke="#0b0507" stroke-width="1.8" />
    <g filter="url(#app-glow)">
      <ellipse cx="182" cy="176" rx="7" ry="3.5" fill="#fb7185" />
      <ellipse cx="218" cy="176" rx="7" ry="3.5" fill="#fb7185" />
    </g>
    <!-- Glowing crimson chains -->
    <g stroke="#f43f5e" stroke-width="3.2" fill="none" filter="url(#app-soft)" opacity="0.88">
      <path d="M62,252 Q128,334 200,318 Q272,302 338,248" stroke-dasharray="16 7" />
      <path d="M74,390 Q154,328 242,354 Q298,370 332,336" stroke-dasharray="14 6" />
    </g>
  `,

  headless_knight: `
    <circle cx="200" cy="240" r="180" fill="url(#app-vignette)" />
    <!-- Spectral cyan flame rising from empty steel collar -->
    <g filter="url(#app-glow)">
      <path d="M174,174 C166,130 184,96 202,60 C216,96 238,128 226,174 Z" fill="#38bdf8" opacity="0.72" />
      <path d="M186,172 C182,142 194,120 201,94 C210,120 220,142 214,172 Z" fill="#e0f2fe" opacity="0.9" />
    </g>
    <!-- Heavy pauldrons & cape -->
    <path d="M68,480 L88,266 L124,200 L166,178 L234,178 L276,200 L312,266 L332,480 Z" fill="#0b0f18" stroke="url(#rim-cyan)" stroke-width="2.4" />
    <path d="M158,176 C176,192 224,192 242,176" fill="none" stroke="#bae6fd" stroke-width="3" />
    <!-- Armor plate lines -->
    <path d="M124,208 C148,256 156,312 146,430 M276,208 C252,256 244,312 254,430 M200,192 L200,418" stroke="rgba(125,211,252,0.34)" stroke-width="1.6" fill="none" />
    <!-- Spectral dark iron lance -->
    <line x1="292" y1="68" x2="254" y2="480" stroke="#7dd3fc" stroke-width="4" opacity="0.82" filter="url(#app-soft)" />
    <polygon points="295,28 308,76 280,74" fill="#bae6fd" opacity="0.9" filter="url(#app-glow)" />
  `,

  silver_dragon: `
    <circle cx="200" cy="235" r="190" fill="url(#app-vignette)" />
    <!-- Colossal curved horns & wings -->
    <path d="M40,210 C82,120 132,124 162,158 C126,188 86,232 42,278 Z" fill="#0d1320" stroke="url(#rim-silver)" stroke-width="2" />
    <path d="M360,210 C318,120 268,124 238,158 C274,188 314,232 358,278 Z" fill="#0d1320" stroke="url(#rim-silver)" stroke-width="2" />
    <path d="M148,144 C118,90 88,58 76,34 C116,58 148,84 176,124 Z" fill="#1b2434" stroke="#e2e8f0" stroke-width="1.8" />
    <path d="M252,144 C282,90 312,58 324,34 C284,58 252,84 224,124 Z" fill="#1b2434" stroke="#e2e8f0" stroke-width="1.8" />
    <!-- Majestic frontal dragon skull -->
    <path d="M126,186 C132,126 168,108 200,108 C232,108 268,126 274,186 L252,298 C236,338 220,356 200,362 C180,356 164,338 148,298 Z" fill="#121926" stroke="url(#rim-silver)" stroke-width="2.6" />
    <path d="M200,114 L190,210 L200,348 L210,210 Z" fill="rgba(226,232,240,0.14)" />
    <!-- Amber dragon eyes -->
    <g filter="url(#app-glow)">
      <path d="M146,204 Q166,192 180,210 Q162,218 146,204 Z" fill="#fbbf24" />
      <path d="M220,210 Q234,192 254,204 Q238,218 220,210 Z" fill="#fbbf24" />
      <line x1="164" y1="199" x2="164" y2="213" stroke="#451a03" stroke-width="2" />
      <line x1="236" y1="199" x2="236" y2="213" stroke="#451a03" stroke-width="2" />
    </g>
    <!-- Frost mist plumes -->
    <path d="M168,318 Q132,350 96,380 M232,318 Q268,350 304,380" stroke="rgba(186,230,253,0.45)" stroke-width="4" fill="none" filter="url(#app-soft)" />
  `,

  baby_dragon: `
    <circle cx="200" cy="260" r="165" fill="url(#app-vignette)" />
    <!-- Folded injured silver wings -->
    <path d="M146,286 C96,246 86,188 128,166 C132,208 146,242 164,268 Z" fill="#182230" stroke="#94a3b8" stroke-width="1.8" />
    <path d="M254,286 C304,242 308,196 274,174 C272,210 258,242 238,268 Z" fill="#182230" stroke="#e2e8f0" stroke-width="1.8" />
    <!-- Bandage glint on left wing -->
    <line x1="108" y1="210" x2="138" y2="226" stroke="#fecdd3" stroke-width="4" stroke-dasharray="6 3" />
    <!-- Small curved body -->
    <path d="M142,390 C138,320 158,266 200,262 C242,266 262,320 258,390 Z" fill="#121a26" stroke="url(#rim-silver)" stroke-width="2" />
    <!-- Head & large luminous amber eyes -->
    <path d="M158,228 C160,186 240,186 242,228 C242,264 222,286 200,286 C178,286 158,264 158,228 Z" fill="#17202e" stroke="#e2e8f0" stroke-width="2" />
    <path d="M174,196 L158,164 L182,188 M226,196 L242,164 L218,188" fill="#cbd5e1" stroke="#f8fafc" stroke-width="1.2" />
    <g filter="url(#app-glow)">
      <ellipse cx="182" cy="232" rx="9" ry="7" fill="#fbbf24" />
      <ellipse cx="218" cy="232" rx="9" ry="7" fill="#fbbf24" />
    </g>
    <circle cx="182" cy="232" r="2.8" fill="#1c1917" />
    <circle cx="218" cy="232" r="2.8" fill="#1c1917" />
  `,

  sword_saint: `
    <circle cx="200" cy="240" r="180" fill="url(#app-vignette)" />
    <!-- Luminous Dawnblade across frame -->
    <g filter="url(#app-glow)">
      <line x1="88" y1="420" x2="318" y2="74" stroke="#fef3c7" stroke-width="5.5" stroke-linecap="round" />
      <line x1="234" y1="196" x2="278" y2="226" stroke="#f59e0b" stroke-width="6" stroke-linecap="round" />
    </g>
    <!-- Flowing cloak & broad shoulders -->
    <path d="M96,480 L114,254 C124,202 154,184 200,180 C246,184 276,202 286,254 L318,480 Z" fill="#0d0e16" stroke="url(#rim-gold)" stroke-width="2.2" />
    <!-- Hair & weathered head silhouette -->
    <path d="M156,142 C154,96 246,96 244,142 L232,196 L168,196 Z" fill="#161822" stroke="#fde68a" stroke-width="1.5" />
    <path d="M148,136 C168,108 232,108 252,138" fill="none" stroke="#e2e8f0" stroke-width="4" opacity="0.8" />
    <!-- Piercing gaze -->
    <g filter="url(#app-glow)">
      <line x1="176" y1="148" x2="192" y2="146" stroke="#fef3c7" stroke-width="3" stroke-linecap="round" />
      <line x1="208" y1="146" x2="224" y2="148" stroke="#fef3c7" stroke-width="3" stroke-linecap="round" />
    </g>
  `,

  blind_bard: `
    <circle cx="200" cy="245" r="175" fill="url(#app-vignette)" />
    <circle cx="200" cy="360" r="85" fill="url(#warm-glow)" />
    <path d="M122,480 L132,262 C138,218 164,198 200,198 C236,198 262,218 268,262 L278,480 Z" fill="#120f17" stroke="url(#rim-gold)" stroke-width="2" />
    <path d="M164,152 C164,104 236,104 236,152 C236,188 220,210 200,212 C180,210 164,188 164,152 Z" fill="#1c1522" stroke="#fde68a" stroke-width="1.4" />
    <!-- Luminous white silk blindfold ribbon -->
    <path d="M158,150 Q200,162 242,148 L244,160 Q200,174 156,162 Z" fill="#f8fafc" opacity="0.92" filter="url(#app-soft)" />
    <path d="M242,154 Q266,184 260,218" fill="none" stroke="#e2e8f0" stroke-width="4" opacity="0.78" />
    <!-- Ancient wooden harp silhouette & golden strings -->
    <path d="M164,258 C164,344 198,386 248,386 C268,386 276,348 262,318 C242,276 208,244 164,258 Z" fill="none" stroke="#fbbf24" stroke-width="3.6" />
    <g stroke="#fef3c7" stroke-width="1" opacity="0.78">
      <line x1="184" y1="258" x2="184" y2="352" />
      <line x1="198" y1="262" x2="198" y2="366" />
      <line x1="212" y1="270" x2="212" y2="376" />
      <line x1="226" y1="282" x2="226" y2="382" />
      <line x1="240" y1="298" x2="240" y2="384" />
    </g>
  `,

  shadow_assassin: `
    <circle cx="200" cy="240" r="180" fill="url(#app-vignette)" />
    <!-- Deep hooded cloak -->
    <path d="M90,480 L114,244 C124,158 158,104 200,90 C242,104 276,158 286,244 L310,480 Z" fill="#07080f" stroke="url(#rim-silver)" stroke-width="2" />
    <path d="M150,148 C156,112 244,112 250,148 C244,198 226,220 200,224 C174,220 156,198 150,148 Z" fill="#04050a" stroke="#64748b" stroke-width="1.2" />
    <!-- Cold silver eyes peeking from shadow -->
    <g filter="url(#app-glow)">
      <path d="M174,162 Q184,158 192,163 Q184,166 174,162 Z" fill="#e0f2fe" />
      <path d="M208,163 Q216,158 226,162 Q216,166 208,163 Z" fill="#e0f2fe" />
    </g>
    <!-- Twin curved daggers -->
    <path d="M126,336 L68,272 L138,316 Z" fill="#94a3b8" stroke="#f8fafc" stroke-width="1.3" filter="url(#app-soft)" />
    <path d="M274,336 L332,272 L262,316 Z" fill="#94a3b8" stroke="#f8fafc" stroke-width="1.3" filter="url(#app-soft)" />
  `,

  inquisitor_paladin: `
    <circle cx="200" cy="240" r="185" fill="url(#app-vignette)" />
    <!-- Halos of cold steel light -->
    <circle cx="200" cy="146" r="68" fill="none" stroke="rgba(226,232,240,0.35)" stroke-width="1.8" stroke-dasharray="6 6" />
    <!-- Judgment greatsword centered -->
    <line x1="200" y1="210" x2="200" y2="480" stroke="#e2e8f0" stroke-width="6" filter="url(#app-soft)" />
    <line x1="152" y1="258" x2="248" y2="258" stroke="#cbd5e1" stroke-width="5" />
    <!-- Heavy white-silver plate armor -->
    <path d="M84,480 L98,256 L132,202 L268,202 L302,256 L316,480 Z" fill="#101521" stroke="url(#rim-silver)" stroke-width="2.6" />
    <!-- Cracked winged helm -->
    <path d="M158,154 L172,96 L228,96 L242,154 L224,202 L176,202 Z" fill="#1a2232" stroke="#f1f5f9" stroke-width="2" />
    <path d="M170,152 L230,152 M200,104 L200,196" stroke="#090c14" stroke-width="4" />
    <path d="M210,118 L224,142 L214,168" fill="none" stroke="#bae6fd" stroke-width="1.4" opacity="0.8" />
    <g filter="url(#app-glow)">
      <line x1="176" y1="152" x2="192" y2="152" stroke="#bae6fd" stroke-width="3.5" />
      <line x1="208" y1="152" x2="224" y2="152" stroke="#bae6fd" stroke-width="3.5" />
    </g>
  `,

  chained_angel: `
    <circle cx="200" cy="240" r="185" fill="url(#app-vignette)" />
    <!-- Broken white wings -->
    <path d="M168,236 C108,164 46,162 24,218 C64,232 96,262 128,312 L162,286 Z" fill="#1f2433" stroke="url(#rim-silver)" stroke-width="1.8" />
    <path d="M232,236 C288,166 342,174 374,234 C332,248 296,266 270,318 L238,286 Z" fill="#1f2433" stroke="url(#rim-silver)" stroke-width="1.8" />
    <!-- Kneeling figure -->
    <path d="M138,480 L152,262 C158,224 178,208 200,208 C222,208 242,224 248,262 L262,480 Z" fill="#121622" stroke="url(#rim-cyan)" stroke-width="2" />
    <path d="M168,162 C168,120 232,120 232,162 C232,192 216,208 200,208 C184,208 168,192 168,162 Z" fill="#1a1f2e" stroke="#e2e8f0" stroke-width="1.6" />
    <!-- Cracked halo -->
    <ellipse cx="200" cy="96" rx="44" ry="11" fill="none" stroke="#fef3c7" stroke-width="2.4" stroke-dasharray="32 10" filter="url(#app-glow)" />
    <!-- Soft sorrowful glowing eyes -->
    <g filter="url(#app-glow)">
      <ellipse cx="186" cy="166" rx="4" ry="2.2" fill="#e0f2fe" />
      <ellipse cx="214" cy="166" rx="4" ry="2.2" fill="#e0f2fe" />
    </g>
    <!-- Binding silver chains -->
    <g stroke="#cbd5e1" stroke-width="2.8" fill="none" stroke-dasharray="12 6" opacity="0.86">
      <path d="M36,338 Q128,286 200,322 Q272,358 364,296" />
      <path d="M62,218 Q138,298 200,282 Q262,266 346,356" />
    </g>
  `,

  elder_god_shadow: `
    <circle cx="200" cy="230" r="195" fill="url(#app-vignette)" />
    <!-- Looming cosmic silhouette & tendrils -->
    <path d="M116,480 C96,356 84,230 132,118 C164,46 236,46 268,118 C316,230 304,356 284,480 Z" fill="#040814" stroke="url(#rim-cyan)" stroke-width="1.6" opacity="0.94" />
    <g stroke="#0ea5e9" stroke-width="3" fill="none" opacity="0.52" filter="url(#app-soft)">
      <path d="M132,268 C78,304 54,376 34,474" />
      <path d="M162,302 C116,352 104,412 88,480" />
      <path d="M268,268 C322,304 346,376 366,474" />
      <path d="M238,302 C284,352 296,412 312,480" />
    </g>
    <!-- Constellation of pale elder eyes -->
    <g filter="url(#app-glow)">
      <ellipse cx="200" cy="148" rx="16" ry="8" fill="#bae6fd" />
      <circle cx="200" cy="148" r="3.5" fill="#020617" />
      <ellipse cx="152" cy="196" rx="9" ry="4.5" fill="#7dd3fc" />
      <ellipse cx="248" cy="196" rx="9" ry="4.5" fill="#7dd3fc" />
      <ellipse cx="176" cy="240" rx="7" ry="3.5" fill="#e0f2fe" />
      <ellipse cx="224" cy="240" rx="7" ry="3.5" fill="#e0f2fe" />
      <ellipse cx="144" cy="138" rx="5" ry="2.5" fill="#38bdf8" />
      <ellipse cx="256" cy="138" rx="5" ry="2.5" fill="#38bdf8" />
    </g>
  `,

  ghost_captain: `
    <circle cx="200" cy="240" r="180" fill="url(#app-vignette)" />
    <circle cx="200" cy="168" r="78" fill="url(#teal-glow)" />
    <!-- Tattered pirate greatcoat -->
    <path d="M84,480 L108,248 L152,208 L248,208 L292,248 L316,480 Z" fill="#071012" stroke="url(#rim-emerald)" stroke-width="2.2" />
    <!-- Tricorn hat -->
    <path d="M98,136 C140,126 168,68 200,66 C232,68 260,126 302,136 C256,154 144,154 98,136 Z" fill="#0a1618" stroke="#6ee7b7" stroke-width="1.8" />
    <!-- Spectral skull -->
    <path d="M162,150 C164,198 178,220 200,222 C222,220 236,198 238,150 Z" fill="#182726" stroke="#a7f3d0" stroke-width="1.6" />
    <g filter="url(#app-glow)">
      <ellipse cx="182" cy="174" rx="8" ry="6" fill="#34d399" />
      <ellipse cx="218" cy="174" rx="8" ry="6" fill="#34d399" />
    </g>
    <!-- Antique flintlock silhouette -->
    <path d="M250,334 L344,298 L348,314 L268,354 Z" fill="#1f2937" stroke="#a7f3d0" stroke-width="1.5" />
  `,

  mirror_self: `
    <circle cx="200" cy="240" r="185" fill="url(#app-vignette)" />
    <!-- Fractured floating mirror frame shards -->
    <polygon points="104,76 296,76 296,420 104,420" fill="none" stroke="rgba(226,232,240,0.45)" stroke-width="2" />
    <path d="M104,186 L186,216 L248,136 M296,262 L212,244 L148,364" stroke="#bae6fd" stroke-width="1.8" fill="none" opacity="0.72" filter="url(#app-soft)" />
    <!-- Reflected humanoid silhouette -->
    <path d="M126,472 L138,266 C146,222 170,206 200,206 C230,206 254,222 262,266 L274,472 Z" fill="#0d0b22" stroke="url(#rim-astral)" stroke-width="2.2" />
    <path d="M164,154 C164,108 236,108 236,154 C236,190 218,208 200,208 C182,208 164,190 164,154 Z" fill="#14102f" stroke="#e9d5ff" stroke-width="1.6" />
    <!-- Heterochromia luminous eyes -->
    <g filter="url(#app-glow)">
      <ellipse cx="184" cy="158" rx="6" ry="3.2" fill="#38bdf8" />
      <ellipse cx="216" cy="158" rx="6" ry="3.2" fill="#fb7185" />
    </g>
  `,

  godslayer_hunters: `
    <circle cx="200" cy="240" r="190" fill="url(#app-vignette)" />
    <!-- Left hunter -->
    <path d="M36,480 L52,272 C58,218 82,190 108,184 C134,190 156,218 162,272 L176,480 Z" fill="#080a10" stroke="url(#rim-silver)" stroke-width="1.6" opacity="0.88" />
    <!-- Right hunter -->
    <path d="M224,480 L238,272 C244,218 266,190 292,184 C318,190 342,218 348,272 L364,480 Z" fill="#080a10" stroke="url(#rim-silver)" stroke-width="1.6" opacity="0.88" />
    <!-- Center leader -->
    <path d="M114,480 L132,232 C142,164 168,128 200,120 C232,128 258,164 268,232 L286,480 Z" fill="#0c101a" stroke="url(#rim-silver)" stroke-width="2.4" />
    <!-- Three glowing silver rune spears -->
    <g filter="url(#app-glow)">
      <line x1="88" y1="68" x2="108" y2="480" stroke="#e2e8f0" stroke-width="2.6" />
      <polygon points="86,32 96,74 76,72" fill="#bae6fd" />
      <line x1="200" y1="42" x2="200" y2="480" stroke="#f8fafc" stroke-width="3.4" />
      <polygon points="200,8 214,62 186,62" fill="#e0f2fe" />
      <line x1="312" y1="68" x2="292" y2="480" stroke="#e2e8f0" stroke-width="2.6" />
      <polygon points="314,32 324,72 304,74" fill="#bae6fd" />
    </g>
    <!-- Cold hooded visor eyes -->
    <g filter="url(#app-glow)">
      <circle cx="188" cy="176" r="2.8" fill="#e0f2fe" />
      <circle cx="212" cy="176" r="2.8" fill="#e0f2fe" />
    </g>
  `,

  reaper_avatar: `
    <circle cx="200" cy="240" r="185" fill="url(#app-vignette)" />
    <!-- Tall shadowed hood & robe -->
    <path d="M96,480 L118,224 C126,136 156,82 200,72 C244,82 274,136 282,224 L304,480 Z" fill="#090a10" stroke="url(#rim-silver)" stroke-width="2" />
    <path d="M150,148 C156,104 244,104 250,148 C246,204 226,232 200,236 C174,232 154,204 150,148 Z" fill="#030306" stroke="#64748b" stroke-width="1.2" />
    <!-- Calm faint silver glints inside hood -->
    <g filter="url(#app-soft)">
      <circle cx="186" cy="164" r="2.2" fill="#cbd5e1" opacity="0.65" />
      <circle cx="214" cy="164" r="2.2" fill="#cbd5e1" opacity="0.65" />
    </g>
    <!-- Steaming celadon teacup -->
    <circle cx="200" cy="340" r="56" fill="url(#warm-glow)" opacity="0.6" />
    <path d="M174,344 L226,344 L220,368 C216,376 184,376 180,368 Z" fill="#334155" stroke="#a7f3d0" stroke-width="1.8" />
    <ellipse cx="200" cy="344" rx="26" ry="5" fill="#1e293b" stroke="#d1fae5" stroke-width="1.2" />
    <g stroke="#e2e8f0" stroke-width="1.6" fill="none" opacity="0.58" filter="url(#app-soft)">
      <path d="M190,334 Q182,316 192,298 Q200,282 192,268" />
      <path d="M210,334 Q218,314 208,294 Q202,280 212,264" />
    </g>
  `
};

export function buildEntityApparitionSvg(entityId) {
  const body = BODY_MAP[entityId] || BODY_MAP.mirror_self;
  return `<svg class="entity-apparition-svg" viewBox="0 0 400 480" role="img" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">${SHARED_DEFS}${body}</svg>`;
}

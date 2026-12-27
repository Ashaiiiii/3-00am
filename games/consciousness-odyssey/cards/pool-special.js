/* ==========================================================================
   《意識之途：無盡命運》 — 特殊隱藏彩蛋卡池（C121–C122）
     - C121《雙重宿命的裂響》：同一世後天覺醒 2 個以上宿命標籤
     - C122《無名者的石碑》：第 5–7 段仍保持零宿命標籤嘅純粹凡人
   ========================================================================== */

export const POOL_SPECIAL = [
  {
    id: "C121",
    pool: "SPECIAL",
    era: "both",
    category: "宿命衝突",
    icon: "spark",
    title: "雙重宿命的裂響",
    isCausal: true,
    weight: 28,
    requires: { minStep: 4, minDestinyTags: 2 },
    boostWhen: [{ when: { minDestinyTags: 2 }, mult: 3.5 }],
    nodes: {
      start: {
        text: "夜行之間，你胸口突然響起兩聲截然不同嘅鐘鳴！兩股各自屬於唔同道路嘅宿命之力喺你意識深處劇烈衝撞，眼前緩緩浮現兩道散發金藍光芒嘅自己虛影，異口同聲逼問：「呢副身軀，究竟歸邊一條路？」",
        choices: [
          { id: "c121_fuse", label: "唔退半步，強行將兩股衝突嘅命運揉合為一", next: "n_fuse" },
          { id: "c121_suppress", label: "壓制其中一道雜音，換取極致純粹嘅心境", next: "n_suppress" },
          { id: "c121_cancel", label: "順勢引導兩股宿命對撞抵銷，震散所有牽纏", next: "n_cancel" }
        ]
      },
      n_fuse: {
        text: "兩道虛影同時伸手扣住你雙肩，撕裂感沿住脊柱直衝腦海——要守住自我將佢哋強行熔鑄，定係放開執念任由兩股火光同焚？",
        choices: [
          { id: "c121_f_will", label: "咬牙以清醒意志作爐鼎，硬生生鑄成一體", outcomeCheck: {
            baseChance: 0.46,
            stat: "consciousness",
            scale: 0.008,
            bonuses: [
              { when: { anyTags: ["#自由意志", "#夢境織網", "#凡人本心"] }, add: 0.18 }
            ],
            success: {
              text: "金藍兩道光影喺一陣震耳裂響後竟然融化成柔和星金！你體內唔再有爭奪，反而多咗一股超越單一宿命嘅異變共鳴——似乎距離掌握自己嘅法則又近咗一步。",
              effects: { power: 24, consciousness: 14, karma: 8, addTags: ["#雙重宿命"] }
            },
            fail: {
              text: "光影炸裂震得你嘴角溢血！雖然強行壓落咗半股力量，但腦海仍然嗡嗡作響，四周亦隱約有人感應到呢股異常波動。",
              effects: { consciousness: -16, power: 10, threat: 14 }
            }
          }},
          { id: "c121_f_echo", label: "敞開雙臂，任由兩股宿命互相燃燒共鳴", outcome: {
            text: "強烈熱流燒走你身上幾層遲疑，換來狂暴嘅力量感，但意識亦被炙烤得隱隱發痛。",
            effects: { power: 20, consciousness: -8, threat: 10, addTags: ["#雙重宿命"] }
          }}
        ]
      },
      n_suppress: {
        text: "雜音開始退散，你只需要決定：今刻嘅自己，想留低邊一種感覺？",
        choices: [
          { id: "c121_s_power", label: "留住鋒利果決嗰份力道", outcome: {
            text: "冗餘嘅念頭被一刀切開，你嘅目光變得冷冽如刃，行動比以前乾脆得多。",
            effects: { power: 18, consciousness: 10, threat: -8 }
          }},
          { id: "c121_s_clear", label: "留住平靜透徹嗰份清醒", outcome: {
            text: "一場無形暴雨停歇之後，意識海清澈得望得見底，連身上纏住嘅一道舊枷鎖都悄然鬆開。",
            effects: { consciousness: 22, karma: 14, maxAgeDelta: 8, removeOneNegativeTag: true }
          }}
        ]
      },
      n_cancel: {
        text: "兩股宿命即將喺掌心相撞湮滅，你打算將餘波導向邊度？",
        choices: [
          { id: "c121_c_out", label: "向外震散，一口氣抹走纏身嘅殺機與眼線", outcome: {
            text: "無聲衝擊波掃過十里夜霧，所有追蹤你氣息嘅羅盤同線索同時失靈！你終於可以輕裝上路。",
            effects: { threat: -42, consciousness: 10, removeTags: ["#被通緝"] }
          }},
          { id: "c121_c_in", label: "收歸體內化作溫和餘暉，滋養凡軀", outcome: {
            text: "喧囂盡退，只留下一口異常溫厚嘅元氣緩緩流過胸口，歲月似乎對你溫柔咗幾分。",
            effects: { threat: -30, maxAgeDelta: 10, karma: 12 }
          }}
        ]
      }
    }
  },
  {
    id: "C122",
    pool: "SPECIAL",
    era: "mortal",
    category: "凡人彩蛋",
    icon: "pillar",
    title: "無名者的石碑",
    isCausal: true,
    weight: 55,
    requires: { minStep: 5, maxStep: 7, maxDestinyTags: 0 },
    boostWhen: [{ when: { maxDestinyTags: 0, minStep: 5, maxStep: 7 }, mult: 6.0 }],
    nodes: {
      start: {
        text: "行到荒原深處，一座冇刻任何文字嘅青石碑竟然喺你靠近時亮起柔和微光。石碑傳來一道溫厚低聲：「王冠、賭局、星火、禁書……你行咗咁遠，仍然冇俾任何宿命定義。無名嘅凡人，你想留低啲咩？」",
        choices: [
          { id: "c122_carve", label: "伸手喺石碑上，刻下屬於自己嘅名字", next: "n_carve" },
          { id: "c122_shatter", label: "拾起石塊砸碎無字碑，連「無名者」都唔肯被稱呼", next: "n_shatter" },
          { id: "c122_rest", label: "乜都唔改亦唔問，只係靠住石碑安靜歇一晚", outcome: {
            text: "石碑餘溫陪你瞓咗今世最安穩嘅一覺。天光再醒時，身心輕盈得似卸低咗所有塵埃。",
            effects: { consciousness: 14, maxAgeDelta: 8, karma: 8, threat: -10 }
          }}
        ]
      },
      n_carve: {
        text: "你指尖掂到溫熱石面，金光靜靜沿著每一筆劃流動。你想用咩心情刻低呢個名字？",
        choices: [
          { id: "c122_cv_gratitude", label: "平靜寫落，多謝自己仍然記得做凡人嘅溫度", outcome: {
            text: "石碑化作一縷暖金色光點融入胸口！你覺醒咗 凡人本心——從此無論係古神低語抑或深淵誘惑，都好難再動搖你嘅靈台。",
            effects: { consciousness: 22, maxAgeDelta: 16, karma: 14, threat: -12, addTags: ["#凡人本心"] }
          }},
          { id: "c122_cv_vow", label: "用力刻深，立誓永遠唔向神魔低頭", outcome: {
            text: "碑面震出一圈澄澈金紋！覺醒 凡人本心 之餘，骨子裡亦多咗一份唔怕強權嘅底氣。",
            effects: { consciousness: 20, power: 10, maxAgeDelta: 14, karma: 10, threat: -12, addTags: ["#凡人本心"] }
          }}
        ]
      },
      n_shatter: {
        text: "無字石碑轟然裂開，碎石之中飄出一點自由嘅微風同溫熱石芯——",
        choices: [
          { id: "c122_sh_walk", label: "唔回頭，拍拍衣塵繼續獨行", outcome: {
            text: "風聲喺背後大笑三聲，似係為你呢份徹底唔受拘束嘅傲氣喝采。",
            effects: { power: 16, consciousness: 14, threat: -14, addTags: ["#自由意志"] }
          }},
          { id: "c122_sh_shard", label: "收起嗰塊溫熱石芯留作念想", outcome: {
            text: "石芯唔會俾你任何頭銜，只係靜靜護住你唔易迷失於荒唐亂世。",
            effects: { power: 12, consciousness: 16, maxAgeDelta: 10, threat: -10 }
          }}
        ]
      }
    }
  }
];

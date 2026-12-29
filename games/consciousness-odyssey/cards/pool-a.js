/* ==========================================================================
   卡池 A（C001–C015）：意識起點與旅途初遇
   ========================================================================== */

export const POOL_A = [
  {
    "id": "C001",
    "pool": "A",
    "era": "both",
    "category": "星界初遇",
    "icon": "☄️",
    "title": "墜落星輝的岔路",
    "weight": 12,
    "mutations": [
      {
        "when": {
          "originIds": [
            "astral_phantom"
          ]
        },
        "badge": "前世宿命：星界遺火",
        "text": "夜晚嘅荒原岔路無端端靜咗落嚟，一顆仲冒住幽藍煙霧嘅星石斜插喺泥地中央——佢表面嘅裂縫竟然同你胸口原本嗰簇星火同步跳動，似係喺度呼喚同源嘅異界殘影歸位。"
      },
      {
        "when": {
          "originIds": [
            "forbidden_apprentice"
          ]
        },
        "badge": "前世宿命：禁書學者",
        "nodeId": "n_arcana",
        "text": "禁書塔殘卷嘅星象符號即時喺你腦海浮現——你一眼就認出呢道解析陣圖，輕鬆讀出星石內裡古遠觀測者跌落凡間嘅信標座標。"
      }
    ],
    "nodes": {
      "start": {
        "text": "夜晚嘅荒原岔路無端端靜咗落嚟，一顆仲冒住幽藍煙霧嘅星石斜插喺泥地中央。表面嘅細裂縫一呼一吸咁閃，好似有嘢喺入面搵緊你。",
        "choices": [
          {
            "id": "c1_touch",
            "label": "伸手觸碰滾燙星石",
            "tone": "astral",
            "next": "n_touch"
          },
          {
            "id": "c1_arcana",
            "label": "靜下心神，試著感應石面流動嘅古怪紋路",
            "tone": "arcane",
            "next": "n_arcana"
          },
          {
            "id": "c1_pass",
            "label": "唔好惹麻煩，繞路行",
            "tone": "neutral",
            "outcome": {
              "text": "你兜咗個大圈避開隕石坑，身後隱約傳來一陣細碎星鳴。平安穩陣，但錯過咗場異界奇緣。",
              "effects": {
                "consciousness": 12,
                "threat": -6,
                "power": -15
              }
            }
          }
        ]
      },
      "n_touch": {
        "text": "掌心一掂上去，暖意順住血管直衝腦海——星石裡面其實藏住一小簇唔會熄嘅異界火種。你諗緊點處理佢：",
        "choices": [
          {
            "id": "c1_absorb",
            "label": "屏息迎向掌心嗰縷溫熱星光",
            "tone": "astral",
            "outcome": {
              "text": "眼前驟然炸開滿天銀屑，再睜眼時你感覺到意識比以前清醒得多，胸口亦多咗一點溫熱嘅 微溫星光。",
              "effects": {
                "consciousness": 16,
                "karma": 12,
                "threat": 12,
                "addTags": [
                  "#星辰火種"
                ]
              }
            }
          },
          {
            "id": "c1_sell",
            "label": "用黑布包好，賣去下一個黑市",
            "tone": "gold",
            "outcome": {
              "text": "黑市買家雙眼發光咁拍低一袋金幣，你轉身走人。袋重咗、勢力厚咗，但星光同時引來幾道唔懷好意嘅目光。",
              "effects": {
                "power": 18,
                "karma": -16,
                "threat": 12
              }
            }
          },
          {
            "id": "c1_shard",
            "label": "只削走外殼碎屑留作護身",
            "tone": "neutral",
            "next": "n_shard"
          }
        ]
      },
      "n_shard": {
        "text": "星石裂開一道細縫，碎屑化作兩點光塵，一點飛向你眉心，一點墜入泥土。",
        "choices": [
          {
            "id": "c1_s_eye",
            "label": "接住飛向眉心嗰點",
            "tone": "astral",
            "outcome": {
              "text": "眉心微涼，視野邊緣多咗層淡淡星軌，往後望穿幻象容易得多。",
              "effects": {
                "consciousness": 16,
                "addTags": [
                  "#星辰火種"
                ],
                "power": -12
              }
            }
          },
          {
            "id": "c1_s_bury",
            "label": "將餘燼埋返泥土祝福荒原",
            "tone": "good",
            "outcome": {
              "text": "乾裂泥地即刻抽出一芽銀白色嫩葉。你感覺心頭一鬆，業力靜靜回暖。",
              "effects": {
                "consciousness": 14,
                "karma": 14,
                "threat": 14
              }
            }
          }
        ]
      },
      "n_arcana": {
        "text": "你凝神望住石面扭曲嘅光紋，腦海竟然本能咁勾勒出對應嘅星界脈絡——原本只係凡人嘅你，竟然喺呢一刻意外叩開咗秘術之門！原來呢顆星石係古遠觀測者跌落凡間嘅信標。",
        "choices": [
          {
            "id": "c1_a_copy",
            "label": "記低星圖並抽走微弱感知波",
            "tone": "arcane",
            "outcome": {
              "text": "你冇硬搶本源，只係完美抄低咗整條星界波長，連帶喚醒咗體內嘅 秘術直覺。",
              "effects": {
                "consciousness": 18,
                "power": 12,
                "addTags": [
                  "#秘術感知"
                ],
                "threat": 15
              }
            }
          },
          {
            "id": "c1_a_overload",
            "label": "逆轉陣圖强行搾乾星石",
            "tone": "danger",
            "outcome": {
              "text": "星石轟然炸裂，狂暴星能灌滿經脈！你強行記住雙重知識，但腦海亦嗡嗡作響咗幾日。",
              "effects": {
                "consciousness": -18,
                "power": 16,
                "threat": 16,
                "addTags": [
                  "#星辰火種",
                  "#秘術感知"
                ]
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C002",
    "pool": "A",
    "era": "mortal",
    "category": "煉金奇遇",
    "icon": "⚗️",
    "title": "迷霧酒館的煉金術師",
    "weight": 12,
    "nodes": {
      "start": {
        "text": "酒館角落坐住個滿身焦痕嘅老煉金術師，枱面排開三支發緊光嘅試管——金色、紫色、同埋透明到好似冇裝嘢嘅清露。佢咧嘴一笑：「有緣人，飲一支？唔收錢，淨係想記低實驗數據。」",
        "choices": [
          {
            "id": "c2_gold",
            "label": "試飲滾燙金色試管",
            "tone": "gold",
            "next": "n_gold"
          },
          {
            "id": "c2_purple",
            "label": "飲下閃爍紫色試管",
            "tone": "arcane",
            "fateFlip": {
              "title": "紫色試管・秘藥盲試",
              "subtitle": "紫霧喺玻璃管內旋轉——飲落去究竟會激發潛能、烈性淬體，抑或引發幻毒？",
              "outcomes": {
                "great": {
                  "label": "大吉奇遇",
                  "headline": "奇效潛能・敏銳覺醒",
                  "text": "冰涼紫液順喉化作星電！身體反應與感知大幅躍升，只係微微引起酒館暗處幾道目光。",
                  "effects": {
                    "power": 16,
                    "consciousness": 14,
                    "threat": 12,
                    "incMetaCounter": "mysteryPotionsDrunk"
                  },
                  "sound": "immortal"
                },
                "mid": {
                  "label": "中等收穫",
                  "headline": "辣冰交迫・微增戰力",
                  "text": "一股又辣又冰嘅氣流掃過全身，戰鬥反應明顯提速，但眼角隱約閃過幾縷殘影。",
                  "effects": {
                    "power": 18,
                    "consciousness": -12,
                    "threat": 14,
                    "incMetaCounter": "mysteryPotionsDrunk"
                  }
                },
                "peril": {
                  "label": "驚險代價",
                  "headline": "紫色幻毒・精神動盪",
                  "text": "藥性猛烈衝上腦海！你扶住木枱嘔出陣陣紫煙，雖然逼出幾分兇悍氣息，神智卻大受震盪。",
                  "effects": {
                    "consciousness": -14,
                    "power": 12,
                    "threat": 18,
                    "incMetaCounter": "mysteryPotionsDrunk"
                  },
                  "sound": "demon"
                }
              }
            }
          },
          {
            "id": "c2_clear",
            "label": "揀最穩陣嘅透明清露",
            "tone": "good",
            "next": "n_clear"
          },
          {
            "id": "c2_talk",
            "label": "唔飲住，先同佢探討煉金理論",
            "tone": "neutral",
            "outcome": {
              "text": "傾咗半晚，老頭見你思路咁清，臨走塞咗份《星露手抄殘卷》俾你，令未來煉丹更順手。",
              "effects": {
                "consciousness": 16,
                "karma": 12,
                "addTags": [
                  "#秘術感知"
                ],
                "threat": 14
              }
            }
          }
        ]
      },
      "n_gold": {
        "text": "金色液體啱啱掂到舌尖就沸騰起嚟！老術師急急腳遞過一小撮藍灰色星塵：「想唔想加埋催化劑搏一搏？穩陣收手定去盡佢？」",
        "choices": [
          {
            "id": "c2_gold_push",
            "label": "加入藍灰星塵，睇吓會變成咩模樣",
            "tone": "astral",
            "fateFlip": {
              "title": "煉金催化・三命盲試",
              "subtitle": "沸騰金液喺三張命運牌之間翻湧——大吉成仙、半成傷身，定係藥火反噬？",
              "outcomes": {
                "great": {
                  "label": "大吉奇遇",
                  "headline": "賢者之露・停駐歲月",
                  "text": "金光貫穿成副軀體！老術師跪喺地上激動到喊——奇蹟居然真係喺一間爛酒館發生咗，你嘅衰老從呢刻起徹底停低！但異象亦引來暗處目光。",
                  "effects": {
                    "consciousness": 16,
                    "power": 12,
                    "threat": 14,
                    "setImmortal": "迷霧酒館金液奇蹟",
                    "incMetaCounter": "mysteryPotionsDrunk"
                  },
                  "sound": "immortal"
                },
                "mid": {
                  "label": "中等收穫",
                  "headline": "半成秘藥・延壽添力",
                  "text": "藥力喺胸口劇震，燒走你幾分神智，卻勉強煉成半份精華——力量暴漲之餘，壽元上限亦靜靜多出十二年。",
                  "effects": {
                    "power": 18,
                    "consciousness": -14,
                    "threat": 12,
                    "incMetaCounter": "mysteryPotionsDrunk"
                  }
                },
                "peril": {
                  "label": "驚險代價",
                  "headline": "藥火反噬・氣血虧損",
                  "text": "星塵與金液瞬間爆開！你咳咗一晚金血，神智震盪兼加速衰老，酒館更被炸穿惹來四方追查。",
                  "effects": {
                    "consciousness": -14,
                    "ageDelta": 8,
                    "threat": 12,
                    "incMetaCounter": "mysteryPotionsDrunk"
                  },
                  "sound": "demon"
                }
              }
            }
          },
          {
            "id": "c2_gold_safe",
            "label": "見好就收，慢慢煉化",
            "tone": "good",
            "outcome": {
              "text": "你壓住貪念緩緩吐納，金色藥力化作暖流修補暗傷，整個人精神爽利，壽元亦靜靜延長。",
              "effects": {
                "consciousness": 14,
                "karma": 12,
                "incMetaCounter": "mysteryPotionsDrunk",
                "threat": 14
              }
            }
          }
        ]
      },
      "n_clear": {
        "text": "清露落肚涼浸浸，好似一陣忘川河風吹散晒全身污垢。你感覺到身上嘅枷鎖微微鬆動——",
        "choices": [
          {
            "id": "c2_clear_cleanse",
            "label": "將清露集中引向契約／詛咒烙印",
            "tone": "good",
            "outcome": {
              "text": "一道白煙從肩頭冒出，你身上最麻煩嘅一條負面枷鎖被徹底洗走！",
              "effects": {
                "consciousness": 18,
                "threat": -6,
                "removeOneNegativeTag": true,
                "incMetaCounter": "mysteryPotionsDrunk",
                "power": -14
              }
            }
          },
          {
            "id": "c2_clear_vital",
            "label": "靜靜飲落，感受清涼流過胸口",
            "tone": "astral",
            "outcome": {
              "text": "腦海積聚多時嘅雜念全部清空，連眼底世界都變得格外透徹。",
              "effects": {
                "consciousness": 16,
                "karma": 14,
                "incMetaCounter": "mysteryPotionsDrunk",
                "threat": 14
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C003",
    "pool": "A",
    "era": "both",
    "category": "旅途奇遇",
    "icon": "🎶",
    "title": "營火旁的盲眼琴女",
    "weight": 12,
    "mutations": [
      {
        "when": {
          "originIds": [
            "dream_weaver"
          ]
        },
        "badge": "前世宿命：夢境織者",
        "text": "山道邊嘅營火微微跳動。雙眼蒙住白絲帶嘅盲眼琴女仲未等你行近，手指已經按停琴弦，微微仰頭一笑：「呢陣銀絲織夢嘅味道……你係嗰位喺睡夢夾縫入面行過千回嘅織夢人？難怪我摸唔到你條命線嘅邊界。」"
      }
    ],
    "nodes": {
      "start": {
        "text": "細雨停咗之後，山道邊有堆孤零零嘅營火。一個雙眼蒙住白絲帶嘅琴女輕輕撥弦，你仲未行近佢就笑住開口：「你身上嘅味道好特別呀——唔似淨係活過一次嘅人。」",
        "choices": [
          {
            "id": "c3_share",
            "label": "坐低同佢分享自己嘅經歷",
            "tone": "good",
            "outcome": {
              "text": "佢將你講過嘅悲喜全部譜成一段溫柔短曲。最後一粒音散開時，你感覺內心嗰啲裂痕靜靜癒合咗。",
              "effects": {
                "consciousness": 18,
                "power": -12,
                "karma": 14,
                "threat": -6
              }
            }
          },
          {
            "id": "c3_ask",
            "label": "追問佢點解可以睇穿你",
            "tone": "astral",
            "next": "n_ask"
          },
          {
            "id": "c3_guard",
            "label": "保持戒備，趁佢仲彈緊就離開",
            "tone": "neutral",
            "outcome": {
              "text": "你無聲退入樹影，琴聲喺身後停咗兩秒，又繼續悠悠響起。冇惹到麻煩，亦冇得到啟示。",
              "effects": {
                "power": 12,
                "threat": 12
              }
            }
          }
        ]
      },
      "n_ask": {
        "text": "琴女將耳仔貼向琴身，彷彿喺度聽緊命運琴弦震動：「我睇唔見皮囊，只睇得見線。你想我幫你摸一摸『長生嗰條線』，定係『死劫嗰條線』？」",
        "choices": [
          {
            "id": "c3_life",
            "label": "算一算長生之機",
            "tone": "astral",
            "outcome": {
              "text": "「往星海、古樹或者爐火裡搵啦，不過每樣都有價錢。」佢輕點你額頭，留低一縷清醒。",
              "effects": {
                "consciousness": 18,
                "addTags": [
                  "#預知之眼"
                ],
                "threat": 14
              }
            }
          },
          {
            "id": "c3_death",
            "label": "算一算今世嘅死劫",
            "tone": "arcane",
            "outcome": {
              "text": "「刀嚟喺暗巷，火嚟自高塔，債嚟自紅字。」聽完佢嘅低語，你眼眸一凝，往後察覺殺機敏銳咗幾倍！",
              "effects": {
                "consciousness": 14,
                "karma": -12,
                "threat": 12,
                "addTags": [
                  "#預知之眼"
                ]
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C004",
    "pool": "A",
    "era": "both",
    "category": "古墓遺蹟",
    "icon": "⚱️",
    "title": "黃沙古墓雙生石棺",
    "weight": 11,
    "nodes": {
      "start": {
        "text": "風沙吹開咗一座沉埋千年嘅石階。墓室正中並排擺住兩副石棺：左邊刻滿赤紅太陽紋，隱約有心跳聲；右邊鑲滿銀白星鏡，冷冽得令人精神一震。",
        "choices": [
          {
            "id": "c4_left",
            "label": "推開左邊赤紅石棺",
            "tone": "danger",
            "next": "n_left"
          },
          {
            "id": "c4_right",
            "label": "推開右邊星鏡石棺",
            "tone": "astral",
            "next": "n_right"
          },
          {
            "id": "c4_bow",
            "label": "合十鞠躬，尊重死者唔開棺",
            "tone": "good",
            "outcome": {
              "text": "你臨出墓門前，腳邊沙土自動裂開，露出一小瓶保存完好嘅古神聖油。善念總有回音。",
              "effects": {
                "karma": 14,
                "consciousness": 16,
                "threat": 14
              }
            }
          }
        ]
      },
      "n_left": {
        "text": "石棺入面冇骸骨，只有一粒仍然「卜通、卜通」跳動嘅紅寶石心臟！牆壁象形文字警告：凡奪心者，法老必跨海索命。",
        "choices": [
          {
            "id": "c4_swallow",
            "label": "一不做二不休，吞下紅寶石心臟！",
            "tone": "danger",
            "outcome": {
              "text": "狂熱王權力量轟然炸開，但胸口亦浮現一道燙金嘅 法老詛咒。你知道呢筆數遲早有人上門追。",
              "effects": {
                "power": 22,
                "karma": -12,
                "threat": 14,
                "addTags": [
                  "#法老印記"
                ],
                "queueCards": [
                  {
                    "cardId": "C096",
                    "delay": [
                      3,
                      6
                    ],
                    "priority": 145
                  }
                ]
              }
            }
          },
          {
            "id": "c4_sell_heart",
            "label": "裝入鉛盒，帶去黑市放售",
            "tone": "gold",
            "outcome": {
              "text": "寶石離棺一刻發出細微尖叫，你迅速賣俾外域富商換咗一大筆資源，但心頭總覺得背後有人盯住。",
              "effects": {
                "power": 12,
                "karma": -14,
                "threat": 18
              }
            }
          },
          {
            "id": "c4_tomb_gambit",
            "label": "摸索石棺暗格入面三隻密封金匣",
            "tone": "astral",
            "fateFlip": {
              "title": "古墓陪葬金匣・三選一",
              "subtitle": "三隻積滿黃沙嘅金匣刻住唔同符紋——邊一隻藏住生機、古力，抑或法老詛咒？",
              "outcomes": {
                "great": {
                  "label": "大吉奇遇",
                  "headline": "不朽金油・生機湧現",
                  "text": "金匣內躺住一瓶仍然發光嘅太陽聖油！你服下之後精神飽滿、壽元上限暴漲，但墓室微震引動咗外界目光。",
                  "effects": {
                    "power": 12,
                    "consciousness": 14,
                    "threat": 14
                  },
                  "sound": "immortal"
                },
                "mid": {
                  "label": "中等收穫",
                  "headline": "古朝秘刃・煞氣入骨",
                  "text": "你抽中一把生滿銅綠但鋒利如初嘅祭祀短刀。權能大漲，但身上亦多咗股令人畏懼嘅陰煞。",
                  "effects": {
                    "power": 14,
                    "threat": 18,
                    "karma": -14
                  }
                },
                "peril": {
                  "label": "驚險代價",
                  "headline": "毒沙噴湧・法老印記",
                  "text": "一陣黑金色咒沙撲面而來！你雖然狼狽逃出，卻已折損光陰兼被刻下 法老印記，追索遲早降臨。",
                  "effects": {
                    "ageDelta": 7,
                    "threat": 16,
                    "addTags": [
                      "#法老印記"
                    ],
                    "queueCards": [
                      {
                        "cardId": "C096",
                        "delay": [
                          3,
                          5
                        ],
                        "priority": 130
                      }
                    ]
                  },
                  "sound": "demon"
                }
              }
            }
          }
        ]
      },
      "n_right": {
        "text": "星鏡石棺空無一物，只豎立住一面澄澈如水嘅古星鏡，鏡面浮動住無數陌生卻似曾相識嘅身影。",
        "choices": [
          {
            "id": "c4_mirror_self",
            "label": "直視鏡中自己嘅雙眼",
            "tone": "astral",
            "outcome": {
              "text": "雜訊一瞬退散，鏡中人向你微微點頭。你嘅意識從未如此凝實清醒。",
              "effects": {
                "consciousness": 16,
                "threat": 12
              }
            }
          },
          {
            "id": "c4_mirror_read",
            "label": "伸手觸碰前人留下嘅記憶層",
            "tone": "arcane",
            "outcome": {
              "text": "海量古墓建築與星陣知識湧入腦海，代價係頭隱隱作痛。",
              "effects": {
                "consciousness": -14,
                "power": 12,
                "addTags": [
                  "#秘術感知"
                ]
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C005",
    "pool": "A",
    "era": "both",
    "category": "災疫試煉",
    "icon": "🌫️",
    "title": "被封鎖的灰霧瘟疫城",
    "weight": 11,
    "nodes": {
      "start": {
        "text": "厚重灰霧吞沒咗整座邊境大城，守門兵士全部驚到鎖死城門。霧入面傳來唔似人類嘅咀嚼聲——居民話有人一夜之間白晒頭髮、老死喺街頭。",
        "choices": [
          {
            "id": "c5_enter",
            "label": "冒險入城搵瘟疫源頭",
            "tone": "good",
            "next": "n_enter"
          },
          {
            "id": "c5_spell",
            "label": "留喺城外，以秘術遠距擊碎鎮魂碑",
            "tone": "arcane",
            "outcome": {
              "text": "符光劃開灰霧擊裂邪碑，霧氣散去一半，城民保住半條命，你亦冇直接沾染毒氣。",
              "effects": {
                "consciousness": -12,
                "power": 14,
                "karma": 16,
                "threat": -6
              }
            }
          },
          {
            "id": "c5_leave",
            "label": "以濕布掩實口鼻，繞遠路離開",
            "tone": "neutral",
            "outcome": {
              "text": "身後嘅哭喊聲好快俾灰霧吞沒。你活得穩陣，但心裡總覺得壓住嚿石頭。",
              "effects": {
                "karma": -16,
                "threat": -6,
                "power": -14
              }
            }
          }
        ]
      },
      "n_enter": {
        "text": "你喺乾涸水井底搵到源頭——一條啃食人類光陰嘅透明巨蟲「噬時蟲」。佢被驚動後即刻縮成一團，散發出香甜又致命嘅時間氣息。",
        "choices": [
          {
            "id": "c5_slay",
            "label": "拔刃斬殺噬時蟲，拯救全城！",
            "tone": "good",
            "outcome": {
              "text": "巨蟲化成無數金色光粒倒流返居民身上，灰霧瞬間散盡！全城跪地歡呼，你嘅名聲同壽元一齊暴漲。",
              "effects": {
                "consciousness": 14,
                "power": 16,
                "karma": 19,
                "threat": 14,
                "setFlags": {
                  "plagueCured": true
                }
              }
            }
          },
          {
            "id": "c5_tame",
            "label": "試圖將嗰股時間氣息收為己用",
            "tone": "danger",
            "outcome": {
              "text": "冰冷時間流湧入心脈，你一下子年輕咗唔少，但成座城嘅怨氣同殺機瞬間鎖死咗你！",
              "effects": {
                "karma": -24,
                "power": 18,
                "threat": 24,
                "ageDelta": -8,
                "addTags": [
                  "#被通緝"
                ]
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C006",
    "pool": "A",
    "era": "both",
    "category": "武鬥傳奇",
    "icon": "⚔️",
    "title": "浮空競技場無敗劍聖",
    "weight": 11,
    "nodes": {
      "start": {
        "text": "鐵鍊懸吊喺雲端嘅競技場人聲鼎沸。無敗劍聖抱胸企喺中央，腰間掛住一把會自己嗡鳴嘅銀白長劍。主持人叫到拆天：「邊個夠膽上去接三招？」",
        "choices": [
          {
            "id": "c6_fight",
            "label": "縱身跳上擂台正面挑戰",
            "tone": "gold",
            "next": "n_fight"
          },
          {
            "id": "c6_bet",
            "label": "留喺台下買外圍賭局",
            "tone": "neutral",
            "fateFlip": {
              "title": "競技場外圍・三賠押注",
              "subtitle": "喧嘩賭盤擺開三張賠率牌——冷門翻倍、小賺離場，定係被莊家殺豬？",
              "outcomes": {
                "great": {
                  "label": "大吉奇遇",
                  "headline": "冷門爆冷・重注翻倍",
                  "text": "你睇穿劍聖今朝落台時左腳微跛，重注爆冷大賺一筆橫財，順手覺醒賭桌膽色，亦引來賭坊暗哨盯梢。",
                  "effects": {
                    "power": 12,
                    "consciousness": 12,
                    "karma": -12,
                    "threat": 16,
                    "addTags": [
                      "#命運賭徒"
                    ]
                  },
                  "sound": "immortal"
                },
                "mid": {
                  "label": "中等收穫",
                  "headline": "小賺離場・摸清門路",
                  "text": "賠率唔算誇張，但你穩穩賺咗筆盤纏並喺黑市打通幾條門路。",
                  "effects": {
                    "power": 14,
                    "karma": -12,
                    "threat": 12
                  }
                },
                "peril": {
                  "label": "驚險代價",
                  "headline": "莊家殺豬・反被盯上",
                  "text": "擂台忽然爆出假賽！莊家吞走你嘅押注之餘，仲記住你個樣派人跟蹤。",
                  "effects": {
                    "power": -14,
                    "consciousness": -14,
                    "threat": 12
                  },
                  "sound": "demon"
                }
              }
            }
          },
          {
            "id": "c6_watch",
            "label": "坐喺高處靜觀偷師",
            "tone": "astral",
            "outcome": {
              "text": "你將佢每一記轉身與換氣拆成軌跡記喺意識深處，雖然冇搶到劍，但戰鬥直覺精進一大截。",
              "effects": {
                "power": 18,
                "consciousness": 14,
                "threat": 15
              }
            }
          }
        ]
      },
      "n_fight": {
        "text": "劍氣刮得臉頰生痛！劍聖第二招直刺咽喉，但你忽然感覺到佢收劍嗰零點一秒有條極細嘅空隙。",
        "choices": [
          {
            "id": "c6_brute",
            "label": "正面迎上劍鋒，硬撼到底",
            "tone": "danger",
            "outcomeCheck": {
              "baseChance": 0.42,
              "stat": "power",
              "scale": 0.008,
              "bonuses": [
                {
                  "when": {
                    "anyTags": [
                      "#機械義體",
                      "#龍鱗庇護"
                    ]
                  },
                  "add": 0.14
                }
              ],
              "success": {
                "text": "雙刃撞出滿天火花，劍聖退咗三步之後朗聲大笑，解下腰間 破曉聖劍 雙手奉上：「呢把劍終於搵到下一個主人。」",
                "effects": {
                  "power": 16,
                  "karma": 16,
                  "addTags": [
                    "#破曉聖劍"
                  ],
                  "threat": 15
                }
              },
              "fail": {
                "text": "你被劍背一記拍飛落擂台邊緣，胸骨隱痛咗成個月，好在劍聖冇下殺手。",
                "effects": {
                  "consciousness": -18,
                  "power": 14,
                  "threat": 16
                }
              }
            }
          },
          {
            "id": "c6_predict",
            "label": "預判死角，點中佢手腕脈門",
            "tone": "astral",
            "outcomeCheck": {
              "baseChance": 0.45,
              "stat": "consciousness",
              "scale": 0.007,
              "bonuses": [
                {
                  "when": {
                    "anyTags": [
                      "#預知之眼",
                      "#高維視角"
                    ]
                  },
                  "add": 0.35
                }
              ],
              "success": {
                "text": "全場靜咗足足兩秒——你兩指精準停喺劍聖脈門前！佢搖頭苦笑，將 破曉聖劍 拋咗入你懷中。",
                "effects": {
                  "consciousness": 14,
                  "power": 18,
                  "karma": 16,
                  "threat": 16,
                  "addTags": [
                    "#破曉聖劍"
                  ]
                }
              },
              "fail": {
                "text": "對方快咗半拍收招，劃傷你衣袖。雖然輸咗一招，但全場觀眾都為你嘅膽色鼓掌。",
                "effects": {
                  "power": 16,
                  "consciousness": -12,
                  "karma": 12
                }
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C007",
    "pool": "A",
    "era": "mortal",
    "category": "黑市奇談",
    "icon": "⚖️",
    "title": "黑市盡頭的命運天平",
    "weight": 10,
    "nodes": {
      "start": {
        "text": "地底黑市最深處掛住一座冇指針嘅青銅天平。蒙面商人低聲道：「呢度乜都換得，淨係睇你捨唔捨得攞『生命』或者『本事』擺上去。」",
        "choices": [
          {
            "id": "c7_life_for_power",
            "label": "將幾載光陰放上左側銅盤",
            "tone": "danger",
            "outcome": {
              "text": "青銅托盤咔嚓下沉，你感覺雙手瞬間多咗搬山倒海嘅力氣，但照鏡時鬢角多咗幾條銀絲。",
              "effects": {
                "maxAgeDelta": -8,
                "power": 20,
                "threat": 14
              }
            }
          },
          {
            "id": "c7_power_for_life",
            "label": "將一身鋒芒放上右側銅盤",
            "tone": "good",
            "outcome": {
              "text": "一身戾氣化作青煙被天平吞噬，換嚟一場輕盈深沉嘅呼吸，壽元上限靜靜推遠。",
              "effects": {
                "power": -14,
                "consciousness": 14,
                "threat": -6
              }
            }
          },
          {
            "id": "c7_clean",
            "label": "買一套天衣無縫嘅假身份",
            "tone": "gold",
            "next": "n_clean"
          },
          {
            "id": "c7_refuse",
            "label": "拒絕交易，轉身行返地面",
            "tone": "neutral",
            "outcome": {
              "text": "命運嘅帳唔需要靠外人稱重，你帶住清醒離開黑市。",
              "effects": {
                "consciousness": 14,
                "threat": 14
              }
            }
          }
        ]
      },
      "n_clean": {
        "text": "商人從櫃底摸出一疊蓋好真印章嘅過關文書：「要連通緝令一齊抹走，定係淨係做個低調過客？」",
        "choices": [
          {
            "id": "c7_c_wanted",
            "label": "徹底抹走通緝令與懸賞記錄",
            "tone": "good",
            "outcome": {
              "text": "第二日街口嘅畫像全數撕落嚟換上新紙。你終於可以唔使戴兜帽咁曬太陽。",
              "effects": {
                "threat": -13,
                "power": -12,
                "removeTags": [
                  "#被通緝"
                ]
              }
            }
          },
          {
            "id": "c7_c_low",
            "label": "只買幾張假通關文牒備用",
            "tone": "neutral",
            "outcome": {
              "text": "袋多幾重身份，行暗巷都安心唔少。",
              "effects": {
                "threat": -7,
                "karma": -12,
                "consciousness": -12
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C008",
    "pool": "A",
    "era": "both",
    "category": "自然神蹟",
    "icon": "🌳",
    "title": "千年世界樹的心跳",
    "weight": 10,
    "nodes": {
      "start": {
        "text": "穿越翡翠霧林後，一棵頂穿雲層嘅巨樹出現眼前。樹幹深處傳來緩慢而澎湃嘅「咚、咚」聲，一顆散發金輝嘅禁果就掛喺垂低嘅枝條上。",
        "choices": [
          {
            "id": "c8_fruit",
            "label": "伸手摘下金色禁果",
            "tone": "gold",
            "next": "n_fruit"
          },
          {
            "id": "c8_meditate",
            "label": "靠住樹根閉目冥想",
            "tone": "good",
            "outcome": {
              "text": "整片森林嘅風聲溫柔咁抱住你，連最深層嘅焦躁都融化晒。世界樹悄悄將你列為友人。",
              "effects": {
                "consciousness": 16,
                "karma": 14,
                "maxAgeDelta": 4,
                "addTags": [
                  "#自然賜福"
                ],
                "power": -14
              }
            }
          },
          {
            "id": "c8_cut",
            "label": "偷偷砍下一截樹枝做武器",
            "tone": "danger",
            "outcome": {
              "text": "樹枝斷裂一刻滲出金綠色汁液，成個森林突然死一樣寂靜。你拎走咗神木，但亦種下咗自然復仇嘅種子。",
              "effects": {
                "power": 18,
                "karma": -24,
                "threat": 14,
                "queueCards": [
                  {
                    "cardId": "C097",
                    "delay": [
                      3,
                      6
                    ],
                    "priority": 140
                  }
                ]
              }
            }
          }
        ]
      },
      "n_fruit": {
        "text": "禁果一入口就化成兩股清流：一股想湧上雙眼，另一股想沉入心脈。你只有一瞬時間決定：",
        "choices": [
          {
            "id": "c8_eyes",
            "label": "將清流引入雙眼",
            "tone": "astral",
            "outcome": {
              "text": "雙眸閃過翠金細紋，萬物嘅脈絡與殺機瞬間無所遁形。",
              "effects": {
                "consciousness": 12,
                "karma": 16,
                "addTags": [
                  "#預知之眼",
                  "#自然賜福"
                ],
                "threat": 14
              }
            }
          },
          {
            "id": "c8_heart",
            "label": "引導清流直灌心脈！",
            "tone": "astral",
            "outcomeCheck": {
              "baseChance": 0.35,
              "stat": "karma",
              "scale": 0.008,
              "bonuses": [
                {
                  "when": {
                    "minStats": {
                      "karma": 25
                    }
                  },
                  "add": 0.32
                }
              ],
              "success": {
                "text": "世界樹認可咗你靈魂入面嘅純善與堅韌，整條心脈長出光之年輪——你獲得咗真正嘅自然永生！",
                "effects": {
                  "consciousness": 14,
                  "karma": 18,
                  "addTags": [
                    "#自然賜福"
                  ],
                  "setImmortal": "世界樹本源",
                  "threat": 14
                },
                "sound": "immortal"
              },
              "fail": {
                "text": "樹心之力太過純淨，未能永久紮根，但依然為你多添咗十六年壯實壽元。",
                "effects": {
                  "consciousness": 16,
                  "addTags": [
                    "#自然賜福"
                  ],
                  "power": -14
                }
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C009",
    "pool": "A",
    "era": "both",
    "category": "幽冥奇聞",
    "icon": "🐎",
    "title": "暴雨破廟的無頭騎士",
    "weight": 10,
    "nodes": {
      "start": {
        "text": "雷電劈亮破廟屋簷，一個騎住黑霧戰馬嘅無頭騎士擋住門口。佢用低沉回音咁嘅腔調開口：「唔好嚇親……請問有冇見過我個頭？滾咗入廟後面溝渠。」",
        "choices": [
          {
            "id": "c9_help",
            "label": "冒雨幫佢搵返個頭顱",
            "tone": "good",
            "next": "n_help"
          },
          {
            "id": "c9_steal",
            "label": "趁佢搵唔到嘢，偷搶佢把冥鐵槍",
            "tone": "danger",
            "outcome": {
              "text": "你搶走冥鐵長槍狂奔入雨幕！騎士怒吼一聲，雖然暫時追唔到你，但幽冥氣息纏咗上嚟。",
              "effects": {
                "power": 18,
                "karma": -18,
                "threat": 18,
                "consciousness": -14
              }
            }
          },
          {
            "id": "c9_hide",
            "label": "縮喺神壇後面扮睇唔見",
            "tone": "neutral",
            "outcome": {
              "text": "佢摸咗半個鐘終於自己執返個頭，喃喃自語住騎馬走咗。",
              "effects": {
                "consciousness": 12,
                "threat": 12
              }
            }
          }
        ]
      },
      "n_help": {
        "text": "你喺雜草叢執返個仲講緊粗口嘅鐵盔頭顱。騎士感激咁抱拳：「呢份人情點還好？要冥界通行證，定要我幫你鎮壓一場心魔？」",
        "choices": [
          {
            "id": "c9_pass",
            "label": "接過佢遞來嗰塊冰冷黑鐵牌",
            "tone": "arcane",
            "outcome": {
              "text": "一塊冰冷黑鐵牌落入掌心，上面刻住擺渡人認得嘅印記——他日過冥河用得著！",
              "effects": {
                "karma": 18,
                "power": 14,
                "addTags": [
                  "#冥界通行證"
                ],
                "threat": 17
              }
            }
          },
          {
            "id": "c9_calm",
            "label": "請佢幫你掃走心頭陰霾",
            "tone": "good",
            "outcome": {
              "text": "冥風輕拂額角，累積多時嘅焦慮與殺氣瞬間減退一大半。",
              "effects": {
                "consciousness": 16,
                "power": -14,
                "karma": 14,
                "threat": -6
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C010",
    "pool": "A",
    "era": "both",
    "category": "禁忌典籍",
    "icon": "📖",
    "title": "沉沒圖書館的禁書頁",
    "weight": 10,
    "mutations": [
      {
        "when": {
          "originIds": [
            "forbidden_apprentice"
          ]
        },
        "badge": "前世宿命：禁書學者",
        "text": "退潮嘅海岸石縫露出半座被海水浸住嘅圖書館。書架上飄住一張唔會濕嘅羊皮紙——你一眼就認出頁角嗰道禁書塔失傳嘅第七十七頁折痕，當年嚴令唔准翻開嘅殘篇竟然漂咗嚟呢度！"
      }
    ],
    "nodes": {
      "start": {
        "text": "退潮嘅海岸石縫露出半座被海水浸住嘅古圖書館。書架上飄住一張唔會濕嘅羊皮紙，上面嘅文字好似有生命咁不停爬行——奇怪嘅係，原本唔識古語嘅你，竟然覺得嗰啲字喺腦海低聲喚你。",
        "choices": [
          {
            "id": "c10_read",
            "label": "強行翻譯呢段古語",
            "tone": "arcane",
            "next": "n_read"
          },
          {
            "id": "c10_sell",
            "label": "小心捲好，拎去高價出售",
            "tone": "gold",
            "outcome": {
              "text": "皇家學院偷偷收購咗呢張殘頁，出手相當豪爽，但你隱約覺得佢哋研究嘅嘢唔太簡單。",
              "effects": {
                "power": 18,
                "karma": -12,
                "threat": 16
              }
            }
          },
          {
            "id": "c10_burn",
            "label": "感覺唔對路，一把火燒毀",
            "tone": "good",
            "outcome": {
              "text": "火光變咗兩秒紫色先熄滅，四周海水回復平靜。你守住咗自己理智，亦避免災厄擴散。",
              "effects": {
                "consciousness": 14,
                "power": -14,
                "karma": 18,
                "threat": -6
              }
            }
          }
        ]
      },
      "n_read": {
        "text": "字跡突然化作細針刺入眉心！呢篇正係《活體典籍》嘅索引章，再讀落去會見到更多秘密——",
        "choices": [
          {
            "id": "c10_full",
            "label": "硬食精神衝擊，讀完整章！",
            "tone": "astral",
            "outcome": {
              "text": "你嘔咗口涼氣，但腦袋多咗一套完整秘術體系，連禁書庫嘅活體典籍都感覺到你嘅氣息！",
              "effects": {
                "consciousness": -12,
                "power": 16,
                "addTags": [
                  "#秘術感知"
                ],
                "queueCards": [
                  {
                    "cardId": "C050",
                    "delay": [
                      3,
                      6
                    ],
                    "priority": 115
                  }
                ]
              }
            }
          },
          {
            "id": "c10_toc",
            "label": "聰明咁只抄目錄同座標",
            "tone": "neutral",
            "outcome": {
              "text": "保留咗關鍵線索，又冇傷到意識根本，穩穩陣陣。",
              "effects": {
                "consciousness": 12,
                "power": 16,
                "addTags": [
                  "#秘術感知"
                ],
                "queueCards": [
                  {
                    "cardId": "C050",
                    "delay": [
                      4,
                      7
                    ],
                    "priority": 105
                  }
                ],
                "threat": 15
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C011",
    "pool": "A",
    "era": "both",
    "category": "荒原衝突",
    "icon": "🌺",
    "title": "異鄉商隊的食人花陷阱",
    "weight": 10,
    "nodes": {
      "start": {
        "text": "荒原綠洲忽然傳來馬匹慘叫！幾株一人高嘅紫紅食人花纏實咗異鄉商隊嘅馬車，首領半條腿被扯住，旁邊跌出一個發光嘅星圖木箱。",
        "choices": [
          {
            "id": "c11_save",
            "label": "衝入去斬斷藤蔓救商隊首領",
            "tone": "good",
            "next": "n_save"
          },
          {
            "id": "c11_steal",
            "label": "趁亂偷偷抱走嗰個星圖箱",
            "tone": "astral",
            "outcome": {
              "text": "木箱入面係幅會流動嘅古星圖，暗藏時間褶皺嘅位置！你帶住線索急急離開。",
              "effects": {
                "consciousness": 14,
                "karma": -18,
                "threat": 18,
                "addTags": [
                  "#時間裂隙"
                ]
              }
            }
          },
          {
            "id": "c11_burn",
            "label": "丟火把連花帶車一齊燒清光",
            "tone": "danger",
            "outcome": {
              "text": "大火將所有怪異連同線索燒成灰燼，但亦令唔少路過傭兵對你產生戒心。",
              "effects": {
                "power": 16,
                "karma": -16,
                "threat": 14
              }
            }
          }
        ]
      },
      "n_save": {
        "text": "你砍斷主藤救出首領，佢驚魂未定咁問：「恩人要金幣謝禮，定要我幫你喺各城邦壓低風聲？」",
        "choices": [
          {
            "id": "c11_rep",
            "label": "託佢喺商路之間為你美言幾句",
            "tone": "good",
            "outcome": {
              "text": "異鄉商會果然夠義氣，好快成條大陸嘅通緝耳目都開始唔理你。",
              "effects": {
                "consciousness": 12,
                "power": -14,
                "karma": 18,
                "threat": -6
              }
            }
          },
          {
            "id": "c11_map",
            "label": "只討取佢手裡嘅星圖殘頁",
            "tone": "astral",
            "outcome": {
              "text": "「原來恩人搵緊時間嘅痕跡……」首領爽快送上星圖，從此你有咗 時間裂縫 線索。",
              "effects": {
                "karma": 16,
                "addTags": [
                  "#時間裂隙"
                ],
                "threat": 12
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C012",
    "pool": "A",
    "era": "both",
    "category": "巨龍奇遇",
    "icon": "🐉",
    "title": "山谷中的受傷幼龍",
    "weight": 10,
    "nodes": {
      "start": {
        "text": "斷崖山谷邊伏住一隻銀白色幼龍，左翼插住兩支獵龍鐵箭，琥珀色大眼睛驚恐又倔強咁望住你。遠處山脊已經傳來獵人嘅犬吠聲。",
        "choices": [
          {
            "id": "c12_heal",
            "label": "拔箭並割血替佢穩住氣息",
            "tone": "good",
            "next": "n_heal"
          },
          {
            "id": "c12_sell",
            "label": "捆起來賣俾後面追嚟嘅獵人",
            "tone": "danger",
            "outcome": {
              "text": "獵人痛快數咗一大堆金幣。但幼龍臨被拖走前發出嗰聲尖鳴，好似刺穿咗雲層——銀龍母親永遠唔會忘記你嘅氣味。",
              "effects": {
                "power": 16,
                "karma": -24,
                "threat": 18,
                "queueCards": [
                  {
                    "cardId": "C098",
                    "delay": [
                      3,
                      6
                    ],
                    "priority": 150
                  }
                ]
              }
            }
          },
          {
            "id": "c12_enslave",
            "label": "強行烙下主僕符文奴役幼龍",
            "tone": "danger",
            "outcome": {
              "text": "幼龍痛苦嘶叫住屈服於符文之下，你獲得短暫威懾力，但業力大跌、殺機暴漲！",
              "effects": {
                "power": 20,
                "karma": -24,
                "threat": 24,
                "consciousness": -16,
                "queueCards": [
                  {
                    "cardId": "C098",
                    "delay": [
                      4,
                      7
                    ],
                    "priority": 145
                  }
                ]
              }
            }
          }
        ]
      },
      "n_heal": {
        "text": "溫熱鮮血混入銀鱗之間，傷口奇蹟般止住血。幼龍蹭咗蹭你手心，彷彿將你呢縷意識永遠刻入龍族血脈記憶。",
        "choices": [
          {
            "id": "c12_free",
            "label": "放佢飛返雲層找阿媽",
            "tone": "good",
            "outcome": {
              "text": "銀光掠過山脊，幼龍回望咗你最後一眼先消失於霧中。呢份羈絆將會跨越幾世輪迴。",
              "effects": {
                "karma": 20,
                "consciousness": 18,
                "maxAgeDelta": -2,
                "addImprints": [
                  "saved_dragon"
                ],
                "queueCards": [
                  {
                    "cardId": "C048",
                    "delay": [
                      4,
                      7
                    ],
                    "priority": 118
                  }
                ]
              }
            }
          },
          {
            "id": "c12_guard",
            "label": "陪佢躲過獵人再分別",
            "tone": "astral",
            "outcome": {
              "text": "你引開獵人犬群，等安全後先鬆口氣。幼龍臨走掉落一片溫熱細鱗，成為你嘅守護信物。",
              "effects": {
                "karma": 14,
                "threat": 14,
                "addImprints": [
                  "saved_dragon"
                ],
                "addTags": [
                  "#龍鱗庇護"
                ]
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C013",
    "pool": "A",
    "era": "both",
    "category": "夢境市集",
    "icon": "🏮",
    "title": "賣夢老嫗的琉璃燈",
    "weight": 10,
    "nodes": {
      "start": {
        "text": "夜霧裡挑住擔籠嘅駝背老嫗笑得見牙唔見眼，每盞琉璃燈入面都飄住一段發緊光嘅夢境。「後生仔，買英雄夢？定係將自己最驚嗰件事賣俾我？」",
        "choices": [
          {
            "id": "c13_buy",
            "label": "買一盞英雄戰鬥記憶",
            "tone": "gold",
            "fateFlip": {
              "title": "琉璃燈海・盲抽英雄夢",
              "subtitle": "無數盞琉璃燈浮住殘缺戰意——抽中古戰神劍意、老兵步法，抑或敗將噩夢？",
              "outcomes": {
                "great": {
                  "label": "大吉奇遇",
                  "headline": "古戰神殘夢・劍意入骨",
                  "text": "金色夢光灌入雙眸！古戰神嘅臨陣直覺烙印喺意識深處，戰力暴漲之餘更窺得先機。",
                  "effects": {
                    "power": 15,
                    "consciousness": 12,
                    "addTags": [
                      "#預知之眼"
                    ],
                    "threat": 15
                  },
                  "sound": "immortal"
                },
                "mid": {
                  "label": "中等收穫",
                  "headline": "老兵戰場夢・步法沉穩",
                  "text": "無數場刀劍記憶喺腦海閃過，醒神嗰陣企姿沉穩咗幾分，只係略感神疲。",
                  "effects": {
                    "power": 18,
                    "consciousness": -12
                  }
                },
                "peril": {
                  "label": "驚險代價",
                  "headline": "敗將噩夢・殺意反噬",
                  "text": "你誤抽咗一盞臨終絕望嘅敗將夢境！冷汗濕透衣背，殺意餘波仲引來暗處警覺。",
                  "effects": {
                    "consciousness": -12,
                    "power": 12,
                    "threat": 18
                  },
                  "sound": "demon"
                }
              }
            }
          },
          {
            "id": "c13_sell_fear",
            "label": "賣出自己最深層嘅恐懼",
            "tone": "astral",
            "next": "n_sell"
          },
          {
            "id": "c13_smash",
            "label": "一拳打碎琉璃燈解放裡面靈魂",
            "tone": "good",
            "outcome": {
              "text": "幾十道微弱光影向你道謝後散入夜空。老嫗氣到跺腳，但你胸口反而輕鬆晒。",
              "effects": {
                "karma": 18,
                "consciousness": 18,
                "threat": 16
              }
            }
          }
        ]
      },
      "n_sell": {
        "text": "老嫗抽出一縷灰黑霧氣，笑問：「冇咗恐懼會輕鬆啲，定係連謹慎都會無埋呢？」",
        "choices": [
          {
            "id": "c13_s_take",
            "label": "任由老嫗抽走心底最深嘅恐懼",
            "tone": "astral",
            "outcome": {
              "text": "心跳平穩到不可思議，從此面對深淵同刀鋒都唔會手震。",
              "effects": {
                "consciousness": 18,
                "power": 14,
                "threat": 14
              }
            }
          },
          {
            "id": "c13_s_half",
            "label": "只賣一半，留返幾分戒心",
            "tone": "neutral",
            "outcome": {
              "text": "既減輕咗心魔負擔，又保留住求生本能。",
              "effects": {
                "consciousness": 18,
                "threat": -6,
                "power": -13
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C014",
    "pool": "A",
    "era": "both",
    "category": "旅途關卡",
    "icon": "🗿",
    "title": "斷橋上的守橋石像鬼",
    "weight": 10,
    "nodes": {
      "start": {
        "text": "橫跨深淵嘅石橋斷咗半截，一隻青苔滿身嘅石像鬼展開翼擋住唯一一塊跳板：「答啱謎題免費過，唔答啱就掉頭，或者你同我講道理（拳頭）。」",
        "choices": [
          {
            "id": "c14_riddle",
            "label": "接受佢嘅哲學謎題",
            "tone": "astral",
            "next": "n_riddle"
          },
          {
            "id": "c14_smash",
            "label": "廢話少講，暴力砸碎佢",
            "tone": "danger",
            "outcome": {
              "text": "碎石飛濺！你威風凜凜踩過去，但連成條山脈嘅暗哨都聽見咗呢聲巨響。",
              "effects": {
                "power": 14,
                "karma": -18,
                "threat": 12
              }
            }
          },
          {
            "id": "c14_under",
            "label": "繞去底層毒霧峽谷走捷徑",
            "tone": "neutral",
            "outcome": {
              "text": "你憋住氣爬過毒霧岩縫，省咗口水但肺部有啲刺痛，體質消耗咗少少。",
              "effects": {
                "consciousness": -14,
                "maxAgeDelta": -2,
                "threat": -6
              }
            }
          }
        ]
      },
      "n_riddle": {
        "text": "「如果你嘅身體、記憶同名字都換晒，唯一冇變嘅只係『覺得自己係自己』——咁你仲算唔算同一個人？」",
        "choices": [
          {
            "id": "c14_ans1",
            "label": "「只要我仲記得行落去，就一直係我。」",
            "tone": "astral",
            "outcome": {
              "text": "石像鬼愣咗兩秒，哈哈大笑咁退開半步：「答得靚！呢句話夠你行好遠。」",
              "effects": {
                "consciousness": 14,
                "karma": 14,
                "addTags": [
                  "#自由意志"
                ],
                "power": -16
              }
            }
          },
          {
            "id": "c14_ans2",
            "label": "「我唔係過去，我係下一個選擇。」",
            "tone": "good",
            "outcome": {
              "text": "石像鬼點頭行禮，隨手扔咗枚舊護符俾你當過橋禮。",
              "effects": {
                "consciousness": -12,
                "power": 16,
                "threat": -6
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C015",
    "pool": "A",
    "era": "both",
    "category": "預言詩章",
    "icon": "🪕",
    "title": "流浪詩人的預言之歌",
    "weight": 10,
    "mutations": [
      {
        "when": {
          "originIds": [
            "wasteland_wanderer"
          ]
        },
        "badge": "前世宿命：荒原孤狼",
        "text": "市集石階上個醉醺醺嘅流浪詩人，一望見你沾滿風沙嘅舊披風就停低撥弦，笑住開口：「荒原上嗰匹唔肯入欄嘅孤狼，終於行到呢度喇？我幫你寫咗首預言歌，聽唔聽？」"
      }
    ],
    "nodes": {
      "start": {
        "text": "市集石階上個醉醺醺嘅流浪詩人，竟然喺度彈唱一首關於「無名凡人踏入亂世」嘅歌！唱到最後一句，佢忽然指向你，預告咗你今世將會點樣收場。",
        "choices": [
          {
            "id": "c15_pay",
            "label": "掉袋銀幣，叫佢唱埋完整死法",
            "tone": "neutral",
            "next": "n_pay"
          },
          {
            "id": "c15_rewrite",
            "label": "奪過羽毛筆，喺空白處寫下自己嗰句",
            "tone": "astral",
            "outcome": {
              "text": "墨跡落紙一刻發出淡淡金光，原本寫死咗嘅命運軌道微微歪開。你獲得 不羈意志。",
              "effects": {
                "consciousness": 12,
                "karma": 14,
                "addTags": [
                  "#自由意志"
                ],
                "threat": 14
              }
            }
          },
          {
            "id": "c15_stop",
            "label": "壓低聲線警告佢即刻停唱",
            "tone": "danger",
            "outcome": {
              "text": "詩人嚇到吞咗口水，急急腳收琴走人。你嘅秘密暫時守住咗，但氣場令周圍路人避之則吉。",
              "effects": {
                "threat": -6,
                "karma": -14,
                "power": 14,
                "consciousness": -15
              }
            }
          }
        ]
      },
      "n_pay": {
        "text": "「你嘅故事本應止於刀下、債下、或者時間盡頭……」詩人打咗個酒嗝，「想唔想聽我用最後一句押韻幫你轉彎？」",
        "choices": [
          {
            "id": "c15_turn_eye",
            "label": "叫佢幫你標出最危險嘅關口",
            "tone": "astral",
            "outcome": {
              "text": "聽完暗號之後，你腦袋裡面彷彿多咗張預警圖。",
              "effects": {
                "consciousness": 18,
                "threat": -6,
                "addTags": [
                  "#預知之眼"
                ],
                "power": -16
              }
            }
          },
          {
            "id": "c15_turn_will",
            "label": "笑住話：「唔使寫，我自己改！」",
            "tone": "good",
            "outcome": {
              "text": "詩人拍手大笑，扯碎預言頁撒向風中，你感覺靈魂前所未有咁輕盈。",
              "effects": {
                "consciousness": 12,
                "addTags": [
                  "#自由意志"
                ],
                "threat": 14
              }
            }
          }
        ]
      }
    }
  }
];

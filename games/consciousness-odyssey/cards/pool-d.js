/* ==========================================================================
   卡池 D（C046–C060）：煉金、秘術與奇幻遺蹟
   ========================================================================== */

export const POOL_D = [
  {
    "id": "C046",
    "pool": "D",
    "era": "both",
    "category": "煉金聖殿",
    "icon": "🔮",
    "title": "古代星辰煉金塔",
    "weight": 11,
    "mutations": [
      {
        "when": {
          "allImprints": [
            "was_immortal"
          ]
        },
        "badge": "前世重組記憶",
        "appendText": "行到煉金爐前，你手指居然自己識得調整火候——前世踏入過永生嘅身體記憶突然醒覺，腦中浮現出近乎完美嘅賢者之石精準配方！"
      }
    ],
    "nodes": {
      "start": {
        "text": "高聳入雲嘅透明結晶塔內，無數星光順住銅管流入中央煉金爐。殘留嘅守塔傀儡只留下一句：「爐火仲有一次機會，你要煉賢者之石、偷學符文，定搶走架上星露？」",
        "choices": [
          {
            "id": "c46_stone",
            "label": "點燃星辰爐火，親自開煉賢者之石",
            "tone": "astral",
            "next": "n_stone"
          },
          {
            "id": "c46_rune",
            "label": "冷靜臨摹塔壁上嘅高階符文",
            "tone": "arcane",
            "outcome": {
              "text": "雖然冇奪得至寶，但你完全掌握咗星辰秘術原理，意識與權能雙升。",
              "effects": {
                "consciousness": 18,
                "power": 12,
                "addTags": [
                  "#秘術感知"
                ],
                "threat": 16
              }
            }
          },
          {
            "id": "c46_dew",
            "label": "掃走玻璃瓶入面嘅「賢者之露」",
            "tone": "gold",
            "outcome": {
              "text": "冰涼星露直潤心肺，凡人壽元大幅拉長，而且全無副作用！",
              "effects": {
                "consciousness": 18,
                "threat": 14,
                "incMetaCounter": "mysteryPotionsDrunk"
              }
            }
          }
        ]
      },
      "n_stone": {
        "text": "煉金爐轟鳴轉動，紅、藍、金三色星能互相衝撞。最後一秒應該點樣封火？",
        "choices": [
          {
            "id": "c46_s_exact",
            "label": "依循直覺／前世記憶精準控火！",
            "tone": "astral",
            "outcomeCheck": {
              "baseChance": 0.42,
              "stat": "consciousness",
              "scale": 0.006,
              "bonuses": [
                {
                  "when": {
                    "allImprints": [
                      "was_immortal"
                    ]
                  },
                  "add": 0.38
                },
                {
                  "when": {
                    "anyTags": [
                      "#秘術感知",
                      "#星辰火種"
                    ]
                  },
                  "add": 0.14
                }
              ],
              "success": {
                "text": "萬丈白光瞬間收束為一粒跳動嘅赤金晶石！飲下溶液嘅一刻，歲月枷鎖轟然碎裂——你踏入咗真正嘅永生紀元！",
                "effects": {
                  "consciousness": 12,
                  "power": 14,
                  "setImmortal": "賢者之石",
                  "threat": 17
                },
                "sound": "immortal"
              },
              "fail": {
                "text": "火候差咗半息，煉金爐炸出滿地金煙。你保住條命仲吸到少少精粹，延長咗十二年壽元。",
                "effects": {
                  "consciousness": -18,
                  "power": 14,
                  "incMetaCounter": "mysteryPotionsDrunk"
                }
              }
            }
          },
          {
            "id": "c46_s_safe",
            "label": "提早熄火，保留半成品精華",
            "tone": "good",
            "outcome": {
              "text": "穩穩陣陣多咗十六年好身體，冇必要吓吓賭命。",
              "effects": {
                "maxAgeDelta": 8,
                "consciousness": 14,
                "incMetaCounter": "mysteryPotionsDrunk",
                "power": -14
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C047",
    "pool": "D",
    "era": "both",
    "category": "古文明遺蹟",
    "icon": "💠",
    "title": "地底千年的意識實驗室",
    "weight": 10,
    "nodes": {
      "start": {
        "text": "地底三千米竟藏住一座亮如白晝嘅古文明機房。玻璃穹頂中央漂浮住一部「意識上傳艙」，冷靜嘅機械聲響起：『檢測到高純度意識體，是否執行轉移協議？』",
        "choices": [
          {
            "id": "c47_upload",
            "label": "坐入艙體，啟動意識上傳程序！",
            "tone": "astral",
            "next": "n_upload"
          },
          {
            "id": "c47_augment",
            "label": "將冷冽古文明合金接駁上自己手臂",
            "tone": "gold",
            "outcome": {
              "text": "冰冷合金與神經完美融合，拳頭力量暴增！但你知道意識低迷嗰陣，機體可能會反客為主……",
              "effects": {
                "power": 24,
                "consciousness": -14,
                "threat": 16,
                "addTags": [
                  "#機械義體"
                ],
                "queueCards": [
                  {
                    "cardId": "C101",
                    "delay": [
                      3,
                      6
                    ],
                    "priority": 132
                  }
                ]
              }
            }
          },
          {
            "id": "c47_destroy",
            "label": "認為太違反自然，摧毀核心伺服器",
            "tone": "good",
            "outcome": {
              "text": "螢幕逐一熄滅，彷彿切斷咗某個千年夢魘。你嘅人性與業力更加堅實。",
              "effects": {
                "karma": 18,
                "consciousness": 14,
                "addTags": [
                  "#自由意志"
                ],
                "threat": 14
              }
            }
          }
        ]
      },
      "n_upload": {
        "text": "下載進度去到 75%，視野突然分裂成百萬條光纖數據流！要留喺人間，定係徹底飛入星網？",
        "choices": [
          {
            "id": "c47_u_human",
            "label": "守住舊日溫度，帶住新核心返回人間",
            "tone": "astral",
            "outcome": {
              "text": "你將肉身同光能核心重組，保留住笑與痛嘅記憶，正式成為「意識上傳永生者」！",
              "effects": {
                "consciousness": 14,
                "power": 16,
                "setImmortal": "意識上傳核心",
                "addTags": [
                  "#高維視角"
                ],
                "threat": 17
              },
              "sound": "immortal"
            }
          },
          {
            "id": "c47_u_ascend",
            "label": "徹底放開血肉，飛昇入千年星網！",
            "tone": "gold",
            "outcome": {
              "text": "最後一聲心跳化作純粹光脈衝，你展開視野俯瞰百萬個平行宇宙……",
              "effects": {
                "addTags": [
                  "#高維視角"
                ],
                "grantTitles": [
                  "T28"
                ],
                "ending": "E16"
              }
            },
            "requires": {
              "minRuns": 1,
              "minStep": 12,
              "allTags": [
                "#高維視角"
              ]
            }
          },
          {
            "id": "c47_u_abort",
            "label": "感覺唔對路，拉緊急拉桿中止",
            "tone": "neutral",
            "outcome": {
              "text": "艙門彈開噴出白霧，你大口喘氣保住凡人身份，仲順手睇明咗少少高維結構。",
              "effects": {
                "consciousness": 16,
                "addTags": [
                  "#高維視角"
                ],
                "threat": 14
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C048",
    "pool": "D",
    "era": "both",
    "category": "銀龍聖地",
    "icon": "🐉",
    "title": "龍骨峽谷的銀龍巢穴",
    "weight": 10,
    "mutations": [
      {
        "when": {
          "allImprints": [
            "saved_dragon"
          ]
        },
        "badge": "幼龍羈絆",
        "title": "峽谷重逢：長大的銀龍",
        "appendText": "轟隆雙翼掠過頭頂——嗰條盤踞峽谷嘅巨大銀龍突然停低動作，左翼仲隱約見到一道舊箭疤！佢低頭發出溫柔龍吟：「原來係你……」並主動褪下一片燦爛護心鱗遞向你！",
        "addChoices": [
          {
            "id": "c48_gift",
            "label": "伸手接下銀龍主動褪落嘅護心鱗甲",
            "tone": "gold",
            "isHiddenUnlock": true,
            "outcome": {
              "text": "銀龍鱗甲溫暖地貼合你胸口，未來一次致命刺殺或殺機爆錶，佢將會代你硬扛！",
              "effects": {
                "consciousness": 16,
                "power": 16,
                "karma": 12,
                "threat": 16,
                "addTags": [
                  "#龍鱗庇護"
                ]
              }
            }
          }
        ]
      }
    ],
    "nodes": {
      "start": {
        "text": "滿地巨獸白骨嘅峽谷深處，一條體型宛如城樓嘅銀龍正在盤眠。龍尾旁邊，三枚半透明龍蛋閃住星光。",
        "choices": [
          {
            "id": "c48_ally",
            "label": "卸下武器行禮，請求同古龍結盟",
            "tone": "good",
            "next": "n_ally"
          },
          {
            "id": "c48_steal",
            "label": "躡手躡腳偷走一枚銀龍蛋！",
            "tone": "danger",
            "outcomeCheck": {
              "baseChance": 0.36,
              "stat": "power",
              "scale": 0.006,
              "bonuses": [
                {
                  "when": {
                    "anyTags": [
                      "#影之盟友",
                      "#時間裂隙"
                    ]
                  },
                  "add": 0.2
                }
              ],
              "success": {
                "text": "你竟然喺銀龍眼皮底下成功溜走！手裡握住稀世龍蛋，但龍族嘅怒火隨時燒埋身。",
                "effects": {
                  "power": 24,
                  "karma": -22,
                  "threat": 24
                }
              },
              "fail": {
                "text": "銀龍雙眼驟睜，炙熱龍焰吞噬成條峽谷！",
                "effects": {
                  "ending": "E06"
                }
              }
            }
          },
          {
            "id": "c48_trial",
            "label": "高聲挑戰銀龍嘅力量試煉",
            "tone": "gold",
            "outcomeCheck": {
              "baseChance": 0.44,
              "stat": "power",
              "scale": 0.008,
              "success": {
                "text": "你硬接三道龍息風暴仍企得穩！銀龍大讚你嘅膽魄，賜予一片 銀龍護鱗。",
                "effects": {
                  "power": 18,
                  "consciousness": 16,
                  "addTags": [
                    "#龍鱗庇護"
                  ],
                  "threat": 15
                }
              },
              "fail": {
                "text": "氣浪將你震飛幾十米，好在銀龍只係試煉唔係動殺機。",
                "effects": {
                  "consciousness": -18,
                  "maxAgeDelta": -4
                }
              }
            }
          }
        ]
      },
      "n_ally": {
        "text": "銀龍睜開一隻金琥珀色巨瞳，審視住你呢縷靈魂：「人類，你肯用咩換取龍族嘅守護？」",
        "choices": [
          {
            "id": "c48_a_oath",
            "label": "立誓唔傷害任何龍裔幼崽",
            "tone": "good",
            "outcome": {
              "text": "誓約成光，銀龍親手賜予一片 銀龍護鱗，你獲得稱號《龍語契主》！",
              "effects": {
                "karma": 18,
                "power": 18,
                "addTags": [
                  "#龍鱗庇護"
                ],
                "threat": 18
              }
            }
          },
          {
            "id": "c48_a_star",
            "label": "捧出一點微溫星光，輕輕靠近龍蛋",
            "tone": "astral",
            "requires": {
              "allTags": [
                "#星辰火種"
              ]
            },
            "hiddenWhenLocked": true,
            "outcome": {
              "text": "龍蛋發出清脆歡鳴！銀龍感激到極點，連帶幫你重塑身體潛能。",
              "effects": {
                "karma": 24,
                "power": 14,
                "addTags": [
                  "#龍鱗庇護"
                ],
                "threat": 14
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C049",
    "pool": "D",
    "era": "both",
    "category": "學院試煉",
    "icon": "🎓",
    "title": "浮空魔法學院入學試",
    "weight": 9,
    "nodes": {
      "start": {
        "text": "漂浮喺瀑布雲海上方嘅魔法學院舉行百年一度公開考。主考導師冷淡望住你：「展示一項你最拿手嘅本事，過唔到就跳返落去啦。」",
        "choices": [
          {
            "id": "c49_space",
            "label": "展現星界與空間天賦",
            "tone": "astral",
            "next": "n_space"
          },
          {
            "id": "c49_power",
            "label": "凝神蓄力，一掌拍向面前測試水晶",
            "tone": "gold",
            "outcome": {
              "text": "水晶「咔啦」裂開三條紋！雖然暴力咗啲，但導師照樣批咗你榮譽席位。",
              "effects": {
                "power": 14,
                "threat": 12,
                "karma": 12
              }
            }
          },
          {
            "id": "c49_past",
            "label": "用前世見聞同高維理論震驚評審團",
            "tone": "arcane",
            "outcome": {
              "text": "你幾句就講穿咗學院百年未解嘅符文悖論！一眾老法師搶住收你做客座教授。",
              "effects": {
                "consciousness": 16,
                "power": 18,
                "addTags": [
                  "#秘術感知"
                ],
                "threat": 16
              }
            }
          }
        ]
      },
      "n_space": {
        "text": "導師指向懸浮棋盤，要你喺三秒內穿過三重迷陣：",
        "choices": [
          {
            "id": "c49_sp_pass",
            "label": "冷靜摺疊視角一步跨過",
            "tone": "astral",
            "outcome": {
              "text": "全場掌聲雷動！學院贈予你星界徽章同珍貴術法筆記。",
              "effects": {
                "consciousness": 12,
                "addTags": [
                  "#秘術感知",
                  "#高維視角"
                ],
                "power": -12
              }
            }
          },
          {
            "id": "c49_sp_safe",
            "label": "用標準咒語規規矩矩行過去",
            "tone": "neutral",
            "outcome": {
              "text": "順利合格，仲識咗幾位日後用得著嘅同學。",
              "effects": {
                "consciousness": 16,
                "karma": 14,
                "power": -16
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C050",
    "pool": "D",
    "era": "both",
    "category": "禁忌典籍",
    "icon": "📚",
    "title": "禁書庫的活體典籍",
    "weight": 9,
    "boostWhen": [
      {
        "when": {
          "allTags": [
            "#秘術感知"
          ]
        },
        "mult": 2
      }
    ],
    "nodes": {
      "start": {
        "text": "禁書庫最底層嘅鎖鏈自己震動，一本生滿金色眼睛嘅厚書飛落你面前：「嘩，係識睇古語嘅聰明仔！想換絕世秘術？五載陽壽啫，抵到爛啦！」",
        "choices": [
          {
            "id": "c50_pay",
            "label": "讓活體典籍抽走少少光陰，換取秘頁",
            "tone": "danger",
            "outcome": {
              "text": "一陣涼意抽走五年青春，換嚟海量高階符文與預知術法！",
              "effects": {
                "maxAgeDelta": -5,
                "power": 18,
                "consciousness": 12,
                "addTags": [
                  "#秘術感知",
                  "#預知之眼"
                ]
              }
            }
          },
          {
            "id": "c50_seal",
            "label": "趁佢講緊嘢強行加固鐵鏈封印",
            "tone": "good",
            "outcome": {
              "text": "「喂唔好咁小氣啦——」活體典籍被重新封住，管理員感激咁塞咗把護身鑰匙俾你。",
              "effects": {
                "consciousness": 14,
                "power": -14,
                "karma": 13,
                "threat": -6
              }
            }
          },
          {
            "id": "c50_story",
            "label": "同佢講一個前世經歷作為交換",
            "tone": "astral",
            "next": "n_story"
          }
        ]
      },
      "n_story": {
        "text": "活體典籍聽得眼都唔眨，金瞳亮閃閃：「講得咁好聽，仲想聽後續！我免費送一樣嘢俾你！」",
        "choices": [
          {
            "id": "c50_st_time",
            "label": "問佢要關於時間褶皺嘅殘頁",
            "tone": "astral",
            "outcome": {
              "text": "書頁自動扯落一角化作光紋融入掌心。",
              "effects": {
                "consciousness": 18,
                "addTags": [
                  "#時間裂隙"
                ],
                "power": -16
              }
            }
          },
          {
            "id": "c50_st_mind",
            "label": "叫佢幫你修補受損嘅意識記憶",
            "tone": "good",
            "outcome": {
              "text": "腦海雜訊即時散去，醒神到極點。",
              "effects": {
                "consciousness": 18,
                "karma": 14,
                "threat": 14
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C051",
    "pool": "D",
    "era": "both",
    "category": "矮人鍛爐",
    "icon": "🔨",
    "title": "矮人地心鍛造爐",
    "weight": 9,
    "nodes": {
      "start": {
        "text": "岩漿河兩岸叮叮噹噹響不停。滿臉煤灰嘅矮人大師擦一擦汗：「火種開始熄啦！幫我搵火、打鐵，定係你有神兵想強化？」",
        "choices": [
          {
            "id": "c51_fire",
            "label": "將胸口微溫星輝注入快熄滅嘅熔爐",
            "tone": "astral",
            "requires": {
              "allTags": [
                "#星辰火種"
              ]
            },
            "hiddenWhenLocked": true,
            "outcome": {
              "text": "藍金色星火一碰煤炭就轟然燃旺！矮人族激動奉你為上賓，親自幫你重鍛全副裝備！",
              "effects": {
                "power": 22,
                "karma": 18,
                "addTags": [
                  "#龍鱗庇護"
                ],
                "threat": 16
              }
            }
          },
          {
            "id": "c51_upgrade",
            "label": "強化你身上嘅聖劍或者機械義體",
            "tone": "gold",
            "next": "n_upgrade"
          },
          {
            "id": "c51_forge",
            "label": "幫手拉風箱，順便鍛造一把稱手武器",
            "tone": "neutral",
            "outcome": {
              "text": "揮足三日三夜大汗，雖然手臂酸軟，但拎走一把鋒利百煉武器。",
              "effects": {
                "consciousness": 12,
                "power": 18,
                "karma": 14,
                "threat": 16
              }
            }
          }
        ]
      },
      "n_upgrade": {
        "text": "矮人大師舉起鍛錘：「星鋼定龍血淬火？講定先，出爐之後鋒利到連時間線都割得開。」",
        "choices": [
          {
            "id": "c51_u_blade",
            "label": "將破曉長劍遞俾矮人重鍛淬火",
            "tone": "gold",
            "outcome": {
              "text": "清脆劍鳴震穿地穴！聖劍鋒芒更盛，足以斬破深淵陰霾。",
              "effects": {
                "power": 18,
                "addTags": [
                  "#破曉聖劍",
                  "#聖劍覺醒"
                ],
                "threat": 14
              }
            }
          },
          {
            "id": "c51_u_cyber",
            "label": "將手臂上嘅古舊機體交俾矮人升級",
            "tone": "arcane",
            "outcome": {
              "text": "義體運轉變得絲滑無比，功率直線飆升。",
              "effects": {
                "power": 20,
                "consciousness": 12,
                "addTags": [
                  "#機械義體"
                ],
                "threat": 14
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C052",
    "pool": "D",
    "era": "both",
    "category": "幽靈海域",
    "icon": "⚓",
    "title": "迷霧海域的無名幽靈船",
    "weight": 10,
    "boostWhen": [
      {
        "when": {
          "allTags": [
            "#海盜盟約"
          ]
        },
        "mult": 2.3
      }
    ],
    "nodes": {
      "start": {
        "text": "濃霧之中無聲駛出一艘掛滿破帆嘅黑船，船長只得副骨架但仲叼住枝熄咗嘅煙斗：「想攞《永生海圖》？先同我玩一鋪靈魂輪盤啦！」",
        "choices": [
          {
            "id": "c52_roulette",
            "label": "接過左輪，上桌玩靈魂輪盤",
            "tone": "danger",
            "next": "n_roulette"
          },
          {
            "id": "c52_steal_map",
            "label": "趁船員唔為意，潛入船長室翻尋海圖",
            "tone": "astral",
            "outcome": {
              "text": "海圖到手！上面竟然畫住一道直通 時間裂縫 嘅航線，你急急跳海游返安全區。",
              "effects": {
                "consciousness": 14,
                "threat": 12,
                "addTags": [
                  "#時間裂隙"
                ]
              }
            }
          },
          {
            "id": "c52_purify",
            "label": "舉起掌心微溫星光，照亮成艘迷霧船甲板",
            "tone": "good",
            "requires": {
              "allTags": [
                "#星辰火種"
              ]
            },
            "hiddenWhenLocked": true,
            "outcome": {
              "text": "幽靈船員一個個化作銀蝶散向海平線。船長臨消散前敬禮並贈予海圖與稱號《幽靈船噩夢》！",
              "effects": {
                "karma": 24,
                "consciousness": 16,
                "addTags": [
                  "#時間裂隙"
                ],
                "setFlags": {
                  "ghostShipConquered": true
                },
                "power": -13
              }
            }
          }
        ]
      },
      "n_roulette": {
        "text": "骨頭船長「啪」一聲合實轉輪推過嚟，海風靜得聽見你心跳——",
        "choices": [
          {
            "id": "c52_r_normal",
            "label": "規規矩矩對住自己額角扣扳機",
            "tone": "neutral",
            "fateFlip": {
              "title": "幽靈船・靈魂輪盤",
              "subtitle": "六格轉輪化為三張暗海命運牌——空彈奪寶、險擦幽魂，定係槍火炸裂靈體？",
              "outcomes": {
                "great": {
                  "label": "大吉奇遇",
                  "headline": "空彈爆響・奪得海圖",
                  "text": "「咔噠」一聲空彈！骷髏船長哈哈大笑，豪爽交出《永生海圖》同半匣時間碎屑，但亦令呢片海域嘅亡靈記低咗你。",
                  "effects": {
                    "power": 14,
                    "threat": 16,
                    "addTags": [
                      "#時間裂隙"
                    ]
                  },
                  "sound": "immortal"
                },
                "mid": {
                  "label": "中等收穫",
                  "headline": "擦邊而過・陰氣侵體",
                  "text": "槍聲卡殼只噴出一股冷煙。你硬搶到半張舊海圖同幾分魄力，但靈魂亦冷得隱隱作痛。",
                  "effects": {
                    "power": 18,
                    "consciousness": -16,
                    "threat": 14
                  }
                },
                "peril": {
                  "label": "驚險代價",
                  "headline": "幽魂實彈・折壽重創",
                  "text": "幽魂彈炸穿靈體，痛到差啲斷氣！好彩被海浪衝返岸邊撿回條命，但神智與青春俱損。",
                  "effects": {
                    "consciousness": -18,
                    "ageDelta": 8,
                    "threat": 12
                  },
                  "sound": "demon"
                }
              }
            }
          },
          {
            "id": "c52_r_shoot_cap",
            "label": "突然調轉槍口爆咗船長個頭！",
            "tone": "danger",
            "outcome": {
              "text": "「嘭！」船長個骷髏頭飛落海裡面一邊浮一邊鬧你冇武德！全船鬼魂嚇到跪地獻上寶藏同稱號《幽靈船噩夢》！",
              "effects": {
                "power": 20,
                "karma": -12,
                "consciousness": 16,
                "addTags": [
                  "#時間裂隙"
                ],
                "setFlags": {
                  "ghostShipConquered": true
                },
                "threat": 15
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C053",
    "pool": "D",
    "era": "both",
    "category": "精靈秘境",
    "icon": "🍃",
    "title": "翡翠精靈的永晝森林",
    "weight": 9,
    "nodes": {
      "start": {
        "text": "永晝森林唔會天黑，金綠陽光透過透明樹葉灑落月泉之上。精靈長老望住你：「你眼神比我哋想像中滄桑。想飲一口月泉、幫我哋清黑霧，抑或你有膽偷王冠？」",
        "choices": [
          {
            "id": "c53_drink",
            "label": "恭敬飲一口閃爍銀光嘅月泉水",
            "tone": "good",
            "outcome": {
              "text": "泉水甜涼清透，整個人嘅衰老步伐放慢咗一大截。",
              "effects": {
                "maxAgeDelta": 8,
                "consciousness": 18,
                "karma": 14,
                "addTags": [
                  "#自然賜福"
                ],
                "power": -14
              }
            }
          },
          {
            "id": "c53_fog",
            "label": "幫精靈驅散侵蝕邊境嘅黑霧",
            "tone": "astral",
            "next": "n_fog"
          },
          {
            "id": "c53_crown",
            "label": "趁夜（雖然冇夜）偷走精靈王冠",
            "tone": "danger",
            "outcome": {
              "text": "王冠帶來莫大權能，但精靈遊俠嘅箭矢從此喺每條森林等住你。",
              "effects": {
                "power": 20,
                "karma": -22,
                "threat": 20,
                "addTags": [
                  "#被通緝"
                ]
              }
            }
          }
        ]
      },
      "n_fog": {
        "text": "黑霧深處藏住一隻被古神污染嘅樹魔，氣息十分煩躁：",
        "choices": [
          {
            "id": "c53_f_heal",
            "label": "以歌聲與清醒意識安撫樹魔",
            "tone": "good",
            "outcome": {
              "text": "樹魔恢復寧靜化回古松，精靈贈予你最純粹嘅 森林庇護。",
              "effects": {
                "karma": 22,
                "consciousness": 12,
                "addTags": [
                  "#自然賜福"
                ],
                "power": -14
              }
            }
          },
          {
            "id": "c53_f_slay",
            "label": "果斷揮刃斬碎污染核心",
            "tone": "gold",
            "outcome": {
              "text": "黑霧散去大半，精靈感激贈予強效延壽聖葉。",
              "effects": {
                "power": 12,
                "karma": 14,
                "consciousness": -14
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C054",
    "pool": "D",
    "era": "both",
    "category": "古神遺蹟",
    "icon": "🗿",
    "title": "巨像遺跡的試煉之門",
    "weight": 9,
    "nodes": {
      "start": {
        "text": "兩尊三十米高嘅石頭巨像守住古門，胸口浮現三條發光紋路：力量之試、心智之試，以及只有高維存在先睇得明嘅隱藏縫隙。",
        "choices": [
          {
            "id": "c54_power",
            "label": "踏入力量試煉，硬扛巨像一拳",
            "tone": "gold",
            "next": "n_power"
          },
          {
            "id": "c54_mind",
            "label": "踏入心智試煉，直面內心空白",
            "tone": "astral",
            "outcome": {
              "text": "你喺絕對安靜中聽清咗自己最深處嘅聲音，意識穩固到宛如磐石。",
              "effects": {
                "consciousness": 18,
                "karma": 16,
                "addTags": [
                  "#自由意志"
                ],
                "threat": 14
              }
            }
          },
          {
            "id": "c54_highdim",
            "label": "凝望門縫外嘅空間紋理，一步跨過去",
            "tone": "astral",
            "requires": {
              "allTags": [
                "#高維視角"
              ]
            },
            "hiddenWhenLocked": true,
            "outcome": {
              "text": "連巨像都未反應過嚟，你就從門縫「摺疊」咗過去，獨攬遺跡深處所有秘寶！",
              "effects": {
                "power": 18,
                "consciousness": 14,
                "addTags": [
                  "#時間裂隙"
                ],
                "threat": 16
              }
            }
          }
        ]
      },
      "n_power": {
        "text": "石拳破風壓頂而來，連地面石磚都瞬間震裂！",
        "choices": [
          {
            "id": "c54_p_take",
            "label": "紮穩馬步正面接住！",
            "tone": "danger",
            "outcomeCheck": {
              "baseChance": 0.48,
              "stat": "power",
              "scale": 0.008,
              "success": {
                "text": "雙掌竟硬生生頂住巨像！古門轟然打開，賜予你無上神力淬體。",
                "effects": {
                  "power": 22,
                  "threat": -6,
                  "consciousness": -13
                }
              },
              "fail": {
                "text": "被震飛入草叢吐咗口氣，但筋骨意外變得更結實少少。",
                "effects": {
                  "power": 16,
                  "consciousness": -16
                }
              }
            }
          },
          {
            "id": "c54_p_dodge",
            "label": "借拳風翻身跳上巨像肩膊",
            "tone": "neutral",
            "outcome": {
              "text": "身法靈巧得連古石門都認可咗你，順利放行。",
              "effects": {
                "power": 18,
                "consciousness": 14,
                "threat": 16
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C055",
    "pool": "D",
    "era": "mortal",
    "category": "神獸奇蹟",
    "icon": "🔥",
    "title": "鳳凰火山的涅槃崖",
    "weight": 9,
    "nodes": {
      "start": {
        "text": "赤紅火山口之上，一隻尾羽燒成金光嘅鳳凰清鳴一聲，縱身躍入熔岩池。崖邊留下幾根滾燙羽毛，仲有條寫住「浴火可重生」嘅古碑。",
        "choices": [
          {
            "id": "c55_jump",
            "label": "深吸一口氣，縱身躍入翻湧金白火焰",
            "tone": "danger",
            "next": "n_jump"
          },
          {
            "id": "c55_feather",
            "label": "小心翼翼拾起崖邊嘅鳳凰羽",
            "tone": "gold",
            "outcome": {
              "text": "羽毛即刻化作溫熱光流融入胸口，壽元上限暴漲二十年！",
              "effects": {
                "maxAgeDelta": 8,
                "consciousness": 16,
                "karma": 14,
                "power": -14
              }
            }
          },
          {
            "id": "c55_rune",
            "label": "企喺安全線記低崖壁上嘅涅槃符文",
            "tone": "arcane",
            "outcome": {
              "text": "學到一套浴火調息法，穩穩提升意識同權能。",
              "effects": {
                "consciousness": 18,
                "power": 18,
                "addTags": [
                  "#秘術感知"
                ],
                "threat": 14
              }
            }
          }
        ]
      },
      "n_jump": {
        "text": "金白火焰吞沒成副身軀，痛到好似每一粒記憶都被燒緊！此刻唔准放開自我——",
        "choices": [
          {
            "id": "c55_j_hold",
            "label": "守住靈魂名字，破灰而出！",
            "tone": "astral",
            "outcomeCheck": {
              "baseChance": 0.36,
              "stat": "consciousness",
              "scale": 0.006,
              "bonuses": [
                {
                  "when": {
                    "anyTags": [
                      "#星辰火種",
                      "#自由意志"
                    ]
                  },
                  "add": 0.24
                }
              ],
              "success": {
                "text": "一聲長鳴震散火山烏雲！舊皮囊燒作灰燼，你踏住金羽重生——獲得鳳凰涅槃嘅真正永生！",
                "effects": {
                  "consciousness": 16,
                  "power": 18,
                  "ageDelta": -12,
                  "setImmortal": "鳳凰涅槃",
                  "addTags": [
                    "#星辰火種"
                  ],
                  "threat": 16
                },
                "sound": "immortal"
              },
              "fail": {
                "text": "你硬撐到最後一秒被氣浪噴返崖頂，渾身焦黑但奇蹟活落嚟，壽元上限仲多咗十年。",
                "effects": {
                  "consciousness": -16,
                  "power": 14
                }
              }
            }
          },
          {
            "id": "c55_j_escape",
            "label": "即刻翻身爬返岩石邊保命",
            "tone": "neutral",
            "outcome": {
              "text": "燒甩幾條頭髮但冇命危，順手執到半根暖羽。",
              "effects": {
                "consciousness": -12
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C056",
    "pool": "D",
    "era": "both",
    "category": "地下奇境",
    "icon": "🍄",
    "title": "地下蘑菇城的孢子先知",
    "weight": 9,
    "nodes": {
      "start": {
        "text": "發光巨型蘑菇撐起一整座地底城邦。一位滿身藍斑嘅孢子先知緩緩吐出螢光粉塵：「吸一啖，你會睇見好多仲未發生嘅嘢——但亦可能會頭痛到暈。」",
        "choices": [
          {
            "id": "c56_inhale",
            "label": "深吸一口螢光預知孢子",
            "tone": "astral",
            "next": "n_inhale"
          },
          {
            "id": "c56_cure",
            "label": "幫成座地下城邦清理黑斑毒素",
            "tone": "good",
            "outcome": {
              "text": "孢子城恢復湛藍微光，居民奉上淨化藥草令你身心舒暢。",
              "effects": {
                "consciousness": 16,
                "power": -14,
                "karma": 16,
                "threat": -6
              }
            }
          },
          {
            "id": "c56_poison",
            "label": "暗中採集幾瓶致幻毒孢子做暗器",
            "tone": "danger",
            "outcome": {
              "text": "暗巷搏殺多咗張陰招王牌，但總歸唔太光彩。",
              "effects": {
                "power": 14,
                "karma": -14,
                "threat": 16
              }
            }
          }
        ]
      },
      "n_inhale": {
        "text": "無數未來畫面喺眼前閃過！你要聚焦睇邊一段？",
        "choices": [
          {
            "id": "c56_i_eye",
            "label": "專注睇向嗰啲微微震顫嘅暗色絲線",
            "tone": "astral",
            "outcome": {
              "text": "腦海多咗層清晰預判，正式獲得 預知直覺！",
              "effects": {
                "consciousness": 14,
                "threat": -7,
                "addTags": [
                  "#預知之眼"
                ],
                "power": -13
              }
            }
          },
          {
            "id": "c56_i_rift",
            "label": "追逐一道不斷分叉嘅時間軌跡",
            "tone": "arcane",
            "outcome": {
              "text": "睇見平行世界嘅影子，意外捕捉到 時間裂縫 氣息。",
              "effects": {
                "consciousness": -12,
                "addTags": [
                  "#時間裂隙"
                ]
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C057",
    "pool": "D",
    "era": "both",
    "category": "星界殘骸",
    "icon": "🤖",
    "title": "機械天使的墜落殘骸",
    "weight": 9,
    "nodes": {
      "start": {
        "text": "山谷深處橫躺住一具生咗六隻金屬羽翼嘅破碎天使，胸口核心仍然間歇閃住微弱白光：「系統……損毀……請……重啟……」",
        "choices": [
          {
            "id": "c57_repair",
            "label": "耗費心神幫佢修復意識核心",
            "tone": "astral",
            "next": "n_repair"
          },
          {
            "id": "c57_salvage",
            "label": "冷靜拆走能源模組裝上自己身體",
            "tone": "gold",
            "outcome": {
              "text": "高強度能量融入關節與神經，力量猛升但亦多咗 古文明義體 隱憂。",
              "effects": {
                "power": 22,
                "karma": -12,
                "addTags": [
                  "#機械義體"
                ],
                "queueCards": [
                  {
                    "cardId": "C101",
                    "delay": [
                      3,
                      6
                    ],
                    "priority": 130
                  }
                ],
                "threat": 18
              }
            }
          },
          {
            "id": "c57_tower",
            "label": "通報白塔審判庭接管殘骸",
            "tone": "neutral",
            "requires": {
              "notFlag": "loneWolf"
            },
            "hiddenWhenLocked": true,
            "outcome": {
              "text": "審判庭滿意收走殘骸並解除你嘅部分監視。",
              "effects": {
                "threat": -8,
                "karma": -12,
                "removeTags": [
                  "#白塔公敵"
                ],
                "power": -12
              }
            }
          }
        ]
      },
      "n_repair": {
        "text": "金屬羽翼微微展開，天使投射出一幅超越凡人理解嘅立體星圖：「感謝你。請接收我嘅觀察視角。」",
        "choices": [
          {
            "id": "c57_r_view",
            "label": "伸手觸碰天使投影出嘅立體星圖",
            "tone": "astral",
            "outcome": {
              "text": "整個人間霎時好似一張透明羊皮紙攤喺面前！你獲得 高維視界。",
              "effects": {
                "consciousness": 16,
                "karma": 14,
                "addTags": [
                  "#高維視角"
                ],
                "threat": 14
              }
            }
          },
          {
            "id": "c57_r_spark",
            "label": "請佢留低一團溫暖星火保命",
            "tone": "good",
            "outcome": {
              "text": "白金色火種落入胸口，成為你往後抵禦黑暗嘅明燈。",
              "effects": {
                "karma": 18,
                "consciousness": 18,
                "addTags": [
                  "#星辰火種"
                ],
                "threat": 14
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C058",
    "pool": "D",
    "era": "both",
    "category": "天外奇蹟",
    "icon": "🌠",
    "title": "天外隕石坑的星核餘燼",
    "weight": 10,
    "nodes": {
      "start": {
        "text": "昨夜劃破天穹嘅流星撞出咗一座百米深坑。中心懸浮住一團白藍星核餘燼，但一隊重裝傭兵已經拔刀圍住坑邊！",
        "choices": [
          {
            "id": "c58_snatch",
            "label": "趁傭兵爭執，搶先觸碰星核！",
            "tone": "astral",
            "next": "n_snatch"
          },
          {
            "id": "c58_ambush",
            "label": "等傭兵同坑底怪物打到兩敗俱傷再搶",
            "tone": "gold",
            "outcome": {
              "text": "坐收漁人之利！你輕鬆執走星核外殼與大量戰利品，雖然有啲唔厚道。",
              "effects": {
                "power": 16,
                "karma": -16,
                "threat": 16,
                "addTags": [
                  "#星辰火種"
                ]
              }
            }
          },
          {
            "id": "c58_guide",
            "label": "引導餘溫暖化旁邊快被凍死嘅村落",
            "tone": "good",
            "outcome": {
              "text": "整條山村免於寒災，餘溫最後凝成一簇永不熄滅嘅 微溫星光 投入你胸口！",
              "effects": {
                "consciousness": 16,
                "power": -14,
                "karma": 19,
                "threat": -6,
                "addTags": [
                  "#星辰火種"
                ]
              }
            }
          }
        ]
      },
      "n_snatch": {
        "text": "指尖掂到星核嘅瞬間，狂暴星光想撕開你肉身同時撐大你視野！",
        "choices": [
          {
            "id": "c58_sn_mind",
            "label": "將狂暴星光引向眉心，望向穹頂之外",
            "tone": "astral",
            "outcome": {
              "text": "你睇見整個宇宙嘅脈搏同時間維度！獲得 高維視界 與 微溫星光。",
              "effects": {
                "consciousness": 16,
                "power": 14,
                "addTags": [
                  "#高維視角",
                  "#星辰火種"
                ],
                "threat": 14
              }
            }
          },
          {
            "id": "c58_sn_body",
            "label": "灌入血肉鍛造超凡體魄",
            "tone": "gold",
            "outcome": {
              "text": "肌肉血管閃過星紋，戰鬥力暴升一大截，代價係引來無數勢力窺伺。",
              "effects": {
                "power": 22,
                "threat": 14,
                "addTags": [
                  "#星辰火種"
                ]
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C059",
    "pool": "D",
    "era": "both",
    "category": "冰封秘境",
    "icon": "❄️",
    "title": "冰封湖底的沉睡巨人",
    "weight": 9,
    "nodes": {
      "start": {
        "text": "透明萬年玄冰之下，一位身披古甲嘅冰霜巨人安靜沉睡，胸口鑲住一粒好似雪花咁慢速旋轉嘅冰晶心。",
        "choices": [
          {
            "id": "c59_wake",
            "label": "敲裂冰面喚醒沉睡巨人",
            "tone": "danger",
            "next": "n_wake"
          },
          {
            "id": "c59_steal",
            "label": "只鑿開一小角偷偷取走冰晶心",
            "tone": "gold",
            "outcome": {
              "text": "冰晶心寒氣逼人但極度補身，延緩咗唔少衰老。",
              "effects": {
                "power": 18,
                "karma": -18,
                "threat": 16
              }
            }
          },
          {
            "id": "c59_leave",
            "label": "輕輕擦去冰面雪花，靜靜離開",
            "tone": "good",
            "outcome": {
              "text": "唔去驚動古時代嘅眠者，心境平靜無波，意識回復。",
              "effects": {
                "consciousness": 16,
                "power": -12,
                "karma": 14,
                "threat": -6
              }
            }
          }
        ]
      },
      "n_wake": {
        "text": "玄冰炸裂，巨人緩緩起身，呼出嘅白氣即刻將湖畔樹林凍結：「已經……過咗幾多個紀元？」",
        "choices": [
          {
            "id": "c59_w_tell",
            "label": "溫和講出而家嘅時代同人類故事",
            "tone": "good",
            "outcome": {
              "text": "巨人嘆息住贈予你一枚遠古寒鐵符文後，重新步入雪山深處。",
              "effects": {
                "consciousness": 16,
                "power": 16,
                "karma": 16,
                "threat": 16
              }
            }
          },
          {
            "id": "c59_w_duel",
            "label": "邀請佢過兩招檢驗自己實力",
            "tone": "gold",
            "outcome": {
              "text": "切磋完雙方大笑，你嘅戰鬥權能大幅提升！",
              "effects": {
                "power": 20,
                "consciousness": -14
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C060",
    "pool": "D",
    "era": "both",
    "category": "雲端奇遇",
    "icon": "🕊️",
    "title": "雲端之城的風之信使",
    "weight": 9,
    "nodes": {
      "start": {
        "text": "掛住銀風箏滑翔喺千尺高空嘅信使突然迫降喺你面前，氣喘吁吁塞過兩封信：「一個要急送王城盟友，另一封其實係截獲返嚟嘅暗殺密函！」",
        "choices": [
          {
            "id": "c60_deliver",
            "label": "義無反顧幫佢送去王城盟友",
            "tone": "good",
            "outcome": {
              "text": "盟友及時避開陷阱，從此成為你最穩靠嘅後盾。",
              "effects": {
                "power": -12,
                "karma": 13,
                "threat": -6
              }
            }
          },
          {
            "id": "c60_letter",
            "label": "拆開暗殺密函先睇睇邊個針對你",
            "tone": "arcane",
            "next": "n_letter"
          },
          {
            "id": "c60_glide",
            "label": "借佢隻風箏親自乘風飛越群山",
            "tone": "astral",
            "outcome": {
              "text": "喺雲海之上俯瞰整片大陸，心胸豁然開朗，雜念一掃而空。",
              "effects": {
                "consciousness": 16,
                "threat": -6,
                "addTags": [
                  "#自由意志"
                ],
                "power": -14
              }
            }
          }
        ]
      },
      "n_letter": {
        "text": "信上密密麻麻寫住好幾位城邦權貴嘅聯絡暗號——包括一張對你嘅秘密處決令！",
        "choices": [
          {
            "id": "c60_l_leak",
            "label": "曝光密函反將僱主一軍",
            "tone": "good",
            "outcome": {
              "text": "政壇即刻地震，原本盯住你嘅勢力手忙腳亂收隊。",
              "effects": {
                "power": -14,
                "karma": 14,
                "threat": -10
              }
            }
          },
          {
            "id": "c60_l_keep",
            "label": "靜靜袋起做護身把柄",
            "tone": "gold",
            "outcome": {
              "text": "暗地握住對方死穴，必要時絕對好使。",
              "effects": {
                "power": 12,
                "threat": -7,
                "addTags": [
                  "#教會黑幕"
                ],
                "consciousness": -14
              }
            }
          }
        ]
      }
    }
  }
];

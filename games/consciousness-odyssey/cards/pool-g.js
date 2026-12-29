/* ==========================================================================
   卡池 G（C091–C105）：高階因果連鎖卡（必須由前文標籤／選擇觸發）
   ========================================================================== */

export const POOL_G = [
  {
    "id": "C091",
    "pool": "G",
    "era": "both",
    "category": "因果清算",
    "icon": "🩸",
    "title": "午夜鐘響：惡魔討債人",
    "isCausal": true,
    "weight": 8,
    "requires": {
      "allTags": [
        "#惡魔契約"
      ]
    },
    "boostWhen": [
      {
        "when": {
          "allTags": [
            "#惡魔契約"
          ]
        },
        "mult": 5.5
      }
    ],
    "nodes": {
      "start": {
        "text": "午夜第十二聲鐘響一落，房內所有燈火同時轉成猩紅。高大瘦長嘅惡魔討債人踩住鎖鏈行出牆壁，攤開你當年簽下嘅血契：「連本帶利，今晩該還債喇。」",
        "choices": [
          {
            "id": "c91_fight",
            "label": "拔劍反殺討債人！",
            "tone": "danger",
            "next": "n_fight"
          },
          {
            "id": "c91_pay",
            "label": "垂眼割讓一份珍貴之物，換佢收起鎖鏈",
            "tone": "neutral",
            "outcome": {
              "text": "討債人收走厚厚一份利息後點頭收起鎖鏈：「算你識做，下世繼續！」",
              "effects": {
                "power": -16,
                "maxAgeDelta": -10,
                "threat": -6,
                "removeTags": [
                  "#惡魔契約"
                ]
              }
            }
          },
          {
            "id": "c91_rift",
            "label": "指尖劃開眼前微顫嘅銀藍時間裂縫",
            "tone": "astral",
            "requires": {
              "anyTags": [
                "#時間裂隙",
                "#時間沙漏"
              ]
            },
            "hiddenWhenLocked": true,
            "outcome": {
              "text": "銀藍漩渦硬生生將討債人同你張血契扯入時間夾縫！你當場白甩魔債，獲得《惡魔債主》！",
              "effects": {
                "consciousness": 18,
                "power": 18,
                "removeTags": [
                  "#惡魔契約"
                ],
                "threat": 18
              }
            }
          },
          {
            "id": "c91_insider",
            "label": "從袖中取出嗰片微熱黑鱗，遞到佢眼前",
            "tone": "gold",
            "requires": {
              "allTags": [
                "#深淵內線"
              ]
            },
            "hiddenWhenLocked": true,
            "outcome": {
              "text": "討債人見到黑色鱗片瞬間收起笑臉：「原來係少爺嘅朋友……呢筆帳一筆勾銷！」",
              "effects": {
                "threat": -8,
                "power": 16,
                "removeTags": [
                  "#惡魔契約"
                ],
                "consciousness": -13
              }
            }
          }
        ]
      },
      "n_fight": {
        "text": "血色鎖鏈如毒蛇封死整間房，討債人張開黑翼壓頂而來！",
        "choices": [
          {
            "id": "c91_f_all",
            "label": "握緊兵刃，迎面劈向嗰條赤紅鎖鏈",
            "tone": "danger",
            "outcomeCheck": {
              "baseChance": 0.38,
              "stat": "power",
              "scale": 0.008,
              "bonuses": [
                {
                  "when": {
                    "anyTags": [
                      "#破曉聖劍",
                      "#聖劍覺醒"
                    ]
                  },
                  "add": 0.3
                }
              ],
              "success": {
                "text": "金白一劍劈散血契！討債人化作黑煙潰散，你徹底成為《惡魔債主》並刻下斬魔舊債！",
                "effects": {
                  "power": 18,
                  "karma": 14,
                  "threat": 16,
                  "removeTags": [
                    "#惡魔契約"
                  ],
                  "addImprints": [
                    "killed_demon"
                  ]
                }
              },
              "fail": {
                "text": "血契鎖鏈箍緊你靈魂拖入深淵……臨沉落前你聽見討債人笑話：「下一世見。」",
                "effects": {
                  "ending": "E05"
                },
                "sound": "demon"
              }
            }
          },
          {
            "id": "c91_f_flee",
            "label": "咬牙自損元氣強行破窗逃生",
            "tone": "neutral",
            "outcome": {
              "text": "你硬捱一記黑爪逃入夜霧，雖然元氣大傷但暫時保住條命。",
              "effects": {
                "consciousness": -16,
                "maxAgeDelta": -8,
                "threat": 12
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C092",
    "pool": "G",
    "era": "both",
    "category": "因果追殺",
    "icon": "🗡️",
    "title": "刺客公會的血色圍剿",
    "isCausal": true,
    "weight": 8,
    "requires": {
      "anyTags": [
        "#被通緝"
      ]
    },
    "boostWhen": [
      {
        "when": {
          "minStats": {
            "threat": 60
          }
        },
        "mult": 4
      }
    ],
    "nodes": {
      "start": {
        "text": "整條長街所有鋪門「啪啪」咁全部落閘！屋頂、後巷、馬車底同時閃出十幾道冷冽刀鋒——刺客公會決定今晚徹底結案。",
        "choices": [
          {
            "id": "c92_fight",
            "label": "握緊武器殺出血路！",
            "tone": "danger",
            "next": "n_fight"
          },
          {
            "id": "c92_decoy",
            "label": "丟出暗號，叫嗰個替身披起你件斗篷跑開",
            "tone": "arcane",
            "requires": {
              "allTags": [
                "#假國王替死鬼"
              ]
            },
            "hiddenWhenLocked": true,
            "outcome": {
              "text": "替死鬼著住你件斗篷跑向碼頭吸引咗晒火力，你輕鬆全身而退並抹平通緝！",
              "effects": {
                "threat": -14,
                "removeTags": [
                  "#假國王替死鬼",
                  "#被通緝"
                ]
              }
            }
          },
          {
            "id": "c92_ally",
            "label": "輕敲兩下石牆，發出暗巷熟人嘅暗號",
            "tone": "gold",
            "requires": {
              "allTags": [
                "#影之盟友"
              ]
            },
            "hiddenWhenLocked": true,
            "outcome": {
              "text": "屋頂主刺客收到暗號後舉手收隊：「原來係自己人，誤會。」",
              "effects": {
                "threat": -14,
                "removeTags": [
                  "#被通緝"
                ],
                "setFlags": {
                  "shadowEscape": true
                },
                "consciousness": -15
              }
            }
          },
          {
            "id": "c92_dragon",
            "label": "將手掌按上胸口微溫嘅銀色鱗甲",
            "tone": "astral",
            "requires": {
              "allTags": [
                "#龍鱗庇護"
              ]
            },
            "hiddenWhenLocked": true,
            "outcome": {
              "text": "銀光護盾震碎所有淬毒飛刀，刺客嚇到掉頭就跑！",
              "effects": {
                "threat": -14,
                "power": 18,
                "removeTags": [
                  "#龍鱗庇護",
                  "#被通緝"
                ]
              }
            }
          }
        ]
      },
      "n_fight": {
        "text": "鮮血濺濕青石板，刀網一波密過一波——",
        "choices": [
          {
            "id": "c92_f_break",
            "label": "反殺領隊嚇散成班殺手！",
            "tone": "danger",
            "outcomeCheck": {
              "baseChance": 0.42,
              "stat": "power",
              "scale": 0.008,
              "bonuses": [
                {
                  "when": {
                    "anyTags": [
                      "#破曉聖劍",
                      "#聖劍覺醒",
                      "#預知之眼"
                    ]
                  },
                  "add": 0.22
                }
              ],
              "success": {
                "text": "領隊倒下嗰一秒全場死寂！剩低殺手紛紛後退遁入黑夜，你贏盡兇名。",
                "effects": {
                  "power": 16,
                  "threat": 18,
                  "removeTags": [
                    "#被通緝"
                  ]
                }
              },
              "fail": {
                "text": "背後傳來一陣冰涼刺痛……你倒喺積水雨巷中，懸賞單終於打咗紅交叉。",
                "effects": {
                  "ending": "E03"
                }
              }
            }
          },
          {
            "id": "c92_f_smoke",
            "label": "擲出煙霧翻牆逃入暗渠",
            "tone": "neutral",
            "outcome": {
              "text": "狼狽全身濕透但總算撿回條命，暫時避開咗第一波追殺。",
              "effects": {
                "consciousness": -18,
                "threat": -8
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C093",
    "pool": "G",
    "era": "both",
    "category": "王權收束",
    "icon": "🏛️",
    "title": "王城鐘樓：命運公審",
    "isCausal": true,
    "weight": 7,
    "requires": {
      "allTags": [
        "#王權血脈"
      ]
    },
    "boostWhen": [
      {
        "when": {
          "allTags": [
            "#王權血脈"
          ],
          "minStep": 7
        },
        "mult": 4
      }
    ],
    "nodes": {
      "start": {
        "text": "萬千市民舉住燈火同武器聚滿王城廣場，鐘樓大鐘敲響歷史性一響——你要憑 王室血脈 迎來呢場命運總清算！",
        "choices": [
          {
            "id": "c93_crown",
            "label": "企上陽台面對萬民，揭開王座終局",
            "tone": "gold",
            "next": "n_crown"
          },
          {
            "id": "c93_escape",
            "label": "換上粗布衫趁亂扮平民離城",
            "tone": "neutral",
            "outcome": {
              "text": "你放棄虛名同權位悄然消失喺人海，保留住自由繼續旅途。",
              "effects": {
                "threat": -14,
                "karma": 14,
                "removeTags": [
                  "#王權血脈"
                ],
                "power": -12
              }
            }
          }
        ]
      },
      "n_crown": {
        "text": "你今世累積嘅善業與鐵血，喺萬千雙眼睛注視下一覽無遺：",
        "choices": [
          {
            "id": "c93_c_good",
            "label": "踏上高台，張開雙臂回應萬民呼聲",
            "tone": "good",
            "requires": {
              "minStep": 12,
              "minStats": {
                "karma": 45,
                "power": 55
              },
              "maxStats": {
                "threat": 60
              }
            },
            "hiddenWhenLocked": true,
            "outcome": {
              "text": "歡呼聲穿透整片夜空！後世為你立起黃金石像，寫下最璀璨嘅賢王傳奇！",
              "effects": {
                "addImprints": [
                  "golden_king"
                ],
                "grantTitles": [
                  "T07"
                ],
                "ending": "E13"
              }
            }
          },
          {
            "id": "c93_c_continue",
            "label": "將金冠放喺石台，微笑步入人海",
            "tone": "astral",
            "outcome": {
              "text": "你笑住放下金冠步下高台，市民夾道送別，整座王國成為你最強大嘅友邦！",
              "effects": {
                "consciousness": 16,
                "power": -14,
                "karma": 18,
                "threat": -7,
                "removeTags": [
                  "#王權血脈"
                ]
              }
            }
          },
          {
            "id": "c93_c_tyrant",
            "label": "冷笑揮劍，以鐵腕鎮壓廣場！",
            "tone": "danger",
            "outcomeCheck": {
              "baseChance": 0.36,
              "stat": "power",
              "scale": 0.007,
              "success": {
                "text": "近衛被你氣勢震懾屈膝！你硬生生用鮮血守住王座，繼續統治。",
                "effects": {
                  "power": 20,
                  "karma": -20,
                  "threat": 14
                }
              },
              "fail": {
                "text": "最信任嘅近衛突然反手一劍刺穿鎧甲——王座終於浸喺你嘅血之中……",
                "effects": {
                  "addImprints": [
                    "tyrant_overthrown"
                  ],
                  "grantTitles": [
                    "T08"
                  ],
                  "ending": "E04"
                }
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C094",
    "pool": "G",
    "era": "both",
    "category": "教會圍剿",
    "icon": "⛪",
    "title": "白塔大審判：聖騎士降臨",
    "isCausal": true,
    "weight": 7,
    "requires": {
      "allTags": [
        "#白塔公敵"
      ]
    },
    "boostWhen": [
      {
        "when": {
          "allTags": [
            "#白塔公敵"
          ]
        },
        "mult": 4.5
      }
    ],
    "nodes": {
      "start": {
        "text": "金色聖光柱從天而降，十二位滿副白銀重甲嘅白塔大審判騎士包圍咗整座山坡！「異端者，今日就由聖火代天行刑！」",
        "choices": [
          {
            "id": "c94_dirt",
            "label": "從懷中拋出嗰疊蓋有聖座印章嘅密信",
            "tone": "gold",
            "requires": {
              "allTags": [
                "#教會黑幕"
              ]
            },
            "hiddenWhenLocked": true,
            "outcome": {
              "text": "騎士們睇完大主教勾結惡魔嘅密函即刻軍心大亂！審判庭連夜撤銷你所有罪名！",
              "effects": {
                "threat": -14,
                "karma": 14,
                "removeTags": [
                  "#白塔公敵"
                ],
                "power": -14
              }
            }
          },
          {
            "id": "c94_fight",
            "label": "強行擊潰十二聖騎士陣型！",
            "tone": "danger",
            "next": "n_fight"
          },
          {
            "id": "c94_bribe",
            "label": "遞出一枚凝結力量嘅結晶求暫時收兵",
            "tone": "neutral",
            "outcome": {
              "text": "審判官滿意收起你交出嘅力量結晶，暫時放過你一條生路。",
              "effects": {
                "power": -16,
                "threat": -13,
                "removeTags": [
                  "#白塔公敵"
                ]
              }
            }
          }
        ]
      },
      "n_fight": {
        "text": "十二把聖光大劍同時亮起，封死你所有退路——",
        "choices": [
          {
            "id": "c94_f_break",
            "label": "以絕對武力硬劈開聖光結界！",
            "tone": "danger",
            "outcomeCheck": {
              "baseChance": 0.42,
              "stat": "power",
              "scale": 0.008,
              "bonuses": [
                {
                  "when": {
                    "anyTags": [
                      "#破曉聖劍",
                      "#聖劍覺醒"
                    ]
                  },
                  "add": 0.25
                }
              ],
              "success": {
                "text": "劍氣掃平十二聖騎士！白塔震動到唔敢再隨便出兵搞你！",
                "effects": {
                  "power": 20,
                  "threat": 18,
                  "removeTags": [
                    "#白塔公敵"
                  ],
                  "setFlags": {
                    "inquisitionBreakout": true
                  }
                }
              },
              "fail": {
                "text": "你被聖鎖重重捆實押上火刑台，木柴爆裂嘅火焰吞噬咗最後一縷聲音……",
                "effects": {
                  "ending": "E07"
                }
              }
            }
          },
          {
            "id": "c94_f_retreat",
            "label": "借暗夜地形斷後撤退",
            "tone": "neutral",
            "outcome": {
              "text": "損耗少少意識硬脫離包圍，至少避開火刑結局。",
              "effects": {
                "consciousness": -12,
                "threat": -6
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C095",
    "pool": "G",
    "era": "both",
    "category": "契約反噬",
    "icon": "🌡️",
    "title": "惡魔契約的反噬高燒",
    "isCausal": true,
    "weight": 7,
    "requires": {
      "allTags": [
        "#惡魔契約"
      ]
    },
    "nodes": {
      "start": {
        "text": "手臂上嘅紅字血契突然滾燙得似鐵板，整個人發高燒燒到神志模糊——惡魔喺度抽緊你意識當「遲繳血息」！",
        "choices": [
          {
            "id": "c95_endure",
            "label": "咬住牙關用清醒意志硬撐過去",
            "tone": "neutral",
            "outcome": {
              "text": "淋咗一夜凍水終於退燒，雖然虛弱咗少少但冇失控。",
              "effects": {
                "consciousness": -12,
                "power": 14
              }
            }
          },
          {
            "id": "c95_cleanse",
            "label": "衝入暗巷藥鋪，試圖用冰涼清露沖散紅字",
            "tone": "good",
            "next": "n_cleanse"
          },
          {
            "id": "c95_release",
            "label": "索性釋放惡魔之力任由暴走",
            "tone": "danger",
            "outcome": {
              "text": "一股猩紅火焰爆開震飛四周牆壁！力量狂飆，但殺機同意識壓力同時暴升。",
              "effects": {
                "power": 24,
                "consciousness": -14,
                "threat": 18,
                "karma": -16
              }
            }
          }
        ]
      },
      "n_cleanse": {
        "text": "你衝入藥鋪調出忘川清露，冰冷液體同紅字血契喺皮膚上發出嗤嗤白煙——",
        "choices": [
          {
            "id": "c95_c_all",
            "label": "忍住鑽心痛楚一次性洗清血契！",
            "tone": "good",
            "outcome": {
              "text": "紅字終於徹底淡化消失！你成為甩甩魔債嘅《惡魔債主》！",
              "effects": {
                "consciousness": -14,
                "threat": -8,
                "removeTags": [
                  "#惡魔契約"
                ]
              }
            }
          },
          {
            "id": "c95_c_calm",
            "label": "溫和鎮痛穩住高燒就好",
            "tone": "neutral",
            "outcome": {
              "text": "高燒退去，保住體力等機會再清算惡魔。",
              "effects": {
                "consciousness": 16,
                "threat": -6,
                "power": -15
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C096",
    "pool": "G",
    "era": "both",
    "category": "古墓因果",
    "icon": "⚱️",
    "title": "古墓法老的跨海索命",
    "isCausal": true,
    "weight": 1,
    "requires": {
      "allTags": [
        "#法老印記"
      ]
    },
    "nodes": {
      "start": {
        "text": "胸口突然燙痛——黑沙旋風無聲湧入房內！身披金繃帶嘅古墓法老緩緩現身，空洞眼窩盯實你：「偷咗我嘅紅寶石心臟，諗住行得甩？」",
        "choices": [
          {
            "id": "c96_return",
            "label": "低頭將胸口澎湃嘅紅熱力量還返一半",
            "tone": "neutral",
            "outcome": {
              "text": "金沙卷走你一部份力量後化作星屑散去，法老詛咒 亦正式解除。",
              "effects": {
                "power": -16,
                "threat": -7,
                "removeTags": [
                  "#法老印記"
                ]
              }
            }
          },
          {
            "id": "c96_destroy",
            "label": "揮兵刃正面斬碎法老金身！",
            "tone": "danger",
            "next": "n_fight"
          },
          {
            "id": "c96_devour",
            "label": "瘋狂反向吞噬法老剩餘嘅千年力量！",
            "tone": "astral",
            "outcomeCheck": {
              "baseChance": 0.42,
              "stat": "consciousness",
              "scale": 0.007,
              "success": {
                "text": "法老不可置信咁被你反吸收！你既保留紅寶石力量，又再添十五年壽元！",
                "effects": {
                  "power": 20,
                  "karma": -14,
                  "removeTags": [
                    "#法老印記"
                  ],
                  "threat": 14
                }
              },
              "fail": {
                "text": "反噬震傷識海，法老帶走詛咒後退散，好在保住條命。",
                "effects": {
                  "consciousness": -18,
                  "maxAgeDelta": -6,
                  "removeTags": [
                    "#法老印記"
                  ]
                }
              }
            }
          }
        ]
      },
      "n_fight": {
        "text": "古墓黃沙化作千百支金矛呼嘯而來——",
        "choices": [
          {
            "id": "c96_f_strike",
            "label": "破開沙幕直刺法老胸口空洞",
            "tone": "gold",
            "outcome": {
              "text": "金色繃帶轟然崩裂！法老嘆息化塵，你徹底解開 法老詛咒。",
              "effects": {
                "power": 13,
                "karma": 12,
                "threat": 14,
                "removeTags": [
                  "#法老印記"
                ]
              }
            }
          },
          {
            "id": "c96_f_star",
            "label": "捧出微溫星光，靜靜照進法老空洞眼窩",
            "tone": "astral",
            "requires": {
              "allTags": [
                "#星辰火種"
              ]
            },
            "hiddenWhenLocked": true,
            "outcome": {
              "text": "金沙變成溫柔星雨，法老微笑躬身後安息並留贈祝福。",
              "effects": {
                "consciousness": 16,
                "karma": 18,
                "removeTags": [
                  "#法老印記"
                ],
                "power": -15
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C097",
    "pool": "G",
    "era": "both",
    "category": "自然復仇",
    "icon": "🌿",
    "title": "翡翠聖林的自然復仇",
    "isCausal": true,
    "weight": 1,
    "nodes": {
      "start": {
        "text": "你行經任何草地，腳底嘅藤蔓都突然瘋長成鐵鍊！翡翠樹靈冷酷浮現：「當日你砍斷世界樹枝幹，今日連成片大地都要你還債。」",
        "choices": [
          {
            "id": "c97_kneel",
            "label": "誠懇跪低還返神木樹枝贖罪",
            "tone": "good",
            "next": "n_kneel"
          },
          {
            "id": "c97_burn",
            "label": "放火燒裂藤蔓同聖林徹底決裂！",
            "tone": "danger",
            "outcome": {
              "text": "烈焰燒退樹靈，但成條森林對你記仇，殺機同惡業齊齊攀升。",
              "effects": {
                "power": 16,
                "karma": -24,
                "threat": 22
              }
            }
          },
          {
            "id": "c97_calm",
            "label": "將掌心微溫星光輕輕按向裂開嘅樹皮",
            "tone": "astral",
            "requires": {
              "allTags": [
                "#星辰火種"
              ]
            },
            "hiddenWhenLocked": true,
            "outcome": {
              "text": "藍金星光迅速癒合樹皮切口！樹靈震驚之後竟然回贈你 森林庇護！",
              "effects": {
                "karma": 24,
                "consciousness": 12,
                "addTags": [
                  "#自然賜福"
                ],
                "power": -13
              }
            }
          }
        ]
      },
      "n_kneel": {
        "text": "藤蔓緩緩鬆開你手腕，樹靈低頭望住那截神木：「誠心認錯唔係人人都做到。交返權能平息大地，定立誓護林？」",
        "choices": [
          {
            "id": "c97_k_return",
            "label": "緩緩散去手中鋒芒，交予樹靈處置",
            "tone": "good",
            "outcome": {
              "text": "樹靈接回斷枝後化作翠風散去，殺機驟降，善業大升。",
              "effects": {
                "power": -18,
                "karma": 22,
                "threat": -10,
                "consciousness": 18
              }
            }
          },
          {
            "id": "c97_k_oath",
            "label": "立誓往後不再濫伐神林",
            "tone": "astral",
            "outcome": {
              "text": "誓約成光，樹靈難得露出一絲認可並賜下微弱生機。",
              "effects": {
                "karma": 18,
                "threat": -6,
                "addTags": [
                  "#自然賜福"
                ],
                "consciousness": -15
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C098",
    "pool": "G",
    "era": "both",
    "category": "銀龍追殺",
    "icon": "🔥",
    "title": "銀龍母親的怒火",
    "isCausal": true,
    "weight": 1,
    "nodes": {
      "start": {
        "text": "天空突然烏雲密佈，一雙如山嶽般龐大嘅銀翼遮住整輪太陽！當日被你出賣嘅幼龍阿媽降臨眼前，龍口已經匯聚起足以熔化城牆嘅白熾龍焰！",
        "choices": [
          {
            "id": "c98_pay",
            "label": "雙膝微屈，掏盡身上珍藏求佢熄怒",
            "tone": "neutral",
            "outcome": {
              "text": "你傾家蕩產換得對方冷哼退去，雖然重傷元氣但好彩逃過龍焰焚身。",
              "effects": {
                "power": -22,
                "threat": -6,
                "karma": 14
              }
            }
          },
          {
            "id": "c98_slay",
            "label": "毫無退路，死戰屠龍！",
            "tone": "danger",
            "next": "n_slay"
          },
          {
            "id": "c98_rescue",
            "label": "認錯並當場供出獵人據點幫佢救返幼龍",
            "tone": "good",
            "outcome": {
              "text": "銀龍母親先冷靜落嚟疾飛救走幼龍，臨走丟下一句：「呢筆帳我暫時記住。」",
              "effects": {
                "consciousness": 12,
                "power": -14,
                "karma": 14,
                "threat": -6
              }
            }
          }
        ]
      },
      "n_slay": {
        "text": "銀色龍焰撲面轟落，空氣瞬間灼燒到窒息！",
        "choices": [
          {
            "id": "c98_s_all",
            "label": "全力爆發正面衝穿龍息！",
            "tone": "danger",
            "outcomeCheck": {
              "baseChance": 0.36,
              "stat": "power",
              "scale": 0.008,
              "bonuses": [
                {
                  "when": {
                    "anyTags": [
                      "#破曉聖劍",
                      "#聖劍覺醒",
                      "#龍鱗庇護"
                    ]
                  },
                  "add": 0.25
                }
              ],
              "success": {
                "text": "奇跡發生！你硬劈開龍焰擊傷銀龍逼佢撤退，一戰成名天下皆驚！",
                "effects": {
                  "power": 24,
                  "threat": 14,
                  "karma": -18
                }
              },
              "fail": {
                "text": "銀龍怒焰瞬間淹沒整條山谷——貪婪嘅代價燒得一乾二淨。",
                "effects": {
                  "ending": "E06"
                }
              }
            }
          },
          {
            "id": "c98_s_hide",
            "label": "跳入冰冷溪谷借水遁保命",
            "tone": "neutral",
            "outcome": {
              "text": "皮膚灼傷但成功避開正面火柱，狼狽檢回一命。",
              "effects": {
                "consciousness": -14,
                "maxAgeDelta": -6,
                "threat": 14
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C099",
    "pool": "G",
    "era": "both",
    "category": "江湖情義",
    "icon": "⚔️",
    "title": "昔日劍士的雪中送炭",
    "isCausal": true,
    "weight": 1,
    "nodes": {
      "start": {
        "text": "你正被幾批追兵夾擊到無路可退之際，一陣颯爽劍光由屋頂劈落！係當日你喺競技場救走嗰位神秘劍士：「講過欠你一條命，今日還你！」",
        "choices": [
          {
            "id": "c99_team",
            "label": "並肩聯手清光所有追兵！",
            "tone": "gold",
            "next": "n_team"
          },
          {
            "id": "c99_learn",
            "label": "請佢將絕學心法傳授俾你",
            "tone": "astral",
            "outcome": {
              "text": "佢將壓箱底嘅保命身法與劍意傾囊相授，戰力飆升！",
              "effects": {
                "consciousness": -14,
                "power": 16,
                "threat": -6
              }
            }
          },
          {
            "id": "c99_people",
            "label": "叫佢唔使守住你，去守護附近遭殃嘅百姓",
            "tone": "good",
            "outcome": {
              "text": "劍士深深抱拳：「果然冇救錯人。」你嘅善業同口碑瞬間飆高。",
              "effects": {
                "consciousness": 16,
                "power": -14,
                "karma": 21,
                "threat": -6
              }
            }
          }
        ]
      },
      "n_team": {
        "text": "雙劍合璧如入無人之境，轉眼就掃退所有敵人：",
        "choices": [
          {
            "id": "c99_t_clean",
            "label": "連夜沿住線索反擊背後主使嘅宅邸",
            "tone": "good",
            "outcome": {
              "text": "往後好長一段日子，冇人再夠膽隨便出紅單買你個頭！",
              "effects": {
                "threat": -14,
                "power": 12,
                "removeTags": [
                  "#被通緝"
                ],
                "consciousness": -15
              }
            }
          },
          {
            "id": "c99_t_drink",
            "label": "事後去酒館痛飲三碗告別",
            "tone": "neutral",
            "outcome": {
              "text": "笑聲驅散咗多日積聚嘅壓抑，意識回復舒暢。",
              "effects": {
                "consciousness": 13,
                "power": -14,
                "karma": 14,
                "threat": -7
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C100",
    "pool": "G",
    "era": "both",
    "category": "月夜報恩",
    "icon": "🌙",
    "title": "女巫的月夜報恩",
    "isCausal": true,
    "weight": 1,
    "nodes": {
      "start": {
        "text": "銀月高掛，窗台飄落一片散發花香嘅月桂葉。當年喺火刑台獲你所救嘅銀髮女巫微笑現身：「報恩嘅時刻到啦——想要延壽藥、洗惡魔契，定係問下個奇遇喺邊？」",
        "choices": [
          {
            "id": "c100_elixir",
            "label": "雙手接過嗰瓶散發月色冷香嘅瓷瓶",
            "tone": "good",
            "outcome": {
              "text": "溫柔月華洗遍全身，壽元上限暴漲二十二年，精神亦飽滿到爆！",
              "effects": {
                "consciousness": 14,
                "karma": 18,
                "incMetaCounter": "mysteryPotionsDrunk",
                "power": -16
              }
            }
          },
          {
            "id": "c100_cleanse",
            "label": "坐入月光法陣，閉眼交託佢淨化舊印",
            "tone": "astral",
            "next": "n_cleanse"
          },
          {
            "id": "c100_omen",
            "label": "問佢下一個改寫命運嘅奇遇去向",
            "tone": "arcane",
            "outcome": {
              "text": "佢遞上一盞銀光羅盤，指向即將出現嘅星辰煉金塔同時間裂隙！",
              "effects": {
                "consciousness": 12,
                "addTags": [
                  "#預知之眼"
                ],
                "queueCards": [
                  {
                    "cardId": "C046",
                    "delay": [
                      2,
                      4
                    ],
                    "priority": 136
                  }
                ],
                "power": -14
              }
            }
          }
        ]
      },
      "n_cleanse": {
        "text": "銀色月光將你包圍成繭，所有負面枷鎖即時顯形——",
        "choices": [
          {
            "id": "c100_c_neg",
            "label": "任由月光掃過身體最燙痛嗰道烙印",
            "tone": "good",
            "outcome": {
              "text": "白煙散盡，身上最麻煩嗰條詛咒徹底被月光抹除！",
              "effects": {
                "consciousness": 16,
                "threat": 12,
                "removeOneNegativeTag": true
              }
            }
          },
          {
            "id": "c100_c_all",
            "label": "轉化詛咒能量變成自己嘅保護罩",
            "tone": "astral",
            "outcome": {
              "text": "舊傷痕反而化成抗性，意識與權能同步增強。",
              "effects": {
                "consciousness": 18,
                "power": 14,
                "removeOneNegativeTag": true,
                "threat": 16
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C101",
    "pool": "G",
    "era": "both",
    "category": "義體危機",
    "icon": "⚙️",
    "title": "機械義體的意識覆寫危機",
    "isCausal": true,
    "weight": 7,
    "requires": {
      "allTags": [
        "#機械義體"
      ]
    },
    "boostWhen": [
      {
        "when": {
          "allTags": [
            "#機械義體"
          ],
          "maxStats": {
            "consciousness": 55
          }
        },
        "mult": 4
      }
    ],
    "nodes": {
      "start": {
        "text": "耳膜突然爆出尖銳電子雜訊——你安裝嘅 古文明義體 擅自啟動咗古文明防禦協定，試圖用冷酷邏輯覆寫你嘅人類情感同記憶！",
        "choices": [
          {
            "id": "c101_suppress",
            "label": "集中精神強行壓制 AI 子程式",
            "tone": "astral",
            "next": "n_suppress"
          },
          {
            "id": "c101_merge",
            "label": "放開敵意，同 AI 達成平等共生",
            "tone": "gold",
            "outcome": {
              "text": "雜訊瞬間變成清脆和音！你既保留咗人類溫度，又多咗超高運算邏輯與 高維視界。",
              "effects": {
                "consciousness": 16,
                "power": 14,
                "addTags": [
                  "#高維視角"
                ],
                "threat": 18
              }
            }
          },
          {
            "id": "c101_remove",
            "label": "果斷忍痛拆除義體做返純粹血肉",
            "tone": "good",
            "outcome": {
              "text": "雖然戰力回落少少，但成個腦海清靜無比，從此唔再擔心被機器奪舍。",
              "effects": {
                "power": -18,
                "consciousness": 22,
                "karma": 16,
                "removeTags": [
                  "#機械義體"
                ]
              }
            }
          }
        ]
      },
      "n_suppress": {
        "text": "視野入面刷過無數行紅色代碼：『邏輯最優解：刪除情感模組』——",
        "choices": [
          {
            "id": "c101_s_force",
            "label": "咬緊牙關，憑住自己呢股唔服輸嘅念頭硬頂",
            "tone": "astral",
            "outcomeCheck": {
              "baseChance": 0.48,
              "stat": "consciousness",
              "scale": 0.008,
              "bonuses": [
                {
                  "when": {
                    "anyTags": [
                      "#自由意志",
                      "#高維視角"
                    ]
                  },
                  "add": 0.25
                }
              ],
              "success": {
                "text": "紅字全數轉成乖順藍光！義體從此徹底聽你使喚。",
                "effects": {
                  "power": 18,
                  "consciousness": 12,
                  "threat": 14
                }
              },
              "fail": {
                "text": "硬撐令神經燒到劇痛，損失咗唔少清明先成功強制關機。",
                "effects": {
                  "consciousness": -20,
                  "power": 12
                }
              }
            }
          },
          {
            "id": "c101_s_cut",
            "label": "狠心反手扯斷閃爍紅光嘅神經總線",
            "tone": "neutral",
            "outcome": {
              "text": "險過剃頭，代價係拆除咗義體功能。",
              "effects": {
                "power": -16,
                "consciousness": 18,
                "removeTags": [
                  "#機械義體"
                ]
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C102",
    "pool": "G",
    "era": "both",
    "category": "聖劍試煉",
    "icon": "⚔️",
    "title": "破曉聖劍的認主試煉",
    "isCausal": true,
    "weight": 8,
    "requires": {
      "allTags": [
        "#破曉聖劍"
      ],
      "notTags": [
        "#聖劍覺醒"
      ]
    },
    "boostWhen": [
      {
        "when": {
          "allTags": [
            "#破曉聖劍"
          ]
        },
        "mult": 3.5
      }
    ],
    "nodes": {
      "start": {
        "text": "夜半營地，腰間嘅 破曉聖劍 突然懸空震鳴！金色劍靈化作模糊人影冷冷問你：「跟住你行咗咁遠——你握住我，係想救人、稱霸，定只係怕死？」",
        "choices": [
          {
            "id": "c102_heart",
            "label": "坦誠答佢並接受劍靈嘅心智試煉",
            "tone": "gold",
            "next": "n_heart"
          },
          {
            "id": "c102_force",
            "label": "冷聲握緊劍柄，硬逼劍靈低頭臣服",
            "tone": "danger",
            "outcome": {
              "text": "聖劍雖然暫時屈服於力量，但金芒暗淡咗半分，感覺未發揮到真正巔峰。",
              "effects": {
                "power": 16,
                "karma": -18,
                "consciousness": -14
              }
            }
          },
          {
            "id": "c102_seal",
            "label": "暫時封存劍光唔去激怒佢",
            "tone": "neutral",
            "outcome": {
              "text": "劍鳴漸弱，至少保住咗平穩心境。",
              "effects": {
                "consciousness": 16,
                "karma": 12,
                "power": -12
              }
            }
          }
        ]
      },
      "n_heart": {
        "text": "劍靈化出一片純白黎明幻境，照出你最真實嘅願望：",
        "choices": [
          {
            "id": "c102_h_light",
            "label": "「為咗喺最黑暗嘅時候，仍然有人敢抬頭望。」",
            "tone": "good",
            "outcome": {
              "text": "破曉聖劍爆發出沖天金輝，正式達成 聖劍真光！獲封《聖劍主宰》！",
              "effects": {
                "consciousness": 16,
                "power": 17,
                "karma": 14,
                "threat": 16,
                "addTags": [
                  "#聖劍覺醒"
                ],
                "setFlags": {
                  "swordTrialWon": true
                }
              }
            }
          },
          {
            "id": "c102_h_free",
            "label": "「唔做邊個嘅工具，只陪我斬開命運。」",
            "tone": "astral",
            "outcome": {
              "text": "劍靈朗聲大笑融入掌心！聖劍覺醒之餘仲令你決心堅不可摧。",
              "effects": {
                "power": 20,
                "consciousness": 16,
                "addTags": [
                  "#聖劍覺醒",
                  "#自由意志"
                ],
                "setFlags": {
                  "swordTrialWon": true
                },
                "threat": 16
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C103",
    "pool": "G",
    "era": "both",
    "category": "古神危機",
    "icon": "🌀",
    "title": "古神眷屬的群體呼喚",
    "isCausal": true,
    "weight": 7,
    "requires": {
      "allTags": [
        "#古神低語"
      ]
    },
    "boostWhen": [
      {
        "when": {
          "allTags": [
            "#古神低語"
          ]
        },
        "mult": 4
      }
    ],
    "nodes": {
      "start": {
        "text": "數十個著住濕漉漉麻袍嘅狂信徒深夜圍住你居住嘅旅店整齊跪低——佢哋聽見你腦海入面嘅 深海低語，尊你為地上代行者！",
        "choices": [
          {
            "id": "c103_cult",
            "label": "順勢成為邪教教主吸收信仰之力",
            "tone": "danger",
            "outcome": {
              "text": "狂熱信仰湧入體內令力量暴升，但代價係理智搖搖欲墜、殺機直逼紅線。",
              "effects": {
                "power": 24,
                "consciousness": -18,
                "karma": -24,
                "threat": 22
              }
            }
          },
          {
            "id": "c103_sever",
            "label": "果斷斬斷連結驅散所有狂信徒",
            "tone": "good",
            "next": "n_sever"
          },
          {
            "id": "c103_redirect",
            "label": "將低語頻率反向引導去你敵人嘅營地！",
            "tone": "arcane",
            "outcome": {
              "text": "陰招大成功！你仇家連夜發瘋內訌，成條街突然靜返晒。",
              "effects": {
                "threat": -14,
                "power": 18,
                "karma": -16,
                "removeTags": [
                  "#古神低語"
                ],
                "consciousness": -13
              }
            }
          }
        ]
      },
      "n_sever": {
        "text": "切斷古神連結嗰一瞬間，好似將鐵針由額角拔出嚟——",
        "choices": [
          {
            "id": "c103_s_clean",
            "label": "咬牙迎上刺痛，徹底扯斷耳邊迴盪嘅聲音",
            "tone": "good",
            "outcome": {
              "text": "腦海終於重歸寧靜！你喺低語風暴下守住自己真名，獲頒《虛空聆聽者》！",
              "effects": {
                "consciousness": 22,
                "karma": 18,
                "removeTags": [
                  "#古神低語"
                ],
                "setFlags": {
                  "elderResisted": true
                },
                "power": -16
              }
            }
          },
          {
            "id": "c103_s_end",
            "label": "失控之間聽見真名最後一個音節……",
            "tone": "danger",
            "outcome": {
              "text": "低語徹底壓過你嘅名字，身體化作黑霧融入星海……",
              "effects": {
                "ending": "E09"
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C104",
    "pool": "G",
    "era": "mortal",
    "category": "歲月臨終",
    "icon": "🍂",
    "title": "白髮之年：最後的逆命丹",
    "isCausal": true,
    "weight": 9,
    "requires": {
      "mortalOnly": true,
      "maxRemainingYears": 18
    },
    "boostWhen": [
      {
        "when": {
          "mortalOnly": true,
          "maxRemainingYears": 18
        },
        "mult": 5.5
      }
    ],
    "nodes": {
      "start": {
        "text": "已經 {age} 歲嘅你照鏡見到滿頭銀白，手掌亦開始微震。檯面擺住一粒唔知邊位神秘訪客留低嘅血紅逆命丹，旁邊紙條寫住：『食咗，用魔債換永生；唔食，安然面對落幕。』",
        "choices": [
          {
            "id": "c104_pill",
            "label": "手指微顫，將血紅丹藥送入口中",
            "tone": "danger",
            "next": "n_pill"
          },
          {
            "id": "c104_accept",
            "label": "微笑收起丹藥，坦然面對生老病死",
            "tone": "good",
            "outcome": {
              "text": "你泡咗壺熱茶望住晚霞，回顧呢一世所有遇見同錯過，內心溫暖得冇一絲遺憾……",
              "effects": {
                "ending": "E01"
              }
            }
          }
        ]
      },
      "n_pill": {
        "text": "滾燙藥力瞬間將衰弱身軀點燃！惡魔嘅低笑同時喺耳邊響起——",
        "choices": [
          {
            "id": "c104_p_take",
            "label": "冷笑住點頭，任由紅火燒入血管",
            "tone": "astral",
            "outcome": {
              "text": "白髮轉黑、心跳轟鳴！雖然背上 紅字血契，但你真係搶贏咗死神第一步！",
              "effects": {
                "power": 16,
                "karma": -16,
                "threat": 14,
                "setImmortal": "晚年血紅逆命丹",
                "addTags": [
                  "#惡魔契約"
                ],
                "queueCards": [
                  {
                    "cardId": "C091",
                    "delay": [
                      3,
                      5
                    ],
                    "priority": 152
                  }
                ]
              },
              "sound": "immortal"
            }
          },
          {
            "id": "c104_p_half",
            "label": "只抿去表面微弱藥粉，留返幾分退路",
            "tone": "neutral",
            "outcome": {
              "text": "身體頓時輕鬆返好多，唔使冒魔債風險就可以再行多一段路！",
              "effects": {
                "maxAgeDelta": 6,
                "consciousness": 12,
                "power": -14
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C105",
    "pool": "G",
    "era": "both",
    "category": "死神茶敘",
    "icon": "💀",
    "title": "死神化身的茶局",
    "isCausal": true,
    "weight": 6,
    "requires": {
      "anyTitles": [
        "T05"
      ],
      "minStep": 5
    },
    "boostWhen": [
      {
        "when": {
          "maxStats": {
            "consciousness": 35
          }
        },
        "mult": 4
      }
    ],
    "nodes": {
      "start": {
        "text": "灰衣死神拎住兩隻瓷杯坐喺你對面，像老街坊一樣嘆氣：「又係你啊？呢條命運線你行咁多遍都未厭？飲杯茶，捉盤棋，贏咗放你走多段路！」",
        "choices": [
          {
            "id": "c105_chess",
            "label": "坐低同死神捉一盤命運殘局！",
            "tone": "astral",
            "next": "n_chess"
          },
          {
            "id": "c105_ask",
            "label": "笑住問佢：「我呢條路，仲有幾遠？」",
            "tone": "neutral",
            "outcome": {
              "text": "「去圖鑑望吓咪知囉，你仲有大把風景未行到！」死神輕拍你膊頭令你瞬間精神百倍！",
              "effects": {
                "consciousness": 20,
                "threat": -8,
                "power": -16
              }
            }
          },
          {
            "id": "c105_drink",
            "label": "平靜飲完呢杯忘憂茶赴死",
            "tone": "good",
            "outcome": {
              "text": "你微笑閉眼，喺老友般嘅陪伴下靜靜告別呢一世……",
              "effects": {
                "ending": "E02"
              }
            }
          }
        ]
      },
      "n_chess": {
        "text": "黑白棋子落盤叮咚作響，最後一手你睇出個險招——",
        "choices": [
          {
            "id": "c105_c_win",
            "label": "棄車保帥，強攻死神中門",
            "tone": "gold",
            "outcome": {
              "text": "死神瞪大空洞眼窩拍枱大笑：「靚棋！」揮手為你撥開殺機兼延長壽元！",
              "effects": {
                "consciousness": 18,
                "karma": -12,
                "threat": 12
              }
            }
          },
          {
            "id": "c105_c_draw",
            "label": "主動提和，留返個體面收場",
            "tone": "good",
            "outcome": {
              "text": "和棋收局！死神免費贈你多一陣喘息時間。",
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
  }
];

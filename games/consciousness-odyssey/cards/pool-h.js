/* ==========================================================================
   卡池 H（C106–C120）：永生紀元與跨世輪迴終局卡
   ========================================================================== */

export const POOL_H = [
  {
    "id": "C106",
    "pool": "H",
    "era": "immortal",
    "category": "永生大劫",
    "icon": "⚔️",
    "title": "永生紀元：弒神者降臨",
    "isCausal": true,
    "weight": 12,
    "requires": {
      "immortalOnly": true
    },
    "mutations": [
      {
        "when": {
          "allImprints": [
            "killed_by_godslayer"
          ]
        },
        "badge": "銀矛傷痕",
        "appendText": "你胸口突然閃過前世被貫穿嘅幻痛——下一秒，你一眼就睇穿帶隊者手中白銀長矛左下方嗰道零點二吋符文破綻！",
        "addChoices": [
          {
            "id": "c106_counter",
            "label": "直擊白銀長矛破綻，絕地反殺獵團！",
            "tone": "gold",
            "isHiddenUnlock": true,
            "outcome": {
              "text": "「叮！」白銀長矛應聲碎作滿地星屑！弒神者領隊驚恐撤退，從此唔再敢輕易搵你麻煩！",
              "effects": {
                "consciousness": -14,
                "power": 16,
                "threat": 18
              }
            }
          }
        ]
      }
    ],
    "nodes": {
      "start": {
        "text": "歲月早已唔再能令你老去，但人間亦因此產生咗恐懼。三位身披黑斗篷嘅「弒神者獵團」成員包圍山崖，舉起專剋不朽者嘅白銀長矛：「世間唔應該有永恆嘅存在。」",
        "choices": [
          {
            "id": "c106_fight",
            "label": "拔刃迎向三支閃耀寒光嘅白銀長矛",
            "tone": "danger",
            "next": "n_fight"
          },
          {
            "id": "c106_convert",
            "label": "收起兵刃，靜靜企定望入領隊嘅雙眼",
            "tone": "good",
            "requires": {
              "minStats": {
                "karma": 20
              }
            },
            "hiddenWhenLocked": true,
            "outcome": {
              "text": "佢哋睇見你幾百年嚟為世間留低嘅善跡，終於收起長矛半跪致敬！",
              "effects": {
                "consciousness": 16,
                "power": -14,
                "karma": 14,
                "threat": -7
              }
            }
          },
          {
            "id": "c106_buy",
            "label": "伸手遞出過盛力量，提議彼此退開一步",
            "tone": "neutral",
            "outcome": {
              "text": "獵團收走過盛嘅能量結晶，點頭退入風雪之中。",
              "effects": {
                "power": -16,
                "threat": -11
              }
            }
          }
        ]
      },
      "n_fight": {
        "text": "三支白銀長矛化作寒芒交錯封鎖全場，不朽核心隱隱作痛！",
        "choices": [
          {
            "id": "c106_f_clash",
            "label": "傾盡全身力量撞上寒芒",
            "tone": "danger",
            "outcomeCheck": {
              "baseChance": 0.44,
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
                "text": "狂暴衝擊震散三支銀矛！你全身而退，威懾力震動整個紀元！",
                "effects": {
                  "consciousness": 12,
                  "power": -14,
                  "threat": 18
                }
              },
              "fail": {
                "text": "白銀長矛貫穿胸口，不朽之光寸寸碎裂……「世間，唔需要永恆。」",
                "effects": {
                  "addImprints": [
                    "killed_by_godslayer"
                  ],
                  "grantTitles": [
                    "T20"
                  ],
                  "ending": "E10"
                }
              }
            }
          },
          {
            "id": "c106_f_rift",
            "label": "借星光與地形遠遁避戰",
            "tone": "neutral",
            "outcome": {
              "text": "你隱匿蹤跡換個城邦生活，暫時甩開咗獵團追蹤。",
              "effects": {
                "consciousness": -18,
                "threat": -7
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C107",
    "pool": "H",
    "era": "immortal",
    "category": "百年滄桑",
    "icon": "🕯️",
    "title": "百年一瞬：故人化塵",
    "weight": 12,
    "requires": {
      "immortalOnly": true
    },
    "nodes": {
      "start": {
        "text": "你轉頭再望昔日去過嘅酒館，早已變成青石廢墟。曾經同你把酒談笑嘅凡人朋友全部化作墓園青苔，只得你仍然企喺風中，年輕得像昨日。",
        "choices": [
          {
            "id": "c107_spark",
            "label": "將胸口那團永不熄滅嘅光，輕輕撥向人間大地",
            "tone": "good",
            "outcome": {
              "text": "千萬道溫柔光絲飛向大地各處！從此你化作「星火教團」永不熄滅嘅黎明，後世仍將永遠護你！",
              "effects": {
                "addImprints": [
                  "spark_legacy"
                ],
                "grantTitles": [
                  "T27"
                ],
                "ending": "E18"
              }
            }
          },
          {
            "id": "c107_lone",
            "label": "獨自企喺星光盡頭定格孤旅",
            "tone": "astral",
            "next": "n_lone"
          },
          {
            "id": "c107_mortal",
            "label": "轉身沿石階行落山，任由寒風吹返凡人心跳",
            "tone": "neutral",
            "outcome": {
              "text": "寒風吹嚟竟然重新感覺到微涼同心跳！你放棄永生，重新體會生老病死嘅溫度。",
              "effects": {
                "consciousness": 20,
                "karma": 18,
                "threat": -12,
                "revertToMortal": true,
                "power": -12
              }
            }
          }
        ]
      },
      "n_lone": {
        "text": "夜空無邊無際，孤獨慢慢壓上心頭——你要將呢份寂靜化作終局，定係繼續行落去？",
        "choices": [
          {
            "id": "c107_l_end",
            "label": "就咁安靜坐低，睇最後一點星光慢慢暗去",
            "tone": "astral",
            "outcome": {
              "text": "所有王國與語言都成為過往塵煙，你喺絕對靜默中獲得自由……",
              "effects": {
                "ending": "E12"
              }
            }
          },
          {
            "id": "c107_l_go",
            "label": "抹去眼角露水，繼續行向未知紀元",
            "tone": "good",
            "outcome": {
              "text": "就算故人唔喺度，新嘅世界仲有好多有趣嘅故事等住你！",
              "effects": {
                "consciousness": -14,
                "power": 18,
                "karma": 14
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C108",
    "pool": "H",
    "era": "immortal",
    "category": "王朝更迭",
    "icon": "🏰",
    "title": "王朝更迭：你成為了歷史",
    "weight": 10,
    "requires": {
      "immortalOnly": true
    },
    "nodes": {
      "start": {
        "text": "轉眼又換咗第三個朝代，酒館吟遊詩人竟然將你幾百年前做過嘅事唱成神話故事。新登基嘅年輕皇帝秘密請你入宮：「請問先賢，呢副江山點樣行先唔會重演舊錯？」",
        "choices": [
          {
            "id": "c108_guide",
            "label": "匿名指點新皇，留低仁政種子",
            "tone": "good",
            "outcome": {
              "text": "新朝開啟咗百年太平，雖然無人記得你真名，但善業與心安溢滿胸口。",
              "effects": {
                "consciousness": 14,
                "power": -14,
                "karma": 18,
                "threat": -6
              }
            }
          },
          {
            "id": "c108_puppet",
            "label": "留喺幕後操縱三百年政治棋局",
            "tone": "danger",
            "next": "n_puppet"
          },
          {
            "id": "c108_carve",
            "label": "默默刻石留史，轉身步入山林",
            "tone": "astral",
            "outcome": {
              "text": "你將時代興衰凝練成石碑箴言，清醒度再次提升。",
              "effects": {
                "consciousness": 14,
                "karma": 16,
                "addTags": [
                  "#自由意志"
                ],
                "power": -13
              }
            }
          }
        ]
      },
      "n_puppet": {
        "text": "整個帝國命脈落喺你手掌之中，但權力亦開始引來暗處嫉妒——",
        "choices": [
          {
            "id": "c108_p_push",
            "label": "繼續操控到底，穩握大權",
            "tone": "danger",
            "outcome": {
              "text": "權能直飆極限，同時弒神者嘅目光開始向呢座皇宮靠攏。",
              "effects": {
                "power": 24,
                "karma": -18,
                "threat": 18
              }
            }
          },
          {
            "id": "c108_p_step",
            "label": "扶正軌道後悄然退居幕後",
            "tone": "neutral",
            "outcome": {
              "text": "既握資源又唔會引爆危機，相當老練！",
              "effects": {
                "power": 12,
                "threat": 8
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C109",
    "pool": "H",
    "era": "immortal",
    "category": "永生代價",
    "icon": "🏜️",
    "title": "永生者的記憶飽和",
    "weight": 11,
    "requires": {
      "immortalOnly": true,
      "minAge": 150
    },
    "boostWhen": [
      {
        "when": {
          "immortalOnly": true,
          "minAge": 150
        },
        "mult": 3.5
      }
    ],
    "nodes": {
      "start": {
        "text": "活過 {age} 年之後，你腦袋好似塞爆咗嘅舊圖書館——上個世紀愛過嘅人個聲、上上個世紀條街點樣轉彎，全部混埋一齊發脹作痛。",
        "choices": [
          {
            "id": "c109_seal",
            "label": "封存舊記憶換返清醒神智",
            "tone": "good",
            "outcome": {
              "text": "你將百年舊畫面鎖入水晶匣，頭腦即刻回復輕盈通透，代價係少咗點過去嘅執念。",
              "effects": {
                "consciousness": 24,
                "power": -14
              }
            }
          },
          {
            "id": "c109_endure",
            "label": "倔強硬扛所有痛苦，一條都唔肯忘記",
            "tone": "danger",
            "next": "n_endure"
          },
          {
            "id": "c109_sell",
            "label": "打包拎去夢境拍賣會賣回憶！",
            "tone": "gold",
            "outcome": {
              "text": "幾百年嘅珍貴歷史瞬間搶到天價！意識大幅回復兼累計拍賣次數。",
              "effects": {
                "consciousness": 22,
                "power": 18,
                "incMetaCounter": "dreamAuctionBids",
                "threat": 15
              }
            }
          }
        ]
      },
      "n_endure": {
        "text": "無數面孔同吶喊同時湧現，你感覺自己就快被時間風化——",
        "choices": [
          {
            "id": "c109_e_hold",
            "label": "閉目調息，試圖將混亂畫面排成秩序",
            "tone": "astral",
            "outcomeCheck": {
              "baseChance": 0.48,
              "stat": "consciousness",
              "scale": 0.008,
              "success": {
                "text": "記憶竟化作有序星河！你唔單止冇崩潰，反而進化出更高層次嘅視野！",
                "effects": {
                  "consciousness": 18,
                  "addTags": [
                    "#高維視角"
                  ],
                  "power": -14
                }
              },
              "fail": {
                "text": "最後一幅童年畫面徹底褪色，意識安靜咁枯萎成一粒沉默星塵……",
                "effects": {
                  "ending": "E11"
                }
              }
            }
          },
          {
            "id": "c109_e_letgo",
            "label": "臨界點前放開一半執念保命",
            "tone": "neutral",
            "outcome": {
              "text": "留住核心自我，雖然痛楚未散盡但總算避過記憶枯竭。",
              "effects": {
                "consciousness": 16,
                "karma": 14,
                "power": -13
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C110",
    "pool": "H",
    "era": "immortal",
    "category": "永生同類",
    "icon": "🍵",
    "title": "另一位永生者的茶敘",
    "weight": 10,
    "requires": {
      "immortalOnly": true
    },
    "nodes": {
      "start": {
        "text": "雲端茶亭入面坐住另一個唔會老嘅旅人。佢望住你微笑倒茶：「活過咁多個世紀，終於撞見第二個仲行緊嘅同類。想傾偈、打一場，定係一齊諗辦法打破呢場輪迴？」",
        "choices": [
          {
            "id": "c110_friend",
            "label": "結為千年知己，交換歲月心得",
            "tone": "good",
            "outcome": {
              "text": "喺無盡寂寞之中終於有人聽得明你個笑話，意識同業力雙雙回暖！",
              "effects": {
                "consciousness": 16,
                "power": -14,
                "karma": 18,
                "threat": -6
              }
            }
          },
          {
            "id": "c110_steal",
            "label": "出手搶奪佢身上嘅不朽核心！",
            "tone": "danger",
            "outcome": {
              "text": "一場驚天動地嘅永生者內戰！你重創對方掠走龐大力量，同時引爆無數殺機。",
              "effects": {
                "power": 24,
                "karma": -24,
                "threat": 24
              }
            }
          },
          {
            "id": "c110_break",
            "label": "聯手研究點樣打破輪迴規則！",
            "tone": "astral",
            "next": "n_break"
          }
        ]
      },
      "n_break": {
        "text": "兩位不朽者將各自嘅星圖疊埋一齊，一條直指世界盡頭嘅裂縫浮現眼前：",
        "choices": [
          {
            "id": "c110_b_gate",
            "label": "將兩幅疊合嘅星圖靜靜銘記於心",
            "tone": "astral",
            "outcome": {
              "text": "意識突破維度上限，世界盡頭嘅門扉已經為你打開。",
              "effects": {
                "consciousness": 14,
                "addTags": [
                  "#高維視角"
                ],
                "queueCards": [
                  {
                    "cardId": "C115",
                    "delay": [
                      2,
                      4
                    ],
                    "priority": 152
                  }
                ],
                "threat": 14
              }
            }
          },
          {
            "id": "c110_b_book",
            "label": "探尋傳說中造物主嘅空白書頁",
            "tone": "gold",
            "outcome": {
              "text": "你隱約聽見書頁翻動嘅聲音——終極真理近在咫尺。",
              "effects": {
                "consciousness": 16,
                "addTags": [
                  "#星辰火種",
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
    "id": "C111",
    "pool": "H",
    "era": "both",
    "category": "終極魔戰",
    "icon": "😈",
    "title": "深淵領主的最終決戰",
    "isCausal": true,
    "weight": 7,
    "boostWhen": [
      {
        "when": {
          "anyTags": [
            "#深淵內線",
            "#聖劍覺醒"
          ]
        },
        "mult": 2.2
      }
    ],
    "nodes": {
      "start": {
        "text": "猩紅天空裂開萬丈深淵，舊時代嘅深淵領主披住熔岩王袍步上王座，全天下惡魔都在等待呢場決定兩界命運嘅決戰！",
        "choices": [
          {
            "id": "c111_usurp",
            "label": "踏前一步，直接向熔岩王座上嘅舊主宣戰",
            "tone": "danger",
            "next": "n_usurp"
          },
          {
            "id": "c111_slay_god",
            "label": "高舉發光破曉長劍，迎面向深淵本源斬落去",
            "tone": "gold",
            "requires": {
              "minRuns": 2,
              "minStep": 14,
              "allTags": [
                "#聖劍覺醒"
              ],
              "anyTags": [
                "#星辰火種",
                "#凡人本心"
              ],
              "anyImprints": [
                "killed_demon",
                "was_immortal",
                "spark_legacy"
              ]
            },
            "hiddenWhenLocked": true,
            "outcomeCheck": {
              "baseChance": 0.42,
              "stat": "power",
              "scale": 0.004,
              "bonuses": [
                {
                  "when": {
                    "anyTags": [
                      "#雙重宿命",
                      "#預知之眼"
                    ]
                  },
                  "add": 0.14
                },
                {
                  "when": {
                    "allImprints": [
                      "killed_demon"
                    ]
                  },
                  "add": 0.1
                }
              ],
              "success": {
                "text": "歷經數世磨礪，破曉聖劍終貫穿深淵核心！萬魔潰散，你化作重寫命運嘅破曉新神！",
                "effects": {
                  "addImprints": [
                    "killed_demon"
                  ],
                  "grantTitles": [
                    "T16"
                  ],
                  "ending": "E15"
                }
              },
              "fail": {
                "text": "深淵舊主竟在最後一息震裂劍光！你吐血被反震退回凡塵，殺機與心神俱受重創……",
                "effects": {
                  "power": -20,
                  "consciousness": -22,
                  "threat": 24
                }
              }
            }
          },
          {
            "id": "c111_truce",
            "label": "冷靜提出訂立兩界永久停戰協議",
            "tone": "astral",
            "outcome": {
              "text": "深淵領主意外欣賞你嘅膽魄與手腕，簽下百年停戰條約。世界重歸平衡！",
              "effects": {
                "power": 18,
                "karma": 16,
                "threat": 14,
                "removeTags": [
                  "#惡魔契約"
                ]
              }
            }
          }
        ]
      },
      "n_usurp": {
        "text": "熔岩巨刃橫掃整個王殿，你嘅力量與意志面臨終極考驗——",
        "choices": [
          {
            "id": "c111_u_all",
            "label": "踩碎熔岩坐上王座！",
            "tone": "danger",
            "outcomeCheck": {
              "baseChance": 0.42,
              "stat": "power",
              "scale": 0.008,
              "bonuses": [
                {
                  "when": {
                    "anyTags": [
                      "#深淵內線",
                      "#機械義體"
                    ]
                  },
                  "add": 0.22
                }
              ],
              "success": {
                "text": "舊領主轟然化灰！萬魔齊聲伏地山呼新王——從此契約由你定價！",
                "effects": {
                  "grantTitles": [
                    "T17"
                  ],
                  "ending": "E14"
                }
              },
              "fail": {
                "text": "差半招被熔岩反震拖入囚籠，靈魂受制於深淵……",
                "effects": {
                  "ending": "E05"
                }
              }
            },
            "requires": {
              "minRuns": 1,
              "minStep": 13,
              "anyTags": [
                "#惡魔契約",
                "#深淵內線",
                "#命運賭徒"
              ]
            }
          },
          {
            "id": "c111_u_back",
            "label": "及時抽身退回人間再圖後計",
            "tone": "neutral",
            "outcome": {
              "text": "既試探出深淵極限，又保住咗全身而退。",
              "effects": {
                "power": 12,
                "consciousness": -14,
                "threat": 14
              }
            }
          }
        ]
      }
    },
    "requires": {
      "minStep": 13
    }
  },
  {
    "id": "C112",
    "pool": "H",
    "era": "both",
    "category": "前世殘夢",
    "icon": "🩸",
    "title": "深淵逃亡殘夢",
    "isCausal": true,
    "weight": 1,
    "requires": {
      "allImprints": [
        "demon_debt_claimed"
      ]
    },
    "nodes": {
      "start": {
        "text": "今世啱啱開眼，你就在夢境裡跌返落猩紅深淵——無數紅字血鏈正從背後追撲，前世被拖入地獄收債嘅恐懼仍然燙住背脊！",
        "choices": [
          {
            "id": "c112_sever",
            "label": "喺夢境盡頭回身一刀斬斷心魔！",
            "tone": "good",
            "outcome": {
              "text": "鎖鏈粉碎化成清涼晨光！驚醒之後你覺得神智異常通透堅韌，唔再怕任何威嚇！",
              "effects": {
                "consciousness": 14,
                "power": -14,
                "karma": 14,
                "threat": 14,
                "addTags": [
                  "#自由意志"
                ]
              }
            }
          },
          {
            "id": "c112_steal",
            "label": "順手從深淵裂縫偷帶出一卷禁術！",
            "tone": "danger",
            "next": "n_steal"
          }
        ]
      },
      "n_steal": {
        "text": "黑金禁術捲軸燒到你掌心冒煙，係要即刻記晒佢定只撕一半？",
        "choices": [
          {
            "id": "c112_s_full",
            "label": "咬牙將燒燙嘅黑金捲軸全卷記死",
            "tone": "danger",
            "outcome": {
              "text": "醒來時雙手殘留黑焰餘溫，戰力暴漲但心神略帶浮躁。",
              "effects": {
                "power": 24,
                "consciousness": -16,
                "threat": 18
              }
            }
          },
          {
            "id": "c112_s_half",
            "label": "只記住最安全嗰半頁反制口訣",
            "tone": "arcane",
            "outcome": {
              "text": "多咗一套專門克制惡魔嘅秘法，穩穩陣陣。",
              "effects": {
                "power": 12,
                "consciousness": 14,
                "addTags": [
                  "#深淵內線"
                ],
                "threat": 18
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C113",
    "pool": "H",
    "era": "immortal",
    "category": "神格崇拜",
    "icon": "🙏",
    "title": "凡人對你的神格崇拜",
    "weight": 10,
    "requires": {
      "immortalOnly": true
    },
    "nodes": {
      "start": {
        "text": "不知幾時開始，大陸各處竟然出現咗供奉你雕像嘅廟宇！香火煙霧日夜飄向天空，成班狂熱信徒跪喺門前盼你降下神蹟。",
        "choices": [
          {
            "id": "c113_accept",
            "label": "接受萬民香火，正式做人間活神",
            "tone": "gold",
            "next": "n_accept"
          },
          {
            "id": "c113_destroy",
            "label": "親手拆毀自己嘅神廟打破迷信",
            "tone": "good",
            "outcome": {
              "text": "你告訴眾人「命運喺你自己手中，唔喺我隻石像入面」。雖然冇咗信徒供奉，但靈魂輕盈到不可思議。",
              "effects": {
                "karma": 22,
                "consciousness": 16,
                "addTags": [
                  "#自由意志"
                ],
                "threat": 14
              }
            }
          },
          {
            "id": "c113_shadow",
            "label": "化名隱居，默默喺暗中守護城邦",
            "tone": "astral",
            "outcome": {
              "text": "做個無人認得嘅守護者，既平安又唔會惹嚟弒神者注意。",
              "effects": {
                "consciousness": 14,
                "power": -14,
                "karma": 18,
                "threat": -7
              }
            }
          }
        ]
      },
      "n_accept": {
        "text": "龐大信仰流湧入心脈，同時亦將你嘅座標赤裸暴露俾獵團——",
        "choices": [
          {
            "id": "c113_a_rule",
            "label": "吸盡香火強化無上神軀",
            "tone": "gold",
            "outcome": {
              "text": "權能飆升至半神境界，殺機亦隨之暴漲。",
              "effects": {
                "power": 24,
                "threat": 18,
                "consciousness": 14
              }
            }
          },
          {
            "id": "c113_a_bless",
            "label": "將香火轉化為雨水祝福百姓",
            "tone": "good",
            "outcome": {
              "text": "風調雨順，萬民歌頌，業力大漲且殺機受控。",
              "effects": {
                "consciousness": 14,
                "power": -14,
                "karma": 21,
                "threat": -6
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C114",
    "pool": "H",
    "era": "immortal",
    "category": "宇宙終點",
    "icon": "🌌",
    "title": "宇宙熱寂前的最後一杯酒",
    "weight": 8,
    "requires": {
      "immortalOnly": true,
      "minAge": 140
    },
    "boostWhen": [
      {
        "when": {
          "immortalOnly": true,
          "minAge": 180
        },
        "mult": 3.5
      }
    ],
    "nodes": {
      "start": {
        "text": "唔知行過幾億年，所有星系逐一熄滅，連時間本身都凍到就快停擺。你坐喺最後一顆即將黯淡嘅微星邊緣，手中端住宇宙最後一杯酒。",
        "choices": [
          {
            "id": "c114_watch",
            "label": "靜靜飲乾，見證最後一粒星熄滅",
            "tone": "astral",
            "outcome": {
              "text": "星光歸於純黑，你微笑閉眼，完成呢場橫跨永恆嘅《永生孤旅》……",
              "effects": {
                "ending": "E12"
              }
            }
          },
          {
            "id": "c114_bang",
            "label": "將歷代積存嘅所有微光，投入冰冷盡頭",
            "tone": "gold",
            "next": "n_bang"
          }
        ]
      },
      "n_bang": {
        "text": "你感覺胸口燃燒住歷代輪迴所有嘅記憶、遺憾與笑容——只需放手一擲：",
        "choices": [
          {
            "id": "c114_b_ignite",
            "label": "「新世界，交俾下一次醒覺嘅人！」",
            "tone": "gold",
            "outcome": {
              "text": "純白轟鳴撕裂寂靜！舊宇宙化為養分，一場更溫柔、更瘋狂嘅《創世大爆炸》誕生咗！",
              "effects": {
                "grantTitles": [
                  "T28"
                ],
                "ending": "E19"
              }
            }
          },
          {
            "id": "c114_b_wait",
            "label": "留住一線星火，繼續守望無盡黑暗",
            "tone": "astral",
            "outcome": {
              "text": "微光照亮你一個人嘅旅程，雖然寂寞但意識永遠清醒。",
              "effects": {
                "consciousness": 20,
                "power": 18,
                "addTags": [
                  "#星辰火種"
                ],
                "threat": 16
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C115",
    "pool": "H",
    "era": "both",
    "category": "後期收束",
    "icon": "🚪",
    "title": "世界盡頭：命運之門",
    "weight": 9,
    "requires": {
      "minStep": 13
    },
    "boostWhen": [
      {
        "when": {
          "minStep": 12
        },
        "mult": 3
      }
    ],
    "nodes": {
      "start": {
        "text": "行到地圖再冇路嘅盡頭，一道懸浮於星海與雲霧之間嘅巨門緩緩敞開。門內回響住過去無數選擇嘅餘音：「已經睇夠凡間？想登神、飛昇，定返轉頭繼續玩？」",
        "choices": [
          {
            "id": "c115_god",
            "label": "舉起胸口星光或破曉長劍，獨自跨入巨門",
            "tone": "gold",
            "requires": {
              "minRuns": 2,
              "minStep": 14,
              "allTags": [
                "#聖劍覺醒",
                "#星辰火種"
              ]
            },
            "hiddenWhenLocked": true,
            "outcomeCheck": {
              "baseChance": 0.45,
              "stat": "consciousness",
              "scale": 0.004,
              "bonuses": [
                {
                  "when": {
                    "anyTags": [
                      "#雙重宿命",
                      "#高維視角"
                    ]
                  },
                  "add": 0.14
                }
              ],
              "success": {
                "text": "萬丈晨光從你腳下展開！你熬過數世風霜終劈開命運舊軌，成就《斬魔登神・重寫命運》！",
                "effects": {
                  "grantTitles": [
                    "T16"
                  ],
                  "ending": "E15"
                }
              },
              "fail": {
                "text": "命運之門驟然閉合反噬！強烈星壓將你震飛回荒原，意識與權能皆受重創……",
                "effects": {
                  "consciousness": -24,
                  "threat": 20
                }
              }
            }
          },
          {
            "id": "c115_net",
            "label": "放開血肉界限，任由自己融入門內星流",
            "tone": "astral",
            "requires": {
              "minRuns": 1,
              "minStep": 13,
              "allTags": [
                "#高維視角"
              ]
            },
            "hiddenWhenLocked": true,
            "outcomeCheck": {
              "baseChance": 0.5,
              "stat": "consciousness",
              "scale": 0.004,
              "bonuses": [
                {
                  "when": {
                    "anyTags": [
                      "#機械義體",
                      "#夢境織網"
                    ]
                  },
                  "add": 0.12
                }
              ],
              "success": {
                "text": "肉身化作純粹光脈衝，你展開視野俯瞰百萬平行世界，達成《意識飛昇・高維覺醒》！",
                "effects": {
                  "grantTitles": [
                    "T28"
                  ],
                  "ending": "E16"
                }
              },
              "fail": {
                "text": "星流險些將你的姓名沖散，關鍵時刻被凡間記憶硬扯回來，頭痛欲裂。",
                "effects": {
                  "consciousness": -22,
                  "power": -14,
                  "threat": 14
                }
              }
            }
          },
          {
            "id": "c115_return",
            "label": "吸收門口飄出嘅不朽氣息，轉身返人間繼續行",
            "tone": "good",
            "next": "n_return"
          }
        ]
      },
      "n_return": {
        "text": "門後嘅星風輕拂你面頰，好似問緊你想以咩姿態返去：",
        "choices": [
          {
            "id": "c115_r_imm",
            "label": "深深吸一口門縫吹出嘅銀色星息",
            "tone": "astral",
            "outcome": {
              "text": "命運之門背後溢出一縷永恆之光！你以全新姿態重返人間！",
              "effects": {
                "consciousness": 16,
                "power": 12,
                "setImmortal": "命運之門星息",
                "threat": 14
              },
              "sound": "immortal"
            }
          },
          {
            "id": "c115_r_keep",
            "label": "伸手接住輕柔星風，然後轉身行返人間",
            "tone": "good",
            "outcome": {
              "text": "身心煥然一新，繼續享受精彩旅程！",
              "effects": {
                "consciousness": 22,
                "threat": 12
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C116",
    "pool": "H",
    "era": "both",
    "category": "前世傳承",
    "icon": "🕯️",
    "title": "星火教團的朝聖者",
    "isCausal": true,
    "weight": 9,
    "requires": {
      "allImprints": [
        "spark_legacy"
      ]
    },
    "boostWhen": [
      {
        "when": {
          "allImprints": [
            "spark_legacy"
          ]
        },
        "mult": 4
      }
    ],
    "nodes": {
      "start": {
        "text": "山道盡頭迎面走來一隊捧住玻璃燭火嘅「星火教團」朝聖者。帶頭長老一見到你眉心光輝即刻淚流滿面：「先知……我哋等咗你足足幾個世代！」",
        "choices": [
          {
            "id": "c116_claim",
            "label": "認領先知身份，重燃教團士氣",
            "tone": "gold",
            "outcome": {
              "text": "教團全體宣誓庇護你左右！威望、業力同安全感同時滿格。",
              "effects": {
                "power": 18,
                "karma": 17,
                "threat": 14,
                "addTags": [
                  "#星火先知",
                  "#星辰火種"
                ]
              }
            }
          },
          {
            "id": "c116_guide",
            "label": "唔要個人崇拜，引導佢哋追尋更高真理",
            "tone": "astral",
            "next": "n_guide"
          },
          {
            "id": "c116_tower",
            "label": "借教團力量正面對抗白塔審判庭！",
            "tone": "danger",
            "outcome": {
              "text": "萬點星火匯成浪潮逼退審判官！你從此唔再怕任何通緝。",
              "effects": {
                "power": 20,
                "threat": 1,
                "removeTags": [
                  "#白塔公敵",
                  "#被通緝"
                ]
              }
            }
          }
        ]
      },
      "n_guide": {
        "text": "長老問你：「若唔拜你，我哋應該點樣繼續傳燈？」",
        "choices": [
          {
            "id": "c116_g_all",
            "label": "「每個人自己醒覺，就係最好嘅火種。」",
            "tone": "good",
            "outcome": {
              "text": "教團眾人豁然開朗，贈予你最高祝福與 高維視界。",
              "effects": {
                "consciousness": 20,
                "karma": 24,
                "addTags": [
                  "#高維視角"
                ],
                "power": -15
              }
            }
          },
          {
            "id": "c116_g_life",
            "label": "請佢哋分出一縷先知祈願護佑你",
            "tone": "neutral",
            "outcome": {
              "text": "溫暖祈願令你壽元與狀態大有進益。",
              "effects": {
                "consciousness": 12,
                "threat": 14
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C117",
    "pool": "H",
    "era": "both",
    "category": "時間危機",
    "icon": "⏱️",
    "title": "時間管理局的抹殺令",
    "isCausal": true,
    "weight": 8,
    "requires": {
      "anyTags": [
        "#時間裂隙",
        "#時間沙漏"
      ]
    },
    "boostWhen": [
      {
        "when": {
          "anyTags": [
            "#時間沙漏"
          ]
        },
        "mult": 3.5
      }
    ],
    "nodes": {
      "start": {
        "text": "天空突然定格——連雨點都停喺半空！兩名身穿銀灰制服嘅「時間管理局」特工行出裂縫：「你已經造成過多時間悖論，依例執行存在抹殺。」",
        "choices": [
          {
            "id": "c117_accept",
            "label": "無奈接受抹殺，將一切歸零重啟",
            "tone": "danger",
            "outcome": {
              "text": "銀光閃過，整個時間軸瞬間歸平——但佢哋唔知，你早已記住晒呢一切。",
              "effects": {
                "addImprints": [
                  "time_looped"
                ],
                "ending": "E17"
              }
            }
          },
          {
            "id": "c117_fight",
            "label": "反殺特工，搶奪佢哋嘅時空梭！",
            "tone": "gold",
            "next": "n_fight"
          },
          {
            "id": "c117_convince",
            "label": "冷靜開口，指出抹殺你只會引來更大崩塌",
            "tone": "astral",
            "outcome": {
              "text": "特工查完數萬條模擬未來竟然真係收隊敬禮：「抱歉打擾，請繼續維持宇宙平衡。」",
              "effects": {
                "consciousness": 18,
                "power": 12,
                "karma": -12,
                "threat": 18,
                "addTags": [
                  "#高維視角"
                ]
              }
            }
          }
        ]
      },
      "n_fight": {
        "text": "特工嘅時間定身光束隨時射出，你要爭分奪秒——",
        "choices": [
          {
            "id": "c117_f_win",
            "label": "破開定格反奪時空梭！",
            "tone": "danger",
            "outcomeCheck": {
              "baseChance": 0.45,
              "stat": "power",
              "scale": 0.008,
              "bonuses": [
                {
                  "when": {
                    "anyTags": [
                      "#高維視角",
                      "#時間沙漏",
                      "#自由意志"
                    ]
                  },
                  "add": 0.25
                }
              ],
              "success": {
                "text": "時空梭到手！你順勢撥返十六年光陰並擺脫所有追蹤！",
                "effects": {
                  "ageDelta": -16,
                  "power": 18,
                  "threat": 6,
                  "addTags": [
                    "#時間沙漏"
                  ]
                }
              },
              "fail": {
                "text": "你被彈入隨機縫隙摔返荒原，消耗咗少少神智先穩住身體。",
                "effects": {
                  "consciousness": -16,
                  "threat": 16
                }
              }
            }
          },
          {
            "id": "c117_f_slip",
            "label": "丟棄沙漏分散佢哋注意力脫身",
            "tone": "neutral",
            "outcome": {
              "text": "特工回收沙漏後放過咗你，化險為夷。",
              "effects": {
                "removeTags": [
                  "#時間沙漏"
                ],
                "threat": -12
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C118",
    "pool": "H",
    "era": "both",
    "category": "星界議會",
    "icon": "✨",
    "title": "星界議會的召喚",
    "isCausal": true,
    "weight": 10,
    "requires": {
      "allTags": [
        "#星辰火種",
        "#高維視角"
      ]
    },
    "boostWhen": [
      {
        "when": {
          "allTags": [
            "#星辰火種",
            "#高維視角"
          ]
        },
        "mult": 4.8
      }
    ],
    "nodes": {
      "start": {
        "text": "只有同時擁有 微溫星光 與 高維視界 嘅存在先睇得見呢座懸浮於銀河之上嘅水晶議會。七位星界長老齊齊起立：「歡迎你，新晉觀測者。入嚟坐？」",
        "choices": [
          {
            "id": "c118_join",
            "label": "接受席位，成為星界觀測者",
            "tone": "astral",
            "next": "n_join"
          },
          {
            "id": "c118_kick",
            "label": "上前掀翻水晶長桌，轉身唔再回頭",
            "tone": "danger",
            "outcome": {
              "text": "七位長老目瞪口呆睇住你帥氣轉身離場！獲得 不羈意志、超強權能與《星海飛昇者》！",
              "effects": {
                "power": 24,
                "consciousness": 16,
                "addTags": [
                  "#自由意志"
                ],
                "setFlags": {
                  "astralCouncilVisited": true
                },
                "threat": 17
              }
            }
          },
          {
            "id": "c118_lib",
            "label": "唔要虛名，打包帶走成座星界圖書館！",
            "tone": "gold",
            "outcome": {
              "text": "海量宇宙知識盡入囊中，連帶壽元與意識一齊突破上限。",
              "effects": {
                "consciousness": 24,
                "power": 16,
                "setFlags": {
                  "astralCouncilVisited": true
                },
                "threat": 18
              }
            }
          }
        ]
      },
      "n_join": {
        "text": "長老問你：「留喺星界享受永恆俯瞰，定係帶住星火繼續遊歷凡間？」",
        "choices": [
          {
            "id": "c118_j_ascend",
            "label": "垂首接受長老加冕，徹底踏入星海",
            "tone": "astral",
            "outcome": {
              "text": "千萬顆恆星為你奏響和弦，你正式超越血肉成為高維星海守望者！",
              "effects": {
                "grantTitles": [
                  "T28"
                ],
                "ending": "E16"
              }
            },
            "requires": {
              "minRuns": 1,
              "minStep": 13
            }
          },
          {
            "id": "c118_j_roam",
            "label": "領取觀測者印記後返去繼續冒險",
            "tone": "good",
            "outcome": {
              "text": "從此唔單止視野高遠，仲隨時享受到星界護佑。",
              "effects": {
                "consciousness": 20,
                "karma": 16,
                "threat": 12,
                "setImmortal": "星界觀測者印記",
                "setFlags": {
                  "astralCouncilVisited": true
                }
              },
              "sound": "immortal"
            }
          }
        ]
      }
    }
  },
  {
    "id": "C119",
    "pool": "H",
    "era": "both",
    "category": "十世共鳴",
    "icon": "loop",
    "title": "輪迴井：十世意識共鳴",
    "isCausal": true,
    "weight": 11,
    "requires": {
      "minRuns": 10
    },
    "boostWhen": [
      {
        "when": {
          "minRuns": 10
        },
        "mult": 4.5
      }
    ],
    "nodes": {
      "start": {
        "text": "你行到一座望唔見底嘅古井邊，井水清澈得映出足足九個前世嘅自己！佢哋跨越生老病死與王權深淵，同時向你伸出手：「終於到第十世之外喇！」",
        "choices": [
          {
            "id": "c119_summon",
            "label": "召喚過去九世嘅自己並肩匯聚！",
            "tone": "gold",
            "next": "n_summon"
          },
          {
            "id": "c119_merge",
            "label": "令十世記憶徹底合一，喚醒極致本源",
            "tone": "astral",
            "outcome": {
              "text": "龐大經驗與智慧融為一體！你嘅狀態幾乎全線飛升，正式邁向真結局門檻。",
              "effects": {
                "consciousness": -14,
                "power": 18,
                "threat": -7,
                "ageDelta": 4,
                "inheritLastRunTag": true,
                "addTags": [
                  "#高維視角",
                  "#自由意志"
                ]
              }
            }
          },
          {
            "id": "c119_peace",
            "label": "溫柔放下十世沉重，歸於平靜前行",
            "tone": "good",
            "outcome": {
              "text": "井水歸於無波，你輕裝上陣享受當下每一段奇遇。",
              "effects": {
                "consciousness": 16,
                "power": -14,
                "karma": 21,
                "threat": -7,
                "removeOneNegativeTag": true
              }
            }
          }
        ]
      },
      "n_summon": {
        "text": "九位前世嘅聲音交疊響起：「仲有邊條路未行完？我哋幫你頂住！」",
        "choices": [
          {
            "id": "c119_s_imm",
            "label": "十世合力衝破歲月束縛！",
            "tone": "astral",
            "outcome": {
              "text": "無數世積累嘅意識火光匯聚一身——你以最強姿態踏入永生紀元！",
              "effects": {
                "consciousness": 22,
                "power": 22,
                "threat": 3,
                "setImmortal": "十世意識共鳴"
              },
              "sound": "immortal"
            }
          },
          {
            "id": "c119_s_book",
            "label": "與九位前世同時望向光幕深處嘅素白",
            "tone": "gold",
            "outcome": {
              "text": "你已準備好面對命運作者嘅最後一頁……",
              "effects": {
                "consciousness": 18,
                "queueCards": [
                  {
                    "cardId": "C120",
                    "delay": [
                      1,
                      3
                    ],
                    "priority": 180
                  }
                ],
                "power": -13
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C120",
    "pool": "H",
    "era": "both",
    "category": "終極真結局",
    "icon": "📖",
    "title": "造物主的空白書頁",
    "isCausal": true,
    "weight": 12,
    "requires": {
      "minEndings": 10
    },
    "boostWhen": [
      {
        "when": {
          "minEndings": 10,
          "minStep": 6
        },
        "mult": 4.5
      }
    ],
    "nodes": {
      "start": {
        "text": "周圍嘅山脈、酒館、惡魔與星海全部慢慢淡化成素白紙張。一位睇唔清面容嘅書寫者坐喺虛空書桌後，微笑住將一本翻開嘅空白書頁推過嚟：「你已經見證過十幾種終章。呢一頁，交俾你寫。」",
        "choices": [
          {
            "id": "c120_write",
            "label": "接過星光羽毛筆，寫下新世界法則！",
            "tone": "gold",
            "next": "n_write"
          },
          {
            "id": "c120_swap",
            "label": "笑住提出同造物主交換座位一陣",
            "tone": "astral",
            "outcome": {
              "text": "對方哈哈大笑讓開椅位：「坐得悶記得還番俾我。」你握住全知視野，成就極致奇蹟！",
              "effects": {
                "consciousness": 24,
                "power": 24,
                "karma": 20,
                "setImmortal": "造物主臨時席位",
                "addTags": [
                  "#高維視角",
                  "#自由意志"
                ],
                "threat": 16
              },
              "sound": "immortal"
            }
          },
          {
            "id": "c120_close",
            "label": "輕輕合上書本，繼續享受下一段未知",
            "tone": "good",
            "outcome": {
              "text": "「答案寫得太滿就唔好玩啦。」書寫者欣慰點頭，送你滿載祝福重返冒險。",
              "effects": {
                "consciousness": 17,
                "power": -14,
                "karma": 14,
                "threat": -8
              }
            }
          }
        ]
      },
      "n_write": {
        "text": "筆尖懸喺素白紙頁正上方，所有你曾經遇過嘅角色、王國、惡魔與星辰都在安靜等待你嘅第一句——",
        "choices": [
          {
            "id": "c120_w_true",
            "label": "「凡醒覺者，皆可自行落筆。」",
            "tone": "gold",
            "outcome": {
              "text": "金墨照亮無盡維度！書頁緩緩合上，終極真結局《法則締造者・無盡之主》正式達成！",
              "effects": {
                "ending": "E20"
              }
            }
          },
          {
            "id": "c120_w_dawn",
            "label": "「願每一個孤獨嘅旅人，總喺岔路見到光。」",
            "tone": "good",
            "outcome": {
              "text": "溫暖銀光化作新宇宙第一道黎明，終極真結局《法則締造者・無盡之主》正式達成！",
              "effects": {
                "karma": 30,
                "ending": "E20"
              }
            }
          }
        ]
      }
    }
  }
];

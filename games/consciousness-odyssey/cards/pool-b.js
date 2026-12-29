/* ==========================================================================
   卡池 B（C016–C030）：王權、城邦與權力暗湧
   ========================================================================== */

export const POOL_B = [
  {
    "id": "C016",
    "pool": "B",
    "era": "both",
    "category": "王權爭奪",
    "icon": "👑",
    "title": "失落王國的繼承戰",
    "weight": 12,
    "mutations": [
      {
        "when": {
          "originIds": [
            "exiled_throne"
          ]
        },
        "badge": "前世宿命：流亡王座",
        "text": "老國王駕崩未足三日，成座王城已經陷入暗湧。宮廷近衛隊長竟然一眼認出你眉宇間嘅舊王族血印，單膝跪喺門外低聲道：「殿下，流亡咁多年，終於等到你返嚟。貴族私下準備擁立你，同時地牢亦有人想趁亂推翻舊王朝。」"
      },
      {
        "when": {
          "allImprints": [
            "golden_king"
          ]
        },
        "badge": "前世賢王印記",
        "title": "石像下的王室密室",
        "appendText": "行到王城廣場，你腳步猛然停低——正中企住一座高聳入雲嘅黃金石像，嗰張面竟然同你前世一模一樣。底座刻住只有賢王自己先知道嘅密咒……",
        "addChoices": [
          {
            "id": "c16_statue_secret",
            "label": "輕聲念出王室密咒開啟地下秘室",
            "tone": "gold",
            "isHiddenUnlock": true,
            "outcome": {
              "text": "石像背後無聲裂開石梯，前世預先封存嘅聖物同護道秘藥仍然閃住微光！你一舉重掌威望。",
              "effects": {
                "consciousness": 16,
                "power": 14,
                "karma": 16,
                "threat": 16,
                "addTags": [
                  "#王權血脈",
                  "#破曉聖劍"
                ]
              }
            }
          }
        ]
      }
    ],
    "nodes": {
      "start": {
        "text": "老國王駕崩未足三日，成座王城陷入暗湧。你誤闖入半坍嘅舊王室祭壇，伸手扶起跌落塵埃嘅染血王冠一刻，舊王朝殘留嘅王權血脈竟與你嘅意識劇烈共鳴覺醒！驚愕嘅貴族紛紛望向金芒欲擁你上位，同時地牢亦有人想趁亂推翻舊王朝。",
        "choices": [
          {
            "id": "c16_accept",
            "label": "順應胸口共鳴，接過王冠坐上搖搖欲墜嘅王座",
            "tone": "gold",
            "next": "n_throne"
          },
          {
            "id": "c16_steal",
            "label": "唔要王位，趁亂潛入寶庫撈好處",
            "tone": "arcane",
            "next": "n_vault"
          },
          {
            "id": "c16_council",
            "label": "轉身支持平民建立共和議會",
            "tone": "good",
            "outcome": {
              "text": "你親自撕碎繼承書交予平民領袖，貴族氣到跳腳但全城百姓為你開路。王權線收起，善業大升。",
              "effects": {
                "karma": 22,
                "threat": 16,
                "consciousness": 18,
                "removeTags": [
                  "#王權血脈"
                ]
              }
            }
          }
        ]
      },
      "n_throne": {
        "text": "坐上冰冷王座第一朝，大臣已經吵到拆屋。你決定點樣穩住天下？",
        "choices": [
          {
            "id": "c16_relief",
            "label": "開倉賑災，以仁政收攏民心",
            "tone": "good",
            "outcome": {
              "text": "糧車開入貧民區嗰一刻，歡呼聲壓過貴族嘅冷笑。你知道往後公審時百姓一定企你嗰邊。",
              "effects": {
                "karma": 22,
                "power": 16,
                "threat": 9,
                "addTags": [
                  "#王權血脈"
                ],
                "queueCards": [
                  {
                    "cardId": "C093",
                    "delay": [
                      4,
                      7
                    ],
                    "priority": 128
                  }
                ]
              }
            }
          },
          {
            "id": "c16_purge",
            "label": "鐵腕清洗異己，以鮮血立威！",
            "tone": "danger",
            "outcome": {
              "text": "一夜之間三十幾個貴族人頭落地，朝堂瞬間鴉雀無聲——但暗地裡嘅恨意已經煲到滾。",
              "effects": {
                "power": 24,
                "karma": -24,
                "threat": 24,
                "addTags": [
                  "#王權血脈"
                ],
                "queueCards": [
                  {
                    "cardId": "C093",
                    "delay": [
                      3,
                      6
                    ],
                    "priority": 138
                  }
                ]
              }
            }
          },
          {
            "id": "c16_mole",
            "label": "凝望袖口微動，當朝點出暗藏嘅黑手",
            "tone": "astral",
            "requires": {
              "anyTags": [
                "#預知之眼"
              ]
            },
            "hiddenWhenLocked": true,
            "outcome": {
              "text": "你當朝點名宰相袖口藏住毒針，全場震驚！冇流多一滴無辜血就穩住大權。",
              "effects": {
                "power": 18,
                "karma": 14,
                "threat": 8,
                "addTags": [
                  "#王權血脈"
                ],
                "queueCards": [
                  {
                    "cardId": "C093",
                    "delay": [
                      4,
                      7
                    ],
                    "priority": 125
                  }
                ]
              }
            }
          }
        ]
      },
      "n_vault": {
        "text": "王室寶庫大門虛掩，你避開兩輪巡衛後睇到兩樣頂級寶物：",
        "choices": [
          {
            "id": "c16_v_sword",
            "label": "伸手握住供奉喺祭壇正中嘅長劍",
            "tone": "gold",
            "outcome": {
              "text": "劍身微光一閃就順手跟住你走，寶庫警報遲咗十秒先響。",
              "effects": {
                "power": 16,
                "threat": 14,
                "karma": -16,
                "addTags": [
                  "#破曉聖劍",
                  "#被通緝"
                ]
              }
            }
          },
          {
            "id": "c16_v_elixir",
            "label": "掃走皇家封存嘅延壽聖藥",
            "tone": "astral",
            "outcome": {
              "text": "一口飲落去，感覺身體輕盈咗十幾歲，雖然被王室通緝令掛上城門。",
              "effects": {
                "threat": 12,
                "karma": -14,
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
    "id": "C017",
    "pool": "B",
    "era": "both",
    "category": "宮廷權謀",
    "icon": "🍷",
    "title": "宮廷毒酒晚宴",
    "weight": 10,
    "nodes": {
      "start": {
        "text": "水晶吊燈晃住酒杯，宰相滿面春風咁舉杯向你敬酒。但酒液表面浮住一層極淡嘅紫虹——絕對係宮廷秘毒「笑裡斷腸」。",
        "choices": [
          {
            "id": "c17_force",
            "label": "冷笑住逼宰相即場試酒",
            "tone": "danger",
            "next": "n_force"
          },
          {
            "id": "c17_swap",
            "label": "借袖口掩護暗中換轉酒杯",
            "tone": "arcane",
            "outcome": {
              "text": "兩秒後宰相自己跪地抽搐，你鎮定叫御醫救駕。整場晚宴冇人夠膽再輕視你。",
              "effects": {
                "power": 16,
                "karma": -18,
                "threat": 8
              }
            }
          },
          {
            "id": "c17_expose",
            "label": "指尖微亮，當眾照出酒液裡嘅破綻",
            "tone": "astral",
            "requires": {
              "anyTags": [
                "#秘術感知",
                "#預知之眼"
              ]
            },
            "hiddenWhenLocked": true,
            "outcome": {
              "text": "一記靈光令酒液即場冒出黑煙，連隱藏喺侍衛入面嘅同謀都露咗餡。",
              "effects": {
                "consciousness": 14,
                "power": 18,
                "karma": 16,
                "threat": 14
              }
            }
          },
          {
            "id": "c17_feign",
            "label": "假裝飲完毒倒，引背後刺客現身",
            "tone": "neutral",
            "outcome": {
              "text": "等黑影撲過嚟補刀嗰陣你反手擒獲，問出唔少暗網情報，但戲演得太逼真傷咗少少氣血。",
              "effects": {
                "power": 12,
                "consciousness": -14,
                "threat": -6
              }
            }
          }
        ]
      },
      "n_force": {
        "text": "宰相臉色瞬間青晒，周圍賓客全部停低筷子。佢手震住，竟然想扯腰間信號彈——",
        "choices": [
          {
            "id": "c17_f_kill",
            "label": "搶先出手制服宰相，殺雞儆猴",
            "tone": "danger",
            "outcome": {
              "text": "刀光一閃收走主謀氣焰，朝中反對派嚇到成晚訓唔著。",
              "effects": {
                "power": 18,
                "karma": -16,
                "threat": 14
              }
            }
          },
          {
            "id": "c17_f_spare",
            "label": "只廢佢官職並公審交俾法庭",
            "tone": "good",
            "outcome": {
              "text": "依法處理令城邦百姓交口稱讚，殺機亦大幅回落。",
              "effects": {
                "power": -12,
                "karma": 13,
                "threat": -6
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C018",
    "pool": "B",
    "era": "both",
    "category": "城邦危機",
    "icon": "🌾",
    "title": "邊境饑荒與黃金稅",
    "weight": 10,
    "nodes": {
      "start": {
        "text": "連旱半年，邊境餓殍遍地，但首都嘅黃金稅仲係加緊。議會等你表態：呢筆錢同呢份民怨點樣收科？",
        "choices": [
          {
            "id": "c18_open",
            "label": "迫開國庫高價向南境買糧",
            "tone": "good",
            "outcome": {
              "text": "國庫空咗一半，但邊境萬千災民保住咗性命。未來若有公審，你條命硬淨好多。",
              "effects": {
                "karma": 22,
                "power": -14,
                "threat": -8
              }
            }
          },
          {
            "id": "c18_tax",
            "label": "強迫富商與貴族捐產賑災",
            "tone": "gold",
            "next": "n_tax"
          },
          {
            "id": "c18_war",
            "label": "向鄰國開戰搶糧轉移視線",
            "tone": "danger",
            "outcome": {
              "text": "短期搶到糧倉，但兩國死傷無數，民變與刺客好快同時搵上門。",
              "effects": {
                "power": 18,
                "karma": -24,
                "threat": 22,
                "queueCards": [
                  {
                    "cardId": "C093",
                    "delay": [
                      3,
                      6
                    ],
                    "priority": 120
                  }
                ]
              }
            }
          },
          {
            "id": "c18_ignore",
            "label": "置身事外，冷眼睇城邦自生自滅",
            "tone": "neutral",
            "outcome": {
              "text": "你冇沾上任何麻煩，但難民絕望嘅眼神一直喺意識角落閃動。",
              "effects": {
                "karma": -12,
                "consciousness": -14,
                "threat": 12
              }
            }
          }
        ]
      },
      "n_tax": {
        "text": "富商們抱成一團哭窮，甚至暗中買通城防軍向你施壓。",
        "choices": [
          {
            "id": "c18_t_hard",
            "label": "照抄家產，將一半糧倉直接分民",
            "tone": "danger",
            "outcome": {
              "text": "百姓拍爛手掌，但被抄家嘅商會已經重金喺暗巷貼出你個名。",
              "effects": {
                "karma": 16,
                "power": 12,
                "threat": 18
              }
            }
          },
          {
            "id": "c18_t_deal",
            "label": "開出免關稅條件換取佢哋主動捐糧",
            "tone": "gold",
            "outcome": {
              "text": "兩邊都有台階落，糧食順利抵達邊境。",
              "effects": {
                "karma": 18,
                "power": 14,
                "threat": 8
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C019",
    "pool": "B",
    "era": "both",
    "category": "暗湧反抗",
    "icon": "🕯️",
    "title": "地下反抗軍的秘密會面",
    "weight": 10,
    "nodes": {
      "start": {
        "text": "酒窖密門推開，十幾個眼神堅定嘅平民領袖圍住一張破爛地圖。佢哋認出你唔係普通過客，開門見山問你要企喺暴君定人民嗰邊。",
        "choices": [
          {
            "id": "c19_join",
            "label": "宣誓加入推翻暴君嘅行動",
            "tone": "good",
            "next": "n_join"
          },
          {
            "id": "c19_snitch",
            "label": "假意答應，轉頭向王室告密換爵位",
            "tone": "danger",
            "outcome": {
              "text": "爵位同賞金即刻落袋，但反抗軍血染地下道嘅慘景成為你夜夜難眠嘅夢魘。",
              "effects": {
                "power": 18,
                "karma": -24,
                "threat": 20,
                "consciousness": -16
              }
            }
          },
          {
            "id": "c19_double",
            "label": "做雙面間諜，兩邊收情報食兩家茶禮",
            "tone": "arcane",
            "outcome": {
              "text": "你踩住鋼線游走於黑與白之間，手頭握住晒王城最機密嘅調兵圖。",
              "effects": {
                "power": 14,
                "karma": -14,
                "threat": 12,
                "consciousness": 14
              }
            }
          }
        ]
      },
      "n_join": {
        "text": "反抗軍首領將行動分咗兩隊，等你揀任務：",
        "choices": [
          {
            "id": "c19_j_rescue",
            "label": "趁夜潛入地牢營救被囚學者",
            "tone": "good",
            "outcome": {
              "text": "成功帶走七位學者同禁書抄本，業力同意識都大有進帳。",
              "effects": {
                "karma": 18,
                "consciousness": 18,
                "threat": 16
              }
            }
          },
          {
            "id": "c19_j_blade",
            "label": "突襲兵工廠奪取軍械庫鑰匙",
            "tone": "gold",
            "outcome": {
              "text": "乾淨利落得手！反抗軍實力暴增，你嘅聲名亦喺地下傳開。",
              "effects": {
                "power": 14,
                "karma": 18,
                "threat": 12
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C020",
    "pool": "B",
    "era": "both",
    "category": "兵變危機",
    "icon": "🛡️",
    "title": "鐵面將軍的兵變邀請",
    "weight": 10,
    "nodes": {
      "start": {
        "text": "半夜三更，掌管三萬禁軍嘅鐵面將軍隻身嚟見你，解低頭盔拍喺枱面：「王室爛到透底，跟我聯手，天光之後成座城都換我哋話事。」",
        "choices": [
          {
            "id": "c20_ally",
            "label": "拍案聯手，連夜發動政變",
            "tone": "danger",
            "next": "n_ally"
          },
          {
            "id": "c20_trap",
            "label": "設下鴻門宴反殺將軍奪兵權",
            "tone": "gold",
            "outcome": {
              "text": "酒杯擲地為號，伏兵瞬間衝出！鐵面將軍倒下前不可思議咁望住你——而家兵符落咗入你手。",
              "effects": {
                "power": 24,
                "karma": -14,
                "threat": 16
              }
            }
          },
          {
            "id": "c20_report",
            "label": "暗中通知忠誠城防軍平叛",
            "tone": "good",
            "outcome": {
              "text": "兵變尚未開始就被化解於無形，城中免於一場腥風血雨。",
              "effects": {
                "power": -12,
                "karma": 14,
                "threat": -6
              }
            }
          }
        ]
      },
      "n_ally": {
        "text": "晨鐘未響，禁軍已經包圍皇宮。將軍回頭望你：「大門一破，我哋點樣處置舊王族？」",
        "choices": [
          {
            "id": "c20_a_spare",
            "label": "軟禁就好，留佢哋性命換平穩過渡",
            "tone": "good",
            "outcome": {
              "text": "流血減至最少，你掌握實權之餘亦保住幾分仁德名聲。",
              "effects": {
                "power": 16,
                "karma": 14,
                "threat": 16,
                "addTags": [
                  "#王權血脈"
                ]
              }
            }
          },
          {
            "id": "c20_a_all",
            "label": "斬草除根，徹底改朝換代",
            "tone": "danger",
            "outcome": {
              "text": "宮廷血流成河，你坐上新秩序高處，同時背負起全城暗湧嘅仇恨。",
              "effects": {
                "power": 24,
                "karma": -24,
                "threat": 24,
                "addTags": [
                  "#王權血脈"
                ]
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C021",
    "pool": "B",
    "era": "both",
    "category": "前世審判",
    "icon": "⚖️",
    "title": "共和議會的公開審判",
    "weight": 7,
    "requires": {
      "anyTags": [
        "#王權血脈"
      ],
      "anyImprints": [
        "tyrant_overthrown"
      ]
    },
    "boostWhen": [
      {
        "when": {
          "allImprints": [
            "tyrant_overthrown"
          ],
          "allTags": [
            "#王權血脈"
          ]
        },
        "mult": 5.5
      }
    ],
    "mutations": [
      {
        "when": {
          "allImprints": [
            "tyrant_overthrown"
          ]
        },
        "badge": "前世暴君印記",
        "appendText": "議長拎住一疊泛黃史書敲槌：「你身上嘅血脈令成座城邦諗起上一個暴君！今日議會唔係審佢，係審你會唔會重演惡夢！」"
      }
    ],
    "nodes": {
      "start": {
        "text": "廣場塞滿舉住火把嘅市民，共和議會嘅鐵鍊扣實你雙手。臺上法官冷聲宣讀：「王權殘黨，你仲有咩最後辯解？」",
        "choices": [
          {
            "id": "c21_repent",
            "label": "坦然認錯並發誓永不復辟求寬恕",
            "tone": "good",
            "next": "n_repent"
          },
          {
            "id": "c21_defy",
            "label": "冷笑宣告王權回歸，震撼全場",
            "tone": "danger",
            "outcomeCheck": {
              "baseChance": 0.4,
              "stat": "power",
              "scale": 0.008,
              "success": {
                "text": "你爆發嘅氣勢嚇窒晒全場議會兵衛！舊部下趁勢突入救走你，共和議會反而陷入內亂。",
                "effects": {
                  "power": 18,
                  "karma": -18,
                  "threat": 22
                }
              },
              "fail": {
                "text": "刀斧齊下，市民嘅怒火徹底吞噬咗最後一縷王室孤魂……",
                "effects": {
                  "ending": "E04"
                }
              }
            }
          },
          {
            "id": "c21_shadow",
            "label": "吹響暗哨叫 暗巷故人 劫法場！",
            "tone": "arcane",
            "requires": {
              "allTags": [
                "#影之盟友"
              ]
            },
            "hiddenWhenLocked": true,
            "outcome": {
              "text": "滿場煙霧彈轟然爆開！暗影刺客將你從斷頭台邊緣拉走，順手塞多份假通關文牒俾你。",
              "effects": {
                "consciousness": 12,
                "power": -14,
                "threat": -6,
                "removeTags": [
                  "#被通緝"
                ]
              }
            }
          }
        ]
      },
      "n_repent": {
        "text": "民眾吵足十分鐘，議會最後要求你用一項代價換取無罪釋放：",
        "choices": [
          {
            "id": "c21_r_strip",
            "label": "當眾折斷舊王室徽章，換取自由身",
            "tone": "good",
            "outcome": {
              "text": "你喺萬眾見證下折斷王徽。殺機散盡，從此以凡人之身重新上路。",
              "effects": {
                "karma": 20,
                "threat": -14,
                "removeTags": [
                  "#王權血脈",
                  "#被通緝"
                ],
                "power": -12
              }
            }
          },
          {
            "id": "c21_r_exile",
            "label": "卸下過盛鋒芒，換一條離開王城嘅退路",
            "tone": "neutral",
            "outcome": {
              "text": "你被護送出境，留得青山在，總有重返嘅一日。",
              "effects": {
                "power": -14,
                "threat": -10,
                "karma": 14
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C022",
    "pool": "B",
    "era": "both",
    "category": "王室秘辛",
    "icon": "🧬",
    "title": "王室煉金地下室",
    "weight": 9,
    "nodes": {
      "start": {
        "text": "推開先王書房暗門，底下一間秘密煉金室散發出刺鼻硫磺味。石床刻滿換身陣圖，玻璃瓶入面泡住唔少詭異延壽秘藥。",
        "choices": [
          {
            "id": "c22_ritual",
            "label": "冒險啟動先王留低嘅換身儀式",
            "tone": "danger",
            "next": "n_ritual"
          },
          {
            "id": "c22_destroy",
            "label": "覺得太邪門，徹底銷毀禁忌實驗",
            "tone": "good",
            "outcome": {
              "text": "陣圖喺藍火中崩解，好似釋放咗幾十條被囚禁嘅舊靈魂，整個人瞬間清明好多。",
              "effects": {
                "consciousness": 16,
                "power": -14,
                "karma": 16,
                "threat": -6
              }
            }
          },
          {
            "id": "c22_take",
            "label": "靜雞雞拎走架上啲秘藥",
            "tone": "gold",
            "fateFlip": {
              "title": "王室秘藥架・三瓶盲試",
              "subtitle": "灰塵蓋住三瓶無標籤藥液——飲中返春金露、溫補秘劑，定係陰毒反噬？",
              "outcomes": {
                "great": {
                  "label": "大吉奇遇",
                  "headline": "返春金露・壽元大增",
                  "text": "淡金藥液順喉化作溫熱暖流，壽元根基大增，連神智都透亮咗幾分，只係驚動咗宮廷內侍。",
                  "effects": {
                    "consciousness": 14,
                    "karma": -14,
                    "threat": 14,
                    "incMetaCounter": "mysteryPotionsDrunk"
                  },
                  "sound": "immortal"
                },
                "mid": {
                  "label": "中等收穫",
                  "headline": "溫補秘劑・微添歲月",
                  "text": "你挑中一瓶穩陣嘅淡金補藥，雖帶幾分陳舊氣味，仍令壽元上限靜靜推遠。",
                  "effects": {
                    "karma": -14,
                    "threat": 12,
                    "incMetaCounter": "mysteryPotionsDrunk"
                  }
                },
                "peril": {
                  "label": "驚險代價",
                  "headline": "腐壞試劑・陰毒反噬",
                  "text": "入口苦到嘔！藥力早已變質，令你頭暈目眩兼傷及壽元根基，慌忙逃離地下室。",
                  "effects": {
                    "consciousness": -12,
                    "maxAgeDelta": -4,
                    "threat": 18,
                    "incMetaCounter": "mysteryPotionsDrunk"
                  },
                  "sound": "demon"
                }
              }
            }
          }
        ]
      },
      "n_ritual": {
        "text": "陣法轟鳴啟動！你要將自己嘅意識強行灌入新軀體，但陣眼出現咗輕微裂縫：",
        "choices": [
          {
            "id": "c22_rit_push",
            "label": "頂住撕裂痛楚強行完成！",
            "tone": "astral",
            "outcome": {
              "text": "新軀體仲後生得嚇人！雖然意識受損咗一大截，但逆天換身令你重返青春並大幅拉長壽元根基！",
              "effects": {
                "ageDelta": -22,
                "consciousness": -16,
                "power": 18,
                "karma": -18,
                "threat": 14
              }
            }
          },
          {
            "id": "c22_rit_abort",
            "label": "及時拔走核心寶石中止儀式",
            "tone": "neutral",
            "outcome": {
              "text": "避過走火入魔，順手賺咗枚蘊含龐大能量嘅煉金晶核。",
              "effects": {
                "power": 12,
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
    "id": "C023",
    "pool": "B",
    "era": "both",
    "category": "聯姻暗殺",
    "icon": "💍",
    "title": "鄰國公主的政治聯姻",
    "weight": 9,
    "nodes": {
      "start": {
        "text": "鄰國送嚟和平條約兼一門聯姻——蒙住紅紗嘅公主溫柔行禮，但佢行路嘅腳步輕得離譜，好似受過頂尖暗殺訓練。",
        "choices": [
          {
            "id": "c23_accept",
            "label": "順水推舟接受聯姻",
            "tone": "gold",
            "next": "n_accept"
          },
          {
            "id": "c23_eye",
            "label": "搶先望穿紅紗之下嗰道寒光",
            "tone": "astral",
            "requires": {
              "anyTags": [
                "#預知之眼"
              ]
            },
            "hiddenWhenLocked": true,
            "outcome": {
              "text": "紅紗掀開，原來真公主早已被調包！你反手擒下死士，鄰國嚇到即刻雙倍賠償和平金。",
              "effects": {
                "consciousness": 14,
                "power": 12,
                "karma": 16,
                "threat": 14
              }
            }
          },
          {
            "id": "c23_refuse",
            "label": "冷面拒絕聯姻，當眾挑釁鄰國",
            "tone": "danger",
            "outcome": {
              "text": "使臣拂袖而去，邊境好快緊張起嚟，但冇人再有機會貼身捅你一刀。",
              "effects": {
                "power": 18,
                "threat": 16,
                "karma": -14
              }
            }
          }
        ]
      },
      "n_accept": {
        "text": "新婚當晚燭火突然熄滅，床頭一抹寒光直劈你眉心！",
        "choices": [
          {
            "id": "c23_a_fight",
            "label": "翻身格擋反制對方",
            "tone": "danger",
            "outcome": {
              "text": "你鎖住對方手腕問出主使者姓名，對方見事敗反而欣賞你嘅身手，選擇暫時效力於你。",
              "effects": {
                "power": 12,
                "threat": -6,
                "addTags": [
                  "#影之盟友"
                ],
                "consciousness": -16
              }
            }
          },
          {
            "id": "c23_a_talk",
            "label": "唔出手，笑問佢：「你都係被迫嚟嘅？」",
            "tone": "good",
            "outcome": {
              "text": "匕首喺咽喉前停住三秒，刺客終於嘆氣收刀。從此暗影裡多咗一位替你通風報信嘅故人。",
              "effects": {
                "consciousness": 14,
                "power": -14,
                "karma": 18,
                "threat": -6,
                "addTags": [
                  "#影之盟友"
                ]
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C024",
    "pool": "B",
    "era": "both",
    "category": "暗巷交鋒",
    "icon": "🌧️",
    "title": "雨夜暗巷的懸賞令",
    "weight": 11,
    "mutations": [
      {
        "when": {
          "allImprints": [
            "betrayed_shadow"
          ]
        },
        "badge": "叛徒印記",
        "appendText": "暗巷頂端嘅黑衣刺客緩緩扯下面罩，雙眼冒出冰冷殺意：「我認得你個靈魂味……前世出賣公會換賞金，今日冇得傾價！」",
        "removeChoiceIds": [
          "c24_bribe"
        ]
      }
    ],
    "nodes": {
      "start": {
        "text": "傾盆大雨打濕青石板，三個黑衣刺客封死晒前後巷口。帶頭嗰個抖開一張濕漉漉嘅懸賞令：「有人出重金買你隻意識，你揀體面少少定痛少少？」",
        "choices": [
          {
            "id": "c24_fight",
            "label": "拔兵刃正面硬撼殺出去！",
            "tone": "danger",
            "next": "n_fight"
          },
          {
            "id": "c24_bribe",
            "label": "出雙倍籌碼反收買佢哋倒戈",
            "tone": "gold",
            "outcome": {
              "text": "刺客唔係講感情嘅職業，見錢眼開即刻收刀，仲順手送咗份暗巷通行牌俾你。",
              "effects": {
                "power": -12,
                "threat": -10,
                "karma": -12,
                "addTags": [
                  "#影之盟友"
                ]
              }
            }
          },
          {
            "id": "c24_hide_ally",
            "label": "反而掩護旁邊受傷逃走嘅另一名刺客",
            "tone": "good",
            "outcome": {
              "text": "追兵退去後，受傷刺客丟低一枚黑銀徽章：「暗影公會欠你一條命。」",
              "effects": {
                "karma": 18,
                "threat": -6,
                "addTags": [
                  "#影之盟友"
                ],
                "power": -13
              }
            }
          }
        ]
      },
      "n_fight": {
        "text": "雨幕中刀影交錯，轉眼已經倒下兩個刺客，最後一個企喺屋簷準備丟毒煙——",
        "choices": [
          {
            "id": "c24_f_finish",
            "label": "乘勝追擊斬殺滅口",
            "tone": "danger",
            "outcome": {
              "text": "乾淨俐落解決晒，但殺氣同通緝度難免再升一截。",
              "effects": {
                "power": 16,
                "karma": -12,
                "threat": 14
              }
            }
          },
          {
            "id": "c24_f_spare",
            "label": "放走佢並托話叫僱主縮手",
            "tone": "neutral",
            "outcome": {
              "text": "震懾力滿分，連懸賞令背後嗰個貴族都靜咗幾個月。",
              "effects": {
                "power": 18,
                "karma": -12,
                "threat": -6,
                "consciousness": -15
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C025",
    "pool": "B",
    "era": "both",
    "category": "商會陰謀",
    "icon": "🪙",
    "title": "黃金商會的壟斷陰謀",
    "weight": 9,
    "nodes": {
      "start": {
        "text": "黃金商會暗中控制咗成座王城八成藥材同糧食，執事笑瞇瞇遞過一份合夥協議：「簽咗名，大家一齊發達，平民貴啲咪捱吓囉。」",
        "choices": [
          {
            "id": "c25_join",
            "label": "合謀分紅，齊齊搵快錢",
            "tone": "danger",
            "outcome": {
              "text": "荷包即刻脹爆，勢力大增，但你喺民間嘅名聲同殺機亦同時惡化。",
              "effects": {
                "power": 16,
                "karma": -22,
                "threat": 16
              }
            }
          },
          {
            "id": "c25_expose",
            "label": "秘密收集帳簿曝光佢哋勾結黑市",
            "tone": "good",
            "next": "n_expose"
          },
          {
            "id": "c25_seize",
            "label": "帶兵強硬充公商會倉庫",
            "tone": "gold",
            "outcome": {
              "text": "藥糧全數派發平民，商會總部氣到發誓要你還債，但聲望飆升。",
              "effects": {
                "karma": 18,
                "power": 12,
                "threat": 18
              }
            }
          }
        ]
      },
      "n_expose": {
        "text": "鐵證到手！你要直接交俾王室邸報，定係喺市集廣場貼滿揭密告示？",
        "choices": [
          {
            "id": "c25_e_press",
            "label": "貼滿廣場，等全城自己公審",
            "tone": "good",
            "outcome": {
              "text": "輿論排山倒海，黃金商會一日內崩盤，百姓讚你為無名義士。",
              "effects": {
                "consciousness": 12,
                "power": -14,
                "karma": 18,
                "threat": -6
              }
            }
          },
          {
            "id": "c25_e_blackmail",
            "label": "先私下勒索商會交出保命錢同通道",
            "tone": "arcane",
            "outcome": {
              "text": "佢哋乖乖吐出半數資產仲幫你抹走風險。",
              "effects": {
                "power": 12,
                "threat": -8,
                "karma": -14,
                "consciousness": -15
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C026",
    "pool": "B",
    "era": "both",
    "category": "競技場暴動",
    "icon": "⛓️",
    "title": "競技場奴隸起義",
    "weight": 10,
    "nodes": {
      "start": {
        "text": "鬥獸場閘門突然炸開，過百名戴住斷裂鎖鏈嘅奴隸衝向貴族包廂！亂軍中央，有個眼神冷靜嘅神秘劍士被五個衛兵死死圍住。",
        "choices": [
          {
            "id": "c26_lead",
            "label": "帶頭暴動，推翻競技場高台",
            "tone": "danger",
            "outcome": {
              "text": "怒吼震穿成座競技場，奴隸獲得自由，但王國治安官已經將你列上黑名單。",
              "effects": {
                "karma": 18,
                "power": 14,
                "threat": 22,
                "addTags": [
                  "#被通緝"
                ]
              }
            }
          },
          {
            "id": "c26_nobles",
            "label": "幫貴族鎮壓起義換取重賞",
            "tone": "danger",
            "outcome": {
              "text": "你協助衛兵平息騷亂，換嚟貴族圈嘅信任與資源，但業力急劇跌落。",
              "effects": {
                "power": 16,
                "karma": -24,
                "threat": 14
              }
            }
          },
          {
            "id": "c26_save_swordsman",
            "label": "趁亂救走被圍困嘅神秘劍士",
            "tone": "good",
            "next": "n_save"
          }
        ]
      },
      "n_save": {
        "text": "你割斷劍士手腳鐵鏈，佢抹去面上血跡：「我欠你一條命。唔使問我名，你遇到生死難關時自然會見到我。」",
        "choices": [
          {
            "id": "c26_s_bond",
            "label": "贈送佢披風，叫佢安心逃生",
            "tone": "good",
            "outcome": {
              "text": "劍士頭也不回消失於屋頂之間。呢份雪中送炭嘅情誼已經寫入命運。",
              "effects": {
                "karma": 16,
                "threat": 12,
                "queueCards": [
                  {
                    "cardId": "C099",
                    "delay": [
                      4,
                      7
                    ],
                    "priority": 135
                  }
                ]
              }
            }
          },
          {
            "id": "c26_s_teach",
            "label": "臨走請佢留一招保命劍式",
            "tone": "gold",
            "outcome": {
              "text": "佢喺地上劃出三條簡潔劍痕就走人，你即刻領悟精髓。",
              "effects": {
                "power": 12,
                "karma": 18,
                "queueCards": [
                  {
                    "cardId": "C099",
                    "delay": [
                      4,
                      7
                    ],
                    "priority": 130
                  }
                ],
                "threat": 17
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C027",
    "pool": "B",
    "era": "both",
    "category": "圍城死戰",
    "icon": "🐎",
    "title": "城牆外的黑死騎士團",
    "weight": 9,
    "nodes": {
      "start": {
        "text": "地平線湧出一片漆黑鐵潮——黑死騎士團將城門圍到水洩不通。騎士長舉起長矛高叫：「交出三千金或者搵個敢死嘅出嚟單挑！」",
        "choices": [
          {
            "id": "c27_duel",
            "label": "親自開小門出城單挑騎士長",
            "tone": "gold",
            "next": "n_duel"
          },
          {
            "id": "c27_oil",
            "label": "叫城民倒火油，死守城牆三日",
            "tone": "neutral",
            "outcome": {
              "text": "沖天火牆燒退咗第一輪衝鋒，援軍第三日終於趕到。成座城對你敬佩不已。",
              "effects": {
                "karma": 14,
                "power": 18,
                "consciousness": -14,
                "threat": -6
              }
            }
          },
          {
            "id": "c27_pay",
            "label": "開門獻金買平安",
            "tone": "danger",
            "outcome": {
              "text": "騎士團滿載而歸，城邦雖然免於屠殺，但啲人望住你嘅眼神少咗好多信任。",
              "effects": {
                "power": -12,
                "karma": -14,
                "threat": -8
              }
            }
          }
        ]
      },
      "n_duel": {
        "text": "黑甲騎士長策馬衝鋒，地面震動得連城牆瓦片都跌落嚟！",
        "choices": [
          {
            "id": "c27_d_power",
            "label": "正面硬撼劈開重甲",
            "tone": "danger",
            "outcomeCheck": {
              "baseChance": 0.45,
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
                "text": "一記重擊劈裂黑死騎士長頭盔！佢驚恐勒馬退軍，全城歡聲雷動。",
                "effects": {
                  "power": 16,
                  "karma": 12,
                  "threat": 14
                }
              },
              "fail": {
                "text": "你被長槍震飛落護城河邊，雖然撿回條命，但傷勢令你元氣大傷。",
                "effects": {
                  "consciousness": -12,
                  "maxAgeDelta": -5,
                  "threat": 12
                }
              }
            }
          },
          {
            "id": "c27_d_wit",
            "label": "借地形誘佢衝入泥沼陷坑",
            "tone": "astral",
            "outcome": {
              "text": "戰馬深陷爛泥，騎士長無奈舉白旗撤軍——有時用腦平過用劍。",
              "effects": {
                "consciousness": 14,
                "power": -12,
                "karma": 18,
                "threat": -6
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C028",
    "pool": "B",
    "era": "both",
    "category": "勒索謎局",
    "icon": "🕰️",
    "title": "鐘樓上的匿名勒索信",
    "weight": 9,
    "nodes": {
      "start": {
        "text": "你嘅房門縫被人塞入一封蠟封黑信：「今晚子時上鐘樓，唔帶夠秘密同金幣，成座王城就會知道你其實唔屬於呢個時代。」",
        "choices": [
          {
            "id": "c28_go",
            "label": "隻身赴約，反殺敲詐者",
            "tone": "danger",
            "next": "n_go"
          },
          {
            "id": "c28_pay",
            "label": "息事寧人，俾錢封佢把口",
            "tone": "neutral",
            "outcome": {
              "text": "對方數完錢爽快撕毀證據，暫時風平浪靜，但你總擔心佢遲早會再返嚟。",
              "effects": {
                "power": -16,
                "threat": -6
              }
            }
          },
          {
            "id": "c28_ally",
            "label": "將信塞進暗巷磚縫，等故人查明來意",
            "tone": "arcane",
            "requires": {
              "allTags": [
                "#影之盟友"
              ]
            },
            "hiddenWhenLocked": true,
            "outcome": {
              "text": "暗影公會半晚就查出原來係某個小貴族自作聰明。第二日佢自己登門跪低道歉兼封嘴。",
              "effects": {
                "consciousness": 12,
                "power": -14,
                "threat": -8
              }
            }
          }
        ]
      },
      "n_go": {
        "text": "鐘樓頂風勁吹，黑袍人背向你企喺巨鐘邊。就喺你手摸到武器嗰刻，鐘聲突然「噹——」咁震響！",
        "choices": [
          {
            "id": "c28_g_strike",
            "label": "趁鐘聲掩蓋閃電出手",
            "tone": "danger",
            "outcome": {
              "text": "黑袍人完全冇防備被你制伏，搜出成疊針對你嘅情報，全部當場燒毀。",
              "effects": {
                "power": 14,
                "threat": -10,
                "karma": -16,
                "consciousness": -15
              }
            }
          },
          {
            "id": "c28_g_recruit",
            "label": "拆穿佢後反向招攬做情報線人",
            "tone": "astral",
            "outcome": {
              "text": "佢驚訝於你嘅膽色同眼力，答應以後暗中為你打聽風聲。",
              "effects": {
                "consciousness": 16,
                "threat": 12,
                "addTags": [
                  "#影之盟友"
                ]
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C029",
    "pool": "B",
    "era": "both",
    "category": "身分奇謀",
    "icon": "🎭",
    "title": "假國王與真血脈",
    "weight": 9,
    "mutations": [
      {
        "when": {
          "originIds": [
            "exiled_throne"
          ]
        },
        "badge": "前世宿命：流亡王座",
        "text": "你喺偏僻酒館撞見一個著住假王袍吹水呃飲呃食嘅青年，佢竟然同你生得九成九相似。門口老內侍一眼認出你手腕上嘅真正王族胎記，驚到差啲跌爛酒壺——仲引咗幾個殺手喺暗處偷望。"
      }
    ],
    "nodes": {
      "start": {
        "text": "你喺偏僻酒館撞見一個同自己生得九成九相似嘅青年，佢正著住假王袍吹水呃飲呃食——仲要引咗幾個殺手喺門口偷望。",
        "choices": [
          {
            "id": "c29_blood",
            "label": "拉佢去神殿公開滴血驗親",
            "tone": "good",
            "next": "n_blood"
          },
          {
            "id": "c29_kill",
            "label": "暗中買兇靜靜解決呢個冒牌貨",
            "tone": "danger",
            "outcome": {
              "text": "第二日無人再見過嗰個青年。秘密保住，但手裡沾上咗唔光彩嘅血。",
              "effects": {
                "karma": -18,
                "threat": -6,
                "power": 16,
                "consciousness": -12
              }
            }
          },
          {
            "id": "c29_decoy",
            "label": "開出重價，叫佢著起你件外袍坐喺台前",
            "tone": "arcane",
            "outcome": {
              "text": "青年雙眼發光咁答應，從此你多咗個 假王替身——下一次致命刺殺，佢會代你頂包。",
              "effects": {
                "karma": -18,
                "threat": -6,
                "addTags": [
                  "#假國王替死鬼"
                ],
                "consciousness": -13
              }
            }
          }
        ]
      },
      "n_blood": {
        "text": "神殿祭司驗證血脈之後驚呼出聲——原來佢係先王流落民間嘅私生子！",
        "choices": [
          {
            "id": "c29_b_share",
            "label": "分佢一份安穩爵位，化敵為友",
            "tone": "good",
            "outcome": {
              "text": "青年感激涕零，從此做你忠實擋箭牌兼兄弟。",
              "effects": {
                "karma": 16,
                "threat": -8,
                "addTags": [
                  "#假國王替死鬼"
                ],
                "consciousness": -15
              }
            }
          },
          {
            "id": "c29_b_claim",
            "label": "聲明唯有自己先係正統繼承人",
            "tone": "gold",
            "outcome": {
              "text": "眾臣認同你嘅威望，但民間對呢場戲始終議紛紛。",
              "effects": {
                "power": 14,
                "karma": 12,
                "addTags": [
                  "#王權血脈"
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
    "id": "C030",
    "pool": "B",
    "era": "both",
    "category": "海域霸權",
    "icon": "🏴‍☠️",
    "title": "翡翠港的海盜自治領",
    "weight": 10,
    "nodes": {
      "start": {
        "text": "翡翠港碼頭成百艘黑帆船搖曳住燈籠，海盜王拍住朗姆酒桶笑到震：「嚟到我地頭，想跟海軍清剿我，定係跟我結拜食四海？」",
        "choices": [
          {
            "id": "c30_brother",
            "label": "干杯結拜，融入海盜自治領",
            "tone": "gold",
            "next": "n_brother"
          },
          {
            "id": "c30_navy",
            "label": "暗中配合皇家海軍突襲港灣",
            "tone": "good",
            "outcome": {
              "text": "火砲照亮翡翠灣，你立下大功洗白咗唔少舊帳，但海盜餘黨記恨咗你。",
              "effects": {
                "power": 16,
                "karma": 16,
                "threat": 14
              }
            }
          },
          {
            "id": "c30_gamble",
            "label": "同海盜王賭一把！贏走佢艘旗艦",
            "tone": "astral",
            "fateFlip": {
              "title": "翡翠港旗艦賭局・三選一",
              "subtitle": "黑帆酒桶上扣住三張賭桌底牌——贏走旗艦鑰匙、險撈門路，定係慘輸受罰？",
              "outcomes": {
                "great": {
                  "label": "大吉奇遇",
                  "headline": "旗艦易主・黑帆盟約",
                  "text": "骰盅掀開一刻海盜王拍爛張枱！佢豪爽交出旗艦鑰匙同黑帆盟約，從此迷霧海域任你橫行，你亦覺醒咗賭桌膽色。",
                  "effects": {
                    "power": 14,
                    "consciousness": 14,
                    "threat": 12,
                    "addTags": [
                      "#海盜盟約",
                      "#命運賭徒"
                    ]
                  },
                  "sound": "immortal"
                },
                "mid": {
                  "label": "中等收穫",
                  "headline": "險勝一局・鬼才水手",
                  "text": "雖未贏走旗艦，但你憑冷靜賭技贏得水手敬重同門路，並覺醒賭桌直覺。",
                  "effects": {
                    "power": 16,
                    "consciousness": -12,
                    "karma": 12,
                    "addTags": [
                      "#命運賭徒"
                    ]
                  }
                },
                "peril": {
                  "label": "驚險代價",
                  "headline": "慘輸籌碼・暗流戒備",
                  "text": "輸咗一局被罰扛足半日貨，荷包與精神受損，仲被碼頭耳目記住你張面。",
                  "effects": {
                    "consciousness": -16,
                    "power": -12,
                    "threat": 18
                  },
                  "sound": "demon"
                }
              }
            }
          }
        ]
      },
      "n_brother": {
        "text": "海盜王遞嚟兩把交錯彎刀：「結拜之後，我哋去搶腐敗貴族嘅稅船，定去探索傳說中嘅迷霧幽靈船？」",
        "choices": [
          {
            "id": "c30_b_tax",
            "label": "劫富濟貧搶腐敗稅船",
            "tone": "gold",
            "outcome": {
              "text": "銀幣分俾沿岸漁民，全港高呼你個名，獲得黑帆盟約。",
              "effects": {
                "karma": 16,
                "power": 18,
                "threat": 16,
                "addTags": [
                  "#海盜盟約"
                ]
              }
            }
          },
          {
            "id": "c30_b_ghost",
            "label": "直航迷霧深處搵幽靈船！",
            "tone": "astral",
            "outcome": {
              "text": "舵手打起寒顫轉帆，迷霧裡已經隱約傳來鐘聲……",
              "effects": {
                "consciousness": 12,
                "addTags": [
                  "#海盜盟約"
                ],
                "queueCards": [
                  {
                    "cardId": "C052",
                    "delay": [
                      2,
                      4
                    ],
                    "priority": 132
                  }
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

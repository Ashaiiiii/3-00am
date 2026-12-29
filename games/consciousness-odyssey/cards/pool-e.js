/* ==========================================================================
   卡池 E（C061–C075）：審判庭、教會與光明暗影
   ========================================================================== */

export const POOL_E = [
  {
    "id": "C061",
    "pool": "E",
    "era": "both",
    "category": "審判危機",
    "icon": "⛪",
    "title": "白塔審判庭的傳喚",
    "weight": 11,
    "mutations": [
      {
        "when": {
          "originIds": [
            "abyss_gambler"
          ]
        },
        "badge": "深淵氣味・審判敵視",
        "appendText": "領隊聖騎士一聞到你身上濃烈嘅深淵賭坊硫磺味，面色瞬間陰沉，手已經按喺劍柄上：「深淵賭徒！審判庭正愁搵你唔到！」"
      },
      {
        "when": {
          "requireFlag": "loneWolf"
        },
        "badge": "荒原孤狼",
        "removeChoiceIds": [
          "c61_authority"
        ]
      }
    ],
    "nodes": {
      "start": {
        "text": "十二名白甲聖騎士將客棧前後門鎖到密不透風，領隊宣讀羊皮傳票：「你身上散發出唔合常理嘅時間與異界氣息，即刻跟我們上白塔接受審查！」",
        "choices": [
          {
            "id": "c61_breakout",
            "label": "硬打突圍，衝出白塔包圍網！",
            "tone": "danger",
            "outcome": {
              "text": "你硬撼聖騎士衝入夜色，威名震動全城，但白塔即刻將你列為頭號 白塔異端。",
              "effects": {
                "power": 16,
                "karma": -18,
                "threat": 24,
                "addTags": [
                  "#白塔公敵"
                ],
                "queueCards": [
                  {
                    "cardId": "C094",
                    "delay": [
                      3,
                      6
                    ],
                    "priority": 144
                  }
                ]
              }
            }
          },
          {
            "id": "c61_shadow",
            "label": "輕扣手指發出暗號，靜待紫煙湧起",
            "tone": "arcane",
            "requires": {
              "allTags": [
                "#影之盟友"
              ]
            },
            "hiddenWhenLocked": true,
            "outcome": {
              "text": "刺耳哨聲劃破夜空，紫煙瞬間淹沒成條街！聖騎士連你衣角都掂唔到。",
              "effects": {
                "consciousness": 12,
                "power": -14,
                "threat": -6
              }
            }
          },
          {
            "id": "c61_comply",
            "label": "假意順從，趁機潛入白塔地底",
            "tone": "astral",
            "next": "n_dungeon"
          },
          {
            "id": "c61_authority",
            "label": "緩緩亮出身上信物，等聖騎士自己退開",
            "tone": "gold",
            "requires": {
              "anyTags": [
                "#王權血脈",
                "#破曉聖劍",
                "#聖劍覺醒"
              ]
            },
            "hiddenWhenLocked": true,
            "outcome": {
              "text": "騎士長見到你手中信物瞬間雙膝半跪！呢份氣場足以令整座白塔收斂三分。",
              "effects": {
                "power": 18,
                "karma": 16,
                "threat": 14,
                "removeTags": [
                  "#白塔公敵"
                ]
              }
            }
          }
        ]
      },
      "n_dungeon": {
        "text": "趁獄卒交班，你潛入白塔最底層，竟然見到一個羽翼折斷、被銀鏈鎖住嘅真天使！佢微弱望向你：「放我走，或者……偷我一滴血都好。」",
        "choices": [
          {
            "id": "c61_free_angel",
            "label": "斬斷銀鏈放走被囚天使！",
            "tone": "good",
            "outcome": {
              "text": "聖光沖破地牢石頂！天使含笑贈你一簇 微溫星光 後化光遠去，白塔大震但你問心無愧。",
              "effects": {
                "karma": 24,
                "consciousness": 16,
                "threat": 14,
                "addTags": [
                  "#星辰火種",
                  "#白塔公敵"
                ],
                "queueCards": [
                  {
                    "cardId": "C094",
                    "delay": [
                      4,
                      7
                    ],
                    "priority": 138
                  }
                ]
              }
            }
          },
          {
            "id": "c61_steal_blood",
            "label": "俯身以小瓶悄悄接住一滴發光聖血",
            "tone": "danger",
            "outcome": {
              "text": "聖血暖透經脈，壽元上限暴漲，但你內心總覺得對唔住嗰雙絕望嘅眼。",
              "effects": {
                "karma": -18,
                "threat": 16
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C062",
    "pool": "E",
    "era": "both",
    "category": "教會秘聞",
    "icon": "🕯️",
    "title": "聖光大教堂的告解室",
    "weight": 9,
    "nodes": {
      "start": {
        "text": "彩色玻璃灑下安靜紅藍光影，木格告解室裡面散發出舊香燭味。突然，隔板另一面傳來大主教壓低聲線嘅密談——佢竟然喺度同惡魔核對帳目！",
        "choices": [
          {
            "id": "c62_confess",
            "label": "忽略異響，誠心坦白今世罪孽",
            "tone": "good",
            "outcome": {
              "text": "靜坐片刻後心頭重擔輕咗唔少，業力明顯回升。",
              "effects": {
                "consciousness": 14,
                "power": -14,
                "karma": 16,
                "threat": -6
              }
            }
          },
          {
            "id": "c62_eavesdrop",
            "label": "屏住呼吸偷聽大主教嘅黑幕！",
            "tone": "gold",
            "next": "n_listen"
          },
          {
            "id": "c62_water",
            "label": "趁冇人注意，順手偷兩瓶聖水",
            "tone": "neutral",
            "outcome": {
              "text": "聖水清涼安神，關鍵時刻用得著。",
              "effects": {
                "consciousness": 16,
                "karma": -12,
                "power": -14
              }
            }
          }
        ]
      },
      "n_listen": {
        "text": "你聽足整段交易——白塔暗中放過惡魔收債，換取教堂財庫翻倍！你要點處理呢份鐵證？",
        "choices": [
          {
            "id": "c62_l_keep",
            "label": "屏息記低整段密談，靜靜退回陰影",
            "tone": "arcane",
            "outcome": {
              "text": "手握大主教死穴，日後就算上白塔大審判都可以反將一軍！",
              "effects": {
                "power": 18,
                "threat": -6,
                "addTags": [
                  "#教會黑幕"
                ],
                "consciousness": -16
              }
            }
          },
          {
            "id": "c62_l_expose",
            "label": "當眾揭穿大主教，為受騙信徒討公道",
            "tone": "good",
            "outcome": {
              "text": "教堂即刻爆出醜聞風暴！你贏盡百姓掌聲，亦徹底得罪審判庭高層。",
              "effects": {
                "karma": 22,
                "threat": 16,
                "addTags": [
                  "#教會黑幕",
                  "#白塔公敵"
                ]
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C063",
    "pool": "E",
    "era": "both",
    "category": "騎士決鬥",
    "icon": "⚔️",
    "title": "墮落聖騎士的決鬥",
    "weight": 9,
    "nodes": {
      "start": {
        "text": "廢棄修道院廣場上，一位鎧甲裂滿黑紋嘅聖騎士拔劍指住你：「光明治唔好人心，唯有斬盡所有唔安分嘅靈魂先至算安寧！」",
        "choices": [
          {
            "id": "c63_duel",
            "label": "堂堂正正拔刃接戰",
            "tone": "gold",
            "next": "n_duel"
          },
          {
            "id": "c63_awaken",
            "label": "唔動武，用言語喚醒佢嘅舊日良知",
            "tone": "good",
            "outcomeCheck": {
              "baseChance": 0.48,
              "stat": "karma",
              "scale": 0.006,
              "bonuses": [
                {
                  "when": {
                    "anyTags": [
                      "#星辰火種",
                      "#破曉聖劍"
                    ]
                  },
                  "add": 0.24
                }
              ],
              "success": {
                "text": "劍尖垂地，鐵面騎士泣不成聲。佢解下徽章發誓護你一路平安。",
                "effects": {
                  "consciousness": 14,
                  "power": 16,
                  "karma": 17,
                  "threat": 14
                }
              },
              "fail": {
                "text": "對方心魔太深唔聽勸，你硬吃一記橫掃先拉開距離。",
                "effects": {
                  "consciousness": -18,
                  "threat": 14
                }
              }
            }
          },
          {
            "id": "c63_sneak",
            "label": "趁佢念誓詞嗰秒暗算偷襲",
            "tone": "danger",
            "outcome": {
              "text": "勝之不武但相當有效，墮落騎士倒地一刻交出咗把精煉武器。",
              "effects": {
                "power": 18,
                "karma": -18,
                "threat": 16
              }
            }
          }
        ]
      },
      "n_duel": {
        "text": "黑光與劍風撕裂石柱，佢最後一記重劈已經壓到頭頂！",
        "choices": [
          {
            "id": "c63_d_counter",
            "label": "穩住呼吸尋隙反擊",
            "tone": "gold",
            "outcome": {
              "text": "一記清脆撞擊震斷佢黑劍！對方釋懷倒下，留下一縷清醒。",
              "effects": {
                "consciousness": 12,
                "power": 12,
                "karma": 16,
                "threat": 16
              }
            }
          },
          {
            "id": "c63_d_spare",
            "label": "打飛武器但留佢一條生路",
            "tone": "good",
            "outcome": {
              "text": "騎士默默收起碎甲轉身離開，往後少咗一位強敵多咗一份敬重。",
              "effects": {
                "power": -12,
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
    "id": "C064",
    "pool": "E",
    "era": "both",
    "category": "暗影試煉",
    "icon": "🗡️",
    "title": "暗影公會的入會考驗",
    "weight": 10,
    "nodes": {
      "start": {
        "text": "地窖蠟燭搖晃，暗影公會長老拋低一把無光匕首：「要入我哋門或者借暗巷通道，就去城北處理嗰個貪官——要殺、要偷信，抑或你有膽去報官？」",
        "choices": [
          {
            "id": "c64_kill",
            "label": "乾淨利落暗殺貪官完成考驗",
            "tone": "danger",
            "outcome": {
              "text": "一夜之後城北少咗條吸血蟲。公會認同你嘅手段，奉你為 暗巷故人。",
              "effects": {
                "power": 16,
                "karma": -12,
                "threat": 18,
                "addTags": [
                  "#影之盟友"
                ]
              }
            }
          },
          {
            "id": "c64_steal",
            "label": "唔殺人，改偷佢暗鐵匣入面嘅貪污密函",
            "tone": "arcane",
            "next": "n_steal"
          },
          {
            "id": "c64_betray",
            "label": "轉身向衛兵舉報暗影公會換取賞金",
            "tone": "danger",
            "outcome": {
              "text": "衛兵端咗成個分舵，你袋滿黃金並清減通緝——但暗影公會永遠銘記住你背叛嘅靈魂味道！",
              "effects": {
                "power": 14,
                "karma": -16,
                "threat": -11,
                "removeTags": [
                  "#影之盟友"
                ],
                "addImprints": [
                  "betrayed_shadow"
                ]
              }
            }
          }
        ]
      },
      "n_steal": {
        "text": "密函到手！佢裡面同時寫住王室高官收賄名單——",
        "choices": [
          {
            "id": "c64_st_guild",
            "label": "將密函交返暗影公會交差",
            "tone": "gold",
            "outcome": {
              "text": "長老讚你聰明又穩陣，即刻將 暗巷故人 徽章放喺你掌心。",
              "effects": {
                "power": 18,
                "karma": 14,
                "addTags": [
                  "#影之盟友"
                ],
                "threat": 17
              }
            }
          },
          {
            "id": "c64_st_court",
            "label": "連夜拓抄幾份撒上廣場令貪官倒台",
            "tone": "good",
            "outcome": {
              "text": "貪官翌日落馬，百姓大讚，連暗影公會都覺得你玩得漂亮。",
              "effects": {
                "karma": 20,
                "threat": -6,
                "addTags": [
                  "#影之盟友"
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
    "id": "C065",
    "pool": "E",
    "era": "both",
    "category": "聖杯試煉",
    "icon": "🏆",
    "title": "聖杯泉的真偽考驗",
    "weight": 9,
    "nodes": {
      "start": {
        "text": "石殿清泉旁邊整齊排開三隻杯：破舊木杯、鑲滿紅寶石嘅金杯、耀眼奪目嘅鑽石杯。牌匾刻住：『真杯藏壽，假杯藏灰。』",
        "choices": [
          {
            "id": "c65_wood",
            "label": "揀最樸素嘅破舊木杯飲泉",
            "tone": "good",
            "outcome": {
              "text": "清甜甘冽嘅泉水順喉而下，身體年輕咗十歲！最真嘅嘢往往最唔起眼。",
              "effects": {
                "consciousness": 14,
                "karma": 14,
                "power": -15
              }
            }
          },
          {
            "id": "c65_gold",
            "label": "貪靚揀鑲滿紅寶石嘅金杯",
            "tone": "danger",
            "outcome": {
              "text": "泉水一掂金杯即變作苦灰！好在反應快只飲咗半口，折咗少少精神。",
              "effects": {
                "consciousness": -12,
                "karma": -14,
                "maxAgeDelta": -3
              }
            }
          },
          {
            "id": "c65_diamond",
            "label": "揀鑽石杯測試佢嘅力量",
            "tone": "arcane",
            "next": "n_diamond"
          },
          {
            "id": "c65_hands",
            "label": "唔揀杯，直接徒手捧水飲！",
            "tone": "astral",
            "outcome": {
              "text": "泉神忍唔住笑出聲：「咁聰明又唔貪心！」賜予你雙倍清明與祝福。",
              "effects": {
                "consciousness": 18,
                "karma": 16,
                "addTags": [
                  "#自由意志"
                ],
                "threat": 14
              }
            }
          }
        ]
      },
      "n_diamond": {
        "text": "鑽石杯裝住嘅泉水不停折射出你貪慾嘅畫面，飲定唔飲？",
        "choices": [
          {
            "id": "c65_d_pour",
            "label": "倒返落池底，唔受外物誘惑",
            "tone": "good",
            "outcome": {
              "text": "水波安靜，你憑克制贏得清淨與業力。",
              "effects": {
                "consciousness": 12,
                "karma": 12,
                "power": -14
              }
            }
          },
          {
            "id": "c65_d_drink",
            "label": "照飲一口硬試運氣",
            "tone": "danger",
            "fateFlip": {
              "title": "聖杯泉・盲飲試命",
              "subtitle": "鑽石杯倒映出三張聖泉命運牌——飲落去究竟係真露、狂力定係灰燼詛咒？",
              "outcomes": {
                "great": {
                  "label": "大吉奇遇",
                  "headline": "真泉澄心・壽元大增",
                  "text": "刺眼芒光散去之後化作甘甜清露！你竟飲中真正藏壽嘅那一滴，身心俱澄澈。",
                  "effects": {
                    "consciousness": 18,
                    "power": -12,
                    "karma": 14,
                    "threat": -6
                  },
                  "sound": "immortal"
                },
                "mid": {
                  "label": "中等收穫",
                  "headline": "烈光淬體・微損清淨",
                  "text": "泉水灼熱如酒，幫你逼出潛藏權能，代價係眼底殘留幾分浮躁同貪意。",
                  "effects": {
                    "power": 18,
                    "consciousness": -12,
                    "karma": -12
                  }
                },
                "peril": {
                  "label": "驚險代價",
                  "headline": "假杯化灰・歲月枯蝕",
                  "text": "入口竟似滾燙灰燼！光陰如沙漏瀉落，意識海亦被貪念幻象刮出裂痕。",
                  "effects": {
                    "ageDelta": 12,
                    "consciousness": -14,
                    "karma": -16
                  },
                  "sound": "demon"
                }
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C066",
    "pool": "E",
    "era": "both",
    "category": "廣場危機",
    "icon": "🔥",
    "title": "獵巫者的火刑廣場",
    "weight": 10,
    "nodes": {
      "start": {
        "text": "烈日下嘅廣場人山人海，一個被綁喺柴堆上嘅銀髮少女女巫高喊住佢只係用草藥救過村莊。獵巫隊長已經舉高火把準備點火！",
        "choices": [
          {
            "id": "c66_rush",
            "label": "衝上高台斬繩救出女巫！",
            "tone": "good",
            "next": "n_rush"
          },
          {
            "id": "c66_rain",
            "label": "暗中用秘術／水法淋熄火堆製造混亂",
            "tone": "arcane",
            "outcome": {
              "text": "突如其來嘅暴雨澆熄咗所有火把，少女趁亂逃脫，臨走回望咗你一眼！",
              "effects": {
                "karma": 18,
                "consciousness": 14,
                "threat": 16,
                "queueCards": [
                  {
                    "cardId": "C100",
                    "delay": [
                      3,
                      6
                    ],
                    "priority": 140
                  }
                ]
              }
            }
          },
          {
            "id": "c66_watch",
            "label": "冷眼旁觀，唔插手教會事務",
            "tone": "neutral",
            "outcome": {
              "text": "黑煙升起嗰陣，周圍百姓好快就散場搵食。你保持咗安全，但心裡彷彿涼咗一截。",
              "effects": {
                "karma": -18,
                "consciousness": -16,
                "threat": -6
              }
            }
          }
        ]
      },
      "n_rush": {
        "text": "你搶上木台割開麻繩，但十幾個長矛兵已經圍住出口——",
        "choices": [
          {
            "id": "c66_r_flee",
            "label": "拖住女巫殺出小巷逃生",
            "tone": "good",
            "outcome": {
              "text": "佢氣喘吁吁塞過一片月桂葉：「月圓之夜，我一定會搵返你報恩！」",
              "effects": {
                "karma": 24,
                "threat": 14,
                "power": 14,
                "queueCards": [
                  {
                    "cardId": "C100",
                    "delay": [
                      3,
                      6
                    ],
                    "priority": 148
                  }
                ]
              }
            }
          },
          {
            "id": "c66_r_scare",
            "label": "冷喝鎮懾全場，警告獵巫者收手",
            "tone": "gold",
            "outcome": {
              "text": "殺氣同正氣並發，隊長竟然驚到退開一步！你護住女巫大搖大擺行出廣場。",
              "effects": {
                "karma": 22,
                "power": 12,
                "threat": 16,
                "queueCards": [
                  {
                    "cardId": "C100",
                    "delay": [
                      3,
                      6
                    ],
                    "priority": 144
                  }
                ]
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C067",
    "pool": "E",
    "era": "both",
    "category": "最高聖座",
    "icon": "✝️",
    "title": "教皇的秘密召見",
    "weight": 9,
    "nodes": {
      "start": {
        "text": "金色長廊盡頭，年邁嘅教皇揮退左右侍衛，眼神異常清醒咁望住你：「世人信神，其實只係需要有人幫佢哋頂住黑夜。你肯受封聖徒、借禁書庫，定想拆穿我哋？」",
        "choices": [
          {
            "id": "c67_saint",
            "label": "接受秘密授勳為「無名聖徒」",
            "tone": "gold",
            "requires": {
              "notFlag": "loneWolf"
            },
            "hiddenWhenLocked": true,
            "outcome": {
              "text": "白塔監視瞬間撤除，業力同威望同步上升。",
              "effects": {
                "power": 16,
                "karma": 14,
                "threat": 14,
                "removeTags": [
                  "#白塔公敵"
                ]
              }
            }
          },
          {
            "id": "c67_expose",
            "label": "當面揭穿教會暗中勾結惡魔！",
            "tone": "danger",
            "next": "n_expose"
          },
          {
            "id": "c67_library",
            "label": "只請求一夜自由借閱白塔禁書庫",
            "tone": "astral",
            "outcome": {
              "text": "一夜讀遍數百年星界與時間孤本，受益匪淺。",
              "effects": {
                "consciousness": 14,
                "power": 16,
                "addTags": [
                  "#秘術感知",
                  "#時間裂隙"
                ],
                "threat": 14
              }
            }
          }
        ]
      },
      "n_expose": {
        "text": "教皇苦笑住靠返椅背：「你終於查到啦……咁你想公諸於世定用佢換大權？」",
        "choices": [
          {
            "id": "c67_e_public",
            "label": "公諸於世，推翻虛偽神權",
            "tone": "good",
            "outcome": {
              "text": "信徒信仰重塑，你獲得 聖座密證 鐵證與極高業力，但白塔死士必將追殺。",
              "effects": {
                "karma": 24,
                "threat": 22,
                "addTags": [
                  "#教會黑幕",
                  "#白塔公敵"
                ]
              }
            }
          },
          {
            "id": "c67_e_deal",
            "label": "向教皇索取一道護身密令",
            "tone": "arcane",
            "outcome": {
              "text": "教皇簽下密令抹清通緝，你手握 聖座密證 籌碼。",
              "effects": {
                "threat": -14,
                "power": 12,
                "addTags": [
                  "#教會黑幕"
                ],
                "removeTags": [
                  "#被通緝",
                  "#白塔公敵"
                ],
                "consciousness": -14
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C068",
    "pool": "E",
    "era": "both",
    "category": "戰爭風雲",
    "icon": "🚩",
    "title": "十字軍的遠征徵召",
    "weight": 9,
    "nodes": {
      "start": {
        "text": "號角吹徹雲霄，教會向東境異族發動遠征。徵兵官見你身手不凡即刻遞上銀盾：「立功封爵、向異族通風報信，定留喺後方發戰爭財？」",
        "choices": [
          {
            "id": "c68_join",
            "label": "披甲加入遠征軍立下戰功",
            "tone": "gold",
            "requires": {
              "notFlag": "loneWolf"
            },
            "hiddenWhenLocked": true,
            "next": "n_join"
          },
          {
            "id": "c68_warn",
            "label": "暗中向東境異族通風報信免卻屠殺",
            "tone": "good",
            "outcome": {
              "text": "異族提前撤入山谷避過伏擊，族長贈予你古老祝福同延壽草藥。",
              "effects": {
                "karma": 22,
                "threat": 18
              }
            }
          },
          {
            "id": "c68_profit",
            "label": "留喺後方低買高賣軍糧發戰爭財",
            "tone": "danger",
            "outcome": {
              "text": "資源暴增，但業力大跌，連士兵都背後咒你。",
              "effects": {
                "power": 18,
                "karma": -22,
                "threat": 14
              }
            }
          }
        ]
      },
      "n_join": {
        "text": "前線城破在即，將領竟然下令無差別洗劫平民區！",
        "choices": [
          {
            "id": "c68_j_defy",
            "label": "抗命護住平民撤離戰火",
            "tone": "good",
            "outcome": {
              "text": "雖然冇封爵，但你贏得生靈感激同極高善業。",
              "effects": {
                "karma": 24,
                "consciousness": 18,
                "threat": 16
              }
            }
          },
          {
            "id": "c68_j_obey",
            "label": "執行軍令完成遠征戰績",
            "tone": "danger",
            "outcome": {
              "text": "權能與軍權暴漲，代價係內心染上難以洗去嘅鐵血陰影。",
              "effects": {
                "power": 22,
                "karma": -24,
                "threat": 12,
                "consciousness": -16
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C069",
    "pool": "E",
    "era": "both",
    "category": "心靈審判",
    "icon": "⚖️",
    "title": "盲眼審判官的天平",
    "weight": 9,
    "mutations": [
      {
        "when": {
          "originIds": [
            "abyss_gambler"
          ]
        },
        "badge": "深淵氣味・審判敵視",
        "appendText": "盲眼審判官嗅到你指尖殘留嘅深淵骨骰氣息，天平未擺上去已經劇烈傾斜：「帶著深淵濁氣嘅賭徒，你嘅清白唔止值三句說話！」"
      }
    ],
    "nodes": {
      "start": {
        "text": "高坐鐵椅上嘅盲眼審判官敲響銅尺：「唔好講廢話，呢座心靈天平只量真偽。你要老實接受測謊清通緝、強行干擾佢，定係直接斬斷佢？」",
        "choices": [
          {
            "id": "c69_truth",
            "label": "坦然接受心靈測謊",
            "tone": "good",
            "next": "n_truth"
          },
          {
            "id": "c69_jam",
            "label": "閉目凝神，以靜念輕輕撥動銅盤氣流",
            "tone": "astral",
            "outcomeCheck": {
              "baseChance": 0.46,
              "stat": "consciousness",
              "scale": 0.008,
              "success": {
                "text": "天平無聲傾斜向「絕對清白」！審判官驚嘆住撤銷你所有罪狀。",
                "effects": {
                  "threat": 12,
                  "consciousness": 16,
                  "removeTags": [
                    "#被通緝",
                    "#白塔公敵"
                  ]
                }
              },
              "fail": {
                "text": "天平反彈出一聲刺耳鐘響，審判官冷笑加強戒備。",
                "effects": {
                  "consciousness": -18,
                  "threat": 14
                }
              }
            }
          },
          {
            "id": "c69_cut",
            "label": "一劍斬斷天平宣告不受任何審判！",
            "tone": "danger",
            "outcome": {
              "text": "全場震動！你獲得絕對霸氣，同時正式成為 白塔異端。",
              "effects": {
                "power": 18,
                "threat": 22,
                "addTags": [
                  "#白塔公敵",
                  "#自由意志"
                ]
              }
            }
          }
        ]
      },
      "n_truth": {
        "text": "天平左盤浮現你所有善舉，右盤浮現所有罪過，審判官等住落鎚——",
        "choices": [
          {
            "id": "c69_t_face",
            "label": "唔躲唔避，直面自己一生所為",
            "tone": "good",
            "outcome": {
              "text": "無論好壞，坦蕩嘅靈魂贏得尊重。殺機大幅減少，意識平穩。",
              "effects": {
                "consciousness": 14,
                "threat": 12,
                "removeTags": [
                  "#被通緝"
                ]
              }
            }
          },
          {
            "id": "c69_t_plea",
            "label": "強調所有惡行皆為求存",
            "tone": "neutral",
            "outcome": {
              "text": "審判官沉默片刻，改判觀察釋放。",
              "effects": {
                "threat": -7,
                "karma": 12,
                "power": -16
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C070",
    "pool": "E",
    "era": "both",
    "category": "幽冥禁術",
    "icon": "💀",
    "title": "地下墓穴的亡靈法師",
    "weight": 9,
    "nodes": {
      "start": {
        "text": "陰冷墓穴之中，瘦削嘅亡靈法師守住副冰棺低泣：「我唔係想統治世界，只係想令佢再開一次眼……你幫我、消滅我，定只係想偷學靈魂轉移？」",
        "choices": [
          {
            "id": "c70_help",
            "label": "幫佢完成復活摯愛嘅最後一步",
            "tone": "arcane",
            "next": "n_help"
          },
          {
            "id": "c70_church",
            "label": "替教會淨化墓穴消滅亡靈法師",
            "tone": "good",
            "outcome": {
              "text": "墓穴重歸安寧，教會大大降低對你嘅猜疑，業力上升。",
              "effects": {
                "power": -12,
                "karma": 14,
                "threat": -6,
                "removeTags": [
                  "#白塔公敵"
                ]
              }
            }
          },
          {
            "id": "c70_steal",
            "label": "偷偷記熟佢檯面嘅「靈魂轉移保命術」",
            "tone": "astral",
            "outcome": {
              "text": "多咗一套緊急保命意識抽離法，未來遇到絕境多咗條退路。",
              "effects": {
                "consciousness": 18,
                "power": 18,
                "karma": -16,
                "threat": 14
              }
            }
          }
        ]
      },
      "n_help": {
        "text": "法陣亮起柔白微光，佢摯愛嘅殘魂睜開眼微笑咗兩秒：「放手啦……」",
        "choices": [
          {
            "id": "c70_h_release",
            "label": "勸法師溫柔送佢安息",
            "tone": "good",
            "outcome": {
              "text": "亡靈法師哭住謝你，臨離開前贈予你 黑鐵渡牌 作為答謝。",
              "effects": {
                "karma": 22,
                "consciousness": 14,
                "addTags": [
                  "#冥界通行證"
                ],
                "threat": 14
              }
            }
          },
          {
            "id": "c70_h_force",
            "label": "強行鎖住靈魂強續陽壽",
            "tone": "danger",
            "outcome": {
              "text": "逆天而行換嚟強大死靈學識，代價係陰氣纏身。",
              "effects": {
                "power": 18,
                "karma": -18,
                "consciousness": -18,
                "threat": 12
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C071",
    "pool": "E",
    "era": "both",
    "category": "護送聖途",
    "icon": "✨",
    "title": "聖女的最後遺願",
    "weight": 9,
    "nodes": {
      "start": {
        "text": "氣息微弱嘅聖女靠喺古樹邊，將一枚發光白徽塞入你掌心：「唔好再俾教會擺布我……幫我行埋去聖山腳下，好唔好？」",
        "choices": [
          {
            "id": "c71_escort",
            "label": "一路護送佢登上聖山之巔",
            "tone": "good",
            "next": "n_escort"
          },
          {
            "id": "c71_free",
            "label": "喺半路徹底幫佢打破教會精神枷鎖",
            "tone": "astral",
            "outcome": {
              "text": "少女重獲真正自由，臨別前留低一份 微溫星光 同 不羈意志 祝福。",
              "effects": {
                "karma": 24,
                "consciousness": 14,
                "addTags": [
                  "#星辰火種",
                  "#自由意志"
                ],
                "threat": 14
              }
            }
          },
          {
            "id": "c71_steal",
            "label": "搶走聖徽獨自離開",
            "tone": "danger",
            "outcome": {
              "text": "你搶走蘊含聖力嘅徽章，力量上升但良心同業力一齊沉入谷底。",
              "effects": {
                "power": 16,
                "karma": -24,
                "threat": 16
              }
            }
          }
        ]
      },
      "n_escort": {
        "text": "聖山風雪呼嘯，你哋終於睇見雲端之上的黎明！聖女微笑閉目：",
        "choices": [
          {
            "id": "c71_e_spark",
            "label": "雙手接住佢臨別留低嘅微溫光團",
            "tone": "astral",
            "outcome": {
              "text": "一團永不冷卻嘅聖潔火光落入胸口，成為未來登神與破暗嘅關鍵！",
              "effects": {
                "karma": 24,
                "consciousness": 16,
                "addTags": [
                  "#星辰火種"
                ],
                "power": -15
              }
            }
          },
          {
            "id": "c71_e_burial",
            "label": "喺山巔默默安葬佢並守夜至天明",
            "tone": "good",
            "outcome": {
              "text": "日出金光掃過雪地，你感覺整個人生都被溫柔祝福過。",
              "effects": {
                "consciousness": 12,
                "power": -14,
                "karma": 22,
                "threat": -6
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C072",
    "pool": "E",
    "era": "both",
    "category": "情報黑市",
    "icon": "🪶",
    "title": "黑鴉情報販子",
    "weight": 9,
    "nodes": {
      "start": {
        "text": "枯樹枝停滿黑鴉，戴鳥嘴面具嘅情報販子沙啞一笑：「我手上什麼秘密都有——殺永生者嘅情報、惡魔弱點，甚至你邊個仇家今晚訓唔著。」",
        "choices": [
          {
            "id": "c72_godslayer",
            "label": "重金買入「點樣應付弒神者」情報",
            "tone": "astral",
            "outcome": {
              "text": "你摸透咗白銀長矛嘅運作規律！未來即使面對永生大敵亦多一分底氣。",
              "effects": {
                "consciousness": 14,
                "power": 16,
                "threat": 14,
                "addTags": [
                  "#預知之眼"
                ]
              }
            }
          },
          {
            "id": "c72_demon",
            "label": "買入惡魔討債系統嘅後門弱點",
            "tone": "gold",
            "outcome": {
              "text": "手中多咗一份 深淵舊識 秘卷，討債人見到都要忌你三分！",
              "effects": {
                "consciousness": 14,
                "power": 16,
                "addTags": [
                  "#深淵內線"
                ],
                "threat": 18
              }
            }
          },
          {
            "id": "c72_trade",
            "label": "用自己一條前世秘密同佢交換",
            "tone": "arcane",
            "next": "n_trade"
          }
        ]
      },
      "n_trade": {
        "text": "黑鴉販子聽到呆咗：「原來你已經走過 {totalRuns} 次……佢值一個頂級情報！」",
        "choices": [
          {
            "id": "c72_tr_rift",
            "label": "索取最近嘅時間裂隙座標",
            "tone": "astral",
            "outcome": {
              "text": "一份精確坐標飛入手中，隨時可直入裂隙探索。",
              "effects": {
                "addTags": [
                  "#時間裂隙"
                ],
                "consciousness": 18,
                "threat": 14
              }
            }
          },
          {
            "id": "c72_tr_safe",
            "label": "託佢將畫像與名冊悄悄抹去",
            "tone": "good",
            "outcome": {
              "text": "翌日清晨所有黑市耳目同時將你改列「查無此人」。",
              "effects": {
                "threat": -14,
                "removeTags": [
                  "#被通緝"
                ],
                "consciousness": -14
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C073",
    "pool": "E",
    "era": "both",
    "category": "陣營抉擇",
    "icon": "🛡️",
    "title": "騎士團的叛逃者",
    "weight": 9,
    "nodes": {
      "start": {
        "text": "斷臂嘅前聖殿副隊長躲喺你屋簷下，呼吸急促：「騎士團高層逼我屠村，我拒令叛逃。收留我，我用條命幫你擋刀！」",
        "choices": [
          {
            "id": "c73_hire",
            "label": "二話不說收留佢做貼身護衛",
            "tone": "good",
            "next": "n_hire"
          },
          {
            "id": "c73_turnin",
            "label": "綁起佢交返騎士團換取重金與平安",
            "tone": "danger",
            "outcome": {
              "text": "通緝危機即刻解除，但副隊長嗰雙心死嘅眼好耐都揮之不去。",
              "effects": {
                "threat": -12,
                "power": 18,
                "karma": -22,
                "consciousness": -14
              }
            }
          },
          {
            "id": "c73_rob",
            "label": "幫佢反搶前上司私藏嘅贓物",
            "tone": "gold",
            "outcome": {
              "text": "你哋兩個大賺一筆又出咗口烏氣，代價係引來通緝注意。",
              "effects": {
                "power": 16,
                "karma": -14,
                "threat": 14
              }
            }
          }
        ]
      },
      "n_hire": {
        "text": "佢果然忠心耿耿，幾日之間就幫你化解咗兩場暗巷盯梢。",
        "choices": [
          {
            "id": "c73_h_guard",
            "label": "留佢喺身邊壓低刺殺風險",
            "tone": "good",
            "outcome": {
              "text": "有頂尖護衛在旁，殺機急降，整個人安穩晒！",
              "effects": {
                "power": -12,
                "karma": 18,
                "threat": 18
              }
            }
          },
          {
            "id": "c73_h_train",
            "label": "叫佢傳授騎士團嘅核心防禦劍法",
            "tone": "gold",
            "outcome": {
              "text": "實力穩健提升，臨別前仲彼此交換咗江湖信物。",
              "effects": {
                "power": 12,
                "karma": 16,
                "threat": 14
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C074",
    "pool": "E",
    "era": "both",
    "category": "哲學碑林",
    "icon": "⚖️",
    "title": "光明與暗影的邊界碑",
    "weight": 9,
    "nodes": {
      "start": {
        "text": "一座被劈成黑白兩半嘅古石碑矗立喺山脊分水嶺。企左邊溫暖刺眼，企右邊漆黑沸騰，而石縫正中剛好可以容下你雙腳。",
        "choices": [
          {
            "id": "c74_light",
            "label": "踏上光明側，堅守善業之路",
            "tone": "good",
            "outcome": {
              "text": "和煦聖光洗滌心胸，業力暴漲，殺機緩緩退去。",
              "effects": {
                "consciousness": 12,
                "power": -14,
                "karma": 21,
                "threat": -6
              }
            }
          },
          {
            "id": "c74_shadow",
            "label": "踏上漆黑石側，感受沸騰力量湧動",
            "tone": "danger",
            "outcome": {
              "text": "沸騰黑焰湧入雙掌，破壞力猛升，代價係光明勢力戒備起來。",
              "effects": {
                "power": 24,
                "karma": -22,
                "threat": 12
              }
            }
          },
          {
            "id": "c74_middle",
            "label": "穩穩企喺黑白交界正中央",
            "tone": "astral",
            "next": "n_middle"
          }
        ]
      },
      "n_middle": {
        "text": "黑白兩氣喺你體內交織成太極般嘅星紋，一個問題響徹心底：「你行到最後，想成為點樣嘅意識？」",
        "choices": [
          {
            "id": "c74_m_free",
            "label": "「唔屬光亦唔屬暗，只屬我自己。」",
            "tone": "astral",
            "outcome": {
              "text": "意識瞬間拔高到極致通透，獲得 不羈意志！",
              "effects": {
                "consciousness": 20,
                "addTags": [
                  "#自由意志"
                ],
                "threat": 14
              }
            }
          },
          {
            "id": "c74_m_watch",
            "label": "「我要企喺更高處睇清楚呢盤棋。」",
            "tone": "arcane",
            "outcome": {
              "text": "雲海豁然開朗，你領悟到 高維視界 嘅一縷玄機。",
              "effects": {
                "consciousness": 16,
                "addTags": [
                  "#高維視角"
                ],
                "power": -14
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C075",
    "pool": "E",
    "era": "both",
    "category": "神泉奇遇",
    "icon": "💧",
    "title": "祈願池的代價",
    "weight": 9,
    "nodes": {
      "start": {
        "text": "荒原廢墟裡藏住一潭星光閃爍嘅祈願池，池邊龜裂咗幾道暗縫。池底傳來柔和又睏倦嘅聲音：「幫我修補裂縫，抑或直接許個願？」",
        "choices": [
          {
            "id": "c75_wish",
            "label": "向祈願池許下一個急切願望",
            "tone": "gold",
            "next": "n_wish"
          },
          {
            "id": "c75_mend",
            "label": "放棄許願，反過來幫池神修補裂縫",
            "tone": "good",
            "outcome": {
              "text": "池神驚喜到激起陣陣銀波：「好耐冇見過肯先幫人嘅旅人！」贈予你全方位溫柔庇佑。",
              "effects": {
                "consciousness": 16,
                "power": -14,
                "karma": 18,
                "threat": -6
              }
            }
          }
        ]
      },
      "n_wish": {
        "text": "池水微微翻湧，只會回應你最強烈嘅一個念頭：",
        "choices": [
          {
            "id": "c75_w_life",
            "label": "許願長壽安康",
            "tone": "good",
            "outcome": {
              "text": "銀光融入脈絡，凡人壽元上限延展十五年！",
              "effects": {
                "consciousness": 12,
                "threat": 14
              }
            }
          },
          {
            "id": "c75_w_power",
            "label": "許願無人能敵嘅力量",
            "tone": "danger",
            "outcome": {
              "text": "拳鋒生出凌厲星光，但同時亦惹來唔少高手注視。",
              "effects": {
                "power": 20,
                "threat": 12
              }
            }
          },
          {
            "id": "c75_w_truth",
            "label": "許願睇清所有陰謀同暗箭",
            "tone": "astral",
            "outcome": {
              "text": "池水倒映出數條危險軌跡，贈予你 預知直覺。",
              "effects": {
                "consciousness": 18,
                "threat": -7,
                "addTags": [
                  "#預知之眼"
                ],
                "power": -12
              }
            }
          }
        ]
      }
    }
  }
];

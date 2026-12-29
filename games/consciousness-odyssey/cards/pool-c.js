/* ==========================================================================
   卡池 C（C031–C045）：深淵惡魔與禁忌契約
   ========================================================================== */

export const POOL_C = [
  {
    "id": "C031",
    "pool": "C",
    "era": "both",
    "category": "惡魔契約",
    "icon": "😈",
    "title": "猩紅十字路口的惡魔",
    "weight": 12,
    "mutations": [
      {
        "when": {
          "allImprints": [
            "killed_demon"
          ]
        },
        "badge": "斬魔舊債",
        "title": "十字路口的紅髮女繼任者",
        "text": "霧氣散開，今次企喺猩紅提燈下嘅唔係舊惡魔，而係一位眼神似笑非笑嘅紅髮女子。佢嗅一嗅空氣，緩緩勾起嘴角：「嘩，你身上仲留住前任個血味……前世斬死佢，今世你想繼承深淵席位，定係連我都斬埋？」",
        "replaceChoices": [
          {
            "id": "c31_mut_claim",
            "label": "伸手接過佢遞來嘅暗紅冠冕碎片",
            "tone": "danger",
            "outcome": {
              "text": "紅髮女子雙膝微屈，獻上深淵冠冕碎片。你體內燃起赤金惡火，距離《深淵新王》只差最後一戰。",
              "effects": {
                "power": 24,
                "karma": -22,
                "threat": 14,
                "setImmortal": "深淵繼任冠冕",
                "queueCards": [
                  {
                    "cardId": "C111",
                    "delay": [
                      3,
                      6
                    ],
                    "priority": 145
                  }
                ]
              },
              "sound": "immortal"
            }
          },
          {
            "id": "c31_mut_slay",
            "label": "拔刃再斬一次！",
            "tone": "gold",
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
                  "add": 0.3
                }
              ],
              "success": {
                "text": "銀光劈開猩紅提燈！女繼任者化作飛灰前驚呼：「瘋子……」深淵震動，你直通最終決戰。",
                "effects": {
                  "power": 20,
                  "karma": 14,
                  "consciousness": 18,
                  "threat": 12,
                  "queueCards": [
                    {
                      "cardId": "C111",
                      "delay": [
                        3,
                        5
                      ],
                      "priority": 148
                    }
                  ]
                }
              },
              "fail": {
                "text": "對方早有防備震退你，留下一道血痕嘲笑後離去。",
                "effects": {
                  "consciousness": -14,
                  "threat": 16,
                  "addTags": [
                    "#深淵詛咒"
                  ]
                }
              }
            }
          },
          {
            "id": "c31_mut_leave",
            "label": "收起武器，轉身離開",
            "tone": "neutral",
            "outcome": {
              "text": "紅髮女子聳聳肩：「悶咗啲，下次見。」",
              "effects": {
                "consciousness": 14,
                "threat": 12
              }
            }
          }
        ]
      },
      {
        "when": {
          "immortalOnly": true
        },
        "badge": "永生挑釁",
        "appendText": "惡魔見到你唔再受壽元束縛，臉上嘅禮貌微笑即刻凍咗半分，悄悄護住頭頂隻微弱閃光嘅黑王冠。",
        "addChoices": [
          {
            "id": "c31_imm_crown",
            "label": "挑釁惡魔，強搶佢嘅深淵權冠",
            "tone": "danger",
            "isHiddenUnlock": true,
            "outcome": {
              "text": "你逼得十字路口惡魔連退三步，搶走一角王冠碎片，直接觸發深淵領主嘅最終決戰！",
              "effects": {
                "power": 22,
                "karma": -12,
                "threat": 18,
                "queueCards": [
                  {
                    "cardId": "C111",
                    "delay": [
                      2,
                      4
                    ],
                    "priority": 155
                  }
                ]
              }
            }
          }
        ]
      }
    ],
    "nodes": {
      "start": {
        "text": "午夜濃霧封鎖晒四條泥路，一位著住酒紅禮服嘅惡魔喺路口燃起黑蠟燭，禮貌咁鞠躬：「遠道而嚟嘅意識，想買永生、買權能，定係趁我仲有耐性行返轉頭？」",
        "choices": [
          {
            "id": "c31_immortal",
            "label": "「我唔想再受歲月盡頭嘅擺布。」",
            "tone": "danger",
            "next": "n_immortal"
          },
          {
            "id": "c31_power",
            "label": "「我要足夠強大嘅力量。」",
            "tone": "gold",
            "outcome": {
              "text": "惡魔將一縷黑火塞入你掌心，力量即刻暴漲，但你亦被烙下 紅字血契 —— 遲早有人上門收息。",
              "effects": {
                "power": 24,
                "karma": -18,
                "threat": 12,
                "addTags": [
                  "#惡魔契約"
                ],
                "queueCards": [
                  {
                    "cardId": "C091",
                    "delay": [
                      3,
                      6
                    ],
                    "priority": 145
                  },
                  {
                    "cardId": "C095",
                    "delay": [
                      2,
                      5
                    ],
                    "priority": 128
                  }
                ]
              },
              "sound": "demon"
            }
          },
          {
            "id": "c31_leave",
            "label": "「多謝好意，我唔同魔鬼做生意。」",
            "tone": "good",
            "outcome": {
              "text": "惡魔嘆口氣吹熄黑蠟燭：「有啲骨氣，可惜呢個世界好少人夠膽講唔要。」",
              "effects": {
                "consciousness": 14,
                "power": -12,
                "karma": 14,
                "threat": -6
              }
            }
          }
        ]
      },
      "n_immortal": {
        "text": "惡魔抖開一張燙紅羊皮血契同埋一副骨骰，雙眼閃住戲謔光芒：「三條路，揀一條啦。」",
        "choices": [
          {
            "id": "c31_blood",
            "label": "劃破指尖，喺燙紅羊皮紙上落下印記",
            "tone": "danger",
            "outcome": {
              "text": "血字鑽入脈絡，歲月瞬間停低！但同時 紅字血契 纏身，午夜討債人一定會搵上門……",
              "effects": {
                "power": 16,
                "karma": -22,
                "threat": 16,
                "setImmortal": "惡魔血契",
                "addTags": [
                  "#惡魔契約"
                ],
                "queueCards": [
                  {
                    "cardId": "C091",
                    "delay": [
                      3,
                      6
                    ],
                    "priority": 150
                  },
                  {
                    "cardId": "C095",
                    "delay": [
                      2,
                      4
                    ],
                    "priority": 132
                  }
                ]
              },
              "sound": "demon"
            }
          },
          {
            "id": "c31_dice",
            "label": "拿起骨骰，同佢賭一鋪無牽無掛",
            "tone": "astral",
            "fateFlip": {
              "title": "惡魔骨骰・無契搏命",
              "subtitle": "三枚骨骰喺暗紅絨布下化作三張命運牌——贏盡長生、險中取利，抑或反欠血債？",
              "outcomes": {
                "great": {
                  "label": "大吉奇遇",
                  "headline": "三粒六・偷天贏永生",
                  "text": "骰盅掀開竟然係三粒六！你趁惡魔愣神偷換走一粒骨骰——成功無代價贏得永生！惡魔氣到發抖，全深淵亦開始盯上你。",
                  "effects": {
                    "power": 14,
                    "threat": 18,
                    "setImmortal": "惡魔骨骰賭贏",
                    "addImprints": [
                      "cheated_demon"
                    ]
                  },
                  "sound": "immortal"
                },
                "mid": {
                  "label": "中等收穫",
                  "headline": "平局收手・險勝半籌",
                  "text": "骨骰停喺詭異嘅平衡點。惡魔嗤笑一聲只俾你延壽十四年與一股暗勁，但亦順手令你染上陰冷氣息同敵意。",
                  "effects": {
                    "power": 18,
                    "threat": 14,
                    "karma": -16
                  }
                },
                "peril": {
                  "label": "驚險代價",
                  "headline": "血契代價・強行留命",
                  "text": "骰面齊齊開出猩紅骷髏！惡魔冷笑將燙紅血契烙入你掌心：「永生係俾咗你，不過遲早連本帶利收返！」",
                  "effects": {
                    "setImmortal": "血契代價",
                    "consciousness": -12,
                    "karma": -14,
                    "threat": 14,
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
                        "priority": 145
                      }
                    ]
                  },
                  "sound": "demon"
                }
              }
            }
          },
          {
            "id": "c31_rip",
            "label": "以秘術偷撕走羊皮紙背後嘅免責條款",
            "tone": "arcane",
            "requires": {
              "anyTags": [
                "#秘術感知",
                "#自由意志"
              ]
            },
            "hiddenWhenLocked": true,
            "outcome": {
              "text": "你手指一勾扯走隱藏印記！惡魔仲未察覺，自己就已經被反噬彈飛，你順勢帶走一縷永生精華兼寫低斬魔舊債！",
              "effects": {
                "power": 16,
                "consciousness": 18,
                "karma": 16,
                "setImmortal": "偷撕血契秘力",
                "addImprints": [
                  "killed_demon"
                ],
                "threat": 14
              },
              "sound": "immortal"
            }
          }
        ]
      }
    }
  },
  {
    "id": "C032",
    "pool": "C",
    "era": "both",
    "category": "深淵賭局",
    "icon": "🎲",
    "title": "深淵賭坊：三界骰局",
    "weight": 10,
    "mutations": [
      {
        "when": {
          "originIds": [
            "abyss_gambler"
          ]
        },
        "badge": "前世宿命：深淵賭徒",
        "text": "地底硫磺燈下擺住一張黑曜石賭桌。你一推門，滿場戴住黃金面具嘅鬼客齊齊回頭，荷官惡魔吹咗聲口哨：「稀客呀！當年用半條命同我哋對賭贏住走嘅老賭徒，今日押壽元、押清醒度，抑或想揭發呢間賭坊？」"
      },
      {
        "when": {
          "allImprints": [
            "cheated_demon"
          ]
        },
        "badge": "賭桌黑名單",
        "appendText": "荷官惡魔認出你之後即刻「啪」一聲換咗個防出千黑晶骰盒，皮笑肉不笑：「上次喺十字路口出千贏咗我哋兄弟，今日睇你仲有咩花招？」",
        "removeChoiceIds": [
          "c32_cheat"
        ]
      }
    ],
    "nodes": {
      "start": {
        "text": "地底硫磺燈下擺住一張黑曜石賭桌，坐滿戴住黃金面具嘅鬼客與惡魔。荷官敲響銅鈴：「今局押壽元、押清醒度，抑或你想揭發呢間賭坊？」",
        "choices": [
          {
            "id": "c32_life",
            "label": "將一段漫長光陰推上黑曜石賭桌",
            "tone": "danger",
            "next": "n_life"
          },
          {
            "id": "c32_mind",
            "label": "押上意識清醒度對賭秘寶",
            "tone": "arcane",
            "fateFlip": {
              "title": "黑曜賭桌・押智博寶",
              "subtitle": "三張黑曜面牌映住你嘅神智倒影——連開三把、險保籌碼，定係神智盡失？",
              "outcomes": {
                "great": {
                  "label": "大吉奇遇",
                  "headline": "連開三把・時間秘寶",
                  "text": "莊家面色鐵青掀開底牌！你連開三把通殺，收下古老時間線索與滿手籌碼，同時覺醒賭徒直覺。",
                  "effects": {
                    "consciousness": 18,
                    "power": 14,
                    "threat": 14,
                    "addTags": [
                      "#時間裂隙",
                      "#命運賭徒"
                    ]
                  },
                  "sound": "immortal"
                },
                "mid": {
                  "label": "中等收穫",
                  "headline": "保本換籌・賭徒直覺",
                  "text": "你喺最後一刻及時收手保住半邊本錢，換回暗籌並磨利賭桌直覺，但精神微耗。",
                  "effects": {
                    "power": 16,
                    "consciousness": -12,
                    "threat": 12,
                    "addTags": [
                      "#命運賭徒"
                    ]
                  }
                },
                "peril": {
                  "label": "驚險代價",
                  "headline": "一局輸光・神智震鳴",
                  "text": "一局輸光，腦海轟然震鳴，好在保住咗最後一絲清明。",
                  "effects": {
                    "consciousness": -18,
                    "threat": 18
                  },
                  "sound": "demon"
                }
              }
            }
          },
          {
            "id": "c32_cheat",
            "label": "垂眼掩護指尖，趁骰盅落下前做啲手腳",
            "tone": "gold",
            "requires": {
              "anyTags": [
                "#命運賭徒"
              ]
            },
            "hiddenWhenLocked": true,
            "outcome": {
              "text": "你指尖快到連惡魔隻眼都跟唔切，一把通殺成張賭桌！荷官黑晒面，呢筆數遲早俾全深淵知道。",
              "effects": {
                "power": 22,
                "threat": 14,
                "addImprints": [
                  "cheated_demon"
                ],
                "setFlags": {
                  "cheatedDemonThisRun": true
                }
              }
            }
          },
          {
            "id": "c32_expose",
            "label": "掀翻賭桌，揭發惡魔灌鉛作弊！",
            "tone": "good",
            "outcome": {
              "text": "面具客人怒不可遏群起砸場，你趁亂全身而退，惡意債帳亦消散唔少。",
              "effects": {
                "karma": 16,
                "threat": 12,
                "consciousness": 14
              }
            }
          }
        ]
      },
      "n_life": {
        "text": "黑晶骰盅晃到火花四濺，你feel到自己血管一齊跳動——",
        "choices": [
          {
            "id": "c32_l_high",
            "label": "叫大！孤注一擲",
            "tone": "danger",
            "fateFlip": {
              "title": "三界骰局・押壽孤注",
              "subtitle": "黑晶骰盅底下浮現三張賭命牌——滿盤通贏、險中撈本，定係輸光青春？",
              "outcomes": {
                "great": {
                  "label": "大吉奇遇",
                  "headline": "六六五・通殺黑曜桌",
                  "text": "骰面轟然開大！你贏返足足廿二年壽元上限加滿手金光，從此敢同命運對賭——但莊家亦記實你張面。",
                  "effects": {
                    "power": 14,
                    "threat": 18,
                    "addTags": [
                      "#命運賭徒"
                    ]
                  },
                  "sound": "immortal"
                },
                "mid": {
                  "label": "中等收穫",
                  "headline": "險擦邊線・撈走暗籌",
                  "text": "莊家皺眉補咗份暗籌俾你，權能略升但氣息染黑，離場時背後多咗兩道追蹤目光。",
                  "effects": {
                    "power": 18,
                    "karma": -14,
                    "threat": 16,
                    "addTags": [
                      "#命運賭徒"
                    ]
                  }
                },
                "peril": {
                  "label": "驚險代價",
                  "headline": "一二三・青春被抽",
                  "text": "荷官微笑收走你押上嘅光陰！白髮瞬間爬上鬢角，神智亦因慘敗震盪。",
                  "effects": {
                    "ageDelta": 18,
                    "consciousness": -18,
                    "threat": 14
                  },
                  "sound": "demon"
                }
              }
            }
          },
          {
            "id": "c32_l_pull",
            "label": "中途反悔抽返一半籌碼",
            "tone": "neutral",
            "outcome": {
              "text": "荷官嗤笑一聲收咗兩年零頭，放你平安落桌。",
              "effects": {
                "maxAgeDelta": -2,
                "threat": 12
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C033",
    "pool": "C",
    "era": "both",
    "category": "靈魂交易",
    "icon": "🏺",
    "title": "惡魔商人的靈魂當舖",
    "weight": 9,
    "nodes": {
      "start": {
        "text": "一條永遠行唔到盡頭嘅紅廊，櫃檯後面坐住個戴單片眼鏡嘅矮惡魔，架上放滿寫住人名嘅玻璃樽。「想當啲『善意』換實力，定當『痛覺』令自己唔驚死？」",
        "choices": [
          {
            "id": "c33_kindness",
            "label": "將心頭一縷暖意放入玻璃樽",
            "tone": "danger",
            "outcome": {
              "text": "玻璃樽收走一縷暖白色微光，換嚟冰冷強悍嘅破壞力。",
              "effects": {
                "power": 22,
                "karma": -22,
                "threat": 18
              }
            }
          },
          {
            "id": "c33_pain",
            "label": "典當痛覺，從此百折不屈",
            "tone": "arcane",
            "next": "n_pain"
          },
          {
            "id": "c33_redeem",
            "label": "睇吓架上有冇前世典當過嘅嘢",
            "tone": "astral",
            "fateFlip": {
              "title": "靈魂當舖・盲尋前世遺物",
              "subtitle": "紅木高架堆滿無數記憶玻璃樽——尋獲舊懷錶、殘破護符，定係錯開怨念之瓶？",
              "outcomes": {
                "great": {
                  "label": "大吉奇遇",
                  "headline": "舊懷錶共鳴・記憶回暖",
                  "text": "竟然搵到一只刻住熟悉紋路嘅舊懷錶！贖返佢之後前世記憶稍微清晰咗，意識回復兼略添壽元。",
                  "effects": {
                    "consciousness": 16,
                    "karma": 16,
                    "power": -15
                  },
                  "sound": "immortal"
                },
                "mid": {
                  "label": "中等收穫",
                  "headline": "殘破護符・微光護心",
                  "text": "唔係自己件舊物，但枚殘破護符依然留有溫熱餘韻，令你身心稍安。",
                  "effects": {
                    "consciousness": -12,
                    "power": 14,
                    "threat": -6
                  }
                },
                "peril": {
                  "label": "驚險代價",
                  "headline": "錯開惡客瓶・怨念纏身",
                  "text": "手滑跌爆隔籬一隻黑瓶！陌生怨念瞬時撲面而來，既削弱神智又引嚟惡魔注意。",
                  "effects": {
                    "consciousness": -18,
                    "threat": 12,
                    "karma": -14
                  },
                  "sound": "demon"
                }
              }
            }
          }
        ]
      },
      "n_pain": {
        "text": "矮惡魔拎出一把冰涼銀匙：「冇痛覺就唔知自己幾時臨死，真係當晒佢？」",
        "choices": [
          {
            "id": "c33_p_all",
            "label": "全部當走！我要鐵打意志",
            "tone": "danger",
            "outcome": {
              "text": "身體沉重痛楚瞬間消失，但你偶爾會覺得自己好似塊行走緊嘅大理石。",
              "effects": {
                "power": 16,
                "consciousness": -16,
                "threat": 16
              }
            }
          },
          {
            "id": "c33_p_half",
            "label": "只當走猶豫與怯懦",
            "tone": "neutral",
            "outcome": {
              "text": "既保住咗感覺，又多咗幾分臨危不亂。",
              "effects": {
                "power": 18,
                "consciousness": 12,
                "threat": 18
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C034",
    "pool": "C",
    "era": "both",
    "category": "血祭危機",
    "icon": "🌕",
    "title": "紅月之夜的血祭陣",
    "weight": 9,
    "nodes": {
      "start": {
        "text": "血色滿月懸喺廢棄石環正上方，黑袍邪教徒正準備獻祭十幾個被捆綁嘅村童喚醒大惡魔。法陣中心已經裂開一道熱浪滾滾嘅深淵縫隙！",
        "choices": [
          {
            "id": "c34_break",
            "label": "即刻衝入去破壞法陣救人",
            "tone": "good",
            "next": "n_break"
          },
          {
            "id": "c34_absorb",
            "label": "截胡！強行吸收法陣匯聚嘅力量",
            "tone": "danger",
            "outcome": {
              "text": "你踢開主祭師獨吞晒整股血能！實力暴漲到嚇人，但身上亦多咗一道 深淵烙印。",
              "effects": {
                "power": 24,
                "karma": -24,
                "threat": 24,
                "consciousness": -18,
                "addTags": [
                  "#深淵詛咒"
                ]
              },
              "sound": "demon"
            }
          },
          {
            "id": "c34_parley",
            "label": "直接企喺縫隙邊同大惡魔談判",
            "tone": "arcane",
            "outcome": {
              "text": "你用冷靜氣場換嚟大惡魔一時好奇，佢收起血陣留低一條聯絡暗號就退返深淵。",
              "effects": {
                "power": 18,
                "consciousness": 14,
                "karma": 12,
                "threat": 16,
                "addTags": [
                  "#深淵內線"
                ]
              }
            }
          }
        ]
      },
      "n_break": {
        "text": "法陣主石已經燒到通紅，再遲十秒就會失控爆炸——",
        "choices": [
          {
            "id": "c34_b_star",
            "label": "引出胸口微溫星光，靜靜照向血紅祭石",
            "tone": "astral",
            "requires": {
              "allTags": [
                "#星辰火種"
              ]
            },
            "hiddenWhenLocked": true,
            "outcome": {
              "text": "銀藍星光瞬間熄滅血火，所有村童平安脫險，連月亮都恢復返皎白！",
              "effects": {
                "consciousness": 16,
                "power": 16,
                "karma": 20,
                "threat": 14
              }
            }
          },
          {
            "id": "c34_b_smash",
            "label": "硬生生用身體撞裂祭壇石柱",
            "tone": "good",
            "outcome": {
              "text": "法陣轟然瓦解，孩子們喊住逃向森林，你受咗啲輕傷但換嚟莫大善業。",
              "effects": {
                "karma": 22,
                "consciousness": -14,
                "power": 16,
                "threat": 14
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C035",
    "pool": "C",
    "era": "both",
    "category": "深淵羈絆",
    "icon": "🔥",
    "title": "惡魔之子的求助",
    "weight": 10,
    "nodes": {
      "start": {
        "text": "破舊穀倉入面縮住一個生咗一對細羊角嘅少年，佢抱緊雙膝顫抖：「我唔想幫老豆收債，亦唔想燒人靈魂……可唔可以幫我走？」",
        "choices": [
          {
            "id": "c35_help",
            "label": "幫佢掩護逃離深淵追捕",
            "tone": "good",
            "next": "n_help"
          },
          {
            "id": "c35_tower",
            "label": "交俾白塔審判庭換賞金與豁免",
            "tone": "danger",
            "outcome": {
              "text": "審判庭冷冰冰咁將少年鎖入鐵車。你換嚟暫時平安，但心頭總覺得凍咗一塊。",
              "effects": {
                "karma": -22,
                "threat": 4,
                "power": 16,
                "removeTags": [
                  "#白塔公敵"
                ]
              }
            }
          },
          {
            "id": "c35_teach",
            "label": "坐低教佢點樣唔做惡魔都活得像人",
            "tone": "astral",
            "outcome": {
              "text": "少年聽完抹乾眼淚，鄭重向你遞過一塊燙熱嘅黑色鱗片：「以後有討債人搞你，叫我！」",
              "effects": {
                "karma": 18,
                "consciousness": 18,
                "addTags": [
                  "#深淵內線"
                ],
                "power": -16
              }
            }
          }
        ]
      },
      "n_help": {
        "text": "外頭傳來獵犬咆哮聲！點樣帶佢走最安全？",
        "choices": [
          {
            "id": "c35_h_cloak",
            "label": "遮住佢隻角，偽裝成旅人帶出城",
            "tone": "good",
            "outcome": {
              "text": "成功過關！少年感動到誓言永世報答，你獲得 深淵舊識 —— 未來面對惡魔討債人多咗張皇牌！",
              "effects": {
                "karma": 16,
                "threat": 12,
                "addTags": [
                  "#深淵內線"
                ]
              }
            }
          },
          {
            "id": "c35_h_decoy",
            "label": "自己引開追兵，叫佢往反方向跑",
            "tone": "gold",
            "outcome": {
              "text": "你硬甩開幾條地獄犬，雖然損耗咗少少力氣，但換嚟 深淵舊識 同絕佳業力。",
              "effects": {
                "karma": 22,
                "power": 14,
                "consciousness": -14,
                "addTags": [
                  "#深淵內線"
                ]
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C036",
    "pool": "C",
    "era": "both",
    "category": "禁忌真名",
    "icon": "📕",
    "title": "燃燒黑書：真名契約",
    "weight": 9,
    "nodes": {
      "start": {
        "text": "一本自行燃燒但燒唔焦嘅黑皮書懸浮喺你眼前，紙頁浮現一行燙金問題：「寫低真名，賜你毀城禁咒；寫錯一個字，燒你意識。」",
        "choices": [
          {
            "id": "c36_true",
            "label": "咬破手指寫下自己真名",
            "tone": "danger",
            "outcome": {
              "text": "毀滅禁咒即刻刻入腦海，但 紅字血契 同時生根。",
              "effects": {
                "power": 24,
                "karma": -18,
                "threat": 14,
                "addTags": [
                  "#惡魔契約"
                ],
                "queueCards": [
                  {
                    "cardId": "C091",
                    "delay": [
                      3,
                      6
                    ],
                    "priority": 142
                  }
                ]
              },
              "sound": "demon"
            }
          },
          {
            "id": "c36_fake",
            "label": "屏息凝神，喺紙頁寫下一個似真似假嘅名字",
            "tone": "astral",
            "next": "n_fake"
          },
          {
            "id": "c36_seal",
            "label": "唔貪心，用鐵鎖連環封印黑書",
            "tone": "good",
            "outcome": {
              "text": "黑書發出一聲不甘嘅嗚咽慢慢熄滅，你守護住咗靈魂清白。",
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
      "n_fake": {
        "text": "筆尖離紙最後一筆，黑火突然猛竄起嚟試探你個真名！",
        "choices": [
          {
            "id": "c36_f_hold",
            "label": "穩住呼吸硬抗火焰試探",
            "tone": "astral",
            "outcomeCheck": {
              "baseChance": 0.45,
              "stat": "consciousness",
              "scale": 0.008,
              "bonuses": [
                {
                  "when": {
                    "anyTags": [
                      "#自由意志",
                      "#夢境織網"
                    ]
                  },
                  "add": 0.22
                }
              ],
              "success": {
                "text": "黑書竟然當咗係真名！你分文未付就賺走禁咒秘術，笑到差啲咳出聲。",
                "effects": {
                  "consciousness": 14,
                  "power": 16,
                  "karma": 12,
                  "threat": 14
                }
              },
              "fail": {
                "text": "火焰反噬燒到眉心劇痛，你急急腳合實黑書先保住理智。",
                "effects": {
                  "consciousness": -16,
                  "threat": 18
                }
              }
            }
          },
          {
            "id": "c36_f_stop",
            "label": "收手寫半個字就拋入水中",
            "tone": "neutral",
            "outcome": {
              "text": "險過剃頭，冇傷到根本亦冇惹到麻煩。",
              "effects": {
                "consciousness": 12,
                "power": -15
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C037",
    "pool": "C",
    "era": "both",
    "category": "幻夢誘惑",
    "icon": "💋",
    "title": "魅魔的夢境邀約",
    "weight": 9,
    "nodes": {
      "start": {
        "text": "客棧房門明明反鎖咗，紫色香霧卻由窗縫滲入。一位眼角帶笑嘅魅魔倚喺床柱：「唔使驚，你成世人都咁累，我請你做場唔使諗任何嘢嘅甜夢？」",
        "choices": [
          {
            "id": "c37_indulge",
            "label": "閉眼沉溺於溫柔幻境之中",
            "tone": "astral",
            "outcome": {
              "text": "意識瞬間被撫平到極致，好似浸咗場三天三夜嘅星光溫泉。醒來時先發現頭髮白咗少少——原來過咗幾年光陰。",
              "effects": {
                "consciousness": 24,
                "maxAgeDelta": -7,
                "karma": -14
              }
            }
          },
          {
            "id": "c37_info",
            "label": "假裝迷醉，套取深淵內部弱點情報",
            "tone": "gold",
            "next": "n_info"
          },
          {
            "id": "c37_break",
            "label": "咬舌醒神，一刀斬斷幻境！",
            "tone": "good",
            "outcome": {
              "text": "香霧散開，魅魔鼓掌消失：「定力唔錯嘛，有得玩。」",
              "effects": {
                "consciousness": 14,
                "power": 16,
                "karma": 14,
                "threat": 16,
                "addTags": [
                  "#自由意志"
                ]
              }
            }
          }
        ]
      },
      "n_info": {
        "text": "你喺佢耳邊輕聲引導話題，魅魔果然講漏嘴提起深淵領主嘅死穴……",
        "choices": [
          {
            "id": "c37_i_keep",
            "label": "記熟弱點後禮貌告別",
            "tone": "astral",
            "outcome": {
              "text": "取得 深淵舊識 級嘅珍貴弱點情報，日後決戰勝算大增。",
              "effects": {
                "consciousness": 16,
                "power": 18,
                "addTags": [
                  "#深淵內線"
                ],
                "threat": 18
              }
            }
          },
          {
            "id": "c37_i_push",
            "label": "壓低聲線，再試探深淵不曾外傳嘅秘聞",
            "tone": "danger",
            "outcome": {
              "text": "魅魔即刻察覺你扮醉，反手抽咗你少少元氣先閃人。",
              "effects": {
                "consciousness": -18,
                "maxAgeDelta": -3,
                "threat": 14
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C038",
    "pool": "C",
    "era": "both",
    "category": "裂縫試煉",
    "icon": "🐕",
    "title": "地獄裂縫的守門犬",
    "weight": 9,
    "nodes": {
      "start": {
        "text": "大地裂開一條噴火深縫，三頭巨犬「赤顎」蹲喺唯一一條岩橋中央，六隻火紅眼睛盯實你背囊裡面嘅氣息。",
        "choices": [
          {
            "id": "c38_feed",
            "label": "撕下一絲無害靈魂碎片安撫佢",
            "tone": "neutral",
            "outcome": {
              "text": "三隻狗頭搶住咬得津津有味，甚至搖住尾巴讓你行過。",
              "effects": {
                "consciousness": -14,
                "threat": -6,
                "karma": 12
              }
            }
          },
          {
            "id": "c38_tame",
            "label": "正面硬拚將三頭犬強行馴服",
            "tone": "danger",
            "next": "n_tame"
          },
          {
            "id": "c38_bypass",
            "label": "貼住岩壁遠遠繞道避戰",
            "tone": "good",
            "outcome": {
              "text": "多行兩日山路，雖然攰啲但穩陣無傷。",
              "effects": {
                "consciousness": 12,
                "threat": 12
              }
            }
          }
        ]
      },
      "n_tame": {
        "text": "熱浪撲面而來，中頭巨犬已經準備噴出硫磺火息——",
        "choices": [
          {
            "id": "c38_t_force",
            "label": "迎著熱浪衝前，死死撳實佢三條頸",
            "tone": "danger",
            "outcomeCheck": {
              "baseChance": 0.44,
              "stat": "power",
              "scale": 0.008,
              "success": {
                "text": "三頭犬終於嗚咽伏地！往後你氣場之中多咗股令刺客都腳軟嘅凶威。",
                "effects": {
                  "power": 20,
                  "threat": -6,
                  "karma": -14,
                  "consciousness": -15
                }
              },
              "fail": {
                "text": "你被火息轟中衣甲焦黑，狼狽滾落坡底逃過一劫。",
                "effects": {
                  "consciousness": -18,
                  "maxAgeDelta": -4,
                  "threat": 18
                }
              }
            }
          },
          {
            "id": "c38_t_retreat",
            "label": "見勢唔對即刻閃人",
            "tone": "neutral",
            "outcome": {
              "text": "退返安全距離保住全屍，明智決定。",
              "effects": {
                "threat": -6,
                "consciousness": -16
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C039",
    "pool": "C",
    "era": "both",
    "category": "心智迷宮",
    "icon": "🪞",
    "title": "七宗罪鏡廊",
    "weight": 9,
    "nodes": {
      "start": {
        "text": "一座無窗石廊左右並列三扇黑金大門，分別刻住「傲慢」、「貪婪」、「怠惰」，中間豎住塊石碑寫道：『凡經過者，必擇一罪。』",
        "choices": [
          {
            "id": "c39_pride",
            "label": "推開「傲慢」之門",
            "tone": "danger",
            "next": "n_pride"
          },
          {
            "id": "c39_greed",
            "label": "推開「貪婪」之門",
            "tone": "gold",
            "outcome": {
              "text": "滿地閃耀寶石與禁藥瞬間塞滿你雙手，代價係殺機跟隨金光一同湧上嚟。",
              "effects": {
                "power": 18,
                "karma": -16,
                "threat": 16
              }
            }
          },
          {
            "id": "c39_sloth",
            "label": "推開「怠惰」之門",
            "tone": "neutral",
            "outcome": {
              "text": "門後係張舒服到喊嘅吊床，你一訓就睡咗好多年——醒來精神爆滿但歲月溜走咗。",
              "effects": {
                "consciousness": 22,
                "ageDelta": 8,
                "power": -14,
                "threat": -8
              }
            }
          },
          {
            "id": "c39_smash",
            "label": "一腳踹碎石碑，拒絕被定義！",
            "tone": "astral",
            "outcome": {
              "text": "整條鏡廊喺你嘅咆哮中化作銀屑！你贏得絕對嘅 不羈意志。",
              "effects": {
                "consciousness": 16,
                "power": 14,
                "karma": 14,
                "threat": 14,
                "addTags": [
                  "#自由意志"
                ]
              }
            }
          }
        ]
      },
      "n_pride": {
        "text": "門內有個同樣生得一模一樣嘅虛影，舉高王冠笑問：「憑咩你比世界更特別？」",
        "choices": [
          {
            "id": "c39_p_yes",
            "label": "「就憑我仲未向命運低頭。」",
            "tone": "gold",
            "outcome": {
              "text": "氣魄震碎虛影，權能暴漲但難免引來天敵嫉妒。",
              "effects": {
                "power": 20,
                "threat": 12,
                "karma": -14
              }
            }
          },
          {
            "id": "c39_p_humble",
            "label": "「我唔特別，只係想活清楚。」",
            "tone": "good",
            "outcome": {
              "text": "虛影化作清風融入眉心，意識平穩升華。",
              "effects": {
                "consciousness": 18,
                "power": -14,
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
    "id": "C040",
    "pool": "C",
    "era": "both",
    "category": "驅魔決斷",
    "icon": "✝️",
    "title": "被惡魔附身的聖女",
    "weight": 10,
    "nodes": {
      "start": {
        "text": "聖堂鐵鏈震得哐啷響，純白聖女一半面孔喺度流淚求救，另一半卻扭曲咁發出惡魔怪笑：「殺咗我，你就救唔返佢！同我傾生意，佢就可以繼續呼吸。」",
        "choices": [
          {
            "id": "c40_blade",
            "label": "拔出破曉長劍，只斬開黑霧唔傷血肉",
            "tone": "gold",
            "requires": {
              "anyTags": [
                "#破曉聖劍",
                "#聖劍覺醒"
              ]
            },
            "hiddenWhenLocked": true,
            "outcome": {
              "text": "破曉劍光只斬黑霧唔傷血肉！惡魔尖叫潰散，聖女脫困後將最純淨嘅祝福刻入你靈魂。",
              "effects": {
                "consciousness": 18,
                "power": 16,
                "karma": 20,
                "threat": 14,
                "addTags": [
                  "#星辰火種"
                ]
              }
            }
          },
          {
            "id": "c40_deal",
            "label": "同附身惡魔暗中交易",
            "tone": "danger",
            "next": "n_deal"
          },
          {
            "id": "c40_slay",
            "label": "為免後患，連人帶魔一齊斬殺",
            "tone": "danger",
            "outcome": {
              "text": "聖堂靜得嚇人。雖然阻止咗魔災擴散，但呢一劍令教會與你自己心頭同時結冰。",
              "effects": {
                "karma": -24,
                "power": 14,
                "consciousness": -18,
                "threat": 22,
                "addTags": [
                  "#白塔公敵"
                ]
              }
            }
          }
        ]
      },
      "n_deal": {
        "text": "惡魔喺聖女喉嚨裡咯咯笑：「放出佢可以，條件係你幫我簽一份細契或者分我一截星光。」",
        "choices": [
          {
            "id": "c40_d_sign",
            "label": "簽下細契換聖女獲救",
            "tone": "danger",
            "outcome": {
              "text": "惡魔守信咁離開聖女身體，轉頭就喺你臂上留咗道 紅字血契。",
              "effects": {
                "karma": 12,
                "consciousness": 14,
                "addTags": [
                  "#惡魔契約"
                ],
                "queueCards": [
                  {
                    "cardId": "C091",
                    "delay": [
                      3,
                      6
                    ],
                    "priority": 140
                  }
                ]
              },
              "sound": "demon"
            }
          },
          {
            "id": "c40_d_lie",
            "label": "詐稱答應，趁惡魔抽離嗰秒鎮壓佢",
            "tone": "arcane",
            "outcome": {
              "text": "好險得手！惡魔罵住遁入地縫，聖女平安無事。",
              "effects": {
                "karma": 14,
                "power": 18,
                "threat": 16
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C041",
    "pool": "C",
    "era": "both",
    "category": "冥河彼岸",
    "icon": "🛶",
    "title": "冥河擺渡人的船票",
    "weight": 10,
    "nodes": {
      "start": {
        "text": "黑霧水面靜如玻璃，戴斗笠嘅擺渡人慢吞吞搖櫓停喺岸邊：「凡人搭船要押壽元；有通行證免費。對岸係你嘅前世檔案館，上唔上？」",
        "choices": [
          {
            "id": "c41_pass",
            "label": "舉起嗰塊冰冷黑鐵牌，靜靜登上木船",
            "tone": "astral",
            "requires": {
              "allTags": [
                "#冥界通行證"
              ]
            },
            "hiddenWhenLocked": true,
            "outcome": {
              "text": "擺渡人點頭致敬，穩穩將你載到彼岸。你親眼翻閱前世遺留，繼承咗一份寶貴印記標籤！",
              "effects": {
                "consciousness": 14,
                "karma": 16,
                "inheritLastRunTag": true,
                "removeTags": [
                  "#冥界通行證"
                ],
                "power": -12
              }
            }
          },
          {
            "id": "c41_pay",
            "label": "將幾載光陰輕輕放在船頭銅碗",
            "tone": "arcane",
            "next": "n_pay"
          },
          {
            "id": "c41_secret",
            "label": "唔過河，用秘密同擺渡人交換",
            "tone": "neutral",
            "outcome": {
              "text": "擺渡人聽完你講嘅凡間笑話竟然笑出聲，送咗你一句提醒同少少寧靜。",
              "effects": {
                "consciousness": 18,
                "threat": 12
              }
            }
          },
          {
            "id": "c41_rob",
            "label": "硬搶木船強渡冥河！",
            "tone": "danger",
            "outcome": {
              "text": "整條冥河瞬間翻湧！你搶咗一截船槳逃回岸邊，力量提升但業力同殺機暴跌暴漲。",
              "effects": {
                "power": 16,
                "karma": -22,
                "threat": 20,
                "consciousness": -16
              }
            }
          }
        ]
      },
      "n_pay": {
        "text": "船行至河心，水面映出你過往每一世臨終前嘅面容——",
        "choices": [
          {
            "id": "c41_p_tag",
            "label": "撈起一枚前世最熟悉嘅標籤印記",
            "tone": "astral",
            "outcome": {
              "text": "光點融入掌心，前世積攢嘅能力再度隨你覺醒。",
              "effects": {
                "maxAgeDelta": -8,
                "consciousness": 18,
                "inheritLastRunTag": true
              }
            }
          },
          {
            "id": "c41_p_peace",
            "label": "溫柔送別過去，只保留當下清醒",
            "tone": "good",
            "outcome": {
              "text": "水上倒影化作銀光散開，心靈前所未有地通透。",
              "effects": {
                "maxAgeDelta": -6,
                "consciousness": 20,
                "karma": 14
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C042",
    "pool": "C",
    "era": "both",
    "category": "魔域遺蹟",
    "icon": "🌋",
    "title": "硫磺沼澤的古魔屍骸",
    "weight": 9,
    "nodes": {
      "start": {
        "text": "冒住黃煙嘅沼澤中央躺住一具小山咁大嘅古魔骸骨，胸腔中央仲卡住一顆跳動微光嘅暗紅魔核，空氣中充滿誘惑又腥臭嘅氣息。",
        "choices": [
          {
            "id": "c42_absorb",
            "label": "冒險抽取魔核煉化入體",
            "tone": "danger",
            "next": "n_absorb"
          },
          {
            "id": "c42_inquisition",
            "label": "封存魔核，獻俾白塔審判庭",
            "tone": "good",
            "outcome": {
              "text": "審判庭難得對你態度緩和，甚至撤銷咗部分猜忌。",
              "effects": {
                "karma": 16,
                "threat": -11,
                "removeTags": [
                  "#白塔公敵"
                ],
                "consciousness": -13
              }
            }
          },
          {
            "id": "c42_purify",
            "label": "引燃火焰將整具魔骸徹底淨化",
            "tone": "astral",
            "outcome": {
              "text": "黑煙化作白灰飄散，沼澤水質奇蹟轉清，意識亦因此穩固。",
              "effects": {
                "consciousness": 16,
                "power": -14,
                "karma": 16,
                "threat": -6
              }
            }
          }
        ]
      },
      "n_absorb": {
        "text": "魔核能量猛烈衝擊你嘅脈絡！呢刻要壓住狂念：",
        "choices": [
          {
            "id": "c42_a_full",
            "label": "吞盡全部魔能",
            "tone": "danger",
            "outcome": {
              "text": "權能瞬間暴升，但惡魔氣味令周圍人都望你唔順眼，偶爾仲會聽見暴躁低吼。",
              "effects": {
                "power": 24,
                "consciousness": -12,
                "karma": -18,
                "threat": 14
              }
            }
          },
          {
            "id": "c42_a_part",
            "label": "只煉化外圍純粹能量",
            "tone": "neutral",
            "outcome": {
              "text": "保留住清醒，穩穩多出一截實力。",
              "effects": {
                "power": 14,
                "consciousness": -12,
                "karma": -12
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C043",
    "pool": "C",
    "era": "both",
    "category": "深淵政治",
    "icon": "🏛️",
    "title": "惡魔議會的旁聽席",
    "weight": 9,
    "boostWhen": [
      {
        "when": {
          "anyTags": [
            "#深淵內線",
            "#惡魔契約"
          ]
        },
        "mult": 2.2
      }
    ],
    "nodes": {
      "start": {
        "text": "陰差陽錯之下，你居然坐上咗深淵圓桌會議嘅旁聽席！幾位魔爵正吵緊今年嘅靈魂收債利息應該加幾多成。",
        "choices": [
          {
            "id": "c43_abolish",
            "label": "企起身大聲提議廢除高利收債制！",
            "tone": "gold",
            "next": "n_abolish"
          },
          {
            "id": "c43_assassinate",
            "label": "趁議場混亂暗殺主戰派魔爵",
            "tone": "danger",
            "outcome": {
              "text": "一擊得手後全場亂成一團！你成功削弱深淵領主羽翼，直接觸發最終決戰前奏。",
              "effects": {
                "power": 18,
                "threat": 18,
                "karma": 16,
                "queueCards": [
                  {
                    "cardId": "C111",
                    "delay": [
                      3,
                      5
                    ],
                    "priority": 142
                  }
                ]
              }
            }
          },
          {
            "id": "c43_dirt",
            "label": "靜靜抄底各魔爵之間嘅把柄帳冊",
            "tone": "arcane",
            "outcome": {
              "text": "手握深淵內部秘聞，以後無論討債定議和都唔會蝕底。",
              "effects": {
                "consciousness": 18,
                "power": 18,
                "addTags": [
                  "#深淵內線"
                ],
                "threat": 16
              }
            }
          }
        ]
      },
      "n_abolish": {
        "text": "全場惡魔笑到拍爛石桌：「一個凡人意識想改深淵規矩？你坐到王座再講啦！」",
        "choices": [
          {
            "id": "c43_ab_dare",
            "label": "「好，咁我遲啲就坐俾你睇。」",
            "tone": "danger",
            "outcome": {
              "text": "呢句宣言喺深淵傳開！你正式被視為王座挑戰者。",
              "effects": {
                "power": 14,
                "threat": 12,
                "consciousness": 16,
                "queueCards": [
                  {
                    "cardId": "C111",
                    "delay": [
                      3,
                      5
                    ],
                    "priority": 148
                  }
                ]
              }
            }
          },
          {
            "id": "c43_ab_quiet",
            "label": "唔再頂嘴，默默記住每張面孔",
            "tone": "neutral",
            "outcome": {
              "text": "低調退出會場，至少保住咗線索。",
              "effects": {
                "consciousness": 16,
                "addTags": [
                  "#深淵內線"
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
    "id": "C044",
    "pool": "C",
    "era": "mortal",
    "category": "詭異果樹",
    "icon": "🍎",
    "title": "猩紅蘋果樹",
    "weight": 9,
    "nodes": {
      "start": {
        "text": "焦黑土地中央生住一棵葉色烏黑、但果實鮮紅欲滴嘅蘋果樹。樹皮隱約浮現一張笑臉：「食一粒，可能多二十年命，亦可能即刻中詛咒喎。」",
        "choices": [
          {
            "id": "c44_eat",
            "label": "唔信邪，摘最紅嗰粒咬落去！",
            "tone": "danger",
            "next": "n_eat"
          },
          {
            "id": "c44_sell",
            "label": "整籃摘走，賣去貴族拍賣會",
            "tone": "gold",
            "outcome": {
              "text": "瘋狂嘅富豪爭到頭崩額裂，你收足資源閃人，不過遲早要小心啲仇家。",
              "effects": {
                "power": 14,
                "karma": -18,
                "threat": 18
              }
            }
          },
          {
            "id": "c44_chop",
            "label": "揮斧斬斷邪樹樹根",
            "tone": "good",
            "outcome": {
              "text": "樹皮發出短暫慘叫後化成黑泥，泥土中露出幾枚被吞噬旅人留下嘅護符。",
              "effects": {
                "consciousness": 14,
                "power": -14,
                "karma": 13,
                "threat": 14
              }
            }
          }
        ]
      },
      "n_eat": {
        "text": "甜到入骨嘅汁水滑過喉嚨，下一秒身體開始發熱發麻——",
        "choices": [
          {
            "id": "c44_e_swallow",
            "label": "全部吞落肚硬搏吉運",
            "tone": "astral",
            "fateFlip": {
              "title": "猩紅禁果・生死盲吞",
              "subtitle": "甜得入骨嘅紅汁喺體內分裂成三張命運牌——延壽生機、躁動奇力，抑或深淵詛咒？",
              "outcomes": {
                "great": {
                  "label": "大吉奇遇",
                  "headline": "生機洪流・壽元暴漲",
                  "text": "好彩到爆！蘋果汁化作溫暖洪流，壽元上限暴漲二十年，但散出嘅果香亦引來附近暗影注意。",
                  "effects": {
                    "consciousness": 16,
                    "threat": 14
                  },
                  "sound": "immortal"
                },
                "mid": {
                  "label": "中等收穫",
                  "headline": "微苦果核・以神換力",
                  "text": "汁水略帶毒澀，神智微微發脹，但身體確實多咗八年壽元上限同幾分蠻力。",
                  "effects": {
                    "power": 16,
                    "consciousness": -14
                  }
                },
                "peril": {
                  "label": "驚險代價",
                  "headline": "紅果反噬・深淵詛咒",
                  "text": "詛咒喺胸口轟然爆開！歲月被削走十年，腦海更浮現陰冷低語。",
                  "effects": {
                    "ageDelta": 10,
                    "consciousness": -12,
                    "addTags": [
                      "#深淵詛咒"
                    ]
                  },
                  "sound": "demon"
                }
              }
            }
          },
          {
            "id": "c44_e_spit",
            "label": "即刻吐返一半出嚟保命",
            "tone": "neutral",
            "outcome": {
              "text": "味蕾麻咗半日，好彩平安無事仲賺咗少少精神。",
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
    "id": "C045",
    "pool": "C",
    "era": "both",
    "category": "惡魔法則",
    "icon": "🕯️",
    "title": "惡魔的誠實之日",
    "weight": 9,
    "nodes": {
      "start": {
        "text": "每逢一年呢一日，所有深淵契約魔都必須講真話。一名長袍筆挺嘅書記魔皺眉望住手中黃銅懷錶：「你得一條問題嘅時間，快啲問啦，唔好阻住我落更。」",
        "choices": [
          {
            "id": "c45_immortal",
            "label": "「世上有冇唔使向深淵低頭嘅長生路？」",
            "tone": "astral",
            "next": "n_imm"
          },
          {
            "id": "c45_enemy",
            "label": "「而家最想殺我嘅人係邊個？」",
            "tone": "gold",
            "outcome": {
              "text": "佢爽快報出幾個暗巷座標與名字，你提早拆彈，殺機瞬間跌一大截。",
              "effects": {
                "threat": 18,
                "consciousness": 14,
                "addTags": [
                  "#預知之眼"
                ]
              }
            }
          },
          {
            "id": "c45_past",
            "label": "「我上一世到底點解會死？」",
            "tone": "arcane",
            "outcome": {
              "text": "「『{lastEndingName}』囉。」書記魔攤攤手，「記得改吓壞習慣喇。」聽完後你突然通透好多。",
              "effects": {
                "consciousness": 16,
                "karma": 14,
                "threat": 14
              }
            }
          }
        ]
      },
      "n_imm": {
        "text": "書記魔壓低聲線：「星辰煉金、世界樹心、鳳凰火山、千年意識實驗室……仲有深海古神。邊條最穩陣？自己揀啦！」",
        "choices": [
          {
            "id": "c45_i_alch",
            "label": "記低古代煉金塔座標",
            "tone": "astral",
            "outcome": {
              "text": "座標刻入意識，你很快會撞見嗰座煉金塔。",
              "effects": {
                "consciousness": 16,
                "queueCards": [
                  {
                    "cardId": "C046",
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
          },
          {
            "id": "c45_i_lab",
            "label": "記低地底意識實驗室入口",
            "tone": "arcane",
            "outcome": {
              "text": "古舊機械密鑰浮現腦海，直指意識上傳之路。",
              "effects": {
                "consciousness": 16,
                "queueCards": [
                  {
                    "cardId": "C047",
                    "delay": [
                      2,
                      4
                    ],
                    "priority": 132
                  }
                ],
                "power": -13
              }
            }
          }
        ]
      }
    }
  }
];

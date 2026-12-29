/* ==========================================================================
   卡池 F（C076–C090）：古神低語、夢境與時間裂隙
   ========================================================================== */

export const POOL_F = [
  {
    "id": "C076",
    "pool": "F",
    "era": "both",
    "category": "古神禁忌",
    "icon": "🐙",
    "title": "潮退浮現的深海古神祭壇",
    "weight": 10,
    "nodes": {
      "start": {
        "text": "百年一度嘅大退潮令黑礁石露出水面，一座生滿眼睛紋理嘅玄武岩祭壇正在滴水。海風裡面夾住唔屬於任何人類語言嘅低語，瘋狂衝擊你嘅耳膜。",
        "choices": [
          {
            "id": "c76_listen",
            "label": "閉眼聆聽完整嘅古神真名！",
            "tone": "danger",
            "next": "n_listen"
          },
          {
            "id": "c76_copy",
            "label": "冷靜只抄下祭壇邊緣無害嘅幾何符號",
            "tone": "arcane",
            "outcome": {
              "text": "保留住理智，仲解讀出高深空間構造，獲得 秘術直覺。",
              "effects": {
                "consciousness": -12,
                "power": 18,
                "addTags": [
                  "#秘術感知"
                ]
              }
            }
          },
          {
            "id": "c76_burn",
            "label": "用火油與星光燒毀邪異祭壇",
            "tone": "good",
            "outcome": {
              "text": "海面滾起一陣焦煙後迅速平靜，你成功護住咗附近幾個漁村免於瘋狂。",
              "effects": {
                "consciousness": 14,
                "power": -14,
                "karma": 16,
                "threat": -6,
                "removeTags": [
                  "#古神低語"
                ]
              }
            }
          }
        ]
      },
      "n_listen": {
        "text": "千萬隻閉合嘅星眼同時睜開——你嘅名字喺呢句真名面前顯得又細又脆！",
        "choices": [
          {
            "id": "c76_l_resist",
            "label": "守住自己個名，硬聽到底睇吓見啲咩",
            "tone": "astral",
            "outcomeCheck": {
              "baseChance": 0.34,
              "stat": "consciousness",
              "scale": 0.008,
              "bonuses": [
                {
                  "when": {
                    "anyTags": [
                      "#自由意志",
                      "#星辰火種",
                      "#高維視角"
                    ]
                  },
                  "add": 0.24
                }
              ],
              "success": {
                "text": "你竟然喺狂嘯嘅深海低語中守住自己真名！古神發出驚訝嗡鳴，賜予超越凡俗嘅不朽軀體——但亦留下 深海低語。",
                "effects": {
                  "power": 20,
                  "consciousness": -18,
                  "setImmortal": "古神賜福",
                  "addTags": [
                    "#古神低語",
                    "#高維視角"
                  ],
                  "queueCards": [
                    {
                      "cardId": "C103",
                      "delay": [
                        3,
                        6
                      ],
                      "priority": 140
                    }
                  ],
                  "setFlags": {
                    "elderResisted": true
                  }
                },
                "sound": "immortal"
              },
              "fail": {
                "text": "低語喺腦海炸開！你跪喺泥沙狂嘔，雖然撿回條命但染上 深海低語。",
                "effects": {
                  "consciousness": -22,
                  "power": 12,
                  "addTags": [
                    "#古神低語"
                  ],
                  "queueCards": [
                    {
                      "cardId": "C103",
                      "delay": [
                        3,
                        6
                      ],
                      "priority": 138
                    }
                  ],
                  "setFlags": {
                    "elderResisted": true
                  }
                }
              }
            }
          },
          {
            "id": "c76_l_embrace",
            "label": "徹底放開理智，擁抱不可名狀嘅混沌",
            "tone": "danger",
            "outcome": {
              "text": "你笑住化入翻湧黑潮，成為海霧深處又一把令凡人瘋狂嘅低語……",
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
    "id": "C077",
    "pool": "F",
    "era": "both",
    "category": "夢境拍賣",
    "icon": "🕯️",
    "title": "午夜夢境拍賣會",
    "weight": 10,
    "nodes": {
      "start": {
        "text": "午夜鐘敲響第十二下，你竟然踏入咗一座漂浮於雲海之上嘅黑金拍賣廳。所有買家都戴住白面具，競價唔用金幣，而係用記憶、壽元同情感！",
        "choices": [
          {
            "id": "c77_feather",
            "label": "舉牌競投嗰根仍發微熱嘅金紅羽毛",
            "tone": "gold",
            "next": "n_feather"
          },
          {
            "id": "c77_spark",
            "label": "舉牌競投玻璃罩內嗰團靜靜旋轉嘅星光",
            "tone": "astral",
            "outcome": {
              "text": "你押出一點氣運與精力成功中標！藍白色火種飄落掌心，拍賣記錄亦累計一筆。",
              "effects": {
                "consciousness": -14,
                "power": 16,
                "addTags": [
                  "#星辰火種"
                ],
                "incMetaCounter": "dreamAuctionBids"
              }
            }
          },
          {
            "id": "c77_sell",
            "label": "反向拍賣自己最痛苦嘅舊記憶",
            "tone": "good",
            "outcome": {
              "text": "一位富豪買走咗你最難受嗰段過往，腦袋瞬間輕盈晒，意識回復一大截！",
              "effects": {
                "consciousness": 24,
                "karma": 14,
                "incMetaCounter": "dreamAuctionBids",
                "threat": 14
              }
            }
          }
        ]
      },
      "n_feather": {
        "text": "《不死鳥之羽》燃燒住微光，主持問你要用穩陣方法煉化，定係連命搏浴火永生？",
        "choices": [
          {
            "id": "c77_f_safe",
            "label": "閉眼緩緩感受羽毛滲入胸口嘅暖意",
            "tone": "good",
            "outcome": {
              "text": "二十年青春靜靜注入脈絡，成場拍賣會最抵買嘅一單！",
              "effects": {
                "consciousness": 12,
                "incMetaCounter": "dreamAuctionBids",
                "threat": 14
              }
            }
          },
          {
            "id": "c77_f_immortal",
            "label": "將整根發燙神羽按進心脈之中",
            "tone": "astral",
            "fateFlip": {
              "title": "夢境拍賣・浴火神羽",
              "subtitle": "拍賣廳燈光熄滅，三張火羽命運牌懸浮眼前——重塑不朽、延壽添力，抑或火噬神智？",
              "outcomes": {
                "great": {
                  "label": "大吉奇遇",
                  "headline": "浴火涅槃・鳳凰永生",
                  "text": "全場白面具客起立鼓掌！金焰將你凡胎重塑為不朽鳳凰意識，同時驚動無數高處窺探者。",
                  "effects": {
                    "power": 12,
                    "consciousness": 14,
                    "threat": 16,
                    "setImmortal": "夢境不死鳥之羽",
                    "incMetaCounter": "dreamAuctionBids"
                  },
                  "sound": "immortal"
                },
                "mid": {
                  "label": "中等收穫",
                  "headline": "餘燼駐身・延壽換傷",
                  "text": "火勢未能永久停駐心脈，神智被燒得隱隱發痛，好彩依然換嚟十四年壽元上限與一股熾烈力量。",
                  "effects": {
                    "power": 18,
                    "consciousness": -16,
                    "incMetaCounter": "dreamAuctionBids"
                  }
                },
                "peril": {
                  "label": "驚險代價",
                  "headline": "神火失控・折壽重創",
                  "text": "鳳凰火逆流灼傷經脈！你硬生生老咗十二歲，白面具莊家更將你列入高危名單。",
                  "effects": {
                    "ageDelta": 12,
                    "consciousness": -16,
                    "threat": 12,
                    "incMetaCounter": "dreamAuctionBids"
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
    "id": "C078",
    "pool": "F",
    "era": "both",
    "category": "鏡城奇境",
    "icon": "🪞",
    "title": "鏡之城：另一個「你」",
    "weight": 10,
    "mutations": [
      {
        "when": {
          "allImprints": [
            "devoured_mirror"
          ]
        },
        "badge": "鏡中臣服",
        "title": "鏡之城：臣服的意識哨兵",
        "appendText": "今次你行入鏡城，對面個「你」連手都冇舉，竟然單膝跪地低頭：「主人，前世已經輸俾你一次，今世我願化作你嘅意識哨兵，幫你擋開暗箭。」",
        "addChoices": [
          {
            "id": "c78_sub_accept",
            "label": "接受倒影臣服，設為意識哨兵！",
            "tone": "astral",
            "isHiddenUnlock": true,
            "outcome": {
              "text": "鏡中倒影化作銀盾駐守你意識海，殺機大降、清明暴升，直接解鎖《鏡城破壁者》！",
              "effects": {
                "consciousness": 14,
                "power": 14,
                "karma": -12,
                "threat": 8,
                "addTags": [
                  "#預知之眼"
                ]
              }
            }
          }
        ]
      }
    ],
    "nodes": {
      "start": {
        "text": "整座城市嘅建築、街道甚至天空都由鏡面砌成。正中央行出另一個「你」——眼神一樣、傷疤一樣，只係佢笑得冷靜又帶少少邪氣：「呢副意識位，不如讓俾我坐？」",
        "choices": [
          {
            "id": "c78_devour",
            "label": "發動意識對決，吞噬鏡中分身！",
            "tone": "astral",
            "next": "n_devour"
          },
          {
            "id": "c78_decoy",
            "label": "叫佢幫你頂罪，引開城外所有仇家",
            "tone": "gold",
            "outcome": {
              "text": "分身冷笑住接過你件外套：「唔該，記得請我飲酒。」通緝與殺機瞬間蒸發大半！",
              "effects": {
                "threat": -14,
                "removeTags": [
                  "#被通緝"
                ],
                "consciousness": -13
              }
            }
          },
          {
            "id": "c78_smash",
            "label": "唔廢話，一拳踢爆面前巨鏡！",
            "tone": "danger",
            "outcome": {
              "text": "玻璃碎如星雨，鏡之城瞬間塌陷。你以純粹決心贏得《鏡城破壁者》！",
              "effects": {
                "power": 14,
                "consciousness": 18,
                "addTags": [
                  "#自由意志"
                ],
                "setFlags": {
                  "mirrorConquered": true
                },
                "threat": 18
              }
            }
          }
        ]
      },
      "n_devour": {
        "text": "兩股完全相同嘅靈魂喺鏡面中央互撞！你想保留光明嗰面，定係連黑暗一併吞落肚？",
        "choices": [
          {
            "id": "c78_d_self",
            "label": "堅守原本自我，將佢化作純粹清明",
            "tone": "good",
            "outcome": {
              "text": "意識海澄明無比！前世記憶刻下《鏡中臣服》，獲得稱號《鏡城破壁者》。",
              "effects": {
                "consciousness": 22,
                "karma": 18,
                "addImprints": [
                  "devoured_mirror"
                ],
                "setFlags": {
                  "mirrorConquered": true
                },
                "power": -13
              }
            }
          },
          {
            "id": "c78_d_dark",
            "label": "連佢嘅黑暗面一齊吞噬！",
            "tone": "danger",
            "outcome": {
              "text": "破壞力暴增，眼神多咗幾分深不可測，寫入《鏡中臣服》印記！",
              "effects": {
                "power": 24,
                "karma": -14,
                "consciousness": 12,
                "addImprints": [
                  "devoured_mirror"
                ],
                "setFlags": {
                  "mirrorConquered": true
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
    "id": "C079",
    "pool": "F",
    "era": "both",
    "category": "虛空列車",
    "icon": "🚂",
    "title": "虛空列車的無名車廂",
    "weight": 9,
    "nodes": {
      "start": {
        "text": "荒原明明冇路軌，一列無聲滑行嘅漆黑蒸汽列車卻喺你面前停低。車門自動打開，最後一卡竟然坐住「已經死去嘅前世自己」，對你招手示意坐低。",
        "choices": [
          {
            "id": "c79_ticket",
            "label": "買張返程票，坐穩望住窗外星海",
            "tone": "neutral",
            "outcome": {
              "text": "窗外閃過無數未曾選擇過嘅人生，落車一刻反而更珍惜當下。",
              "effects": {
                "consciousness": 14,
                "threat": 12
              }
            }
          },
          {
            "id": "c79_door",
            "label": "行到車頭，強行推開終點站大門",
            "tone": "astral",
            "next": "n_door"
          },
          {
            "id": "c79_talk",
            "label": "坐低同前世嘅自己飲杯熱茶傾偈",
            "tone": "good",
            "outcome": {
              "text": "「原來上次衰喺『{lastEndingName}』呀……」前世微笑住拍你膊頭，並將一個舊標籤交返俾你。",
              "effects": {
                "consciousness": 18,
                "karma": 18,
                "inheritLastRunTag": true,
                "threat": 14
              }
            }
          }
        ]
      },
      "n_door": {
        "text": "終點站門後係一片閃爍數據與星砂嘅控制室，時間流速慢到幾乎靜止：",
        "choices": [
          {
            "id": "c79_dr_view",
            "label": "記低星空運行嘅高維圖譜",
            "tone": "astral",
            "outcome": {
              "text": "意識跳出平面思維，正式獲得 高維視界！",
              "effects": {
                "consciousness": 16,
                "addTags": [
                  "#高維視角"
                ],
                "threat": 14
              }
            }
          },
          {
            "id": "c79_dr_time",
            "label": "趁機撥慢自己身上嘅時間針",
            "tone": "gold",
            "outcome": {
              "text": "落車後你驚覺皮膚同氣力全部回春！",
              "effects": {
                "ageDelta": -10,
                "addTags": [
                  "#時間裂隙"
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
    "id": "C080",
    "pool": "F",
    "era": "both",
    "category": "時間奇遇",
    "icon": "⏳",
    "title": "時間商人的倒流沙漏",
    "weight": 10,
    "nodes": {
      "start": {
        "text": "兜帽底下浮住一雙銀色時鐘瞳孔。時間商人喺半空反轉一座琉璃沙漏，細砂竟然由下向上飛：「想倒退 15 年、快進 10 年，定你夠膽搶走佢？」",
        "choices": [
          {
            "id": "c80_rewind",
            "label": "請商人輕輕反轉手中嗰座琉璃沙漏",
            "tone": "astral",
            "outcome": {
              "text": "銀光閃過，歲月逆流！你嘅肉身瞬間重返青春，超出下限嘅逆轉光陰化作額外壽元底蘊注入脈絡，同時寫低偷時紀錄！",
              "effects": {
                "ageDelta": -15,
                "consciousness": -14,
                "maxAgeDelta": 6,
                "addTags": [
                  "#時間裂隙"
                ],
                "threat": 14
              }
            }
          },
          {
            "id": "c80_forward",
            "label": "叫佢撥快時間針，直接踏過眼前亂局",
            "tone": "gold",
            "next": "n_forward"
          },
          {
            "id": "c80_steal",
            "label": "趁佢轉身，出手硬搶倒流沙漏！",
            "tone": "danger",
            "outcomeCheck": {
              "baseChance": 0.44,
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
                  "add": 0.22
                }
              ],
              "success": {
                "text": "沙漏真係被你搶到手！逆轉時間洪流瞬間洗滌你嘅肉身與壽元根基，正式驚動《時間管理局》！",
                "effects": {
                  "ageDelta": -22,
                  "maxAgeDelta": 5,
                  "threat": 16,
                  "addTags": [
                    "#時間沙漏",
                    "#時間裂隙"
                  ],
                  "queueCards": [
                    {
                      "cardId": "C117",
                      "delay": [
                        3,
                        6
                      ],
                      "priority": 142
                    }
                  ]
                }
              },
              "fail": {
                "text": "時間風暴反噬彈開你，白白流失咗十年歲月……",
                "effects": {
                  "ageDelta": 8,
                  "consciousness": -18,
                  "threat": 16
                }
              }
            }
          }
        ]
      },
      "n_forward": {
        "text": "時間加速成一片模糊光帶，十年眨眼過去——",
        "choices": [
          {
            "id": "c80_f_safe",
            "label": "靜坐風中，任由十年塵埃掩埋舊跡",
            "tone": "good",
            "outcome": {
              "text": "當年追殺你嘅人好多已經金盆洗手甚至作古，殺機歸於平靜！",
              "effects": {
                "ageDelta": 10,
                "threat": -14,
                "removeTags": [
                  "#被通緝"
                ]
              }
            }
          },
          {
            "id": "c80_f_train",
            "label": "將十年閉關苦修濃縮於一息之間",
            "tone": "gold",
            "outcome": {
              "text": "出關一刻你眼神凌厲如劍，權能暴漲！",
              "effects": {
                "ageDelta": 10,
                "power": 22,
                "consciousness": 12
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C081",
    "pool": "F",
    "era": "both",
    "category": "記憶迷宮",
    "icon": "🌀",
    "title": "無盡迴廊的記憶迷宮",
    "weight": 9,
    "nodes": {
      "start": {
        "text": "白色長廊每一扇門背後都播住一段你忘記咗嘅片段。迷宮冇出口地圖，只有三個最強烈嘅記憶波動喺拉扯你：",
        "choices": [
          {
            "id": "c81_child",
            "label": "推開溫暖微光：搵返童年記憶",
            "tone": "good",
            "outcome": {
              "text": "夏夜屋頂嘅笑聲同糖水味撲面而來。再行出去時，你感覺內心堅韌得唔會再崩潰。",
              "effects": {
                "consciousness": 24,
                "karma": 18,
                "threat": 14
              }
            }
          },
          {
            "id": "c81_past_end",
            "label": "推開冰冷鐵門：睇返前世臨終畫面",
            "tone": "astral",
            "next": "n_past"
          },
          {
            "id": "c81_break",
            "label": "唔兜迷宮啦，一拳破牆而出！",
            "tone": "danger",
            "outcome": {
              "text": "磚牆碎作銀粉，你用最直接嘅力量硬生生闖返現實。",
              "effects": {
                "power": 16,
                "consciousness": -12,
                "addTags": [
                  "#自由意志"
                ]
              }
            }
          }
        ]
      },
      "n_past": {
        "text": "你睇見自己上一世面對「{lastEndingName}」最後嗰一秒嘅眼神——冇後悔，只有唔甘心。",
        "choices": [
          {
            "id": "c81_p_learn",
            "label": "汲取教訓並喚醒前世一個遺留標籤",
            "tone": "astral",
            "outcome": {
              "text": "痛楚化作經驗，你再度獲得一份前世印記標籤。",
              "effects": {
                "consciousness": 12,
                "inheritLastRunTag": true,
                "power": -14
              }
            }
          },
          {
            "id": "c81_p_burn",
            "label": "燒掉舊悔恨，只向前睇",
            "tone": "good",
            "outcome": {
              "text": "負擔清空，意識大幅回復。",
              "effects": {
                "consciousness": 20,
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
    "id": "C082",
    "pool": "F",
    "era": "both",
    "category": "時間閉環",
    "icon": "loop",
    "title": "鏡面湖上的時間裂隙",
    "weight": 10,
    "boostWhen": [
      {
        "when": {
          "anyTags": [
            "#時間裂隙",
            "#時間沙漏"
          ]
        },
        "mult": 2.6
      }
    ],
    "mutations": [
      {
        "when": {
          "allImprints": [
            "time_looped"
          ]
        },
        "badge": "閉環回響",
        "appendText": "裂隙入面站出嘅，正係上一次閉環中嘅未來自己！佢微笑住講出你上一世嘅結局「{lastEndingName}」，並將一枚發光嘅前世標籤遞入你掌心……",
        "addChoices": [
          {
            "id": "c82_loop_inherit",
            "label": "伸手接過未來自己遞來嘅微光信物",
            "tone": "astral",
            "isHiddenUnlock": true,
            "outcome": {
              "text": "跨時空嘅默契毋須多言！一縷星光烙入意識，你繼承咗上一世珍貴標籤兼回復滿神智。",
              "effects": {
                "consciousness": 18,
                "inheritLastRunTag": true,
                "addTags": [
                  "#時間裂隙"
                ],
                "threat": 14
              }
            }
          }
        ]
      }
    ],
    "nodes": {
      "start": {
        "text": "鏡面湖正中央嘅天空被撕開一道銀藍裂縫，時間喺入面同時向前同向後流。你隱約睇見「另一個時代嘅自己」正企喺裂縫對面。",
        "choices": [
          {
            "id": "c82_enter",
            "label": "深吸一口氣，踏入銀藍時間裂隙！",
            "tone": "astral",
            "next": "n_enter"
          },
          {
            "id": "c82_ask",
            "label": "隔空大喊問佢自己未來點樣死",
            "tone": "arcane",
            "outcome": {
              "text": "對面輕輕做咗幾個口型提醒你注意刀刃同紅字，你即刻警覺避開危機！",
              "effects": {
                "threat": -10,
                "consciousness": 18,
                "addTags": [
                  "#預知之眼"
                ],
                "power": -13
              }
            }
          },
          {
            "id": "c82_smash",
            "label": "撿起石頭打碎湖面鏡像拒絕干預",
            "tone": "good",
            "outcome": {
              "text": "水紋震盪散開裂縫，你以凡人姿態堅定守住自己嘅單線時間。",
              "effects": {
                "consciousness": 12,
                "karma": 18,
                "addTags": [
                  "#自由意志"
                ],
                "threat": 14
              }
            }
          }
        ]
      },
      "n_enter": {
        "text": "裂隙裡面星砂翻飛，三股截然不同嘅可能同時張開雙臂：",
        "choices": [
          {
            "id": "c82_en_youth",
            "label": "捉住裂隙裡飄浮嘅淡銀色時光碎片",
            "tone": "gold",
            "outcome": {
              "text": "時光回捲令人頭暈但舒爽無比，你偷走咗超過二十年光陰，同時引來時間管理局目光！",
              "effects": {
                "ageDelta": -22,
                "maxAgeDelta": 4,
                "addTags": [
                  "#時間裂隙"
                ],
                "threat": 12,
                "queueCards": [
                  {
                    "cardId": "C117",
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
            "id": "c82_en_loop",
            "label": "迎向裂隙對面嘅自己，輕輕相觸指尖",
            "tone": "astral",
            "outcome": {
              "text": "過去、現在、未來三個指尖同時重合！時間摺成無始無終嘅銀色莫比烏斯環……",
              "effects": {
                "addImprints": [
                  "time_looped"
                ],
                "grantTitles": [
                  "T22"
                ],
                "ending": "E17"
              }
            },
            "requires": {
              "minRuns": 1,
              "minStep": 12,
              "anyTags": [
                "#時間裂隙",
                "#時間沙漏"
              ]
            }
          },
          {
            "id": "c82_en_battle",
            "label": "只吸收平行自己嘅戰鬥記憶就撤回",
            "tone": "arcane",
            "outcome": {
              "text": "上百場生死決戰經驗瞬間灌入神經，力量大幅躍升！",
              "effects": {
                "power": 22,
                "consciousness": 14,
                "addTags": [
                  "#時間裂隙"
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
    "id": "C083",
    "pool": "F",
    "era": "both",
    "category": "星海奇觀",
    "icon": "🐋",
    "title": "星海巨鯨的歌聲",
    "weight": 9,
    "nodes": {
      "start": {
        "text": "今夜雲海變成透明星河，一隻長達千米嘅發光巨鯨緩緩游過山峰！佢發出嘅低沉鯨歌，令全大陸嘅靈魂都一齊安靜落嚟。",
        "choices": [
          {
            "id": "c83_ride",
            "label": "趁巨鯨低掠，躍上佢發光嘅脊背！",
            "tone": "astral",
            "next": "n_ride"
          },
          {
            "id": "c83_record",
            "label": "將鯨歌旋律錄成一道精神護盾",
            "tone": "good",
            "outcome": {
              "text": "日後再面對古神低語或恐懼幻覺，腦海只要響起呢段歌聲就可以穩住自己！",
              "effects": {
                "consciousness": 22,
                "karma": 18,
                "removeTags": [
                  "#古神低語"
                ],
                "power": -12
              }
            }
          },
          {
            "id": "c83_hunt",
            "label": "瘋狂出手想狩獵星鯨奪取星核",
            "tone": "danger",
            "outcome": {
              "text": "鯨尾輕輕一掃就將你轟落幾里外！雖然掠走一小塊星晶，但天怒人怨。",
              "effects": {
                "power": 16,
                "karma": -24,
                "threat": 20,
                "consciousness": -14
              }
            }
          }
        ]
      },
      "n_ride": {
        "text": "站喺巨鯨背上穿越大氣層邊緣，整顆星球好似一粒藍色玻璃珠咁轉動——",
        "choices": [
          {
            "id": "c83_r_view",
            "label": "張開雙臂，靜靜凝望腳下呢顆藍色星珠",
            "tone": "astral",
            "outcome": {
              "text": "呢一刻你終於明白何謂渺小與無限。獲得 高維視界！",
              "effects": {
                "consciousness": 20,
                "karma": 12,
                "addTags": [
                  "#高維視角"
                ],
                "threat": 14
              }
            }
          },
          {
            "id": "c83_r_star",
            "label": "捧起鯨翼抖落嘅那點溫熱星塵",
            "tone": "gold",
            "outcome": {
              "text": "星屑落入掌心暖融融，成為未來引路燈塔。",
              "effects": {
                "consciousness": 12,
                "addTags": [
                  "#星辰火種"
                ],
                "power": -16
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C084",
    "pool": "F",
    "era": "both",
    "category": "夢境工坊",
    "icon": "🌙",
    "title": "夢境織造者的工坊",
    "weight": 9,
    "mutations": [
      {
        "when": {
          "originIds": [
            "dream_weaver"
          ]
        },
        "badge": "前世宿命：夢境織者",
        "text": "你一踏入懸滿銀絲嘅舊工坊，眼帶黑眼圈嘅織夢大師竟然鬆咗口大氣，急步迎上嚟行禮：「織夢前輩你終於返嚟睇檔喇！今晩個夢網穿咗個大窿，呢把銀梭除咗你之外冇人接得住——補網、改國王個夢，抑或重織自己個避風港？」"
      }
    ],
    "nodes": {
      "start": {
        "text": "你無意間闖入一座懸滿銀絲嘅舊工坊，無數睡夢喺半空微微發光。眼帶黑眼圈嘅織夢大師一望見你清澈見底嘅凡人意識，雙眼一亮即刻塞把木梭入你手：「難得撞到個心神咁靜嘅生面口！今晩個夢網穿咗個窿，幫手補好、偷偷改國王個夢，抑或織個避風港俾自己？」",
        "choices": [
          {
            "id": "c84_mend",
            "label": "用心修補整張城邦夢網",
            "tone": "good",
            "outcome": {
              "text": "幾萬人今晚同時發咗場好夢，善業同意識清淨度大大提升！",
              "effects": {
                "consciousness": 18,
                "power": -14,
                "karma": 18,
                "threat": -6
              }
            }
          },
          {
            "id": "c84_king",
            "label": "偷偷鑽入國王夢境，勸佢主動退位！",
            "tone": "gold",
            "next": "n_king"
          },
          {
            "id": "c84_haven",
            "label": "只為自己編織一座永不崩塌嘅意識避風港",
            "tone": "astral",
            "outcome": {
              "text": "獲得 織夢絲線 守護，意識變得堅不可摧。",
              "effects": {
                "consciousness": 24,
                "addTags": [
                  "#夢境織網"
                ],
                "threat": 14
              }
            }
          }
        ]
      },
      "n_king": {
        "text": "國王喺夢中仍然緊抱住金冠唔肯放手，你打算點樣說服佢？",
        "choices": [
          {
            "id": "c84_k_peace",
            "label": "俾佢睇見太平盛世與自己安享晚年",
            "tone": "good",
            "outcome": {
              "text": "第二朝國王居然神清氣爽宣佈減稅退位，天下拍爛手掌！",
              "effects": {
                "power": -12,
                "karma": 14,
                "threat": -6
              }
            }
          },
          {
            "id": "c84_k_scare",
            "label": "放入一場血染王座嘅惡夢嚇醒佢",
            "tone": "danger",
            "outcome": {
              "text": "國王嚇到瘋狂收縮權力，你趁勢撈取唔少政治籌碼。",
              "effects": {
                "power": 16,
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
    "id": "C085",
    "pool": "F",
    "era": "both",
    "category": "古神夢囈",
    "icon": "🌫️",
    "title": "沉睡古神的夢囈小鎮",
    "weight": 9,
    "nodes": {
      "start": {
        "text": "整條山鎮嘅居民都睜住雙眼行來行去，口裡整齊唸誦住同一句古怪音節——鎮底深處沉睡住一尊古老存在，正準備喺夢中轉身！",
        "choices": [
          {
            "id": "c85_wake",
            "label": "敲響大鐘喚醒所有居民逃命！",
            "tone": "good",
            "outcome": {
              "text": "雖然震撼到幾個居民暈低，但全鎮逃出夢囈範圍，你嘅善業暴升。",
              "effects": {
                "consciousness": 14,
                "power": -14,
                "karma": 18,
                "threat": -6
              }
            }
          },
          {
            "id": "c85_sync",
            "label": "順應夢囈頻率，偷取一點禁忌力量",
            "tone": "danger",
            "next": "n_sync"
          },
          {
            "id": "c85_star",
            "label": "將胸口星輝緩緩按向微震嘅青石地",
            "tone": "astral",
            "requires": {
              "allTags": [
                "#星辰火種"
              ]
            },
            "hiddenWhenLocked": true,
            "outcome": {
              "text": "銀藍光芒穿透地殼令古神重新熟睡！你獲得稱號《虛空聆聽者》與大量清明！",
              "effects": {
                "consciousness": 13,
                "power": 16,
                "karma": 20,
                "threat": 16,
                "removeTags": [
                  "#古神低語"
                ],
                "setFlags": {
                  "elderResisted": true
                }
              }
            }
          }
        ]
      },
      "n_sync": {
        "text": "龐大又混亂嘅古神知識塞爆你腦海，你要硬接定見好就收？",
        "choices": [
          {
            "id": "c85_s_all",
            "label": "咬牙撐住吸收禁忌力量！",
            "tone": "danger",
            "outcome": {
              "text": "力量爆升，但腦裡開始日夜迴盪住 深海低語……",
              "effects": {
                "power": 24,
                "consciousness": -16,
                "addTags": [
                  "#古神低語"
                ],
                "queueCards": [
                  {
                    "cardId": "C103",
                    "delay": [
                      3,
                      6
                    ],
                    "priority": 136
                  }
                ],
                "setFlags": {
                  "elderResisted": true
                }
              }
            }
          },
          {
            "id": "c85_s_stop",
            "label": "即刻掩耳撤退保住神智",
            "tone": "neutral",
            "outcome": {
              "text": "賺咗少少秘術感覺就即閃，相當聰明。",
              "effects": {
                "power": 16,
                "consciousness": 12,
                "threat": 17
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C086",
    "pool": "F",
    "era": "both",
    "category": "平行世界",
    "icon": "🚪",
    "title": "平行世界的交叉門",
    "weight": 9,
    "nodes": {
      "start": {
        "text": "破舊酒館後門一推開竟然唔係後巷，而係另一個正落住紫雨嘅平行世界！對面企住一個同樣經歷過無數危機嘅你：「唔夠時間傾偈啦，快啲揀一樣交換！」",
        "choices": [
          {
            "id": "c86_weapon",
            "label": "互相交換手頭最強嘅武器與經驗",
            "tone": "gold",
            "outcome": {
              "text": "你遞出舊劍換嚟一把沾住異界星塵嘅神兵，戰鬥力暴增！",
              "effects": {
                "power": 20,
                "addTags": [
                  "#破曉聖劍"
                ],
                "threat": 15
              }
            }
          },
          {
            "id": "c86_age",
            "label": "與對面嘅自己交換一點時間氣息",
            "tone": "astral",
            "next": "n_age"
          },
          {
            "id": "c86_coop",
            "label": "兩位自己聯手打退門口追來嘅異界獵犬！",
            "tone": "good",
            "outcome": {
              "text": "背靠背作戰爽到震！擊退敵人後兩人擊掌告別，身心雙豐收。",
              "effects": {
                "consciousness": 16,
                "power": 12,
                "karma": 16,
                "threat": 14
              }
            }
          }
        ]
      },
      "n_age": {
        "text": "平行世界嘅你已經活到接近永生邊緣，笑住話：「反正呢邊時間唔同，分你啲好唔好？」",
        "choices": [
          {
            "id": "c86_a_take",
            "label": "爽快接過十年份量嘅時間精華",
            "tone": "good",
            "outcome": {
              "text": "整副身體精神抖擻，仲偷學咗少少時間裂隙法則。",
              "effects": {
                "ageDelta": -6,
                "addTags": [
                  "#時間裂隙"
                ],
                "consciousness": -12
              }
            }
          },
          {
            "id": "c86_a_share",
            "label": "公平互贈一段最清醒嘅記憶",
            "tone": "astral",
            "outcome": {
              "text": "雙重智慧合一，意識穩如泰山。",
              "effects": {
                "consciousness": 20,
                "karma": 16,
                "power": -12
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C087",
    "pool": "F",
    "era": "both",
    "category": "心靈燈塔",
    "icon": "🗼",
    "title": "意識之海的燈塔",
    "weight": 9,
    "boostWhen": [
      {
        "when": {
          "maxStats": {
            "consciousness": 38
          }
        },
        "mult": 5.5
      }
    ],
    "nodes": {
      "start": {
        "text": "當你疲憊到幾乎忘記自己個名嗰陣，黑沉沉嘅意識之海遠處突然亮起一座孤獨石造燈塔。裡面放住一盞仲未熄滅嘅長明油燈。",
        "choices": [
          {
            "id": "c87_light",
            "label": "傾注餘力點亮燈塔，重塑自我！",
            "tone": "good",
            "outcome": {
              "text": "溫暖白光掃散所有雜訊與噩夢！你嘅意識大幅回復，重新記起自己點解而行。",
              "effects": {
                "consciousness": 24,
                "power": -12,
                "karma": 14,
                "threat": -6,
                "removeTags": [
                  "#古神低語"
                ]
              }
            }
          },
          {
            "id": "c87_share",
            "label": "分出一點燈火照亮周圍迷失靈魂",
            "tone": "astral",
            "next": "n_share"
          },
          {
            "id": "c87_extinguish",
            "label": "累到極點……伸手熄滅燈光擁抱虛空",
            "tone": "danger",
            "outcome": {
              "text": "最後一點光滅咗，意識慢慢沉入絕對靜止之中……",
              "effects": {
                "ending": "E08"
              }
            }
          }
        ]
      },
      "n_share": {
        "text": "幾十個微弱光影圍住燈塔微笑致謝，反過來替你築起一道溫柔心靈堤壩：",
        "choices": [
          {
            "id": "c87_sh_stay",
            "label": "安心留喺光芒入面歇一歇",
            "tone": "good",
            "outcome": {
              "text": "如獲新生般徹底清醒！業力亦同時大幅回暖。",
              "effects": {
                "consciousness": 24,
                "karma": 22,
                "power": -15
              }
            }
          },
          {
            "id": "c87_sh_spark",
            "label": "將周圍微弱光點輕輕收歸掌心",
            "tone": "astral",
            "outcome": {
              "text": "萬點微光收進胸口化作 微溫星光，成為永生之路嘅好拍檔。",
              "effects": {
                "consciousness": 22,
                "karma": 14,
                "addTags": [
                  "#星辰火種"
                ],
                "power": -16
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C088",
    "pool": "F",
    "era": "both",
    "category": "命運真相",
    "icon": "🔮",
    "title": "預言家的水晶球破裂",
    "weight": 9,
    "nodes": {
      "start": {
        "text": "盲眼星象師帳篷內，一顆記錄住成條大陸未來百年嘅水晶球突然「啪」一聲裂成滿地星片！老星象師驚叫：「唔好掂最大嗰塊——你會睇見設計呢個世界嘅『手』！」",
        "choices": [
          {
            "id": "c88_rebuild",
            "label": "用耐心同秘術幫佢重組水晶球",
            "tone": "good",
            "outcome": {
              "text": "星象師感激萬分，幫你洗去唔少隱藏危險並回贈祝福。",
              "effects": {
                "consciousness": 16,
                "power": -14,
                "karma": 13,
                "threat": -6
              }
            }
          },
          {
            "id": "c88_swallow",
            "label": "偷偷吞下一片發光碎片強化預知",
            "tone": "gold",
            "fateFlip": {
              "title": "星象碎晶・盲吞預知",
              "subtitle": "三片閃爍碎晶倒映唔同命運——天機入瞳、略窺吉凶，抑或碎晶割神？",
              "outcomes": {
                "great": {
                  "label": "大吉奇遇",
                  "headline": "天機入瞳・預知覺醒",
                  "text": "星屑融入瞳孔一刻，萬千線索井然排開！你獲得極致清醒同預知直覺。",
                  "effects": {
                    "consciousness": 18,
                    "power": 16,
                    "addTags": [
                      "#預知之眼"
                    ],
                    "threat": 18
                  },
                  "sound": "immortal"
                },
                "mid": {
                  "label": "中等收穫",
                  "headline": "金屑閃影・略窺吉凶",
                  "text": "眼底閃過金屑，雖有輕微刺痛並惹來星象師疑惑，但確實多咗份預知直覺。",
                  "effects": {
                    "consciousness": 12,
                    "power": 14,
                    "threat": 12,
                    "addTags": [
                      "#預知之眼"
                    ]
                  }
                },
                "peril": {
                  "label": "驚險代價",
                  "headline": "碎晶割神・幻象反噬",
                  "text": "太多未來碎片同時炸入腦海！你痛到跌坐帳篷地上，引來外界警覺。",
                  "effects": {
                    "consciousness": -14,
                    "threat": 18
                  },
                  "sound": "demon"
                }
              }
            }
          },
          {
            "id": "c88_peek",
            "label": "直視最大嗰塊碎片，窺探造物主真相！",
            "tone": "astral",
            "next": "n_peek"
          }
        ]
      },
      "n_peek": {
        "text": "你竟然睇見一層又一層文字卡片、浮動嘅數值、仲有螢幕對面正思考下一個選擇嘅目光……",
        "choices": [
          {
            "id": "c88_p_smile",
            "label": "向「設計者」微笑致意，保持高維清醒",
            "tone": "astral",
            "outcome": {
              "text": "成個人間嘅限制仿佛鬆綁咗少少！獲得 高維視界 與 不羈意志。",
              "effects": {
                "consciousness": 18,
                "addTags": [
                  "#高維視角",
                  "#自由意志"
                ],
                "power": -14
              }
            }
          },
          {
            "id": "c88_p_shiver",
            "label": "心跳加速，急急移開視線返去當下",
            "tone": "neutral",
            "outcome": {
              "text": "少少頭暈，不過意識依然牢牢喺手。",
              "effects": {
                "consciousness": -14,
                "power": 18
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C089",
    "pool": "F",
    "era": "both",
    "category": "心靈洗禮",
    "icon": "🌊",
    "title": "遺忘之河的洗禮",
    "weight": 10,
    "boostWhen": [
      {
        "when": {
          "anyTags": [
            "#惡魔契約",
            "#被通緝",
            "#白塔公敵",
            "#古神低語",
            "#深淵詛咒",
            "#法老印記"
          ]
        },
        "mult": 2.2
      }
    ],
    "nodes": {
      "start": {
        "text": "灰銀色河水靜靜流動，飲一啖就可以洗去身上一個最討厭嘅烙印或者一段噩夢——代價係同時要抹走一小段無害記憶。",
        "choices": [
          {
            "id": "c89_cleanse",
            "label": "蹲落河邊，捧起一掬灰銀色涼水",
            "tone": "good",
            "next": "n_cleanse"
          },
          {
            "id": "c89_refuse",
            "label": "拒絕遺忘，堅持背負住所有過去行落去",
            "tone": "astral",
            "outcome": {
              "text": "「好嘅壞嘅都係我自己。」呢份執著令你嘅意識變得極度凝實。",
              "effects": {
                "consciousness": 18,
                "karma": 18,
                "addTags": [
                  "#自由意志"
                ],
                "threat": 14
              }
            }
          }
        ]
      },
      "n_cleanse": {
        "text": "涼透心脾嘅河水準備沖刷你身上嘅沉重枷鎖：",
        "choices": [
          {
            "id": "c89_c_neg",
            "label": "將河水灑向臂上嗰道最沉重嘅舊烙印",
            "tone": "good",
            "outcome": {
              "text": "一陣灰煙離體散入河面，背後多年沉重感覺瞬間減輕晒！",
              "effects": {
                "consciousness": 18,
                "threat": 12,
                "removeOneNegativeTag": true
              }
            }
          },
          {
            "id": "c89_c_threat",
            "label": "將河水撒向來時嘅泥路，抹去氣息",
            "tone": "neutral",
            "outcome": {
              "text": "仇家嘅記憶彷彿同時模糊咗少少，世界突然清靜返晒。",
              "effects": {
                "threat": 12,
                "consciousness": 14
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C090",
    "pool": "F",
    "era": "mortal",
    "category": "時間鐘樓",
    "icon": "🕰️",
    "title": "逆時鐘樓的十二聲響",
    "weight": 9,
    "nodes": {
      "start": {
        "text": "一座指針倒行嘅巨型鐘樓正準備敲響第十二下。鐘樓守門人緊張問你：「停喺第 11 響保凡人安穩，敲第 12 響撕開永生門縫，抑或拆咗呢座怪鐘？」",
        "choices": [
          {
            "id": "c90_stop11",
            "label": "拉停鐘繩，停留喺第 11 響保凡人身份",
            "tone": "good",
            "outcome": {
              "text": "你保留住凡人真實溫度，並獲贈十年安康歲月與滿格清明。",
              "effects": {
                "consciousness": 14,
                "karma": 12,
                "threat": 14
              }
            }
          },
          {
            "id": "c90_ring12",
            "label": "用力拉下鐘繩，敲響第十二聲巨響",
            "tone": "astral",
            "next": "n_ring12"
          },
          {
            "id": "c90_destroy",
            "label": "拆毀逆時齒輪，令時間恢復正常",
            "tone": "neutral",
            "outcome": {
              "text": "整條山谷恢復咗自然日出日落，時間裂隙平靜下嚟，獲賜 不羈意志。",
              "effects": {
                "power": 16,
                "karma": 12,
                "threat": 14,
                "addTags": [
                  "#自由意志"
                ]
              }
            }
          }
        ]
      },
      "n_ring12": {
        "text": "「噹——！」第十二聲鐘響震碎雲層，時間洪流即刻衝擊你凡人軀體！",
        "choices": [
          {
            "id": "c90_r_cross",
            "label": "咬牙穿過門縫，奪取時空不朽！",
            "tone": "astral",
            "outcomeCheck": {
              "baseChance": 0.4,
              "stat": "consciousness",
              "scale": 0.006,
              "bonuses": [
                {
                  "when": {
                    "anyTags": [
                      "#時間裂隙",
                      "#時間沙漏",
                      "#自由意志"
                    ]
                  },
                  "add": 0.25
                }
              ],
              "success": {
                "text": "齒輪停格喺無限符號之上！你成功跨入永生紀元，從此唔受老死束縛！",
                "effects": {
                  "consciousness": 12,
                  "power": 12,
                  "setImmortal": "逆時鐘樓門縫",
                  "addTags": [
                    "#時間裂隙"
                  ],
                  "threat": 18
                },
                "sound": "immortal"
              },
              "fail": {
                "text": "門縫只閃開咗兩秒就合返，好彩偷到十幾年青春回春！",
                "effects": {
                  "ageDelta": -12,
                  "consciousness": -18,
                  "addTags": [
                    "#時間裂隙"
                  ]
                }
              }
            }
          },
          {
            "id": "c90_r_skim",
            "label": "只伸手撈走一點青春時間砂",
            "tone": "gold",
            "outcome": {
              "text": "年輕咗十四年，既安全又抵玩。",
              "effects": {
                "ageDelta": -14,
                "addTags": [
                  "#時間裂隙"
                ],
                "consciousness": -12
              }
            }
          }
        ]
      }
    }
  }
];

/* ==========================================================================
   《意識之途：無盡命運》 — 特殊隱藏彩蛋、半路突襲與前世宿敵卡池（C121–C126）
     - C121《雙重宿命的裂響》：同一世後天覺醒 2 個以上宿命標籤
     - C122《無名者的石碑》：第 5–7 段仍保持零宿命標籤嘅純粹凡人
     - C123–C125：高殺機／樹大招風觸發嘅半路突襲緊急遭遇
     - C126《鏡中殘影：前世的審判》：第 2 世起第二／三幕必定觸發嘅前世自己宿敵事件
   ========================================================================== */

export const POOL_SPECIAL = [
  {
    "id": "C121",
    "pool": "SPECIAL",
    "era": "both",
    "category": "宿命衝突",
    "icon": "spark",
    "title": "雙重宿命的裂響",
    "isCausal": true,
    "weight": 28,
    "requires": {
      "minStep": 4,
      "minDestinyTags": 2
    },
    "boostWhen": [
      {
        "when": {
          "minDestinyTags": 2
        },
        "mult": 3.5
      }
    ],
    "nodes": {
      "start": {
        "text": "夜行之間，你胸口突然響起兩聲截然不同嘅鐘鳴！兩股各自屬於唔同道路嘅宿命之力喺你意識深處劇烈衝撞，眼前緩緩浮現兩道散發金藍光芒嘅自己虛影，異口同聲逼問：「呢副身軀，究竟歸邊一條路？」",
        "choices": [
          {
            "id": "c121_fuse",
            "label": "唔退半步，強行將兩股衝突嘅命運揉合為一",
            "next": "n_fuse"
          },
          {
            "id": "c121_suppress",
            "label": "壓制其中一道雜音，換取極致純粹嘅心境",
            "next": "n_suppress"
          },
          {
            "id": "c121_cancel",
            "label": "順勢引導兩股宿命對撞抵銷，震散所有牽纏",
            "next": "n_cancel"
          }
        ]
      },
      "n_fuse": {
        "text": "兩道虛影同時伸手扣住你雙肩，撕裂感沿住脊柱直衝腦海——要守住自我將佢哋強行熔鑄，定係放開執念任由兩股火光同焚？",
        "choices": [
          {
            "id": "c121_f_will",
            "label": "咬牙以清醒意志作爐鼎，硬生生鑄成一體",
            "outcomeCheck": {
              "baseChance": 0.46,
              "stat": "consciousness",
              "scale": 0.008,
              "bonuses": [
                {
                  "when": {
                    "anyTags": [
                      "#自由意志",
                      "#夢境織網",
                      "#凡人本心"
                    ]
                  },
                  "add": 0.18
                }
              ],
              "success": {
                "text": "金藍兩道光影喺一陣震耳裂響後竟然融化成柔和星金！你體內唔再有爭奪，反而多咗一股超越單一宿命嘅異變共鳴——似乎距離掌握自己嘅法則又近咗一步。",
                "effects": {
                  "consciousness": 16,
                  "power": 19,
                  "karma": 14,
                  "threat": 16,
                  "addTags": [
                    "#雙重宿命"
                  ]
                }
              },
              "fail": {
                "text": "光影炸裂震得你嘴角溢血！雖然強行壓落咗半股力量，但腦海仍然嗡嗡作響，四周亦隱約有人感應到呢股異常波動。",
                "effects": {
                  "consciousness": -16,
                  "power": 18,
                  "threat": 14
                }
              }
            }
          },
          {
            "id": "c121_f_echo",
            "label": "敞開雙臂，任由兩股宿命互相燃燒共鳴",
            "outcome": {
              "text": "強烈熱流燒走你身上幾層遲疑，換來狂暴嘅力量感，但意識亦被炙烤得隱隱發痛。",
              "effects": {
                "power": 20,
                "consciousness": -16,
                "threat": 18,
                "addTags": [
                  "#雙重宿命"
                ]
              }
            }
          }
        ]
      },
      "n_suppress": {
        "text": "雜音開始退散，你只需要決定：今刻嘅自己，想留低邊一種感覺？",
        "choices": [
          {
            "id": "c121_s_power",
            "label": "留住鋒利果決嗰份力道",
            "outcome": {
              "text": "冗餘嘅念頭被一刀切開，你嘅目光變得冷冽如刃，行動比以前乾脆得多。",
              "effects": {
                "consciousness": 14,
                "power": 14,
                "threat": 14
              }
            }
          },
          {
            "id": "c121_s_clear",
            "label": "留住平靜透徹嗰份清醒",
            "outcome": {
              "text": "一場無形暴雨停歇之後，意識海清澈得望得見底，連身上纏住嘅一道舊枷鎖都悄然鬆開。",
              "effects": {
                "consciousness": 22,
                "karma": 14,
                "removeOneNegativeTag": true,
                "power": -15
              }
            }
          }
        ]
      },
      "n_cancel": {
        "text": "兩股宿命即將喺掌心相撞湮滅，你打算將餘波導向邊度？",
        "choices": [
          {
            "id": "c121_c_out",
            "label": "向外震散，一口氣抹走纏身嘅殺機與眼線",
            "outcome": {
              "text": "無聲衝擊波掃過十里夜霧，所有追蹤你氣息嘅羅盤同線索同時失靈！你終於可以輕裝上路。",
              "effects": {
                "threat": 18,
                "consciousness": 18,
                "removeTags": [
                  "#被通緝"
                ]
              }
            }
          },
          {
            "id": "c121_c_in",
            "label": "收歸體內化作溫和餘暉，滋養凡軀",
            "outcome": {
              "text": "喧囂盡退，只留下一口異常溫厚嘅元氣緩緩流過胸口，歲月似乎對你溫柔咗幾分。",
              "effects": {
                "threat": -14,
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
    "id": "C122",
    "pool": "SPECIAL",
    "era": "mortal",
    "category": "凡人彩蛋",
    "icon": "pillar",
    "title": "無名者的石碑",
    "isCausal": true,
    "weight": 55,
    "requires": {
      "minStep": 5,
      "maxStep": 7,
      "maxDestinyTags": 0
    },
    "boostWhen": [
      {
        "when": {
          "maxDestinyTags": 0,
          "minStep": 5,
          "maxStep": 7
        },
        "mult": 6
      }
    ],
    "nodes": {
      "start": {
        "text": "行到荒原深處，一座冇刻任何文字嘅青石碑竟然喺你靠近時亮起柔和微光。石碑傳來一道溫厚低聲：「王冠、賭局、星火、禁書……你行咗咁遠，仍然冇俾任何宿命定義。無名嘅凡人，你想留低啲咩？」",
        "choices": [
          {
            "id": "c122_carve",
            "label": "伸手喺石碑上，刻下屬於自己嘅名字",
            "next": "n_carve"
          },
          {
            "id": "c122_shatter",
            "label": "拾起石塊砸碎無字碑，連「無名者」都唔肯被稱呼",
            "next": "n_shatter"
          },
          {
            "id": "c122_rest",
            "label": "乜都唔改亦唔問，只係靠住石碑安靜歇一晚",
            "outcome": {
              "text": "石碑餘溫陪你瞓咗今世最安穩嘅一覺。天光再醒時，身心輕盈得似卸低咗所有塵埃。",
              "effects": {
                "consciousness": 16,
                "power": -14,
                "karma": 14,
                "threat": -6
              }
            }
          }
        ]
      },
      "n_carve": {
        "text": "你指尖掂到溫熱石面，金光靜靜沿著每一筆劃流動。你想用咩心情刻低呢個名字？",
        "choices": [
          {
            "id": "c122_cv_gratitude",
            "label": "平靜寫落，多謝自己仍然記得做凡人嘅溫度",
            "outcome": {
              "text": "石碑化作一縷暖金色光點融入胸口！你覺醒咗 凡人本心——從此無論係古神低語抑或深淵誘惑，都好難再動搖你嘅靈台。",
              "effects": {
                "consciousness": 14,
                "power": -14,
                "karma": 18,
                "threat": -6,
                "maxAgeDelta": 8,
                "addTags": [
                  "#凡人本心"
                ]
              }
            }
          },
          {
            "id": "c122_cv_vow",
            "label": "用力刻深，立誓永遠唔向神魔低頭",
            "outcome": {
              "text": "碑面震出一圈澄澈金紋！覺醒 凡人本心 之餘，骨子裡亦多咗一份唔怕強權嘅底氣。",
              "effects": {
                "consciousness": 13,
                "power": 16,
                "karma": 16,
                "threat": 14,
                "maxAgeDelta": 7,
                "addTags": [
                  "#凡人本心"
                ]
              }
            }
          }
        ]
      },
      "n_shatter": {
        "text": "無字石碑轟然裂開，碎石之中飄出一點自由嘅微風同溫熱石芯——",
        "choices": [
          {
            "id": "c122_sh_walk",
            "label": "唔回頭，拍拍衣塵繼續獨行",
            "outcome": {
              "text": "風聲喺背後大笑三聲，似係為你呢份徹底唔受拘束嘅傲氣喝采。",
              "effects": {
                "consciousness": 16,
                "power": 12,
                "karma": -12,
                "threat": 9,
                "addTags": [
                  "#自由意志"
                ]
              }
            }
          },
          {
            "id": "c122_sh_shard",
            "label": "收起嗰塊溫熱石芯留作念想",
            "outcome": {
              "text": "石芯唔會俾你任何頭銜，只係靜靜護住你唔易迷失於荒唐亂世。",
              "effects": {
                "consciousness": 14,
                "power": 18,
                "threat": 14
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C123",
    "pool": "SPECIAL",
    "era": "both",
    "category": "半路突襲",
    "icon": "blade",
    "title": "暗巷半路伏擊",
    "isCausal": true,
    "isAmbush": true,
    "weight": 0,
    "nodes": {
      "start": {
        "text": "你前行到一半，四周燈火驟滅，屋簷之上同時落下三條黑影！領頭女刺客低聲冷笑：「有人出高價買你項上人頭——呢條路，唔到你話繼續行就繼續行！」",
        "choices": [
          {
            "id": "c123_fight",
            "label": "拔刃硬頂，以一身權能強行殺出包圍圈",
            "outcomeCheck": {
              "baseChance": 0.44,
              "stat": "power",
              "scale": 0.008,
              "bonuses": [
                {
                  "when": {
                    "minStats": {
                      "consciousness": 70
                    }
                  },
                  "add": 0.12
                }
              ],
              "success": {
                "text": "寒光交錯之間，你反手震開領頭暗刃，趁黑影錯愕一刻衝出長巷！雖然肩頭劃開血口，但總算保住性命。",
                "effects": {
                  "power": 14,
                  "threat": 18,
                  "consciousness": -14,
                  "ageDelta": 2
                }
              },
              "fail": {
                "text": "毒刃掠過肋骨，火辣痛楚直衝腦門！你跌撞逃出封鎖線，氣息散亂，懸賞令亦變得更刺眼。",
                "effects": {
                  "consciousness": -14,
                  "power": -16,
                  "threat": 18,
                  "ageDelta": 4
                }
              }
            }
          },
          {
            "id": "c123_bribe",
            "label": "擲出隨身財寶製造混亂，借夜霧抽身",
            "outcome": {
              "text": "金幣砸開石板聲吸引咗刺客分神，你趁亂翻過矮牆甩開追蹤，但元氣與底氣都有所損耗。",
              "effects": {
                "threat": -11,
                "power": -18,
                "consciousness": -12
              }
            }
          },
          {
            "id": "c123_trump_dragon",
            "label": "喚醒胸口銀龍護鱗，硬接致命合擊並反震全場",
            "requires": {
              "anyTags": [
                "#龍鱗庇護"
              ]
            },
            "hiddenWhenLocked": true,
            "outcome": {
              "text": "刺客利刃劈上胸口一刻，銀白龍鱗虛影驟然展開！強橫龍威反手將三名暗殺者掀飛撞牆，對方驚恐遁逃。",
              "effects": {
                "consciousness": 12,
                "power": -14,
                "threat": 18,
                "removeTags": [
                  "#龍鱗庇護"
                ]
              }
            }
          },
          {
            "id": "c123_trump_shadow",
            "label": "亮出暗影公會暗記，喝令領頭刺客停手退散",
            "requires": {
              "anyTags": [
                "#影之盟友"
              ]
            },
            "hiddenWhenLocked": true,
            "outcome": {
              "text": "女刺客瞥見你掌心舊信物，刃鋒瞬間收起：「原來係自己人……今次張單，我幫你撕咗佢。」",
              "effects": {
                "threat": -14,
                "consciousness": 14,
                "karma": -12,
                "power": -15
              }
            }
          },
          {
            "id": "c123_trump_blade",
            "label": "拔出破曉聖劍，一劍斬斷暗巷殺陣",
            "requires": {
              "anyTags": [
                "#破曉聖劍",
                "#聖劍覺醒"
              ]
            },
            "hiddenWhenLocked": true,
            "outcome": {
              "text": "金白劍弧照亮成條夜街！刀陣應聲崩碎，餘下刺客連抬頭都唔敢便狼狽散去。",
              "effects": {
                "consciousness": 12,
                "power": -14,
                "karma": 12,
                "threat": 18
              }
            }
          },
          {
            "id": "c123_trump_decoy",
            "label": "動用替死鬼情報，引刺客撲向錯咗嘅目標",
            "requires": {
              "anyTags": [
                "#假國王替死鬼"
              ]
            },
            "hiddenWhenLocked": true,
            "outcome": {
              "text": "你早已將假行蹤放出去，伏擊圈撲咗個空！等刺客發現受騙時，你早已行到幾里之外。",
              "effects": {
                "threat": -14,
                "removeTags": [
                  "#假國王替死鬼"
                ]
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C124",
    "pool": "SPECIAL",
    "era": "both",
    "category": "半路突襲",
    "icon": "tower",
    "title": "白塔攔路封鎖",
    "isCausal": true,
    "isAmbush": true,
    "weight": 0,
    "nodes": {
      "start": {
        "text": "前方道路忽然豎起白銀鐵柵，數名白塔審判騎士踏出霧幕，長戟齊指你咽喉：「異數！你嘅氣息已經驚動聖座，即刻跪低受審，否則當場格殺！」",
        "choices": [
          {
            "id": "c124_break",
            "label": "蓄起全身氣機，硬撼白銀封鎖陣衝出去",
            "outcomeCheck": {
              "baseChance": 0.42,
              "stat": "power",
              "scale": 0.0085,
              "bonuses": [
                {
                  "when": {
                    "minStats": {
                      "karma": 20
                    }
                  },
                  "add": 0.1
                }
              ],
              "success": {
                "text": "你硬接長戟震盪突破石關，騎士隊陣腳大亂！雖令教會對你更加忌憚，但總算贏得喘息空間。",
                "effects": {
                  "power": 16,
                  "threat": 16,
                  "consciousness": -14,
                  "karma": -14,
                  "setFlags": {
                    "inquisitionBreakout": true
                  }
                }
              },
              "fail": {
                "text": "聖光鎖鏈擦傷雙臂，劇痛之下被逼退回石階，白塔正式喺沿途張貼更高額追捕令。",
                "effects": {
                  "consciousness": -14,
                  "power": -18,
                  "threat": 18,
                  "addTags": [
                    "#白塔公敵"
                  ],
                  "setFlags": {
                    "inquisitionBreakout": true
                  }
                }
              }
            }
          },
          {
            "id": "c124_submit",
            "label": "低頭繳出部分氣息同把柄，換取放行",
            "outcome": {
              "text": "審判騎士記低你嘅模樣，暫時收回長戟。雖然避過血戰，但受制於人嘅屈辱令人心神發沉。",
              "effects": {
                "power": -12,
                "karma": 14,
                "threat": -10,
                "consciousness": -12
              }
            }
          },
          {
            "id": "c124_trump_blade",
            "label": "高舉破曉聖劍，反質審判庭係咪連聖器主人都敢阻攔",
            "requires": {
              "anyTags": [
                "#破曉聖劍",
                "#聖劍覺醒"
              ]
            },
            "hiddenWhenLocked": true,
            "outcome": {
              "text": "聖劍微鳴震碎封路鐵柵，騎士臉色驟變，紛紛單膝讓開大路——今日無人敢再攔你半步。",
              "effects": {
                "power": -14,
                "karma": 14,
                "threat": -11
              }
            }
          },
          {
            "id": "c124_trump_dragon",
            "label": "釋放銀龍護鱗威壓，震退白銀鐵騎",
            "requires": {
              "anyTags": [
                "#龍鱗庇護"
              ]
            },
            "hiddenWhenLocked": true,
            "outcome": {
              "text": "古龍殘威令戰馬受驚哀鳴，陣型瞬間瓦解，你趁亂安然穿過封鎖線。",
              "effects": {
                "threat": -14,
                "power": 14,
                "removeTags": [
                  "#龍鱗庇護"
                ]
              }
            }
          },
          {
            "id": "c124_trump_shadow",
            "label": "打出手勢喚來暗影煙霧，由側巷悄然脫身",
            "requires": {
              "anyTags": [
                "#影之盟友"
              ]
            },
            "hiddenWhenLocked": true,
            "outcome": {
              "text": "兩枚冷煙彈從屋頂急墜！等你消失喺灰霧入面，騎士們仲對住空街喝令戒備。",
              "effects": {
                "threat": -14,
                "consciousness": 12,
                "power": -12
              }
            }
          },
          {
            "id": "c124_trump_decoy",
            "label": "放出替身車駕誘開審判隊主力",
            "requires": {
              "anyTags": [
                "#假國王替死鬼"
              ]
            },
            "hiddenWhenLocked": true,
            "outcome": {
              "text": "審判騎士轉頭追向荒山假馬車，你平靜走過空空蕩蕩嘅關卡。",
              "effects": {
                "threat": -14,
                "removeTags": [
                  "#假國王替死鬼"
                ]
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C125",
    "pool": "SPECIAL",
    "era": "both",
    "category": "半路突襲",
    "icon": "horns",
    "title": "深淵索命截殺",
    "isCausal": true,
    "isAmbush": true,
    "weight": 0,
    "nodes": {
      "start": {
        "text": "頭頂天色一瞬間染成暗紅，腳下石板裂開赤熱縫隙！惡魔討債使者拖住燃燒鐵鏈現身：「路行到一半？深淵唔會等你做完夢——先收返少少利息再講！」",
        "choices": [
          {
            "id": "c125_resist",
            "label": "咬緊牙關以意識硬抗鐵鏈拉扯，掙開裂隙",
            "outcomeCheck": {
              "baseChance": 0.43,
              "stat": "consciousness",
              "scale": 0.0085,
              "bonuses": [
                {
                  "when": {
                    "anyTags": [
                      "#凡人本心",
                      "#自由意志"
                    ]
                  },
                  "add": 0.14
                }
              ],
              "success": {
                "text": "靈台一瞬清明！你強行震斷赤紅鎖鏈，使者冷哼一聲縮回裂隙，只留低滿地焦灰。",
                "effects": {
                  "consciousness": -16,
                  "threat": -8,
                  "power": 14,
                  "karma": 12
                }
              },
              "fail": {
                "text": "火焰鎖鏈狠狠扯傷魂魄，數年光陰好似被刮走咁消散，殺機亦愈燒愈旺！",
                "effects": {
                  "consciousness": -16,
                  "ageDelta": 6,
                  "threat": 16
                }
              }
            }
          },
          {
            "id": "c125_pay",
            "label": "主動割讓幾年壽元與銳氣，暫時買斷呢次追截",
            "outcome": {
              "text": "使者掂起你讓出嘅火光咧嘴一笑，收回鐵鏈化作黑煙散去，留下冰冷嘅餘燼。",
              "effects": {
                "ageDelta": 5,
                "power": -18,
                "threat": -13
              }
            }
          },
          {
            "id": "c125_trump_blade",
            "label": "以破曉聖劍斬碎燃燒鎖鏈，重創討債使者",
            "requires": {
              "anyTags": [
                "#破曉聖劍",
                "#聖劍覺醒"
              ]
            },
            "hiddenWhenLocked": true,
            "outcome": {
              "text": "聖光順住鐵鏈燒返裂隙深處！使者發出悽厲嘶吼，急急切斷連結退走。",
              "effects": {
                "power": -14,
                "karma": 12,
                "threat": 18
              }
            }
          },
          {
            "id": "c125_trump_dragon",
            "label": "引動銀龍護鱗抵擋硫磺火浪並反擊",
            "requires": {
              "anyTags": [
                "#龍鱗庇護"
              ]
            },
            "hiddenWhenLocked": true,
            "outcome": {
              "text": "冰銀龍鱗撞開赤紅烈焰，硬生生逼退使者半步，救你逃過一劫。",
              "effects": {
                "threat": -14,
                "consciousness": 12,
                "removeTags": [
                  "#龍鱗庇護"
                ]
              }
            }
          },
          {
            "id": "c125_trump_shadow",
            "label": "借暗影盟友留低嘅隱匿符，瞬間切斷深淵氣息追蹤",
            "requires": {
              "anyTags": [
                "#影之盟友"
              ]
            },
            "hiddenWhenLocked": true,
            "outcome": {
              "text": "黑曜煙符炸開，使者頓時失去座標，暴怒地喺原地劈空三鏈。",
              "effects": {
                "threat": -14,
                "consciousness": 12,
                "power": -16
              }
            }
          },
          {
            "id": "c125_trump_decoy",
            "label": "以替死氣息糊弄深淵羅盤，金蟬脫殼",
            "requires": {
              "anyTags": [
                "#假國王替死鬼"
              ]
            },
            "hiddenWhenLocked": true,
            "outcome": {
              "text": "討債鐵鏈鎖錯咗遠方另一個空殼，等你行遠咗佢先發覺畀你耍咗一轉。",
              "effects": {
                "threat": -14,
                "removeTags": [
                  "#假國王替死鬼"
                ]
              }
            }
          }
        ]
      }
    }
  },
  {
    "id": "C126",
    "pool": "SPECIAL",
    "era": "both",
    "category": "前世宿敵",
    "icon": "mirror",
    "title": "鏡中殘影：前世的審判",
    "isCausal": true,
    "isRivalEcho": true,
    "weight": 0,
    "nodes": {
      "start": {
        "text": "前行嘅霧氣突然凝成一面碎裂銀鏡。鏡面裡慢步走出一個與你眉眼一模一樣嘅影子，身後還滲住上一段輪迴未散盡嘅餘燼。\n\n「{echoRunLabel}你喺 {echoAge} 歲{echoDeathPhrase}，最終以『{echoArchetype}』收場（{echoStatLine}）。今世換張白紙，你仲敢行同一條路？」",
        "choices": [
          {
            "id": "c126_devour",
            "label": "吞噬殘影：強行奪回前世遺留嘅力量與記憶",
            "outcome": {
              "sound": "demon",
              "text": "你五指刺入碎裂鏡面，將前世嘅執念、餘溫與未盡嘅力量連根扯入胸口！冰冷殺意瞬間灌滿腦海，連同前世未能甩掉嘅因果重壓一併壓落雙肩。",
              "effects": {
                "power": 18,
                "consciousness": -14,
                "threat": 18,
                "karma": -10,
                "inheritEchoPower": true
              }
            }
          },
          {
            "id": "c126_sever",
            "label": "斬斷宿命：親手擊碎鏡中嘅上一世自己",
            "outcome": {
              "sound": "immortal",
              "text": "你反手劈碎銀鏡！鏡片穿透掌心帶走幾分氣血與光陰，卻將纏繞喺腦海與心口嘅前世噪聲一舉斬斷——失衡嘅局勢忽然清晰下來，而你嘅名字亦刻低咗破局之痕。",
              "effects": {
                "threat": -16,
                "power": -12,
                "ageDelta": 7,
                "maxAgeDelta": -5,
                "stabilizeStats": true,
                "recordSelfSlay": true,
                "addTags": [
                  "#弒我破局"
                ]
              }
            }
          },
          {
            "id": "c126_reconcile",
            "label": "與前世對話／和解：放低兵刃，問出輪迴真相",
            "outcome": {
              "sound": "branch",
              "text": "你收起敵意靜坐鏡前。前世嘅自己沉默半晌，終於露出一個疲憊微笑，喺消散前低聲留低一句足以震動輪迴嘅真相線索，同時悄悄替你扶正咗傾斜嘅心秤。",
              "effects": {
                "consciousness": 8,
                "ageDelta": 4,
                "threat": 8,
                "reconcileBalance": true,
                "grantTruthClue": true
              }
            }
          }
        ]
      }
    }
  }
];

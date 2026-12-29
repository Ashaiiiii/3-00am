/* ==========================================================================
   《意識之途：無盡命運》 — 輪迴真相與四大核心角色跨世記憶卡池（C127–C135）
     - C127 / C128：白塔聖女 第 2 層（起疑試探）/ 第 3 層（忘憶之鐘真相）
     - C129 / C130：十字路口惡魔 第 2 層（舊帳質問）/ 第 3 層（十字契枷真相）
     - C131 / C132：鐵面將軍 第 2 層（重演戰線）/ 第 3 層（裂甲殘碑真相）
     - C133 / C134：白塔審判庭長 第 2 層（天平審訊）/ 第 3 層（織機原卷真相）
     - C135：《意識之源：織機盡頭》（第 3 世起 + 集齊 >= 3 碎片 + 第三幕尾聲）→ E21 / E22
   全部非結局結果遵守「有得必有失」（freeGood === 0、零 maxAgeDelta > 0）。
   ========================================================================== */

export const POOL_TRUTH = [
  // ---------- 白塔聖女（saintess）T2 / T3 ----------
  {
    id: "C127",
    pool: "TRUTH",
    era: "both",
    category: "真相主線",
    icon: "feather",
    title: "裂鐘之下・聖女的試探",
    isCausal: true,
    isTruthCard: true,
    soulCharId: "saintess",
    soulTier: 2,
    weight: 0,
    nodes: {
      start: {
        text: "偏殿鐘樓喺無風之夜自己晃咗兩下。白塔聖女提住一盞熄咗一半嘅白蠟燈企喺陰影入面，眉心隱約浮住前世曾聽見過嘅禱文回響：「你又返嚟呢條石路？唔好裝唔記得——今次你身上嘅氣息，比白塔封存嘅任何舊卷都要吵。」",
        choices: [
          {
            id: "c127_ask_bell",
            label: "追問她為何白塔鐘聲總喺迷霧醒來前響起",
            next: "n_bell"
          },
          {
            id: "c127_sworn_silence",
            label: "借她手中殘燈封住自己舊念，換取片刻安穩",
            next: "n_silence"
          },
          {
            id: "c127_confront",
            label: "指責聖堂以慈悲為名囚禁醒覺者，逼她交出鎖匙",
            outcome: {
              text: "聖女眼神一黯，退後半步以銀鈴護住石門：「你仲未準備好承擔記起一切嘅代價。」低沉鐘波掃過你眉心，雖震鬆咗部分疑慮，卻亦令白塔警衛察覺你嘅異常。",
              effects: {
                consciousness: -14,
                power: 12,
                threat: 16,
                soulProgress: { charId: "saintess", toTier: 2, attitude: "defeated" }
              },
              sound: "choice"
            }
          }
        ]
      },
      n_bell: {
        text: "聖女合上燈罩，壓低聲線：「每逢鐘響，城內所有旅人都會忘記上一次點樣死。你如果肯用自己一部分清醒去聽——我話你知個鐘唔係敲俾神明聽。」",
        choices: [
          {
            id: "c127_b_listen",
            label: "忍痛將意識貼近裂鐘，聽出被抹去嘅求救聲",
            outcome: {
              text: "無數陌生又熟悉嘅嘆息湧入腦海！你額頭冒出冷汗，意識明顯受創，但胸口卻烙落一縷通往聖女最後禱室嘅幽白線索。",
              effects: {
                consciousness: -16,
                karma: 14,
                threat: 12,
                addTags: ["#秘術感知"],
                soulProgress: { charId: "saintess", toTier: 2, attitude: "secret" }
              },
              sound: "branch"
            }
          },
          {
            id: "c127_b_guard",
            label: "替她穩住殘鐘裂紋，暗中結成守秘盟約",
            outcome: {
              text: "你以自身氣力托住將傾嘅鐘錘，裂響平息一瞬。聖女悄悄塞俾你半張被火燒焦嘅聖堂抄本，但手臂震傷令你元氣受損。",
              effects: {
                power: -14,
                karma: 16,
                threat: -10,
                soulProgress: { charId: "saintess", toTier: 2, attitude: "allied" }
              },
              sound: "choice"
            }
          }
        ]
      },
      n_silence: {
        text: "白蠟火苗喺你掌心顫抖，彷彿只要輕吹一口氣，前世嘅苦痛就會暫時散去。",
        choices: [
          {
            id: "c127_s_seal",
            label: "短暫封存雜念，換取低調通行",
            outcome: {
              text: "鐘樓恢復死寂，你腦海清靜咗唔少，殺意亦稍微退避，但嗰種被刪改過嘅空洞感卻叫人脊背發涼。",
              effects: {
                consciousness: 12,
                power: -12,
                threat: -14,
                karma: -12,
                soulProgress: { charId: "saintess", toTier: 2, attitude: "saved" }
              },
              sound: "choice"
            }
          },
          {
            id: "c127_s_burn",
            label: "借燭火燒穿焦邊舊卷，強記一筆真話",
            outcome: {
              text: "火光裡浮出幾行倒寫嘅舊名，每一筆都令你太陽穴似被針刺；待灰燼落定，你已確定聖女仲瞞住更深一層。",
              effects: {
                consciousness: -12,
                power: 14,
                threat: 10,
                soulProgress: { charId: "saintess", toTier: 2, attitude: "secret" }
              },
              sound: "branch"
            }
          }
        ]
      }
    }
  },
  {
    id: "C128",
    pool: "TRUTH",
    era: "both",
    category: "真相主線",
    icon: "feather",
    title: "忘憶鐘樓・聖女的真言",
    isCausal: true,
    isTruthCard: true,
    soulCharId: "saintess",
    soulTier: 3,
    weight: 0,
    nodes: {
      start: {
        text: "雪夜重上聖山，大鐘停喺最後半寸遲遲未落。白塔聖女親手解下蒙眼白紗，露出滿佈微光細紋嘅雙眼：「今世你行到咁近，我唔再替白塔瞞落去。想聽忘憶鐘點樣運作？一開聲，鐘樓嘅護持就會反噬你同我。」",
        choices: [
          {
            id: "c128_unveil",
            label: "接過那條染血白紗，聽她吐露忘憶之鐘的真相",
            next: "n_truth"
          },
          {
            id: "c128_destroy_rope",
            label: "斬斷鐘索阻止今夜洗憶，硬扛白塔震怒",
            outcome: {
              text: "重劍斬落，千斤鐘繩彈碎飛灰！聖女趁鐘聲斷裂匆匆念出最後一句遺證，你雖收錄碎片，卻立刻引動全山警鐘與反噬暗傷。",
              effects: {
                power: 14,
                consciousness: -16,
                threat: 22,
                grantTruthFragment: "frag_saintess",
                soulProgress: { charId: "saintess", toTier: 3, attitude: "secret" }
              },
              sound: "branch"
            }
          }
        ]
      },
      n_truth: {
        text: "白紗觸手冰涼，鐘樓內突然飄起無數寫滿陌生名字嘅細碎灰燼——每一粒都係前世曾經醒來過嘅凡人。",
        choices: [
          {
            id: "c128_t_record",
            label: "以自己心神作硯，將聖女這段證詞刻進意識深處",
            outcome: {
              text: "記憶嘅重量差點將你跪壓喺雪地，鼻端滲出淡血，但「忘憶之鐘」呢塊真相碎片已經永久銘刻於前世星盤。聖女輕嘆：「去搵織機盡頭啦，唔好再俾佢哋決定邊個有資格記得。」",
              effects: {
                consciousness: -18,
                karma: 16,
                ageDelta: 4,
                grantTruthFragment: "frag_saintess",
                soulProgress: { charId: "saintess", toTier: 3, attitude: "saved" }
              },
              sound: "immortal"
            }
          },
          {
            id: "c128_t_share_burden",
            label: "分出一半威勢撐住搖搖欲墜的鐘樓結界，換她完整開口",
            outcome: {
              text: "聖堂微光繞住你臂膀逐寸燃散，你嘅鋒芒明顯削弱，但聖女終於能夠不驚動審判席，平靜咁把忘憶真相完整交付予你。",
              effects: {
                power: -18,
                karma: 14,
                threat: 10,
                grantTruthFragment: "frag_saintess",
                soulProgress: { charId: "saintess", toTier: 3, attitude: "allied" }
              },
              sound: "immortal"
            }
          }
        ]
      }
    }
  },

  // ---------- 十字路口惡魔（demon）T2 / T3 ----------
  {
    id: "C129",
    pool: "TRUTH",
    era: "both",
    category: "真相主線",
    icon: "drop",
    title: "紅月舊帳・惡魔的冷笑",
    isCausal: true,
    isTruthCard: true,
    soulCharId: "demon",
    soulTier: 2,
    weight: 0,
    nodes: {
      start: {
        text: "紅月低懸喺無盡黑曜石路盡頭，十字路口惡魔慢條斯理合起一本邊緣發燙嘅舊帳簿，眼神冰冷得全無往日戲謔：「你以為換咗副皮囊就可以走數？帳頁仲記住你每一次眼神同手痕。講清楚——你今次再嚟路口，究竟想做買家，定想拆我個攤？」",
        choices: [
          {
            id: "c129_probe_shackle",
            label: "盯住牠袖口隱約發灰的鎖紋，反問牠為何從未離開路口",
            next: "n_shackle"
          },
          {
            id: "c129_offer_blood",
            label: "劃破掌心重寫一筆暗帳，套取牠藏在帳簿夾層的祕密",
            outcome: {
              text: "一滴暗血落紙即燃，惡魔終於笑咗半拍，指尖點向帳簿夾層裡一個殘缺星符。你換到線索，但殺意與寒意亦瞬間爬上脊背。",
              effects: {
                power: 16,
                karma: -18,
                threat: 16,
                soulProgress: { charId: "demon", toTier: 2, attitude: "secret" }
              },
              sound: "demon"
            }
          },
          {
            id: "c129_defy",
            label: "當面掀翻算盤，拒絕承認任何跨世欠債",
            outcome: {
              text: "烏金算珠滾落血泥，惡魔雙眼瞬間燃起暗火：「唔好以為撕爛收據就冇事！」陰風割裂你衣袍，雖保住尊嚴，代價卻極為沉重。",
              effects: {
                consciousness: -14,
                power: 12,
                threat: 20,
                soulProgress: { charId: "demon", toTier: 2, attitude: "defeated" }
              },
              sound: "demon"
            }
          }
        ]
      },
      n_shackle: {
        text: "惡魔臉上嘅冷笑突然僵住半秒，慢慢拉低紅綢袖口，但已經遲咗——你清楚見到嗰條唔屬於深淵、反似星線一樣嘅灰白枷鎖。",
        choices: [
          {
            id: "c129_s_press",
            label: "步步緊逼，逼牠講出是誰把莊家釘死在這裡",
            outcome: {
              text: "惡魔呼出一口帶硫磺味嘅嘆氣，無名火瞬間燙傷你手背：「有啲問題一問出嚟，你就再無退路。」牠終於點頭答應下次再見會攤牌，而你意識早已發疼。",
              effects: {
                consciousness: -16,
                karma: -12,
                threat: 14,
                soulProgress: { charId: "demon", toTier: 2, attitude: "secret" }
              },
              sound: "demon"
            }
          },
          {
            id: "c129_s_trade",
            label: "不拆穿牠的傷口，以一段業力餘溫換牠留句真話",
            outcome: {
              text: "你冇再追逼，惡魔沉默片刻後冷冷扔出半枚裂開嘅鐵幣：「下世或者今幕後段，再問我呢件事啦。」善惡天秤暗中微微傾向混沌。",
              effects: {
                karma: -16,
                power: 14,
                consciousness: -12,
                ageDelta: 3,
                soulProgress: { charId: "demon", toTier: 2, attitude: "allied" }
              },
              sound: "choice"
            }
          }
        ]
      }
    }
  },
  {
    id: "C130",
    pool: "TRUTH",
    era: "both",
    category: "真相主線",
    icon: "drop",
    title: "契約盡頭・惡魔的枷鎖",
    isCausal: true,
    isTruthCard: true,
    soulCharId: "demon",
    soulTier: 3,
    weight: 0,
    nodes: {
      start: {
        text: "紅月無聲低落，惡魔今日冇擺出賭桌，只係孤零零坐喺黑曜石階梯上。袖口嗰條星灰枷鎖正一點點勒入皮肉：「算你贏。我講真——我以前都係你。喺某個無記號嘅輪迴，我差半步就燒爛織機，點知最後手軟簽咗和解，於是永遠被釘喺呢個路口收買別人的選擇。」",
        choices: [
          {
            id: "c130_hear_all",
            label: "忍受硫磺灼魂的壓迫，聽完牠壓箱底的最後證詞",
            next: "n_verdict"
          },
          {
            id: "c130_slash_chain",
            label: "替牠斬開半寸枷鎖，賭一把雙雙遭織機鎖定",
            outcome: {
              text: "一道無形反震波沿手臂炸入你胸口！雖然銀紋只裂開一絲，但惡魔趁隙將真相碎片直接印進你眉心：「燒爛佢——連埋我嗰份。」",
              effects: {
                power: 18,
                consciousness: -18,
                threat: 22,
                grantTruthFragment: "frag_demon",
                soulProgress: { charId: "demon", toTier: 3, attitude: "saved" }
              },
              sound: "demon"
            }
          }
        ]
      },
      n_verdict: {
        text: "帳簿喺風中嘩啦揭至空白封底，只寫住一行乾涸紅墨字——「莊家不得離席，除非有人親手拆毀整張賭桌。」",
        choices: [
          {
            id: "c130_v_take",
            label: "吞下這筆帶著悔恨的真相，承受惡意侵蝕",
            outcome: {
              text: "「十字契枷」碎片沉入你意識海，冷得令骨髓發響。惡魔緩緩退入紅霧，留低最後一句：「如果第三幕盡頭見到張織機……唔好學我手軟。」",
              effects: {
                karma: -20,
                consciousness: -14,
                power: 14,
                grantTruthFragment: "frag_demon",
                soulProgress: { charId: "demon", toTier: 3, attitude: "secret" }
              },
              sound: "immortal"
            }
          },
          {
            id: "c130_v_burn_page",
            label: "借殘火燒掉自己名字那一頁，只留證詞離席",
            outcome: {
              text: "烈焰舔舐指尖，你嘅壽元似紙灰捲散咗幾年，但腦海總算擺脫部分糾纏，亦把真相碎片穩穩鎖入星盤。",
              effects: {
                ageDelta: 5,
                power: -14,
                threat: -12,
                karma: 12,
                grantTruthFragment: "frag_demon",
                soulProgress: { charId: "demon", toTier: 3, attitude: "allied" }
              },
              sound: "immortal"
            }
          }
        ]
      }
    }
  },

  // ---------- 鐵面將軍（general）T2 / T3 ----------
  {
    id: "C131",
    pool: "TRUTH",
    era: "both",
    category: "真相主線",
    icon: "shield",
    title: "重演烽火・將軍的疑惑",
    isCausal: true,
    isTruthCard: true,
    soulCharId: "general",
    soulTier: 2,
    weight: 0,
    nodes: {
      start: {
        text: "邊境殘營篝火將熄，鐵面將軍獨自擦拭住一把缺口奇形嘅重劍。當你踩碎枯枝行近，佢冇回頭已經開聲：「嗰晚兵變嘅暗號、箭雨落落嚟嘅角度、連你行路微頓半拍嘅習慣……我肯定唔只見過一次。你究竟係活鬼，定係同我一樣被關喺同一張地圖？」",
        choices: [
          {
            id: "c131_compare_scars",
            label: "道出記憶中城牆破口的位置，與他核對重複的戰線",
            next: "n_map"
          },
          {
            id: "c131_duel_check",
            label: "拔刃試探他是否真記得前世招路",
            outcome: {
              text: "雙刃相交震出火星！你嘅虎口被震裂滲血，但將軍猛地收勢低聲喝道：「啱——就係呢一招！」兩人都明白呢場仗早已被重演過無數次。",
              effects: {
                power: 16,
                consciousness: -14,
                threat: 14,
                soulProgress: { charId: "general", toTier: 2, attitude: "defeated" }
              },
              sound: "choice"
            }
          }
        ]
      },
      n_map: {
        text: "鐵面將軍攤開一張浸過血垢嘅羊皮軍圖，上面竟然用同一隻手跡重複圈住十七個「今日」。",
        choices: [
          {
            id: "c131_m_mark",
            label: "在軍圖空白處刻下你的疑問，與他約定查明戰線背後黑手",
            outcome: {
              text: "你交出一部分兵權與退路換取信任，胸口雖多咗一份沉重牽絆，將軍卻點頭承諾再遇之時會揭開鐵面。",
              effects: {
                power: -14,
                karma: 16,
                threat: 12,
                soulProgress: { charId: "general", toTier: 2, attitude: "allied" }
              },
              sound: "branch"
            }
          },
          {
            id: "c131_m_steal",
            label: "趁夜風抄錄這張反常軍圖的座標，不留把柄",
            outcome: {
              text: "沙圖上重複出現嘅日期令你頭皮發麻，意識彷彿被拉扯入無數場未曾親歷嘅敗仗，但秘密座標已落袋為安。",
              effects: {
                consciousness: -16,
                power: 12,
                threat: 16,
                soulProgress: { charId: "general", toTier: 2, attitude: "secret" }
              },
              sound: "choice"
            }
          }
        ]
      }
    }
  },
  {
    id: "C132",
    pool: "TRUTH",
    era: "both",
    category: "真相主線",
    icon: "shield",
    title: "裂甲殘碑・鐵面之下",
    isCausal: true,
    isTruthCard: true,
    soulCharId: "general",
    soulTier: 3,
    weight: 0,
    nodes: {
      start: {
        text: "孤寂城牆上插滿鏽蝕斷戟，鐵面將軍終於伸手扯開固定多年嘅黑鐵扣帶。鐵面墜地發出沉悶響聲——面具之下並無英武容顏，而係層層疊疊、彷彿被唔同年代同一把劍反覆劃開嘅交錯傷痕：「我唔係為咗王位先起兵。我只係發現無論邊個贏，第二日天亮啲石路霧氣都會重來一次。有人用成千上萬場死局，篩選唯一斬得斷星線嘅人。」",
        choices: [
          {
            id: "c132_accept_blade",
            label: "雙手承接那道殘碑銘文，替陣亡舊魂記下這一世",
            next: "n_oath"
          },
          {
            id: "c132_spar_final",
            label: "應他最後請求交鋒三合，硬接鐵面下累積的十七世劍意",
            outcome: {
              text: "三聲重撞震撼城樓！你被震退數步、元氣大傷，卻將那股破釜沉舟嘅記憶直接刻入星盤——「裂甲殘碑」已收錄！將軍微笑拾起斷面：「行啦，唔好再替無用嘅王座流血。」",
              effects: {
                power: 18,
                ageDelta: 5,
                consciousness: -16,
                grantTruthFragment: "frag_general",
                soulProgress: { charId: "general", toTier: 3, attitude: "defeated" }
              },
              sound: "immortal"
            }
          }
        ]
      },
      n_oath: {
        text: "碑面刻滿咗無數相同姓氏，最底一行卻係一片空白，靜靜等住下一個覺醒嘅名字。",
        choices: [
          {
            id: "c132_o_memorial",
            label: "立誓記住每一世戰死之名，換取完整殘碑證詞",
            outcome: {
              text: "「裂甲殘碑」真相碎片化作冷金微光飛入前世星盤。千百道舊戰魂嘅嘆息壓喺你心頭，令意識與殺意同時沉重，卻不再盲目。",
              effects: {
                consciousness: -18,
                karma: 18,
                threat: 14,
                grantTruthFragment: "frag_general",
                soulProgress: { charId: "general", toTier: 3, attitude: "saved" }
              },
              sound: "immortal"
            }
          },
          {
            id: "c132_o_break_crest",
            label: "親手擊碎殘碑上的王室徽記，只留真相不留忠誠",
            outcome: {
              text: "石屑炸飛，舊朝餘孽嘅視線即時鎖定咗你！你削去一部分虛名束縛，換得鐵面將軍最後無所保留嘅坦白。",
              effects: {
                power: -16,
                karma: -14,
                threat: 16,
                grantTruthFragment: "frag_general",
                soulProgress: { charId: "general", toTier: 3, attitude: "secret" }
              },
              sound: "immortal"
            }
          }
        ]
      }
    }
  },

  // ---------- 白塔審判庭長（inquisitor）T2 / T3 ----------
  {
    id: "C133",
    pool: "TRUTH",
    era: "both",
    category: "真相主線",
    icon: "tower",
    title: "傾斜天平・庭長的密訊",
    isCausal: true,
    isTruthCard: true,
    soulCharId: "inquisitor",
    soulTier: 2,
    weight: 0,
    nodes: {
      start: {
        text: "白塔審判庭長今日罕有地遣退咗所有白銀騎士，獨自企喺巨大黃金天平旁邊，將一枚蓋滿漆印嘅鐵卷放落砝碼盤：「異端唔難殺，難殺嘅係點樣殺極都會喺下世準時行返上呢段石階。你身上嗰份『唔應該存在嘅舊記憶』……係邊個教你留住？」",
        choices: [
          {
            id: "c133_question_scale",
            label: "反問他天平另一端究竟秤著哪一樁不敢寫入律法的秘密",
            next: "n_scale"
          },
          {
            id: "c133_endure_inquest",
            label: "硬撐精神拷問不肯招供，從他失態中套取線索",
            outcome: {
              text: "冷白光柱直壓眉心，你差點喘不過氣，意識遭重創；但庭長眼底閃過一絲罕見嘅動搖——原來佢比任何人都怕天平會斷。",
              effects: {
                consciousness: -18,
                power: 14,
                threat: 18,
                soulProgress: { charId: "inquisitor", toTier: 2, attitude: "defeated" }
              },
              sound: "branch"
            }
          }
        ]
      },
      n_scale: {
        text: "庭長靜靜盯住唔停晃動嘅指針：「呢棟塔唔係為了保衛神明。我哋日日清算異數，係怕下面嗰台嘢突然停低。」",
        choices: [
          {
            id: "c133_sc_pledge",
            label: "壓低敵意答應替他看一眼密封卷邊角，保持脆弱默契",
            outcome: {
              text: "審判長微微頷首，暗中刪去一道追捕令，但你必須交出一份沉重嘅道德承諾——從此每一步更難迴避審判庭目光。",
              effects: {
                threat: -16,
                karma: 16,
                power: -14,
                soulProgress: { charId: "inquisitor", toTier: 2, attitude: "allied" }
              },
              sound: "choice"
            }
          },
          {
            id: "c133_sc_snatch",
            label: "趁指針傾斜偷窺卷底那枚織梭火印",
            outcome: {
              text: "只望一眼，冷冽火印已經燙得你眼角滲淚！雖然記低關鍵暗號，卻徹底激怒高座上嘅執法者。",
              effects: {
                consciousness: -14,
                threat: 18,
                power: 14,
                soulProgress: { charId: "inquisitor", toTier: 2, attitude: "secret" }
              },
              sound: "choice"
            }
          }
        ]
      }
    }
  },
  {
    id: "C134",
    pool: "TRUTH",
    era: "both",
    category: "真相主線",
    icon: "tower",
    title: "織機原卷・最後的判決",
    isCausal: true,
    isTruthCard: true,
    soulCharId: "inquisitor",
    soulTier: 3,
    weight: 0,
    nodes: {
      start: {
        text: "地底密閣靜到聽得見灰塵跌落。白塔審判庭長解下胸前銀章，將一軸冇任何墨跡、卻令空氣微微震動嘅素白原卷擺上石桌：「我處決過無數如你嘅人，唔係因為佢哋罪大惡極，而係因為我親眼見過『意識織機』停擺過半息——整片星空差點失去重力。但而家，你已經記起得太多，我再壓唔住呢筆帳。」",
        choices: [
          {
            id: "c134_read_scroll",
            label: "按住那軸冰冷原卷，強行讀出織機起源的證詞",
            next: "n_origin"
          },
          {
            id: "c134_break_seal",
            label: "當庭撕毀銀封，逼他與你一起承受真相失控的後果",
            outcome: {
              text: "銀封爆裂震飛滿地羊皮卷！庭長退後撞落石柱，悶聲承認第三幕盡頭正係織機所在。你收錄「織機原卷」碎片，代價係引來最高級別警戒與意識傷痕。",
              effects: {
                power: 16,
                consciousness: -18,
                threat: 22,
                grantTruthFragment: "frag_inquisitor",
                soulProgress: { charId: "inquisitor", toTier: 3, attitude: "defeated" }
              },
              sound: "immortal"
            }
          }
        ]
      },
      n_origin: {
        text: "捲開原卷，上面並無神諭，只有密密麻麻交錯嘅星銀細線——每一條，都連向一條正在迷霧石路上行進嘅生命。",
        choices: [
          {
            id: "c134_o_witness",
            label: "以自己數年光陰壓住卷軸反噬，完整收錄原卷證詞",
            outcome: {
              text: "「織機原卷」碎片正式落位星盤！你嘅鬢角瞬間添咗幾縷霜白，但庭長靜靜行禮：「第三幕盡頭……該由你決定呢架機器係毀係留。」",
              effects: {
                ageDelta: 6,
                consciousness: -14,
                karma: 16,
                grantTruthFragment: "frag_inquisitor",
                soulProgress: { charId: "inquisitor", toTier: 3, attitude: "secret" }
              },
              sound: "immortal"
            }
          },
          {
            id: "c134_o_take_mantle",
            label: "承認秩序的必要性，背負審判長託付的沉重裁決",
            outcome: {
              text: "冰冷銀紋繞上手腕，你嘅鋒芒被壓抑、業力滑向冷酷平衡，但終於掌握足以喺織機盡頭開口嘅全部證據。",
              effects: {
                power: -16,
                karma: -14,
                threat: -10,
                grantTruthFragment: "frag_inquisitor",
                soulProgress: { charId: "inquisitor", toTier: 3, attitude: "allied" }
              },
              sound: "immortal"
            }
          }
        ]
      }
    }
  },

  // ---------- 終極真結局匯流事件（C135 → E21 / E22） ----------
  {
    id: "C135",
    pool: "TRUTH",
    era: "both",
    category: "終極真局",
    icon: "galaxy",
    title: "意識之源：織機盡頭",
    isCausal: true,
    isTruthCard: true,
    isTrueFinale: true,
    weight: 0,
    requires: {
      minTruthFragments: 3,
      minStep: 14
    },
    nodes: {
      start: {
        text: "星霧喺腳下徹底裂開，無盡石路終於露出佢真正嘅盡頭——一座橫亙漆黑星海、以億萬道細銀意識線編織而成嘅巨型織機。你星盤內 {truthFragmentsCount} 塊真相碎片同時發亮，{truthFragmentEchoes} 嘅低語喺耳邊交錯響起：呢架機器令凡間得以延續，亦將無數醒覺者永遠困死於輪迴。此刻，只有你一個企喺織梭之前。",
        choices: [
          {
            id: "c135_to_burn",
            label: "將所有記憶化作烈火，親手焚毀意識織機",
            next: "n_burn_loom"
          },
          {
            id: "c135_to_claim",
            label: "接過冰冷織梭，執掌星軌成為新一代裁決者",
            next: "n_claim_loom"
          },
          {
            id: "c135_step_back",
            label: "暫時抽身後退，留住凡軀再行最後一段未知路",
            outcome: {
              text: "你冇喺最後一瞬伸手，織機嘅銀光緩緩合攏。強大重力反撲震痛你肺腑與神智，但你保留住一個尚待決定嘅明天。",
              effects: {
                consciousness: -16,
                ageDelta: 5,
                power: -12,
                threat: 12
              },
              sound: "choice"
            }
          }
        ]
      },
      n_burn_loom: {
        text: "只要落手，白塔、紅月十字路口、兵變戰場同所有無盡重來嘅劇本都會喺火焰中徹底崩解。無人再能保証明日會唔會仲有星空——但嗰一刻嘅自由，再冇任何虛假。",
        choices: [
          {
            id: "c135_burn_confirm",
            label: "點燃織機核心・破籠而出（進入隱藏真結局）",
            outcome: {
              text: "火光自你指尖炸裂成一道橫切星海嘅赤金弧線。銀線寸寸崩斷，聖女、惡魔、將軍同審判庭長嘅虛影同時化作溫暖塵埃，朝你微微點頭——從此再冇劇本，你真正醒來。",
              effects: {
                ending: "E21",
                endingReason: "集齊 {truthFragmentsCount} 塊輪迴真相碎片並親手點燃意識之源，焚毀織機破籠而出。"
              },
              sound: "true_burn"
            }
          },
          {
            id: "c135_burn_hesitate",
            label: "最後一念轉回執掌星軌",
            next: "n_claim_loom"
          }
        ]
      },
      n_claim_loom: {
        text: "織梭喺掌心發燙，只要你將意識壓入核心，從此萬千凡人嘅夢境、記憶與生滅皆按你新寫嘅律法流轉——代價係再無人記得你曾經只係一粒行喺石路上嘅微塵。",
        choices: [
          {
            id: "c135_claim_confirm",
            label: "接掌星軌織梭・成為新神（進入隱藏真結局）",
            outcome: {
              text: "億萬條銀線瞬間順住你嘅脈搏重新繃緊！漆黑穹頂睜開咗一雙靜謐而溫柔嘅星眼。當下一位迷惘凡人喺石路霧氣裡甦醒，聽見嘅第一句低語，將會係你嘅聲音。",
              effects: {
                ending: "E22",
                endingReason: "集齊 {truthFragmentsCount} 塊輪迴真相碎片並於第三幕尾聲接過織梭，成為新一任星軌裁決者。"
              },
              sound: "true_claim"
            }
          },
          {
            id: "c135_claim_hesitate",
            label: "最後一念轉回焚毀織機",
            next: "n_burn_loom"
          }
        ]
      }
    }
  }
];

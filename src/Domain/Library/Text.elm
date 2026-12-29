module Domain.Library.Text exposing (first, topics)

{-| ゲームの「資料」の文と出典。

**このファイルは自動で作られる。直接は直さない。**
docs/research/ の文を直してから、`node tools/build-library.js` を実行する（書き方は docs/design/library.md）。

@docs first, topics

-}

import Domain.Library exposing (Reading(..), Source, Topic, cite)
import Domain.Library.Numbers as Numbers


{-| 始めに開く項目
-}
first : Topic
first =
    topic01


topics : List Topic
topics =
    [ topic01, topic02, topic03, topic04, topic05, topic06, topic08 ]


topic01 : Topic
topic01 =
    { icon = "🥚"
    , title = "一生と繁殖"
    , sections =
        [ { title = "産卵の時期"
          , facts =
                [ { text = "岡山県の池では、卵を抱えたメスが7月下旬から10月に、子を腹に付けたメスが10月初旬から翌年2月中旬に見られた。", from = [ cite r48 "" ] }
                , { text = "関東では、卵を抱えたメスは6月と9月に多い。地域によって時期が違う。", from = [ cite r55 "6ページ" ] }
                ]
          , inGame =
                [ "産卵の時期は、岡山県の池に合わせて" ++ Numbers.spawnPeriod ++ "にしている。"
                ]
          }
        , { title = "産む数と回数"
          , facts =
                [ { text = "岡山県で15匹を調べると、抱えていた卵は100〜375個で、体の大きいメスほど多かった。", from = [ cite r48 "" ] }
                , { text = "成熟したメスの繁殖は、1年に1度だけとされる。（室内での飼育観察）", from = [ cite r55 "6ページ" ] }
                ]
          , inGame =
                [ "無事に子を放せる母親は" ++ Numbers.broodSuccess ++ "で、1匹が一度に" ++ Numbers.broodSize ++ "を放す。" ++ Numbers.broodSuccess ++ "という数は仮定。"
                ]
          }
        , { title = "卵から子へ"
          , facts =
                [ { text = "かえった子は、2回脱皮するまで母親の腹につかまっている。（米国南部の養殖池の資料）", from = [ cite r01 "" ] }
                , { text = "秋に産んだメスは卵を抱えたまま冬を越し、卵は翌年の春にかえる。", from = [ cite r48 "", cite r55 "6ページ" ] }
                ]
          , inGame = []
          }
        ]
    , document = "https://github.com/y047aka/elm-biosphere/blob/main/docs/research/01-life-history.md"
    }


topic02 : Topic
topic02 =
    { icon = "🕳️"
    , title = "巣穴と水位"
    , sections =
        [ { title = "巣穴にこもるとき"
          , facts =
                [ { text = "多少の湿り気があれば、泥の中や巣穴で、ある程度の期間は乾燥に耐えると言われている。", from = [ cite r62 "40ページ" ] }
                ]
          , inGame =
                [ "水温が" ++ Numbers.hidingBelow ++ "を下回ると、おもに岸辺で巣穴にこもり始める。この温度は、文献からはっきりした値が見つからず、仮定で決めた。"
                , "巣穴は、水の引いた池底と、水温の下がった岸辺で増える。"
                ]
          }
        , { title = "産卵の巣穴"
          , facts =
                [ { text = "産卵には、巣穴の中に水がたまっていることが必要。湿った泥だけでは、生きられても産卵には向かない。（米国南部の養殖池の資料）", from = [ cite r01 "" ] }
                , { text = "宮城県のため池では、巣穴は6月下旬から増え、8月から9月下旬に多くなった。", from = [ cite r85 "" ] }
                ]
          , inGame = []
          }
        , { title = "冬の水位下げ"
          , facts =
                [ { text = "千葉市の舟田池では、冬に水位を1〜1.5m下げると巣穴の中が乾いた。ザリガニは夜に水のある所へ移り、その途中でゴイサギに食べられた。", from = [ cite r62 "100ページ" ] }
                , { text = "千葉市の舟田池では、毎年続けていた冬の水位下げを1年休むと、次の年にザリガニが再び増えた。", from = [ cite r62 "100ページ" ] }
                ]
          , inGame = []
          }
        ]
    , document = "https://github.com/y047aka/elm-biosphere/blob/main/docs/research/02-tolerance-and-burrows.md"
    }


topic03 : Topic
topic03 =
    { icon = "🐾"
    , title = "動きと広がり"
    , sections =
        [ { title = "1日に動く距離"
          , facts =
                [ { text = "川で電波発信機を付けて追うと、動いた距離は1日に平均8.8mだった。数日ほとんど動かないことも、半日で255m動くこともあった。", from = [ cite r09 "" ] }
                ]
          , inGame =
                [ "池を" ++ Numbers.cellSide ++ "四方のマスに分け、暖かい日には、成体の最大" ++ Numbers.adultMobility ++ "が1日に隣のマスへ動く。"
                ]
          }
        , { title = "池から池へ"
          , facts =
                [ { text = "ため池・水路・水田の間を、水の流れに乗ったり、自分で歩いたりして広がる。夜、とくに雨の日は地上も歩く。", from = [ cite r62 "" ] }
                , { text = "離れたため池まで、陸を数百m移動した例がある。", from = [ cite r55 "41ページ" ] }
                ]
          , inGame = []
          }
        , { title = "流れの上りと下り"
          , facts =
                [ { text = "宮城県の670m²の池では、水が流れ込む所に置いた網で、5月から9月に1,024匹が捕れた。", from = [ cite r69 "" ] }
                , { text = "段差のない流れでは、上りと下りの回数に差がなかった。段差があると、移動は大きく減った。（米国カリフォルニア州の川）", from = [ cite r63 "" ] }
                ]
          , inGame =
                [ "里はずれの池には、下流の池から水路を上って入ってくる。上流の池から流されてくる動きは扱っていない。"
                ]
          }
        ]
    , document = "https://github.com/y047aka/elm-biosphere/blob/main/docs/research/03-movement.md"
    }


topic04 : Topic
topic04 =
    { icon = "🌱"
    , title = "水草とにごり"
    , sections =
        [ { title = "水のにごり"
          , facts =
                [ { text = "霞ヶ浦のそばの実験池では、水のにごりへの影響は、ザリガニよりコイのほうが大きかった。コイは少ない数でも、多いときと同じくらい水をにごらせた。", from = [ cite r14 "" ] }
                , { text = "ザリガニだけでは、水質への影響が小さかったという水槽実験もある。", from = [ cite r17 "" ] }
                ]
          , inGame = []
          }
        , { title = "水草への影響"
          , facts =
                [ { text = "霞ヶ浦のそばの実験池では、ザリガニを1m²に3〜9匹入れた囲いで、水中の水草がまったく育たなかった。", from = [ cite r14 "" ] }
                ]
          , inGame = []
          }
        , { title = "水草が戻ると"
          , facts =
                [ { text = "千葉市の舟田池では、冬の水位下げを続けてザリガニが減ると、水草が育ち、水が澄んだ。", from = [ cite r62 "100ページ" ] }
                ]
          , inGame =
                [ "水草が増えると水が澄み、澄むと水草がさらに育つ。逆に、にごると水草は育ちにくくなる。"
                , "向きは文献に合わせたが、にごりや水草の増え方を決める数値は仮定。"
                ]
          }
        ]
    , document = "https://github.com/y047aka/elm-biosphere/blob/main/docs/research/04-water-and-plants.md"
    }


topic05 : Topic
topic05 =
    { icon = "🐟"
    , title = "在来の生きもの"
    , sections =
        [ { title = "食べられる生きもの"
          , facts =
                [ { text = "魚の卵や稚魚、水生昆虫、ヤゴ、貝などを食べる。水草を切って、隠れ場所や産卵場所も減らす。", from = [ cite r39 "" ] }
                ]
          , inGame =
                [ "生きものの種類ごとの増えやすさと、食べられやすさは仮定。"
                , "フナの成魚は食べられないことにしている。それを直接示す資料は見つかっていない。"
                ]
          }
        , { title = "ザリガニを食べる魚"
          , facts =
                [ { text = "ザリガニを食べる外来魚だけを取り除くと、ザリガニが大発生することがある。", from = [ cite r32 "22ページ" ] }
                ]
          , inGame = []
          }
        , { title = "ザリガニが減ると"
          , facts =
                [ { text = "農林水産省の調査では、罠1つに入る数が20匹を下回ると、ヤゴの数がはっきり増えた。", from = [ cite r62 "111ページ" ] }
                , { text = "宮城県大崎市の大きなため池では、捕り続けた区域で二枚貝・ハゼの仲間・水生昆虫が増えた。", from = [ cite r71 "" ] }
                ]
          , inGame = []
          }
        ]
    , document = "https://github.com/y047aka/elm-biosphere/blob/main/docs/research/05-native-species.md"
    }


topic06 : Topic
topic06 =
    { icon = "🪤"
    , title = "捕獲の方法"
    , sections =
        [ { title = "罠で捕る"
          , facts =
                [ { text = "明るい部屋と暗い部屋をつないだ罠を約2,500m²の池に5台置くと、5か月でおよそ8割が捕れた。", from = [ cite r42 "" ] }
                , { text = "罠を続けて数が減った池では、池の外周に10〜20mの間隔で罠を置いていた。", from = [ cite r62 "77ページ" ] }
                , { text = "ふつうの餌の罠に入る大きさの個体は、全体の2.3%しかいなかった。（英国の川にすむ、別の種類のザリガニ）", from = [ cite r53 "" ] }
                ]
          , inGame =
                [ "罠への入りやすさや、1日に見つけられる数は、仮定で決めている。"
                ]
          }
        , { title = "池を干す"
          , facts =
                [ { text = "池を干しても、泥の中や巣穴に残る。ザリガニを食べる大型の魚が一時的に減ることで、かえって増えることもある。", from = [ cite r62 "40・98ページ" ] }
                ]
          , inGame = []
          }
        , { title = "池の大きさと効果"
          , facts =
                [ { text = "数が減るのを確かめられたのは、おもに外周100mくらいまでの小さな池で、3〜4年続けた所だった。", from = [ cite r62 "109ページ" ] }
                ]
          , inGame = []
          }
        , { title = "捕まえたあと"
          , facts =
                [ { text = "捕まえたザリガニを、別の場所の野外に放すことは、法律で禁止されている。", from = [ cite r80 "" ] }
                ]
          , inGame =
                [ "コイやサギに食べられた数も、捕獲数に入れている。"
                ]
          }
        ]
    , document = "https://github.com/y047aka/elm-biosphere/blob/main/docs/research/06-removal-methods.md"
    }


topic08 : Topic
topic08 =
    { icon = "🎮"
    , title = "ゲームと現実の違い"
    , sections =
        [ { title = "ザリガニの数え方"
          , facts = []
          , inGame =
                [ "ザリガニは1匹ずつではなく、稚ザリ・S・M・Lの大きさごとの数で計算している。平均の大きさは、それぞれの代表の長さから求めた目安。"
                ]
          }
        , { title = "巣穴掘りの季節"
          , facts =
                [ { text = "巣穴掘りの記録があるのは、メスが巣穴で卵を抱える夏から秋。", from = [ cite r85 "", cite r86 "" ] }
                ]
          , inGame =
                [ "巣穴掘りは1年中できる。冬の巣穴掘りは仮定。"
                ]
          }
        , { title = "池の許可"
          , facts = []
          , inGame =
                [ "現実では、池の持ち主や管理者の許可が要る。道具や地域によっては、都道府県の許可も要る。ゲームでは手続きを省いている。"
                ]
          }
        , { title = "かかる年数と結果"
          , facts =
                [ { text = "罠を続けて数が減った池では、効果が現れ始めるまでに3年ほどかかった。", from = [ cite r62 "77ページ" ] }
                , { text = "完全にいなくなった例は、ほとんどない。", from = [ cite r55 "45ページ" ] }
                ]
          , inGame =
                [ "実際の池での日数や数を予測するものではない。"
                ]
          }
        ]
    , document = "https://github.com/y047aka/elm-biosphere/blob/main/docs/research/08-assumptions.md"
    }



-- 出典（番号は docs/research/bibliography.md）


r01 : Source
r01 =
    { name = "米国南部の養殖資料 (SRAC 2403)", url = "https://www.srac.msstate.edu/pdfs/Fact%20Sheets/2403%20Procambarid%20Crawfish-%20Life%20History%20and%20Biology.pdf", reading = ReadPassage }


r09 : Source
r09 =
    { name = "Anastácioほか (2015)", url = "https://agris.fao.org/search/en/records/65dfeab40f3e94b9e5dd9a09", reading = ReadSummary }


r14 : Source
r14 =
    { name = "科研費の実績報告 (2006年度)", url = "https://kaken.nii.ac.jp/report/KAKENHI-PROJECT-17570026/175700262006jisseki", reading = ReadSummary }


r17 : Source
r17 =
    { name = "Hydrobiologia の論文 (2023)", url = "https://doi.org/10.1007/s10750-023-05437-7", reading = ReadSummary }


r32 : Source
r32 =
    { name = "環境省の手引き（改訂版）", url = "https://www.env.go.jp/content/000127434.pdf", reading = ReadPassage }


r39 : Source
r39 =
    { name = "環境省のページ", url = "https://www.env.go.jp/nature/amezari_mondai.html", reading = ReadSummary }


r42 : Source
r42 =
    { name = "シナイモツゴ郷の会の要旨 (2016)", url = "https://www.shinaimotsugo.com/ivent/yousi/yousi_2016_11/2-1takahasi.pdf", reading = ReadPassage }


r48 : Source
r48 =
    { name = "中田 (2023) 学会要旨", url = "https://www.jstage.jst.go.jp/article/sscawnrjs/14/0/14_64/_pdf/-char/en", reading = ReadPassage }


r53 : Source
r53 =
    { name = "Chadwickほか (2021)", url = "https://discovery.ucl.ac.uk/10107775/", reading = ReadPassage }


r55 : Source
r55 =
    { name = "環境省の手引き (2022)", url = "https://www.env.go.jp/content/900503465.pdf", reading = ReadPassage }


r62 : Source
r62 =
    { name = "農林水産省の手引 (2026)", url = "https://www.maff.go.jp/kanto/nouson/kankyo/attach/pdf/kankyo-3.pdf", reading = ReadPassage }


r63 : Source
r63 =
    { name = "Kerbyほか (2005)", url = "https://www.csun.edu/~hcbio028/Kerby.pdf", reading = ReadPassage }


r69 : Source
r69 =
    { name = "芦澤・藤本 (2012)", url = "https://www.jstage.jst.go.jp/article/izu/6/0/6_27/_article/-char/ja/", reading = ReadPassage }


r71 : Source
r71 =
    { name = "シナイモツゴ郷の会の会報 (2021)", url = "https://www.shinaimotsugo.com/tuusin/tuusin39.pdf", reading = ReadPassage }


r80 : Source
r80 =
    { name = "環境省の規制のページ", url = "https://www.env.go.jp/nature/intro/2outline/regulation/jokentsuki.html", reading = ReadPassage }


r85 : Source
r85 =
    { name = "シナイモツゴ郷の会の要旨 (2018)", url = "https://www.shinaimotsugo.com/ivent/yousi/yousi_2018_10/332.pdf", reading = ReadPassage }


r86 : Source
r86 =
    { name = "シナイモツゴ郷の会の要旨 (2019)", url = "https://www.shinaimotsugo.com/ivent/yousi/yousi_2019_10/42_taka.pdf", reading = ReadPassage }

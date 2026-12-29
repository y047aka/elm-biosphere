module Domain.Library exposing
    ( Topic(..), allTopics, icon, title
    , Page, Fact, page
    , Source, Reading(..), source, note
    , document
    )

{-| 資料：ザリガニの生態や捕獲について、文献で分かっていることの要約。ポーズメニューの「資料」で読む。

くわしい内容は docs/research/ にある。ここの文を直すときは、あちらも一緒に直す（逆も同じ）。

  - 本文か要旨を読んだ文献だけを出典にする。検索結果の要約しか読めていないものは載せない。
  - 事実だけを書く。遊び方の助言や評価は書かない。
  - 「ゲームでは」には、ゲームがどう扱っているかと、仮定で決めたことを書く。

@docs Topic, allTopics, icon, title
@docs Page, Fact, page
@docs Source, Reading, source, note
@docs document

-}


type Topic
    = LifeCycle
    | Burrows
    | Movement
    | PlantsAndWater
    | NativeLife
    | Catching
    | GameAndReality


allTopics : List Topic
allTopics =
    [ LifeCycle, Burrows, Movement, PlantsAndWater, NativeLife, Catching, GameAndReality ]


icon : Topic -> String
icon topic =
    case topic of
        LifeCycle ->
            "🥚"

        Burrows ->
            "🕳️"

        Movement ->
            "🐾"

        PlantsAndWater ->
            "🌱"

        NativeLife ->
            "🐟"

        Catching ->
            "🪤"

        GameAndReality ->
            "🎮"


title : Topic -> String
title topic =
    case topic of
        LifeCycle ->
            "一生と繁殖"

        Burrows ->
            "巣穴と水位"

        Movement ->
            "動きと広がり"

        PlantsAndWater ->
            "水草とにごり"

        NativeLife ->
            "在来の生きもの"

        Catching ->
            "捕獲の方法"

        GameAndReality ->
            "ゲームと現実の違い"


{-| 1つの項目の中身。`facts` は文献で分かっていること、`inGame` はゲームでの扱い
-}
type alias Page =
    { facts : List Fact, inGame : List String }


type alias Fact =
    { text : String, from : List Source }


page : Topic -> Page
page topic =
    case topic of
        LifeCycle ->
            { facts =
                [ Fact "岡山県の池では、卵を抱えたメスが7月下旬から10月に、子を腹に付けたメスが10月初旬から翌年2月中旬に見られた。" [ Okayama ]
                , Fact "関東では、卵を抱えたメスは6月と9月に多い。地域によって時期が違う。" [ MinistryGuide2022 ]
                , Fact "岡山県で15匹を調べると、抱えていた卵は100〜375個で、体の大きいメスほど多かった。" [ Okayama ]
                , Fact "秋に産んだメスは卵を抱えたまま冬を越し、卵は翌年の春にかえる。" [ Okayama, MinistryGuide2022 ]
                , Fact "かえった子は、2回脱皮するまで母親の腹につかまっている。（米国南部の養殖池の資料）" [ SouthernCenter ]
                , Fact "成熟したメスの繁殖は、1年に1度だけとされる。（室内での飼育観察）" [ MinistryGuide2022 ]
                ]
            , inGame =
                [ "産卵の時期は、岡山県の池に合わせて7月下旬から10月にしている。"
                , "無事に子を放せる母親は4割で、1匹が一度に200〜400匹を放す。4割という数は仮定。"
                ]
            }

        Burrows ->
            { facts =
                [ Fact "宮城県のため池では、巣穴は6月下旬から増え、8月から9月下旬に多くなった。" [ Osaki2018 ]
                , Fact "産卵には、巣穴の中に水がたまっていることが必要。湿った泥だけでは、生きられても産卵には向かない。（米国南部の養殖池の資料）" [ SouthernCenter ]
                , Fact "多少の湿り気があれば、泥の中や巣穴で、ある程度の期間は乾燥に耐えると言われている。" [ FarmGuide ]
                , Fact "千葉市の舟田池では、冬に水位を1〜1.5m下げると巣穴の中が乾いた。ザリガニは夜に水のある所へ移り、その途中でゴイサギに食べられた。" [ FarmGuide ]
                , Fact "舟田池で毎年続けていた冬の水位下げを1年休むと、次の年にザリガニが再び増えた。" [ FarmGuide ]
                ]
            , inGame =
                [ "水温が13℃を下回ると、おもに岸辺で巣穴にこもり始める。この温度は、文献からはっきりした値が見つからず、仮定で決めた。"
                , "巣穴は、水の引いた池底と、水温の下がった岸辺で増える。"
                ]
            }

        Movement ->
            { facts =
                [ Fact "川で電波発信機を付けて追うと、動いた距離は1日に平均8.8mだった。数日ほとんど動かないことも、半日で255m動くこともあった。" [ Telemetry ]
                , Fact "ため池・水路・水田の間を、水の流れに乗ったり、自分で歩いたりして広がる。夜、とくに雨の日は地上も歩く。" [ FarmGuide ]
                , Fact "離れたため池まで、陸を数百m移動した例がある。" [ MinistryGuide2022 ]
                , Fact "宮城県の670m²の池では、水が流れ込む所に置いた網で、5月から9月に1,024匹が捕れた。" [ Izunuma ]
                , Fact "段差のない流れでは、上りと下りの回数に差がなかった。段差があると、移動は大きく減った。（米国カリフォルニア州の川）" [ Kerby ]
                ]
            , inGame =
                [ "池を2.5m四方のマスに分け、暖かい日には、成体の最大6割が隣のマスへ動く。"
                , "里はずれの池には、下流の池から水路を上って入ってくる。上流の池から流されてくる動きは扱っていない。"
                ]
            }

        PlantsAndWater ->
            { facts =
                [ Fact "霞ヶ浦のそばの実験池では、ザリガニを1m²に3〜9匹入れた囲いで、水中の水草がまったく育たなかった。" [ Kasumigaura ]
                , Fact "同じ実験では、水のにごりへの影響は、ザリガニよりコイのほうが大きかった。コイは少ない数でも、多いときと同じくらい水をにごらせた。" [ Kasumigaura ]
                , Fact "ザリガニだけでは、水質への影響が小さかったという水槽実験もある。" [ TankExperiment ]
                , Fact "千葉市の舟田池では、ザリガニが減ると水草が育ち、水が澄んだ。" [ FarmGuide ]
                ]
            , inGame =
                [ "水草が増えると水が澄み、澄むと水草がさらに育つ。逆に、にごると水草は育ちにくくなる。"
                , "向きは文献に合わせたが、にごりや水草の増え方を決める数値は仮定。"
                ]
            }

        NativeLife ->
            { facts =
                [ Fact "魚の卵や稚魚、水生昆虫、ヤゴ、貝などを食べる。水草を切って、隠れ場所や産卵場所も減らす。" [ MinistryPage ]
                , Fact "農林水産省の調査では、罠1つに入る数が20匹を下回ると、ヤゴの数がはっきり増えた。" [ FarmGuide ]
                , Fact "宮城県大崎市の大きなため池では、捕り続けた区域で二枚貝・ハゼの仲間・水生昆虫が増えた。" [ Osaki2021 ]
                , Fact "ザリガニを食べる外来魚だけを取り除くと、ザリガニが大発生することがある。" [ MinistryGuideRevised ]
                ]
            , inGame =
                [ "生きものの種類ごとの増えやすさと、食べられやすさは仮定。"
                , "フナの成魚は食べられないことにしている。それを直接示す資料は見つかっていない。"
                ]
            }

        Catching ->
            { facts =
                [ Fact "ふつうの餌の罠に入る大きさの個体は、全体の2.3%しかいなかった。（英国の川にすむ、別の種類のザリガニ）" [ TripleDrawdown ]
                , Fact "明るい部屋と暗い部屋をつないだ罠を約2,500m²の池に5台置くと、5か月でおよそ8割が捕れた。" [ Osaki2016 ]
                , Fact "罠を続けて数が減った池では、池の外周に10〜20mの間隔で罠を置いていた。" [ FarmGuide ]
                , Fact "池を干しても、泥の中や巣穴に残る。ザリガニを食べる大型の魚が一時的に減ることで、かえって増えることもある。" [ FarmGuide ]
                , Fact "数が減るのを確かめられたのは、おもに外周100mくらいまでの小さな池で、3〜4年続けた所だった。" [ FarmGuide ]
                , Fact "捕まえたザリガニを、別の場所の野外に放すことは、法律で禁止されている。" [ LawPage ]
                ]
            , inGame =
                [ "罠への入りやすさや、1日に見つけられる数は、仮定で決めている。"
                , "コイやサギに食べられた数も、捕獲数に入れている。"
                ]
            }

        GameAndReality ->
            { facts =
                [ Fact "罠を続けて数が減った池では、効果が現れ始めるまでに3年ほどかかった。" [ FarmGuide ]
                , Fact "完全にいなくなった例は、ほとんどない。" [ MinistryGuide2022 ]
                , Fact "巣穴掘りの記録があるのは、メスが巣穴で卵を抱える夏から秋。" [ Osaki2018, Osaki2019 ]
                ]
            , inGame =
                [ "ザリガニは1匹ずつではなく、稚ザリ・S・M・Lの大きさごとの数で計算している。平均の大きさは、それぞれの代表の長さから求めた目安。"
                , "巣穴掘りは1年中できる。冬の巣穴掘りは仮定。"
                , "現実では、池の持ち主や管理者の許可が要る。道具や地域によっては、都道府県の許可も要る。ゲームでは手続きを省いている。"
                , "実際の池での日数や数を予測するものではない。"
                ]
            }



-- 出典


type Source
    = Okayama
    | MinistryGuide2022
    | MinistryGuideRevised
    | MinistryPage
    | LawPage
    | FarmGuide
    | SouthernCenter
    | Telemetry
    | Izunuma
    | Kerby
    | Kasumigaura
    | TankExperiment
    | TripleDrawdown
    | Osaki2016
    | Osaki2018
    | Osaki2019
    | Osaki2021


{-| どこまで読んで確かめたか
-}
type Reading
    = ReadPassage -- 本文の、その内容が書かれた部分
    | ReadSummary -- 要旨・概要だけ


{-| 出典の名前・リンク・確かめた範囲（番号は docs/research/bibliography.md）
-}
source : Source -> { name : String, url : String, reading : Reading }
source s =
    case s of
        Okayama ->
            -- R48
            { name = "中田 (2023) 学会要旨", url = "https://www.jstage.jst.go.jp/article/sscawnrjs/14/0/14_64/_pdf/-char/en", reading = ReadPassage }

        MinistryGuide2022 ->
            -- R55
            { name = "環境省の手引き (2022)", url = "https://www.env.go.jp/content/900503465.pdf", reading = ReadPassage }

        MinistryGuideRevised ->
            -- R32
            { name = "環境省の手引き（改訂版）", url = "https://www.env.go.jp/content/000127434.pdf", reading = ReadPassage }

        MinistryPage ->
            -- R39
            { name = "環境省のページ", url = "https://www.env.go.jp/nature/amezari_mondai.html", reading = ReadSummary }

        LawPage ->
            -- R80
            { name = "環境省の規制のページ", url = "https://www.env.go.jp/nature/intro/2outline/regulation/jokentsuki.html", reading = ReadPassage }

        FarmGuide ->
            -- R62
            { name = "農林水産省の手引 (2026)", url = "https://www.maff.go.jp/kanto/nouson/kankyo/attach/pdf/kankyo-3.pdf", reading = ReadPassage }

        SouthernCenter ->
            -- R01
            { name = "米国南部の養殖資料 (SRAC 2403)", url = "https://www.srac.msstate.edu/pdfs/Fact%20Sheets/2403%20Procambarid%20Crawfish-%20Life%20History%20and%20Biology.pdf", reading = ReadPassage }

        Telemetry ->
            -- R09
            { name = "Anastácioほか (2015)", url = "https://agris.fao.org/search/en/records/65dfeab40f3e94b9e5dd9a09", reading = ReadSummary }

        Izunuma ->
            -- R69
            { name = "芦澤・藤本 (2012)", url = "https://www.jstage.jst.go.jp/article/izu/6/0/6_27/_article/-char/ja/", reading = ReadPassage }

        Kerby ->
            -- R63
            { name = "Kerbyほか (2005)", url = "https://www.csun.edu/~hcbio028/Kerby.pdf", reading = ReadPassage }

        Kasumigaura ->
            -- R14
            { name = "科研費の実績報告 (2006年度)", url = "https://kaken.nii.ac.jp/report/KAKENHI-PROJECT-17570026/175700262006jisseki", reading = ReadSummary }

        TankExperiment ->
            -- R17
            { name = "Hydrobiologia の論文 (2023)", url = "https://doi.org/10.1007/s10750-023-05437-7", reading = ReadSummary }

        TripleDrawdown ->
            -- R53
            { name = "Chadwickほか (2021)", url = "https://discovery.ucl.ac.uk/10107775/", reading = ReadPassage }

        Osaki2016 ->
            -- R42
            { name = "シナイモツゴ郷の会の要旨 (2016)", url = "https://www.shinaimotsugo.com/ivent/yousi/yousi_2016_11/2-1takahasi.pdf", reading = ReadPassage }

        Osaki2018 ->
            -- R85
            { name = "シナイモツゴ郷の会の要旨 (2018)", url = "https://www.shinaimotsugo.com/ivent/yousi/yousi_2018_10/332.pdf", reading = ReadPassage }

        Osaki2019 ->
            -- R86
            { name = "シナイモツゴ郷の会の要旨 (2019)", url = "https://www.shinaimotsugo.com/ivent/yousi/yousi_2019_10/42_taka.pdf", reading = ReadPassage }

        Osaki2021 ->
            -- R71
            { name = "シナイモツゴ郷の会の会報 (2021)", url = "https://www.shinaimotsugo.com/tuusin/tuusin39.pdf", reading = ReadPassage }


{-| 出典の名前に添える、確かめた範囲のことわり
-}
note : Reading -> String
note reading =
    case reading of
        ReadPassage ->
            ""

        ReadSummary ->
            "（要旨・概要だけ確認）"


{-| くわしい資料（リポジトリの docs/research/）へのリンク
-}
document : Topic -> { name : String, url : String }
document topic =
    let
        file name path =
            { name = name, url = "https://github.com/y047aka/elm-biosphere/blob/main/docs/research/" ++ path }
    in
    case topic of
        LifeCycle ->
            file "生活史と繁殖" "01-life-history.md"

        Burrows ->
            file "温度・巣穴・乾燥への耐性" "02-tolerance-and-burrows.md"

        Movement ->
            file "移動・行動範囲" "03-movement.md"

        PlantsAndWater ->
            file "水の濁りと水草" "04-water-and-plants.md"

        NativeLife ->
            file "在来生物への影響" "05-native-species.md"

        Catching ->
            file "捕獲の方法" "06-removal-methods.md"

        GameAndReality ->
            file "仮定とした値" "08-assumptions.md"

module Domain.Shop exposing
    ( Ware(..), Goods(..), Plot(..), Kind(..)
    , all, label, icon, kind, description, evidence, price, limit
    , perCatch, perDay, signBonus
    , tubDragonfly, tubScorpion, bankGrowth, bankArrival
    , plotDepth, plantingAmount
    )

{-| 応援と、応援で買う品物。

ザリガニを捕ることと、池が回復することで、地域からの「応援」が集まる。
応援を使って、駆除の道具や、回復を手伝う品をそろえていく。

    type Ware
        = Goods Goods -- 買ったその場で効く品
        | Plot Plot -- 池の中の場所を選んで使う品

場所の要る品を型で分けることで、「場所を選ばずに囲いを買う」「マスを指して看板を買う」とは書けない。


# 品物

@docs Ware, Goods, Plot, Kind, all, label, icon, kind, description, evidence, price, limit


# 応援の入り方

@docs perCatch, perDay, signBonus


# 回復を手伝う品の効き目（大きさはどれも仮定。根拠は docs/design/recovery-aids.md）

@docs tubDragonfly, tubScorpion, bankGrowth, bankArrival, plotDepth, plantingAmount

-}

import Domain.Management as M exposing (Method(..), Tool(..), TrapKind(..), Upgrade(..))


type Ware
    = Goods Goods
    | Plot Plot


{-| 買ったその場で効く品
-}
type Goods
    = Sharpen -- 探る道具のレベルアップ
    | Net -- 手づかみから、たも網に持ちかえる
    | Shovel -- 探るときに巣穴も掘る
    | MoreTraps -- かご罠が増える
    | Conversion -- かご罠1個を連続捕獲装置に改造する
    | GearUp Upgrade -- 罠の改良
    | Meeting -- 観察会を開いて協力者を招く
    | FishingDerby -- その場で釣り大会を開く
    | Carp -- コイを放流する（稚ザリを食べるが、国内外来種）
    | Sign -- 観察の看板
    | Tub -- 避難ビオトープ
    | Bank -- なだらかな土の岸
    | Levee -- 浅場の小さな堤


{-| 池の浅場の2×2マスを選んで使う品
-}
type Plot
    = Fence -- 水草の囲い
    | Planting -- 水草の植え付け


{-| 品物の種類（棚での色分け）
-}
type Kind
    = Hunting -- 探る道具
    | Trapping -- 罠
    | People -- 仲間・出来事
    | Recovery -- 回復を手伝う品


{-| 棚に並べる順
-}
all : List Ware
all =
    List.map Goods [ Sharpen, Net, Shovel, MoreTraps, Conversion ]
        ++ List.map (GearUp >> Goods) M.allUpgrades
        ++ List.map Goods [ Meeting, FishingDerby, Carp ]
        ++ List.map Plot [ Fence, Planting ]
        ++ List.map Goods [ Sign, Tub, Bank, Levee ]


kind : Ware -> Kind
kind ware =
    case ware of
        Plot _ ->
            Recovery

        Goods goods ->
            case goods of
                Sharpen ->
                    Hunting

                Net ->
                    Hunting

                Shovel ->
                    Hunting

                MoreTraps ->
                    Trapping

                Conversion ->
                    Trapping

                GearUp _ ->
                    Trapping

                Meeting ->
                    People

                FishingDerby ->
                    People

                Carp ->
                    People

                Sign ->
                    Recovery

                Tub ->
                    Recovery

                Bank ->
                    Recovery

                Levee ->
                    Recovery


label : Ware -> String
label ware =
    case ware of
        Plot Fence ->
            "水草の囲い"

        Plot Planting ->
            "水草を植える"

        Goods goods ->
            case goods of
                Sharpen ->
                    "道具の腕前"

                Net ->
                    "たも網"

                Shovel ->
                    "シャベル"

                MoreTraps ->
                    "かご罠 ＋" ++ String.fromInt M.trapsPerSet ++ "個"

                Conversion ->
                    "連続捕獲装置"

                GearUp u ->
                    M.upgradeLabel u

                Meeting ->
                    "観察会"

                FishingDerby ->
                    "釣り大会"

                Carp ->
                    "コイの放流"

                Sign ->
                    "観察の看板"

                Tub ->
                    "避難ビオトープ"

                Bank ->
                    "土の岸"

                Levee ->
                    "浅場の堤"


icon : Ware -> String
icon ware =
    case ware of
        Plot Fence ->
            "🥬"

        Plot Planting ->
            "🌱"

        Goods goods ->
            case goods of
                Sharpen ->
                    "💪"

                Net ->
                    "🥅"

                Shovel ->
                    "⛏️"

                MoreTraps ->
                    "🪤"

                Conversion ->
                    "⚙️"

                GearUp u ->
                    M.upgradeIcon u

                Meeting ->
                    "👥"

                FishingDerby ->
                    "🎣"

                Carp ->
                    "🐟"

                Sign ->
                    "🪧"

                Tub ->
                    "🪣"

                Bank ->
                    "🌾"

                Levee ->
                    "🧱"


description : Ware -> String
description ware =
    case ware of
        Plot Fence ->
            "浅場の2×2マスを、ザリガニが入れない目の細かいネットで囲う。中の水草は食べられずに育つ。ザリガニが多いうちに水草を守るなら、まず囲うこと。あとからドラッグで動かせる。"

        Plot Planting ->
            "浅場の2×2マスに水草を植える（水草の被度＋25%）。ザリガニが多いうちは食べられてしまうので、囲いの中に植えるのがよい。ザリガニが減ったあとなら、囲いがなくても残りやすい。"

        Goods goods ->
            case goods of
                Sharpen ->
                    "慣れて手際がよくなり、手づかみ・たも網で1回に捕れる数の上限が増える（1レベルごとに5割増し、Lv." ++ String.fromInt M.toolMaxLevel ++ "で3倍）。手づかみが Lv." ++ String.fromInt M.netAfterLevel ++ " になると、棚にたも網が並ぶ（レベルはたも網に引き継ぐ）。"

                Net ->
                    "手づかみの代わりに、たも網で探るようになる（レベルはそのまま）。" ++ M.methodDescription (Catch DipNet)

                Shovel ->
                    "池をクリックしたマスに巣穴の個体がいれば、いっしょに掘る（準備ができているときだけ）。" ++ M.methodDescription (Catch Spade)

                MoreTraps ->
                    "かご罠が" ++ String.fromInt M.trapsPerSet ++ "個増え、協力者が岸辺の空いている所に置く（" ++ String.fromInt M.maxTraps ++ "個まで）。餌で誘って捕り、大きな個体ほどよく入る。中身は罠をクリックするか、協力者の巡回で回収する。巡回の1周が3日を超えると働きが落ちるので、協力者も増やそう。"

                Conversion ->
                    "置いてあるかご罠のうち、まわりにザリガニがいちばん多い1個を改造する。" ++ M.methodDescription (SetTrap ContinuousTrap)

                GearUp u ->
                    M.upgradeDescription u

                Meeting ->
                    "池の生きもの観察会を開いて、協力者を" ++ String.fromInt M.crewPerMeeting ++ "人招く。1人増えるごとに、巡回で1日に引き上げられる罠が1.2個増え、釣り大会や巣穴掘りの準備も速くなる。"

                FishingDerby ->
                    "今すぐ開く。" ++ M.methodDescription Derby ++ "開いたあとは、次の準備に日数がかかる。"

                Carp ->
                    "コイを3匹放す。稚ザリを食べるのでザリガニは減るが、コイ自身も国内外来種で、水生昆虫やタニシなどの貝を食べ、水草を掘り返して水を濁らせる。安くて手軽だが、在来生物の回復にはかえって遠回りになる。"

                Sign ->
                    "池に戻ってきた生きものを、道ゆく人に知らせる看板。池の回復から集まる応援が2割増える。"

                Tub ->
                    "池のそばに水草を植えた容器を置き、ザリガニを抑えきれない間の避難先にする。春〜夏に、ヤゴとミズカマキリが少しずつ増える。"

                Bank ->
                    "岸の段差をなくして、土のなだらかな岸にする。ゲンゴロウの幼虫は岸に上がり、土の中で蛹になる。飛んできたゲンゴロウが居つきやすく、増えやすくなる。"

                Levee ->
                    "浅場に低い堤を築き、池干しで水を抜いても一部に水が残るようにする。池干しで減るヤゴ・ミズカマキリ・ゲンゴロウ・タニシが、半分ですむ。"


{-| 実際の保全での根拠。どこまで確かめられているかを正しく伝える
-}
evidence : Ware -> Maybe String
evidence ware =
    case ware of
        Plot Fence ->
            Just "オランダの湖の実験や千葉県の池で、ザリガニを入れない区画の水草が育っています。"

        Plot Planting ->
            Just "オランダの湖の実験では、囲いの中に植えた水草が育ち、植えなければ6週間では芽生えませんでした。"

        Goods Tub ->
            Just "環境省の手引きに、池の隣の容器をトンボ類が使った例があります。どれだけ増えるかは分かっていません。"

        Goods Bank ->
            Just "効果は確かめられている途中です。近い種の飼育観察で、岸の段差が幼虫の上陸の妨げになりました。"

        Goods Levee ->
            Just "効果は確かめられている途中です。香川県のため池の研究で提案されている方法です。"

        Goods Sign ->
            Just "ゲームのための仕組みです。"

        _ ->
            Nothing


{-| `count` 個買ったあとの、次の1個の値段
-}
price : Ware -> Int -> Float
price ware count =
    let
        from base growth =
            toFloat (round (base * growth ^ toFloat count))
    in
    case ware of
        Plot Fence ->
            from 60 1.7

        Plot Planting ->
            from 40 1.7

        Goods goods ->
            case goods of
                Sharpen ->
                    from 15 2

                Net ->
                    from 40 1

                Shovel ->
                    from 120 1

                MoreTraps ->
                    from 60 1.35

                Conversion ->
                    from 150 1.35

                GearUp _ ->
                    from 80 1.7

                Meeting ->
                    from 50 1.4

                FishingDerby ->
                    from 40 1.5

                Carp ->
                    from 30 1

                Sign ->
                    from 60 1.5

                Tub ->
                    from 80 1.8

                Bank ->
                    from 150 2

                Levee ->
                    from 300 1


{-| 買える数の上限（道具や罠のように、ほかの決まりで止まるものは `Nothing`）
-}
limit : Ware -> Maybe Int
limit ware =
    case ware of
        Plot _ ->
            Just 5

        Goods Sign ->
            Just 5

        Goods Tub ->
            Just 4

        Goods Bank ->
            Just 3

        Goods Levee ->
            Just 1

        _ ->
            Nothing



-- INCOME


{-| 捕った（池干しで干上がって死んだ）ザリガニ1匹あたりの応援
-}
perCatch : Float
perCatch =
    1


{-| 池がすっかり回復したときの、1日あたりの応援（看板なしのとき）
-}
perDay : Float
perDay =
    30


{-| 看板1枚ごとに、回復からの応援が増える割合
-}
signBonus : Float
signBonus =
    0.2



-- EFFECTS


{-| 避難ビオトープ1つごとに、繁殖期の1日に増えるヤゴの数
-}
tubDragonfly : Float
tubDragonfly =
    3


{-| 避難ビオトープ1つごとに、繁殖期の1日に増えるミズカマキリの数
-}
tubScorpion : Float
tubScorpion =
    0.03


{-| 土の岸1段ごとに、ゲンゴロウの1日の増え方に足す割合
-}
bankGrowth : Float
bankGrowth =
    0.005


{-| 土の岸1段ごとに、飛んできたゲンゴロウが居つく1日あたりの確率
-}
bankArrival : Float
bankArrival =
    0.015


{-| 囲い・植え付けができる深さ（m）。これより浅いマスだけ
-}
plotDepth : Float
plotDepth =
    0.6


{-| 植え付けで増える水草の被度
-}
plantingAmount : Float
plantingAmount =
    0.25

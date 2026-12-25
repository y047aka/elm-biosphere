module Domain.Shop exposing
    ( Ware(..), Goods(..), Kind(..)
    , label, icon, kind, description, evidence, price, limit, sameLine
    , perCatch, perDay
    , tubDragonfly, tubScorpion
    , plotDepth, plantingAmount
    )

{-| 応援と、応援で買う品物。

ザリガニを捕ることと、池が回復することで、地域からの「応援」が集まる。
応援を使って、駆除の道具や、回復を手伝う品をそろえていく。

    type Ware
        = Goods Goods -- 買ったその場で効く品
        | Fence -- 池の中の場所を選んで使う品（水草の囲い）

場所の要る品を型で分けることで、「場所を選ばずに囲いを買う」「マスを指して容器を買う」とは書けない。
探る道具（`Tool`）と罠の改良（`Refit`）は、棚の1つの枠で1段ずつ進む。枠には次の段だけが並ぶ。


# 品物

@docs Ware, Goods, Kind, label, icon, kind, description, evidence, price, limit, sameLine


# 応援の入り方

@docs perCatch, perDay


# 回復を手伝う品の効き目（大きさはどれも仮定。根拠は docs/design/recovery-aids.md）

@docs tubDragonfly, tubScorpion, plotDepth, plantingAmount

-}

import Domain.Management as M exposing (Method(..), Refit(..), Tool(..), ToolStep(..), TrapKind(..))


type Ware
    = Goods Goods
    | Fence -- 水草の囲い（苗つき）


{-| 買ったその場で効く品
-}
type Goods
    = Tool ToolStep -- 探る道具の、次の段
    | MoreTraps -- かご罠が増える
    | Refit Refit -- 罠の改良の、次の段
    | FishingDerby -- その場で釣り大会を開く
    | Carp -- コイを放流する（稚ザリを食べるが、国内外来種）
    | Tub -- 避難ビオトープ


{-| 品物の種類（棚での色分け）
-}
type Kind
    = Hunting -- 探る道具
    | Trapping -- 罠
    | People -- 出来事
    | Recovery -- 回復を手伝う品


kind : Ware -> Kind
kind ware =
    case ware of
        Fence ->
            Recovery

        Goods goods ->
            case goods of
                Tool _ ->
                    Hunting

                MoreTraps ->
                    Trapping

                Refit _ ->
                    Trapping

                FishingDerby ->
                    People

                Carp ->
                    People

                Tub ->
                    Recovery


{-| 棚の同じ枠の品か（段だけが違うものも同じ枠とみなす）
-}
sameLine : Ware -> Ware -> Bool
sameLine a b =
    case ( a, b ) of
        ( Goods (Tool _), Goods (Tool _) ) ->
            True

        ( Goods (Refit _), Goods (Refit _) ) ->
            True

        _ ->
            a == b


label : Ware -> String
label ware =
    case ware of
        Fence ->
            "水草の囲い"

        Goods goods ->
            case goods of
                Tool (Practice level) ->
                    "道具の腕前 Lv." ++ String.fromInt level

                Tool TakeNet ->
                    "たも網"

                Tool TakeSpade ->
                    "シャベル"

                MoreTraps ->
                    "かご罠 ＋" ++ String.fromInt M.trapsPerSet ++ "個"

                Refit r ->
                    M.refitLabel r

                FishingDerby ->
                    "釣り大会"

                Carp ->
                    "コイの放流"

                Tub ->
                    "避難ビオトープ"


icon : Ware -> String
icon ware =
    case ware of
        Fence ->
            "🥬"

        Goods goods ->
            case goods of
                Tool (Practice _) ->
                    "💪"

                Tool TakeNet ->
                    "🥅"

                Tool TakeSpade ->
                    "⛏️"

                MoreTraps ->
                    "🪤"

                Refit r ->
                    M.refitIcon r

                FishingDerby ->
                    "🎣"

                Carp ->
                    "🐟"

                Tub ->
                    "🪣"


description : Ware -> String
description ware =
    case ware of
        Fence ->
            "浅場の2×2マスを、ザリガニが入れない目の細かいネットで囲い、中に水草の苗を植える（水草の被度＋25%）。囲わずに植えると食べられ、囲うだけでは芽生えにくいので、いっしょに行う。あとからドラッグで動かせる。"

        Goods goods ->
            case goods of
                Tool (Practice level) ->
                    "慣れて手際がよくなり、1回に捕れる数の上限が5割増える。"
                        ++ (if level <= M.netAfterLevel then
                                "手づかみが Lv." ++ String.fromInt M.netAfterLevel ++ " になると、次はたも網に持ちかえられる。"

                            else
                                "Lv." ++ String.fromInt M.toolMaxLevel ++ " まで育つと、次はシャベルが手に入る。"
                           )

                Tool TakeNet ->
                    "手づかみの代わりに、たも網で探るようになる（レベルはそのまま）。" ++ M.methodDescription (Catch DipNet)

                Tool TakeSpade ->
                    "池をクリックしたマスに巣穴の個体がいれば、いっしょに掘る（準備ができているときだけ）。" ++ M.methodDescription (Catch Spade)

                MoreTraps ->
                    "かご罠が" ++ String.fromInt M.trapsPerSet ++ "個増え、協力者が岸辺の空いている所に置く（" ++ String.fromInt M.maxTraps ++ "個まで）。餌で誘って捕り、大きな個体ほどよく入る。中身は罠をクリックするか、協力者の巡回で回収する。罠が多いほど巡回の1周が長くなる。協力者は、釣り大会や池干し、池の回復で増える。"

                Refit r ->
                    M.refitDescription r

                FishingDerby ->
                    "今すぐ開く。" ++ M.methodDescription Derby ++ "30匹以上釣れると、年に1度、参加者が1人協力者に加わる。開いたあとは、次の準備に日数がかかる。"

                Carp ->
                    "コイを3匹放す。稚ザリを食べるのでザリガニは減るが、コイ自身も国内外来種で、水生昆虫やタニシなどの貝を食べ、水草を掘り返して水を濁らせる。安くて手軽だが、在来生物の回復にはかえって遠回りになる。"

                Tub ->
                    "池のそばに水草を植えた容器を置き、ザリガニを抑えきれない間の避難先にする。春〜夏に、ヤゴとミズカマキリが少しずつ増える。"


{-| 実際の保全での根拠。どこまで確かめられているかを正しく伝える
-}
evidence : Ware -> Maybe String
evidence ware =
    case ware of
        Fence ->
            Just "オランダの湖の実験では、囲いの中に植えた水草が育ち、囲っただけの所では6週間たっても芽生えませんでした。"

        Goods Tub ->
            Just "環境省の手引きに、池の隣の容器をトンボ類が使った例があります。どれだけ増えるかは分かっていません。"

        Goods (Refit LineMesh) ->
            Just "英国の川の調査では、5mm目の網を足すと、罠で捕れる大きさの個体が全体の2.3%から10.1%に増えました。それでも罠だけでは駆除できないとされています。"

        _ ->
            Nothing


{-| `count` 個買ったあとの、次の1個の値段。段で進む品は、段ごとに決まっている
-}
price : Ware -> Int -> Float
price ware count =
    let
        from base growth =
            toFloat (round (base * growth ^ toFloat count))
    in
    case ware of
        Fence ->
            from 80 1.2

        Goods goods ->
            case goods of
                Tool (Practice level) ->
                    15 * 2 ^ toFloat (level - 2)

                Tool TakeNet ->
                    40

                Tool TakeSpade ->
                    120

                MoreTraps ->
                    from 60 1.24

                Refit ChangeBait ->
                    100

                Refit LineMesh ->
                    200

                Refit ConvertCages ->
                    300

                FishingDerby ->
                    from 40 1.5

                Carp ->
                    from 30 1

                Tub ->
                    from 80 1.4


{-| 買える数の上限（道具や罠のように、ほかの決まりで止まるものは `Nothing`）
-}
limit : Ware -> Maybe Int
limit ware =
    case ware of
        Fence ->
            Just 10

        Goods Tub ->
            Just 5

        _ ->
            Nothing



-- INCOME


{-| 捕った（池干しで干上がって死んだ）ザリガニ1匹あたりの応援
-}
perCatch : Float
perCatch =
    1


{-| 池がすっかり回復したときの、1日あたりの応援
-}
perDay : Float
perDay =
    26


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


{-| 囲いができる深さ（m）。これより浅いマスだけ
-}
plotDepth : Float
plotDepth =
    0.6


{-| 囲いの中に植える苗で増える水草の被度
-}
plantingAmount : Float
plantingAmount =
    0.25

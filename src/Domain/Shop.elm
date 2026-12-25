module Domain.Shop exposing
    ( Ware(..), Goods(..), Kind(..)
    , label, icon, kind, description, evidence, price, limit
    , perCatch
    , tubDragonfly, tubScorpion
    , plotDepth, plantingAmount
    )

{-| 応援と、応援で買う品物。

ザリガニを捕ることと、池が回復することで、地域からの「応援」が集まる。
応援を使って、釣り大会を開いたり、回復を手伝う品をそろえたりする。

    type Ware
        = Goods Goods -- 買ったその場で効く品
        | Fence -- 池の中の場所を選んで使う品（水草の囲い）

場所の要る品を型で分けることで、「場所を選ばずに囲いを買う」「マスを指して容器を買う」とは書けない。
棚には、くり返し使う品だけが並ぶ。道具・技能・罠はスキルツリー（`Domain.Skill`）で習得する。


# 品物

@docs Ware, Goods, Kind, label, icon, kind, description, evidence, price, limit


# 応援の入り方

@docs perCatch


# 回復を手伝う品の効き目（大きさはどれも仮定。根拠は docs/design/recovery-aids.md）

@docs tubDragonfly, tubScorpion, plotDepth, plantingAmount

-}

import Domain.Management as M exposing (Method(..))


type Ware
    = Goods Goods
    | Fence -- 水草の囲い（苗つき）


{-| 買ったその場で効く品
-}
type Goods
    = FishingDerby -- その場で釣り大会を開く
    | Carp -- コイを放流する（稚ザリを食べるが、国内外来種）
    | Tub -- 避難ビオトープ


{-| 品物の種類（棚での色分け）
-}
type Kind
    = People -- 出来事
    | Recovery -- 回復を手伝う品


kind : Ware -> Kind
kind ware =
    case ware of
        Fence ->
            Recovery

        Goods goods ->
            case goods of
                FishingDerby ->
                    People

                Carp ->
                    People

                Tub ->
                    Recovery


label : Ware -> String
label ware =
    case ware of
        Fence ->
            "水草の囲い"

        Goods goods ->
            case goods of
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
        Fence ->
            from 80 1.2

        Goods goods ->
            case goods of
                FishingDerby ->
                    from 40 1.5

                Carp ->
                    from 30 1

                Tub ->
                    from 80 1.4


{-| 買える数の上限（決めていないものは `Nothing`）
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


{-| 捕った（池干しで干上がって死んだ）ザリガニ1匹あたりの応援。応援が集まるのは捕獲だけで、時間がたっても増えない
-}
perCatch : Float
perCatch =
    1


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


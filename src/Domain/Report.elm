module Domain.Report exposing (Report, Mark, title, icon, isFinal, changes, approximate)

{-| 季節のレポート：季節が終わるたびに（年に4回）、はじめと終わりの池を比べ、駆除の記録をまとめる。

現実の池では残っているザリガニを数えられないので、池にいる数は、推定するスキルを習得したときだけ載せる。捕った数と、同じ手間で捕れた数を載せる。

@docs Report, Mark, title, icon, isFinal, changes, approximate

-}

import Domain.Calendar as Calendar exposing (Season(..))
import Domain.Catches as Catches exposing (Catches, Means(..))
import Domain.Trouble exposing (Trouble)


{-| ある日の池の様子
-}
type alias Mark =
    { date : String -- 「6月1日」
    , plantCover : Int -- 水草の被度（%）
    , transparency : Int -- 透明度（cm）
    , recovery : Int -- 池の回復（%）
    , volunteers : Int
    , traps : Int
    , remaining : Maybe Int -- 残っているザリガニの推定（推定するスキルがあるときだけ）
    }


type alias Report =
    { year : Int
    , season : Season
    , days : Int
    , start : Mark
    , end : Mark
    , caught : Catches -- この季節に駆除した分
    , yearAgo : Maybe Catches -- 前の年の同じ季節の分。季節の長さが同じときだけ比べる（1年目の春は5月だけなので比べない）
    , troubles : List Trouble
    }


title : Report -> String
title r =
    String.fromInt r.year ++ "年目 " ++ Calendar.seasonLabel r.season ++ "のレポート"


icon : Report -> String
icon r =
    case r.season of
        Spring ->
            "🌸"

        Summer ->
            "🌻"

        Autumn ->
            "🍁"

        Winter ->
            "⛄"


{-| 総合評価を添えるレポート：始めてから丸5年がたって、最初に季節が終わるとき
-}
isFinal : Report -> Bool
isFinal r =
    r.year == 6 && r.season == Spring


{-| 前の年の同じ季節と比べて分かること。
捕れる数は季節で大きく変わるので、となりの季節とは比べない
-}
changes : Report -> List String
changes r =
    let
        sinceLastYear before =
            let
                -- 両方の年に続けて使った手段の、同じ手間で捕れた数（数回だけでは、たまたまの揺れが大きい）
                steady means =
                    Catches.effort means before >= 20 && Catches.effort means r.caught >= 20

                rates =
                    [ ByHand, ByNet, ByClub, ByTrap ]
                        |> List.filter steady
                        |> List.filterMap
                            (\means ->
                                Maybe.map3 (\unit a b -> { name = Catches.label means ++ unit ++ "あたり", before = a, now = b })
                                    (Catches.effortLabel means)
                                    (Catches.perEffort means before)
                                    (Catches.perEffort means r.caught)
                            )

                rateText x =
                    x.name ++ Catches.decimal x.before ++ "匹 → " ++ Catches.decimal x.now ++ "匹"
            in
            [ Just
                ("前の年の"
                    ++ Calendar.seasonLabel r.season
                    ++ "は"
                    ++ String.fromInt (round (Catches.total before))
                    ++ "匹、今年は"
                    ++ String.fromInt (round (Catches.total r.caught))
                    ++ "匹を駆除しました。"
                )
            , if List.isEmpty rates then
                Nothing

              else
                Just
                    ("同じ手間で捕れた数："
                        ++ String.join "、" (List.map rateText rates)
                        ++ "。"
                        ++ (if List.all (\x -> x.now <= 0.7 * x.before) rates then
                                "どれも減っていて、池のザリガニが減ってきた手がかりです。"

                            else
                                ""
                           )
                    )
            ]
                |> List.filterMap identity

        plants =
            if r.end.plantCover >= r.start.plantCover + 3 then
                [ "水草が増えました。水草はトンボのヤゴやメダカのすみかになります。" ]

            else
                []
    in
    (r.yearAgo |> Maybe.map sinceLastYear |> Maybe.withDefault []) ++ plants


{-| 推定した数の見せ方：上から2桁だけを残す（1234 → 1200）
-}
approximate : Float -> Int
approximate x =
    let
        unit n =
            if n < 100 then
                1

            else
                10 * unit (n / 10)
    in
    round (x / unit x) * round (unit x)

module Domain.Report exposing (Report, Mark, YearAgo, title, icon, isFinal, changes)

{-| 季節のレポート：季節が終わるたびに（年に4回）、はじめと終わりの池を比べる。

@docs Report, Mark, YearAgo, title, icon, isFinal, changes

-}

import Domain.Calendar as Calendar exposing (Season(..))
import Domain.Trouble exposing (Trouble)


{-| ある日の池の様子
-}
type alias Mark =
    { date : String -- 「6月1日」
    , adults : Int
    , juveniles : Int
    , plantCover : Int -- 水草の被度（%）
    , transparency : Int -- 透明度（cm）
    , recovery : Int -- 池の回復（%）
    , volunteers : Int
    , traps : Int
    }


{-| 前の年の、同じ季節の終わりの様子。捕獲数は、季節の長さが同じときだけ比べる
（1年目の春は5月だけなので比べない）
-}
type alias YearAgo =
    { adults : Int, juveniles : Int, caught : Maybe Int }


type alias Report =
    { year : Int
    , season : Season
    , days : Int
    , start : Mark
    , end : Mark
    , caught : Int
    , byMethod : List ( String, Int )
    , yearAgo : Maybe YearAgo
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


{-| 前の年の同じころと比べて分かること。
季節で数が大きく変わる（稚ザリは秋に増える）ので、季節のはじめと終わりだけでは判断しない
-}
changes : Report -> List String
changes r =
    let
        n =
            String.fromInt

        sinceLastYear ago =
            [ Just
                ("前の年の同じころ、成体は約"
                    ++ n ago.adults
                    ++ "匹でした。いまは約"
                    ++ n r.end.adults
                    ++ "匹です"
                    ++ (if r.end.adults * 20 > ago.adults * 21 then
                            "（増えています）。"

                        else if r.end.adults * 2 <= ago.adults then
                            "（半分以下に減りました）。"

                        else
                            "。"
                       )
                )
            , if r.end.adults < ago.adults && r.end.juveniles * 2 > ago.juveniles * 3 && r.end.juveniles > 200 then
                Just "成体は減りましたが、稚ザリは増えています。大きな個体が減ると、共食いや餌の取り合いが減って、稚ザリが生き残りやすくなるためです。"

              else
                Nothing
            , ago.caught
                |> Maybe.andThen
                    (\last ->
                        if r.caught < last && r.end.adults < ago.adults then
                            Just ("捕獲数は前の年の" ++ Calendar.seasonLabel r.season ++ "（" ++ n last ++ "匹）より少なくなりました。池のザリガニが減ってきたためと考えられます。")

                        else
                            Nothing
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

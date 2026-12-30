module Domain.Report exposing (Report, Mark, title, icon, changes, approximate)

{-| 季節のレポート：季節が終わるたびに（年に4回）、はじめと終わりの池を比べ、捕獲の記録をまとめる。

現実の池では残っているザリガニを数えられないので、池にいる数は、推定するスキルを習得したときだけ載せる。捕獲は総数だけを載せ、手段や大きさの内訳はグラフに任せる。

@docs Report, Mark, title, icon, changes, approximate

-}

import Domain.Calendar as Calendar exposing (Season(..))
import Domain.Catches as Catches exposing (Catches)
import Domain.Trouble exposing (Trouble)


{-| ある日の池の様子
-}
type alias Mark =
    { date : String -- 「6月1日」
    , plantCover : Int -- 水草の被度（%）
    , transparency : Int -- 透明度（cm）
    , recovery : Int -- 池の回復（%）
    , entered : Int -- 水路から池に入った数の累計（水路でつながる池だけ）
    , strayed : Int -- 水を下げたときに陸へ逃げた数の累計
    , remaining : Maybe Int -- 残っているザリガニの推定（推定するスキルがあるときだけ）
    }


type alias Report =
    { year : Int
    , season : Season
    , days : Int
    , start : Mark
    , end : Mark
    , caught : Catches -- この季節に捕獲した分
    , yearAgo : Maybe Catches -- 前の年の同じ季節の分。季節の長さが同じときだけ比べる（1年目の春は5月だけなので比べない）
    , troubles : List Trouble
    , final : Bool -- 総合評価を添えるか：決めた年数がたって、最初に季節が終わるとき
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


{-| 前の年の同じ季節と比べて分かること。
捕れる数は季節で大きく変わるので、となりの季節とは比べない
-}
changes : Report -> List String
changes r =
    let
        sinceLastYear before =
            let
                ( last, now ) =
                    ( round (Catches.total before), round (Catches.total r.caught) )
            in
            if last == 0 && now == 0 then
                []

            else
                [ "前の年の" ++ Calendar.seasonLabel r.season ++ "は" ++ String.fromInt last ++ "匹、今年は" ++ String.fromInt now ++ "匹を捕獲しました。" ]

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

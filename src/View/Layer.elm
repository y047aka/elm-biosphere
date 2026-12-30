module View.Layer exposing (Layer, Access(..), all, access, color, format, icon, label, note, reading, scale, stops)

{-| 情報レイヤー：池のマスを、1つの観点の値で塗り分ける。

どのレイヤーも、シミュレーションが実際に使っている値か、記録した数をそのまま見せる。
調べないと分からないもの（成体・巣穴の数）は、その調査を習得すると見られる。

@docs Layer, Access, all, access, color, format, icon, label, note, reading, scale, stops

-}

import Domain.CatchMap as CatchMap
import Domain.Crayfish as Crayfish
import Domain.Pond as Pond exposing (Footing(..), WaterCell)
import Domain.Skill as Skill exposing (Skill(..))
import Domain.Trap as Trap
import Domain.WaterDict as WaterDict
import Domain.World as World exposing (World)


type Layer
    = Temperature
    | Depth
    | Plants
    | Siting
    | RecentCatch
    | TotalCatch
    | Adults
    | Burrows


type Access
    = Open
    | Needs Skill -- この調査を習得すると見られる
    | Absent -- この池では使わない


all : List Layer
all =
    [ RecentCatch, TotalCatch, Temperature, Depth, Plants, Siting, Adults, Burrows ]


access : World -> Layer -> Access
access w layer =
    let
        survey skill =
            if World.knows skill w then
                Open

            else if Skill.taught w.site skill then
                Needs skill

            else
                Absent
    in
    case layer of
        Siting ->
            if WaterDict.size w.traps > 0 then
                Open

            else
                Absent

        Adults ->
            survey SizeSurvey

        Burrows ->
            survey BurrowSurvey

        _ ->
            Open


icon : Layer -> String
icon layer =
    case layer of
        Temperature ->
            "🌡️"

        Depth ->
            "📏"

        Plants ->
            "🌿"

        Siting ->
            "🪤"

        RecentCatch ->
            "🦞"

        TotalCatch ->
            "📚"

        Adults ->
            "🔎"

        Burrows ->
            "🕳️"


label : Layer -> String
label layer =
    case layer of
        Temperature ->
            "水温"

        Depth ->
            "水深"

        Plants ->
            "水草"

        Siting ->
            "罠の入りやすさ"

        RecentCatch ->
            "捕獲（30日）"

        TotalCatch ->
            "捕獲（累計）"

        Adults ->
            "成体の数"

        Burrows ->
            "巣穴の数"


{-| 読み方のひとこと
-}
note : Layer -> String
note layer =
    case layer of
        Temperature ->
            "浅い所ほど早く温まり、早く冷えます。色は、池の平均との差です"

        Depth ->
            "いまの水位での深さです"

        Plants ->
            "水草が水面をおおう割合です"

        Siting ->
            "岸ぎわを1とした、罠への入りやすさです"

        RecentCatch ->
            "この30日に、そのマスで捕獲した数です。罠の分は、回収したときに数えます"

        TotalCatch ->
            "この池で始めてから、そのマスで捕獲した数です。罠の分は、回収したときに数えます"

        Adults ->
            "巣穴の中のものも入れた、MとLの推定数です"

        Burrows ->
            "そのマスにある巣穴の数です"


{-| そのマスの値。水のないマスや、1匹もいないマスは塗らない
-}
reading : Layer -> World -> WaterCell -> Maybe Float
reading layer w c =
    let
        counted n =
            if n >= 0.5 then
                Just n

            else
                Nothing

        wet f =
            case Pond.footing (World.drawdownNow w) (Pond.waterTile c) of
                Submerged d ->
                    Just (f d)

                Exposed ->
                    Nothing
    in
    case layer of
        Temperature ->
            wet (\_ -> World.temperatureAt c w)

        Depth ->
            wet identity

        Plants ->
            wet (\_ -> 100 * (World.patchAt c w).plant)

        Siting ->
            wet (\d -> Trap.siting { shore = (World.tileNow c w).shore, depth = d })

        RecentCatch ->
            counted (CatchMap.recent c w.catchMap)

        TotalCatch ->
            counted (CatchMap.total c w.catchMap)

        Adults ->
            counted (Crayfish.adultsTotal (World.patchAt c w).crayfish)

        Burrows ->
            counted (World.burrowedAt c w)


{-| 色の幅：低い端・中ほど・高い端の値。数えるものは、多いマスに引っぱられて残りが同じ色に見えないよう、
少ない側を細かく塗り分ける（中ほどの色が、最大の4分の1）
-}
scale : Layer -> List World -> { low : Float, mid : Float, high : Float }
scale layer worlds =
    let
        most least =
            let
                top =
                    worlds
                        |> List.concatMap (\w -> List.filterMap (reading layer w) (Pond.waterCells w.site))
                        |> List.maximum
                        |> Maybe.withDefault 0
                        |> max least
            in
            { low = 0, mid = top / 4, high = top }
    in
    case layer of
        Temperature ->
            let
                mean =
                    List.sum (List.map World.waterTemperature worlds) / toFloat (max 1 (List.length worlds))
            in
            { low = mean - 2.5, mid = mean, high = mean + 2.5 }

        Depth ->
            { low = 0, mid = 1, high = 2 }

        Plants ->
            { low = 0, mid = 50, high = 100 }

        Siting ->
            { low = 0, mid = 0.5, high = 1 }

        Adults ->
            most 4

        Burrows ->
            most 4

        _ ->
            most 8


{-| 値を文字にする
-}
format : Layer -> Float -> String
format layer v =
    let
        fixed1 x =
            let
                n =
                    round (x * 10)
            in
            String.fromInt (n // 10) ++ "." ++ String.fromInt (abs (remainderBy 10 n))
    in
    case layer of
        Temperature ->
            fixed1 v ++ "℃"

        Depth ->
            fixed1 v ++ "m"

        Plants ->
            String.fromInt (round v) ++ "%"

        Siting ->
            String.fromFloat (toFloat (round (v * 100)) / 100) ++ "倍"

        Burrows ->
            String.fromInt (round v) ++ "か所"

        _ ->
            String.fromInt (round v) ++ "匹"



-- COLOR


type alias Rgb =
    ( Float, Float, Float )


{-| 低い端から高い端への色。量は1つの色相の濃さで、水温だけは平均をはさんだ青と赤で表す
-}
ramp : Layer -> List Rgb
ramp layer =
    case layer of
        Temperature ->
            [ ( 23, 87, 172 ), ( 106, 171, 241 ), ( 239, 239, 239 ), ( 240, 134, 120 ), ( 184, 38, 38 ) ]

        Depth ->
            [ ( 204, 227, 253 ), ( 81, 156, 237 ), ( 14, 61, 126 ) ]

        Plants ->
            [ ( 233, 245, 214 ), ( 110, 180, 80 ), ( 20, 82, 36 ) ]

        Siting ->
            [ ( 240, 232, 250 ), ( 160, 122, 210 ), ( 74, 38, 128 ) ]

        Adults ->
            [ ( 253, 226, 220 ), ( 230, 104, 90 ), ( 122, 16, 22 ) ]

        Burrows ->
            [ ( 246, 232, 208 ), ( 178, 122, 66 ), ( 78, 44, 18 ) ]

        _ ->
            [ ( 255, 236, 208 ), ( 240, 134, 40 ), ( 128, 48, 8 ) ]


css : Rgb -> String
css ( r, g, b ) =
    "rgb(" ++ String.join "," (List.map (round >> String.fromInt) [ r, g, b ]) ++ ")"


{-| 凡例の帯に使う色（低い順）
-}
stops : Layer -> List String
stops =
    ramp >> List.map css


color : Layer -> { low : Float, mid : Float, high : Float } -> Float -> String
color layer { low, mid, high } v =
    let
        along =
            clamp 0 1 <|
                if v <= mid then
                    0.5 * (v - low) / max 0.0001 (mid - low)

                else
                    0.5 + 0.5 * (v - mid) / max 0.0001 (high - mid)

        colors =
            ramp layer

        x =
            along * toFloat (List.length colors - 1)

        k =
            min (List.length colors - 2) (floor x)

        t =
            x - toFloat k
    in
    case List.drop k colors of
        ( r0, g0, b0 ) :: ( r1, g1, b1 ) :: _ ->
            css ( r0 + (r1 - r0) * t, g0 + (g1 - g0) * t, b0 + (b1 - b0) * t )

        _ ->
            "none"

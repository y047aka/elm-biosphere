module Domain.Walker exposing (Walker, start, position, cellNear, speed, pause, wadeable)

{-| プレイヤーの人物。キーで歩かせると、進む先のマスを1回ずつ探る。立ち止まっている間は、何も探らない。

@docs Walker, start, position, cellNear, speed, pause, wadeable

-}

import Domain.Pond as Pond exposing (WaterCell)


type alias Walker =
    { at : ( Float, Float ) -- いまいる所（盤面のマスの座標）
    , heading : ( Float, Float ) -- 向いている方（なめらかに向きを変える）
    , moving : Bool -- 歩いているか
    , ahead : Maybe WaterCell -- 最後に探ったマス。同じマスを続けては探らない
    , rest : Float -- 次に探れるまでの日数
    , sinceSearch : Float -- 最後に探ってからの日数（網を振る動きに使う）
    , walked : Bool -- 一度でも歩いたか（始めだけ、操作を示す）
    }


{-| 1日に歩くマスの数（仮定）
-}
speed : Float
speed =
    0.75


{-| 探ってから、次に探れるまでの日数（仮定）。その場で向きを変え続けても、たくさんは探れない
-}
pause : Float
pause =
    2


{-| 歩いて入れる深さ（m、仮定）
-}
wadeable : Float
wadeable =
    1


{-| 岸から少し離れた、浅い所から始める
-}
start : Pond.Site -> Walker
start site =
    let
        cells =
            Pond.waterCells site

        middle =
            List.sum (List.map (position >> Tuple.first) cells) / toFloat (max 1 (List.length cells))
    in
    { at =
        cells
            |> List.sortBy (\c -> abs (Tuple.first (position c) - middle) + 20 * abs ((Pond.waterTile c).baseDepth - 0.35))
            |> List.head
            |> Maybe.withDefault (Pond.anyWaterCell site)
            |> position
    , heading = ( 0, 1 )
    , moving = False
    , ahead = Nothing
    , rest = 0
    , sinceSearch = 9
    , walked = False
    }


position : WaterCell -> ( Float, Float )
position c =
    let
        t =
            Pond.waterTile c
    in
    ( toFloat t.x, toFloat t.y )


{-| その座標のあるマス（池の外なら Nothing）
-}
cellNear : Pond.Site -> ( Float, Float ) -> Maybe WaterCell
cellNear site ( x, y ) =
    let
        spot =
            ( toFloat (round x), toFloat (round y) )
    in
    Pond.waterCells site |> List.filter (\c -> position c == spot) |> List.head

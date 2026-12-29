module Domain.Walker exposing (Walker, start, advance, searched, keepFooting, position, wadeable)

{-| プレイヤーの人物。キーで歩かせると、歩いている間、進む先のマスを探り続ける。立ち止まっている間は、何も探らない。

@docs Walker, start, advance, searched, keepFooting, position, wadeable

-}

import Domain.Pond as Pond exposing (WaterCell)


type alias Walker =
    { at : ( Float, Float ) -- いまいる所（盤面のマスの座標）
    , heading : ( Float, Float ) -- 向いている方（なめらかに向きを変える）
    , moving : Bool -- 歩いているか
    , ahead : Maybe WaterCell -- 最後に探ったマス。岸や深みに当たって進めない間は、同じマスを続けては探らない
    , rest : Float -- 次に探れるまでの日数
    , sinceSwing : Float -- 最後に網を振ってからの日数。せわしなく見えないよう、振るのは2回探るごとに1回
    , walked : Bool -- 一度でも歩いたか（始めだけ、操作を示す）
    }


{-| 1日に歩くマスの数（仮定）
-}
speed : Float
speed =
    0.75


{-| 歩きながら探る間隔（日、仮定）
-}
pause : Float
pause =
    0.5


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
    , sinceSwing = 9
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


{-| `( dx, dy )` の方へ `days` 日分歩く（`( 0, 0 )` なら立ち止まる）。`open` は、入れるマスか。
戻り値に、いま探るマスを添える
-}
advance : Pond.Site -> (WaterCell -> Bool) -> ( Float, Float ) -> Float -> Walker -> ( Walker, Maybe WaterCell )
advance site open ( dx, dy ) days walker =
    let
        size =
            sqrt (dx * dx + dy * dy)

        waited =
            { walker | rest = max 0 (walker.rest - days), sinceSwing = min 9 (walker.sinceSwing + days), moving = False }
    in
    if size == 0 then
        ( waited, Nothing )

    else
        let
            ( ux, uy ) =
                ( dx / size, dy / size )

            ( x, y ) =
                walker.at

            step =
                days * speed

            -- 岸や深みに当たったら、それに沿って進む
            next =
                [ ( x + ux * step, y + uy * step ), ( x + ux * step, y ), ( x, y + uy * step ) ]
                    |> List.filter (\spot -> spot /= walker.at && (cellNear site spot |> Maybe.map open |> Maybe.withDefault False))
                    |> List.head
                    |> Maybe.withDefault walker.at

            turning =
                min 1 (days * 10)

            ( hx, hy ) =
                walker.heading

            moved =
                { waited
                    | at = next
                    , heading = ( hx + (ux - hx) * turning, hy + (uy - hy) * turning )
                    , moving = next /= walker.at
                    , walked = True
                }

            ahead =
                cellNear site ( Tuple.first next + ux, Tuple.second next + uy )
        in
        ( moved
        , if moved.rest > 0 || (not moved.moving && walker.ahead == ahead) then
            Nothing

          else
            ahead
        )


{-| 水が戻るか、囲いができて、いるマスに入れなくなったら、いちばん近い入れるマスへ移る
-}
keepFooting : Pond.Site -> (WaterCell -> Bool) -> Walker -> Walker
keepFooting site open walker =
    if cellNear site walker.at |> Maybe.map open |> Maybe.withDefault False then
        walker

    else
        let
            ( x, y ) =
                walker.at

            distance c =
                let
                    ( cx, cy ) =
                        position c
                in
                (cx - x) ^ 2 + (cy - y) ^ 2
        in
        case Pond.waterCells site |> List.filter open |> List.sortBy distance |> List.head of
            Just c ->
                { walker | at = position c }

            Nothing ->
                walker


{-| そのマスを探ったあと
-}
searched : WaterCell -> Walker -> Walker
searched c walker =
    { walker
        | ahead = Just c
        , rest = pause

        -- 続けて探っている間は、1回おきに振る
        , sinceSwing =
            if walker.sinceSwing > 1.5 * pause then
                0

            else
                walker.sinceSwing
    }

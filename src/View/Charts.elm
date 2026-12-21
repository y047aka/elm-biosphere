module View.Charts exposing (sparkline, stacked)

{-| 個体数の推移を示す小さな折れ線グラフ（1系列の `sparkline` と、積み上げの `stacked`）。
-}

import Svg exposing (Svg)
import Svg.Attributes as A


{-| 値の列（古い順）を、幅w・高さhのスパークラインに描く。
-}
sparkline : { color : String, w : Float, h : Float, label : String } -> List Float -> Svg msg
sparkline { color, w, h, label } values =
    let
        n =
            List.length values

        top =
            values |> List.maximum |> Maybe.withDefault 1 |> max 1

        pad =
            2

        x i =
            if n <= 1 then
                w / 2

            else
                pad + (w - 2 * pad) * toFloat i / toFloat (n - 1)

        y v =
            h - pad - (h - 2 * pad) * v / top

        points =
            values
                |> List.indexedMap (\i v -> String.fromFloat (x i) ++ "," ++ String.fromFloat (y v))
                |> String.join " "

        area =
            String.fromFloat (x 0)
                ++ ","
                ++ String.fromFloat (h - pad)
                ++ " "
                ++ points
                ++ " "
                ++ String.fromFloat (x (n - 1))
                ++ ","
                ++ String.fromFloat (h - pad)

        last =
            values |> List.reverse |> List.head
    in
    Svg.svg
        [ A.viewBox ("0 0 " ++ String.fromFloat w ++ " " ++ String.fromFloat h)
        , A.width (String.fromFloat w)
        , A.height (String.fromFloat h)
        , A.class "spark"
        ]
        (Svg.title [] [ Svg.text (label ++ "（最大 " ++ String.fromInt (round top) ++ "）") ]
            :: Svg.line [ A.x1 "0", A.x2 (String.fromFloat w), A.y1 (String.fromFloat (h - pad)), A.y2 (String.fromFloat (h - pad)), A.stroke "#d9d4c7", A.strokeWidth "1" ] []
            :: (if n >= 2 then
                    [ Svg.polygon [ A.points area, A.fill color, A.opacity "0.12" ] []
                    , Svg.polyline [ A.points points, A.fill "none", A.stroke color, A.strokeWidth "2", A.strokeLinejoin "round", A.strokeLinecap "round" ] []
                    ]

                else
                    []
               )
            ++ (case last of
                    Just v ->
                        [ Svg.circle [ A.cx (String.fromFloat (x (n - 1))), A.cy (String.fromFloat (y v)), A.r "2.5", A.fill color ] [] ]

                    Nothing ->
                        []
               )
        )


{-| 積み上げ折れ線グラフ。系列は下から順に積む。各系列の値の列（古い順）は同じ長さにする。
縦軸は平方根目盛り（積み上げた値の平方根）。桁の違う系列（数千の成体と数万の稚ザリ）を
1つのグラフで見られるようにするため。層の境目の順序は変わらない。
-}
stacked : { w : Float, h : Float, label : String } -> List { color : String, values : List Float } -> Svg msg
stacked { w, h, label } layers =
    let
        pad =
            2

        -- 下から順に積み上げた上端の列
        tops =
            List.foldl
                (\layer acc ->
                    case acc of
                        prev :: _ ->
                            List.map2 (+) prev layer.values :: acc

                        [] ->
                            [ layer.values ]
                )
                []
                layers
                |> List.reverse

        n =
            List.head tops |> Maybe.map List.length |> Maybe.withDefault 0

        top =
            tops |> List.reverse |> List.head |> Maybe.andThen List.maximum |> Maybe.withDefault 1 |> max 1

        x i =
            if n <= 1 then
                w / 2

            else
                pad + (w - 2 * pad) * toFloat i / toFloat (n - 1)

        y v =
            h - pad - (h - 2 * pad) * sqrt (max 0 v / top)

        pointsOf values =
            List.indexedMap (\i v -> String.fromFloat (x i) ++ "," ++ String.fromFloat (y v)) values

        bottoms =
            List.repeat n 0 :: tops

        band layer upper lower =
            Svg.g []
                [ Svg.polygon
                    [ A.points (String.join " " (pointsOf upper ++ List.reverse (pointsOf lower)))
                    , A.fill layer.color
                    , A.opacity "0.75"
                    ]
                    []
                , Svg.polyline
                    [ A.points (String.join " " (pointsOf upper))
                    , A.fill "none"
                    , A.stroke layer.color
                    , A.strokeWidth "1.5"
                    , A.strokeLinejoin "round"
                    ]
                    []
                ]
    in
    Svg.svg
        [ A.viewBox ("0 0 " ++ String.fromFloat w ++ " " ++ String.fromFloat h)
        , A.preserveAspectRatio "none"
        , A.class "spark stacked"
        ]
        (Svg.title [] [ Svg.text (label ++ "（最大 " ++ String.fromInt (round top) ++ "、縦軸は平方根目盛り）") ]
            :: Svg.line [ A.x1 "0", A.x2 (String.fromFloat w), A.y1 (String.fromFloat (h - pad)), A.y2 (String.fromFloat (h - pad)), A.stroke "#d9d4c7", A.strokeWidth "1" ] []
            :: (if n >= 2 then
                    List.map3 band layers tops bottoms

                else
                    []
               )
        )

module View.Charts exposing (sparkline)

{-| 個体数の推移を示す小さな折れ線グラフ（1系列のみ）。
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

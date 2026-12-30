module View.Charts exposing (Column, Point, columns, line, sparkline, stacked)

{-| 小さなグラフ。

  - `sparkline`・`stacked`：ある時点の数（個体数など）の推移を示す折れ線と、積み上げの面
  - `columns`：期間ごとの数を比べる積み上げ棒
  - `line`：期間ごとの値の折れ線（`columns` と期間の位置がそろう）

-}

import Html exposing (Html, div, span, text)
import Html.Attributes exposing (attribute, class, classList, style, title)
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
            h - pad - (h - 2 * pad) * max 0 v / top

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
        (Svg.title [] [ Svg.text (label ++ "（最大 " ++ String.fromInt (round top) ++ "）") ]
            :: Svg.line [ A.x1 "0", A.x2 (String.fromFloat w), A.y1 (String.fromFloat (h - pad)), A.y2 (String.fromFloat (h - pad)), A.stroke "#d9d4c7", A.strokeWidth "1" ] []
            :: (if n >= 2 then
                    List.map3 band layers tops bottoms

                else
                    []
               )
        )


{-| 1つの期間（季節や月）。`group` は期間をまとめる名前（年）、`tick` は棒の下の名前、`detail` は読み上げと吹き出しの説明。
`bars` は左から並べる
-}
type alias Column =
    { group : String, tick : String, detail : String, bars : List Bar }


{-| 積み上げ棒の1本。`name` は棒のすぐ下に書く名前（1つの期間に1本なら空）、`sum` は棒の上に書く合計。
`parts` は下から順に積む（目に見えないほど小さい分は描かない）
-}
type alias Bar =
    { name : String, sum : Int, parts : List { color : String, value : Float } }


{-| 期間ごとの積み上げ棒グラフ。数字は、いちばん高い棒の上にだけ書く。ほかは目盛りと、マウスを乗せたときの説明で読む
-}
columns : String -> List Column -> Html msg
columns label all =
    let
        total bar =
            List.sum (List.map .value bar.parts)

        everyBar =
            List.concat (List.indexedMap (\i c -> List.indexedMap (\k bar -> ( ( i, k ), total bar )) c.bars) all)

        highest =
            List.map Tuple.second everyBar |> List.maximum |> Maybe.withDefault 0

        top =
            niceTop highest

        percent v =
            String.fromFloat (100 * v / top) ++ "%"

        peak =
            everyBar
                |> List.filter (\( _, v ) -> v > 0)
                |> List.sortBy (Tuple.second >> negate)
                |> List.head
                |> Maybe.map Tuple.first

        segment part =
            div [ class "columns-part", style "height" (percent part.value), style "background" part.color ] []

        barOf i k bar =
            div [ class "column-bar" ]
                [ span [ class "column-plot" ]
                    (List.map segment (List.filter (\p -> p.value / top > 0.004) bar.parts)
                        ++ (if peak == Just ( i, k ) then
                                [ span [ class "column-cap" ] [ text (String.fromInt bar.sum) ] ]

                            else
                                []
                           )
                    )
                , if bar.name == "" then
                    text ""

                  else
                    span [ class "bar-name" ] [ text bar.name ]
                ]

        column ( i, c ) =
            div [ class "column", title c.detail, attribute "role" "img", attribute "aria-label" c.detail ]
                [ div [ class "column-bars" ] (List.indexedMap (barOf i) c.bars)
                , span [ class "column-tick" ] [ text c.tick ]
                ]
    in
    div [ classList [ ( "columns", True ), ( "split", List.any (\c -> List.length c.bars > 1) all ), ( "many", List.length everyBar > 24 ), ( "dense", List.length everyBar > 48 ) ], attribute "role" "group", attribute "aria-label" label ]
        [ grid top
        , div [ class "columns-groups" ] (List.map (yearGroup (\c -> List.length c.bars) column) (yearGroups all))
        ]


{-| 折れ線の1点。`value` がなければ、そこで線を切る
-}
type alias Point =
    { group : String, tick : String, detail : String, value : Maybe Float }


{-| 期間ごとの値の折れ線。下端は0、上端は `top`。数字は、いちばん新しい点にだけ書く
-}
line : { label : String, color : String, top : Float, show : Float -> String } -> List Point -> Html msg
line { label, color, top, show } all =
    let
        n =
            List.length all

        newest =
            all
                |> List.indexedMap Tuple.pair
                |> List.filter (\( _, p ) -> p.value /= Nothing)
                |> List.reverse
                |> List.head
                |> Maybe.map Tuple.first

        -- 線が下がってきた先の数字は、線に重ならないように点の下に書く
        falling =
            case all |> List.filterMap .value |> List.reverse of
                now :: before :: _ ->
                    now < before

                _ ->
                    False

        place i v =
            String.fromFloat (toFloat i + 0.5) ++ "," ++ String.fromFloat (100 - 100 * v / top)

        -- 値のない期間で切った、続いている点の列
        runs =
            List.foldr
                (\( i, p ) acc ->
                    case ( p.value, acc ) of
                        ( Just v, run :: rest ) ->
                            (place i v :: run) :: rest

                        ( Just v, [] ) ->
                            [ [ place i v ] ]

                        ( Nothing, _ ) ->
                            [] :: acc
                )
                []
                (List.indexedMap Tuple.pair all)

        stroke run =
            Svg.polyline [ A.points (String.join " " run), A.fill "none", A.stroke color, A.strokeWidth "2", A.strokeLinejoin "round", A.strokeLinecap "round", attribute "vector-effect" "non-scaling-stroke" ] []

        column ( i, p ) =
            div [ class "column", title p.detail, attribute "role" "img", attribute "aria-label" p.detail ]
                [ div [ class "column-bars" ]
                    [ div [ class "line-plot" ]
                        (case p.value of
                            Just v ->
                                let
                                    height =
                                        style "bottom" (String.fromFloat (100 * v / top) ++ "%")
                                in
                                [ span [ class "line-dot", height, style "background" color ] []
                                , if newest == Just i then
                                    span [ classList [ ( "column-cap line-cap", True ), ( "below", falling ) ], height ] [ text (show v) ]

                                  else
                                    text ""
                                ]

                            Nothing ->
                                []
                        )
                    ]
                , span [ class "column-tick" ] [ text p.tick ]
                ]
    in
    div [ classList [ ( "columns", True ), ( "many", n > 24 ) ], attribute "role" "group", attribute "aria-label" label ]
        [ grid top
        , div [ class "line-layer", style "max-width" (String.fromInt (n * periodWidth 1) ++ "px") ]
            [ Svg.svg [ A.viewBox ("0 0 " ++ String.fromInt (max 1 n) ++ " 100"), A.preserveAspectRatio "none" ] (List.map stroke (List.filter (\run -> List.length run > 1) runs)) ]
        , div [ class "columns-groups" ] (List.map (yearGroup (always 1) column) (yearGroups all))
        ]


{-| 目盛りの線（0・半分・上端）
-}
grid : Float -> Html msg
grid top =
    let
        gridline v =
            div [ class "columns-line", style "bottom" (String.fromFloat (100 * v / top) ++ "%") ] [ span [] [ text (String.fromInt (round v)) ] ]
    in
    div [ class "columns-grid" ] (List.map gridline [ 0, top / 2, top ])


{-| 続いている同じ年の期間をまとめる。期間には、始めからの番号を付ける
-}
yearGroups : List { period | group : String } -> List ( String, List ( Int, { period | group : String } ) )
yearGroups all =
    List.foldr
        (\( i, c ) acc ->
            case acc of
                ( name, members ) :: rest ->
                    if name == c.group then
                        ( name, ( i, c ) :: members ) :: rest

                    else
                        ( c.group, [ ( i, c ) ] ) :: acc

                [] ->
                    [ ( c.group, [ ( i, c ) ] ) ]
        )
        []
        (List.indexedMap Tuple.pair all)


{-| 1つの期間の幅の上限（px）。棒の本数で決まる
-}
periodWidth : Int -> Int
periodWidth bars =
    20 + 24 * bars


{-| 1年分の期間を横に並べ、下に年の名前を書く
-}
yearGroup : (period -> Int) -> (( Int, period ) -> Html msg) -> ( String, List ( Int, period ) ) -> Html msg
yearGroup barCount column ( name, members ) =
    div
        [ class "columns-group"
        , style "flex-grow" (String.fromInt (List.length members))
        , style "max-width" (String.fromInt (List.sum (List.map (Tuple.second >> barCount >> periodWidth) members)) ++ "px")
        ]
        [ div [ class "columns-row" ] (List.map column members)
        , div [ class "columns-name" ] [ text name ]
        ]


{-| 目盛りの上端：`x` 以上で、半分にしても切りのよい数
-}
niceTop : Float -> Float
niceTop x =
    let
        climb unit =
            case List.filter (\k -> k * unit >= x) [ 1, 1.2, 1.6, 2, 3, 4, 5, 6, 8, 10 ] of
                k :: _ ->
                    k * unit

                [] ->
                    climb (unit * 10)
    in
    climb 10

module View.Harvest exposing
    ( sizeLayers
    , layeredChart
    , harvestNow
    , harvestAt
    )

{-| 捕獲のグラフ。手段ごと・大きさごとに積み上げる
-}

import Domain.Calendar as Calendar
import Domain.Catches as Catches exposing (Catches, Means(..))
import Domain.Crayfish as Crayfish exposing (Build(..), Class(..), State(..))
import Domain.Report as Report exposing (Report)
import Domain.World as World exposing (World)
import Html exposing (Html, div, h3, p, span, text)
import Html.Attributes exposing (class, style, title)
import View.Charts as Charts
import View.Format as Format


{-| 積み上げグラフの1層。色と名前と、週ごとの記録から値を取り出す関数
-}
type alias Stack record =
    { name : String, color : String, pick : record -> Float }


{-| 手段の色。隣り合う色が、色覚の違いによらず見分けられる並びにしてある（順番を変えたら、確かめなおす）
-}
meansLayers : List (Stack Catches)
meansLayers =
    let
        color means =
            case means of
                ByHand ->
                    "#257de0"

                ByNet ->
                    "#f47230"

                ByClub ->
                    "#00b894"

                ByDigging ->
                    "#f2a600"

                ByTrap ->
                    "#ee7fac"

                ByDerby ->
                    "#008a17"

                ByDraining ->
                    "#6a4ce2"

                ByWaterway ->
                    "#ec4647"

                ByCarp ->
                    "#0096a8"

                ByEgrets ->
                    "#8aa800"
    in
    List.map (\means -> { name = Catches.label means, color = color means, pick = Catches.got means >> Crayfish.total }) Catches.allMeans


{-| 大きさごとの層と、抱卵メスの層。抱卵メスはMかLの大きさだが、M・Lには数えない
-}
sizeLayers : List (Stack Crayfish.Census)
sizeLayers =
    [ { name = "稚ザリ", color = "#eda092", pick = Crayfish.get Juvenile }
    , { name = "S", color = "#df6f5e", pick = Crayfish.get Subadult }
    , { name = "M", color = "#bd3a30", pick = Crayfish.withoutBrood Medium }
    , { name = "L", color = "#7d1010", pick = Crayfish.withoutBrood Large }
    , { name = "抱卵メス", color = "#3b6fb5", pick = Crayfish.brooding }
    ]


{-| 積み上げグラフと凡例（いまの数と割合）。`records` は古い順。凡例は、グラフの積み上げと同じく上から並べる
-}
layeredChart : String -> List (Stack record) -> List ( String, Int ) -> List record -> Html msg
layeredChart name layers counts records =
    let
        used =
            present counts layers
    in
    div [ class "crayfish-chart" ]
        [ div [ style "height" "110px" ]
            [ Charts.stacked { w = 240, h = 110, label = name } (List.map (\layer -> { color = layer.color, values = List.map layer.pick records }) used) ]
        , legend used counts
        ]


{-| 1匹でも数えた層だけ
-}
present : List ( String, Int ) -> List (Stack record) -> List (Stack record)
present counts =
    List.filter (\layer -> countOf layer.name counts > 0)


countOf : String -> List ( String, Int ) -> Int
countOf name counts =
    counts |> List.filter (\( n, _ ) -> n == name) |> List.map Tuple.second |> List.sum


{-| 凡例：層の名前・数・割合。グラフの積み上げと同じく上から並べる
-}
legend : List (Stack record) -> List ( String, Int ) -> Html msg
legend layers counts =
    let
        whole =
            List.sum (List.map Tuple.second counts)

        row layer =
            div [ class "legend-group" ]
                [ span [ class "legend-item legend-name" ] [ span [ class "swatch", style "background" layer.color ] [], text layer.name ]
                , span [ class "num legend-total" ] [ text (String.fromInt (countOf layer.name counts) ++ "匹") ]
                , span [ class "num" ] [ text (Format.int (100 * toFloat (countOf layer.name counts) / toFloat (max 1 whole)) ++ "%") ]
                ]
    in
    div [ class "chart-legend" ] (List.map row (List.reverse layers))


{-| 期間ごとの捕獲数。上は大きさごとに月別、下は手段ごとに季節別（大きさで棒を分ける）。凡例の数は、これまでの合計
-}
harvestPanel : { title : String, ongoing : Bool } -> World.Harvest -> Html msg
harvestPanel { title, ongoing } harvest =
    let
        -- 続けて遊んで長くなったら、棒が細くなりすぎないように新しい6年分だけを描く
        seasons =
            List.reverse (List.take 24 harvest.seasons)

        months =
            List.reverse (List.take 72 harvest.months)

        nameOf r =
            String.fromInt r.year ++ "年目の" ++ Calendar.seasonLabel r.season

        monthOf m =
            String.fromInt (Calendar.month m.lastDay) ++ "月"

        yearOf m =
            String.fromInt (Calendar.gameYear m.lastDay) ++ "年目"

        meansCounts caught =
            Catches.table caught |> List.map (Tuple.mapBoth Catches.label .total)

        sizesOf row =
            [ ( "稚ザリ", row.juvenile ), ( "S", row.subadult ), ( "M", row.medium ), ( "L", row.large ), ( "抱卵メス", row.brooding ) ]

        sizeCounts caught =
            sizesOf (Catches.sumRows (Catches.table caught))

        listed counts =
            counts |> List.filter (\( _, n ) -> n > 0) |> List.map (\( n, k ) -> n ++ String.fromInt k) |> String.join "・"

        whole =
            Catches.sumRows (Catches.table harvest.caught)

        detailOf name sum counts =
            name
                ++ "："
                ++ String.fromInt sum
                ++ "匹"
                ++ (if sum > 0 then
                        "（" ++ listed counts ++ "）"

                    else
                        ""
                   )

        totalOf caught =
            (Catches.sumRows (Catches.table caught)).total

        -- 季節ごとに、大きさ別の棒を並べ、それぞれを手段で積み上げる
        meansBySeason =
            let
                used =
                    present (meansCounts harvest.caught) meansLayers

                colored =
                    List.map2 Tuple.pair Catches.allMeans meansLayers
                        |> List.filter (\( _, layer ) -> List.member layer.name (List.map .name used))

                bar caught size ( _, n ) =
                    { name = String.left 1 size.name
                    , sum = n
                    , parts = List.map (\( means, layer ) -> { color = layer.color, value = size.pick (Catches.got means caught) }) colored
                    }

                column r =
                    { group = String.fromInt r.year ++ "年目"
                    , tick = Calendar.seasonLabel r.season
                    , detail = detailOf (nameOf r) (totalOf r.caught) (sizeCounts r.caught)
                    , bars = List.map2 (bar r.caught) sizeLayers (sizeCounts r.caught)
                    }
            in
            div [ class "harvest-chart harvest-seasons" ]
                [ span [ class "section-label" ] [ text "手段ごと（季節別）" ]
                , span [ class "hint" ] [ text "　左から稚ザリ・S・M・L・抱卵メス" ]
                , Charts.columns "手段ごとの、季節別・大きさ別の捕獲数" (List.map column seasons)
                , countsLine used (meansCounts harvest.caught)
                ]

        sizesByMonth =
            let
                column m =
                    { group = yearOf m
                    , tick = String.fromInt (Calendar.month m.lastDay)
                    , detail = detailOf (yearOf m ++ "の" ++ monthOf m) (totalOf m.caught) (sizeCounts m.caught)
                    , bars =
                        [ { name = ""
                          , sum = totalOf m.caught
                          , parts = List.map (\layer -> { color = layer.color, value = layer.pick (Catches.census m.caught) }) sizeLayers
                          }
                        ]
                    }
            in
            div [ class "harvest-chart harvest-months" ]
                [ span [ class "section-label" ] [ text "大きさごと（月別）" ]
                , Charts.columns "大きさごとの、月別の捕獲数" (List.map column months)
                , countsLine sizeLayers (sizeCounts harvest.caught)
                ]

        -- その月に捕れた分の平均。1匹に満たない月は点を打たない
        meanByMonth =
            let
                point m =
                    let
                        mean =
                            if totalOf m.caught > 0 then
                                Crayfish.meanLength (Catches.census m.caught)

                            else
                                Nothing
                    in
                    { group = yearOf m
                    , tick = String.fromInt (Calendar.month m.lastDay)
                    , detail =
                        yearOf m
                            ++ "の"
                            ++ monthOf m
                            ++ "："
                            ++ (case mean of
                                    Just v ->
                                        "平均 約" ++ centimeters v

                                    Nothing ->
                                        "捕獲なし"
                               )
                    , value = mean
                    }

                centimeters v =
                    Format.fixed1 v ++ "cm"

                size class =
                    String.fromFloat (Crayfish.bodyLength class) ++ "cm"
            in
            div [ class "harvest-chart harvest-mean" ]
                [ span [ class "section-label" ] [ text "平均の大きさ（月別、全長cm）" ]
                , Charts.line { label = "捕獲したザリガニの、月別の平均の大きさ", color = "#7a5230", top = 10, show = centimeters } (List.map point months)
                , p [ class "hint" ]
                    [ text
                        ("稚ザリ "
                            ++ size Juvenile
                            ++ "・S "
                            ++ size Subadult
                            ++ "・M "
                            ++ size (Adult Medium Active)
                            ++ "・L "
                            ++ size (Adult Large Active)
                            ++ "に換算した目安です。抱卵メスは、MかLの大きさで計算しています。"
                        )
                    ]
                ]

        -- 色の見本を兼ねて、これまでの合計を横に並べる
        countsLine layers counts =
            let
                count layer =
                    span [ class "legend-item" ]
                        [ span [ class "swatch", style "background" layer.color ] [], text layer.name, span [ class "num" ] [ text (String.fromInt (countOf layer.name counts)) ] ]
            in
            div [ class "legend-items counts-line" ] (List.map count layers)

        notes =
            [ if List.length harvest.seasons > 24 then
                "グラフは新しい6年分です。"

              else
                ""
            , case harvest.seasons |> List.reverse |> List.head of
                Just r ->
                    if not (ongoing && List.length harvest.seasons == 1) && r.days < 60 && List.length harvest.seasons <= 24 then
                        "始めの春は、5月だけの数です。"

                    else
                        ""

                Nothing ->
                    ""
            , case ( ongoing, harvest.months ) of
                ( True, m :: _ ) ->
                    "右端の" ++ Calendar.seasonLabel (Calendar.season m.lastDay) ++ "と" ++ monthOf m ++ "は、まだ途中です。"

                _ ->
                    ""
            , if whole.brooding > 0 then
                "抱卵メスは、MやLには数えていません。"

              else
                ""
            ]
    in
    div [ class "panel harvest" ]
        [ div [ class "panel-head" ] [ h3 [] [ text ("🦞 " ++ title) ], span [ class "num" ] [ text (String.fromInt whole.total ++ "匹") ] ]
        , if whole.total == 0 then
            p [ class "hint" ] [ text "まだ記録がありません" ]

          else
            div []
                [ div [ class "harvest-charts" ] [ sizesByMonth, meanByMonth, meansBySeason ]
                , p [ class "hint" ] [ text (String.concat notes) ]
                ]
        ]


{-| きょうまでの捕獲のグラフ
-}
harvestNow : World -> Html msg
harvestNow w =
    harvestPanel { title = "これまでの捕獲", ongoing = True } (World.harvestSoFar w)


{-| レポートの季節の終わりまでの捕獲のグラフ
-}
harvestAt : Report -> World -> Html msg
harvestAt r w =
    harvestPanel { title = String.fromInt r.year ++ "年目の" ++ Calendar.seasonLabel r.season ++ "までの捕獲", ongoing = False } (World.harvestUntil r w)

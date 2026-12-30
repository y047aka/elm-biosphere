module View.Report exposing
    ( reportTable
    , activityView
    , reportTroubles
    , pairTable
    , pondNotes
    , closingView
    , finalEvaluation
    )

{-| 季節のレポートと、総合評価の中身
-}

import Domain.Activity as Activity
import Domain.Calendar as Calendar
import Domain.Catches as Catches exposing (Means(..))
import Domain.Crayfish as Crayfish
import Domain.Pond as Pond
import Domain.Progress as Progress exposing (Aim(..), Phase(..))
import Domain.Report as Report exposing (Report)
import Domain.Skill as Skill exposing (Skill(..))
import Domain.Trouble as Trouble
import Domain.Waterway as Waterway
import Domain.World as World exposing (World)
import Html exposing (Html, div, h3, p, text)
import Html.Attributes exposing (class)
import View.Format as Format


pairTable : List ( World, Report ) -> Html msg
pairTable columns =
    let
        row label cell =
            Html.tr [] (Html.th [] [ text label ] :: List.map (\( w, r ) -> Html.td [] [ text (cell w r) ]) columns)

        change unit pick _ r =
            String.fromInt (pick r.start) ++ " → " ++ String.fromInt (pick r.end) ++ unit

        about_ n =
            Maybe.map String.fromInt n |> Maybe.withDefault "–"

        climbed =
            columns
                |> List.filter (\( w, _ ) -> w.waterway /= Nothing && World.knows InflowSurvey w)
                |> List.map (\( _, r ) -> ( r.end.entered - r.start.entered, Catches.got ByWaterway r.caught |> Crayfish.total ))
                |> List.head

        season =
            List.head columns |> Maybe.map (\( _, r ) -> Calendar.seasonLabel r.season) |> Maybe.withDefault ""
    in
    div [ class "season-report" ]
        [ Html.table [ class "pair-table" ]
            [ Html.thead [] [ Html.tr [] (Html.th [] [] :: List.map (\( w, _ ) -> Html.th [] [ text (Pond.siteName w.site) ]) columns) ]
            , Html.tbody []
                [ row "池の回復" (change "%" .recovery)
                , row "水草" (change "%" .plantCover)
                , row "透明度" (change "cm" .transparency)
                , if List.any (\( _, r ) -> r.end.remaining /= Nothing) columns then
                    row "残りの推定" (\_ r -> about_ r.start.remaining ++ " → " ++ about_ r.end.remaining ++ "匹")

                  else
                    text ""
                , row (season ++ "の捕獲") (\_ r -> Format.int (Catches.total r.caught - Crayfish.total (Catches.got ByWaterway r.caught)) ++ "匹")
                , if List.any (\( _, r ) -> Catches.byAnimals r.caught >= 0.5) columns then
                    row "うち、コイ・サギによる捕食" (\_ r -> Format.int (Catches.byAnimals r.caught) ++ "匹")

                  else
                    text ""
                , if List.any (\( w, r ) -> World.knows LandSurvey w && r.end.strayed > r.start.strayed) columns then
                    row "陸へ逃げた" (\_ r -> String.fromInt (r.end.strayed - r.start.strayed) ++ "匹")

                  else
                    text ""
                ]
            ]
        , case climbed of
            Just ( entered, netted ) ->
                p [ class "report-caught" ]
                    [ text "🌾 水路を上って小さな池に入った "
                    , Html.strong [] [ text (String.fromInt entered ++ "匹") ]
                    , text "　網で捕獲した "
                    , Html.strong [] [ text (Format.int netted ++ "匹") ]
                    ]

            Nothing ->
                text ""
        ]


{-| 季節のレポートの表：季節のはじめと終わりの池を並べ、捕獲の総数を添える（手段や大きさの内訳はグラフで見る）
-}
reportTable : World -> Report -> Html msg
reportTable w r =
    let
        row label unit f =
            Html.tr []
                [ Html.th [] [ text label ]
                , Html.td [] [ text (String.fromInt (f r.start) ++ unit) ]
                , Html.td [] [ text "→" ]
                , Html.td [] [ text (String.fromInt (f r.end) ++ unit) ]
                ]

        remainingText mark =
            mark.remaining |> Maybe.map (\n -> "約" ++ String.fromInt n ++ "匹") |> Maybe.withDefault "–"
    in
    div [ class "season-report" ]
        [ Html.table []
            [ Html.thead [] [ Html.tr [] [ Html.th [] [], Html.th [] [ text r.start.date ], Html.th [] [], Html.th [] [ text r.end.date ] ] ]
            , Html.tbody []
                [ row "池の回復" "%" .recovery
                , row "水草" "%" .plantCover
                , row "透明度" "cm" .transparency
                , case r.end.remaining of
                    Just _ ->
                        Html.tr []
                            [ Html.th [] [ text "残りの推定" ]
                            , Html.td [] [ text (remainingText r.start) ]
                            , Html.td [] [ text "→" ]
                            , Html.td [] [ text (remainingText r.end) ]
                            ]

                    Nothing ->
                        text ""
                ]
            ]
        , p [ class "report-caught" ]
            [ text ("🦞 この" ++ Calendar.seasonLabel r.season ++ "に捕獲したザリガニ ")
            , Html.strong [] [ text (Format.int (Catches.total r.caught) ++ "匹") ]
            , text (preyNote (Catches.byAnimals r.caught))
            ]
        , if w.waterway /= Nothing && World.knows InflowSurvey w then
            p [ class "report-caught" ]
                [ text "🌾 水路を上って池に入った "
                , Html.strong [] [ text (String.fromInt (r.end.entered - r.start.entered) ++ "匹") ]
                ]

          else
            text ""
        ]


{-| 捕獲数のうち、コイとサギに食べられた分の断り書き（なければ空）
-}
preyNote : Float -> String
preyNote n =
    if n >= 0.5 then
        "（うち、コイ・サギによる捕食 " ++ Format.int n ++ "匹）"

    else
        ""


{-| 各地の活動の紹介
-}
activityView : Activity.Activity -> Html msg
activityView a =
    div [ class "activity" ]
        [ h3 [] [ text "実際の活動から" ]
        , p [] [ Html.strong [] [ text (a.place ++ "　" ++ a.title) ] ]
        , p [] [ text a.body ]
        , p [ class "activity-source" ] [ text Activity.source ]
        ]


{-| 季節のレポートの、池の困りごと。起きた事実だけを書き、手だてには触れない
-}
reportTroubles : Report -> List (Html msg)
reportTroubles r =
    if List.isEmpty r.troubles then
        []

    else
        [ div [ class "report-troubles" ]
            (h3 [] [ text "池の困りごと" ]
                :: List.map
                    (\t ->
                        p []
                            [ Html.strong [] [ text (Trouble.icon t ++ " " ++ Trouble.headline t) ]
                            , Html.br [] []
                            , text (Trouble.explanation t)
                            ]
                    )
                    r.troubles
            )
        ]


{-| 2つの池の季節のレポートで、池ごとに添える文
-}
pondNotes : ( World, Report ) -> Html msg
pondNotes ( w, r ) =
    div [ class "pond-notes" ]
        (h3 [] [ text (Pond.siteName w.site) ]
            :: List.map (\t -> p [] [ text t ]) (Report.changes r)
            ++ reportTroubles r
        )


{-| 最後の池が回復したときの終わり：点数は付けず、起きたことと、実際の活動への入り口をまとめる
-}
closingView : List World -> Html msg
closingView worlds =
    let
        total each =
            List.sum (List.map each worlds)

        entered =
            total (.waterway >> Maybe.map Waterway.enteredSoFar >> Maybe.withDefault 0)

        stopped =
            total (.caught >> Catches.got ByWaterway >> Crayfish.total)
    in
    div [ class "closing" ]
        [ p []
            [ text
                (String.join "と" (List.map (.site >> Pond.siteName) worlds)
                    ++ "と水路で、合わせて"
                    ++ Format.int (total World.totalCaught)
                    ++ "匹を捕獲しました"
                    ++ preyNote (total (.caught >> Catches.byAnimals))
                    ++ "。水路を上って小さな池に入ったザリガニは"
                    ++ String.fromInt entered
                    ++ "匹"
                    ++ (if stopped >= 1 then
                            "、水路の網で捕獲したザリガニは" ++ Format.int stopped ++ "匹です。"

                        else
                            "です。"
                       )
                )
            ]
        , activityView Activity.closing
        , h3 [] [ text "参加してみたいと思ったら" ]
        , p [] [ text "ザリガニの捕獲は、少なくとも数年は続けることが大切とされています。自治体や自然観察の施設、保全団体の催しが、最初の入り口になります。" ]
        , p [] [ text "自分たちで始めるときは、池の持ち主や管理者の許可が要ります。使う道具や地域によっては、都道府県の許可も要ります。捕まえたザリガニを、生きたまま野外に放すことは法律で禁じられています。" ]
        ]


finalEvaluation : List World -> Html msg
finalEvaluation worlds =
    let
        goals =
            List.concatMap World.goals worlds

        metIn =
            List.filter (\g -> g.current >= g.target) >> List.length

        site =
            List.head worlds |> Maybe.map .site |> Maybe.withDefault Pond.firstSite

        aim =
            Progress.aim site

        -- 2つの池を手入れするステージでは、進みの遅いほうの池で決める
        stars =
            List.map starsOf worlds |> List.minimum |> Maybe.withDefault 0

        starsOf w =
            if World.eradicated w then
                3

            else
                case ( aim, World.currentPhase w ) of
                    ( _, Declining ) ->
                        1

                    ( _, HighDensity ) ->
                        0

                    _ ->
                        -- 低密度。根絶が目標の池では、確かめていなければここまで
                        if aim == Recover && metIn (World.goals w) >= 4 then
                            3

                        else
                            2

        message =
            case ( stars, aim ) of
                ( 3, Recover ) ->
                    "すばらしい！ため池はよみがえりました。"

                ( 3, Eradicate ) ->
                    "すばらしい！この池のザリガニを根絶しました。"

                ( 2, Recover ) ->
                    "ザリガニを低密度に抑えられています。この調子で続けましょう。"

                ( 2, Eradicate ) ->
                    "ザリガニはずっと少なくなりましたが、根絶は確かめられていません。最後の数匹まで追いましょう。"

                ( 1, _ ) ->
                    "ザリガニは減ってきましたが、まだ十分ではありません。稚ザリ対策や池干しを組み合わせてみましょう。"

                _ ->
                    "ザリガニの勢いは衰えていません。繁殖力の高さを上回る捕獲が必要です。"
    in
    div [ class "evaluation" ]
        [ div [ class "stars" ] [ text (String.repeat stars "★" ++ String.repeat (3 - stars) "☆") ]
        , p [] [ text (String.fromInt (Progress.years site) ++ "年間の活動お疲れさまでした。" ++ message) ]
        , p [] [ text ("捕獲したザリガニ " ++ Format.int (List.sum (List.map World.totalCaught worlds)) ++ "匹" ++ preyNote (List.sum (List.map (.caught >> Catches.byAnimals) worlds))
                    ++ (if aim == Recover then
                            " ／ 回復目標 " ++ String.fromInt (metIn goals) ++ "/" ++ String.fromInt (List.length goals) ++ " 達成"

                        else
                            ""
                       )
                )
            ]
        , p [ class "hint" ]
            [ text
                (if Pond.nextSite site == Nothing then
                    "このまま、池の手入れを続けることもできます。"

                 else
                    if Maybe.map Pond.paired (Pond.nextSite site) == Just True then
                        "いまの結果のままで、次へ進めます。"

                    else
                        "いまの結果のままで、次へ進めます。習得したスキルと、残ったポイントも持っていきます。"
                )
            ]
        ]

module View.SkillTree exposing (Config, view)

{-| スキルツリーの絵：上の根から4本の枝が下へ伸び、技と罠の枝は途中で2つに分かれる。押すと下に説明が出て、そこで習得する
（押しただけでは習得しないので、指で押しまちがえてもポイントは減らない）
-}

import Domain.Management as M
import Domain.Skill as Skill exposing (Branch(..), Skill)
import Domain.Trouble as Trouble exposing (Trouble)
import Domain.World as World exposing (World)
import Html exposing (Html, button, div, h2, p, span, text)
import Html.Attributes exposing (attribute, class, classList, disabled, style)
import Html.Events exposing (onClick)
import Svg exposing (Svg)
import Svg.Attributes as A


type alias Config msg =
    { onSelect : Skill -> msg
    , onLearn : Skill -> msg
    , onClose : msg
    , selected : Maybe Skill
    }


type State
    = Learned
    | Ready -- 今すぐ習得できる
    | Saving -- 順番は来ているが、ポイントが足りない
    | Closed -- 先に習得するものがある


stateOf : World -> Skill -> State
stateOf w skill =
    case World.learnable skill w of
        Ok () ->
            Ready

        Err M.AlreadyLearned ->
            Learned

        Err (M.NotEnoughPoints _) ->
            Saving

        Err _ ->
            Closed


branches : List Branch
branches =
    [ Searching, Trapping, Community, Restoring ]


branchLabel : Branch -> String
branchLabel b =
    case b of
        Searching ->
            "技"

        Trapping ->
            "罠"

        Community ->
            "仲間"

        Restoring ->
            "水辺"


branchClass : Branch -> String
branchClass b =
    case b of
        Searching ->
            "branch-search"

        Trapping ->
            "branch-traps"

        Community ->
            "branch-people"

        Restoring ->
            "branch-restore"


view : Config msg -> World -> Html msg
view config w =
    let
        left =
            World.pointsLeft w

        next =
            Skill.caughtFor (World.pointsEarned w + 1)
    in
    div [ class "overlay" ]
        [ div [ class "dialog tree" ]
            [ div [ class "details-head" ]
                [ h2 [] [ text "🌳 スキル" ]
                , span [ class "tree-points" ] [ text "のこり ", span [ class "num" ] [ text (String.fromInt left) ], text " ポイント" ]
                , span [ class "hint" ] [ text ("次の1ポイントまで、あと" ++ String.fromInt (max 1 (ceiling (toFloat next - World.totalCaught w))) ++ "匹") ]
                , button [ class "start", onClick config.onClose ] [ text "池にもどる" ]
                ]
            , div [ class "tree-map" ]
                (edges w
                    :: div [ class "tree-root" ] [ span [ class "node-icon" ] [ text "🏞️" ] ]
                    :: List.map branchName branches
                    ++ List.map (nodeView config w) Skill.all
                )
            , detail config w
            ]
        ]


{-| 枝の1段目のスキル
-}
top : Branch -> Maybe Skill
top b =
    List.filter (\s -> Skill.branch s == b && Skill.parent s == Nothing) Skill.all |> List.head


branchName : Branch -> Html msg
branchName b =
    div [ class ("branch-name " ++ branchClass b), across (top b |> Maybe.map Skill.column |> Maybe.withDefault 0) ]
        [ span [] [ text (branchLabel b) ] ]


{-| 横の位置を、半分ずつずらせる格子の列にする
-}
across : Float -> Html.Attribute msg
across x =
    style "grid-column" (String.fromInt (round (2 * x) + 1) ++ " / span 2")


nodeView : Config msg -> World -> Skill -> Html msg
nodeView config w skill =
    let
        state =
            stateOf w skill

        -- いま起きている困りごとの手だて
        isSuggested =
            List.any (\t -> List.member skill (World.remediesLeft t w)) w.troubles
    in
    button
        [ classList
            [ ( "node", True )
            , ( "learned", state == Learned )
            , ( "ready", state == Ready )
            , ( "saving", state == Saving )
            , ( "closed", state == Closed )
            , ( branchClass (Skill.branch skill), True )
            , ( "selected", config.selected == Just skill )
            , ( "suggested", isSuggested )
            ]
        , across (Skill.column skill)
        , style "grid-row" (String.fromInt (Skill.tier skill + 2))
        , attribute "aria-label"
            (Skill.label skill
                ++ (if isSuggested then
                        "（いまの困りごとの手だて）"

                    else
                        ""
                   )
            )
        , onClick (config.onSelect skill)
        ]
        [ span [ class "node-icon" ] [ text (Skill.icon skill) ]
        , span [ class "node-cost" ]
            [ text
                (case state of
                    Learned ->
                        "✓"

                    _ ->
                        String.fromInt (Skill.cost skill)
                )
            ]
        , if isSuggested then
            span [ class "node-mark" ] [ text "!" ]

          else
            text ""
        , span [ class "node-name" ] [ text (Skill.label skill) ]
        ]


{-| 枝の線。習得したスキルまでの線は色がつく。
座標は、横が列、縦が段（根が0、枝の1段目が1）
-}
edges : World -> Html msg
edges w =
    let
        line ( x1, y1 ) ( x2, y2 ) cls =
            Svg.line
                [ A.x1 (String.fromFloat x1), A.y1 (String.fromFloat y1), A.x2 (String.fromFloat x2), A.y2 (String.fromFloat y2), A.class cls ]
                []

        edge skill =
            let
                x =
                    Skill.column skill + 0.5

                t =
                    toFloat (Skill.tier skill)

                cls =
                    branchClass (Skill.branch skill)
                        ++ (case stateOf w skill of
                                Learned ->
                                    " edge learned"

                                Closed ->
                                    " edge"

                                _ ->
                                    " edge open"
                           )
            in
            case Skill.parent skill of
                Nothing ->
                    line ( toFloat Skill.columns / 2, 0.2 ) ( x, 1.4 ) cls

                Just p ->
                    line ( Skill.column p + 0.5, t + 0.4 ) ( x, t + 1.4 ) cls
    in
    Svg.svg [ A.class "tree-edges", A.viewBox ("0 0 " ++ String.fromInt Skill.columns ++ " " ++ String.fromInt (Skill.rows + 1)), A.preserveAspectRatio "none" ]
        (List.map edge Skill.all)


detail : Config msg -> World -> Html msg
detail config w =
    case config.selected of
        Nothing ->
            div [ class "tree-detail" ]
                [ case List.filterMap (troubleButton config w) w.troubles of
                    [] ->
                        p [] [ text "気になるスキルを押すと、説明が出ます。どの枝から伸ばしてもかまいません。" ]

                    buttons ->
                        div [ class "tree-detail-text" ]
                            [ p [] [ text "いま池で起きていること（押すと手だてを示します。どの枝から伸ばしてもかまいません）" ]
                            , div [ class "troubles" ] buttons
                            ]
                ]

        Just skill ->
            div [ class ("tree-detail " ++ branchClass (Skill.branch skill)) ]
                [ div [ class "tree-detail-text" ]
                    [ div [ class "tree-detail-name" ] [ text (Skill.icon skill ++ " " ++ Skill.label skill) ]
                    , troubleNote skill w
                    , p [] [ text (Skill.description skill) ]
                    ]
                , case World.learnable skill w of
                    Ok () ->
                        button [ class "start", onClick (config.onLearn skill) ]
                            [ text (String.fromInt (Skill.cost skill) ++ "ポイントで習得") ]

                    Err reason ->
                        button [ class "start", disabled True ]
                            [ text
                                (case reason of
                                    M.AlreadyLearned ->
                                        "習得ずみ"

                                    _ ->
                                        M.refusalText reason
                                )
                            ]
                ]


{-| いま起きている困りごと。押すと、いちばんに挙げた手だてを選ぶ
-}
troubleButton : Config msg -> World -> Trouble -> Maybe (Html msg)
troubleButton config w trouble =
    World.remediesLeft trouble w
        |> List.head
        |> Maybe.map
            (\skill ->
                button [ class "trouble", onClick (config.onSelect skill) ]
                    [ text (Trouble.icon trouble ++ " " ++ Trouble.headline trouble) ]
            )


{-| このスキルが効く困りごと。起きている間と、前に知らせたものを示す
-}
troubleNote : Skill -> World -> Html msg
troubleNote skill w =
    let
        helps t =
            List.member skill (Trouble.remedies t)

        note t words =
            p [ class "trouble-note" ] [ text (Trouble.icon t ++ " " ++ words) ]
    in
    if World.knows skill w then
        text ""

    else
        case ( List.filter helps w.troubles, List.filter helps (List.map Tuple.first w.noticed) ) of
            ( now :: _, _ ) ->
                note now ("いま：" ++ Trouble.explanation now)

            ( [], before :: _ ) ->
                note before ("前に：" ++ Trouble.headline before)

            _ ->
                text ""

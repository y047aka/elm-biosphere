module View.SkillTree exposing (Config, view)

{-| スキルツリーの絵：上の根から5本の枝が下へ伸びる。押すと下に説明が出て、そこで習得する
（押しただけでは習得しないので、指で押しまちがえてもポイントは減らない）
-}

import Domain.Management as M
import Domain.Skill as Skill exposing (Branch(..), Skill)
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
    [ Searching, Tools, Trapping, Community, Restoring ]


branchLabel : Branch -> String
branchLabel b =
    case b of
        Searching ->
            "技"

        Tools ->
            "道具"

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

        Tools ->
            "branch-tools"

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
            Skill.experienceFor (World.pointsEarned w + 1)

        weight =
            World.experiencePerCatch w

        weightNote =
            if weight > 1 then
                "（数が減り、1匹で" ++ String.fromFloat weight ++ "匹ぶん学べる）"

            else
                ""
    in
    div [ class "overlay" ]
        [ div [ class "dialog tree" ]
            [ div [ class "details-head" ]
                [ h2 [] [ text "🌳 スキル" ]
                , span [ class "tree-points" ] [ text "のこり ", span [ class "num" ] [ text (String.fromInt left) ], text " ポイント" ]
                , span [ class "hint" ] [ text ("次の1ポイントまで、あと" ++ String.fromInt (max 1 (ceiling ((toFloat next - w.experience) / weight))) ++ "匹" ++ weightNote) ]
                , button [ class "start", onClick config.onClose ] [ text "池にもどる" ]
                ]
            , div [ class "tree-map" ]
                (edges w
                    :: div [ class "tree-root" ] [ span [ class "node-icon" ] [ text "🏞️" ] ]
                    :: List.indexedMap (column config w) branches
                )
            , detail config w
            ]
        ]


column : Config msg -> World -> Int -> Branch -> Html msg
column config w i b =
    div [ class ("tree-branch " ++ branchClass b), style "grid-column" (String.fromInt (i + 1)) ]
        (div [ class "branch-name" ] [ text (branchLabel b) ]
            :: List.map (nodeView config w) (inBranch b)
        )


inBranch : Branch -> List Skill
inBranch b =
    List.filter (\s -> Skill.branch s == b) Skill.all


nodeView : Config msg -> World -> Skill -> Html msg
nodeView config w skill =
    let
        state =
            stateOf w skill
    in
    button
        [ classList
            [ ( "node", True )
            , ( "learned", state == Learned )
            , ( "ready", state == Ready )
            , ( "saving", state == Saving )
            , ( "closed", state == Closed )
            , ( "selected", config.selected == Just skill )
            ]
        , attribute "aria-label" (Skill.label skill)
        , onClick (config.onSelect skill)
        ]
        [ span [ class "node-icon" ] [ text (Skill.icon skill) ]
        , span [ class "node-cost" ]
            [ text
                (if state == Learned then
                    "✓"

                 else
                    String.fromInt (Skill.cost skill)
                )
            ]
        , span [ class "node-name" ] [ text (Skill.label skill) ]
        ]


{-| 枝の線。習得したスキルまでの線は色がつく。
座標は、横が枝の番号、縦が段（根が0、枝の1段目が1）
-}
edges : World -> Html msg
edges w =
    let
        line ( x1, y1 ) ( x2, y2 ) cls =
            Svg.line
                [ A.x1 (String.fromFloat x1), A.y1 (String.fromFloat y1), A.x2 (String.fromFloat x2), A.y2 (String.fromFloat y2), A.class cls ]
                []

        edge i skill =
            let
                x =
                    toFloat i + 0.5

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
            if Skill.tier skill == 0 then
                line ( 2.5, 0.2 ) ( x, 1.4 ) cls

            else
                line ( x, t + 0.4 ) ( x, t + 1.4 ) cls
    in
    Svg.svg [ A.class "tree-edges", A.viewBox "0 0 5 4", A.preserveAspectRatio "none" ]
        (List.indexedMap (\i b -> List.map (edge i) (inBranch b)) branches |> List.concat)


detail : Config msg -> World -> Html msg
detail config w =
    case config.selected of
        Nothing ->
            div [ class "tree-detail" ]
                [ p [] [ text "気になるスキルを押すと、説明が出ます。どの枝から伸ばしてもかまいません。" ] ]

        Just skill ->
            div [ class ("tree-detail " ++ branchClass (Skill.branch skill)) ]
                [ div [ class "tree-detail-text" ]
                    [ div [ class "tree-detail-name" ] [ text (Skill.icon skill ++ " " ++ Skill.label skill) ]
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

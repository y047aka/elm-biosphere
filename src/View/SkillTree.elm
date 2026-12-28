module View.SkillTree exposing (Config, view)

{-| スキルツリーの絵（ポーズメニューのタブの中身）：上の根から枝（技・罠・仲間・水辺・水路）が下へ伸びる。どの池でも同じツリーで、まだ開いていない枝は薄く見せる。押すと下に説明が出て、そこで習得する
（押しただけでは習得しないので、指で押しまちがえてもポイントは減らない）
-}

import Domain.Management as M
import Domain.Catches as Catches
import Domain.Crayfish as Crayfish
import Domain.Pond exposing (Site(..))
import Domain.Skill as Skill exposing (Branch(..), Deed(..), Skill)
import Domain.World as World exposing (World)
import Html exposing (Html, button, div, p, span, text)
import Html.Attributes exposing (attribute, class, classList, disabled, style)
import Html.Events exposing (onClick)
import Svg exposing (Svg)
import Svg.Attributes as A


type alias Config msg =
    { onSelect : Skill -> msg
    , onLearn : Skill -> msg
    , selected : Maybe Skill
    }


type State
    = Learned
    | Ready -- 今すぐ習得できる
    | Saving -- 順番は来ているが、ポイントが足りない（催しは、開ける季節を待っている）
    | Closed -- 先に習得するものがある
    | Later -- 先の池で開く


stateOf : World -> Skill -> State
stateOf w skill =
    case World.learnable skill w of
        Ok () ->
            Ready

        Err M.AlreadyLearned ->
            Learned

        Err (M.NotEnoughPoints _) ->
            Saving

        Err (M.NeedsSkill _) ->
            Closed

        Err (M.NotTaughtHere _) ->
            Later

        Err _ ->
            -- 季節や池干しのために、いまはできない
            Saving


branchLabel : Branch -> String
branchLabel b =
    case b of
        Searching ->
            "技"

        Trapping ->
            "罠"

        Community ->
            "仲間"

        Channel ->
            "水路"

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

        Channel ->
            "branch-canal"

        Restoring ->
            "branch-restore"


view : Config msg -> World -> Html msg
view config w =
    let
        left =
            World.pointsLeft w

        site =
            w.site
    in
    div [ class "tree" ]
        [ div [ class "tree-head" ]
            [ span [ class "tree-points" ] [ text "のこり ", span [ class "num" ] [ text (String.fromInt left) ], text " ポイント" ]
            , span [ class "hint" ] [ text ("次の1ポイントまで、あと" ++ String.fromInt (World.nextPoint w).remaining ++ "匹") ]
            ]
        , div [ class "tree-maps" ] (List.map (limb config w) Skill.limbs)
        , detail config w
        ]


{-| 1つの株：根から、いくつかの枝が下へ伸びる
-}
limb : Config msg -> World -> List Branch -> Html msg
limb config w branches =
    let
        skills =
            List.filter (\s -> List.member (Skill.branch s) branches) Skill.all
    in
    div [ class "tree-map" ]
        (edges w skills
            :: div [ class "tree-root" ] [ span [ class "node-icon" ] [ text "🏞️" ] ]
            :: List.map (branchName w.site) branches
            ++ List.map (nodeView config w) skills
        )


{-| 枝の1段目のスキル
-}
tops : Branch -> List Skill
tops b =
    List.filter (\s -> Skill.branch s == b && Skill.parent s == Nothing) Skill.all


{-| 枝の名前。1段目のスキルのまんなかに置く
-}
branchName : Site -> Branch -> Html msg
branchName site b =
    let
        columns =
            List.map Skill.column (tops b)
    in
    div
        [ classList [ ( "branch-name " ++ branchClass b, True ), ( "later", not (List.any (Skill.taught site) (tops b)) ) ]
        , across (List.sum columns / toFloat (max 1 (List.length columns)))
        ]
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
    in
    button
        [ classList
            [ ( "node", True )
            , ( "learned", state == Learned )
            , ( "ready", state == Ready )
            , ( "saving", state == Saving )
            , ( "closed", state == Closed )
            , ( "later", state == Later )
            , ( branchClass (Skill.branch skill), True )
            , ( "selected", config.selected == Just skill )
            ]
        , across (Skill.column skill)
        , style "grid-row" (String.fromInt (Skill.tier skill + 2))
        , attribute "aria-label" (Skill.label skill)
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
        , span [ class "node-name" ] [ text (Skill.label skill) ]
        ]


{-| 枝の線。習得したスキルまでの線は色がつく。
座標は、横が列、縦が段（根が0、枝の1段目が1）
-}
edges : World -> List Skill -> Html msg
edges w skills =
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

                                Later ->
                                    " edge later"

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
        (List.map edge skills)


detail : Config msg -> World -> Html msg
detail config w =
    case config.selected of
        Nothing ->
            div [ class "tree-detail" ]
                [ p [] [ text "気になるスキルを押すと、説明が出ます。どの枝から伸ばしてもかまいません。習得したスキルは、次の池へも引き継ぎます。" ] ]

        Just skill ->
            div [ class ("tree-detail " ++ branchClass (Skill.branch skill)) ]
                [ div [ class "tree-detail-text" ]
                    [ div [ class "tree-detail-name" ] [ text (Skill.icon skill ++ " " ++ Skill.label skill) ]
                    , p [] [ text (Skill.description w.site skill) ]
                    , case Skill.evidence skill of
                        Just why ->
                            p [ class "tree-evidence" ] [ text ("📖 " ++ why) ]

                        Nothing ->
                            text ""
                    ]
                , case World.learnable skill w of
                    Ok () ->
                        button [ class "start", onClick (config.onLearn skill) ]
                            [ text
                                (String.fromInt (Skill.cost skill)
                                    ++ "ポイントで"
                                    ++ (case Skill.deed skill of
                                            Just Hold ->
                                                "開く"

                                            Just Build ->
                                                "作る"

                                            Just Release ->
                                                "放す"

                                            Nothing ->
                                                "習得"
                                       )
                                )
                            ]

                    Err reason ->
                        button [ class "start", disabled True ]
                            [ text
                                (case reason of
                                    M.AlreadyLearned ->
                                        case Skill.deed skill of
                                            Just Hold ->
                                                case round (Crayfish.total (Catches.got Catches.ByDerby w.caught)) of
                                                    0 ->
                                                        -- 始めから仲間がそろっているステージ
                                                        "開催ずみ"

                                                    n ->
                                                        "開催ずみ・" ++ String.fromInt n ++ "匹"

                                            Just Build ->
                                                "作りました"

                                            Just Release ->
                                                if w.carp > 0 then
                                                    "池のコイ " ++ String.fromInt w.carp ++ "匹"

                                                else
                                                    "この池にはいません"

                                            Nothing ->
                                                "習得ずみ"

                                    _ ->
                                        M.refusalText reason
                                )
                            ]
                ]

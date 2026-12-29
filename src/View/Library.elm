module View.Library exposing (view)

{-| ポーズメニューの「資料」。項目を選び、小見出しでしぼって読む

@docs view

-}

import Domain.Library as Library exposing (Citation, Fact, Place, Section)
import Domain.Library.Text as LibraryText
import Html exposing (Html, a, button, div, h2, h3, h4, li, nav, p, span, text, ul)
import Html.Attributes exposing (attribute, class, classList, href, rel, target)
import Html.Events exposing (onClick)


view : { onSelect : Place -> msg } -> Place -> Html msg
view { onSelect } { topic, section } =
    let
        shown =
            case section of
                Just one ->
                    [ one ]

                Nothing ->
                    topic.sections
    in
    div [ class "library" ]
        [ nav [ class "library-topics", attribute "aria-label" "資料の項目" ]
            (List.map (\t -> choice (t == topic) (onSelect (Library.whole t)) (t.icon ++ " " ++ t.title)) LibraryText.topics)
        , div [ class "panel library-page" ]
            [ h2 [] [ text (topic.icon ++ " " ++ topic.title) ]
            , nav [ class "library-sections", attribute "aria-label" (topic.title ++ "の小見出し") ]
                (choice (section == Nothing) (onSelect (Library.whole topic)) "すべて"
                    :: List.map (\s -> choice (section == Just s) (onSelect { topic = topic, section = Just s }) s.title) topic.sections
                )
            , div [] (List.map sectionView shown)
            , p [ class "library-more" ]
                [ text "くわしい資料（GitHub）：", link { name = "調査資料「" ++ topic.title ++ "」", url = topic.document } ]
            ]
        ]


choice : Bool -> msg -> String -> Html msg
choice isCurrent onSelect label =
    button
        [ classList [ ( "pond-choice", True ), ( "current", isCurrent ) ]
        , attribute "aria-pressed"
            (if isCurrent then
                "true"

             else
                "false"
            )
        , onClick onSelect
        ]
        [ text label ]


{-| 分かっていること（出典つき）と、ゲームでの扱い。ないほうは出さない
-}
sectionView : Section -> Html msg
sectionView { title, facts, inGame } =
    Html.section [ class "library-section" ]
        [ h3 [] [ text title ]
        , part "library-facts" "分かっていること" (List.map fact facts)
        , part "library-game" "ゲームでは" (List.map (\line -> li [] [ text line ]) inGame)
        ]


part : String -> String -> List (Html msg) -> Html msg
part name label lines =
    if List.isEmpty lines then
        text ""

    else
        div [ class name ] [ h4 [] [ text label ], ul [] lines ]


fact : Fact -> Html msg
fact { text, from } =
    li [] [ Html.text text, span [ class "library-sources" ] (List.map citation from) ]


citation : Citation -> Html msg
citation c =
    span [] [ link { name = c.source.name, url = c.source.url }, text (Library.note c) ]


{-| 外のページは別のタブで開く（同じタブで開くと、遊んでいる途中の池が消える）
-}
link : { name : String, url : String } -> Html msg
link { name, url } =
    a [ href url, target "_blank", rel "noopener noreferrer" ] [ text name ]

module View.Library exposing (view)

{-| ポーズメニューの「資料」。項目を1つ選んで読む

@docs view

-}

import Domain.Library as Library exposing (Citation, Fact, Topic)
import Domain.Library.Text as LibraryText
import Html exposing (Html, a, button, div, h2, h3, li, nav, p, span, text, ul)
import Html.Attributes exposing (attribute, class, classList, href, rel, target)
import Html.Events exposing (onClick)


view : { onSelect : Topic -> msg } -> Topic -> Html msg
view { onSelect } topic =
    div [ class "library" ]
        [ nav [ class "library-topics", attribute "aria-label" "資料の項目" ] (List.map (choice onSelect topic) LibraryText.topics)
        , div [ class "panel library-page" ]
            [ h2 [] [ text (topic.icon ++ " " ++ topic.title) ]
            , h3 [] [ text "分かっていること" ]
            , ul [] (List.map fact topic.facts)
            , div [ class "library-game" ]
                [ h3 [] [ text "ゲームでは" ]
                , ul [] (List.map (\line -> li [] [ text line ]) topic.inGame)
                ]
            , p [ class "library-more" ]
                [ text "くわしい資料（GitHub）：", link { name = "調査資料「" ++ topic.title ++ "」", url = topic.document } ]
            ]
        ]


choice : (Topic -> msg) -> Topic -> Topic -> Html msg
choice onSelect current topic =
    button
        [ classList [ ( "pond-choice", True ), ( "current", topic == current ) ]
        , attribute "aria-pressed"
            (if topic == current then
                "true"

             else
                "false"
            )
        , onClick (onSelect topic)
        ]
        [ text (topic.icon ++ " " ++ topic.title) ]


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

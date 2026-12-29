module View.Library exposing (view)

{-| ポーズメニューの「資料」。項目を1つ選んで読む

@docs view

-}

import Domain.Library as Library exposing (Fact, Source, Topic)
import Html exposing (Html, a, button, div, h2, h3, li, nav, p, span, text, ul)
import Html.Attributes exposing (attribute, class, classList, href, rel, target)
import Html.Events exposing (onClick)


view : { onSelect : Topic -> msg } -> Topic -> Html msg
view { onSelect } topic =
    let
        page =
            Library.page topic

        document =
            Library.document topic
    in
    div [ class "library" ]
        [ nav [ class "library-topics", attribute "aria-label" "資料の項目" ] (List.map (choice onSelect topic) Library.allTopics)
        , div [ class "panel library-page" ]
            [ h2 [] [ text (Library.icon topic ++ " " ++ Library.title topic) ]
            , h3 [] [ text "分かっていること" ]
            , ul [] (List.map fact page.facts)
            , div [ class "library-game" ]
                [ h3 [] [ text "ゲームでは" ]
                , ul [] (List.map (\line -> li [] [ text line ]) page.inGame)
                ]
            , p [ class "library-more" ]
                [ text "くわしい資料（GitHub）：", link document ]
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
        [ text (Library.icon topic ++ " " ++ Library.title topic) ]


fact : Fact -> Html msg
fact { text, from } =
    li [] [ Html.text text, span [ class "library-sources" ] (List.map citation from) ]


citation : Source -> Html msg
citation s =
    let
        { name, url, reading } =
            Library.source s
    in
    span [] [ link { name = name, url = url }, text (Library.note reading) ]


{-| 外のページは別のタブで開く（同じタブで開くと、遊んでいる途中の池が消える）
-}
link : { name : String, url : String } -> Html msg
link { name, url } =
    a [ href url, target "_blank", rel "noopener noreferrer" ] [ text name ]

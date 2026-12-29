module Domain.Library exposing
    ( Topic, Fact
    , Source, Reading(..), Citation, cite, note
    )

{-| 資料：ザリガニの生態や捕獲について、文献で分かっていることと、ゲームでの扱い。ポーズメニューの「資料」で読む。

文は docs/research/ にあり、`Domain.Library.Text` はそこから自動で作る（docs/design/library.md）。

@docs Topic, Fact
@docs Source, Reading, Citation, cite, note

-}


{-| 1つの項目。`facts` は文献で分かっていること、`inGame` はゲームでの扱い、`document` はくわしい調査資料の URL
-}
type alias Topic =
    { icon : String
    , title : String
    , facts : List Fact
    , inGame : List String
    , document : String
    }


type alias Fact =
    { text : String, from : List Citation }


type alias Source =
    { name : String, url : String, reading : Reading }


{-| どこまで読んで確かめたか
-}
type Reading
    = ReadPassage -- 本文の、その内容が書かれた部分
    | ReadSummary -- 要旨・概要だけ


{-| 文に添える出典。`pages` は読んだページ（なければ空）
-}
type alias Citation =
    { source : Source, pages : String }


cite : Source -> String -> Citation
cite source pages =
    { source = source, pages = pages }


{-| 出典の名前のあとに添える、ページと、確かめた範囲のことわり
-}
note : Citation -> String
note { source, pages } =
    (if pages == "" then
        ""

     else
        " " ++ pages
    )
        ++ (case source.reading of
                ReadPassage ->
                    ""

                ReadSummary ->
                    "（要旨・概要だけ確認）"
           )

module Domain.Waterway exposing
    ( Waterway, quiet, supply
    , Post(..), posts, label, hint, Posts, atStart, at, count, crew, send
    , Season(..), season, drainingStarts
    , waiting, advance
    )

{-| 里の池につながる水路と、そこを通って来るザリガニ。

上の池から流れてきたザリガニは、田んぼと水路にたまる。田んぼに水のある春〜夏は少しずつ池へ入り、
9月に田んぼの水を落とすと、水路の集水ますに集まって、まとまって池へ入る。このとき、卵や子を抱えたメスが多い。
冬は水が減って集まるので捕りやすく、池へはほとんど入らない。

行き来の向きと季節は手引きなどによる（docs/research/03-movement.md「水路を通る移動」）。
数・割合・仲間の効き目は、どれも仮定。実際には、下流から上流へ動くこともある。

@docs Waterway, quiet, supply


# 仲間の持ち場

@docs Post, posts, label, hint, Posts, atStart, at, count, crew, send


# 季節

@docs Season, season, drainingStarts


# 1日ごと

@docs waiting, advance

-}

import Domain.Crayfish as Crayfish exposing (Build(..), Census, Class(..), State(..))


type Waterway
    = Waterway
        { stock : Float -- 田んぼと水路にいる成体
        , arriving : Float -- 池へ向かっている分の端数（1匹に満ちたら池に入る）
        , entered : Int -- これまでに池へ入った数
        }


quiet : Waterway
quiet =
    Waterway { stock = 30, arriving = 0, entered = 0 }


{-| 1年に上から流れてくる成体の数。`left` は、上の2つの池に残っているザリガニの割合（始めを1とする。池の広さで重みを付ける）。
上の池を片付けても、田んぼやほかの水路からの分は残る
-}
supply : Float -> Float
supply left =
    200 + 600 * clamp 0 1 left


{-| 水路と田んぼにいる成体の数
-}
waiting : Waterway -> Float
waiting (Waterway w) =
    w.stock



-- POSTS


type Post
    = Inlet -- 水路の入口：網を張って、池に入るのを止める
    | Basin -- 集水ます：水路に集まったところを捕る
    | InPond -- 池の中を探る


posts : List Post
posts =
    [ Inlet, Basin, InPond ]


label : Post -> String
label post =
    case post of
        Inlet ->
            "水路の入口"

        Basin ->
            "集水ます"

        InPond ->
            "池の中"


hint : Post -> String
hint post =
    case post of
        Inlet ->
            "網を張って、池に入るのを止める"

        Basin ->
            "水路に集まったところを捕る"

        InPond ->
            "池の浅場を手で探る"


{-| 持ち場ごとの人数
-}
type Posts
    = Posts { inlet : Int, basin : Int, pond : Int }


{-| 水路の仕事をする人数
-}
crew : Int
crew =
    3


atStart : Posts
atStart =
    at { inlet = 1, basin = 1 }


{-| 入口と集水ますの人数を決める。残りは池の中
-}
at : { inlet : Int, basin : Int } -> Posts
at { inlet, basin } =
    Posts { inlet = inlet, basin = basin, pond = crew - inlet - basin }


count : Post -> Posts -> Int
count post (Posts p) =
    case post of
        Inlet ->
            p.inlet

        Basin ->
            p.basin

        InPond ->
            p.pond


{-| 1人をその持ち場へ送る。いちばん人の多いほかの持ち場から来る
-}
send : Post -> Posts -> Posts
send to p =
    let
        from =
            List.filter (\post -> post /= to && count post p > 0) posts
                |> List.sortBy (\post -> negate (count post p))
                |> List.head
    in
    case from of
        Just post ->
            p |> change post -1 |> change to 1

        Nothing ->
            p


change : Post -> Int -> Posts -> Posts
change post n (Posts p) =
    case post of
        Inlet ->
            Posts { p | inlet = p.inlet + n }

        Basin ->
            Posts { p | basin = p.basin + n }

        InPond ->
            Posts { p | pond = p.pond + n }



-- SEASONS


type Season
    = Irrigating -- 田んぼに水がある（5月〜9月上旬）
    | Draining -- 田んぼの水を落とす（9月中旬の2週間）
    | Low -- 水路の水が少ない


{-| 落水の始まる日（通日。9月11日）
-}
drainingStarts : Int
drainingStarts =
    253


season : Int -> Season
season doy =
    if doy >= 120 && doy < drainingStarts then
        Irrigating

    else if doy >= drainingStarts && doy < drainingStarts + 14 then
        Draining

    else
        Low



-- DAY


{-| 1日分。`activity` はザリガニの活動度（0〜1）、`yearly` は1年に流れてくる数。
入口と集水ますで捕れた分と、池へ入る分を返す
-}
advance :
    { dayOfYear : Int, activity : Float, yearly : Float, posts : Posts }
    -> Waterway
    -> { waterway : Waterway, atInlet : Census, atBasin : Census, entering : Census }
advance day (Waterway w) =
    let
        -- `coming`：上から来る数、`leaving`：1日に池へ向かう割合、`reach`：集水ますで捕れる割合の上限、`net`：網の効き
        ( ( coming, leaving ), ( reach, net ) ) =
            case season day.dayOfYear of
                Irrigating ->
                    -- ザリガニは田んぼに散らばっていて、集水ますにはほとんどいない
                    ( ( 0.5 * day.yearly / 133, 0.005 * day.activity ), ( 0.002, 1 ) )

                Draining ->
                    -- 水と落ち葉がいちどに来て、網が詰まりやすい
                    ( ( 0.5 * day.yearly / 14, 0.09 ), ( 0.3, 0.25 ) )

                Low ->
                    ( ( 0, 0.002 * day.activity ), ( 0.02, 1 ) )

        there =
            w.stock * 0.998 + coming

        caught =
            there * reach * share 0.45 (count Basin day.posts)

        moving =
            (there - caught) * leaving

        stopped =
            moving * net * share 0.3 (count Inlet day.posts)

        arriving =
            w.arriving + moving - stopped

        whole =
            floor arriving

        kinds n =
            census (season day.dayOfYear) n
    in
    { waterway = Waterway { stock = there - caught - moving, arriving = arriving - toFloat whole, entered = w.entered + whole }
    , atInlet = kinds stopped
    , atBasin = kinds caught
    , entering =
        List.range (w.entered + 1) (w.entered + whole)
            |> List.map (individual (season day.dayOfYear))
            |> Crayfish.fromList
    }


{-| `n` 人でどれだけ手が届くか。人が増えるほど、1人あたりの効き目は下がる
-}
share : Float -> Int -> Float
share missed n =
    1 - missed ^ toFloat n


{-| 池へ入る1匹。落水のときは、3匹に1匹が抱卵メス
-}
individual : Season -> Int -> ( Class, Float )
individual s k =
    if s == Draining && modBy 3 k == 0 then
        ( Adult Large Brooding, 1 )

    else if modBy 2 k == 0 then
        ( Adult Large Active, 1 )

    else
        ( Adult Medium Active, 1 )


census : Season -> Float -> Census
census s n =
    if s == Draining then
        Crayfish.fromList [ ( Adult Large Brooding, n / 3 ), ( Adult Large Active, n / 3 ), ( Adult Medium Active, n / 3 ) ]

    else
        Crayfish.fromList [ ( Adult Large Active, n / 2 ), ( Adult Medium Active, n / 2 ) ]

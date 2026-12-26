module Domain.Waterway exposing
    ( Waterway, quiet, supply, enteredSoFar
    , Post(..), posts, label, Works, count, crew
    , Season(..), season, drainingStarts
    , Flow, waiting, advance, census
    )

{-| 里の池につながる水路と、そこを通って来るザリガニ。

上の池から流れてきたザリガニは、田んぼと水路にたまる。田んぼに水のある春〜夏は少しずつ池へ入り、
9月に田んぼの水を落とすと、水路の集水ますに集まって、まとまって池へ入る。このとき、卵や子を抱えたメスが多い。
冬は水が減って集まるので捕りやすく、池へはほとんど入らない。

行き来の向きと季節は手引きなどによる（docs/research/03-movement.md「水路を通る移動」）。
数・割合・仲間の効き目は、どれも仮定。実際には、下流から上流へ動くこともある。

@docs Waterway, quiet, supply, enteredSoFar


# 仲間の持ち場と、水路の対策

@docs Post, posts, label, Works, count, crew


# 季節

@docs Season, season, drainingStarts


# 1日ごと

@docs Flow, waiting, advance, census

-}

import Domain.Pond exposing (Site(..))
import Domain.Crayfish as Crayfish exposing (Build(..), Census, Class(..), State(..))


type Waterway
    = Waterway
        { stock : Float -- 田んぼと水路にいる成体
        , basin : Float -- 水路で捕れた分の端数
        , inlet : Float -- 網で止まった分の端数
        , arriving : Float -- 池へ向かっている分の端数（1匹に満ちたら池に入る）
        , entered : Int -- これまでに池へ入った数
        }


quiet : Waterway
quiet =
    Waterway { stock = 30, basin = 0, inlet = 0, arriving = 0, entered = 0 }


{-| 1年に上から流れてくる成体の数。`left` は、上の2つの池に残っているザリガニの割合（始めを1とする。池の広さで重みを付ける）。
上の池を片付けても、田んぼやほかの水路からの分は残る。
里の池は、対策を選ぶ手ごたえが出るように、結びの章の案の池より多くした（どの数も仮定）
-}
supply : Site -> Float -> Float
supply site left =
    if site == FringePond then
        200 + 600 * clamp 0 1 left

    else
        1000 + 1400 * clamp 0 1 left


{-| 水路と田んぼにいる成体の数
-}
waiting : Waterway -> Float
waiting (Waterway w) =
    w.stock



-- POSTS


type Post
    = Inlet -- 水路の入口：網を見る
    | Basin -- 集水ますと、その先の水路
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


{-| 行っている水路の対策（スキルで増える）
-}
type alias Works =
    { net : Bool -- 入口の網
    , patrol : Bool -- 網の見回り：落水のときも詰まらせない
    , cages : Bool -- 春〜夏に、水路へかご網を置く
    , mud : Bool -- 秋〜春の泥上げ
    , sump : Bool -- 落水のとき、集水ますで一斉に捕る
    , outlets : Bool -- 落水のとき、田んぼの排水口に網を張る
    }


{-| 水路の仕事をする人数
-}
crew : Int
crew =
    3


{-| 仲間の持ち場ごとの人数。季節と、行っている対策に合わせて、自分たちで移る。水路にすることがなければ、池の中を探る
-}
count : Season -> Works -> Post -> Int
count s works post =
    let
        one yes =
            if yes then
                1

            else
                0

        ( inlet, basin ) =
            case s of
                Irrigating ->
                    ( one works.net, one works.cages )

                Draining ->
                    ( one (works.net && works.patrol), one works.sump + one works.outlets )

                Low ->
                    ( 0, 2 * one works.mud )
    in
    case post of
        Inlet ->
            inlet

        Basin ->
            basin

        InPond ->
            crew - inlet - basin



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


{-| 1日に水路で起きたこと（何匹か）。画面で流れてくる様子を描くのにも使う
-}
type alias Flow =
    { day : Int -- 通算の日
    , basin : Int -- 集水ますや水路で捕った
    , inlet : Int -- 入口の網で止めた
    , entered : Int -- 池に入った
    , pond : Int -- 仲間が池の中で捕った
    }


{-| 1日分。`activity` はザリガニの活動度（0〜1）、`yearly` は1年に流れてくる数。
捕った分と、池へ入る分を返す。どれも1匹に満ちるまで持ち越す
-}
advance :
    { dayOfYear : Int, activity : Float, yearly : Float, works : Works }
    -> Waterway
    -> { waterway : Waterway, basin : Int, inlet : Int, entered : Int }
advance day (Waterway w) =
    let
        works =
            day.works

        only yes rate =
            if yes then
                rate

            else
                0

        -- 上から来る数、1日に池へ向かう割合、水路で捕れる割合、網で止まる割合、田んぼの排水口で捕れる割合
        rates =
            case season day.dayOfYear of
                Irrigating ->
                    -- ザリガニは田んぼに散らばっていて、集水ますにはほとんどいない
                    { coming = 0.5 * day.yearly / 133, leaving = 0.005 * day.activity, reach = only works.cages 0.01, net = only works.net 0.7, outlet = 0 }

                Draining ->
                    -- 水と落ち葉がいちどに来て、見回らない網は詰まる
                    { coming = 0.5 * day.yearly / 14
                    , leaving = 0.09
                    , reach = only works.sump 0.2
                    , net =
                        if works.patrol then
                            only works.net 0.65

                        else
                            only works.net 0.2
                    , outlet = only works.outlets 0.5
                    }

                Low ->
                    { coming = 0, leaving = 0.002 * day.activity, reach = only works.mud 0.03, net = only works.net 0.7, outlet = 0 }

        there =
            w.stock * 0.998 + rates.coming * (1 - rates.outlet)

        caught =
            there * rates.reach

        moving =
            (there - caught) * rates.leaving

        stopped =
            moving * rates.net

        ( basin, basinLeft ) =
            whole (w.basin + caught + rates.coming * rates.outlet)

        ( inlet, inletLeft ) =
            whole (w.inlet + stopped)

        ( entered, arriving ) =
            whole (w.arriving + moving - stopped)
    in
    { waterway =
        Waterway
            { stock = there - caught - moving
            , basin = basinLeft
            , inlet = inletLeft
            , arriving = arriving
            , entered = w.entered + entered
            }
    , basin = basin
    , inlet = inlet
    , entered = entered
    }


whole : Float -> ( Int, Float )
whole x =
    ( floor x, x - toFloat (floor x) )


{-| これまでに池へ入った数
-}
enteredSoFar : Waterway -> Int
enteredSoFar (Waterway w) =
    w.entered


{-| `n` 匹の内訳（大きさは半々）。落水のときは、3匹に1匹が抱卵メス。`from` は通し番号
-}
census : Season -> Int -> Int -> Census
census s from n =
    let
        individual k =
            if s == Draining && modBy 3 k == 0 then
                ( Adult Large Brooding, 1 )

            else if modBy 2 k == 0 then
                ( Adult Large Active, 1 )

            else
                ( Adult Medium Active, 1 )
    in
    List.range (from + 1) (from + n) |> List.map individual |> Crayfish.fromList

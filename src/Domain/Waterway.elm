module Domain.Waterway exposing
    ( Waterway, quiet, enteredSoFar, cameSoFar
    , Post(..), posts, count, crew
    , Season(..), season, climbingStarts
    , Flow, advance, census
    )

{-| 谷あいのため池と、その上の棚田の小さな池をつなぐ水路と、そこを上ってくるザリガニ。

下の池にいるザリガニが、水路を遡上して、堤の下の水路口から上の池へ入る。下の池の成体が多いほど、上ってくる数も増える（仮定）。

季節の波は、宮城県のため池の水路に置いた定置網の記録に合わせた：7月までは少なく、8〜10月に急に増え、
9〜11月は子を抱えたメスが多い（docs/research/09-ponds-and-paddies.md）。
数・割合・仲間の効き目は、どれも仮定。上の池から下の池へ流される分は省いている。

@docs Waterway, quiet, enteredSoFar, cameSoFar


# 仲間の持ち場

@docs Post, posts, count, crew


# 季節

@docs Season, season, climbingStarts


# 1日ごと

@docs Flow, advance, census

-}

import Domain.Crayfish as Crayfish exposing (Build(..), Census, Class(..), State(..))


type Waterway
    = Waterway
        { stock : Float -- 水路にいる成体
        , basin : Float -- 水路で捕れた分の端数
        , mouth : Float -- 網で止まった分の端数
        , arriving : Float -- 池へ向かっている分の端数（1匹に満ちたら池に入る）
        , entered : Int -- これまでに池へ入った数
        , came : Float -- これまでに下の池を出た数
        }


quiet : Waterway
quiet =
    Waterway { stock = 0, basin = 0, mouth = 0, arriving = 0, entered = 0, came = 0 }


{-| 下の池の成体のうち、1年に水路へ上る割合（仮定）
-}
climbing : Float
climbing =
    0.1



-- POSTS


type Post
    = Mouth -- 堤の下の水路口：網を見る
    | Basin -- 途中の集水ますと、その下の水路
    | InPond -- 池の中を探る


posts : List Post
posts =
    [ Mouth, Basin, InPond ]


{-| 水路の仕事をする人数
-}
crew : Int
crew =
    3


{-| 水路を受け持つ仲間の、持ち場ごとの人数。季節に合わせて、自分たちで移る
-}
count : Season -> Post -> Int
count s post =
    case ( s, post ) of
        ( Early, Mouth ) ->
            1

        ( Early, Basin ) ->
            2

        ( Climbing, Mouth ) ->
            2

        ( Climbing, Basin ) ->
            1

        ( Low, Basin ) ->
            3

        _ ->
            0



-- SEASONS


type Season
    = Early -- 上ってくる数の少ない春〜夏（4〜7月）
    | Climbing -- 急に増える時期（8〜10月）
    | Low -- 寒く、ほとんど動かない（11〜3月）


{-| 急に増え始める日（通日。8月1日）
-}
climbingStarts : Int
climbingStarts =
    213


season : Int -> Season
season doy =
    if doy >= 91 && doy < climbingStarts then
        Early

    else if doy >= climbingStarts && doy < 305 then
        Climbing

    else
        Low


{-| 子を抱えたメスが多い時期か（9〜11月）
-}
carrying : Int -> Bool
carrying doy =
    doy >= 244 && doy < 335



-- DAY


{-| 1日に水路で起きたこと（何匹か）。画面で上ってくる様子を描くのにも使う
-}
type alias Flow =
    { day : Int -- 通算の日
    , basin : Int -- 集水ますや水路で捕った
    , mouth : Int -- 水路口の網で止めた
    , entered : Int -- 池に入った
    , pond : Int -- 仲間が池の中で捕った
    }


{-| 1日分。`activity` はザリガニの活動度（0〜1）、`below` は下の池にいる成体の数、`staffed` は仲間が水路を受け持っているか。
仲間は、春〜夏は水路口の網とかご網、8〜10月は網の見回りと集水ます、冬は泥上げをする。
捕った分と、池へ入る分を返す。どれも1匹に満ちるまで持ち越す
-}
advance :
    { dayOfYear : Int, activity : Float, below : Float, staffed : Bool }
    -> Waterway
    -> { waterway : Waterway, basin : Int, mouth : Int, entered : Int }
advance day (Waterway w) =
    let
        yearly =
            climbing * day.below

        helped rate =
            if day.staffed then
                rate

            else
                0

        -- 下から来る数、1日に池へ向かう割合、水路で捕れる割合、網で止まる割合
        rates =
            case season day.dayOfYear of
                Early ->
                    { coming = 0.2 * yearly / 122, leaving = 0.01 * day.activity, reach = helped 0.01, net = helped 0.7 }

                Climbing ->
                    { coming = 0.75 * yearly / 92, leaving = 0.07, reach = helped 0.05, net = helped 0.65 }

                Low ->
                    { coming = 0.05 * yearly / 151, leaving = 0.002 * day.activity, reach = helped 0.03, net = helped 0.7 }

        there =
            w.stock * 0.998 + rates.coming

        caught =
            there * rates.reach

        moving =
            (there - caught) * rates.leaving

        stopped =
            moving * rates.net

        ( basin, basinLeft ) =
            whole (w.basin + caught)

        ( mouth, mouthLeft ) =
            whole (w.mouth + stopped)

        ( entered, arriving ) =
            whole (w.arriving + moving - stopped)
    in
    { waterway =
        Waterway
            { stock = there - caught - moving
            , basin = basinLeft
            , mouth = mouthLeft
            , arriving = arriving
            , entered = w.entered + entered
            , came = w.came + rates.coming
            }
    , basin = basin
    , mouth = mouth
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


{-| これまでに下の池を出て、水路を上り始めた数
-}
cameSoFar : Waterway -> Float
cameSoFar (Waterway w) =
    w.came


{-| `n` 匹の内訳（大きさは半々）。`doy` は通日。9〜11月は、3匹に1匹が卵や子を抱えたメス。`from` は通し番号
-}
census : Int -> Int -> Int -> Census
census doy from n =
    let
        individual k =
            if carrying doy && modBy 3 k == 0 then
                ( Adult Large Brooding, 1 )

            else if modBy 2 k == 0 then
                ( Adult Large Active, 1 )

            else
                ( Adult Medium Active, 1 )
    in
    List.range (from + 1) (from + n) |> List.map individual |> Crayfish.fromList

module Domain.Waterway exposing
    ( Waterway, quiet, supply, enteredSoFar
    , Post(..), posts, label, Works, count, crew
    , Season(..), season, climbingStarts
    , Flow, waiting, advance, census
    )

{-| 池の水を下の田んぼへ流す水路と、そこを上ってくるザリガニ。

下の大きな池にいるザリガニが、水路を遡上して、堤の下の水路口から池へ入る。
上の池の水も下の大きな池へ流れこむので、上の池に残したザリガニが多いほど、上ってくる数も増える（仮定）。

季節の波は、宮城県のため池の水路に置いた定置網の記録に合わせた：7月までは少なく、8〜10月に急に増え、
9〜11月は子を抱えたメスが多い（docs/research/09-ponds-and-paddies.md）。
数・割合・仲間の効き目は、どれも仮定。上流から流れて入る分は省いている。

@docs Waterway, quiet, supply, enteredSoFar


# 仲間の持ち場と、水路の対策

@docs Post, posts, label, Works, count, crew


# 季節

@docs Season, season, climbingStarts


# 1日ごと

@docs Flow, waiting, advance, census

-}

import Domain.Crayfish as Crayfish exposing (Build(..), Census, Class(..), State(..))


type Waterway
    = Waterway
        { stock : Float -- 水路にいる成体
        , basin : Float -- 水路で捕れた分の端数
        , turned : Float -- 段差で引き返した分の端数
        , mouth : Float -- 網で止まった分の端数
        , arriving : Float -- 池へ向かっている分の端数（1匹に満ちたら池に入る）
        , entered : Int -- これまでに池へ入った数
        }


quiet : Waterway
quiet =
    Waterway { stock = 30, basin = 0, turned = 0, mouth = 0, arriving = 0, entered = 0 }


{-| 1年に下の大きな池から水路へ上ってくる成体の数。`left` は、上の2つの池に残っているザリガニの割合（始めを1とする。池の広さで重みを付ける）。
上の池を片付けても、下の大きな池にすみついている分は残る（どの数も仮定）
-}
supply : Float -> Float
supply left =
    100 + 500 * clamp 0 1 left


{-| 水路にいる成体の数
-}
waiting : Waterway -> Float
waiting (Waterway w) =
    w.stock



-- POSTS


type Post
    = Mouth -- 堤の下の水路口：網を見る
    | Basin -- 集水ますと、その下の水路
    | InPond -- 池の中を探る


posts : List Post
posts =
    [ Mouth, Basin, InPond ]


label : Post -> String
label post =
    case post of
        Mouth ->
            "水路口"

        Basin ->
            "集水ます"

        InPond ->
            "池の中"


{-| 行っている水路の対策（スキルで増える）
-}
type alias Works =
    { net : Bool -- 水路口の網
    , patrol : Bool -- 網の見回り：数の多い8〜10月も、いっぱいにしない
    , cages : Bool -- 春〜夏に、水路へかご網を置く
    , mud : Bool -- 11月〜3月の泥上げ
    , sump : Bool -- 8〜10月に、集水ますでまとめて捕る
    , step : Bool -- 集水ますに段差をつくり、遡上を妨げる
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

        ( mouth, basin ) =
            case s of
                Early ->
                    ( one works.net, one works.cages )

                Climbing ->
                    ( one (works.net && works.patrol), one works.sump )

                Low ->
                    ( 0, 2 * one works.mud )
    in
    case post of
        Mouth ->
            mouth

        Basin ->
            basin

        InPond ->
            crew - mouth - basin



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
    , turned : Int -- 段差の手前で引き返した
    , mouth : Int -- 水路口の網で止めた
    , entered : Int -- 池に入った
    , pond : Int -- 仲間が池の中で捕った
    }


{-| 1日分。`activity` はザリガニの活動度（0〜1）、`yearly` は1年に上ってくる数。
捕った分と、池へ入る分を返す。どれも1匹に満ちるまで持ち越す
-}
advance :
    { dayOfYear : Int, activity : Float, yearly : Float, works : Works }
    -> Waterway
    -> { waterway : Waterway, basin : Int, turned : Int, mouth : Int, entered : Int }
advance day (Waterway w) =
    let
        works =
            day.works

        only yes rate =
            if yes then
                rate

            else
                0

        -- 下から来る数、1日に池へ向かう割合、水路で捕れる割合、網で止まる割合
        rates =
            case season day.dayOfYear of
                Early ->
                    { coming = 0.2 * day.yearly / 122, leaving = 0.01 * day.activity, reach = only works.cages 0.01, net = only works.net 0.7 }

                Climbing ->
                    -- 数が多く、見回らない網はすぐにいっぱいになる
                    { coming = 0.75 * day.yearly / 92
                    , leaving = 0.07
                    , reach = only works.sump 0.05
                    , net =
                        if works.patrol then
                            only works.net 0.65

                        else
                            only works.net 0.35
                    }

                Low ->
                    { coming = 0.05 * day.yearly / 151, leaving = 0.002 * day.activity, reach = only works.mud 0.03, net = only works.net 0.7 }

        there =
            w.stock * 0.998 + rates.coming

        caught =
            there * rates.reach

        moving =
            (there - caught) * rates.leaving

        returning =
            moving * only works.step 0.7

        stopped =
            (moving - returning) * rates.net

        ( basin, basinLeft ) =
            whole (w.basin + caught)

        ( turned, turnedLeft ) =
            whole (w.turned + returning)

        ( mouth, mouthLeft ) =
            whole (w.mouth + stopped)

        ( entered, arriving ) =
            whole (w.arriving + moving - returning - stopped)
    in
    { waterway =
        Waterway
            { stock = there - caught - moving
            , basin = basinLeft
            , turned = turnedLeft
            , mouth = mouthLeft
            , arriving = arriving
            , entered = w.entered + entered
            }
    , basin = basin
    , turned = turned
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

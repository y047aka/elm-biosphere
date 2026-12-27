module Domain.Waterway exposing
    ( Waterway, Climber, quiet, climbers, enteredSoFar, cameSoFar
    , scoop
    , Season(..), season, climbingStarts
    , advance, census
    )

{-| 谷あいのため池と、その上の棚田の小さな池をつなぐ水路と、そこを上ってくるザリガニ。

谷あいの池に残ったザリガニと、田んぼや水路にすみついたザリガニが、水路を1匹ずつ上り、
いちばん上まで来ると棚田の池に入る。3つ目のステージでは、上りきる前に水路で捕れる。

季節の波は、宮城県のため池の水路に置いた定置網の記録に合わせた：7月までは少なく、8〜10月に急に増え、
9〜11月は子を抱えたメスが多い（docs/research/09-ponds-and-paddies.md）。
上ってくる数と速さは、どれも仮定。上の池から下の池へ流される分は省いている。

@docs Waterway, Climber, quiet, climbers, enteredSoFar, cameSoFar


# 捕る

@docs scoop


# 季節

@docs Season, season, climbingStarts


# 1日ごと

@docs advance, census

-}

import Domain.Crayfish as Crayfish exposing (Build(..), Census, Class(..), State(..))


type Waterway
    = Waterway
        { climbers : List Climber -- いま水路にいるザリガニ
        , due : Float -- 上り始める分の端数（1匹に満ちたら水路に現れる）
        , count : Int -- これまでに水路へ現れた数
        , entered : Int -- これまでに池へ入った数
        , came : Float -- これまでに谷あいの池を出た数
        }


{-| 水路を上る1匹。位置は、谷あいの池の岸が0、棚田の池の水ぎわが1
-}
type alias Climber =
    { id : Int -- 現れた順の番号
    , was : Float -- 前の日の位置
    , at : Float -- きょうの位置
    }


quiet : Waterway
quiet =
    Waterway { climbers = [], due = 0, count = 0, entered = 0, came = 0 }


climbers : Waterway -> List Climber
climbers (Waterway w) =
    w.climbers


{-| 谷あいの池の成体のうち、1年に水路へ上る割合（仮定）
-}
climbing : Float
climbing =
    0.1


{-| 田んぼと水路にすみついたザリガニのうち、1年に上ってくる数（仮定）
-}
fromFields : Float
fromFields =
    100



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


{-| 1日分。`activity` はザリガニの活動度（0〜1）、`below` は谷あいの池にいる成体の数。
池に入ったものも返す
-}
advance : { dayOfYear : Int, activity : Float, below : Float } -> Waterway -> ( Waterway, List Climber )
advance day (Waterway w) =
    let
        -- その日に来る割合（1年分のうち）と、1日に進む長さ
        ( share, pace ) =
            case season day.dayOfYear of
                Early ->
                    ( 0.2 / 122, 0.12 )

                Climbing ->
                    ( 0.75 / 92, 0.15 )

                Low ->
                    ( 0.05 / 151, 0.1 )

        left =
            climbing * day.below * share

        due =
            w.due + left + fromFields * share

        new =
            List.range 1 (floor due) |> List.map (\k -> { id = w.count + k, was = 0, at = 0 })

        -- 上りきったものは、次の日に池へ入る
        ( arrived, still ) =
            List.partition (\c -> c.at >= 1) w.climbers

        step c =
            { c | was = c.at, at = min 1 (c.at + pace * min 1 (1.5 * day.activity) * (0.75 + 0.5 * toFloat (modBy 5 (c.id * 3)) / 4)) }
    in
    ( Waterway
        { climbers = List.map step still ++ new
        , due = due - toFloat (floor due)
        , count = w.count + floor due
        , entered = w.entered + List.length arrived
        , came = w.came + left
        }
    , arrived
    )


{-| `at` の近くにいるものを、残らずすくう
-}
scoop : Float -> Waterway -> ( List Climber, Waterway )
scoop at (Waterway w) =
    let
        reach =
            0.09

        ( got, rest ) =
            List.partition (\c -> at > c.was - reach && at < c.at + reach) w.climbers
    in
    ( got, Waterway { w | climbers = rest } )


{-| これまでに池へ入った数
-}
enteredSoFar : Waterway -> Int
enteredSoFar (Waterway w) =
    w.entered


{-| これまでに谷あいの池を出て、水路を上り始めた数
-}
cameSoFar : Waterway -> Float
cameSoFar (Waterway w) =
    w.came


{-| 上ってきたものの内訳（大きさは半々）。`doy` は通日。9〜11月は、3匹に1匹が卵や子を抱えたメス
-}
census : Int -> List Climber -> Census
census doy =
    let
        individual { id } =
            if carrying doy && modBy 3 id == 0 then
                ( Adult Large Brooding, 1 )

            else if modBy 2 id == 0 then
                ( Adult Large Active, 1 )

            else
                ( Adult Medium Active, 1 )
    in
    List.map individual >> Crayfish.fromList

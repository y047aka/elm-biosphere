module Domain.Waterway exposing
    ( Waterway, Climber, quiet, recount, climbers, enteredSoFar, netAt
    , Season(..), season, climbingStarts
    , advance, census
    )

{-| 下の大きな池から里はずれの池へ、水路を1匹ずつ上ってくるザリガニ。

下の大きな池にザリガニが多いほど、多く上ってくる。いちばん上まで来ると池に入る。
水路に網があれば、その手前で一部が捕れる。

季節の波は、宮城県のため池の水路に置いた定置網の記録に合わせた：7月までは少なく、8〜10月に急に増え、
9〜11月は子を抱えたメスが多い（docs/research/09-ponds-and-paddies.md）。
上ってくる数と速さは、どれも仮定。池から下の池へ流される分は省いている。

@docs Waterway, Climber, quiet, recount, climbers, enteredSoFar, netAt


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
        }


{-| 水路を上る1匹。位置は、下の大きな池の岸が0、里はずれの池の水ぎわが1
-}
type alias Climber =
    { id : Int -- 現れた順の番号
    , was : Float -- 前の日の位置
    , at : Float -- きょうの位置
    }


quiet : Waterway
quiet =
    Waterway { climbers = [], due = 0, count = 0, entered = 0 }


{-| 水路を空にして、池に入った数を数え直す
-}
recount : Waterway -> Waterway
recount (Waterway w) =
    Waterway { w | climbers = [], entered = 0 }


climbers : Waterway -> List Climber
climbers (Waterway w) =
    w.climbers


{-| 下の大きな池が手つかずのとき、1年に上ってくる数（仮定。宮城県の水路の網で、8〜10月に1回120〜220匹が捕れたことを目安にした）
-}
fromBelow : Float
fromBelow =
    2000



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


{-| 網のある位置（下の端が0、上の端が1）
-}
netAt : Float
netAt =
    0.6


{-| 1日分。`activity` はザリガニの活動度（0〜1）、`crowd` は下の池の成体の多さ（始めを1とした割合）、
`stopping` は上りきったもののうち網で捕れる割合。池に入ったものと、網で捕れたものを返す
-}
advance : { dayOfYear : Int, activity : Float, crowd : Float, stopping : Float } -> Waterway -> { waterway : Waterway, climbed : List Climber, netted : List Climber }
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

        vigor =
            min 1 (1.5 * day.activity)

        due =
            -- 寒くて動かない間は、上り始めるものもいない
            w.due + fromBelow * share * vigor * day.crowd

        new =
            List.range 1 (floor due) |> List.map (\k -> { id = w.count + k, was = 0, at = 0 })

        -- 網に入るものは、網の所で捕れる。上りきったものは、次の日に池へ入る
        ( netted, free ) =
            List.partition (\c -> c.at >= netAt && c.was < netAt && toFloat (modBy 100 (c.id * 37)) < 100 * day.stopping) w.climbers

        ( climbed, still ) =
            List.partition (\c -> c.at >= 1) free

        step c =
            { c | was = c.at, at = min 1 (c.at + pace * vigor * (0.75 + 0.5 * toFloat (modBy 5 (c.id * 3)) / 4)) }
    in
    { waterway =
        Waterway
            { climbers = List.map step still ++ new
            , due = due - toFloat (floor due)
            , count = w.count + floor due
            , entered = w.entered + List.length climbed
            }
    , climbed = climbed
    , netted = netted
    }


{-| これまでに池へ入った数
-}
enteredSoFar : Waterway -> Int
enteredSoFar (Waterway w) =
    w.entered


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

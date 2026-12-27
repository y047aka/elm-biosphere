module Domain.Catches exposing
    ( Catches, Means(..), allMeans, label, icon
    , empty, record, since
    , got, census, total
    , effort, perEffort, effortLabel, decimal
    , Row, table, sumRows
    )

{-| 駆除の記録：どの手段で、どの大きさのザリガニを、どれだけの手間で捕ったか。

現実の池では、残っているザリガニの数は数えられない。分かるのは捕った数と、かけた手間だけなので、
画面にはこの記録を見せる。同じ手間で捕れる数（CPUE：単位努力量あたりの捕獲数）は、
実際の駆除でも、増えたか減ったかの目安に使われる。

@docs Catches, Means, allMeans, label, icon
@docs empty, record, since
@docs got, census, total
@docs effort, perEffort, effortLabel, decimal
@docs Row, table, sumRows

-}

import Domain.Crayfish as Crayfish exposing (Build(..), Census, Class(..), State(..))


{-| 駆除の手段（記録の分け方）
-}
type Means
    = ByHand
    | ByNet
    | ByClub -- 駆除の会（協力者の手づかみ）
    | ByDigging
    | ByTrap
    | ByDerby
    | ByDraining
    | ByWaterway -- 里はずれの池：水路口と集水ます


allMeans : List Means
allMeans =
    [ ByHand, ByNet, ByClub, ByDigging, ByTrap, ByDerby, ByDraining, ByWaterway ]


label : Means -> String
label means =
    case means of
        ByHand ->
            "手づかみ"

        ByNet ->
            "たも網"

        ByClub ->
            "仲間の手づかみ"

        ByDigging ->
            "巣穴掘り"

        ByTrap ->
            "罠"

        ByDerby ->
            "釣り大会"

        ByDraining ->
            "池干し"

        ByWaterway ->
            "水路"


icon : Means -> String
icon means =
    case means of
        ByHand ->
            "✋"

        ByNet ->
            "🥅"

        ByClub ->
            "👥"

        ByDigging ->
            "⛏️"

        ByTrap ->
            "🪤"

        ByDerby ->
            "🎣"

        ByDraining ->
            "🚰"

        ByWaterway ->
            "🕸️"


{-| 手段ごとの累計
-}
type Catches
    = Catches
        { hand : Entry
        , net : Entry
        , club : Entry
        , digging : Entry
        , trap : Entry
        , derby : Entry
        , draining : Entry
        , waterway : Entry
        }


{-| 捕った数と、かけた手間（探る・掘るは回数、罠は「個数 × 日数」）
-}
type alias Entry =
    { got : Census, effort : Float }


empty : Catches
empty =
    let
        none =
            { got = Crayfish.empty, effort = 0 }
    in
    Catches { hand = none, net = none, club = none, digging = none, trap = none, derby = none, draining = none, waterway = none }


entry : Means -> Catches -> Entry
entry means (Catches c) =
    case means of
        ByHand ->
            c.hand

        ByNet ->
            c.net

        ByClub ->
            c.club

        ByDigging ->
            c.digging

        ByTrap ->
            c.trap

        ByDerby ->
            c.derby

        ByDraining ->
            c.draining

        ByWaterway ->
            c.waterway


{-| 手間1回分（罠なら1個1日分）の捕獲を書き足す。捕れなかったときも、手間は数える
-}
record : Means -> Census -> Catches -> Catches
record means caught (Catches c) =
    let
        more e =
            { got = Crayfish.add e.got caught, effort = e.effort + 1 }
    in
    Catches
        (case means of
            ByHand ->
                { c | hand = more c.hand }

            ByNet ->
                { c | net = more c.net }

            ByClub ->
                { c | club = more c.club }

            ByDigging ->
                { c | digging = more c.digging }

            ByTrap ->
                { c | trap = more c.trap }

            ByDerby ->
                { c | derby = more c.derby }

            ByDraining ->
                { c | draining = more c.draining }

            ByWaterway ->
                { c | waterway = more c.waterway }
        )


{-| `since before now`：`before` のあとに捕った分だけの記録
-}
since : Catches -> Catches -> Catches
since (Catches before) (Catches now) =
    let
        diff f =
            { got = Crayfish.sub (f now).got (f before).got, effort = max 0 ((f now).effort - (f before).effort) }
    in
    Catches
        { hand = diff .hand
        , net = diff .net
        , club = diff .club
        , digging = diff .digging
        , trap = diff .trap
        , derby = diff .derby
        , draining = diff .draining
        , waterway = diff .waterway
        }


{-| その手段で捕った数（大きさの内訳つき）
-}
got : Means -> Catches -> Census
got means c =
    (entry means c).got


{-| すべての手段を合わせた、大きさの内訳
-}
census : Catches -> Census
census c =
    List.foldl (\means -> Crayfish.add (got means c)) Crayfish.empty allMeans


total : Catches -> Float
total =
    census >> Crayfish.total


{-| かけた手間（探る・掘るは回数、罠は「個数 × 日数」）
-}
effort : Means -> Catches -> Float
effort means c =
    (entry means c).effort


{-| 手間1回分あたりに捕れた数。1度きりの催しは比べる相手がないので、出さない。
池のザリガニが減るほど小さくなるが、技の上達や罠の改良でも変わる
-}
perEffort : Means -> Catches -> Maybe Float
perEffort means c =
    let
        e =
            entry means c
    in
    if effortLabel means == Nothing || e.effort <= 0 then
        Nothing

    else
        Just (Crayfish.total e.got / e.effort)


{-| 手間の単位
-}
effortLabel : Means -> Maybe String
effortLabel means =
    case means of
        ByHand ->
            Just "1回"

        ByNet ->
            Just "1回"

        ByClub ->
            Just "1回"

        ByDigging ->
            Just "1回"

        ByTrap ->
            Just "1個1日"

        ByDerby ->
            Nothing

        ByDraining ->
            Nothing

        ByWaterway ->
            Nothing


{-| 小数点以下1桁（1未満は2桁）
-}
decimal : Float -> String
decimal x =
    let
        k =
            if x < 1 then
                100

            else
                10
    in
    String.fromFloat (toFloat (round (x * k)) / k)


{-| 表の1行。M・Lには抱卵メスを含み、`brooding` はそのうちの抱卵メスの数
-}
type alias Row =
    { juvenile : Int
    , subadult : Int
    , medium : Int
    , large : Int
    , brooding : Int
    , total : Int
    }


{-| 手段 × 大きさの表。捕ったことのある手段だけを並べる。

数は期待値（小数）で持っているので、そのまま四捨五入すると内訳と合計が食い違う。
全体を四捨五入してから、手段へ、さらに大きさへと、端数の大きい順に割りふる。

-}
table : Catches -> List ( Means, Row )
table c =
    let
        rowTotals =
            apportion (round (total c)) (List.map (\means -> Crayfish.total (got means c)) allMeans)

        row means n =
            let
                caught =
                    got means c
            in
            case apportion n [ Crayfish.get Juvenile caught, Crayfish.get Subadult caught, Crayfish.adultsOf Medium caught, Crayfish.adultsOf Large caught ] of
                [ juvenile, subadult, medium, large ] ->
                    { juvenile = juvenile
                    , subadult = subadult
                    , medium = medium
                    , large = large
                    , brooding = min (medium + large) (round (Crayfish.brooding caught))
                    , total = n
                    }

                _ ->
                    { juvenile = 0, subadult = 0, medium = 0, large = 0, brooding = 0, total = n }
    in
    List.map2 (\means n -> ( means, row means n )) allMeans rowTotals
        |> List.filter (\( _, r ) -> r.total > 0)


{-| 合計の行
-}
sumRows : List ( Means, Row ) -> Row
sumRows rows =
    let
        sum f =
            List.sum (List.map (Tuple.second >> f) rows)
    in
    { juvenile = sum .juvenile
    , subadult = sum .subadult
    , medium = sum .medium
    , large = sum .large
    , brooding = sum .brooding
    , total = sum .total
    }


{-| 合計がちょうど `n` になるように、端数の大きい順に切り上げて整数にする
-}
apportion : Int -> List Float -> List Int
apportion n values =
    let
        whole =
            List.sum values

        shares =
            List.map
                (\v ->
                    if whole > 0 then
                        toFloat n * v / whole

                    else
                        0
                )
                values

        short =
            n - List.sum (List.map floor shares)

        raised =
            shares
                |> List.indexedMap (\i v -> ( i, toFloat (floor v) - v ))
                |> List.sortBy Tuple.second
                |> List.take short
                |> List.map Tuple.first
    in
    if whole > 0 then
        List.indexedMap
            (\i v ->
                if List.member i raised then
                    floor v + 1

                else
                    floor v
            )
            shares

    else
        List.map (always 0) values

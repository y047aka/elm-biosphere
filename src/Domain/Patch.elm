module Domain.Patch exposing
    ( Patch
    , takenBetween
    , mapWater
    , mapWaterWithCatch
    , eatenByEgrets
    , dryOut
    , fleeing
    , sprout
    , growPlant
    , move
    , adultMobility
    , runTraps
    , releaseBroods
    , keepOut
    , landing
    , takeOne
    , pick
    )

{-| 1マスの中身（水草とザリガニ）と、マスからマスへの動き。

ここの関数は、池全体の状態（`World`）を知らず、要るものだけを受け取る。
-}

import Domain.CatchMap as CatchMap exposing (CatchMap)
import Domain.Crayfish as Crayfish exposing (Build(..), Class(..), Crayfish, State(..))
import Domain.Pond as Pond exposing (Site, Footing(..), Shore(..), Tile, WaterCell)
import Domain.Trap as Trap exposing (Trap)
import Domain.Water as Water exposing (Clarity)
import Domain.WaterDict as WaterDict exposing (WaterDict)
import Domain.WaterMap as WaterMap exposing (WaterMap)
import Random


type alias Patch =
    { plant : Float
    , crayfish : Crayfish
    }


{-| その日に子を放った母親の数（マスごとの期待値）から、ひと腹ずつの数をくじで決め、
母親のマスを選んでひと腹分の稚ザリを加える。ひと腹の半分は母親の巣穴のマスに、
残りはまわりの水のあるマスに散らばる。戻り値の2番目はそれぞれのひと腹の数。
-}
releaseBroods : Site -> Float -> WaterMap Float -> WaterMap Patch -> Random.Generator ( WaterMap Patch, List Float )
releaseBroods site dd mothers patches =
    let
        expected =
            WaterMap.sum identity mothers

        whole =
            floor expected

        submerged c =
            Pond.footing dd (Pond.waterTile c) /= Exposed

        nests =
            Pond.waterCells site
                |> List.map (\c -> ( WaterMap.get c mothers, c ))
                |> List.filter (\( wgt, _ ) -> wgt > 0)

        count =
            Random.float 0 1
                |> Random.map
                    (\u ->
                        if u < expected - toFloat whole then
                            whole + 1

                        else
                            whole
                    )

        oneBrood =
            case nests of
                first :: rest ->
                    Random.map2 Tuple.pair
                        (Random.weighted first rest)
                        (Random.float Crayfish.broodSize.low Crayfish.broodSize.high)
                        |> Random.map Just

                [] ->
                    Random.constant Nothing

        addJuveniles n c ps =
            WaterMap.update c (\p -> { p | crayfish = Crayfish.update Juvenile ((+) n) p.crayfish }) ps

        place ( nest, size ) ps =
            let
                around =
                    List.filter submerged (Pond.neighbors nest)

                share =
                    if List.isEmpty around then
                        0

                    else
                        size / 2 / toFloat (List.length around)
            in
            List.foldl (addJuveniles share) (addJuveniles (size - share * toFloat (List.length around)) nest ps) around
    in
    count
        |> Random.andThen (\n -> Random.list n oneBrood)
        |> Random.map
            (\drawn ->
                let
                    broods =
                        List.filterMap identity drawn
                in
                ( List.foldl place patches broods, List.map Tuple.second broods )
            )


{-| 池の中のマスごとに更新する（マスの地形情報つき）
-}
mapWater : (Tile -> Patch -> Patch) -> WaterMap Patch -> WaterMap Patch
mapWater f =
    WaterMap.indexedMap (\c p -> f (Pond.waterTile c) p)


{-| 捕獲の前と後で、マスごとに減った数を記録する
-}
takenBetween : WaterMap Patch -> WaterMap Patch -> CatchMap -> CatchMap
takenBetween before after map =
    WaterMap.foldl (\c p -> CatchMap.add c (Crayfish.total p.crayfish - Crayfish.total (WaterMap.get c after).crayfish)) map before


{-| 池の中のマスごとに捕獲し、更新後の記録と捕獲数の合計を返す
-}
mapWaterWithCatch : (Tile -> Patch -> ( Patch, Crayfish.Census )) -> WaterMap Patch -> ( WaterMap Patch, Crayfish.Census )
mapWaterWithCatch f patches =
    let
        pairs =
            WaterMap.indexedMap (\c p -> f (Pond.waterTile c) p) patches
    in
    ( WaterMap.map Tuple.first pairs
    , WaterMap.foldl (\_ ( _, caught ) acc -> Crayfish.add caught acc) Crayfish.empty pairs
    )


{-| サギが歩いて食べられる水深（m）と、そこにいる個体が1日に食べられる割合、
干上がった巣穴で1日に乾いて死ぬ割合。どれも仮定で、数字の根拠はない
-}
wading : Float
wading =
    0.3


egrets : Float
egrets =
    0.015


dryBurrows : Float
dryBurrows =
    0.004


{-| サギに食べられる分。冬に水位を下げた池と、池干しの池で、浅い所の、巣穴の外にいるものが食べられる
-}
eatenByEgrets : Water.Regime -> Footing -> Crayfish.Census -> Crayfish.Census
eatenByEgrets water foot =
    Crayfish.map
        (\cl v ->
            case ( foot, cl ) of
                ( _, Adult _ InBurrow ) ->
                    0

                ( _, Adult _ Brooding ) ->
                    0

                ( Submerged depth, _ ) ->
                    if Water.drawsEgrets water && depth < wading then
                        v * egrets

                    else
                        0

                _ ->
                    0
        )


{-| 冬に水位を下げている間、干上がった巣穴は乾く
-}
dryOut : Water.Regime -> Footing -> Crayfish.Census -> Crayfish.Census
dryOut water foot =
    case ( water, foot ) of
        ( Water.Low _, Exposed ) ->
            Crayfish.map
                (\cl v ->
                    case cl of
                        Adult _ InBurrow ->
                            v * (1 - dryBurrows)

                        Adult _ Brooding ->
                            v * (1 - dryBurrows)

                        _ ->
                            v
                )

        _ ->
            identity


{-| 水を下げている日に、干上がったマスで活動していた成体の一部が、陸へ逃げる（割合は仮定）
-}
fleeing : Float -> WaterMap Patch -> ( WaterMap Patch, Crayfish.Census )
fleeing dd patches =
    mapWaterWithCatch
        (\t p ->
            if Pond.footing dd t == Exposed then
                let
                    gone =
                        Crayfish.map
                            (\cl v ->
                                case cl of
                                    Adult _ Active ->
                                        0.3 * v

                                    _ ->
                                        0
                            )
                            p.crayfish
                in
                ( { p | crayfish = Crayfish.sub p.crayfish gone }, gone )

            else
                ( p, Crayfish.empty )
        )
        patches


{-| 埋土種子からの発芽
-}
sprout : Tile -> Patch -> Patch
sprout t p =
    let
        ceiling =
            Pond.plantCeiling t
    in
    if ceiling >= 0.6 then
        { p | plant = min ceiling (p.plant + 0.12 * ceiling) }

    else
        p


{-| 水草の1日の増減。囲いの中（`fenced`）はザリガニに食べられない。
`drained` は池干しの途中。`seeds` は、囲いの中で育った株から池じゅうへ散る種や切れ端が、1日に芽吹く分
-}
growPlant : Float -> Float -> Float -> Bool -> Bool -> Float -> Clarity -> Tile -> Footing -> Patch -> Float
growPlant temperature act seeds drained fenced carp clarity t foot p =
    let
        v =
            p.plant

        ceiling =
            Pond.plantCeiling t

        warmth =
            clamp 0 1 ((temperature - 12) / 10)

        c =
            p.crayfish

        grazing =
            if fenced then
                0

            else
                0.006 * act * (Crayfish.active c + 0.25 * Crayfish.immature c) * v / (v + 0.05)

        carpDamage =
            0.0012 * carp * act * v
    in
    case foot of
        Exposed ->
            -- 池干しでは底まで乾いて枯れる。水位が下がるだけなら、湿った泥の上で休む（仮定）
            if drained then
                max 0 (v - 0.01 * v)

            else
                max 0 (v - 0.001 * v)

        Submerged _ ->
            let
                growth =
                    Water.light clarity foot * (0.035 * warmth * v * (1 - v / ceiling) + (0.0006 + seeds) * warmth * ceiling)

                dieBack =
                    if temperature < 10 then
                        0.003 * v

                    else
                        0
            in
            clamp 0 ceiling (v + growth - grazing - carpDamage - dieBack)


zonePreference : Float -> Float
zonePreference depth =
    case Pond.zone depth of
        Pond.Shallows ->
            1.6

        Pond.Open ->
            1.0

        Pond.Deep ->
            0.45


shoreBonus : Shore -> Float
shoreBonus s =
    case s of
        DamShore ->
            1.5

        NaturalShore ->
            1.3

        Offshore ->
            1


{-| 1日に隣のマスへ動く、活動中の成体の割合（最も活発なとき）
-}
adultMobility : Float
adultMobility =
    0.6


{-| 囲いの中（`fenced`）へは入れず、中にいたものは外へ出ていく
-}
move : Site -> (WaterCell -> Tile) -> Float -> Float -> List WaterCell -> WaterDict Trap -> WaterMap Patch -> WaterMap Patch
move site tileOf act dd fenced traps patches =
    let
        -- 行きたさの重み。`lured` なら罠の餌にも引き寄せられる
        weightsFor lured =
            WaterMap.indexedMap
                (\c p ->
                    let
                        t =
                            tileOf c
                    in
                    case ( List.member c fenced, Pond.footing dd t ) of
                        ( True, _ ) ->
                            0

                        ( False, Exposed ) ->
                            0

                        ( False, Submerged depth ) ->
                            zonePreference depth
                                * (1 + 1.5 * p.plant)
                                * shoreBonus t.shore
                                * (case ( lured, WaterDict.get c traps ) of
                                    ( True, Just trap ) ->
                                        Trap.attraction act { shore = t.shore, depth = depth } trap

                                    _ ->
                                        1
                                  )
                )
                patches

        fieldFor lured =
            let
                weights =
                    weightsFor lured

                weightOf c =
                    WaterMap.get c weights
            in
            { weightOf = weightOf
            , neighborWeight = WaterMap.initialize site (\c -> List.sum (List.map weightOf (Pond.neighbors c)))
            }

        luredField =
            fieldFor True

        plainField =
            fieldFor False

        exposedAt c =
            luredField.weightOf c == 0

        fraction base c =
            if exposedAt c then
                0.9

            else
                base * act

        diffuse { weightOf, neighborWeight } base field_ =
            WaterMap.initialize site
                (\c ->
                    let
                        here =
                            WaterMap.get c field_

                        wSum =
                            WaterMap.get c neighborWeight

                        out =
                            if wSum > 0 then
                                fraction base c * here

                            else
                                0

                        inflow =
                            Pond.neighbors c
                                |> List.map
                                    (\n ->
                                        let
                                            wn =
                                                WaterMap.get n neighborWeight
                                        in
                                        if wn > 0 then
                                            fraction base n * WaterMap.get n field_ * weightOf c / wn

                                        else
                                            0
                                    )
                                |> List.sum
                    in
                    here - out + inflow
                )

        -- 区分ごとの動きやすさ（巣穴の中の個体は動かない）
        mobility cl =
            case cl of
                Juvenile ->
                    Just 0.2

                Subadult ->
                    Just 0.2

                Adult _ Active ->
                    Just adultMobility

                Adult _ InBurrow ->
                    Nothing

                Adult _ Brooding ->
                    Nothing

        -- Mは罠の餌にほとんど寄ってこない（`Crayfish.Build`）
        pulledBy cl =
            case cl of
                Adult Medium _ ->
                    plainField

                _ ->
                    luredField

        moving =
            Crayfish.allClasses
                |> List.filterMap (\cl -> mobility cl |> Maybe.map (\base -> ( cl, diffuse (pulledBy cl) base (WaterMap.map (.crayfish >> Crayfish.get cl) patches) )))
    in
    WaterMap.indexedMap
        (\c p ->
            { p | crayfish = List.foldl (\( cl, field ) cf -> Crayfish.set cl (WaterMap.get c field) cf) p.crayfish moving }
        )
        patches


{-| 1日分の罠。沈んでいる罠に、周りのザリガニが入る。戻り値は、残ったザリガニと、中身の増えた罠
-}
runTraps : (WaterCell -> Tile) -> (Tile -> Float) -> Float -> WaterDict Trap -> WaterMap Patch -> ( WaterMap Patch, WaterDict Trap )
runTraps tileOf activityOf dd traps patches =
    WaterDict.foldl
        (\wc trap ( ps, filled ) ->
            case Pond.footing dd (Pond.waterTile wc) of
                Exposed ->
                    ( ps, filled )

                Submerged depth ->
                    let
                        place =
                            { shore = (tileOf wc).shore, depth = depth }

                        -- 呼び込む範囲の水のあるマスから、置いたマスに近い順に捕る
                        fishAt cell ( ps1, inside ) =
                            if Pond.footing dd (Pond.waterTile cell) == Exposed then
                                ( ps1, inside )

                            else
                                let
                                    p =
                                        WaterMap.get cell ps1

                                    entered =
                                        Trap.fish (activityOf (Pond.waterTile wc)) place { inside = inside, here = p.crayfish } trap
                                in
                                ( WaterMap.set cell { p | crayfish = Crayfish.sub p.crayfish entered } ps1
                                , Crayfish.add inside entered
                                )

                        ( ps_, inside_ ) =
                            Trap.catchment (Trap.kind trap)
                                |> List.filterMap (\d -> Pond.offset d (Pond.cellOf wc) |> Maybe.andThen Pond.water)
                                |> List.foldl fishAt ( ps, Trap.holding trap )
                    in
                    ( ps_, WaterDict.insert wc (Trap.emptied trap |> Trap.fill inside_ |> Trap.logged trap) filled )
        )
        ( patches, traps )
        traps


{-| 囲いの中のザリガニを、網のすぐ外のマスへ均等に追い出す。
囲うときの追い出しと、まわりの巣穴から中へ散らばった稚ザリの分
-}
keepOut : Site -> List WaterCell -> WaterMap Patch -> WaterMap Patch
keepOut site fence patches =
    let
        outside =
            Pond.waterCells site |> List.filter (\c -> not (List.member c fence) && List.any (\n -> List.member n fence) (Pond.neighbors c))

        inside =
            List.foldl (\c acc -> Crayfish.add (WaterMap.get c patches).crayfish acc) Crayfish.empty fence

        share =
            Crayfish.scale (1 / toFloat (max 1 (List.length outside))) inside
    in
    if List.isEmpty fence || List.isEmpty outside then
        patches

    else
        patches
            |> (\ps -> List.foldl (\c -> WaterMap.update c (\p -> { p | crayfish = Crayfish.empty })) ps fence)
            |> (\ps -> List.foldl (\c -> WaterMap.update c (\p -> { p | crayfish = Crayfish.add share p.crayfish })) ps outside)


{-| 捕れる見こみ（期待値）から、何匹捕れるかと、その大きさをくじで決める。捕れる数はいつも整数で、
手掴みなら、1匹を捕まえるか、逃げられるか
-}
landing : Crayfish.Census -> Random.Generator (List Class)
landing expected =
    let
        x =
            Crayfish.total expected

        sure =
            floor x
    in
    case List.map (\cl -> ( Crayfish.get cl expected, cl )) Crayfish.allClasses |> List.filter (Tuple.first >> (<) 0) of
        first :: rest ->
            Random.float 0 1
                |> Random.andThen
                    (\u ->
                        Random.list
                            (if u < x - toFloat sure then
                                sure + 1

                             else
                                sure
                            )
                            (Random.weighted first rest)
                    )

        [] ->
            Random.constant []


{-| その大きさの個体を1匹、池から取り除く。マスごとの数は期待値（小数）なので、
そのマスで1匹に足りない分は、池じゅうの同じ大きさのものから、あるだけ引く
-}
takeOne : WaterCell -> Class -> ( WaterMap Patch, Crayfish.Census ) -> ( WaterMap Patch, Crayfish.Census )
takeOne cell cl ( patches, got ) =
    let
        here =
            Crayfish.get cl (WaterMap.get cell patches).crayfish

        elsewhere =
            max 0 (WaterMap.sum (.crayfish >> Crayfish.get cl) patches - here)

        near =
            min 1 here

        far =
            min (1 - near) elsewhere

        without p =
            { p | crayfish = Crayfish.update cl (\v -> max 0 (v - near)) p.crayfish }

        thinned =
            if far > 0 then
                WaterMap.map (\p -> { p | crayfish = Crayfish.update cl ((*) (1 - far / elsewhere)) p.crayfish }) patches
                    |> WaterMap.update cell (\p -> { p | crayfish = Crayfish.set cl here p.crayfish })

            else
                patches
    in
    ( WaterMap.update cell without thinned
    , Crayfish.update cl ((+) 1) got
    )


{-| 見つけた個体を1匹ずつ捕る（飽和型）。1回に捕れる数は `cap` で頭打ちになり、
警戒（`catchability`）は上限の後にかける（多いマスでも2回目から確実に減る）。
区分ごとには、見つかる数の比で配分する
-}
pick : Float -> Float -> Crayfish.Census -> Crayfish.Census
pick cap catchability found =
    let
        x =
            Crayfish.total found
    in
    if x <= 0 then
        Crayfish.empty

    else
        Crayfish.scale (cap / (cap + x) * catchability) found

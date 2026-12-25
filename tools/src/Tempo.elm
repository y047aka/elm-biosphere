port module Tempo exposing (main)

{-| 「回復で育つ」インクリメンタル型の試作：収入と買い物のテンポを測る（ゲーム本体には入っていない）。

いまの池のシミュレーションの上に「応援」（お金の代わり）を重ねる。
レベルアップのカードは出さず、同じ効果を応援で買う。

    node tools/run-tempo.js

応援の収入：

  - 捕獲：捕った（干上がって死んだ）ザリガニ1匹につき `perCatch`
  - 回復：毎日、在来種・水草・水の澄み具合が始めの状態からどれだけ戻ったかに応じて `perDay` まで
  - 節目：在来種・水草が目標の1/4・半分・全部に初めて届いたときに `milestone`

-}

import Domain.Calendar as Calendar
import Domain.Crayfish as Crayfish
import Domain.Management as M exposing (Command(..))
import Domain.Natives as Natives exposing (Native(..))
import Domain.Pond as Pond exposing (WaterCell)
import Domain.Progress as Progress
import Domain.Trap as Trap
import Domain.Water as Water
import Domain.WaterDict as WaterDict
import Domain.WaterMap as WaterMap
import Domain.World as World exposing (World)
import Random


port tempoOut : { runs : List Day, buys : List Buy } -> Cmd msg


type alias Config =
    { seed : Int
    , days : Int
    , clicks : Int -- 1回の操作日に池を探る回数
    , every : Int -- 何日ごとに操作するか
    , perCatch : Float
    , perDay : Float
    , clarity : Float -- 回復の収入のうち、水の澄み具合の重み（在来種・水草は1ずつ）
    , milestone : Float
    , cost : Float -- 値段の倍率
    , saving : Bool -- True：効く物を狙って貯める、False：安い物から買う
    , aids : List String -- 売る「回復を手伝う品」（`aidId`）
    , gift : List String -- `giftDay` 日目に無料で1つずつ渡す品（効果だけを見る実験用）
    , giftDay : Int
    , farm : Float -- 成体が当初のこの割合を下回ったら捕るのをやめる（0ならやめない）
    }


type alias Day =
    { day : Int, caught : Float, recovery : Float, bonus : Float, wallet : Float, adults : Float, total : Float, choices : Int, goals : List Float, insects : List Float, fenced : Float }


{-| 売る品：いまのカードと同じ効果の品と、観察の看板（応援を集める力だけを上げる、試作の品）
-}
type Ware
    = Card M.Boon
    | Help Aid


{-| 回復を手伝う品（どれも試作。根拠は docs/design/recovery-aids.md）
-}
type Aid
    = Sign -- 観察の看板：回復の収入が＋20%
    | Fence -- 水草の囲い：浅場4マスにザリガニが入れないネット
    | Planting -- 水草の植え付け：囲いがあれば囲いの中、なければ浅場の4マスに植える
    | Tub -- 避難ビオトープ：池のそばの容器。トンボ・ミズカマキリが増える
    | Bank -- なだらかな土の岸：飛んできたゲンゴロウが定着しやすい（岸の土の中で蛹になるため）
    | Levee -- 浅場の小さな堤：池干しでも浅場の一部に水が残る


allAids : List Aid
allAids =
    [ Sign, Fence, Planting, Tub, Bank, Levee ]


type alias AidSpec =
    { id : String, name : String, base : Float, growth : Float, max : Int }


aidSpec : Aid -> AidSpec
aidSpec aid =
    case aid of
        Sign ->
            { id = "sign", name = "観察の看板", base = 60, growth = 1.5, max = 5 }

        Fence ->
            { id = "fence", name = "水草の囲い", base = 60, growth = 1.7, max = 5 }

        Planting ->
            { id = "plant", name = "水草の植え付け", base = 40, growth = 1.7, max = 5 }

        Tub ->
            { id = "tub", name = "避難ビオトープ", base = 80, growth = 1.8, max = 4 }

        Bank ->
            { id = "bank", name = "なだらかな土の岸", base = 150, growth = 2, max = 3 }

        Levee ->
            { id = "levee", name = "浅場の小さな堤", base = 300, growth = 1, max = 1 }


type alias Buy =
    { day : Int, item : String, cost : Float }


type alias Game =
    { world : World
    , wallet : Float
    , bought : List String
    , fenced : List WaterCell
    , reached : List ( Int, Int )
    , days : List Day
    , buys : List Buy
    }


main : Program Config () ()
main =
    Platform.worker
        { init = \c -> ( (), tempoOut (run c) )
        , update = \_ m -> ( m, Cmd.none )
        , subscriptions = \_ -> Sub.none
        }


run : Config -> { runs : List Day, buys : List Buy }
run c =
    let
        w =
            World.init c.seed

        -- カードは出さない
        start =
            { world = { w | claimed = 9999, offer = Nothing }, wallet = 0, bought = [], fenced = [], reached = [], days = [], buys = [] }

        -- 始めの状態で、もう届いている節目は数えない
        end =
            loop c w c.days { start | reached = steps (goals w w) }
    in
    { runs = List.reverse end.days, buys = List.reverse end.buys }


loop : Config -> World -> Int -> Game -> Game
loop c origin n g =
    if n <= 0 then
        g

    else
        loop c origin (n - 1) (oneDay c origin g)


oneDay : Config -> World -> Game -> Game
oneDay c origin g0 =
    let
        g =
            shop c
                (if Calendar.daysElapsed g0.world.date == c.giftDay then
                    allAids |> List.filter (\a -> List.member (aidSpec a).id c.gift) |> List.foldl place g0

                 else
                    g0
                )

        before =
            g.world

        after =
            before |> play c |> World.step |> Tuple.first |> decide |> help g

        -- 最初の囲いの場所（囲いがなくても同じ4マスを記録して比べる）
        plot =
            List.take 4 shallowPlots

        caught =
            c.perCatch * max 0 (removed after - removed before)

        progress =
            goals origin after

        clear =
            clamp 0 1 ((World.transparency after - 60) / 60)

        recovery =
            (1 + 0.2 * toFloat (countOf (aidSpec Sign).name g)) * c.perDay * (List.sum progress + c.clarity * clear) / (toFloat (List.length progress) + c.clarity)

        fresh =
            steps progress |> List.filter (\s -> not (List.member s g.reached))

        bonus =
            c.milestone * toFloat (List.sum (List.map Tuple.second fresh))

        totals =
            World.crayfishTotals after

        wallet =
            g.wallet + caught + recovery + bonus

        day =
            { day = Calendar.daysElapsed after.date
            , caught = caught
            , recovery = recovery
            , bonus = bonus
            , wallet = wallet
            , adults = totals.adults
            , total = totals.total
            , choices = List.length (shelf c { g | world = after })
            , goals = progress
            , insects = List.map (\n -> Natives.get n after.natives) [ DivingBeetle, WaterScorpion, Dragonfly ]
            , fenced = List.sum (List.map (\i -> (World.patchAt i after).plant) plot) / 4
            }
    in
    { g | world = after, wallet = wallet, reached = fresh ++ g.reached, days = day :: g.days }


removed : World -> Float
removed w =
    World.totalCaught w + w.stranded


{-| 水草と在来種の戻り具合（始めの状態で0、目標で1。目標を超えても1まで）
-}
goals : World -> World -> List Float
goals origin w =
    let
        part from to now =
            clamp 0 1 ((now - from) / max 0.0001 (to - from))
    in
    part (World.plantCover origin) 0.35 (World.plantCover w)
        :: List.map
            (\n -> part (Natives.get n origin.natives) (Natives.target n) (Natives.get n w.natives))
            Natives.all


{-| 届いた節目：（何番目の目標か、1＝1/4・2＝半分・3＝全部）
-}
steps : List Float -> List ( Int, Int )
steps progress =
    progress
        |> List.indexedMap
            (\i p ->
                [ ( 1, 0.25 ), ( 2, 0.5 ), ( 3, 0.999 ) ]
                    |> List.filter (\( _, at ) -> p >= at)
                    |> List.map (\( k, _ ) -> ( i, k ))
            )
        |> List.concat


decide : World -> World
decide w =
    case w.plan of
        Just World.KaiboriPlan ->
            try (DecideKaibori True) w

        Nothing ->
            w



-- 買い物


{-| 買える品と値段・買う順。コイの放流は含めない（害があるので、テンポの計算に混ぜない）
-}
shelf : Config -> Game -> List { ware : Ware, name : String, cost : Float, rank : Float }
shelf c g =
    let
        slow =
            Maybe.withDefault 0 (World.loopDays g.world) > 2.5

        item ware name base growth rank =
            { ware = ware
            , name = name
            , cost = c.cost * base * growth ^ toFloat (countOf name g)
            , rank = rank
            }

        priced boon =
            item (Card boon) (M.boonLabel boon)

        few =
            World.currentPhase g.world == Progress.LowDensity || World.currentPhase g.world == Progress.Eradicated

        aids =
            allAids
                |> List.map (\a -> ( a, aidSpec a ))
                |> List.filter (\( _, spec ) -> List.member spec.id c.aids && countOf spec.name g < spec.max)
                |> List.map (\( a, spec ) -> item (Help a) spec.name spec.base spec.growth 5.5)
    in
    (World.eligibleBoons g.world
        |> List.filterMap
            (\boon ->
                case boon of
                    M.ToolCard M.Sharpen ->
                        Just (priced boon 15 2 6)

                    M.ToolCard (M.Evolve M.ToDipNet) ->
                        Just (priced boon 40 1 9)

                    M.ToolCard (M.Evolve M.AddSpade) ->
                        Just (priced boon 120 1 5)

                    M.TrapCard M.MoreTraps ->
                        Just (priced boon 60 1.35 (if slow then 3 else 8))

                    -- 回復を手伝う品があるときは、捕る相手がほとんどいない低密度では棚から下げる
                    M.TrapCard M.Conversion ->
                        if few && not (List.isEmpty c.aids) then
                            Nothing

                        else
                            Just (priced boon 150 1.35 7)

                    M.TrapCard (M.GearUp _) ->
                        Just (priced boon 80 1.7 4)

                    M.CrewCard ->
                        Just (priced boon 50 1.4 8.5)

                    M.EventCard M.DerbyNow ->
                        Just (priced boon 40 1.5 2)

                    _ ->
                        Nothing
            )
    )
        ++ aids


countOf : String -> Game -> Int
countOf name g =
    List.length (List.filter ((==) name) g.bought)


deliver : Ware -> Game -> Maybe Game
deliver ware g =
    case ware of
        Card boon ->
            let
                w =
                    g.world
            in
            World.apply (ChooseBoon 0) { w | offer = Just [ boon ] }
                |> Result.toMaybe
                |> Maybe.map (\( w_, _ ) -> { g | world = { w_ | claimed = 9999 }, bought = M.boonLabel boon :: g.bought })

        Help aid ->
            Just (place aid g)


{-| 囲い・植え付けに使う浅場のマス（近いマスが続くように並べる）
-}
shallowPlots : List WaterCell
shallowPlots =
    Pond.waterCells
        |> List.filter (\i -> (Pond.waterTile i).baseDepth < 0.6)
        |> List.sortBy (\i -> ( (Pond.waterTile i).x // 3, (Pond.waterTile i).y ))


place : Aid -> Game -> Game
place aid g =
    let
        done =
            { g | bought = (aidSpec aid).name :: g.bought }

        w =
            g.world

        shallows =
            List.filter (\i -> not (List.member i g.fenced)) shallowPlots
    in
    case aid of
        Fence ->
            { done | fenced = g.fenced ++ List.take 4 shallows }

        Planting ->
            let
                bare i =
                    (World.patchAt i w).plant < 0.5

                spots =
                    List.take 4 (List.filter bare g.fenced ++ List.filter bare shallows)

                plant i =
                    WaterMap.update i (\p -> { p | plant = min (Pond.plantCeiling (Pond.waterTile i)) (p.plant + 0.25) })
            in
            { done | world = { w | patches = List.foldl plant w.patches spots } }

        _ ->
            done



-- 回復を手伝う品の、毎日の効き目（`before` はその日の始め、`w` は1日進めたあと）


help : Game -> World -> World
help before w =
    w |> guard before |> shelter before


{-| 囲い：入り込んだザリガニを外へ出し、水草は食害なしの分だけ育つ
-}
guard : Game -> World -> World
guard before w =
    let
        dd =
            World.drawdownNow w

        warmth =
            clamp 0 1 ((World.waterTemperature w - 12) / 10)

        outside i =
            Pond.neighbors i |> List.filter (\n -> not (List.member n before.fenced))

        push i patches =
            case ( Pond.footing dd (Pond.waterTile i), outside i ) of
                ( Pond.Submerged _, first :: rest ) ->
                    let
                        inside =
                            (WaterMap.get i patches).crayfish

                        share =
                            Crayfish.map (\_ v -> v / toFloat (1 + List.length rest)) inside
                    in
                    List.foldl
                        (\n -> WaterMap.update n (\p -> { p | crayfish = Crayfish.add p.crayfish share }))
                        (WaterMap.update i (\p -> { p | crayfish = Crayfish.empty }) patches)
                        (first :: rest)

                _ ->
                    patches

        grow i patches =
            case Pond.footing dd (Pond.waterTile i) of
                (Pond.Submerged _) as foot ->
                    let
                        v =
                            (World.patchAt i before.world).plant

                        ceiling =
                            Pond.plantCeiling (Pond.waterTile i)

                        dieBack =
                            if World.waterTemperature w < 10 then
                                0.003 * v

                            else
                                0

                        grown =
                            v + Water.light w.clarity foot * warmth * (0.035 * v * (1 - v / ceiling) + 0.0006 * ceiling) - dieBack
                    in
                    WaterMap.update i (\p -> { p | plant = clamp 0 ceiling (max p.plant grown) }) patches

                Pond.Exposed ->
                    patches
    in
    { w | patches = List.foldl (\i -> push i >> grow i) w.patches before.fenced }


{-| 避難ビオトープ・土の岸・堤：在来種への効き目（大きさはどれも仮定）
-}
shelter : Game -> World -> World
shelter before w =
    let
        n aid =
            toFloat (countOf (aidSpec aid).name before)

        doy =
            Calendar.dayOfYear w.date

        breeding =
            doy >= 130 && doy <= 230

        bump native f natives =
            Natives.set native (max 0 (f (Natives.get native natives))) natives

        when cond x =
            if cond then
                x

            else
                0

        beetles =
            Natives.get DivingBeetle w.natives

        -- 土の岸：水草が戻りザリガニが少ない池に来たゲンゴロウが、居つく割合が増える（1段ごとに1日0.8%で2匹）
        ( roll, seed ) =
            Random.step (Random.float 0 1) w.seed

        settlers =
            if breeding && beetles < 3 && World.plantCover w > 0.2 && World.crayfishDensity w < 1.5 && roll < 0.008 * n Bank then
                2

            else
                0

        -- 池干しの日（1日で大きく減った日）は、堤の中に残った分だけ減り方が半分になる
        spared native now =
            let
                was =
                    Natives.get native before.world.natives
            in
            if n Levee > 0 && World.drawdownNow w > 1 && now < 0.9 * was then
                (now + was) / 2

            else
                now
    in
    { w
        | seed = seed
        , natives =
            w.natives
                |> bump Dragonfly (\v -> spared Dragonfly v + when breeding (3 * n Tub))
                |> bump WaterScorpion (\v -> spared WaterScorpion v + when breeding (0.03 * n Tub))
                |> bump DivingBeetle (\v -> spared DivingBeetle v + when breeding (0.005 * n Bank * beetles * (1 - beetles / 60)) + settlers)
                |> bump Snail (spared Snail)
    }


shop : Config -> Game -> Game
shop c g =
    let
        order item =
            if c.saving then
                negate item.rank

            else
                item.cost
    in
    case shelf c g |> List.sortBy order |> List.head of
        Just item ->
            if item.cost <= g.wallet then
                case deliver item.ware g of
                    Just g_ ->
                        shop c
                            { g_
                                | wallet = g.wallet - item.cost
                                , buys = { day = Calendar.daysElapsed g.world.date, item = item.name, cost = item.cost } :: g.buys
                            }

                    Nothing ->
                        g

            else
                g

        Nothing ->
            g


-- 操作（ヘッドレスの総合の戦略と同じ探り方で、回数だけ変える）


play : Config -> World -> World
play c w =
    let
        day =
            Calendar.daysElapsed w.date

        resting =
            (World.crayfishTotals w).adults < c.farm * w.initialAdults
    in
    if resting then
        -- ザリガニを残して捕獲の収入を続ける遊び方：罠も外す
        WaterDict.toList w.traps |> List.foldl (\( i, _ ) -> try (RemoveTrap i)) w

    else if modBy c.every day == 0 then
        w |> placeSpares |> search c.clicks day |> tend

    else
        w


placeSpares : World -> World
placeSpares w =
    List.foldl (\_ -> try PlaceSpare) w (List.range 1 (World.spareTraps w))


search : Int -> Int -> World -> World
search n day w =
    let
        spots =
            Pond.waterCells |> List.filter (\i -> (Pond.waterTile i).baseDepth < 0.5)

        spot k =
            List.drop (modBy (max 1 (List.length spots)) (day * 7 + k * 13)) spots
                |> List.head
                |> Maybe.withDefault Pond.anyWaterCell
    in
    List.foldl (\k -> try (Gather (spot k))) w (List.range 0 (n - 1))


tend : World -> World
tend w =
    WaterDict.toList w.traps
        |> List.filter (\( _, t ) -> Trap.soakDays t >= 2)
        |> List.sortBy (\( _, t ) -> negate (Trap.count t))
        |> List.take 2
        |> List.foldl (\( i, _ ) -> try (HaulTrap i)) w


try : Command -> World -> World
try cmd w =
    World.apply cmd w |> Result.map Tuple.first |> Result.withDefault w

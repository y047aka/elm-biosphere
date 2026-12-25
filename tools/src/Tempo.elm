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
import Domain.Management as M exposing (Command(..))
import Domain.Natives as Natives
import Domain.Pond as Pond
import Domain.Trap as Trap
import Domain.WaterDict as WaterDict
import Domain.World as World exposing (World)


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
    , signs : Bool -- 「観察の看板」（回復の収入が1枚ごとに＋20%）も売る
    , farm : Float -- 成体が当初のこの割合を下回ったら捕るのをやめる（0ならやめない）
    }


type alias Day =
    { day : Int, caught : Float, recovery : Float, bonus : Float, wallet : Float, adults : Float, total : Float, choices : Int, goals : List Float }


{-| 売る品：いまのカードと同じ効果の品と、観察の看板（応援を集める力だけを上げる、試作の品）
-}
type Ware
    = Card M.Boon
    | Sign


type alias Buy =
    { day : Int, item : String, cost : Float }


type alias Game =
    { world : World
    , wallet : Float
    , bought : List String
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
            { world = { w | claimed = 9999, offer = Nothing }, wallet = 0, bought = [], reached = [], days = [], buys = [] }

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
            shop c g0

        before =
            g.world

        after =
            before |> play c |> World.step |> Tuple.first |> decide

        caught =
            c.perCatch * max 0 (removed after - removed before)

        progress =
            goals origin after

        clear =
            clamp 0 1 ((World.transparency after - 60) / 60)

        recovery =
            (1 + 0.2 * toFloat (countOf signName g)) * c.perDay * (List.sum progress + c.clarity * clear) / (toFloat (List.length progress) + c.clarity)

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

        signs =
            if c.signs then
                [ item Sign signName 60 1.35 7.5 ]

            else
                []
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

                    M.TrapCard M.Conversion ->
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
        ++ signs


signName : String
signName =
    "観察の看板"


countOf : String -> Game -> Int
countOf name g =
    List.length (List.filter ((==) name) g.bought)


deliver : Ware -> World -> Maybe World
deliver ware w =
    case ware of
        Card boon ->
            World.apply (ChooseBoon 0) { w | offer = Just [ boon ] }
                |> Result.toMaybe
                |> Maybe.map (\( w_, _ ) -> { w_ | claimed = 9999 })

        Sign ->
            Just w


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
                case deliver item.ware g.world of
                    Just w ->
                        shop c
                            { g
                                | world = w
                                , wallet = g.wallet - item.cost
                                , bought = item.name :: g.bought
                                , buys = { day = Calendar.daysElapsed w.date, item = item.name, cost = item.cost } :: g.buys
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

port module Tempo exposing (main)

{-| 応援の収入と買い物のテンポを測る。ゲーム本体の応援・棚・値段をそのまま使い、自動プレイヤーに遊ばせる。

    tools/build-tempo.sh && node tools/run-tempo.js

-}

import Domain.Calendar as Calendar
import Domain.Command exposing (Command(..))
import Domain.Natives as Natives exposing (Native(..))
import Domain.Pond as Pond
import Domain.Shop as Shop exposing (Goods(..), Ware(..))
import Domain.Trap as Trap
import Domain.WaterDict as WaterDict
import Domain.World as World exposing (World)
import Shopper exposing (try)


port tempoOut : { runs : List Day, buys : List Purchase } -> Cmd msg


type alias Config =
    { seed : Int
    , days : Int
    , clicks : Int -- 1日に池を探る回数
    , aids : Bool -- 回復を手伝う品を買うか
    , farm : Float -- 成体が当初のこの割合を下回ったら捕るのをやめる（0ならやめない）
    }


type alias Day =
    { day : Int
    , income : Float -- この日に集まった応援
    , daily : Float -- そのうち、池の回復からの分
    , support : Float
    , adults : Float
    , total : Float
    , recovery : Float
    , goals : List Float
    , insects : List Float
    }


type alias Purchase =
    { day : Int, item : String, cost : Float }


type alias Game =
    { world : World, days : List Day, buys : List Purchase }


main : Program Config () ()
main =
    Platform.worker
        { init = \c -> ( (), tempoOut (run c) )
        , update = \_ m -> ( m, Cmd.none )
        , subscriptions = \_ -> Sub.none
        }


run : Config -> { runs : List Day, buys : List Purchase }
run c =
    let
        end =
            List.foldl (\_ -> oneDay c) { world = World.init c.seed, days = [], buys = [] } (List.range 1 c.days)
    in
    { runs = List.reverse end.days, buys = List.reverse end.buys }


oneDay : Config -> Game -> Game
oneDay c g =
    let
        today =
            Calendar.daysElapsed g.world.date

        wants ware =
            ware /= Goods Carp && (c.aids || Shop.kind ware /= Shop.Recovery || ware == Goods Sign)

        shopped =
            Shopper.shop wants g.world

        fresh =
            shopped.bought
                |> List.take (List.length shopped.bought - List.length g.world.bought)
                |> List.reverse

        ( _, purchases ) =
            List.foldl
                (\ware ( owned, acc ) ->
                    ( ware :: owned
                    , { day = today, item = Shop.label ware, cost = Shop.price ware (List.length (List.filter ((==) ware) owned)) } :: acc
                    )
                )
                ( g.world.bought, [] )
                fresh

        after =
            shopped |> play c |> World.step |> Tuple.first |> try (DecideKaibori True)

        totals =
            World.crayfishTotals after
    in
    { world = after
    , buys = purchases ++ g.buys
    , days =
        { day = Calendar.daysElapsed after.date
        , income = after.support - shopped.support
        , daily = World.dailySupport after
        , support = after.support
        , adults = totals.adults
        , total = totals.total
        , recovery = World.recovery after
        , goals = World.goals after |> List.map (\goal -> goal.current / goal.target)
        , insects = List.map (\n -> Natives.get n after.natives) [ DivingBeetle, WaterScorpion, Dragonfly ]
        }
            :: g.days
    }


{-| 浅場をあちこち探り、2日以上たまった罠を2個まで自分で引き上げる
-}
play : Config -> World -> World
play c w =
    if (World.crayfishTotals w).adults < c.farm * w.initialAdults then
        -- ザリガニを残して捕獲の応援を続けようとする遊び方：罠も外す
        WaterDict.toList w.traps |> List.foldl (\( i, _ ) -> try (RemoveTrap i)) w

    else
        List.foldl (\_ -> try PlaceSpare) w (List.range 1 (World.spareTraps w))
            |> search c.clicks (Calendar.daysElapsed w.date)
            |> tend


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

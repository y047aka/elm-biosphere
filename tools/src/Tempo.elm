port module Tempo exposing (main)

{-| 習得のテンポと池の戻り方を測る。ゲーム本体をそのまま使い、自動プレイヤーに遊ばせる。

    tools/build-tempo.sh && node tools/run-tempo.js

-}

import Domain.Calendar as Calendar
import Domain.Command exposing (Command(..))
import Domain.Management as M
import Domain.Natives as Natives exposing (Native(..))
import Domain.Pond as Pond
import Domain.Trap as Trap
import Domain.WaterDict as WaterDict
import Domain.Report as Report
import Domain.Trouble as Trouble
import Domain.World as World exposing (World)
import Domain.Skill as Skill
import Learner exposing (try)


port tempoOut : { runs : List Day } -> Cmd msg


type alias Config =
    { seed : Int
    , days : Int
    , clicks : Int -- 1日に池を探る回数
    , aids : Bool -- 水辺の枝（囲い・容器）を習得するか
    , order : String -- スキルの伸ばし方（Learner.order）
    , skip : String -- 習得しないスキルの名前（なければ空）
    , farm : Float -- 成体が当初のこの割合を下回ったら捕るのをやめる（0ならやめない）
    }


type alias Day =
    { day : Int
    , points : Int -- 得たスキルポイントの合計
    , learned : List String
    , report : List String -- この日に出た季節のレポートの、題と困りごと
    , volunteers : Int
    , plants : Float
    , clear : Float -- 透明度（cm）
    , carp : Int
    , adults : Float
    , total : Float
    , recovery : Float
    , goals : List Float
    , insects : List Float
    }


type alias Game =
    { world : World, days : List Day }


main : Program Config () ()
main =
    Platform.worker
        { init = \c -> ( (), tempoOut (run c) )
        , update = \_ m -> ( m, Cmd.none )
        , subscriptions = \_ -> Sub.none
        }


run : Config -> { runs : List Day }
run c =
    let
        end =
            List.foldl (\_ -> oneDay c) { world = World.init c.seed, days = [] } (List.range 1 c.days)
    in
    { runs = List.reverse end.days }


oneDay : Config -> Game -> Game
oneDay c g =
    let
        wanted s =
            Skill.label s /= c.skip && (c.aids || Skill.branch s /= Skill.Restoring)

        after =
            g.world |> Learner.learn (List.filter wanted (Learner.order c.order)) |> play c |> World.step |> Tuple.first |> try (DecideKaibori True)

        totals =
            World.crayfishTotals after
    in
    { world = after
    , days =
        { day = Calendar.daysElapsed after.date
        , points = World.pointsEarned after
        , learned = List.map Skill.label after.learned
        , report =
            if Calendar.isSeasonStart after.date then
                List.head after.reports
                    |> Maybe.map (\r -> Report.title r :: List.map Trouble.headline r.troubles)
                    |> Maybe.withDefault []

            else
                []
        , volunteers = after.crew.volunteers
        , plants = World.plantCover after
        , clear = World.transparency after
        , carp = after.carp
        , adults = totals.adults
        , total = totals.total
        , recovery = World.recovery after
        , goals = World.goals after |> List.map (\goal -> goal.current / goal.target)
        , insects = List.map (\n -> Natives.get n after.natives) [ DivingBeetle, WaterScorpion, Dragonfly ]
        }
            :: g.days
    }


{-| 浅場をあちこち探る
-}
play : Config -> World -> World
play c w =
    if (World.crayfishTotals w).adults < c.farm * w.initialAdults then
        -- ザリガニを残してポイントを集め続けようとする遊び方：探るのをやめる
        w

    else
        search c.clicks (Calendar.daysElapsed w.date) w


search : Int -> Int -> World -> World
search n day w0 =
    let
        -- 胴付長靴があれば、水に入って少し深い所まで探す
        limit =
            if World.footwear w0 == M.Waders then
                0.8

            else
                0.5

        spots =
            Pond.waterCells |> List.filter (\i -> (Pond.waterTile i).baseDepth < limit && not (World.insideFence i w0))

        spot k =
            List.drop (modBy (max 1 (List.length spots)) (day * 7 + k * 13)) spots
                |> List.head
                |> Maybe.withDefault Pond.anyWaterCell
    in
    List.foldl (\k -> try (Gather (spot k))) w0 (List.range 0 (n - 1))

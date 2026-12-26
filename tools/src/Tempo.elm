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
import Domain.Waterway as Waterway
import Domain.World as World exposing (World)
import Domain.Skill as Skill
import Learner exposing (try)


port tempoOut : { runs : List Day } -> Cmd msg


type alias Config =
    { seed : Int
    , terrace : Bool -- 棚田の小さな池か（でなければ谷池）
    , village : Bool -- 里の池か（terrace より優先）
    , upstream : Float -- 里の池：上の池に残っているザリガニの割合
    , posts : List Int -- 里の池：持ち場の人数。春〜夏の入口・集水ます、落水の入口・集水ます、秋〜春の入口・集水ます（残りは池の中）
    , days : Int
    , clicks : Int -- 1日に池を探る回数
    , aids : Bool -- 水辺の枝（囲い・容器）を習得するか
    , order : String -- スキルの伸ばし方（Learner.order）
    , skip : String -- 習得しないスキルの名前（なければ空）
    , carried : List String -- 前の池から持ってきたスキルの名前（古い順）
    , points : Int -- 持って始めるポイントの合計（carried に使った分も含む。負なら、その池から直接始めるとき）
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
    , quiet : Int -- 1匹も捕れない日の数
    , cleared : Bool -- 根絶したか（根絶を目標にする池では、確かめたか）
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
        site =
            if c.village then
                Pond.VillagePond

            else if c.terrace then
                Pond.TerracePond

            else
                Pond.ValleyPond

        kit =
            if c.points < 0 then
                Skill.starter site

            else
                { points = c.points, skills = List.reverse c.carried |> List.filterMap (\name -> List.filter (\s -> Skill.label s == name) (Skill.all site) |> List.head) }

        end =
            List.foldl (\_ -> oneDay c) { world = World.init site Calendar.start c.upstream kit c.seed, days = [] } (List.range 1 c.days)
    in
    { runs = List.reverse end.days }


oneDay : Config -> Game -> Game
oneDay c g =
    let
        wanted s =
            List.member s (Skill.all g.world.site) && Skill.label s /= c.skip && (c.aids || Skill.branch s /= Skill.Restoring)

        after =
            g.world |> station c |> Learner.learn (List.filter wanted (Learner.order c.order)) |> play c |> World.step |> Tuple.first |> try (DecideKaibori True)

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
        , quiet = after.quiet.days
        , cleared = World.eradicated after
        , insects = List.map (\n -> Natives.get n after.natives) [ DivingBeetle, WaterScorpion, Dragonfly ]
        }
            :: g.days
    }


{-| 里の池：持ち場の人数を合わせる（池の中は残りの全員）
-}
station : Config -> World -> World
station c w =
    let
        skip =
            case Waterway.season (Calendar.dayOfYear w.date) of
                Waterway.Irrigating ->
                    0

                Waterway.Draining ->
                    2

                Waterway.Low ->
                    4
    in
    case List.drop skip c.posts of
        inlet :: basin :: _ ->
            { w | posts = Waterway.at { inlet = inlet, basin = basin } }

        _ ->
            w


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
        spots =
            Pond.waterCells w0.site |> List.filter (\i -> (Pond.waterTile i).baseDepth < 0.5 && not (World.insideFence i w0))

        spot k =
            List.drop (modBy (max 1 (List.length spots)) (day * 7 + k * 13)) spots
                |> List.head
                |> Maybe.withDefault (Pond.anyWaterCell w0.site)
    in
    List.foldl (\k -> try (Gather (spot k))) w0 (List.range 0 (n - 1))

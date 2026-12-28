port module Linked exposing (main)

{-| 3つのステージを続けて自動プレイし、ザリガニが上ってくる3つ目の池の様子を測る。

    tools/build-linked.sh && node tools/run-linked.js

-}

import Domain.Calendar as Calendar
import Domain.Command exposing (Command(..))
import Domain.Pond as Pond exposing (Site(..))
import Domain.Skill as Skill
import Domain.Story exposing (Story(..))
import Domain.Waterway as Waterway
import Domain.World as World exposing (World)
import Learner exposing (try)


port linkedOut : { marks : List Mark, notes : List String } -> Cmd msg


type alias Config =
    { seed : Int
    , clicks : List Int -- ステージごとの、1日に池を探る回数
    , order : String
    , plan : String -- 3つ目のステージで、水路のザリガニをどれだけ捕るか（0〜100。パーセント）
    , days : Int -- 3つ目のステージを続ける日数の上限
    }


type alias Mark =
    { day : Int, pond : Pool, entered : Int }


type alias Pool =
    { adults : Float, total : Float, goals : List Float, settled : Bool }


main : Program Config () ()
main =
    Platform.worker { init = \c -> ( (), linkedOut (run c) ), update = \_ m -> ( m, Cmd.none ), subscriptions = \_ -> Sub.none }


pool : World -> Pool
pool w =
    { adults = (World.crayfishTotals w).adults
    , total = (World.crayfishTotals w).total
    , goals = World.goals w |> List.map (\g -> g.current / g.target)
    , settled = World.settled w
    }


mark : World -> Mark
mark w =
    { day = Calendar.daysElapsed w.date, pond = pool w, entered = Maybe.map Waterway.enteredSoFar w.waterway |> Maybe.withDefault 0 }


run : Config -> { marks : List Mark, notes : List String }
run c =
    let
        clicks n =
            List.drop n c.clicks |> List.head |> Maybe.withDefault 0

        act site n w =
            w |> Learner.learn (List.filter (\s -> List.member s (Skill.all site)) (Learner.order c.order)) |> search n

        -- 1つ目：根絶を確かめるか、3年まで
        first n w =
            if World.eradicated w || n >= 1095 then
                w

            else
                first (n + 1) (act TerracePond (clicks 0) w |> World.step |> Tuple.first)

        one =
            first 0 (World.init TerracePond Calendar.start { skills = [], points = 0 } c.seed)

        -- 2つ目：目標に届くか、5年まで
        second n v =
            if World.settled v || n >= 1826 then
                v

            else
                second (n + 1) (act ValleyPond (clicks 1) v |> World.step |> Tuple.first |> try (DecideKaibori True))

        two =
            second 0 (World.init ValleyPond (Calendar.nextSpring one.date) (World.kit one) (c.seed + 1))

        -- 水路のザリガニのうち、決めた割合だけを、上りきる直前にすくう
        guard w =
            Maybe.map Waterway.climbers w.waterway
                |> Maybe.withDefault []
                |> List.filter (\i -> i.at > 0.6 && modBy 100 (i.id * 37) < (String.toInt c.plan |> Maybe.withDefault 100))
                |> List.foldl (\i -> try (Scoop i.at)) w

        -- 3つ目
        third n w marks clears =
            if n >= c.days then
                ( marks, clears )

            else
                let
                    after =
                        act FringePond (clicks 2) w |> guard |> World.step |> Tuple.first |> try (DecideKaibori True)
                in
                third (n + 1)
                    after
                    (if modBy 60 n == 0 then
                        mark after :: marks

                     else
                        marks
                    )
                    (if World.settled after then
                        n :: clears

                     else
                        clears
                    )

        ( marks3, cleared ) =
            third 0 (World.init FringePond (Calendar.nextSpring two.date) (World.kit two) (c.seed + 2)) [] []
    in
    { marks = List.reverse marks3
    , notes =
        [ "1つ目を終えた日 " ++ String.fromInt (Calendar.daysElapsed one.date)
            ++ (if World.eradicated one then "（根絶）" else "（未達）")
        , "2つ目にかかった日 " ++ String.fromInt (Calendar.daysElapsed two.date - Calendar.daysElapsed (Calendar.nextSpring one.date))
            ++ (if World.settled two then "（達成）" else "（未達）")
        , "3つ目の目標に届いた日 " ++ (List.reverse cleared |> List.head |> Maybe.map String.fromInt |> Maybe.withDefault "なし") ++ "、届いていた日数 " ++ String.fromInt (List.length cleared)
        ]
    }


search : Int -> World -> World
search n w0 =
    let
        spots =
            Pond.waterCells w0.site |> List.filter (\i -> (Pond.waterTile i).baseDepth < 0.5 && not (World.insideFence i w0))

        spot k =
            List.drop (modBy (max 1 (List.length spots)) (Calendar.daysElapsed w0.date * 7 + k * 13)) spots
                |> List.head
                |> Maybe.withDefault (Pond.anyWaterCell w0.site)
    in
    List.foldl (\k -> try (Gather (spot k))) w0 (List.range 0 (n - 1))

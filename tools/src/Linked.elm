port module Linked exposing (main)

{-| 3つのステージを続けて自動プレイし、2つの池をつないだあとの様子を測る。

    tools/build-linked.sh && node tools/run-linked.js

-}

import Domain.Calendar as Calendar
import Domain.Command exposing (Command(..))
import Domain.Pond as Pond exposing (Site(..))
import Domain.Skill as Skill
import Domain.Story exposing (Story(..))
import Domain.Watershed as Watershed exposing (Focus(..))
import Domain.Waterway as Waterway
import Domain.World as World exposing (World)
import Learner exposing (try)


port linkedOut : { marks : List Mark, notes : List String } -> Cmd msg


type alias Config =
    { seed : Int
    , clicks : List Int -- ステージごとの、1日に池を探る回数
    , order : String
    , plan : String -- 3つ目のステージでの仲間の受け持ち（channel・valley・terrace・turns）
    , days : Int -- 3つ目のステージを続ける日数の上限
    }


type alias Mark =
    { day : Int, valley : Pool, terrace : Pool, entered : Int }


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


mark : World -> World -> Mark
mark valley terrace =
    { day = Calendar.daysElapsed valley.date, valley = pool valley, terrace = pool terrace, entered = Maybe.map Waterway.enteredSoFar terrace.waterway |> Maybe.withDefault 0 }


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
        second n ( v, t ) marks =
            if World.settled v || n >= 1826 then
                ( ( v, t ), marks )

            else
                let
                    stepped =
                        act ValleyPond (clicks 1) v |> World.step |> Tuple.first |> try (DecideKaibori True)

                    after =
                        Watershed.behind stepped t
                in
                second (n + 1)
                    after
                    (if modBy 60 n == 0 then
                        mark (Tuple.first after) (Tuple.second after) :: marks

                     else
                        marks
                    )

        ( ( valley, terrace ), marks2 ) =
            second 0 ( World.init ValleyPond (Calendar.nextSpring one.date) (World.kit one) (c.seed + 1), World.leave one ) []

        focusOf date =
            case c.plan of
                "channel" ->
                    Channel

                "valley" ->
                    Pond ValleyPond

                "terrace" ->
                    Pond TerracePond

                _ ->
                    case Calendar.season date of
                        Calendar.Summer ->
                            Channel

                        Calendar.Autumn ->
                            Channel

                        Calendar.Winter ->
                            Pond ValleyPond

                        Calendar.Spring ->
                            Pond TerracePond

        -- 3つ目：両方が目標に届くまで。探る池は1日ごとに替える
        third n ponds marks clears =
            if n >= c.days then
                ( ponds, marks, clears )

            else
                let
                    ready =
                        Watershed.assign (focusOf ponds.valley.date) ponds

                    acted =
                        if modBy 2 n == 0 then
                            Watershed.share { ready | valley = act ValleyPond (clicks 2) ready.valley }

                        else
                            Watershed.share { ready | terrace = act ValleyPond (clicks 2) ready.terrace }

                    ( stepped, _ ) =
                        Watershed.step acted

                    after =
                        { valley = try (DecideKaibori True) stepped.valley, terrace = try (DecideKaibori True) stepped.terrace }
                in
                third (n + 1)
                    after
                    (if modBy 60 n == 0 then
                        mark after.valley after.terrace :: marks

                     else
                        marks
                    )
                    (if Watershed.recovered after then
                        n :: clears

                     else
                        clears
                    )

        ( _, marks3, cleared ) =
            third 0 (Watershed.join { valley = valley, terrace = terrace }) [] []
    in
    { marks = List.reverse (marks3 ++ marks2)
    , notes =
        [ "1つ目を終えた日 " ++ String.fromInt (Calendar.daysElapsed one.date)
            ++ (if World.eradicated one then "（根絶）" else "（未達）")
        , "つないだ日 " ++ String.fromInt (Calendar.daysElapsed valley.date)
            ++ (if World.settled valley then "（回復）" else "（未達）")
        , "両方そろった日（つないでから） " ++ (List.reverse cleared |> List.head |> Maybe.map String.fromInt |> Maybe.withDefault "なし") ++ "、そろっていた日数 " ++ String.fromInt (List.length cleared)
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

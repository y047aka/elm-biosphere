port module Headless exposing (main)

{-| バランス調整用：画面なしで数年分をシミュレーションし、結果を出力する。

    node tools/run-headless.js

-}

import Dict
import Domain.Calendar as Calendar
import Domain.Management as M exposing (Command(..), Gear(..), TrapKind(..))
import Domain.Natives as Natives
import Domain.Pond as Pond
import Domain.Story as Story
import Domain.World as World exposing (World)


port output : String -> Cmd msg


type Strategy
    = DoNothing
    | HandsOnly
    | TrapsOnly
    | Integrated
    | CarpOnly
    | TrapsAndBurrows


pick : List Int -> List ( String, Strategy )
pick picks =
    if List.isEmpty picks then
        strategies

    else
        strategies |> List.indexedMap Tuple.pair |> List.filter (\( i, _ ) -> List.member i picks) |> List.map Tuple.second


strategies : List ( String, Strategy )
strategies =
    [ ( "何もしない", DoNothing )
    , ( "手づかみ・網のみ", HandsOnly )
    , ( "罠中心", TrapsOnly )
    , ( "総合(網+罠+釣り+かいぼり)", Integrated )
    , ( "コイ放流のみ", CarpOnly )
    , ( "かご罠＋人工巣穴トラップ", TrapsAndBurrows )
    ]


main : Program (List Int) () ()
main =
    Platform.worker
        { init = \picks -> ( (), output (String.join "\n" (List.map runStrategy (pick picks))) )
        , update = \_ m -> ( m, Cmd.none )
        , subscriptions = \_ -> Sub.none
        }


{-| 罠を置く候補：岸辺の浅場
-}
trapSpots : List Int
trapSpots =
    Pond.waterIndices
        |> List.filterMap Pond.tile
        |> List.filter (\t -> t.shore /= Pond.Offshore)
        |> List.map .index
        |> everyNth 3


everyNth : Int -> List a -> List a
everyNth n xs =
    xs |> List.indexedMap Tuple.pair |> List.filter (\( i, _ ) -> modBy n i == 0) |> List.map Tuple.second


shallowSpots : List Int
shallowSpots =
    Pond.waterIndices
        |> List.filterMap Pond.tile
        |> List.filter (\t -> t.baseDepth < 0.5)
        |> List.map .index


try : Command -> World -> World
try cmd w =
    case World.apply cmd w of
        Ok ( w_, _ ) ->
            w_

        Err _ ->
            w


act : Strategy -> World -> World
act strategy w =
    let
        day =
            Calendar.daysElapsed w.date

        spots =
            shallowSpots

        spotFor k =
            List.drop (modBy (max 1 (List.length spots)) (day * 7 + k * 13)) spots |> List.head |> Maybe.withDefault 0

        useLabor gear w0 =
            List.foldl (\k acc -> try (CatchAt gear (spotFor k)) acc) w0 (List.range 0 (w0.crew.labor - 1))

        bestGear =
            if M.unlocked (World.totalCaught w) Seine && modBy 2 (day // 7) == 0 then
                Seine

            else if M.unlocked (World.totalCaught w) DipNet then
                DipNet

            else
                Hands

        placeTraps kind w0 =
            List.foldl (\i acc -> try (PlaceTrap kind i) acc) w0 trapSpots
    in
    case strategy of
        DoNothing ->
            w

        CarpOnly ->
            if day == 1 then
                try ReleaseCarp (try ReleaseCarp w)

            else
                w

        HandsOnly ->
            if Calendar.isWeekStart w.date then
                useLabor bestGear w

            else
                w

        TrapsAndBurrows ->
            if Calendar.isWeekStart w.date then
                w
                    |> useLabor bestGear
                    |> (\w1 ->
                            if M.unlocked (World.totalCaught w1) BurrowTraps then
                                w1
                                    |> (\w2 -> List.foldl (\i acc -> try (RemoveTrap i) acc) w2 (everyNth 2 trapSpots))
                                    |> (\w2 -> List.foldl (\i acc -> try (PlaceTrap ArtificialBurrow i) acc) w2 (everyNth 2 trapSpots))
                                    |> placeTraps CageTrap

                            else
                                placeTraps CageTrap w1
                       )

            else
                w

        TrapsOnly ->
            if Calendar.isWeekStart w.date then
                w |> useLabor bestGear |> placeTraps CageTrap

            else
                w

        Integrated ->
            if Calendar.isWeekStart w.date then
                w
                    |> try StartKaibori
                    |> try HoldFishingDerby
                    |> placeTraps (if M.unlocked (World.totalCaught w) NettedAnagoTraps && modBy 2 day == 0 then NettedAnagoTrap else CageTrap)
                    |> (\w1 -> if w1.crew.labor > 2 then useLabor bestGear w1 else w1)

            else
                w


runStrategy : ( String, Strategy ) -> String
runStrategy ( name, strategy ) =
    let
        loop day ( w, log ) =
            if day > 365 * 5 then
                ( w, log )

            else
                let
                    ( w1, stories ) =
                        World.step (act strategy w)

                    storyLog =
                        stories
                            |> List.filter (\s -> case s of
                                    Story.YearEnded _ -> False
                                    _ -> True)
                            |> List.map (\s -> "    " ++ Calendar.format w1.date ++ " " ++ Story.title s)

                    line =
                        if modBy 91 day == 0 then
                            [ report w1 ]

                        else
                            []
                in
                loop (day + 1) ( w1, log ++ line ++ storyLog )

        ( _, lines ) =
            loop 1 ( World.init 1, [] )
    in
    "=== " ++ name ++ " ===\n" ++ String.join "\n" lines


report : World -> String
report w =
    let
        t =
            World.crayfishTotals w

        r x =
            String.fromInt (round x)

        nat =
            Natives.all |> List.map (\n -> Natives.label n ++ ":" ++ r (Natives.get n w.natives)) |> String.join " "
    in
    Calendar.format w.date
        ++ " 成体" ++ r t.adults ++ "(巣穴" ++ r t.burrowed ++ ") 稚" ++ r t.juveniles
        ++ " 草" ++ r (World.plantCover w * 100) ++ "% 捕" ++ r (World.totalCaught w)
        ++ " 人" ++ String.fromInt w.crew.volunteers ++ " 罠" ++ String.fromInt (Dict.size w.traps)
        ++ " コイ" ++ String.fromInt w.carp
        ++ "\n      " ++ nat

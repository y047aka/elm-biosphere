port module Headless exposing (main)

{-| バランス調整用：画面なしで数年分をシミュレーションし、結果を出力する。

    node tools/run-headless.js

-}

import Dict
import Domain.Calendar as Calendar
import Domain.Management as M exposing (Command(..), Method(..), Tool(..), TrapKind(..))
import Domain.Natives as Natives
import Domain.Pond as Pond exposing (WaterCell)
import Domain.Trap as Trap
import Domain.WaterDict as WaterDict
import Domain.Story as Story
import Domain.World as World exposing (World)


port output : String -> Cmd msg


type Strategy
    = DoNothing
    | HandsOnly
    | TrapsOnly
    | Integrated
    | IntegratedWeekly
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
    , ( "総合・週1回だけ操作", IntegratedWeekly )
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
trapSpots : List WaterCell
trapSpots =
    Pond.waterCells
        |> List.filter (\c -> (Pond.waterTile c).shore /= Pond.Offshore)
        |> everyNth 3


{-| 罠がまだ置かれていない候補地（置き直すと引き上げと同じになるので避ける）
-}
freeSpots : World -> List WaterCell
freeSpots w =
    List.filter (\c -> not (WaterDict.member c w.traps)) trapSpots


everyNth : Int -> List a -> List a
everyNth n xs =
    xs |> List.indexedMap Tuple.pair |> List.filter (\( i, _ ) -> modBy n i == 0) |> List.map Tuple.second


shallowSpots : List WaterCell
shallowSpots =
    Pond.waterCells
        |> List.filter (\c -> (Pond.waterTile c).baseDepth < 0.5)


try : Command -> World -> World
try cmd w =
    case World.apply cmd w of
        Ok ( w_, _ ) ->
            w_

        Err _ ->
            w


{-| 罠の見回り：見回りのチャージがあれば全部まとめて引き上げ、
なければ `days` 日以上引き上げていない罠を1個ずつ引き上げる
-}
tend : Int -> World -> World
tend days w0 =
    let
        w =
            try PatrolTraps w0
    in
    WaterDict.toList w.traps
        |> List.filter (\( _, tr ) -> Trap.soakDays tr >= days)
        |> List.foldl (\( c, _ ) acc -> try (HaulTrap c) acc) w


act : Strategy -> World -> World
act strategy w =
    let
        day =
            Calendar.daysElapsed w.date

        spots =
            shallowSpots

        spotFor k =
            List.drop (modBy (max 1 (List.length spots)) (day * 7 + k * 13)) spots |> List.head |> Maybe.withDefault Pond.anyWaterCell

        useGears =
            useGearsAt day

        daily f =
            f w

        weeklyOnly f =
            if Calendar.isWeekStart w.date then
                f w

            else
                w

        placeTraps kind w0 =
            List.foldl (\i acc -> try (PlaceTrap kind i) acc) w0 (freeSpots w0)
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
            daily useGears

        TrapsAndBurrows ->
            if Calendar.isWeekStart w.date then
                w
                    |> useGears
                    |> (\w1 ->
                            if M.unlocked (World.totalCaught w1) (SetTrap ArtificialBurrow) then
                                w1
                                    |> (\w2 ->
                                            List.foldl (\i acc -> try (PlaceTrap ArtificialBurrow i) acc)
                                                w2
                                                (everyNth 2 trapSpots |> List.filter (\i -> Maybe.map Trap.kind (WaterDict.get i w2.traps) /= Just ArtificialBurrow))
                                       )
                                    |> placeTraps CageTrap

                            else
                                placeTraps CageTrap w1
                       )

                    |> tend 2

            else
                w |> useGears |> tend 2

        TrapsOnly ->
            daily (useGears >> placeTraps CageTrap >> tend 2)

        Integrated ->
            daily (integrated day >> tend 2)

        IntegratedWeekly ->
            -- 週1回だけ：見回りで全部の罠を引き上げる（罠は7日間置きっぱなし）
            weeklyOnly (integrated day >> try PatrolTraps)


{-| チャージがある道具を、なくなるまで使う
-}
useGearsAt : Int -> World -> World
useGearsAt day w0 =
    let
        spots =
            shallowSpots

        spotFor k =
            List.drop (modBy (max 1 (List.length spots)) (day * 7 + k * 13)) spots |> List.head |> Maybe.withDefault Pond.anyWaterCell
    in
    List.foldl
        (\tool acc ->
            List.foldl (\k acc2 -> try (CatchAt tool (spotFor (k + M.unlockAt (Catch tool)))) acc2) acc (List.range 0 4)
        )
        w0
        [ Seine, DipNet, Hands ]


integrated : Int -> World -> World
integrated day w =
    w
        |> try StartKaibori
        |> try HoldFishingDerby
        |> (\w1 ->
                List.foldl
                    (\i acc ->
                        try
                            (PlaceTrap
                                (if M.unlocked (World.totalCaught acc) (SetTrap NettedAnagoTrap) && modBy 2 (Pond.waterTile i).seed == 0 then
                                    NettedAnagoTrap

                                 else
                                    CageTrap
                                )
                                i
                            )
                            acc
                    )
                    w1
                    (freeSpots w1)
           )
        |> useGearsAt day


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
        ++ " 草" ++ r (World.plantCover w * 100) ++ "% 透" ++ r (World.transparency w) ++ "cm 捕" ++ r (World.totalCaught w)
        ++ " 人" ++ String.fromInt w.crew.volunteers ++ " 罠" ++ String.fromInt (WaterDict.size w.traps)
        ++ " コイ" ++ String.fromInt w.carp
        ++ "\n      " ++ nat

port module Headless exposing (main)

{-| バランス調整用：画面なしで数年分をシミュレーションし、結果を出力する。

    node tools/run-headless.js

-}

import Domain.Calendar as Calendar
import Domain.Command exposing (Command(..))
import Domain.Crayfish as Crayfish
import Domain.Management as M
import Domain.Natives as Natives
import Domain.Pond as Pond exposing (WaterCell)
import Domain.Shop as Shop exposing (Goods(..), Kind(..), Ware(..))
import Domain.Trap as Trap
import Domain.WaterDict as WaterDict
import Domain.Story as Story
import Domain.World as World exposing (World)
import Domain.Skill as Skill exposing (Skill(..))
import Learner
import Shopper exposing (try)


port output : String -> Cmd msg


type Strategy
    = DoNothing
    | HandsOnly
    | TrapsOnly
    | Integrated
    | IntegratedWeekly
    | CarpOnly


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
    ]


main : Program { picks : List Int, seed : Int } () ()
main =
    Platform.worker
        { init = \{ picks, seed } -> ( (), output (String.join "\n" (List.map (runStrategy seed) (pick picks))) )
        , update = \_ m -> ( m, Cmd.none )
        , subscriptions = \_ -> Sub.none
        }


{-| スキルの伸ばし方
-}
skills : Strategy -> List Skill
skills strategy =
    case strategy of
        DoNothing ->
            []

        CarpOnly ->
            []

        HandsOnly ->
            [ QuickHands, DipNetting, SureHands, ReadingCover, BurrowDigging ]

        TrapsOnly ->
            [ CageTrapping, MoreCages, BetterCages, ManyCages, CageNetwork, TwinTrap ]

        _ ->
            Learner.order "mixed"


{-| 応援の使い道（戦略ごとに買う品物が違う）
-}
wants : Strategy -> Ware -> Bool
wants strategy ware =
    case strategy of
        DoNothing ->
            False

        CarpOnly ->
            False

        HandsOnly ->
            False

        TrapsOnly ->
            False

        _ ->
            ware /= Goods Carp


{-| 季節の節目：総合の戦略（毎日・週1回）は池干しをする。ほかの戦略はしない
-}
decidePlan : Strategy -> World -> World
decidePlan strategy w =
    case w.plan of
        Just World.KaiboriPlan ->
            let
                yes =
                    case strategy of
                        Integrated ->
                            True

                        IntegratedWeekly ->
                            True

                        _ ->
                            False
            in
            try (DecideKaibori yes) w

        Nothing ->
            w


{-| 巣穴掘り（シャベルがあるとき）：巣穴の個体（巣穴にこもった成体・抱卵メス）が多い浅場から、チャージがある分だけ掘る
-}
dig : World -> World
dig w =
    shallowSpots
        |> List.map (\c -> ( c, (World.patchAt c w).crayfish ))
        |> List.map (\( c, cf ) -> ( c, Crayfish.burrowed cf + Crayfish.brooding cf ))
        |> List.filter (\( _, n ) -> n >= 0.05)
        |> List.sortBy (Tuple.second >> negate)
        |> List.take 3
        |> List.foldl (\( c, _ ) acc -> try (Gather c) acc) w


shallowSpots : List WaterCell
shallowSpots =
    Pond.waterCells
        |> List.filter (\c -> (Pond.waterTile c).baseDepth < 0.5)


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

        TrapsOnly ->
            -- 罠が手に入るまでは手で探り、そのあとは罠だけ（網で探らず、巣穴も掘らない）
            if WaterDict.size w.traps == 0 then
                daily useGears

            else
                w

        Integrated ->
            daily (integrated day)

        IntegratedWeekly ->
            -- 週1回だけ操作する。罠は協力者が毎日回収する
            weeklyOnly (integrated day)


{-| 池を探る：1日10回
-}
useGearsAt : Int -> World -> World
useGearsAt day w0 =
    let
        spots =
            shallowSpots

        spotFor k =
            List.drop (modBy (max 1 (List.length spots)) (day * 7 + k * 13)) spots |> List.head |> Maybe.withDefault Pond.anyWaterCell
    in
    List.foldl (\k acc -> try (Gather (spotFor k)) acc) w0 (List.range 0 9)


integrated : Int -> World -> World
integrated day w =
    w
        |> useGearsAt day
        |> dig


runStrategy : Int -> ( String, Strategy ) -> String
runStrategy seed ( name, strategy ) =
    let
        loop day ( w, log ) =
            if day > 365 * 5 then
                ( w, log )

            else
                let
                    ( w1, stories ) =
                        World.step (Shopper.shop (wants strategy) (Learner.learn (skills strategy) (act strategy w)))
                            |> Tuple.mapFirst (decidePlan strategy)

                    storyLog =
                        stories
                            |> List.filter (\s -> case s of
                                    Story.SeasonEnded _ -> False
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
            loop 1 ( World.init seed, [] )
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
        ++ " 成体" ++ r t.adults ++ "(巣穴" ++ r t.burrowed ++ " 小" ++ r (Crayfish.adultsOf Crayfish.Smaller (World.crayfishCensus w)) ++ ") 稚" ++ r t.juveniles
        ++ " 草" ++ r (World.plantCover w * 100) ++ "% 透" ++ r (World.transparency w) ++ "cm 捕" ++ r (World.totalCaught w)
        ++ " 人" ++ String.fromInt w.crew.volunteers ++ " 罠" ++ String.fromInt (WaterDict.size w.traps) ++ "(連" ++ String.fromInt (World.trapsPlaced M.ContinuousTrap w) ++ ") 改" ++ gear (World.gear w) ++ " 掘" ++ String.fromInt (round w.caught.dig) ++ " 応援" ++ r w.support ++ " 囲" ++ String.fromInt (List.length w.fences) ++ " 戻" ++ r (100 * World.recovery w) ++ "% " ++ M.handIcon (World.hand w) ++ " 習得" ++ String.fromInt (List.length w.learned) ++ "/" ++ String.fromInt (List.length Skill.all)
        ++ " コイ" ++ String.fromInt w.carp
        ++ "\n      " ++ nat


gear : M.Gear -> String
gear g =
    case g of
        M.PlainGear ->
            "0"

        M.StrongBait ->
            "1"

        M.StrongBaitFineMesh ->
            "2"

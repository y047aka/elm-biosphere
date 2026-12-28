port module Headless exposing (main)

{-| バランス調整用：画面なしで数年分をシミュレーションし、結果を出力する。

    node tools/run-headless.js

-}

import Domain.Calendar as Calendar
import Domain.Command exposing (Command(..))
import Domain.Catches as Catches
import Domain.Crayfish as Crayfish
import Domain.Management as M
import Domain.Natives as Natives
import Domain.Pond as Pond exposing (WaterCell)
import Domain.Trap as Trap
import Domain.WaterDict as WaterDict
import Domain.Story as Story
import Domain.Water exposing (Winter(..))
import Domain.World as World exposing (World)
import Domain.Skill as Skill exposing (Skill(..))
import Learner exposing (try)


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
    , ( "手掴み・網のみ", HandsOnly )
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
            [ CarpRelease ]

        HandsOnly ->
            [ QuickHands, DipNetting, SkilledNetting, ReadingCover, BurrowDigging ]

        TrapsOnly ->
            [ CageTrapping, MoreCages, StrongerBait, FinerMesh, ManyCages, CageNetwork, TwinRooms ]

        _ ->
            Learner.order "mixed"


{-| 季節の節目：総合の戦略（毎日・週1回）は池干しをする。ほかの戦略はしない
-}
decidePlan : Strategy -> World -> World
decidePlan strategy w =
    case w.plan of
        Just World.WinterPlan ->
            case strategy of
                Integrated ->
                    Learner.winter w

                IntegratedWeekly ->
                    Learner.winter w

                _ ->
                    try (DecideWinter KeepWater) w

        Nothing ->
            w


{-| 巣穴掘り（シャベルがあるとき）：巣穴の個体（巣穴にこもった成体・抱卵メス）が多い浅場から、チャージがある分だけ掘る
-}
dig : World -> World
dig w =
    shallowSpots w
        |> List.map (\c -> ( c, (World.patchAt c w).crayfish ))
        |> List.map (\( c, cf ) -> ( c, Crayfish.burrowed cf + Crayfish.brooding cf ))
        |> List.filter (\( _, n ) -> n >= 0.05)
        |> List.sortBy (Tuple.second >> negate)
        |> List.take 3
        |> List.foldl (\( c, _ ) acc -> try (Gather c) acc) w


shallowSpots : World -> List WaterCell
shallowSpots w =
    Pond.waterCells w.site
        |> List.filter (\c -> (Pond.waterTile c).baseDepth < 0.5 && not (World.insideFence c w))


act : Strategy -> World -> World
act strategy w =
    let
        day =
            Calendar.daysElapsed w.date

        spots =
            shallowSpots w

        spotFor k =
            List.drop (modBy (max 1 (List.length spots)) (day * 7 + k * 13)) spots |> List.head |> Maybe.withDefault (Pond.anyWaterCell w.site)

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
            -- 放すのに要る1ポイント分だけ、手で探る
            if World.pointsEarned w == 0 then
                useGears w

            else
                w

        HandsOnly ->
            daily useGears

        TrapsOnly ->
            -- 罠が手に入るまでは手で探り、そのあとは罠だけ（網で探らず、巣穴も掘らない）
            if WaterDict.size w.traps == 0 then
                daily useGears

            else
                haulAll w

        Integrated ->
            daily (integrated day)

        IntegratedWeekly ->
            -- 週1回だけ操作する。罠も、「罠を任せる」を習得するまでは週1回の回収になる
            weeklyOnly (integrated day)


{-| 池を探る：1日10回
-}
useGearsAt : Int -> World -> World
useGearsAt day w0 =
    let
        spots =
            shallowSpots w0

        spotFor k =
            List.drop (modBy (max 1 (List.length spots)) (day * 7 + k * 13)) spots |> List.head |> Maybe.withDefault (Pond.anyWaterCell w0.site)
    in
    List.foldl (\k acc -> try (Gather (spotFor k)) acc) w0 (List.range 0 9)


integrated : Int -> World -> World
integrated day w =
    w
        |> haulAll
        |> useGearsAt day
        |> dig


{-| すべての罠を回収する
-}
haulAll : World -> World
haulAll =
    Learner.haul 99 >> Tuple.first


runStrategy : Int -> ( String, Strategy ) -> String
runStrategy seed ( name, strategy ) =
    let
        loop day ( w, log ) =
            if day > 365 * 5 then
                ( w, log )

            else
                let
                    ( w1, stories ) =
                        World.step (Learner.learn (skills strategy) (act strategy w))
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
            loop 1 ( World.init Pond.ValleyPond Calendar.start { skills = [], points = 12 } seed, [] )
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
        ++ " 成体" ++ r t.adults ++ "(巣穴" ++ r t.burrowed ++ " M" ++ r (Crayfish.adultsOf Crayfish.Medium (World.crayfishCensus w)) ++ ") 稚" ++ r t.immature
        ++ " 草" ++ r (World.plantCover w * 100) ++ "% 透" ++ r (World.transparency w) ++ "cm 捕" ++ r (World.totalCaught w)
        ++ " 人" ++ String.fromInt w.crew.volunteers ++ " 罠" ++ String.fromInt (WaterDict.size w.traps) ++ "(連" ++ String.fromInt (World.trapsPlaced M.ContinuousTrap w) ++ ") 改" ++ gear (World.gear w) ++ " 掘" ++ String.fromInt (round (Crayfish.total (Catches.got Catches.ByDigging w.caught))) ++ " 囲" ++ String.fromInt (List.length w.fence) ++ " 戻" ++ r (100 * World.recovery w) ++ "% " ++ M.handIcon (World.hand w) ++ " 習得" ++ String.fromInt (List.length w.learned) ++ "/" ++ String.fromInt (List.length (Skill.all w.site))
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

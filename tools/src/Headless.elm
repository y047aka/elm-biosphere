port module Headless exposing (main)

{-| バランス調整用：画面なしで数年分をシミュレーションし、結果を出力する。

    node tools/run-headless.js

-}

import Dict
import Domain.Calendar as Calendar
import Domain.Crayfish as Crayfish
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


{-| レベルアップのカードを、戦略ごとの好みで選ぶ（カードが出ている間くり返す）
-}
chooseCards : Strategy -> World -> World
chooseCards strategy w =
    case w.offer of
        Just cards ->
            let
                best =
                    cards
                        |> List.indexedMap (\i b -> ( preference strategy w b, i ))
                        |> List.maximum
                        |> Maybe.map Tuple.second
                        |> Maybe.withDefault 0
            in
            case World.apply (ChooseBoon best) w of
                Ok ( w_, _ ) ->
                    chooseCards strategy w_

                Err _ ->
                    w

        Nothing ->
            w


{-| カードの好み（大きいほど選ぶ）
-}
preference : Strategy -> World -> M.Boon -> Float
preference strategy w boon =
    let
        -- 罠を増やすと巡回が回りきれなくなりそうなら、先に協力者を増やす
        slow =
            Maybe.withDefault 0 (World.loopDays w) > 2.5
    in
    case ( strategy, boon ) of
        ( HandsOnly, M.ToolCard (M.NewTool M.ExtraDipNet) ) ->
            10

        ( HandsOnly, M.ToolCard (M.ToolLevel DipNet) ) ->
            8

        ( HandsOnly, M.ToolCard (M.ToolLevel Hands) ) ->
            6

        ( HandsOnly, M.CrewCard ) ->
            1

        ( HandsOnly, _ ) ->
            0

        ( TrapsOnly, M.TrapCard M.MoreTraps ) ->
            if slow then 3 else 10

        ( TrapsOnly, M.CrewCard ) ->
            if slow then 9 else 4

        ( TrapsOnly, M.TrapCard (M.GearUp _) ) ->
            6

        ( TrapsOnly, M.ToolCard (M.NewTool M.ExtraSpade) ) ->
            7

        ( TrapsOnly, M.ToolCard (M.ToolLevel Spade) ) ->
            5

        ( TrapsOnly, M.ToolCard (M.NewTool M.ExtraDipNet) ) ->
            5

        ( TrapsOnly, M.ToolCard (M.ToolLevel DipNet) ) ->
            3

        ( TrapsOnly, M.ToolCard (M.ToolLevel Hands) ) ->
            2

        ( TrapsOnly, _ ) ->
            0.5

        ( _, M.EventCard M.KaiboriTicket ) ->
            12

        ( _, M.TrapCard M.MoreTraps ) ->
            if slow then 3 else 10

        ( _, M.CrewCard ) ->
            if slow then 9 else 4

        ( _, M.TrapCard M.Conversion ) ->
            9

        ( _, M.EventCard M.DerbyNow ) ->
            8

        ( _, M.ToolCard (M.NewTool _) ) ->
            7

        ( _, M.TrapCard (M.GearUp _) ) ->
            6

        ( _, M.ToolCard (M.ToolLevel Spade) ) ->
            5

        ( _, M.ToolCard (M.ToolLevel DipNet) ) ->
            4

        ( _, M.ToolCard (M.ToolLevel Hands) ) ->
            2

        ( _, M.EventCard M.CarpStocking ) ->
            0.2

        ( _, M.Rest ) ->
            0


{-| 改造券があれば、置いてあるかご罠を連続捕獲装置に改造する
-}
convert : World -> World
convert w =
    WaterDict.toList w.traps
        |> List.filter (\( _, t ) -> Trap.kind t == CageTrap)
        |> List.foldl (\( c, _ ) acc -> try (UpgradeTrap c) acc) w


placeTraps : World -> World
placeTraps w =
    List.foldl (\i acc -> try (PlaceTrap i) acc) w (freeSpots w)


{-| 巣穴掘り：巣穴の個体（巣穴にこもった成体・抱卵メス）が多い浅場から、チャージがある分だけ掘る
-}
dig : World -> World
dig w =
    shallowSpots
        |> List.map (\c -> ( c, (World.patchAt c w).crayfish ))
        |> List.map (\( c, cf ) -> ( c, Crayfish.burrowed cf + Crayfish.brooding cf ))
        |> List.filter (\( _, n ) -> n >= 0.1)
        |> List.sortBy (Tuple.second >> negate)
        |> List.take 3
        |> List.foldl (\( c, _ ) acc -> try (CatchAt Spade c) acc) w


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


{-| 自分で罠を引き上げる（協力者の巡回の手伝い）：2日以上引き上げていない罠を、
中身の多い順に1日 `n` 個まで。罠の大半は協力者の巡回が引き上げる
-}
tend : Int -> World -> World
tend n w =
    WaterDict.toList w.traps
        |> List.filter (\( _, tr ) -> Trap.soakDays tr >= 2)
        |> List.sortBy (\( _, tr ) -> negate (Trap.count tr))
        |> List.take n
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
            daily (useGears >> placeTraps >> dig >> tend 2)

        Integrated ->
            daily (integrated day >> tend 2)

        IntegratedWeekly ->
            -- 週1回だけ操作する。罠は協力者の巡回だけが引き上げる
            weeklyOnly (integrated day)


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
        [ DipNet, Hands ]


integrated : Int -> World -> World
integrated day w =
    w
        |> try StartKaibori
        |> placeTraps
        |> convert
        |> useGearsAt day
        |> dig


runStrategy : ( String, Strategy ) -> String
runStrategy ( name, strategy ) =
    let
        loop day ( w, log ) =
            if day > 365 * 5 then
                ( w, log )

            else
                let
                    ( w1, stories ) =
                        World.step (chooseCards strategy (act strategy w))
                            |> Tuple.mapFirst (chooseCards strategy)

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
        ++ " 人" ++ String.fromInt w.crew.volunteers ++ " 罠" ++ String.fromInt (WaterDict.size w.traps) ++ "(連" ++ String.fromInt w.owned.continuous ++ ") 改" ++ String.fromInt w.gear.bait ++ "/" ++ String.fromInt w.gear.cage ++ " 掘" ++ String.fromInt (round w.caught.dig) ++ " Lv" ++ String.fromInt (World.level w) ++ " 道具" ++ (w.tools |> List.map (\( _, lv ) -> String.fromInt lv) |> String.join "/")
        ++ " 1周" ++ (World.loopDays w |> Maybe.map (\d -> String.fromFloat (toFloat (round (d * 10)) / 10) ++ "日") |> Maybe.withDefault "-")
        ++ " コイ" ++ String.fromInt w.carp
        ++ "\n      " ++ nat

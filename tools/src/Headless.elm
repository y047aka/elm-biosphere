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


{-| かご罠を、候補地の数まで、買えるだけ買い足す
-}
buyTraps : World -> World
buyTraps w =
    if w.owned.cage + w.owned.continuous >= List.length trapSpots then
        w

    else
        case World.apply BuyTrap w of
            Ok ( w_, _ ) ->
                buyTraps w_

            Err _ ->
                w


{-| 失敗するまで同じ操作をくり返す
-}
repeat : Command -> World -> World
repeat cmd w =
    case World.apply cmd w of
        Ok ( w_, _ ) ->
            repeat cmd w_

        Err _ ->
            w


{-| 巡回が1周 `days` 日より長くかかるあいだ、協力者を招く
-}
inviteWhileSlow : Float -> World -> World
inviteWhileSlow days w =
    if Maybe.withDefault 0 (World.loopDays w) > days then
        case World.apply InviteVolunteer w of
            Ok ( w_, _ ) ->
                inviteWhileSlow days w_

            Err _ ->
                w

    else
        w


{-| 捕獲数の使いみち：巡回が回りきれなければ協力者を招き、罠を買い、
（`continuous` なら）かご罠を連続捕獲装置に改造し、道具を改良する
-}
spend : Bool -> World -> World
spend continuous w =
    w
        |> inviteWhileSlow 3
        |> buyTraps
        |> (\w1 ->
                if continuous then
                    WaterDict.toList w1.traps
                        |> List.filter (\( _, t ) -> Trap.kind t == CageTrap)
                        |> List.foldl (\( c, _ ) acc -> try (UpgradeTrap c) acc) w1

                else
                    w1
           )
        |> repeat (BuyUpgrade M.BetterBait)
        |> repeat (BuyUpgrade M.BiggerCage)
        |> inviteWhileSlow 2


{-| 池干しがお店に並んでいて、今シーズンまだ行っていなければ、その費用を残しておく
-}
kaiboriReserve : World -> Int
kaiboriReserve w =
    if M.unlocked (World.totalCaught w) Kaibori && not (List.member (Calendar.gameYear w.date) w.kaiboriYears) then
        M.kaiboriPrice

    else
        0


{-| 手持ちのうち `reserve` 匹分を残して、`f` で使う
-}
keeping : Int -> (World -> World) -> World -> World
keeping reserve f w =
    let
        w_ =
            f { w | spent = w.spent + toFloat reserve }
    in
    { w_ | spent = w_.spent - toFloat reserve }


placeTraps : World -> World
placeTraps w =
    List.foldl (\i acc -> try (PlaceTrap i) acc) w (freeSpots w)


{-| 巣穴掘り：巣穴の個体（巣穴にこもった成体・抱卵メス）が多い浅場から、チャージがある分だけ掘る
-}
dig : World -> World
dig w0 =
    let
        w =
            try (BuyTool Spade) w0
    in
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
            daily (useGears >> spend False >> placeTraps >> dig >> tend 2)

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
        (try (BuyTool DipNet) w0)
        [ DipNet, Hands ]


integrated : Int -> World -> World
integrated day w =
    w
        |> try StartKaibori
        |> try HoldFishingDerby
        |> keeping (kaiboriReserve w) (spend True)
        |> placeTraps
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
        ++ " 人" ++ String.fromInt w.crew.volunteers ++ " 罠" ++ String.fromInt (WaterDict.size w.traps) ++ "(連" ++ String.fromInt w.owned.continuous ++ ") 改" ++ String.fromInt w.gear.bait ++ "/" ++ String.fromInt w.gear.cage ++ " 掘" ++ String.fromInt (round w.caught.dig) ++ " 手持ち" ++ String.fromInt (floor (World.wallet w))
        ++ " 1周" ++ (World.loopDays w |> Maybe.map (\d -> String.fromFloat (toFloat (round (d * 10)) / 10) ++ "日") |> Maybe.withDefault "-")
        ++ " コイ" ++ String.fromInt w.carp
        ++ "\n      " ++ nat

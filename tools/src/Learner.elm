module Learner exposing (gather, haul, haulFirst, learn, order, try, winter)

{-| 自動プレイヤーの習得：決めた順番で、ポイントが足りるたびに次のスキルを習得する（足りなければ貯めて待つ）
-}

import Domain.Command exposing (Command(..))
import Domain.Management exposing (Refusal(..))
import Domain.Pond exposing (WaterCell)
import Domain.Skill as Skill exposing (Skill(..))
import Domain.Trap as Trap
import Domain.Water exposing (Winter(..))
import Domain.WaterDict as WaterDict
import Domain.World as World exposing (World)


learn : List Skill -> World -> World
learn wanted w =
    let
        -- 先に要るスキルを習得しない方針なら、その先は飛ばす
        reachable s =
            case Skill.parent s of
                Just p ->
                    List.member p wanted && reachable p

                Nothing ->
                    True
    in
    case List.filter (\s -> not (World.knows s w) && reachable s) wanted of
        next :: _ ->
            case World.apply (Learn next) w of
                Ok ( w1, _ ) ->
                    learn wanted w1

                Err (NotEnoughPoints _) ->
                    w

                Err _ ->
                    -- 釣り大会を開けない季節や、池干しの間：それだけ後に回す
                    learn (List.filter ((/=) next) wanted) w

        [] ->
            w


{-| 伸ばし方。名前の枝を先に進め、残りはどれも同じ順番で習得する（コイの放流は、`+carp` `+carp4` をつけたときだけ、最初に1段・4段まで習得する）。
罠は数を先に増やす。名前の後ろに `+gear` をつけると、改良を先にする
-}
order : String -> List Skill
order name =
    let
        traps =
            if String.endsWith "+gear" name then
                [ StrongerBait, FinerMesh, TwinRooms, MoreCages, TrapSquad, TrapScouts, ManyCages, CageNetwork ]

            else
                [ MoreCages, TrapSquad, TrapScouts, ManyCages, CageNetwork, StrongerBait, FinerMesh, TwinRooms ]

        -- 罠の1つ目・2つ目…の間に、ほかの枝を1つずつはさむ（調査は、10月に水位を下げられるよう続けて進める）
        mixed =
            [ DipNetting, CageTrapping, WeedFence, SundayClass, SkilledNetting, RefugeTub ]
                ++ List.concat (interleave (List.map List.singleton traps) [ [ NetSquad ], [ SizeSurvey, TrapLog, BurrowSurvey, WinterLowering ], [ DrainingTogether ], [ BurrowDigging ] ])
                ++ [ BurrowSquad, WeedBundles, InflowSurvey, CanalNet, LandSurvey, SheetFence ]

        first some =
            some ++ List.filter (\s -> not (List.member s some)) mixed

        release =
            if String.contains "+carp4" name then
                [ CarpRelease, MoreCarp, ManyCarp, CrowdedCarp ]

            else if String.contains "+carp" name then
                [ CarpRelease ]

            else
                []
    in
    release ++ (case name |> String.replace "+gear" "" |> String.replace "+carp4" "" |> String.replace "+carp" "" of
        "search" ->
            first [ DipNetting, SkilledNetting, NetSquad ]

        "burrows" ->
            first [ DipNetting, BurrowDigging, BurrowSquad ]

        "traps" ->
            first (CageTrapping :: traps)

        "people" ->
            first [ SundayClass, DrainingTogether ]

        "sheet" ->
            first [ SizeSurvey, TrapLog, BurrowSurvey, WinterLowering, InflowSurvey, LandSurvey, SheetFence ]

        "level" ->
            first [ SizeSurvey, TrapLog, BurrowSurvey, WinterLowering, InflowSurvey, LandSurvey, SheetFence, SundayClass, DrainingTogether ]

        "bundles" ->
            first [ SizeSurvey, WeedBundles ]

        "restore" ->
            first [ WeedFence, RefugeTub ]

        "canal" ->
            first [ SizeSurvey, TrapLog, BurrowSurvey, InflowSurvey, CanalNet ]

        "none" ->
            []

        _ ->
            mixed)


{-| 罠を、多く入っているものから `n` 個まで回収する（3匹に満たないものは、まだ引き上げない）。戻り値は、使った回数も添える
-}
haul : Int -> World -> ( World, Int )
haul n w =
    if World.haulsByHand w then
        let
            ripe =
                WaterDict.toList w.traps |> List.filter (\( _, t ) -> Trap.held t >= 3) |> List.sortBy (Tuple.second >> Trap.held >> negate) |> List.take n
        in
        ( List.foldl (\( c, _ ) -> try (Haul c)) w ripe, List.length ripe )

    else
        ( w, 0 )


{-| 1日 `n` 回のクリックのうち、罠の回収に使うのは半分まで。残りの回数を添えて返す
-}
haulFirst : Int -> World -> ( World, Int )
haulFirst n w =
    haul ((n + 1) // 2) w |> Tuple.mapSecond (\used -> n - used)


{-| 10月の節目：池干しができればする。できなければ、水位を下げる
-}
winter : World -> World
winter w =
    case World.apply (DecideWinter DrainPond) w of
        Ok ( done, _ ) ->
            done

        Err _ ->
            try (DecideWinter LowerWater) w


{-| できない操作は、何もしなかったことにする
-}
gather : WaterCell -> World -> World
gather c w =
    World.gatherAt c w |> Result.withDefault w


try : Command -> World -> World
try cmd w =
    World.apply cmd w |> Result.map Tuple.first |> Result.withDefault w


interleave : List a -> List a -> List a
interleave xs ys =
    case xs of
        x :: rest ->
            x :: interleave ys rest

        [] ->
            ys

module Learner exposing (learn, order)

{-| 自動プレイヤーの習得：決めた順番で、ポイントが足りるたびに次のスキルを習得する（足りなければ貯めて待つ）
-}

import Domain.Command exposing (Command(..))
import Domain.Skill as Skill exposing (Skill(..))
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

                Err _ ->
                    w

        [] ->
            w


{-| 伸ばし方。名前の枝を先に進め、残りはどれも同じ順番で習得する
-}
order : String -> List Skill
order name =
    let
        search =
            [ QuickHands, SureHands ]

        tools =
            [ DipNetting, ReadingCover, BurrowDigging ]

        traps =
            [ CageTrapping, BetterCages, TwinTrap ]

        people =
            [ FishingDay, RemovalClub, DrainingTogether ]

        restore =
            [ WeedFence, RefugeTub ]

        mixed =
            [ DipNetting, QuickHands, WeedFence, CageTrapping, FishingDay, RefugeTub, BetterCages, SureHands, RemovalClub, ReadingCover, DrainingTogether, BurrowDigging, TwinTrap ]

        first some =
            some ++ List.filter (\s -> not (List.member s some)) mixed
    in
    case name of
        "search" ->
            first search

        "tools" ->
            first tools

        "traps" ->
            first traps

        "people" ->
            first people

        "restore" ->
            first restore

        "none" ->
            []

        _ ->
            mixed

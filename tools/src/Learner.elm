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
            (Skill.rival s |> Maybe.map (\r -> not (World.knows r w)) |> Maybe.withDefault True) && parentWanted s

        parentWanted s =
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


{-| 伸ばし方。名前の枝を先に進め、残りはどれも同じ順番で習得する。
罠の分かれ道は数の道を選ぶ。名前の後ろに `+gear` をつけると質の道になる
-}
order : String -> List Skill
order name =
    let
        ( near, far ) =
            if String.endsWith "+gear" name then
                ( BetterCages, TwinTrap )

            else
                ( MoreCages, CageNetwork )

        mixed =
            [ QuickHands, WeedFence, DipNetting, FishingDay, CageTrapping, RefugeTub, near, SureHands, RemovalClub, far, ReadingCover, DrainingTogether, BurrowDigging ]

        first some =
            some ++ List.filter (\s -> not (List.member s some)) mixed
    in
    case String.replace "+gear" "" name of
        "search" ->
            first [ QuickHands, SureHands, ReadingCover ]

        "net" ->
            first [ QuickHands, DipNetting, BurrowDigging ]

        "traps" ->
            first [ CageTrapping, near, far ]

        "people" ->
            first [ FishingDay, RemovalClub, DrainingTogether ]

        "restore" ->
            first [ WeedFence, RefugeTub ]

        "none" ->
            []

        _ ->
            mixed

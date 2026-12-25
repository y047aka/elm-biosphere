module Learner exposing (follow, learn, order)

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


{-| 知らせに従う：起きている困りごとの手だて（と、先に要るスキル）を先に習得し、なければ決めた順に進む
-}
follow : List Skill -> World -> List Skill
follow usual w =
    let
        withParents s =
            case Skill.parent s of
                Just p ->
                    withParents p ++ [ s ]

                Nothing ->
                    [ s ]

        -- 知らせの候補が2つあれば、少ないポイントで届くほうを選ぶ
        effort s =
            withParents s |> List.filter (\p -> not (World.knows p w)) |> List.map Skill.cost |> List.sum

        urgent =
            List.concatMap (\t -> World.remediesLeft t w |> List.sortBy effort |> List.take 1) w.troubles |> List.concatMap withParents
    in
    urgent ++ List.filter (\s -> not (List.member s urgent)) usual


{-| 伸ばし方。名前の枝を先に進め、残りはどれも同じ順番で習得する。
罠は数を先に増やす。名前の後ろに `+gear` をつけると、改良と連続捕獲装置を先にする
-}
order : String -> List Skill
order name =
    let
        traps =
            if String.endsWith "+gear" name then
                [ BetterCages, TwinTrap, MoreCages, ManyCages, CageNetwork ]

            else
                [ MoreCages, ManyCages, CageNetwork, BetterCages, TwinTrap ]

        -- 罠の1つ目・2つ目…の間に、ほかの枝を1つずつはさむ
        mixed =
            [ QuickHands, WeedFence, DipNetting, FishingDay, CageTrapping, RefugeTub ]
                ++ interleave traps [ SureHands, RemovalClub, ReadingCover, DrainingTogether, BurrowDigging ]

        first some =
            some ++ List.filter (\s -> not (List.member s some)) mixed
    in
    case String.replace "+gear" "" name of
        "search" ->
            first [ QuickHands, SureHands, ReadingCover ]

        "net" ->
            first [ QuickHands, DipNetting, BurrowDigging ]

        "traps" ->
            first (CageTrapping :: traps)

        "people" ->
            first [ FishingDay, RemovalClub, DrainingTogether ]

        "restore" ->
            first [ WeedFence, RefugeTub ]

        "none" ->
            []

        _ ->
            mixed


interleave : List a -> List a -> List a
interleave xs ys =
    case xs of
        x :: rest ->
            x :: interleave ys rest

        [] ->
            ys

port module Linked exposing (main)

{-| 3つ目のステージ（水路でつながった2つの池）を自動プレイして、両方の池が目標に届くまでを測る。

    tools/build-linked.sh && node tools/run-linked.js

-}

import Domain.Calendar as Calendar
import Domain.Command exposing (Command(..))
import Domain.Management exposing (Refusal(..))
import Domain.Pair as Pair exposing (Pair)
import Domain.Skill as Skill exposing (Skill(..))
import Domain.Waterway as Waterway
import Domain.World as World exposing (World)


port linkedOut : { marks : List Mark, notes : List String } -> Cmd msg


type alias Config =
    { seed : Int
    , order : String -- スキルを習得する順（`wanted`）
    , plan : String -- 仲間と罠の分け方（`split`）
    , days : Int -- 続ける日数の上限
    }


type alias Mark =
    { day : Int, upper : Pool, lower : Pool, entered : Int, split : Int }


type alias Pool =
    { adults : Float, goals : List Float, settled : Bool }


main : Program Config () ()
main =
    Platform.worker { init = \c -> ( (), linkedOut (run c) ), update = \_ m -> ( m, Cmd.none ), subscriptions = \_ -> Sub.none }


pool : World -> Pool
pool w =
    { adults = (World.crayfishTotals w).adults
    , goals = World.goals w |> List.map (\g -> g.current / g.target)
    , settled = World.settled w
    }


mark : Int -> Pair -> Mark
mark day pair =
    { day = day
    , upper = pool pair.upper
    , lower = pool pair.lower
    , entered = Maybe.map Waterway.enteredSoFar pair.upper.waterway |> Maybe.withDefault 0
    , split = Pair.posted pair
    }


{-| 習得する順。名前のスキルを先に、残りはどれも同じ順
-}
wanted : String -> List Skill
wanted name =
    let
        mixed =
            [ MoreCages, StrongerBait, WeedFence, DrainingTogether, ManyCages, FinerMesh, RefugeTub, CageNetwork, TwinRooms ]

        first some =
            some ++ List.filter (\s -> not (List.member s some)) mixed
    in
    case name of
        "net" ->
            first [ CanalNet, CanalWatch ]

        "half" ->
            -- 網は、罠をひととおりそろえてから
            first [ MoreCages, StrongerBait, ManyCages, CanalNet, CanalWatch ]

        "gear" ->
            first [ StrongerBait, FinerMesh, TwinRooms ] ++ [ CanalNet, CanalWatch ]

        "traps" ->
            first [ MoreCages, ManyCages, CageNetwork ] ++ [ CanalNet, CanalWatch ]

        "people" ->
            first [ DrainingTogether ] ++ [ CanalNet, CanalWatch ]

        "restore" ->
            first [ WeedFence, RefugeTub ] ++ [ CanalNet, CanalWatch ]

        _ ->
            -- 網を習得しない
            mixed


{-| 仲間と罠の分け方：数字ならずっと同じ。ほかは、月のはじめに見直す
-}
split : String -> Int -> Pair -> Int
split plan day pair =
    let
        now =
            Pair.posted pair

        everyone =
            pair.upper.crew.volunteers

        quarters n =
            round (toFloat (everyone * n) / 4)

        month =
            Calendar.month pair.upper.date

        near w =
            World.goals w |> List.map (\g -> min 1 (g.current / g.target)) |> List.sum
    in
    case ( String.toInt plan, plan ) of
        ( Just n, _ ) ->
            quarters n

        ( _, "season" ) ->
            -- 上ってくる数の多い時期だけ、小さな池を厚くする
            if month >= 8 && month <= 10 then
                quarters 2

            else
                quarters 1

        ( _, "need" ) ->
            -- 目標に遠いほうへ、10日に1人ずつ寄せる
            if modBy 10 day /= 0 then
                now

            else if near pair.upper < near pair.lower then
                min (quarters 3) (now + 1)

            else
                max 0 (now - 1)

        ( _, "leave" ) ->
            -- 分け方にさわらない
            now

        _ ->
            -- 大きな池を先に、そのあと半分ずつ
            if day < 180 then
                0

            else
                quarters 2


try : Command -> Pair -> Pair
try cmd pair =
    Pair.apply cmd pair |> Result.map Tuple.first |> Result.withDefault pair


learn : List Skill -> Pair -> Pair
learn skills pair =
    case List.filter (\s -> not (World.knows s pair.upper)) skills of
        next :: rest ->
            case Pair.apply (Learn next) pair of
                Ok ( after, _ ) ->
                    learn skills after

                Err (NotEnoughPoints _) ->
                    pair

                Err _ ->
                    learn rest pair

        [] ->
            pair


run : Config -> { marks : List Mark, notes : List String }
run c =
    let
        play n pair marks state =
            if n >= c.days || state.both >= 0 then
                ( marks, state )

            else
                let
                    want =
                        split c.plan n pair

                    placed =
                        if want /= Pair.posted pair then
                            try (Allot want) pair

                        else
                            pair

                    after =
                        placed |> learn (wanted c.order) |> Pair.step |> Tuple.first |> try (DecideKaibori True)

                    since was now =
                        if was < 0 && now then
                            n

                        else
                            was
                in
                play (n + 1)
                    after
                    (if modBy 90 n == 0 then
                        mark n after :: marks

                     else
                        marks
                    )
                    { learned =
                        case List.length after.upper.learned - List.length pair.upper.learned of
                            0 ->
                                state.learned

                            _ ->
                                n :: state.learned
                    , upper = since state.upper (World.settled after.upper)
                    , lower = since state.lower (World.settled after.lower)
                    , both = since state.both (Pair.settled after)
                    }

        ( marks3, reached ) =
            play 0 (Pair.begin (Calendar.nextSpring Calendar.start) c.seed) [] { learned = [], upper = -1, lower = -1, both = -1 }

        day n =
            if n < 0 then
                "なし"

            else
                String.fromInt n
    in
    { marks = List.reverse marks3
    , notes = [ "両方 " ++ day reached.both ++ "　小さな池 " ++ day reached.upper ++ "　大きな池 " ++ day reached.lower, "習得した日 " ++ String.join "," (List.reverse reached.learned |> List.map String.fromInt) ]
    }

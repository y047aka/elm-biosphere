port module CardValue exposing (main)

{-| カードの価値を測る（レベルデザインの調整用）。

総合の戦略で `day` 日目まで進め（カードは総合の戦略で選ぶ）、その時点で出せるカードをそれぞれ1枚だけ受け取ったときに、
30日後・90日後のザリガニ（成体 ＋ 稚ザリ×0.2）が「ひと休み」と比べて何%減るかを出す。
受け取ったあとはカードを出さない（ほかのカードの影響を混ぜないため）。操作は総合の戦略のまま続ける。

    cd tools && elm make src/CardValue.elm --optimize --output=cardvalue.js && node run-cardvalue.js 1 60

引数は乱数の種と、1年目5月1日から数えた日数（60で7月上旬、270で1月下旬）、戦略（0 総合・1 手づかみ・網のみ・2 罠中心・3 総合（週1回）。省くと総合）。季節によって効くカードが変わるので、日にちで比べる。
在来種への影響（コイの放流など）は数に入らない。

-}

import Domain.Calendar as Calendar
import Domain.Management as M
import Domain.World as World exposing (World)
import Domain.WaterDict as WaterDict
import Headless exposing (..)


port out : String -> Cmd msg


strategyOf : Int -> Strategy
strategyOf k =
    case k of
        1 ->
            HandsOnly

        2 ->
            TrapsOnly

        3 ->
            IntegratedWeekly

        _ ->
            Integrated


oneDay : Strategy -> World -> World
oneDay strategy w =
    World.step (chooseCards strategy (act strategy w))
        |> Tuple.first
        |> chooseCards strategy


{-| `day` 日目まで進める（カードは総合の戦略で選ぶ）
-}
upTo : Strategy -> Int -> World -> World
upTo strategy day w =
    if Calendar.daysElapsed w.date >= day then
        w

    else
        upTo strategy day (oneDay strategy w)


days : Strategy -> Int -> World -> World
days strategy n w =
    if n <= 0 then
        w

    else
        days strategy (n - 1) (oneDay strategy w)


score : World -> Float
score w =
    let
        t =
            World.crayfishTotals w
    in
    t.adults + 0.2 * t.juveniles


forced : M.Boon -> World -> World
forced card w =
    -- そのあとはカードを出さない（ほかのカードの影響を混ぜない）
    World.apply (M.ChooseBoon 0) { w | offer = Just [ card ] }
        |> Result.map Tuple.first
        |> Result.withDefault w
        |> (\w_ -> { w_ | claimed = 9999 })


row : Int -> Int -> Int -> String
row k seed day =
    let
        strategy =
            strategyOf k

        at =
            upTo strategy day (World.init seed)

        cards =
            World.eligibleBoons at

        base n =
            score (days strategy n (forced M.Rest at))

        result n card =
            let
                b =
                    base n

                v =
                    score (days strategy n (forced card at))
            in
            -- 正：ひと休みより減った割合（%）
            100 * (b - v) / max 1 b

        fmt x =
            String.fromFloat (toFloat (round (x * 10)) / 10)
    in
    "seed" ++ String.fromInt seed ++ " Lv" ++ String.fromInt (World.level at) ++ " " ++ Calendar.format at.date
        ++ " 成体" ++ String.fromInt (round (World.crayfishTotals at).adults)
        ++ " 罠" ++ String.fromInt (WaterDict.size at.traps)
        ++ " 人" ++ String.fromInt at.crew.volunteers
        ++ " 1周" ++ (World.loopDays at |> Maybe.map (\d -> String.fromFloat (toFloat (round (d * 10)) / 10) ++ "日") |> Maybe.withDefault "-")
        ++ "\n"
        ++ String.join "\n"
            (List.map (\c -> "   " ++ M.boonLabel c ++ " : 30日 " ++ fmt (result 30 c) ++ "% / 90日 " ++ fmt (result 90 c) ++ "%") cards)


main : Program ( Int, Int, Int ) () ()
main =
    Platform.worker
        { init = \( seed, lv, k ) -> ( (), out (row k seed lv) )
        , update = \_ m -> ( m, Cmd.none )
        , subscriptions = \_ -> Sub.none
        }

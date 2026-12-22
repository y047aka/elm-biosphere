port module CardValue exposing (main)

{-| カードの価値を測る（レベルデザインの調整用）。

総合の戦略でレベル `lv` のカードが出るところまで進め、その時点で出せるカードをそれぞれ1枚だけ受け取ったときに、
30日後・90日後のザリガニ（成体 ＋ 稚ザリ×0.2）が「ひと休み」と比べて何%減るかを出す。
受け取ったあとはカードを出さない（ほかのカードの影響を混ぜないため）。操作は総合の戦略のまま続ける。

    cd tools && elm make src/CardValue.elm --optimize --output=cardvalue.js && node run-cardvalue.js 1 16

引数は乱数の種とレベル。在来種への影響（コイの放流など）は数に入らない。

-}

import Domain.Calendar as Calendar
import Domain.Management as M
import Domain.World as World exposing (World)
import Headless exposing (..)


port out : String -> Cmd msg


strategy : Strategy
strategy =
    Integrated


oneDay : World -> World
oneDay w =
    World.step (chooseCards strategy (act strategy w))
        |> Tuple.first
        |> chooseCards strategy


{-| レベル `lv` のカードが出るところまで進める（カードは総合の戦略で選ぶ）
-}
upTo : Int -> World -> World
upTo lv w =
    case w.offer of
        Just _ ->
            if w.claimed + 1 >= lv then
                w

            else
                upTo lv (chooseOne w)

        Nothing ->
            upTo lv (World.step (act strategy w) |> Tuple.first)


chooseOne : World -> World
chooseOne w =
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
            World.apply (M.ChooseBoon best) w |> Result.map Tuple.first |> Result.withDefault w

        Nothing ->
            w


days : Int -> World -> World
days n w =
    if n <= 0 then
        w

    else
        days (n - 1) (oneDay w)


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


row : Int -> Int -> String
row seed lv =
    let
        at =
            upTo lv (World.init seed)

        cards =
            World.eligibleBoons at

        base n =
            score (days n (forced M.Rest at))

        result n card =
            let
                b =
                    base n

                v =
                    score (days n (forced card at))
            in
            -- 正：ひと休みより減った割合（%）
            100 * (b - v) / max 1 b

        fmt x =
            String.fromFloat (toFloat (round (x * 10)) / 10)
    in
    "seed" ++ String.fromInt seed ++ " Lv" ++ String.fromInt lv ++ " " ++ Calendar.format at.date
        ++ " 成体" ++ String.fromInt (round (World.crayfishTotals at).adults)
        ++ "\n"
        ++ String.join "\n"
            (List.map (\c -> "   " ++ M.boonLabel c ++ " : 30日 " ++ fmt (result 30 c) ++ "% / 90日 " ++ fmt (result 90 c) ++ "%") cards)


main : Program ( Int, Int ) () ()
main =
    Platform.worker
        { init = \( seed, lv ) -> ( (), out (row seed lv) )
        , update = \_ m -> ( m, Cmd.none )
        , subscriptions = \_ -> Sub.none
        }

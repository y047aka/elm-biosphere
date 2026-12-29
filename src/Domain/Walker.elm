module Domain.Walker exposing (Walker, start, send, nextDay, note, position, perDay, speed)

{-| プレイヤーの人物。行き先を指示すると、そこまで歩き、着いたら、まわりのマスを順に探り続ける。
自分からは、別の場所へ移らない。

@docs Walker, start, send, nextDay, note, position, perDay, speed

-}

import Domain.Pond as Pond exposing (WaterCell)


type alias Walker =
    { at : ( Float, Float ) -- いまいる所（盤面のマスの座標）
    , heading : ( Float, Float ) -- 向いている方
    , goal : Maybe WaterCell -- 指示された行き先（まだなければ、立って待っている）
    , wait : Float -- 次に探るまでの日数
    , turn : Int -- 行き先に着いてから探った回数
    , week : List Float -- いまの行き先で、1日ごとに捕った数（新しい順に7日。先頭がきょう）
    }


{-| 着いてから、1日に探るマスの数（仮定）
-}
perDay : Float
perDay =
    4


{-| 1日に歩くマスの数（仮定。歩いている間は捕れないので、遠くへ移るほど手が止まる）
-}
speed : Float
speed =
    4


start : WaterCell -> Walker
start c =
    { at = position c, heading = ( 0, 1 ), goal = Nothing, wait = 0, turn = 0, week = [] }


send : WaterCell -> Walker -> Walker
send c walker =
    if walker.goal == Just c then
        walker

    else
        { walker | goal = Just c, wait = 0, turn = 0, week = [] }


note : Float -> Walker -> Walker
note n walker =
    case walker.week of
        today :: before ->
            { walker | week = (today + n) :: before }

        [] ->
            { walker | week = [ n ] }


nextDay : Walker -> Walker
nextDay walker =
    if List.isEmpty walker.week then
        walker

    else
        { walker | week = 0 :: List.take 6 walker.week }


position : WaterCell -> ( Float, Float )
position c =
    let
        t =
            Pond.waterTile c
    in
    ( toFloat t.x, toFloat t.y )

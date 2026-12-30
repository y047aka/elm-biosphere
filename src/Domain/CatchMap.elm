module Domain.CatchMap exposing (CatchMap, empty, add, nextDay, recent, total)

{-| どのマスで何匹捕獲したかの記録。罠に入った分は、回収したときに、罠のあるマスに数える。
水路の網と、波板で捕った分は、池のマスで捕ったものではないので入れない。

@docs CatchMap, empty, add, nextDay, recent, total

-}

import Domain.Pond exposing (WaterCell)
import Domain.WaterDict as WaterDict exposing (WaterDict)


type CatchMap
    = CatchMap
        { days : List (WaterDict Float) -- 1日ごと（新しい順。先頭がきょう）
        , total : WaterDict Float
        }


empty : CatchMap
empty =
    CatchMap { days = [], total = WaterDict.empty }


{-| 「最近」とみなす日数
-}
window : Int
window =
    30


add : WaterCell -> Float -> CatchMap -> CatchMap
add c n ((CatchMap m) as map) =
    if n <= 0 then
        map

    else
        let
            plus =
                WaterDict.update c (Maybe.withDefault 0 >> (+) n >> Just)
        in
        CatchMap
            { days =
                case m.days of
                    today :: before ->
                        plus today :: before

                    [] ->
                        [ plus WaterDict.empty ]
            , total = plus m.total
            }


nextDay : CatchMap -> CatchMap
nextDay (CatchMap m) =
    CatchMap { m | days = WaterDict.empty :: List.take (window - 1) m.days }


{-| この30日に、そのマスで捕獲した数
-}
recent : WaterCell -> CatchMap -> Float
recent c (CatchMap m) =
    List.foldl (\day n -> n + (WaterDict.get c day |> Maybe.withDefault 0)) 0 m.days


{-| これまでに、そのマスで捕獲した数
-}
total : WaterCell -> CatchMap -> Float
total c (CatchMap m) =
    WaterDict.get c m.total |> Maybe.withDefault 0

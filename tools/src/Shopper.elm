module Shopper exposing (shop, try)

{-| 自動プレイヤーの買い物：棚に並ぶ品物を、安い物から順に、応援が足りる間だけ買う。
いちばん安い物に届かないときは、貯めて待つ。
-}

import Domain.Command exposing (Command(..))
import Domain.Pond as Pond exposing (WaterCell)
import Domain.Shop as Shop exposing (Ware(..))
import Domain.World as World exposing (World)


{-| `wants` が True の品物だけを買う
-}
shop : (Ware -> Bool) -> World -> World
shop wants w =
    let
        -- 季節外れの釣り大会や、置き場所のない囲いは飛ばす（応援が足りないだけなら待つ）
        possible ware =
            order ware { w | support = 1 / 0 } |> Maybe.map (Tuple.pair ware)
    in
    World.shelf w
        |> List.filter wants
        |> List.sortBy (\ware -> World.priceOf ware w)
        |> List.filterMap possible
        |> List.head
        |> Maybe.andThen (\( ware, _ ) -> order ware w)
        |> Maybe.map (shop wants)
        |> Maybe.withDefault w


order : Ware -> World -> Maybe World
order ware w =
    let
        run cmd =
            World.apply cmd w |> Result.toMaybe |> Maybe.map Tuple.first
    in
    case ware of
        Goods goods ->
            run (Buy goods)

        Fence ->
            spot w |> Maybe.andThen (\c -> run (LayFence c))


{-| 囲いの場所：浅場のマスを端から
-}
spot : World -> Maybe WaterCell
spot w =
    shallows |> List.filter (\c -> Result.toMaybe (World.plotAt c w) /= Nothing) |> List.head


shallows : List WaterCell
shallows =
    Pond.waterCells
        |> List.filter (\c -> (Pond.waterTile c).baseDepth < Shop.plotDepth)
        |> List.sortBy (\c -> ( (Pond.waterTile c).x // 2, (Pond.waterTile c).y ))


try : Command -> World -> World
try cmd w =
    World.apply cmd w |> Result.map Tuple.first |> Result.withDefault w

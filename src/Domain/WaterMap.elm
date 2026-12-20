module Domain.WaterMap exposing
    ( WaterMap
    , initialize
    , get
    , set
    , update
    , map
    , indexedMap
    , foldl
    , sum
    )

{-| 池の中のすべてのマスに、必ず1つずつ値がある入れ物。

`initialize` でしか作れず、`set`・`map` などは大きさを変えないので、
どの `WaterCell` で `get` しても値がある（`Maybe` を返さない）。

内部は「池の中の通し番号」で引く配列。配列の取り出しは型の上では `Maybe` になるため、
ありえない分岐のための既定値（最初のマスの値）を一緒に持っている。

-}

import Array exposing (Array)
import Domain.Pond as Pond exposing (WaterCell)


type WaterMap a
    = WaterMap a (Array a)


initialize : (WaterCell -> a) -> WaterMap a
initialize f =
    WaterMap (f Pond.anyWaterCell) (Array.fromList (List.map f Pond.waterCells))


get : WaterCell -> WaterMap a -> a
get c (WaterMap fallback values) =
    Array.get (Pond.ordinal c) values |> Maybe.withDefault fallback


set : WaterCell -> a -> WaterMap a -> WaterMap a
set c v (WaterMap fallback values) =
    WaterMap fallback (Array.set (Pond.ordinal c) v values)


update : WaterCell -> (a -> a) -> WaterMap a -> WaterMap a
update c f m =
    set c (f (get c m)) m


map : (a -> b) -> WaterMap a -> WaterMap b
map f (WaterMap fallback values) =
    WaterMap (f fallback) (Array.map f values)


indexedMap : (WaterCell -> a -> b) -> WaterMap a -> WaterMap b
indexedMap f (WaterMap fallback values) =
    WaterMap (f Pond.anyWaterCell fallback)
        (Array.indexedMap
            (\k v ->
                case Pond.waterCellAt k of
                    Just c ->
                        f c v

                    Nothing ->
                        f Pond.anyWaterCell v
            )
            values
        )


{-| 左上から右下の順にたたみ込む
-}
foldl : (WaterCell -> a -> b -> b) -> b -> WaterMap a -> b
foldl f acc (WaterMap _ values) =
    Array.foldl
        (\v ( k, a ) ->
            case Pond.waterCellAt k of
                Just c ->
                    ( k + 1, f c v a )

                Nothing ->
                    ( k + 1, a )
        )
        ( 0, acc )
        values
        |> Tuple.second


sum : (a -> Float) -> WaterMap a -> Float
sum f =
    foldl (\_ v acc -> acc + f v) 0

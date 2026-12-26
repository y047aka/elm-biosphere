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
ありえない分岐のための既定値（最初のマスの値）を、どの池のものかと一緒に持っている。

-}

import Array exposing (Array)
import Domain.Pond as Pond exposing (Site, WaterCell)


type WaterMap a
    = WaterMap Site a (Array a)


initialize : Site -> (WaterCell -> a) -> WaterMap a
initialize site f =
    WaterMap site (f (Pond.anyWaterCell site)) (Array.fromList (List.map f (Pond.waterCells site)))


get : WaterCell -> WaterMap a -> a
get c (WaterMap _ fallback values) =
    Array.get (Pond.ordinal c) values |> Maybe.withDefault fallback


set : WaterCell -> a -> WaterMap a -> WaterMap a
set c v (WaterMap site fallback values) =
    WaterMap site fallback (Array.set (Pond.ordinal c) v values)


update : WaterCell -> (a -> a) -> WaterMap a -> WaterMap a
update c f m =
    set c (f (get c m)) m


map : (a -> b) -> WaterMap a -> WaterMap b
map f (WaterMap site fallback values) =
    WaterMap site (f fallback) (Array.map f values)


indexedMap : (WaterCell -> a -> b) -> WaterMap a -> WaterMap b
indexedMap f (WaterMap site fallback values) =
    WaterMap site (f (Pond.anyWaterCell site) fallback)
        (Array.indexedMap
            (\k v ->
                case Pond.waterCellAt site k of
                    Just c ->
                        f c v

                    Nothing ->
                        f (Pond.anyWaterCell site) v
            )
            values
        )


{-| 左上から右下の順にたたみ込む
-}
foldl : (WaterCell -> a -> b -> b) -> b -> WaterMap a -> b
foldl f acc (WaterMap site _ values) =
    Array.foldl
        (\v ( k, a ) ->
            case Pond.waterCellAt site k of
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

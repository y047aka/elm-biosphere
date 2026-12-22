module Domain.WaterDict exposing
    ( WaterDict
    , empty
    , get
    , member
    , insert
    , update
    , remove
    , size
    , map
    , filter
    , foldl
    , toList
    )

{-| 池の中の一部のマスにだけ値がある入れ物（罠の位置、警戒しているマスなど）。

Elm の `Dict` のキーは比較できる型（数値・文字列など）に限られ、
不透明型の `WaterCell` はそのままキーにできない。そこで池の中の通し番号をキーにした
`Dict` を包み、外からは `WaterCell` だけで読み書きできるようにしている。
並び順は池の中の通し番号順（左上から右下）。

-}

import Dict exposing (Dict)
import Domain.Pond as Pond exposing (WaterCell)


type WaterDict a
    = WaterDict (Dict Int a)


empty : WaterDict a
empty =
    WaterDict Dict.empty


get : WaterCell -> WaterDict a -> Maybe a
get c (WaterDict d) =
    Dict.get (Pond.ordinal c) d


member : WaterCell -> WaterDict a -> Bool
member c (WaterDict d) =
    Dict.member (Pond.ordinal c) d


insert : WaterCell -> a -> WaterDict a -> WaterDict a
insert c v (WaterDict d) =
    WaterDict (Dict.insert (Pond.ordinal c) v d)


update : WaterCell -> (Maybe a -> Maybe a) -> WaterDict a -> WaterDict a
update c f (WaterDict d) =
    WaterDict (Dict.update (Pond.ordinal c) f d)


remove : WaterCell -> WaterDict a -> WaterDict a
remove c (WaterDict d) =
    WaterDict (Dict.remove (Pond.ordinal c) d)


size : WaterDict a -> Int
size (WaterDict d) =
    Dict.size d


map : (a -> b) -> WaterDict a -> WaterDict b
map f (WaterDict d) =
    WaterDict (Dict.map (\_ v -> f v) d)


filter : (a -> Bool) -> WaterDict a -> WaterDict a
filter f (WaterDict d) =
    WaterDict (Dict.filter (\_ v -> f v) d)


foldl : (WaterCell -> a -> b -> b) -> b -> WaterDict a -> b
foldl f acc (WaterDict d) =
    Dict.foldl
        (\k v a ->
            case Pond.waterCellAt k of
                Just c ->
                    f c v a

                Nothing ->
                    a
        )
        acc
        d


toList : WaterDict a -> List ( WaterCell, a )
toList =
    foldl (\c v acc -> ( c, v ) :: acc) [] >> List.reverse

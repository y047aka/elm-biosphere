module Domain.Pond exposing
    ( Footing(..)
    , Shore(..)
    , Terrain(..)
    , Tile
    , Zone(..)
    , cellArea
    , cols
    , footing
    , isWater
    , maxDrawdown
    , neighbors
    , plantCeiling
    , rows
    , tile
    , tiles
    , waterIndices
    , waterTileCount
    , zone
    , zoneLabel
    )

{-| 里山のため池の地形。

谷をせき止めて造られた典型的な「谷池」を想定し、
下流側（画面下）に土の堤（堤体）、上流側（画面上）に浅い湿地帯を持つ。
深さは堤の近くが最も深く（約1.5m）、上流へ向かって浅くなる。

1マス = 2.5m × 2.5m。池全体で約2000m²の小さなため池。

-}

import Array exposing (Array)


cols : Int
cols =
    24


rows : Int
rows =
    16


{-| 1マスの面積（m²）
-}
cellArea : Float
cellArea =
    6.25


type Terrain
    = Land
    | Embankment
    | Water


{-| 水域マスが「どんな岸」に接しているか。
アメリカザリガニは岸辺の土に巣穴を掘る。特に堤体の法面は穴だらけになりやすい。
-}
type Shore
    = DamShore
    | NaturalShore
    | Offshore


{-| 実効水深による区分。ザリガニは浅い沿岸帯を好む。
-}
type Zone
    = Shallows
    | Open
    | Deep


{-| 足元の状態（池干しで露出したかどうか）
-}
type Footing
    = Submerged Float
    | Exposed


type alias Tile =
    { index : Int
    , x : Int
    , y : Int
    , terrain : Terrain
    , baseDepth : Float
    , shore : Shore
    }


tiles : Array Tile
tiles =
    let
        terrains =
            Array.initialize (cols * rows) terrainAt
    in
    Array.initialize (cols * rows) (makeTile terrains)


tile : Int -> Maybe Tile
tile i =
    Array.get i tiles


isWater : Tile -> Bool
isWater t =
    t.terrain == Water


waterIndices : List Int
waterIndices =
    tiles
        |> Array.toList
        |> List.filter isWater
        |> List.map .index


waterTileCount : Int
waterTileCount =
    List.length waterIndices


{-| 池干しで下げられる水位の最大値（m）。
最深部（釜場）にだけ小さな水たまりが残る。
-}
maxDrawdown : Float
maxDrawdown =
    1.4



-- GEOMETRY


normalizedRadius : Int -> Int -> Float
normalizedRadius x y =
    let
        fx =
            (toFloat x + 0.5 - 12) / 11.8

        fy =
            (toFloat y + 0.5 - 14) / 13.6

        theta =
            atan2 fy fx

        wobble =
            1 + 0.07 * sin (3 * theta + 0.4) + 0.05 * sin (7 * theta + 1.3)
    in
    sqrt (fx * fx + fy * fy) * wobble


terrainAt : Int -> Terrain
terrainAt i =
    let
        x =
            modBy cols i

        y =
            i // cols
    in
    if y == 14 && x >= 1 && x <= 22 then
        Embankment

    else if y <= 13 && normalizedRadius x y < 1 then
        Water

    else
        Land


depthAt : Int -> Int -> Float
depthAt x y =
    let
        r =
            min 1 (normalizedRadius x y)

        towardDam =
            0.5 + 0.5 * (toFloat y / 13)
    in
    0.1 + 1.45 * (1 - r) * towardDam


makeTile : Array Terrain -> Int -> Tile
makeTile terrains i =
    let
        x =
            modBy cols i

        y =
            i // cols

        terrain =
            Array.get i terrains |> Maybe.withDefault Land

        around =
            List.concatMap (\dy -> List.map (\dx -> ( x + dx, y + dy )) [ -1, 0, 1 ]) [ -1, 0, 1 ]
                |> List.filter (\( ax, ay ) -> ( ax, ay ) /= ( x, y ))
                |> List.map
                    (\( ax, ay ) ->
                        if ax < 0 || ay < 0 || ax >= cols || ay >= rows then
                            Land

                        else
                            Array.get (ay * cols + ax) terrains |> Maybe.withDefault Land
                    )

        shore =
            if List.member Embankment around then
                DamShore

            else if List.member Land around then
                NaturalShore

            else
                Offshore
    in
    { index = i
    , x = x
    , y = y
    , terrain = terrain
    , baseDepth =
        if terrain == Water then
            depthAt x y

        else
            0
    , shore = shore
    }



-- NEIGHBORHOOD


neighborTable : Array (List Int)
neighborTable =
    Array.map
        (\t ->
            if isWater t then
                [ ( 0, -1 ), ( 0, 1 ), ( -1, 0 ), ( 1, 0 ) ]
                    |> List.filterMap
                        (\( dx, dy ) ->
                            let
                                nx =
                                    t.x + dx

                                ny =
                                    t.y + dy
                            in
                            if nx < 0 || ny < 0 || nx >= cols || ny >= rows then
                                Nothing

                            else
                                Array.get (ny * cols + nx) tiles
                                    |> Maybe.andThen
                                        (\n ->
                                            if isWater n then
                                                Just n.index

                                            else
                                                Nothing
                                        )
                        )

            else
                []
        )
        tiles


{-| 4近傍の水域マス
-}
neighbors : Int -> List Int
neighbors i =
    Array.get i neighborTable |> Maybe.withDefault []



-- WATER


footing : Float -> Tile -> Footing
footing drawdown t =
    let
        d =
            t.baseDepth - drawdown
    in
    if d <= 0.03 then
        Exposed

    else
        Submerged d


zone : Float -> Zone
zone depth =
    if depth < 0.5 then
        Shallows

    else if depth < 1.0 then
        Open

    else
        Deep


zoneLabel : Zone -> String
zoneLabel z =
    case z of
        Shallows ->
            "浅場"

        Open ->
            "中深"

        Deep ->
            "深場"


{-| 光が届く深さほど水草（沈水・浮葉植物）が茂ることができる。
-}
plantCeiling : Tile -> Float
plantCeiling t =
    if t.baseDepth < 0.6 then
        1.0

    else if t.baseDepth < 1.1 then
        0.6

    else
        0.15

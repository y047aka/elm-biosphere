module Domain.Pond exposing
    ( Cell
    , WaterCell
    , cellAt
    , offset
    , tileAt
    , water
    , cellOf
    , waterTile
    , waterCells
    , anyWaterCell
    , ordinal
    , bearing
    , waterCellAt
    , Footing(..)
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
    , allTiles
    , waterTileCount
    , zone
    , zoneLabel
    )

{-| 里山のため池の地形。

谷をせき止めて造られた典型的な「谷池」を想定し、
下流側（画面下）に土の堤（堤体）、上流側（画面上）に浅い湿地帯を持つ。
深さは堤の近くが最も深く（約1.5m）、上流へ向かって浅くなる。

1マス = 2.5m × 2.5m。池全体で約2000m²の小さなため池。


# マス

盤面のマスは不透明型で表し、生の番号はこのモジュールの外に出さない。

  - `Cell`：盤面（24×16）のどこか。描画やクリックに使う。
  - `WaterCell`：池の中のマス。ザリガニ・水草・罠・捕獲の対象はすべてこちら。

`Cell` から `WaterCell` へは `water : Cell -> Maybe WaterCell` で一度だけ判定し、
以後は「池の中である」ことが型に残る（検証ではなく解析：parse, don't validate）。

`WaterCell` の中身は、池の中のマスだけに左上から右下の順で振った通し番号。
`Domain.WaterMap` などの入れ物は、この番号を `ordinal` で読んで配列の位置に使う。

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


{-| 盤面のマス
-}
type Cell
    = Cell Int


{-| 池の中のマス（池の中だけの通し番号）
-}
type WaterCell
    = WaterCell Int


{-| マスの地形情報。`seed` は描画の乱数のたね（見た目を毎回同じにするため）で、
マスを指すのには使わない（マスは `Cell`・`WaterCell` で指す）
-}
type alias Tile =
    { seed : Int
    , cell : Cell
    , water : Maybe WaterCell
    , x : Int
    , y : Int
    , terrain : Terrain
    , baseDepth : Float
    , shore : Shore
    }


terrains : Array Terrain
terrains =
    Array.initialize (cols * rows) terrainAt


{-| 池の中のマスの盤面番号（池の中の通し番号の順）
-}
waterGrid : Array Int
waterGrid =
    List.range 0 (cols * rows - 1)
        |> List.filter (\i -> terrainAt i == Water)
        |> Array.fromList


{-| 盤面番号 → 池の中の通し番号
-}
ordinalOfGrid : Array (Maybe Int)
ordinalOfGrid =
    Array.foldl
        (\g ( k, acc ) -> ( k + 1, Array.set g (Just k) acc ))
        ( 0, Array.repeat (cols * rows) Nothing )
        waterGrid
        |> Tuple.second


tiles : Array Tile
tiles =
    Array.initialize (cols * rows) (makeTile terrains)


{-| 盤面の座標からマスを得る（盤面の外なら `Nothing`）
-}
cellAt : Int -> Int -> Maybe Cell
cellAt x y =
    if x < 0 || y < 0 || x >= cols || y >= rows then
        Nothing

    else
        Just (Cell (y * cols + x))


{-| ずらした位置のマス（盤面の外なら `Nothing`）
-}
offset : ( Int, Int ) -> Cell -> Maybe Cell
offset ( dx, dy ) (Cell i) =
    cellAt (modBy cols i + dx) (i // cols + dy)


{-| マスの情報。`Cell` は盤面の中でしか作れないので必ずある
-}
tileAt : Cell -> Tile
tileAt (Cell i) =
    Array.get i tiles |> Maybe.withDefault firstTile


{-| 既定値用。呼ぶたびに作り直さないよう、ここで1回だけ作る
-}
firstTile : Tile
firstTile =
    makeTile terrains 0


{-| 池の中かどうかを判定する
-}
water : Cell -> Maybe WaterCell
water cell =
    (tileAt cell).water


cellOf : WaterCell -> Cell
cellOf (WaterCell k) =
    Cell (Array.get k waterGrid |> Maybe.withDefault 0)


waterTile : WaterCell -> Tile
waterTile =
    cellOf >> tileAt


{-| 池の中のすべてのマス（左上から右下の順）
-}
waterCells : List WaterCell
waterCells =
    List.range 0 (Array.length waterGrid - 1) |> List.map WaterCell


{-| 池の中のマスの1つ（池には必ず水域がある）。入れ物の既定値を作るのに使う
-}
anyWaterCell : WaterCell
anyWaterCell =
    WaterCell 0


{-| 池の中の通し番号（入れ物の実装用。番号から `WaterCell` を作り直すには `waterCellAt`）
-}
ordinal : WaterCell -> Int
ordinal (WaterCell k) =
    k


{-| 池の中心から見たマスの向き（ラジアン、0〜2π）。
画面の右を0として、時計回りに増える。罠ごとの捕獲数を順に見せるのに使う
-}
bearing : WaterCell -> Float
bearing wc =
    let
        (Cell i) =
            cellOf wc

        a =
            atan2 (toFloat (i // cols) - centroid.y) (toFloat (modBy cols i) - centroid.x)
    in
    if a < 0 then
        a + 2 * pi

    else
        a


centroid : { x : Float, y : Float }
centroid =
    let
        n =
            toFloat (max 1 (Array.length waterGrid))
    in
    Array.foldl (\g acc -> { x = acc.x + toFloat (modBy cols g) / n, y = acc.y + toFloat (g // cols) / n }) { x = 0, y = 0 } waterGrid


waterCellAt : Int -> Maybe WaterCell
waterCellAt k =
    if k >= 0 && k < Array.length waterGrid then
        Just (WaterCell k)

    else
        Nothing


{-| 盤面のすべてのマス（描画用。左上から右下の順）
-}
allTiles : List Tile
allTiles =
    Array.toList tiles


isWater : Tile -> Bool
isWater t =
    t.terrain == Water


waterTileCount : Int
waterTileCount =
    Array.length waterGrid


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
makeTile terrainArray i =
    let
        x =
            modBy cols i

        y =
            i // cols

        terrain =
            Array.get i terrainArray |> Maybe.withDefault Land

        around =
            List.concatMap (\dy -> List.map (\dx -> ( x + dx, y + dy )) [ -1, 0, 1 ]) [ -1, 0, 1 ]
                |> List.filter (\( ax, ay ) -> ( ax, ay ) /= ( x, y ))
                |> List.map
                    (\( ax, ay ) ->
                        if ax < 0 || ay < 0 || ax >= cols || ay >= rows then
                            Land

                        else
                            Array.get (ay * cols + ax) terrainArray |> Maybe.withDefault Land
                    )

        shore =
            if List.member Embankment around then
                DamShore

            else if List.member Land around then
                NaturalShore

            else
                Offshore
    in
    { seed = i
    , cell = Cell i
    , water = Array.get i ordinalOfGrid |> Maybe.andThen identity |> Maybe.map WaterCell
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


{-| 4近傍の水域マス（池の中の通し番号の表）
-}
neighborTable : Array (List WaterCell)
neighborTable =
    waterGrid
        |> Array.map
            (\g ->
                [ ( 0, -1 ), ( 0, 1 ), ( -1, 0 ), ( 1, 0 ) ]
                    |> List.filterMap (\d -> offset d (Cell g) |> Maybe.andThen water)
            )


{-| 4近傍の水域マス
-}
neighbors : WaterCell -> List WaterCell
neighbors (WaterCell k) =
    Array.get k neighborTable |> Maybe.withDefault []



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

module Domain.Pond exposing
    ( Site(..)
    , sites
    , firstSite
    , nextSite, partner, paired, climbable, outfall
    , siteName
    , roominess
    , squareMeters
    , deepest
    , Cell
    , WaterCell
    , siteOf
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

{-| ため池の地形。

池は3つあり、`Site` で選ぶ。

  - `ValleyPond`：谷をせき止めて造られた「谷池」。約1600m²、いちばん深い所で約1.5m。
  - `TerracePond`：棚田に水を送る小さな池。約210m²、いちばん深い所で約0.65m。

どちらも、下流側（画面下）に土の堤（堤体）、上流側（画面上）に浅い所があり、堤の近くがいちばん深い。
1マス = 2.5m × 2.5m。


# マス

盤面のマスは不透明型で表し、生の番号はこのモジュールの外に出さない。

  - `Cell`：盤面（24×16）のどこか。描画やクリックに使う。
  - `WaterCell`：池の中のマス。ザリガニ・水草・罠・捕獲の対象はすべてこちら。

`Cell` から `WaterCell` へは `water : Cell -> Maybe WaterCell` で一度だけ判定し、
以後は「池の中である」ことが型に残る（検証ではなく解析：parse, don't validate）。

`WaterCell` の中身は、池の中のマスだけに左上から右下の順で振った通し番号。
`Domain.WaterMap` などの入れ物は、この番号を `ordinal` で読んで配列の位置に使う。

どちらのマスも、どの池のものかを自分で持っている。マスから地形や近傍を引くときに池を渡す必要がなく、
別の池のマスを取り違えることもない。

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


{-| どの池か
-}
type Site
    = ValleyPond
    | TerracePond
    | FringePond
    | LakePond -- 里はずれの池と水路でつながる、下の大きな池


{-| ステージの順。最後の1匹まで追える小さな池から、根絶のむずかしい広い池へ、さらにザリガニが入り続ける池へ進む
-}
sites : List Site
sites =
    [ TerracePond, ValleyPond, FringePond ]


firstSite : Site
firstSite =
    TerracePond


{-| 次に進める池
-}
nextSite : Site -> Maybe Site
nextSite site =
    case site of
        TerracePond ->
            Just ValleyPond

        ValleyPond ->
            Just FringePond

        FringePond ->
            Nothing

        LakePond ->
            Nothing


{-| 一緒に手入れする、もう1つの池。3つ目のステージでは、里はずれの池と下の大きな池の両方を手入れする
-}
partner : Site -> Maybe Site
partner site =
    case site of
        FringePond ->
            Just LakePond

        LakePond ->
            Just FringePond

        _ ->
            Nothing


{-| 2つで1組の池か
-}
paired : Site -> Bool
paired site =
    partner site /= Nothing


{-| 下の大きな池から、水路を上ってザリガニが入り続ける池か。いなくなっても、根絶とは言えない
-}
climbable : Site -> Bool
climbable site =
    site == FringePond


siteName : Site -> String
siteName site =
    case site of
        ValleyPond ->
            "谷あいのため池"

        TerracePond ->
            "棚田の小さな池"

        FringePond ->
            "里はずれの池"

        LakePond ->
            "下の大きな池"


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
    = Cell Site Int


{-| 池の中のマス（池の中だけの通し番号）
-}
type WaterCell
    = WaterCell Site Int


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


{-| 1つの池の地形の表。遊んでいる間は変わらないので、池ごとに1回だけ作る
-}
type alias Chart =
    { tiles : Array Tile
    , waterGrid : Array Int -- 池の中のマスの盤面番号（池の中の通し番号の順）
    , waterCells : List WaterCell
    , neighbors : Array (List WaterCell)
    , centroid : { x : Float, y : Float }
    }


chartOf : Site -> Chart
chartOf site =
    case site of
        ValleyPond ->
            valley

        TerracePond ->
            terrace

        FringePond ->
            fringe

        LakePond ->
            lake


valley : Chart
valley =
    survey ValleyPond


terrace : Chart
terrace =
    survey TerracePond


fringe : Chart
fringe =
    survey FringePond


lake : Chart
lake =
    survey LakePond


survey : Site -> Chart
survey site =
    let
        terrains =
            Array.initialize (cols * rows) (terrainAt site)

        waterGrid =
            List.range 0 (cols * rows - 1)
                |> List.filter (\i -> Array.get i terrains == Just Water)
                |> Array.fromList

        -- 盤面番号 → 池の中の通し番号
        ordinals =
            Array.foldl
                (\g ( k, acc ) -> ( k + 1, Array.set g (Just k) acc ))
                ( 0, Array.repeat (cols * rows) Nothing )
                waterGrid
                |> Tuple.second

        waterAt i =
            Array.get i ordinals |> Maybe.andThen identity |> Maybe.map (WaterCell site)

        -- 4近傍の水域マス
        around g =
            [ ( 0, -1 ), ( 0, 1 ), ( -1, 0 ), ( 1, 0 ) ]
                |> List.filterMap (\d -> offset d (Cell site g) |> Maybe.andThen (\(Cell _ i) -> waterAt i))

        n =
            toFloat (max 1 (Array.length waterGrid))
    in
    { tiles = Array.initialize (cols * rows) (makeTile site terrains waterAt)
    , waterGrid = waterGrid
    , waterCells = List.range 0 (Array.length waterGrid - 1) |> List.map (WaterCell site)
    , neighbors = Array.map around waterGrid
    , centroid =
        Array.foldl (\g acc -> { x = acc.x + toFloat (modBy cols g) / n, y = acc.y + toFloat (g // cols) / n }) { x = 0, y = 0 } waterGrid
    }


{-| 盤面の座標からマスを得る（盤面の外なら `Nothing`）
-}
cellAt : Site -> Int -> Int -> Maybe Cell
cellAt site x y =
    if x < 0 || y < 0 || x >= cols || y >= rows then
        Nothing

    else
        Just (Cell site (y * cols + x))


{-| ずらした位置のマス（盤面の外なら `Nothing`）
-}
offset : ( Int, Int ) -> Cell -> Maybe Cell
offset ( dx, dy ) (Cell site i) =
    cellAt site (modBy cols i + dx) (i // cols + dy)


{-| マスの情報。`Cell` は盤面の中でしか作れないので必ずある
-}
tileAt : Cell -> Tile
tileAt (Cell site i) =
    Array.get i (chartOf site).tiles |> Maybe.withDefault firstTile


{-| 既定値用。呼ぶたびに作り直さないよう、ここで1回だけ作る
-}
firstTile : Tile
firstTile =
    makeTile ValleyPond Array.empty (always Nothing) 0


{-| 池の中かどうかを判定する
-}
water : Cell -> Maybe WaterCell
water cell =
    (tileAt cell).water


{-| どの池のマスか
-}
siteOf : Cell -> Site
siteOf (Cell site _) =
    site


cellOf : WaterCell -> Cell
cellOf (WaterCell site k) =
    Cell site (Array.get k (chartOf site).waterGrid |> Maybe.withDefault 0)


waterTile : WaterCell -> Tile
waterTile =
    cellOf >> tileAt


{-| 池の中のすべてのマス（左上から右下の順）
-}
waterCells : Site -> List WaterCell
waterCells =
    chartOf >> .waterCells


{-| 池の中のマスの1つ（池には必ず水域がある）。入れ物の既定値を作るのに使う
-}
anyWaterCell : Site -> WaterCell
anyWaterCell site =
    WaterCell site 0


{-| 水路口のある所：堤のきわの、中央から少し右のマス。水路を上ってきたザリガニは、ここから入る
-}
outfall : Site -> WaterCell
outfall site =
    waterCells site
        |> List.sortBy (\wc -> waterTile wc |> (\t -> 100 * (rows - t.y) + abs (t.x - 15)))
        |> List.head
        |> Maybe.withDefault (anyWaterCell site)


{-| 池の中の通し番号（入れ物の実装用。番号から `WaterCell` を作り直すには `waterCellAt`）
-}
ordinal : WaterCell -> Int
ordinal (WaterCell _ k) =
    k


{-| 池の中心から見たマスの向き（ラジアン、0〜2π）。
画面の右を0として、時計回りに増える。罠ごとの捕獲数を順に見せるのに使う
-}
bearing : WaterCell -> Float
bearing wc =
    let
        (Cell site i) =
            cellOf wc

        centroid =
            (chartOf site).centroid

        a =
            atan2 (toFloat (i // cols) - centroid.y) (toFloat (modBy cols i) - centroid.x)
    in
    if a < 0 then
        a + 2 * pi

    else
        a


waterCellAt : Site -> Int -> Maybe WaterCell
waterCellAt site k =
    if k >= 0 && k < waterTileCount site then
        Just (WaterCell site k)

    else
        Nothing


{-| 盤面のすべてのマス（描画用。左上から右下の順）
-}
allTiles : Site -> List Tile
allTiles =
    chartOf >> .tiles >> Array.toList


isWater : Tile -> Bool
isWater t =
    t.terrain == Water


waterTileCount : Site -> Int
waterTileCount =
    chartOf >> .waterGrid >> Array.length


{-| 谷池を1としたときの広さ。在来種の数など、池の広さで決まるものに掛ける
-}
roominess : Site -> Float
roominess site =
    toFloat (waterTileCount site) / toFloat (waterTileCount ValleyPond)


{-| 広さ（m²）
-}
squareMeters : Site -> Float
squareMeters site =
    toFloat (waterTileCount site) * cellArea


{-| いちばん深い所の水深（m）
-}
deepest : Site -> Float
deepest site =
    waterCells site |> List.map (waterTile >> .baseDepth) |> List.maximum |> Maybe.withDefault 0


{-| 池干しで下げられる水位の最大値（m）。
最深部（釜場）にだけ小さな水たまりが残る。
-}
maxDrawdown : Site -> Float
maxDrawdown site =
    case site of
        ValleyPond ->
            1.4

        TerracePond ->
            0.6

        FringePond ->
            0.8

        LakePond ->
            1.4



-- GEOMETRY


{-| 池の形（だ円の半径）と深さ。`shoal` は岸の深さ、`slope` は沖に向かって深くなる度合い（m）
-}
basin : Site -> { halfWidth : Float, length : Float, shoal : Float, slope : Float }
basin site =
    case site of
        ValleyPond ->
            { halfWidth = 11.8, length = 13.6, shoal = 0.1, slope = 1.45 }

        TerracePond ->
            { halfWidth = 4.4, length = 5, shoal = 0.1, slope = 0.62 }

        FringePond ->
            { halfWidth = 6.2, length = 6.4, shoal = 0.1, slope = 0.85 }

        LakePond ->
            { halfWidth = 11.8, length = 13.6, shoal = 0.1, slope = 1.45 }


normalizedRadius : Site -> Int -> Int -> Float
normalizedRadius site x y =
    let
        shape =
            basin site

        fx =
            (toFloat x + 0.5 - 12) / shape.halfWidth

        fy =
            (toFloat y + 0.5 - 14) / shape.length

        -- 下の大きな池の岸は、谷あいのため池と左右が逆
        theta =
            if site == LakePond then
                atan2 fy -fx

            else
                atan2 fy fx

        wobble =
            1 + 0.07 * sin (3 * theta + 0.4) + 0.05 * sin (7 * theta + 1.3)
    in
    sqrt (fx * fx + fy * fy) * wobble


terrainAt : Site -> Int -> Terrain
terrainAt site i =
    let
        x =
            modBy cols i

        y =
            i // cols
    in
    if y == 14 && x >= 1 && x <= 22 then
        Embankment

    else if y <= 13 && normalizedRadius site x y < 1 then
        Water

    else
        Land


depthAt : Site -> Int -> Int -> Float
depthAt site x y =
    let
        { shoal, slope } =
            basin site

        r =
            min 1 (normalizedRadius site x y)

        towardDam =
            0.5 + 0.5 * (toFloat y / 13)
    in
    shoal + slope * (1 - r) * towardDam


makeTile : Site -> Array Terrain -> (Int -> Maybe WaterCell) -> Int -> Tile
makeTile site terrainArray waterAt i =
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
    , cell = Cell site i
    , water = waterAt i
    , x = x
    , y = y
    , terrain = terrain
    , baseDepth =
        if terrain == Water then
            depthAt site x y

        else
            0
    , shore = shore
    }



-- NEIGHBORHOOD


{-| 4近傍の水域マス
-}
neighbors : WaterCell -> List WaterCell
neighbors (WaterCell site k) =
    Array.get k (chartOf site).neighbors |> Maybe.withDefault []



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

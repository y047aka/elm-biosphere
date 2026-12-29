module View.Scene.Ground exposing (Look, Valley(..), valleyOf, pondsIn, isUpper, upperOf, lowerOf, besideCanal, canal, canalLevel, climb, bedOf, centerOf, spotOf, extent, height, image, inPaddy, lay, levelAt, origin, riceRow, shoreAt, terraceRows, terrain, waterVertices)

{-| 立体の池の地形。

`Domain.Pond` の深さと地形から、なめらかな高さの面を作る。
深さは見やすいように、実際の比率より少し深く描く。
谷は2つある。1つ目の谷には2つの池が並ぶ。手前に谷あいのため池、その奥の一段高い所に棚田の小さな池。
谷ぜんぶの座標は、谷あいのため池の座標と同じ。棚田の小さな池は、`origin` だけずらした自分の座標を持つ。
いちばん奥は里山の斜面、いちばん手前は堤の下の田んぼ。棚田の池の前後には、石垣で区切った田んぼが段々に続く。
2つ目の谷は、里はずれの池と、水路でつながった下の大きな池。2つの池を大きく写せるよう、間と手前の田んぼは描かない。

-}

import Array exposing (Array)
import Domain.Calendar exposing (Season(..))
import Domain.Pond as Pond exposing (Cell, Site(..), Terrain(..), Tile)
import Domain.Waterway as Waterway
import Length exposing (Meters)
import Point3d
import Scene3d.Mesh as Mesh
import TriangularMesh
import Vector3d
import View.Scene.Palette as Palette exposing (hash)
import View.Scene.Shape exposing (Space)


type alias Look =
    Palette.Look


{-| 風景をひとまとめに作る単位
-}
type Valley
    = Hillside -- 棚田の小さな池と、谷あいのため池
    | Lakeside -- 里はずれの池と、下の大きな池


valleyOf : Site -> Valley
valleyOf site =
    if site == FringePond || site == LakePond then
        Lakeside

    else
        Hillside


{-| その谷にある池。奥の一段高い所の小さな池から順に
-}
pondsIn : Valley -> List Site
pondsIn valley =
    [ upperOf valley, lowerOf valley ]


upperOf : Valley -> Site
upperOf valley =
    case valley of
        Hillside ->
            TerracePond

        Lakeside ->
            FringePond


lowerOf : Valley -> Site
lowerOf valley =
    case valley of
        Hillside ->
            ValleyPond

        Lakeside ->
            LakePond


{-| 奥の一段高い所にある池か
-}
isUpper : Site -> Bool
isUpper site =
    upperOf (valleyOf site) == site


{-| 地形の広がり
-}
extent : { west : Float, east : Float, south : Float, north : Float }
extent =
    { west = -34, east = 34, south = -19, north = 46 }


{-| 池の座標の原点が、谷のどこにあるか
-}
origin : Site -> { x : Float, y : Float, z : Float }
origin site =
    case site of
        ValleyPond ->
            { x = 0, y = 0, z = 0 }

        TerracePond ->
            { x = -1.5, y = 19, z = 1.85 }

        FringePond ->
            -- 2つの池を大きく写せるよう、間の水田を省いて近づける
            { x = -1.5, y = 16, z = 1.3 }

        LakePond ->
            { x = 0, y = 0, z = 0 }


{-| マスの中心の位置（その池の座標）
-}
centerOf : Tile -> ( Float, Float )
centerOf t =
    ( toFloat t.x - 11.5, 7.5 - toFloat t.y )


{-| 盤面のマスの座標（小数も可）→ その池の座標
-}
spotOf : ( Float, Float ) -> ( Float, Float )
spotOf ( x, y ) =
    ( x - 11.5, 7.5 - y )


{-| 深さ（m）→ 池底の高さ
-}
bedAt : Float -> Float
bedAt depth =
    -0.12 - 0.85 * depth


bedOf : Tile -> Float
bedOf t =
    bedAt t.baseDepth


{-| 水位の下がり（m）→ 水面の高さ。底の高さと同じ縮尺なので、干上がるマスは `Pond.footing` とほぼ合う。
池干しのとき取水口の前に残る水たまりが見えるよう、わずかに高くする
-}
levelAt : Float -> Float
levelAt drawdown =
    if drawdown < 0.1 then
        -2.05 * drawdown

    else
        bedAt drawdown + 0.05


{-| 盤面のマスごとの高さ
-}
cellHeights : Site -> Array Float
cellHeights site =
    case site of
        ValleyPond ->
            valleyHeights

        TerracePond ->
            terraceHeights

        FringePond ->
            fringeHeights

        LakePond ->
            lakeHeights


valleyHeights : Array Float
valleyHeights =
    survey ValleyPond


terraceHeights : Array Float
terraceHeights =
    survey TerracePond


fringeHeights : Array Float
fringeHeights =
    survey FringePond


lakeHeights : Array Float
lakeHeights =
    survey LakePond


{-| 棚田の段の高さ。`y` は奥行き方向の位置（マスの中心）。石垣は段の手前の1マスに立つ
-}
lift : Site -> Float -> Float
lift site y =
    case site of
        ValleyPond ->
            0

        TerracePond ->
            if y < 3 then
                0

            else if y < 6 then
                0.6

            else if y < 9 then
                1.2

            else
                1.8

        _ ->
            0


{-| 棚田の田んぼがある帯（奥行き方向の範囲）
-}
bands : Site -> List ( Float, Float )
bands site =
    case site of
        ValleyPond ->
            []

        TerracePond ->
            [ ( -10.65, -8.85 ), ( 3.6, 5.45 ), ( 6.6, 8.45 ) ]

        FringePond ->
            []

        LakePond ->
            []


{-| `x` は横の位置、`mouth` は堤の下の水路口、`net` は網を張る所、`sump` は途中の集水ます（あれば）、`front` は手前の端
-}
type alias Canal =
    { x : Float, mouth : Float, net : Float, sump : Maybe Float, front : Float }


{-| 水路。描くたびに何度も使うので、谷ごとに1度だけ求める
-}
canal : Valley -> Canal
canal valley =
    case valley of
        Hillside ->
            hillsideCanal

        Lakeside ->
            lakesideCanal


hillsideCanal : Canal
hillsideCanal =
    dig Hillside


lakesideCanal : Canal
lakesideCanal =
    dig Lakeside


{-| 上の池の堤の下から、下の池へ向かう水路（上の池の座標）
-}
dig : Valley -> Canal
dig valley =
    let
        x =
            3.5

        o =
            origin (upperOf valley)

        front =
            shoreAt (lowerOf valley) (o.x + x) - o.y - 0.2
    in
    { x = x
    , mouth = -7.5
    , net = climb front Waterway.netAt
    , sump =
        case valley of
            Hillside ->
                Just -9.7

            Lakeside ->
                Nothing
    , front = front
    }


{-| 水路を上る道のり（下の端が0、池に入る所が1）→ 奥行き方向の位置。`front` は水路の手前の端
-}
climb : Float -> Float -> Float
climb front at =
    let
        bottom =
            front + 0.3
    in
    bottom + (-5.9 - bottom) * at


{-| 水路の水面の高さ（上の池の座標）。段々に合わせて下り、下の池の水面で終わる
-}
canalLevel : Valley -> Float -> Float
canalLevel valley y =
    let
        site =
            upperOf valley

        { x, mouth } =
            canal valley
    in
    max (0.01 - (origin site).z) (height site x (min mouth y) + 0.19)


{-| 水路のきわか（田んぼ・草・花・人を置かない所）
-}
besideCanal : Site -> Float -> Float -> Bool
besideCanal site x0 y0 =
    let
        valley =
            valleyOf site

        ( here, there ) =
            ( origin site, origin (upperOf valley) )

        ( x, y ) =
            ( x0 + here.x - there.x, y0 + here.y - there.y )

        way =
            canal valley

        bySump =
            case way.sump of
                Just sump ->
                    abs (x - way.x) < 1.25 && abs (y - sump) < 1.1

                Nothing ->
                    False
    in
    (y < way.mouth + 0.6)
        && (y > way.front - 0.6)
        && (abs (x - way.x) < 0.95 || bySump)


{-| 横の位置 `x` での、奥の岸の奥行き方向の位置
-}
shoreAt : Site -> Float -> Float
shoreAt site x =
    let
        down y =
            if y < -5 || height site x y < 0 then
                y

            else
                down (y - 0.1)
    in
    down 8


{-| 田んぼの中か
-}
inPaddy : Site -> Float -> Float -> Bool
inPaddy site x y =
    abs x < 13 && List.any (\( from, to ) -> y > from - 0.9 && y < to + 0.2) (bands site)


{-| 棚田の稲の列の、奥行き方向の位置
-}
terraceRows : Site -> List Float
terraceRows site =
    bands site |> List.concatMap (\( from, _ ) -> List.range 0 3 |> List.map (\k -> from + 0.25 + 0.45 * toFloat k))


survey : Site -> Array Float
survey site =
    Pond.allTiles site
        |> List.map
            (\t ->
                case t.terrain of
                    Water ->
                        bedOf t

                    Embankment ->
                        0.45

                    Land ->
                        if t.y == Pond.rows - 1 then
                            -0.1

                        else
                            0.4
                                + lift site (Tuple.second (centerOf t))
                                + (if t.y < 6 && site == TerracePond then
                                    -- 棚田は平ら
                                    0

                                   else
                                    0.12 * hash (t.seed * 5)
                                  )
            )
        |> Array.fromList


outside : Site -> Float -> Float -> Float
outside site x y =
    let
        rise from to v =
            let
                k =
                    clamp 0 1 ((v - from) / (to - from))
            in
            k * k * (3 - 2 * k)
    in
    if y < -7 then
        -0.35

    else
        0.44 + lift site y + 4.2 * rise 9 21 y + 1.5 * rise 21 32 y + 1.6 * rise 14 24 (abs x) + 0.12 * sin (x * 1.3) * cos (y * 0.9)


{-| 谷の地面の高さ（その池の座標で）
-}
height : Site -> Float -> Float -> Float
height site x y =
    let
        o =
            origin site
    in
    lay (valleyOf site) (x + o.x) (y + o.y) - o.z


{-| 上の池の地形と、下の池の地形を、段々の田んぼを挟んでつないだ、谷ぜんぶの地面の高さ
-}
lay : Valley -> Float -> Float -> Float
lay valley x y =
    let
        lower v =
            own (lowerOf valley) x v

        o =
            origin (upperOf valley)

        upper v =
            o.z + own (upperOf valley) (x - o.x) (v - o.y)

        k from to =
            clamp 0 1 ((y - from) / (to - from)) |> (\v -> v * v * (3 - 2 * v))

        side =
            clamp 0 1 ((abs x - 14) / 10) |> (\v -> 1.6 * v * v * (3 - 2 * v))

        -- 2つの池の間の、田んぼの段
        band =
            0.95 + side
    in
    if valley == Lakeside then
        -- 2つの池が隣り合い、石垣1つで段になる
        lower (min 7.2 y) * (1 - k 7.2 7.8) + upper (max 7.8 y) * k 7.2 7.8

    else if y <= 7.6 then
        lower y

    else if y >= 10.8 then
        upper y

    else if y < 9 then
        lower 7.6 * (1 - k 7.6 8.2) + band * k 7.6 8.2

    else
        band * (1 - k 10.2 10.8) + upper 10.8 * k 10.2 10.8


{-| 1つの池だけの地形
-}
own : Site -> Float -> Float -> Float
own site x y =
    let
        ( gx, gy ) =
            ( x + 11.5, 7.5 - y )

        ( ix, iy ) =
            ( floor gx, floor gy )

        ease k =
            k * k * (3 - 2 * k)

        ( kx, ky ) =
            ( ease (gx - toFloat ix), ease (gy - toFloat iy) )

        at cx cy =
            if cx < 0 || cy < 0 || cx >= Pond.cols || cy >= Pond.rows then
                outside site (toFloat cx - 11.5) (7.5 - toFloat cy)

            else
                Array.get (cy * Pond.cols + cx) (cellHeights site) |> Maybe.withDefault 0

        mix a b k =
            a + (b - a) * k
    in
    mix
        (mix (at ix iy) (at (ix + 1) iy) kx)
        (mix (at ix (iy + 1)) (at (ix + 1) (iy + 1)) kx)
        ky


step : Float
step =
    0.4


grid : (Float -> Float -> a) -> { west : Float, east : Float, south : Float, north : Float } -> TriangularMesh.TriangularMesh a
grid vertex area =
    let
        nx =
            round ((area.east - area.west) / step)

        ny =
            round ((area.north - area.south) / step)
    in
    TriangularMesh.grid nx
        ny
        (\u v -> vertex (area.west + u * (area.east - area.west)) (area.south + v * (area.north - area.south)))


terrain : Valley -> Mesh.Textured Space
terrain valley =
    grid
        (\x y ->
            let
                d =
                    0.2
            in
            { position = Point3d.meters x y (lay valley x y)
            , normal =
                Vector3d.unitless
                    ((lay valley (x - d) y - lay valley (x + d) y) / (2 * d))
                    ((lay valley x (y - d) - lay valley x (y + d)) / (2 * d))
                    1
                    |> Vector3d.normalize
            , uv =
                ( (x - extent.west) / (extent.east - extent.west)
                , (y - extent.south) / (extent.north - extent.south)
                )
            }
        )
        extent
        |> Mesh.texturedFaces


{-| 水面の格子（位置と、その下の地面の高さ）
-}
waterVertices : Site -> TriangularMesh.TriangularMesh { x : Float, y : Float, ground : Float }
waterVertices site =
    grid (\x y -> { x = x, y = y, ground = height site x y }) { west = -12.8, east = 12.8, south = -6.6, north = 9 }



-- 地面の絵


{-| 田んぼの稲の列（0〜21）の奥行き方向の位置。10列目と11列目の間にあぜがある
-}
riceRow : Int -> Float
riceRow k =
    -9
        - 0.45
        * toFloat k
        - (if k > 9 then
            0.9

           else
            0
          )


{-| 地面の絵（SVG）。上から見た草地・岸の砂・池底の泥・堤の道・田んぼを、季節の色で描く
-}
image : Valley -> Season -> String
image valley season =
    let
        ( imageWidth, imageHeight ) =
            ( 2048, 2048 )

        sx =
            imageWidth / (extent.east - extent.west)

        sy =
            imageHeight / (extent.north - extent.south)

        n v =
            String.fromFloat (toFloat (round (v * 100)) / 100)

        blob color opacity ( x, y ) r =
            "<ellipse cx='" ++ n (x - extent.west) ++ "' cy='" ++ n (extent.north - y) ++ "' rx='" ++ n r ++ "' ry='" ++ n (r * 0.8) ++ "' fill='" ++ color ++ "' opacity='" ++ n opacity ++ "'/>"

        rect color ( x0, y0 ) ( x1, y1 ) =
            "<rect x='" ++ n (x0 - extent.west) ++ "' y='" ++ n (extent.north - y1) ++ "' width='" ++ n (x1 - x0) ++ "' height='" ++ n (y1 - y0) ++ "' fill='" ++ color ++ "'/>"

        c =
            colors season

        spot salt k =
            ( extent.west + (extent.east - extent.west) * hash (salt + k * 2)
            , extent.south + (extent.north - extent.south) * hash (salt + k * 2 + 1)
            )

        -- 大きな色むら
        patches =
            List.range 1 560
                |> List.map
                    (\k ->
                        blob
                            (if modBy 2 k == 0 then
                                c.grassLight

                             else
                                c.grassDark
                            )
                            0.35
                            (spot 100 k)
                            (0.6 + 1.6 * hash (k * 17))
                    )

        -- 草の葉（短い線）
        tufts =
            List.range 1 4200
                |> List.map
                    (\k ->
                        let
                            ( x, y ) =
                                spot 5000 k
                        in
                        "<path d='M" ++ n (x - extent.west) ++ " " ++ n (extent.north - y) ++ "l-.07 -.17m.07 .17l.01 -.22m-.01 .22l.08 -.16' stroke='" ++ (if modBy 3 k == 0 then c.grassDark else c.grassLight) ++ "'/>"
                    )

        flowers =
            List.range 1 c.flowerCount
                |> List.map (\k -> blob (if modBy 3 k == 0 then c.flower2 else c.flower) 0.95 (spot 20000 k) 0.065)

        middle site t =
            centerOf t |> Tuple.mapBoth ((+) (origin site).x) ((+) (origin site).y)

        ofWater fn =
            pondsIn valley |> List.concatMap (\site -> Pond.waterCells site |> List.map (Pond.waterTile >> (\t -> fn t (middle site t))))

        shore color opacity r =
            ofWater (\_ at -> blob color opacity at r)

        pebbles =
            ofWater Tuple.pair
                |> List.filter (\( t, _ ) -> t.shore /= Pond.Offshore)
                |> List.concatMap
                    (\( t, ( x, y ) ) ->
                        List.range 1 9
                            |> List.map
                                (\k ->
                                    blob
                                        (if modBy 2 k == 0 then
                                            "#b9ab8c"

                                         else
                                            "#7d6c52"
                                        )
                                        0.8
                                        ( x - 0.8 + 1.6 * hash (t.seed * 31 + k), y - 0.8 + 1.6 * hash (t.seed * 37 + k) )
                                        (0.03 + 0.06 * hash (t.seed * 41 + k))
                                )
                    )

        upper =
            origin (upperOf valley)

        way =
            canal valley

        -- 上の池のすぐ下の石垣
        footing =
            rect "#8f8877" ( -34, upper.y - 8.8 ) ( 34, upper.y - 8.2 )
                :: (List.range 0 259 |> List.map (\k -> blob (if modBy 2 k == 0 then "#b3ab98" else "#6f6959") 0.9 ( -33.8 + 0.26 * toFloat k, upper.y - 8.7 + 0.4 * hash (k * 11) ) (0.12 + 0.06 * hash (k * 13))))

        -- 棚田：奥の段の田んぼと、手前の石垣
        terraces =
            bands (upperOf valley)
                |> List.concatMap
                    (\( from0, to0 ) ->
                        let
                            ( from, to ) =
                                ( from0 + upper.y, to0 + upper.y )
                        in
                        (rect "#8f8877" ( -34, from - 1.0 ) ( 34, from - 0.25 )
                            :: (List.range 0 259
                                    |> List.map
                                        (\k ->
                                            blob
                                                (if modBy 3 k == 0 then
                                                    "#b3ab98"

                                                 else if modBy 3 k == 1 then
                                                    "#a0988a"

                                                 else
                                                    "#6f6959"
                                                )
                                                0.9
                                                ( -33.8 + 0.26 * toFloat k + 0.1 * hash (k * 7), from - 0.9 + 0.5 * hash (k * 11 + round from) )
                                                (0.12 + 0.06 * hash (k * 13))
                                        )
                               ))
                            ++ (List.range -2 2
                                    |> List.map
                                        (\k ->
                                            let
                                                x0 =
                                                    -2.9 + 6 * toFloat k + 0.9 * (hash (k * 31 + round to) - 0.5)
                                            in
                                            rect c.paddy ( upper.x + max -13 x0, from ) ( upper.x + min 13 (x0 + 5.7), to )
                                        )
                               )
                    )

        paddies =
            rect c.ridge ( -34, -19 ) ( 34, -8.1 )
                :: (List.range -2 8
                        |> List.concatMap
                            (\k ->
                                let
                                    x0 =
                                        -23.5 + toFloat k * 6.8
                                in
                                rect c.paddy ( x0, -13.4 ) ( x0 + 6.4, -8.7 )
                                    :: rect c.paddy ( x0, -19 ) ( x0 + 6.4, -13.9 )
                                    :: (List.range 0 329
                                            |> List.map
                                                (\i ->
                                                    blob c.rice 0.9 ( x0 + 0.35 + 0.42 * toFloat (modBy 15 i), riceRow (i // 15) ) 0.13
                                                )
                                       )
                            )
                   )
    in
    String.concat
        ([ "<svg xmlns='http://www.w3.org/2000/svg' width='" ++ n imageWidth ++ "' height='" ++ n imageHeight ++ "'>"
         , "<filter id='soft' x='-20%' y='-20%' width='140%' height='140%'><feGaussianBlur stdDeviation='.45'/></filter>"
         , "<filter id='grain'><feTurbulence type='fractalNoise' baseFrequency='.035 .05' numOctaves='4' seed='3'/><feColorMatrix values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  .9 0 0 0 -.33'/></filter>"
         , "<rect width='100%' height='100%' fill='" ++ c.grass ++ "'/>"
         , "<g transform='scale(" ++ String.fromFloat sx ++ " " ++ String.fromFloat sy ++ ")'>"
         , "<g filter='url(#soft)'>"
         ]
            ++ patches
            ++ [ "</g><g fill='none' stroke-width='.045' stroke-linecap='round' opacity='.75'>" ]
            ++ tufts
            ++ [ "</g>" ]
            ++ flowers
            -- 堤の上の道
            ++ [ "<g filter='url(#soft)'>", rect c.path ( -34, upper.y - 6.85 ) ( 34, upper.y - 6.25 ), "</g>" ]
            ++ [ "<g filter='url(#soft)'>", rect c.path ( -34, -6.85 ) ( 34, -6.25 ), "</g>" ]
            ++ (if valley == Hillside then
                    paddies

                else
                    []
               )
            ++ footing
            ++ terraces
            ++ (if way.sump == Nothing then
                    []

                else
                    [ rect c.ridge ( upper.x + way.x - 1, upper.y - 10.65 ) ( upper.x + way.x + 1, upper.y - 8.85 ) ]
               )
            ++ [ "<g filter='url(#soft)'>" ]
            ++ shore c.sand 0.55 1.15
            ++ shore "#6f5638" 1 0.7
            ++ ofWater (\t at -> blob "#3f3022" (0.75 * clamp 0 1 (t.baseDepth / 1.1)) at 0.9)
            ++ [ "</g>" ]
            ++ pebbles
            ++ [ "</g><rect width='100%' height='100%' filter='url(#grain)' opacity='.38'/></svg>" ]
        )


type alias Colors =
    { grass : String
    , grassLight : String
    , grassDark : String
    , flower : String
    , flower2 : String
    , flowerCount : Int
    , path : String
    , sand : String
    , ridge : String
    , paddy : String
    , rice : String
    }


colors : Season -> Colors
colors season =
    case season of
        Spring ->
            { grass = "#8cc25a", grassLight = "#b4dc72", grassDark = "#5f9f45", flower = "#ffe45c", flower2 = "#ffffff", flowerCount = 700, path = "#d8bd86", sand = "#d3b582", ridge = "#7fae4f", paddy = "#8fb7bd", rice = "#a9d66a" }

        Summer ->
            { grass = "#6fae48", grassLight = "#93cb58", grassDark = "#46873a", flower = "#ffffff", flower2 = "#c3b4ff", flowerCount = 260, path = "#cfb27a", sand = "#c9aa76", ridge = "#5f9a43", paddy = "#4f8f3f", rice = "#8fd057" }

        Autumn ->
            { grass = "#b3a852", grassLight = "#d6c468", grassDark = "#8b8a3e", flower = "#e2622e", flower2 = "#f0b13c", flowerCount = 900, path = "#cda871", sand = "#c7a572", ridge = "#a39a4a", paddy = "#c99b36", rice = "#f4d060" }

        Winter ->
            { grass = "#dcdccb", grassLight = "#fbfcfa", grassDark = "#b5ae8a", flower = "#f6f8f8", flower2 = "#ffffff", flowerCount = 900, path = "#ddd6c4", sand = "#bda883", ridge = "#cbc8b4", paddy = "#8f7a58", rice = "#c9b27c" }

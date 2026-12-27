module View.Scene.Region exposing (Spot, extent, height, image, lowerPond, poolScale, poolVertices, scenery, spotOf, streamside, terrain, trail)

{-| 地域の地図の地形と風景：ひとつの谷に、4つのため池と棚田・田んぼ・集落がある。

水は奥の山から手前の田んぼへ流れる。棚田の小さな池は上の段々の中、谷あいのため池はその下にある。
里の池と里はずれの池は、山すその湧き水をため、下の田んぼへ送る。どの池の水も、いちばん下の大きな池に集まる。
池の大きさの比は、実際の広さにおよそ合わせた。木・家・人は、見やすいように大きく描く。
この地形は地図のための絵で、池の中の計算には使わない。

-}

import Array exposing (Array)
import Domain.Calendar exposing (Season(..))
import Domain.Pond exposing (Site(..))
import Length exposing (Meters)
import Point3d
import Scene3d.Mesh as Mesh
import TriangularMesh
import Vector3d
import View.Scene.Models as Models exposing (Model)
import View.Scene.Palette exposing (Paint(..), hash)
import View.Scene.Shape exposing (Shape, Space, ball, blade, grow, lathe, move, stick, stretch, turn)


extent : { west : Float, east : Float, south : Float, north : Float }
extent =
    { west = -20, east = 20, south = -18, north = 22 }



-- PLACES


{-| 池の場所：中心・横と奥行きの半径・水面の高さ
-}
type alias Spot =
    { x : Float, y : Float, rx : Float, ry : Float, level : Float }


spotOf : Site -> Spot
spotOf site =
    case site of
        TerracePond ->
            { x = -3.9, y = 5.4, rx = 1.3, ry = 0.85, level = 2.12 }

        ValleyPond ->
            { x = 2.5, y = 0.4, rx = 2.9, ry = 2.3, level = 1.05 }

        VillagePond ->
            { x = 3.1, y = -7.3, rx = 2.1, ry = 1.5, level = 0.18 }

        FringePond ->
            { x = -4.1, y = -9, rx = 1.6, ry = 1.05, level = 0.12 }


{-| いちばん下の大きな池。遊ぶ池ではなく、水路を上ってくるザリガニの出どころ
-}
lowerPond : Spot
lowerPond =
    { x = -0.7, y = -13.3, rx = 4.2, ry = 1.7, level = 0.02 }


spots : List Spot
spots =
    lowerPond :: List.map spotOf Domain.Pond.sites


{-| 池の中心から見た位置（0が中心、1が岸）
-}
within : Spot -> Float -> Float -> Float
within s x y =
    let
        ( dx, dy ) =
            ( (x - s.x) / s.rx, (y - s.y) / s.ry )

        a =
            atan2 dy dx

        -- 手前の堤はまっすぐに近く、奥は入り組む
        wobble =
            1 + 0.09 * sin (3 * a + 0.6 + s.x) + 0.06 * sin (5 * a + s.y)

        dam =
            if dy < 0 then
                1 + 0.35 * dy * dy

            else
                1
    in
    sqrt (dx * dx + dy * dy) * wobble * dam


{-| `from` の池から `to` の池まで、人が歩く道
-}
trail : Site -> Site -> List ( Float, Float )
trail from to =
    case ( from, to ) of
        ( VillagePond, FringePond ) ->
            fringeTrail

        ( _, FringePond ) ->
            villageTrail ++ fringeTrail

        ( _, VillagePond ) ->
            villageTrail

        _ ->
            valleyTrail


villageTrail : List ( Float, Float )
villageTrail =
    smoothed [ ( 1.9, -2.75 ), ( 0.7, -3.0 ), ( 0.3, -4.4 ), ( 0.2, -7 ), ( 0.6, -9 ), ( 2.2, -9.45 ) ]


fringeTrail : List ( Float, Float )
fringeTrail =
    smoothed [ ( 2.2, -9.45 ), ( 0.9, -9.8 ), ( -0.8, -10.3 ), ( -2.6, -10.7 ), ( -4.6, -10.55 ) ]


toTrail : Float -> Float -> Float
toTrail x y =
    List.map (\t -> distanceTo t x y) [ valleyTrail, villageTrail, fringeTrail ] |> List.minimum |> Maybe.withDefault 1000


valleyTrail : List ( Float, Float )
valleyTrail =
    smoothed [ ( -4.6, 3.95 ), ( -6.2, 3.2 ), ( -6.3, 1.7 ), ( -4.6, 0.6 ), ( -3.1, -0.5 ), ( -1.9, -2.0 ), ( 0.2, -2.75 ), ( 1.9, -2.75 ) ]


road : List ( Float, Float )
road =
    smoothed [ ( -20, -3.4 ), ( -9, -3.1 ), ( -5, -3.2 ), ( -1.9, -2.6 ), ( 1.9, -2.85 ), ( 6.5, -3.1 ), ( 11, -2.9 ), ( 20, -3.3 ) ]


{-| 沢と水路：山から上の池へ、上の池から下の池へ、里の池へは山すその湧き水。どれも、いちばん下の大きな池へ
-}
streams : List (List ( Float, Float ))
streams =
    [ smoothed [ ( -5.8, 21 ), ( -4.6, 15 ), ( -5.6, 11 ), ( -4.4, 8.4 ), ( -4.1, 6.1 ) ]
    , smoothed [ ( -3.1, 4.7 ), ( -1.9, 3.9 ), ( -1.2, 2.6 ), ( -0.2, 1.7 ), ( 0.4, 1.4 ) ]
    , smoothed [ ( 7.5, 20 ), ( 5.4, 12 ), ( 6, 7.5 ), ( 4.4, 4.6 ), ( 3.8, 2.4 ) ]
    , smoothed [ ( 1.6, -1.7 ), ( 0.2, -3.6 ), ( -1.1, -5.2 ), ( -1.2, -8 ), ( -1.1, -12 ) ]
    , smoothed [ ( 13, -5.0 ), ( 9.5, -5.3 ), ( 6.4, -5.7 ), ( 4.5, -6.6 ) ]
    , smoothed [ ( 3.6, -8.7 ), ( 3.7, -10 ), ( 3.3, -11.3 ), ( 2.2, -12.6 ) ]
    , smoothed [ ( -13, -7.2 ), ( -9.5, -7.6 ), ( -7, -7.7 ), ( -5.3, -8.5 ) ]
    , smoothed [ ( -4.3, -9.9 ), ( -4.5, -11.2 ), ( -3.6, -12.6 ) ]
    , smoothed [ ( -0.9, -14.6 ), ( -0.6, -16 ), ( 0.4, -18 ) ]
    ]


{-| 角をなめらかにする
-}
smoothed : List ( Float, Float ) -> List ( Float, Float )
smoothed points =
    let
        between k ( ax, ay ) ( bx, by ) =
            ( ax + (bx - ax) * k, ay + (by - ay) * k )

        cut ps =
            case ps of
                first :: _ ->
                    first
                        :: List.concat (List.map2 (\a b -> [ between 0.25 a b, between 0.75 a b ]) ps (List.drop 1 ps))
                        ++ List.drop (List.length ps - 1) ps

                [] ->
                    []
    in
    cut (cut points)


{-| 折れ線までの距離
-}
distanceTo : List ( Float, Float ) -> Float -> Float -> Float
distanceTo line x y =
    let
        toSegment ( ax, ay ) ( bx, by ) =
            let
                ( dx, dy ) =
                    ( bx - ax, by - ay )

                k =
                    clamp 0 1 (((x - ax) * dx + (y - ay) * dy) / max 1.0e-6 (dx * dx + dy * dy))
            in
            (x - ax - k * dx) ^ 2 + (y - ay - k * dy) ^ 2
    in
    List.map2 toSegment line (List.drop 1 line) |> List.minimum |> Maybe.withDefault 1000 |> sqrt


toStream : Float -> Float -> Float
toStream x y =
    streams |> List.map (\s -> distanceTo s x y) |> List.minimum |> Maybe.withDefault 1000



-- HEIGHT


rise : Float -> Float -> Float -> Float
rise from to v =
    let
        k =
            clamp 0 1 ((v - from) / (to - from))
    in
    k * k * (3 - 2 * k)


mix : Float -> Float -> Float -> Float
mix a b k =
    a + (b - a) * k


{-| 谷の底のなだらかな傾き
-}
slope : Float -> Float
slope y =
    0.3 + 0.19 * max 0 (y + 4)


{-| 棚田の段（奥行き方向の始まりの位置）
-}
bands : List Float
bands =
    List.range 0 7 |> List.map (\k -> 1.7 + bandDepth * toFloat k)


bandDepth : Float
bandDepth =
    0.95


{-| 棚田の中か（0〜1、縁でなめらかに消える）
-}
terraced : Float -> Float -> Float
terraced x y =
    rise -9.4 -8.6 x * (1 - rise -1.3 -0.6 x) * rise 1.3 1.7 y * (1 - rise 9 9.4 y)


land : Float -> Float -> Float
land x y =
    let
        ridges =
            5.2 * rise 7 15 (abs (x + 0.5)) + 5 * rise 9 19 y

        hills =
            ridges * (0.86 + 0.14 * sin (x * 0.9 + 1) * cos (y * 0.7))

        k =
            (y - 1.7) / bandDepth

        -- 段の手前のふちだけが石垣で、あとは平ら
        stepped =
            slope (1.7 + bandDepth * (toFloat (floor k) + rise 0 0.16 (k - toFloat (floor k))))
    in
    mix (slope y) stepped (terraced x y) + hills


{-| 土地の高さ。計算に時間がかかるので、格子点で1度だけ求め、間は補う
-}
height : Float -> Float -> Float
height x y =
    let
        ( gx, gy ) =
            ( (x - extent.west) / step, (y - extent.south) / step )

        ( ix, iy ) =
            ( floor gx, floor gy )

        ( kx, ky ) =
            ( gx - toFloat ix, gy - toFloat iy )
    in
    mix (mix (gridHeight ix iy) (gridHeight (ix + 1) iy) kx) (mix (gridHeight ix (iy + 1)) (gridHeight (ix + 1) (iy + 1)) kx) ky


step : Float
step =
    0.3125


{-| 1辺の格子の数
-}
cells : Int
cells =
    round ((extent.east - extent.west) / step)


heights : Array Float
heights =
    Array.initialize ((cells + 1) * (cells + 1))
        (\i -> survey (extent.west + step * toFloat (modBy (cells + 1) i)) (extent.south + step * toFloat (i // (cells + 1))))


gridHeight : Int -> Int -> Float
gridHeight ix iy =
    Array.get (clamp 0 cells iy * (cells + 1) + clamp 0 cells ix) heights |> Maybe.withDefault 0


{-| 土地に、沢と池を彫った高さ
-}
survey : Float -> Float -> Float
survey x y =
    let
        shape s z =
            let
                r =
                    within s x y

                bank =
                    s.level + 0.13 * rise 1 1.12 r
            in
            if r < 1 then
                s.level - 0.5 * (1 - r * r)

            else
                mix bank z (rise 1.14 1.6 r)

        carved =
            land x y - 0.13 * (1 - rise 0.1 0.32 (toStream x y))
    in
    List.foldl shape carved spots


terrain : Mesh.Textured Space
terrain =
    TriangularMesh.grid cells
        cells
        (\u v ->
            let
                ( ix, iy ) =
                    ( round (u * toFloat cells), round (v * toFloat cells) )
            in
            { position = Point3d.meters (extent.west + u * (extent.east - extent.west)) (extent.south + v * (extent.north - extent.south)) (gridHeight ix iy)
            , normal =
                Vector3d.unitless
                    ((gridHeight (ix - 1) iy - gridHeight (ix + 1) iy) / (2 * step))
                    ((gridHeight ix (iy - 1) - gridHeight ix (iy + 1)) / (2 * step))
                    1
                    |> Vector3d.normalize
            , uv = ( u, v )
            }
        )
        |> Mesh.texturedFaces


{-| 水面は、池の場面と同じシェーダーで描く。波の大きさが合うように、池の中心を原点にして引きのばした座標で作る
-}
poolScale : Float
poolScale =
    2.4


poolVertices : Spot -> TriangularMesh.TriangularMesh { x : Float, y : Float, ground : Float }
poolVertices s =
    let
        ( w, h ) =
            ( s.rx * 1.35, s.ry * 1.35 )
    in
    TriangularMesh.grid 48
        40
        (\u v ->
            let
                ( dx, dy ) =
                    ( w * (2 * u - 1), h * (2 * v - 1) )
            in
            { x = dx * poolScale
            , y = dy * poolScale
            , ground =
                -- 堤の下は水面より低いので、岸の外には水を張らない
                if within s (s.x + dx) (s.y + dy) > 1.06 then
                    0.3

                else
                    (survey (s.x + dx) (s.y + dy) - s.level) * poolScale
            }
        )


{-| 岸ぎわの場所。`k` ごとに岸に沿って散らばり、`depth` が大きいほど池の中ほどに寄る
-}
streamside : Site -> Int -> Float -> ( Float, Float )
streamside site k depth =
    let
        s =
            spotOf site

        a =
            2.4 * toFloat k + 0.7

        reach n r =
            -- 岸のすぐ内側まで縮める
            if n <= 0 || within s (s.x + r * s.rx * cos a) (s.y + r * s.ry * sin a) < 1 - depth then
                r

            else
                reach (n - 1) (r * 0.93)

        r1 =
            reach 20 1.1
    in
    ( s.x + r1 * s.rx * cos a, s.y + r1 * s.ry * sin a )



-- SCENERY


{-| 手前の田んぼの区画（左・手前・幅・奥行き）
-}
fields : List ( ( Float, Float ), ( Float, Float ) )
fields =
    [ -4.2, -6.3, -8.4, -10.5, -12.6, -14.7, -16.8 ]
        |> List.concatMap
            (\top ->
                List.range -6 5
                    |> List.map (\k -> ( ( toFloat k * 3.1 + 0.35 * sin (top + toFloat k), top - 1.85 ), ( 2.8, 1.85 ) ))
            )
        |> List.filter
            (\( ( x, y ), ( w, h ) ) ->
                (List.range 0 4 |> List.all (\i -> toStream (x + w * toFloat i / 4) (y + h / 2) > 0.75))
                    && not (inVillage (x + w / 2) (y + h / 2))
                    && (corners ( ( x, y ), ( w, h ) ) |> List.all (\( cx, cy ) -> within (spotOf VillagePond) cx cy > 1.32 && within (spotOf FringePond) cx cy > 1.36 && within lowerPond cx cy > 1.25 && min (distanceTo villageTrail cx cy) (distanceTo fringeTrail cx cy) > 0.3))
            )


corners : ( ( Float, Float ), ( Float, Float ) ) -> List ( Float, Float )
corners ( ( x, y ), ( w, h ) ) =
    List.range 0 8 |> List.map (\i -> ( x + w * toFloat (modBy 3 i) / 2, y + h * toFloat (i // 3) / 2 ))


inVillage : Float -> Float -> Bool
inVillage x y =
    x < -3.6 && x > -10.4 && y > -6.4 && y < -3.4


terraceFields : List ( ( Float, Float ), ( Float, Float ) )
terraceFields =
    bands
        |> List.concatMap
            (\from ->
                List.range 0 10
                    |> List.map (\k -> ( ( -8.5 + 0.7 * toFloat k, from + 0.2 ), ( 0.7, bandDepth - 0.24 ) ))
            )
        |> List.filter
            (\( ( x, y ), ( w, h ) ) ->
                let
                    ( cx, cy ) =
                        ( x + w / 2, y + h / 2 )
                in
                within (spotOf TerracePond) cx cy > 1.5 && toTrail cx cy > 0.6 && toStream cx cy > 0.6 && cy < 9
            )


houses : List { x : Float, y : Float, facing : Float }
houses =
    [ { x = -5.2, y = -4.5, facing = 0.1 }
    , { x = -7.2, y = -4.3, facing = -0.15 }
    , { x = -9, y = -4.6, facing = 0.2 }
    , { x = -6.3, y = -5.8, facing = 0.05 }
    , { x = -8.3, y = -5.9, facing = -0.1 }
    , { x = 7.6, y = -2.0, facing = -0.25 }
    ]


{-| 木は数が多く小さいので、粗い形で済ませる。種で形と色が変わる
-}
tree : Int -> Shape
tree seed =
    let
        r k =
            hash (seed * 37 + k)

        size =
            0.42 + 0.24 * r 1

        paint =
            if r 2 < 0.12 then
                Blossom

            else if r 2 < 0.55 then
                Leaf

            else
                LeafWarm
    in
    (if r 3 < 0.3 then
        lathe 6 Pine [ ( 0, 0.2, 0 ), ( 0.6, 0.25, 0.2 ), ( 0.16, 1.2, 0.7 ), ( 0.42, 1.2, 0.45 ), ( 0, 2.1, 1 ) ]

     else
        (ball 7 4 paint |> stretch 0.78 0.78 0.7 |> move 0 0 0.85)
            ++ (ball 6 3 paint |> stretch 0.5 0.5 0.45 |> move 0.45 -0.3 0.55)
            ++ stick 4 Bark ( 0.1, 0.1 ) ( 0, 0, -0.3 ) ( 0, 0, 0.5 )
    )
        |> turn (6 * r 4)
        |> grow size


trees : List ( Int, Float, Float )
trees =
    List.range 0 29
        |> List.concatMap
            (\j ->
                List.range 0 35
                    |> List.map
                        (\i ->
                            let
                                seed =
                                    j * 40 + i
                            in
                            ( seed
                            , extent.west + 0.6 + 1.08 * toFloat i + 0.8 * (hash (seed * 3) - 0.5)
                            , -11.5 + 1.08 * toFloat j + 0.8 * (hash (seed * 5) - 0.5)
                            )
                        )
            )
        |> List.filter
            (\( seed, x, y ) ->
                let
                    -- 尾根ほど木が多い。池と道が隠れる手前には植えない
                    wooded =
                        max (rise 7.5 10 (abs (x + 0.5))) (rise 9.2 11 y)

                    open =
                        List.all (\s -> within s x y > 1.45 && not (abs (x - s.x) < s.rx + 0.2 && y < s.y && y > s.y - s.ry - 1.6)) spots
                in
                hash (seed * 11) < 0.1 + 0.85 * wooded
                    && (y > -3.6 || abs x > 13.5)
                    && open
                    && terraced x y < 0.05
                    && toStream x y > 0.45
                    && toTrail x y > 0.6
                    && distanceTo road x y > 0.6
                    && not (abs (x - 7.6) < 1.3 && abs (y + 2) < 1.2)
            )


scenery : Model
scenery =
    let
        planted x y =
            move x y (height x y)

        home h =
            Models.hut |> grow 0.5 |> turn h.facing |> planted h.x h.y

        ricePlants =
            (fields |> List.filter (\( ( x, y ), _ ) -> y > -11 && abs x < 13))
                ++ terraceFields
                |> List.indexedMap
                    (\n ( ( x, y ), ( w, h ) ) ->
                        let
                            ( across, along ) =
                                ( round (w / 0.35), round (h / 0.35) )
                        in
                        List.range 0 (across * along - 1)
                            |> List.concatMap
                                (\i ->
                                    planted
                                        (x + w * (toFloat (modBy across i) + 0.5) / toFloat across)
                                        (y + h * (toFloat (i // across) + 0.5) / toFloat along)
                                        (blade Blade 0.05 ( 0.05 * (hash (i + n) - 0.5), 0.02, 0.17 ))
                                )
                    )
                |> List.concat

        shrubs =
            List.range 1 60
                |> List.concatMap
                    (\k ->
                        let
                            ( x, y ) =
                                ( -9 + 18 * hash (k * 7 + 1), -3 + 12 * hash (k * 11 + 2) )
                        in
                        if List.all (\s -> within s x y > 1.35) spots && terraced x y < 0.05 && toStream x y > 0.35 && toTrail x y > 0.4 && distanceTo road x y > 0.4 then
                            planted x y (Models.bush (if modBy 2 k == 0 then Leaf else LeafWarm) (0.4 + 0.25 * hash (k * 3)))

                        else
                            []
                    )

        reeds =
            List.concatMap
                (\site ->
                    List.range 1 (if site == TerracePond then 12 else 26)
                        |> List.concatMap
                            (\k ->
                                let
                                    ( x, y ) =
                                        streamside site k -0.06
                                in
                                if y > (spotOf site).y - 0.3 then
                                    planted x y (stick 3 Reed ( 0.03, 0.01 ) ( 0, 0, 0 ) ( 0.05, 0, 0.32 ) ++ stick 3 Reed ( 0.03, 0.008 ) ( 0.06, 0, 0 ) ( 0.16, 0.02, 0.26 ))

                                else
                                    []
                            )
                )
                Domain.Pond.sites
    in
    Models.shaded
        [ List.concatMap (\( seed, x, y ) -> planted x y (tree seed)) trees
        , List.concatMap home houses
        , ricePlants
        , shrubs
        , reeds
        ]
        [ trees
            |> List.filter (\( _, x, y ) -> abs x < 13 && y < 13)
            |> List.concatMap (\( seed, x, y ) -> planted x y (ball 5 3 Leaf |> stretch 0.36 0.36 0.34 |> grow (0.8 + 0.5 * hash (seed * 37 + 1)) |> move 0 0 0.42))
        , List.concatMap (\h -> planted h.x h.y (lathe 4 Thatch [ ( 0, 0, 0 ), ( 0.62, 0, 0 ), ( 0.7, 0.42, 0 ), ( 0, 0.8, 0 ) ] |> turn (pi / 4 + h.facing) |> stretch 1.3 1 1)) houses
        ]



-- 地面の絵


image : Season -> String
image season =
    let
        size =
            1024

        span =
            extent.east - extent.west

        n v =
            String.fromFloat (toFloat (round (v * 100)) / 100)

        ( px, py ) =
            ( \x -> n (x - extent.west), \y -> n (extent.north - y) )

        c =
            colors season

        rect color ( ( x, y ), ( w, h ) ) =
            "<rect x='" ++ px x ++ "' y='" ++ py (y + h) ++ "' width='" ++ n w ++ "' height='" ++ n h ++ "' rx='.08' fill='" ++ color ++ "'/>"

        blob color opacity ( x, y ) r =
            "<circle cx='" ++ px x ++ "' cy='" ++ py y ++ "' r='" ++ n r ++ "' fill='" ++ color ++ "' opacity='" ++ n opacity ++ "'/>"

        line color width points =
            "<polyline fill='none' stroke-linecap='round' stroke-linejoin='round' stroke='"
                ++ color
                ++ "' stroke-width='"
                ++ n width
                ++ "' points='"
                ++ String.join " " (List.map (\( x, y ) -> px x ++ "," ++ py y) points)
                ++ "'/>"

        -- 池の岸の形をなぞる
        shore color opacity r s =
            "<polygon opacity='"
                ++ n opacity
                ++ "' fill='"
                ++ color
                ++ "' points='"
                ++ (List.range 0 47
                        |> List.map
                            (\k ->
                                let
                                    a =
                                        2 * pi * toFloat k / 48

                                    far =
                                        r / max 0.1 (within s (s.x + s.rx * cos a) (s.y + s.ry * sin a))
                                in
                                px (s.x + far * s.rx * cos a) ++ "," ++ py (s.y + far * s.ry * sin a)
                            )
                        |> String.join " "
                   )
                ++ "'/>"

        spot salt k =
            ( extent.west + span * hash (salt + k * 2), extent.south + span * hash (salt + k * 2 + 1) )

        walls =
            bands
                |> List.concatMap
                    (\from ->
                        rect "#8f8877" ( ( -9, from - 0.03 ), ( 8, 0.19 ) )
                            :: (List.range 0 52 |> List.map (\k -> blob (if modBy 2 k == 0 then "#b3ab98" else "#6f6959") 0.9 ( -8.95 + 0.15 * toFloat k, from + 0.06 + 0.06 * hash (k * 7) ) 0.06))
                    )
    in
    String.concat
        ([ "<svg xmlns='http://www.w3.org/2000/svg' width='" ++ n size ++ "' height='" ++ n size ++ "'>"
         , "<filter id='soft' x='-20%' y='-20%' width='140%' height='140%'><feGaussianBlur stdDeviation='.12'/></filter>"
         , "<filter id='grain'><feTurbulence type='fractalNoise' baseFrequency='.04 .05' numOctaves='3' seed='5'/><feColorMatrix values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  .9 0 0 0 -.33'/></filter>"
         , "<rect width='100%' height='100%' fill='" ++ c.grass ++ "'/><g transform='scale(" ++ String.fromFloat (size / span) ++ ")'><g filter='url(#soft)'>"
         ]
            ++ (List.range 1 850 |> List.map (\k -> blob (if modBy 2 k == 0 then c.light else c.dark) 0.35 (spot 100 k) (0.25 + 0.7 * hash (k * 17))))
            ++ [ "</g>" ]
            ++ walls
            ++ List.map (rect c.ridge) (List.map (\( ( x, y ), ( w, h ) ) -> ( ( x - 0.15, y - 0.13 ), ( w + 0.3, h + 0.26 ) )) fields)
            ++ List.map (rect c.paddy) (fields ++ terraceFields)
            ++ [ "<g filter='url(#soft)'>" ]
            ++ [ line c.path 0.4 road, line c.path 0.3 valleyTrail, line c.path 0.3 villageTrail, line c.path 0.3 fringeTrail ]
            ++ List.map (line "#8a7a58" 0.5) streams
            ++ [ "</g>" ]
            ++ List.map (line c.water 0.22) streams
            ++ List.map (line "#eafaff" 0.05) streams
            ++ [ "<g filter='url(#soft)'>" ]
            ++ List.concatMap (\s -> [ shore c.sand 0.9 1.14 s, shore "#6f5638" 1 0.97 s, shore "#3f3022" 0.7 0.6 s ]) spots
            ++ [ "</g></g><rect width='100%' height='100%' filter='url(#grain)' opacity='.3'/></svg>" ]
        )


colors : Season -> { grass : String, light : String, dark : String, path : String, sand : String, ridge : String, paddy : String, water : String }
colors season =
    case season of
        Spring ->
            { grass = "#8cc25a", light = "#b4dc72", dark = "#5f9f45", path = "#e2c78f", sand = "#d3b582", ridge = "#7fae4f", paddy = "#8fc0cc", water = "#7cc4dc" }

        Summer ->
            { grass = "#6fae48", light = "#93cb58", dark = "#46873a", path = "#d8bc84", sand = "#c9aa76", ridge = "#5f9a43", paddy = "#5fa04a", water = "#5fb4d8" }

        Autumn ->
            { grass = "#b3a852", light = "#d6c468", dark = "#8b8a3e", path = "#d6b27a", sand = "#c7a572", ridge = "#a39a4a", paddy = "#dcb040", water = "#7fb6cc" }

        Winter ->
            { grass = "#dcdccb", light = "#fbfcfa", dark = "#b5ae8a", path = "#e6e0cf", sand = "#bda883", ridge = "#cbc8b4", paddy = "#a08c6a", water = "#9cc6d6" }

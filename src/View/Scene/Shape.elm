module View.Scene.Shape exposing
    ( Shape, Space
    , ball, blade, box, disc, lathe, stick
    , grow, move, stretch, tilt, turn
    , mesh, shadow
    )

{-| 立体の部品を組み立てるための小さな道具。

部品（`Shape`）は三角形の集まりで、つなげて（`List.concat`）1つのメッシュにできる。
色は `Paint` ごとの縦の帯を1枚の画像に並べたもの（`View.Scene.Palette`）から取るので、
色の違う部品をまとめても描画は1回で済む。

座標は、1マス = 1、右が +x、奥（上流）が +y、上が +z。

-}

import Length exposing (Meters)
import Point3d exposing (Point3d)
import Scene3d.Mesh as Mesh
import TriangularMesh
import Vector3d
import View.Scene.Palette as Palette exposing (Paint)


type Space
    = Space


type alias Vertex =
    { x : Float
    , y : Float
    , z : Float
    , nx : Float
    , ny : Float
    , nz : Float
    , u : Float
    , v : Float
    }


type alias Shape =
    List ( Vertex, Vertex, Vertex )



-- PRIMITIVES


{-| ろくろ：断面（半径・高さ・明るさ 0〜1）を下から順に並べ、z軸のまわりに回す
-}
lathe : Int -> Paint -> List ( Float, Float, Float ) -> Shape
lathe sides paint profile =
    let
        u =
            Palette.column paint

        ring ( r, z, shade ) ( dr, dz ) =
            let
                len =
                    max 1.0e-6 (sqrt (dr * dr + dz * dz))
            in
            List.range 0 sides
                |> List.map
                    (\k ->
                        let
                            a =
                                2 * pi * toFloat k / toFloat sides
                        in
                        { x = r * cos a
                        , y = r * sin a
                        , z = z
                        , nx = cos a * dz / len
                        , ny = sin a * dz / len
                        , nz = -dr / len
                        , u = u
                        , v = shade
                        }
                    )

        diff ( r0, z0, _ ) ( r1, z1, _ ) =
            ( r1 - r0, z1 - z0 )

        tangents =
            case profile of
                first :: _ ->
                    List.map2 diff (first :: profile) (List.drop 1 profile ++ (List.reverse profile |> List.take 1))

                [] ->
                    []

        rings =
            List.map2 ring profile tangents

        band lower upper =
            List.map4 (\a b c d -> [ ( a, b, c ), ( a, c, d ) ])
                lower
                (List.drop 1 lower)
                (List.drop 1 upper)
                upper
                |> List.concat
    in
    List.map2 band rings (List.drop 1 rings)
        |> List.concat
        |> List.filter solid


{-| つぶれた三角形（球の極など）を除く
-}
solid : ( Vertex, Vertex, Vertex ) -> Bool
solid ( a, b, c ) =
    let
        same p q =
            abs (p.x - q.x) + abs (p.y - q.y) + abs (p.z - q.z) < 1.0e-6
    in
    not (same a b || same b c || same a c)


{-| 球（`stretch` で楕円体にする）。中心が原点、半径1
-}
ball : Int -> Int -> Paint -> Shape
ball sides rings paint =
    List.range 0 rings
        |> List.map
            (\i ->
                let
                    a =
                        pi * toFloat i / toFloat rings
                in
                ( if i == 0 || i == rings then
                    0

                  else
                    sin a
                , -(cos a)
                , 0.5 - 0.5 * cos a
                )
            )
        |> lathe sides paint


{-| 上向きの円盤（半径1）
-}
disc : Int -> Paint -> Float -> Shape
disc sides paint shade =
    lathe sides paint [ ( 1, 0, shade ), ( 0, 0, shade ) ]


{-| 直方体（幅・奥行き・高さ）。底面の中心が原点
-}
box : Paint -> ( Float, Float, Float ) -> Shape
box paint ( w, d, h ) =
    let
        u =
            Palette.column paint

        face ( nx, ny, nz ) corners =
            let
                vertex ( x, y, z ) =
                    { x = x * w / 2, y = y * d / 2, z = z * h, nx = nx, ny = ny, nz = nz, u = u, v = 0.15 + 0.8 * z }
            in
            case List.map vertex corners of
                [ a, b, c, e ] ->
                    [ ( a, b, c ), ( a, c, e ) ]

                _ ->
                    []
    in
    List.concat
        [ face ( 0, 0, 1 ) [ ( -1, -1, 1 ), ( 1, -1, 1 ), ( 1, 1, 1 ), ( -1, 1, 1 ) ]
        , face ( 0, 0, -1 ) [ ( -1, 1, 0 ), ( 1, 1, 0 ), ( 1, -1, 0 ), ( -1, -1, 0 ) ]
        , face ( 0, -1, 0 ) [ ( -1, -1, 0 ), ( 1, -1, 0 ), ( 1, -1, 1 ), ( -1, -1, 1 ) ]
        , face ( 0, 1, 0 ) [ ( 1, 1, 0 ), ( -1, 1, 0 ), ( -1, 1, 1 ), ( 1, 1, 1 ) ]
        , face ( 1, 0, 0 ) [ ( 1, -1, 0 ), ( 1, 1, 0 ), ( 1, 1, 1 ), ( 1, -1, 1 ) ]
        , face ( -1, 0, 0 ) [ ( -1, 1, 0 ), ( -1, -1, 0 ), ( -1, -1, 1 ), ( -1, 1, 1 ) ]
        ]


{-| 2点をつなぐ棒（始点と終点の太さ）
-}
stick : Int -> Paint -> ( Float, Float ) -> ( Float, Float, Float ) -> ( Float, Float, Float ) -> Shape
stick sides paint ( r0, r1 ) ( x0, y0, z0 ) ( x1, y1, z1 ) =
    let
        ( dx, dy, dz ) =
            ( x1 - x0, y1 - y0, z1 - z0 )

        len =
            sqrt (dx * dx + dy * dy + dz * dz)

        flat =
            sqrt (dx * dx + dy * dy)
    in
    lathe sides paint [ ( 0, 0, 0.1 ), ( r0, 0, 0.2 ), ( r1, len, 0.8 ), ( 0, len, 0.9 ) ]
        |> tilt (atan2 flat dz)
        |> turn (atan2 dy dx)
        |> move x0 y0 z0


{-| 草の葉1枚（根元の幅、葉先の位置）。日を受けて見えるよう、法線は上に向ける
-}
blade : Paint -> Float -> ( Float, Float, Float ) -> Shape
blade paint w ( x, y, z ) =
    let
        at px py pz v =
            { x = px, y = py, z = pz, nx = 0, ny = -0.45, nz = 0.89, u = Palette.column paint, v = v }
    in
    [ ( at -w 0 0 0.1, at w 0 0 0.1, at x y z 1 ) ]


-- TRANSFORMS


mapVertices : (Vertex -> Vertex) -> Shape -> Shape
mapVertices fn =
    List.map (\( a, b, c ) -> ( fn a, fn b, fn c ))


move : Float -> Float -> Float -> Shape -> Shape
move dx dy dz =
    mapVertices (\p -> { p | x = p.x + dx, y = p.y + dy, z = p.z + dz })


grow : Float -> Shape -> Shape
grow s =
    stretch s s s


stretch : Float -> Float -> Float -> Shape -> Shape
stretch sx sy sz =
    mapVertices
        (\p ->
            let
                ( nx, ny, nz ) =
                    ( p.nx / sx, p.ny / sy, p.nz / sz )

                len =
                    max 1.0e-6 (sqrt (nx * nx + ny * ny + nz * nz))
            in
            { p | x = p.x * sx, y = p.y * sy, z = p.z * sz, nx = nx / len, ny = ny / len, nz = nz / len }
        )


{-| z軸まわりに回す（ラジアン、上から見て反時計回り）
-}
turn : Float -> Shape -> Shape
turn a =
    let
        ( c, s ) =
            ( cos a, sin a )
    in
    mapVertices
        (\p ->
            { p
                | x = p.x * c - p.y * s
                , y = p.x * s + p.y * c
                , nx = p.nx * c - p.ny * s
                , ny = p.nx * s + p.ny * c
            }
        )


{-| 上に向いたものを +x の方へ倒す（ラジアン）
-}
tilt : Float -> Shape -> Shape
tilt a =
    let
        ( c, s ) =
            ( cos a, sin a )
    in
    mapVertices
        (\p ->
            { p
                | x = p.x * c + p.z * s
                , z = p.z * c - p.x * s
                , nx = p.nx * c + p.nz * s
                , nz = p.nz * c - p.nx * s
            }
        )



-- MESH


mesh : Shape -> Mesh.Textured Space
mesh shape =
    let
        vertex p =
            { position = Point3d.meters p.x p.y p.z
            , normal = Vector3d.unitless p.nx p.ny p.nz
            , uv = ( p.u, p.v )
            }
    in
    shape
        |> List.map (\( a, b, c ) -> ( vertex a, vertex b, vertex c ))
        |> TriangularMesh.triangles
        |> Mesh.texturedFaces


{-| 影だけを作る（見た目より単純な形を渡してよい。閉じた形にすること）
-}
shadow : Shape -> Mesh.Shadow Space
shadow =
    mesh >> Mesh.shadow

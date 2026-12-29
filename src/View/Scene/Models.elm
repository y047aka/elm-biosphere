module View.Scene.Models exposing
    ( Model
    , beetle, burrow, cage, carp, continuous, crayfish, dragonfly, egret, funa, juvenile, loach, medaka, scorpion, snail
    , pads, weeds, canalNet, bundle
    , fence, tub, tubSpots
    , damFlowers, digger, hauler, netter, person, landscape, rice
    , bush, hut, shaded
    )

{-| 立体の模型。動物と人は +x の方を向いている。

模型はどれも一度だけ作り（トップレベルの値）、描くときは位置と向きを変えて使い回す。

-}

import Domain.Restoring as Restoring
import Domain.Pond as Pond exposing (Site(..), Terrain(..), Tile)
import Scene3d.Mesh as Mesh
import View.Scene.Ground as Ground
import View.Scene.Palette exposing (Paint(..), hash)
import View.Scene.Shape as Shape exposing (Shape, Space, ball, blade, box, disc, grow, lathe, move, stick, stretch, tilt, turn)


type alias Model =
    { body : Mesh.Textured Space
    , shadow : Maybe (Mesh.Shadow Space)
    }


unshaded : List Shape -> Model
unshaded parts =
    { body = Shape.mesh (List.concat parts), shadow = Nothing }


shaded : List Shape -> List Shape -> Model
shaded parts shadowParts =
    { body = Shape.mesh (List.concat parts), shadow = Just (Shape.shadow (List.concat shadowParts)) }


egg : Paint -> ( Float, Float, Float ) -> Shape
egg paint ( a, b, c ) =
    ball 8 5 paint |> stretch a b c


{-| 左右対称の部品
-}
both : (Float -> Shape) -> Shape
both part =
    part 1 ++ part -1



-- CREATURES


{-| アメリカザリガニ（体長およそ1）
-}
crayfish : Model
crayfish =
    unshaded
        [ egg Red ( 0.24, 0.13, 0.12 ) |> move 0.08 0 0.13
        , egg RedDark ( 0.1, 0.07, 0.06 ) |> move 0.3 0 0.15
        , List.range 0 3
            |> List.concatMap
                (\i ->
                    let
                        k =
                            toFloat i
                    in
                    egg
                        (if modBy 2 i == 0 then
                            RedDark

                         else
                            Red
                        )
                        ( 0.075, 0.115 - 0.013 * k, 0.09 - 0.012 * k )
                        |> move (-0.17 - 0.085 * k) 0 (0.11 - 0.012 * k)
                )

        -- 尾
        , egg Red ( 0.1, 0.05, 0.02 ) |> move -0.53 0 0.06
        , both (\s -> egg RedDark ( 0.1, 0.045, 0.02 ) |> turn (-0.6 * s) |> move -0.5 (0.075 * s) 0.06)

        -- はさみ
        , both
            (\s ->
                List.concat
                    [ stick 5 RedDark ( 0.03, 0.04 ) ( 0.2, 0.1 * s, 0.11 ) ( 0.4, 0.23 * s, 0.13 )
                    , egg Red ( 0.13, 0.065, 0.055 ) |> turn (-0.25 * s) |> move 0.51 (0.22 * s) 0.14
                    , egg Red ( 0.11, 0.028, 0.035 ) |> turn (-0.45 * s) |> move 0.64 (0.21 * s) 0.14
                    , egg RedDark ( 0.09, 0.024, 0.03 ) |> turn (0.05 * s) |> move 0.63 (0.135 * s) 0.14
                    ]
            )

        -- あし
        , both
            (\s ->
                List.range 0 2
                    |> List.concatMap
                        (\i ->
                            let
                                x =
                                    0.14 - 0.11 * toFloat i
                            in
                            stick 4 RedDark ( 0.016, 0.01 ) ( x, 0.1 * s, 0.1 ) ( x - 0.05, 0.28 * s, 0.01 )
                        )
            )
        , both (\s -> ball 5 4 Black |> grow 0.028 |> move 0.32 (0.06 * s) 0.21)
        , both (\s -> stick 3 RedPale ( 0.009, 0.004 ) ( 0.36, 0.03 * s, 0.17 ) ( 0.72, 0.36 * s, 0.26 ))
        ]


juvenile : Model
juvenile =
    unshaded
        [ ball 6 4 RedPale |> stretch 0.2 0.1 0.1 |> move 0 0 0.1
        , ball 5 3 RedPale |> stretch 0.16 0.07 0.07 |> move -0.24 0 0.08
        , both (\s -> ball 5 3 RedPale |> stretch 0.11 0.045 0.05 |> move 0.26 (0.11 * s) 0.1)
        ]


{-| 巣穴：掘り出した泥を盛った穴
-}
burrow : Model
burrow =
    unshaded
        [ lathe 10 Mud [ ( 0.24, -0.03, 0.4 ), ( 0.17, 0.09, 1 ), ( 0.1, 0.1, 0.9 ), ( 0.08, 0.03, 0.1 ) ]
        , disc 8 Black 0 |> grow 0.1 |> move 0 0 0.05
        , both (\s -> egg Red ( 0.09, 0.03, 0.03 ) |> turn (0.3 * s) |> move 0.1 (0.045 * s) 0.1)
        ]


fish : Paint -> Float -> Shape
fish paint fat =
    List.concat
        [ egg paint ( 0.34, 0.1 * fat, 0.14 * fat ) |> move 0 0 0.12
        , egg paint ( 0.13, 0.02, 0.13 * fat ) |> move -0.38 0 0.12
        , egg paint ( 0.12, 0.015, 0.06 ) |> move -0.02 0 (0.12 + 0.13 * fat)
        , both (\s -> egg paint ( 0.08, 0.09, 0.012 ) |> move 0.08 (0.11 * fat * s) 0.09)
        , both (\s -> ball 4 3 Black |> grow 0.022 |> move 0.24 (0.065 * fat * s) 0.15)
        ]


funa : Model
funa =
    unshaded [ fish Funa 1 ]


{-| メダカは3匹の小さな群れ
-}
medaka : Model
medaka =
    unshaded
        [ fish Medaka 0.8 |> grow 0.42
        , fish Medaka 0.8 |> grow 0.36 |> move -0.18 0.24 0.02
        , fish Medaka 0.8 |> grow 0.38 |> move -0.28 -0.16 0
        ]


carp : Model
carp =
    unshaded [ fish Carp 1.15, egg White ( 0.1, 0.07, 0.03 ) |> move 0.08 0 0.27 ]


loach : Model
loach =
    unshaded
        [ List.range 0 6
            |> List.concatMap
                (\i ->
                    let
                        k =
                            toFloat i
                    in
                    egg Loach ( 0.09, 0.05 - 0.004 * k, 0.05 - 0.004 * k ) |> move (0.24 - 0.09 * k) (0.05 * sin (k * 1.3)) 0.06
                )
        ]


dragonfly : Model
dragonfly =
    unshaded
        [ stick 5 Dragonfly ( 0.022, 0.016 ) ( 0.05, 0, 0 ) ( -0.36, 0, 0.02 )
        , egg Dragonfly ( 0.08, 0.05, 0.05 ) |> move 0.08 0 0.01
        , egg Red ( 0.045, 0.06, 0.045 ) |> move 0.17 0 0.02
        , both (\s -> egg White ( 0.055, 0.21, 0.006 ) |> turn (0.15 * s) |> move 0.09 (0.23 * s) 0.05)
        , both (\s -> egg White ( 0.055, 0.19, 0.006 ) |> turn (-0.2 * s) |> move 0 (0.21 * s) 0.05)
        ]


{-| 浅い所に立つシラサギ。足もとが原点
-}
egret : Model
egret =
    let
        legs =
            both (\s -> stick 5 Beetle ( 0.03, 0.025 ) ( 0, 0.09 * s, 0 ) ( 0, 0.07 * s, 0.75 ))

        body =
            egg White ( 0.44, 0.19, 0.2 ) |> tilt 0.25 |> move -0.05 0 0.92

        neck =
            stick 6 White ( 0.075, 0.055 ) ( 0.28, 0, 1.02 ) ( 0.36, 0, 1.4 )
                ++ stick 6 White ( 0.055, 0.05 ) ( 0.36, 0, 1.4 ) ( 0.28, 0, 1.68 )

        head =
            egg White ( 0.13, 0.075, 0.075 ) |> move 0.33 0 1.72
    in
    shaded
        [ legs
        , body
        , neck
        , head
        , stick 5 Straw ( 0.035, 0.008 ) ( 0.42, 0, 1.72 ) ( 0.78, 0, 1.64 )
        ]
        [ legs, body, neck, head ]


beetle : Model
beetle =
    unshaded
        [ egg Beetle ( 0.18, 0.11, 0.07 ) |> move 0 0 0.07
        , both (\s -> stick 3 Straw ( 0.015, 0.01 ) ( -0.02, 0.09 * s, 0.05 ) ( -0.14, 0.24 * s, 0.03 ))
        ]


{-| タイコウチ
-}
scorpion : Model
scorpion =
    unshaded
        [ egg Bark ( 0.2, 0.07, 0.04 ) |> move 0 0 0.05
        , stick 3 Bark ( 0.012, 0.006 ) ( -0.18, 0, 0.05 ) ( -0.44, 0, 0.07 )
        , both (\s -> stick 3 Bark ( 0.018, 0.012 ) ( 0.14, 0.05 * s, 0.05 ) ( 0.32, 0.13 * s, 0.08 ))
        , both (\s -> stick 3 Bark ( 0.012, 0.008 ) ( -0.02, 0.05 * s, 0.05 ) ( -0.12, 0.22 * s, 0.01 ))
        ]


snail : Model
snail =
    unshaded
        [ egg Loach ( 0.15, 0.055, 0.03 ) |> move 0.03 0 0.03
        , lathe 8 Shell [ ( 0, -0.09, 0 ), ( 0.09, -0.05, 0.3 ), ( 0.1, 0, 0.6 ), ( 0.06, 0.1, 0.8 ), ( 0, 0.18, 1 ) ] |> tilt -0.9 |> move -0.01 0 0.11
        ]



-- PLANTS IN THE POND


{-| 水中の草むら（茂り具合 1〜4）。高さは約1で、水深に合わせて伸び縮みさせる
-}
weeds : Int -> Model
weeds amount =
    unshaded
        (List.range 1 (amount * 3)
            |> List.map
                (\k ->
                    let
                        ( x, y ) =
                            ( hash (k * 7 + 400) - 0.5, hash (k * 11 + 500) - 0.5 )

                        lean =
                            0.25 * (hash (k * 13) - 0.5)
                    in
                    stick 4 Weed ( 0.045, 0.012 ) ( x * 0.9, y * 0.9, 0 ) ( x * 0.9 + lean, y * 0.9 + lean, 0.55 + 0.45 * hash (k * 3) )
                )
        )


{-| 水面の葉（茂り具合 1〜4）。`flowering` なら白い花をつける
-}
pads : Bool -> Int -> Model
pads flowering amount =
    let
        pad k =
            let
                ( x, y ) =
                    ( 0.86 * (hash (k * 23 + 60) - 0.5), 0.86 * (hash (k * 29 + 61) - 0.5) )

                r =
                    0.11 + 0.08 * hash (k * 31)
            in
            (lathe 9 Pad [ ( 0.96, -0.01, 0.1 ), ( 1, 0.02, 0.45 ), ( 0, 0.028, 0.85 ) ] |> stretch r r 1 |> move x y (0.004 * toFloat k))
                ++ (if flowering && modBy 9 k == 2 then
                        flower |> move x y 0.03

                    else
                        []
                   )

        flower =
            (List.range 0 5
                |> List.concatMap (\i -> ball 5 3 PadFlower |> stretch 0.09 0.035 0.025 |> tilt -0.5 |> move 0.07 0 0.05 |> turn (toFloat i * pi / 3))
            )
                ++ (ball 5 3 ShirtYellow |> grow 0.035 |> move 0 0 0.05)
    in
    unshaded (List.map pad (List.range 1 (amount * 3)))



-- TRAPS


buoy : Paint -> Shape
buoy paint =
    List.concat
        [ stick 4 White ( 0.012, 0.012 ) ( 0, 0, 0.42 ) ( 0, 0, 0.8 )
        , ball 8 5 paint |> grow 0.1 |> move 0 0 0.86
        ]


{-| 人工水草：のりの養殖網を束ねたもの。水面の浮きで場所が分かる
-}
bundle : Model
bundle =
    unshaded
        [ List.range 1 14
            |> List.concatMap
                (\k ->
                    let
                        a =
                            toFloat k * 2.4

                        r =
                            0.14 + 0.28 * hash (k * 17)
                    in
                    stick 4 Pine ( 0.06, 0.025 ) ( 0.1 * cos a, 0.1 * sin a, 0.05 ) ( r * cos a, r * sin a, 0.3 + 0.3 * hash (k * 5) )
                )
        , stick 4 White ( 0.012, 0.012 ) ( 0, 0, 0.42 ) ( 0, 0, 0.7 )
        , ball 8 5 ShirtYellow |> grow 0.12 |> move 0 0 0.76
        ]


{-| かご罠
-}
cage : Model
cage =
    let
        ring x =
            lathe 10 WoodDark [ ( 0.24, -0.018, 0.2 ), ( 0.265, 0, 0.9 ), ( 0.24, 0.018, 0.6 ) ] |> tilt (pi / 2) |> move x 0 0.24
    in
    shaded
        [ lathe 10 Cage [ ( 0.07, -0.36, 0.1 ), ( 0.22, -0.3, 0.4 ), ( 0.235, 0, 0.7 ), ( 0.22, 0.3, 0.9 ), ( 0.07, 0.36, 1 ) ] |> tilt (pi / 2) |> move 0 0 0.24
        , ring -0.29
        , ring 0
        , ring 0.29
        , disc 8 Black 0 |> grow 0.08 |> tilt (pi / 2) |> move 0.37 0 0.24
        , disc 8 Black 0 |> grow 0.08 |> tilt (-pi / 2) |> move -0.37 0 0.24
        , buoy Buoy
        ]
        [ box Cage ( 0.7, 0.44, 0.44 ) ]


{-| 連続捕獲装置：明るい部屋（餌）と暗い部屋
-}
continuous : Model
continuous =
    shaded
        [ box Metal ( 0.42, 0.46, 0.42 ) |> move -0.22 0 0
        , box MetalDark ( 0.42, 0.5, 0.46 ) |> move 0.22 0 0
        , box MetalDark ( 0.3, 0.34, 0.03 ) |> move -0.22 0 0.42
        , box Metal ( 0.3, 0.05, 0.05 ) |> move 0.22 0 0.46
        , buoy Buoy |> move -0.22 0 0
        ]
        [ box Metal ( 0.86, 0.48, 0.44 ) ]



-- RECOVERY AIDS


{-| 水草の囲い：浅場の区画を囲む竹の杭と網。中心が原点、水面が高さ0
-}
fence : Model
fence =
    let
        halfWidth =
            toFloat Restoring.plotWidth / 2 - 0.06

        halfHeight =
            toFloat Restoring.plotHeight / 2 - 0.06

        -- 手前の1辺：長さの半分 `half`、中心からの距離 `off`。`squares` マスぶん
        side squares half off =
            let
                at k n =
                    -half + 2 * half * toFloat k / toFloat n
            in
            List.concat
                [ List.range 0 (squares - 1) |> List.concatMap (\k -> stick 6 Wood ( 0.045, 0.04 ) ( at k squares, -off, -0.75 ) ( at k squares, -off, 0.5 ))
                , [ -0.12, 0.12, 0.38 ] |> List.concatMap (\z -> stick 3 White ( 0.014, 0.014 ) ( -half, -off, z ) ( half, -off, z ))
                , List.range 0 (3 * squares - 1)
                    |> List.concatMap
                        (\k ->
                            let
                                ( x, x1 ) =
                                    ( at k (3 * squares), at (k + 1) (3 * squares) )
                            in
                            stick 3 White ( 0.009, 0.009 ) ( x, -off, -0.35 ) ( x1, -off, 0.38 )
                                ++ stick 3 White ( 0.009, 0.009 ) ( x1, -off, -0.35 ) ( x, -off, 0.38 )
                        )
                ]

        long =
            side Restoring.plotWidth halfWidth halfHeight

        short =
            side Restoring.plotHeight halfHeight halfWidth
    in
    unshaded [ long, turn (pi / 2) short, turn pi long, turn (-pi / 2) short ]


{-| 避難ビオトープ：水草を植えた容器
-}
tub : Model
tub =
    shaded
        [ lathe 14 ShirtBlue [ ( 0.36, -0.05, 0.1 ), ( 0.46, 0.34, 0.6 ), ( 0.5, 0.36, 0.9 ), ( 0.42, 0.34, 0.7 ) ]
        , disc 14 Dragonfly 0.25 |> grow 0.43 |> move 0 0 0.3
        , List.range 0 8
            |> List.concatMap
                (\k ->
                    let
                        a =
                            toFloat k * 2.4

                        r =
                            0.08 + 0.24 * hash (k * 7)
                    in
                    stick 3 Blade ( 0.022, 0.006 ) ( r * cos a, r * sin a, 0.28 ) ( r * cos a * 1.5, r * sin a * 1.5, 0.6 + 0.35 * hash (k * 11) )
                )
        , disc 7 Pad 0.6 |> grow 0.13 |> move 0.18 -0.16 0.32
        , disc 7 Pad 0.8 |> grow 0.1 |> move -0.2 -0.12 0.32
        ]
        [ lathe 10 Black [ ( 0, 0, 0 ), ( 0.46, 0, 0 ), ( 0.5, 0.36, 0 ), ( 0, 0.36, 0 ) ] ]


tubSpots : Site -> List ( Float, Float )
tubSpots site =
    case site of
        ValleyPond ->
            [ ( 4.3, -6.95 ), ( 5.5, -7.05 ), ( 8.7, -6.95 ) ]

        TerracePond ->
            [ ( 5.1, -6.95 ), ( 6.1, -7.05 ), ( 7.1, -6.95 ) ]

        FringePond ->
            [ ( 5.6, -6.95 ), ( 6.7, -7.05 ), ( 7.8, -6.95 ) ]

        LakePond ->
            [ ( 4.3, -6.95 ), ( 5.5, -7.05 ), ( 8.7, -6.95 ) ]



-- PEOPLE


{-| 麦わら帽子と胴長（ウェーダー）の協力者。背の高さはおよそ1.15
-}
person : Paint -> Model
person shirt =
    figure shirt
        (both
            (\s ->
                stick 6 shirt ( 0.06, 0.05 ) ( 0, 0.15 * s, 0.6 ) ( 0.12, 0.25 * s, 0.4 )
                    ++ (ball 6 4 Skin |> grow 0.055 |> move 0.13 (0.26 * s) 0.37)
            )
        )


{-| たも網を両手で構えた協力者。網は、すぐ前のマスの水面に届く長さにする
-}
netter : Paint -> Model
netter shirt =
    let
        hand x y z =
            ball 6 4 Skin |> grow 0.055 |> move x y z

        -- 網の口（前に置いた輪）
        rim k =
            let
                a =
                    toFloat k * pi / 5
            in
            ( 0.8 + 0.22 * cos a, 0.2 * sin a, 0.36 + 0.05 * cos a )
    in
    figure shirt
        (List.concat
            [ stick 6 shirt ( 0.06, 0.05 ) ( 0, 0.15, 0.6 ) ( 0.3, 0.07, 0.53 )
            , stick 6 shirt ( 0.06, 0.05 ) ( 0, -0.15, 0.6 ) ( 0.12, -0.1, 0.62 )
            , hand 0.31 0.05 0.53
            , hand 0.13 -0.05 0.62
            , stick 5 Wood ( 0.022, 0.022 ) ( -0.08, 0, 0.74 ) ( 0.6, 0, 0.35 )
            , List.range 0 9 |> List.concatMap (\k -> stick 4 WoodDark ( 0.022, 0.022 ) (rim k) (rim (k + 1)))
            , lathe 10 White [ ( 0.03, -0.16, 0.5 ), ( 0.13, -0.1, 0.7 ), ( 0.2, 0, 1 ) ] |> move 0.8 0 0.36
            ]
        )


{-| 罠を見て回る協力者。捕れたザリガニを入れるバケツを、体の前に提げる
-}
hauler : Paint -> Model
hauler shirt =
    figure shirt
        (List.concat
            [ both
                (\s ->
                    stick 6 shirt ( 0.06, 0.05 ) ( 0, 0.15 * s, 0.6 ) ( 0.27, 0.13 * s, 0.52 )
                        ++ (ball 6 4 Skin |> grow 0.055 |> move 0.29 (0.13 * s) 0.52)
                )
            , lathe 12 Buoy [ ( 0, 0.24, 0 ), ( 0.12, 0.24, 0.2 ), ( 0.17, 0.5, 0.9 ), ( 0.14, 0.5, 1 ), ( 0.12, 0.42, 0.4 ), ( 0, 0.42, 0.3 ) ] |> move 0.36 0 0
            ]
        )


{-| シャベルを両手で持った協力者。`raised` は、土をすくい上げたところ
-}
digger : Bool -> Paint -> Model
digger raised shirt =
    let
        hand x y z =
            ball 6 4 Skin |> grow 0.055 |> move x y z

        -- 握りの端、下の手、刃の付け根、刃の先
        { grip, low, neck, tip } =
            if raised then
                { grip = ( 0.08, -0.1, 0.5 ), low = ( 0.42, 0.04, 0.6 ), neck = ( 0.86, 0.06, 0.74 ), tip = ( 1.12, 0.06, 0.84 ) }

            else
                { grip = ( 0.2, -0.08, 0.86 ), low = ( 0.42, 0.04, 0.52 ), neck = ( 0.62, 0.05, 0.2 ), tip = ( 0.76, 0.05, -0.04 ) }

        at ( x, y, z ) =
            hand x y z
    in
    figure shirt
        (List.concat
            [ stick 6 shirt ( 0.06, 0.05 ) ( 0, 0.15, 0.6 ) low
            , stick 6 shirt ( 0.06, 0.05 ) ( 0, -0.15, 0.6 ) grip
            , at low
            , at grip
            , stick 5 Wood ( 0.026, 0.026 ) grip neck
            , stick 6 Metal ( 0.12, 0.07 ) neck tip
            ]
        )


figure : Paint -> Shape -> Model
figure shirt arms =
    shaded
        [ both (\s -> lathe 7 Wader [ ( 0, 0, 0 ), ( 0.1, 0.01, 0.1 ), ( 0.085, 0.3, 0.7 ) ] |> move 0 (0.085 * s) 0)
        , lathe 10 Wader [ ( 0.13, 0.22, 0.3 ), ( 0.19, 0.3, 0.6 ), ( 0.185, 0.46, 1 ) ]
        , lathe 10 shirt [ ( 0.19, 0.44, 0.2 ), ( 0.18, 0.58, 0.7 ), ( 0.09, 0.68, 1 ), ( 0, 0.69, 1 ) ]
        , arms
        , ball 10 7 Skin |> stretch 0.2 0.21 0.2 |> move 0 0 0.86
        , both (\s -> ball 5 4 Black |> stretch 0.018 0.022 0.035 |> move 0.185 (0.075 * s) 0.87)
        , both (\s -> ball 5 4 ShirtPink |> stretch 0.015 0.03 0.02 |> move 0.165 (0.12 * s) 0.8)
        , lathe 14 Straw [ ( 0.36, 0.95, 0.15 ), ( 0.35, 0.98, 0.8 ), ( 0.19, 1.0, 0.6 ), ( 0.16, 1.12, 0.95 ), ( 0, 1.16, 1 ) ]
        , lathe 12 RedDark [ ( 0.195, 0.99, 0.7 ), ( 0.187, 1.04, 0.9 ) ]
        ]
        [ lathe 8 Black [ ( 0, 0, 0 ), ( 0.17, 0, 0 ), ( 0.19, 0.6, 0 ), ( 0.34, 0.96, 0 ), ( 0, 1.14, 0 ) ] ]



-- SCENERY


{-| 広葉樹（形は種で変わる）
-}
broadleaf : Bool -> Int -> Paint -> Float -> Shape
broadleaf far seed paint size =
    let
        r k =
            hash (seed * 53 + k)

        puff ( x, y, z ) s =
            -- 奥の林は小さくしか見えないので、粗い形で済ませる
            (if far then
                ball 6 3 paint

             else
                ball 8 5 paint
            )
                |> stretch s s (s * 0.86) |> turn (r 9 * 3) |> move x y z
    in
    List.concat
        [ stick 6 Bark ( 0.13, 0.08 ) ( 0, 0, -0.2 ) ( 0.05, 0, 0.9 )
        , puff ( 0, 0, 1.35 ) (0.68 + 0.12 * r 1)
        , puff ( 0.42, -0.12 + 0.3 * r 2, 1.05 ) (0.42 + 0.12 * r 3)
        , puff ( -0.4, -0.25 * r 4, 1.12 ) (0.44 + 0.12 * r 5)
        , puff ( 0.05, -0.42, 1.0 ) (0.38 + 0.1 * r 6)
        ]
        |> turn (r 7 - 0.5)
        |> grow size


{-| 葉を落とした木。枝先に少し雪がのる
-}
bareTree : Int -> Float -> Shape
bareTree seed size =
    let
        branch k =
            let
                r salt =
                    hash (seed * 53 + k * 7 + salt)

                a =
                    2 * pi * (toFloat k / 7 + 0.1 * r 1)

                ( z0, reach, rise ) =
                    ( 0.55 + 0.09 * toFloat k, 0.42 + 0.25 * r 2, 0.45 + 0.35 * r 3 )

                tip =
                    ( reach * cos a, reach * sin a, z0 + rise )

                twig side =
                    stick 3
                        Bark
                        ( 0.022, 0.006 )
                        ( 0.55 * reach * cos a, 0.55 * reach * sin a, z0 + 0.55 * rise )
                        ( 0.95 * reach * cos (a + side), 0.95 * reach * sin (a + side), z0 + rise * 1.05 )
            in
            stick 4 Bark ( 0.045, 0.012 ) ( 0, 0, z0 ) tip
                ++ twig 0.5
                ++ twig -0.5
                ++ (ball 5 3 White |> stretch 0.1 0.1 0.05 |> move (0.8 * reach * cos a) (0.8 * reach * sin a) (z0 + 0.86 * rise))
    in
    stick 6 Bark ( 0.13, 0.03 ) ( 0, 0, -0.2 ) ( 0.03, 0, 1.75 )
        ++ List.concatMap branch (List.range 0 6)
        |> grow size


conifer : Float -> Shape
conifer size =
    List.concat
        [ stick 5 Bark ( 0.12, 0.09 ) ( 0, 0, -0.2 ) ( 0, 0, 0.6 )
        , lathe 9 Pine [ ( 0, 0.42, 0 ), ( 0.72, 0.45, 0.25 ), ( 0.24, 1.25, 0.75 ) ]
        , lathe 9 Pine [ ( 0, 1.0, 0 ), ( 0.56, 1.05, 0.35 ), ( 0.16, 1.8, 0.85 ) ]
        , lathe 9 Pine [ ( 0, 1.55, 0.1 ), ( 0.4, 1.6, 0.45 ), ( 0, 2.45, 1 ) ]
        ]
        |> grow size


bush : Paint -> Float -> Shape
bush paint size =
    (ball 7 4 paint |> stretch 0.42 0.36 0.32 |> move 0 0 0.2)
        ++ (ball 7 4 paint |> stretch 0.28 0.28 0.24 |> move 0.3 -0.08 0.14)
        |> grow size


{-| 地形の上に置く
-}
planted : Site -> Float -> Float -> Shape -> Shape
planted site x y =
    move x y (Ground.height site x y)


{-| 谷の座標で、地形の上に置く
-}
inScene : Ground.Valley -> Float -> Float -> Shape -> Shape
inScene valley x y =
    move x y (Ground.lay valley x y)


{-| `bare` は葉を落とした冬の姿（針葉樹はそのまま）
-}
type alias Plant =
    { x : Float, y : Float, seed : Int, shape : Shape, bare : Shape, crown : Float, evergreen : Bool }


tree : Site -> Int -> Float -> Float -> Plant
tree site seed x y =
    let
        pick =
            hash (seed * 71)

        size =
            0.95 + 0.55 * hash (seed * 73)
    in
    { x = x
    , y = y
    , seed = seed
    , crown = size
    , evergreen = pick < 0.3
    , bare =
        planted site x y <|
            if pick < 0.3 then
                conifer (size * 0.95)

            else
                bareTree seed size
    , shape =
        planted site x y <|
            if pick < 0.3 then
                conifer (size * 0.95)

            else if pick < 0.4 then
                broadleaf (y > 34) seed Blossom size

            else if pick < 0.68 then
                broadleaf (y > 34) seed Leaf size

            else
                broadleaf (y > 34) seed LeafWarm size
    }


{-| 盤面の中の木。池のすぐ手前には置かない（水面が隠れるため）
-}
trees : Site -> List Plant
trees site =
    Pond.allTiles site
        |> List.filterMap
            (\t ->
                let
                    ( x, y ) =
                        Ground.centerOf t

                    hidesWater =
                        List.range 1 3 |> List.any (\k -> isWaterAt site t.x (t.y - k) || isWaterAt site (t.x - 1) (t.y - k) || isWaterAt site (t.x + 1) (t.y - k))
                in
                if t.terrain == Land && t.y < 12 && t.shore == Pond.NaturalShore && hash (t.seed * 3) < 0.62 && not hidesWater && not (nearWater site t) && not (Ground.inPaddy site x y) && not (hidesTerraces site x) && not (Ground.besideCanal site x y) then
                    Just (tree site t.seed (x + 0.4 * (hash (t.seed * 7) - 0.5)) (y + 0.4 * (hash (t.seed * 11) - 0.5)))

                else
                    Nothing
            )
        |> List.filter (hidesHut site >> not)


{-| 棚田の池では、池の奥に木を置かず、田んぼが見えるようにする
-}
hidesTerraces : Site -> Float -> Bool
hidesTerraces site x =
    site == TerracePond && abs x < 8


{-| 小屋に重なる所と、その手前
-}
hidesHut : Site -> Plant -> Bool
hidesHut site p =
    let
        spot =
            hutSpot site
    in
    abs (p.x - spot.x) < 2.1 && p.y < spot.y + 1.4 && p.y > spot.y - 4


isWaterAt : Site -> Int -> Int -> Bool
isWaterAt site x y =
    Pond.cellAt site x y |> Maybe.andThen Pond.water |> (/=) Nothing


nearWater : Site -> Tile -> Bool
nearWater site t =
    List.any (\( dx, dy ) -> isWaterAt site (t.x + dx) (t.y + dy)) [ ( 1, 0 ), ( -1, 0 ), ( 0, 1 ), ( 0, -1 ), ( 1, 1 ), ( -1, 1 ), ( 1, -1 ), ( -1, -1 ) ]


{-| 奥の里山と、谷の両脇の林（谷の座標）
-}
woods : Ground.Valley -> List Plant
woods valley =
    let
        spot k ( x, y ) =
            rooted (1000 + k) (x + 1.0 * (hash (k * 5 + 7) - 0.5)) (y + 0.9 * (hash (k * 9 + 5) - 0.5))

        o =
            Ground.origin (Ground.upperOf valley)

        -- どちらの谷でも、奥の池の座標で置いてから谷の座標に直す
        rooted seed x y =
            case valley of
                Ground.Hillside ->
                    tree ValleyPond seed x y

                Ground.Lakeside ->
                    tree FringePond seed (x - o.x) (y - o.y) |> inValley FringePond

        north =
            List.range 0 11
                |> List.concatMap (\j -> List.range -20 20 |> List.map (\i -> ( toFloat i * 1.55 + 0.7 * toFloat (modBy 2 j), o.y + 9.6 + toFloat j * 1.55 )))

        sides =
            List.range -2 17
                |> List.concatMap (\j -> [ 14.6, 16.4, 18.2, 20, 21.8, 23.6 ] |> List.concatMap (\x -> [ ( x, toFloat j * 1.6 ), ( -x, toFloat j * 1.6 ) ]))

        -- 上の池の石垣と堤の道には植えない
        onWall p =
            (case valley of
                Ground.Hillside ->
                    abs (p.y - 9.2) < 1.9

                Ground.Lakeside ->
                    abs (p.y - o.y + 8.1) < 1
            )
                || abs (p.y - o.y + 6.8) < 0.7
    in
    List.indexedMap spot (north ++ sides)
        |> List.filter (\p -> hash (p.seed * 19) < 0.86 && not (onWall p))


{-| 小屋の場所。棚田の池では、池のすぐ横
-}
hutSpot : Site -> { x : Float, y : Float }
hutSpot site =
    case site of
        ValleyPond ->
            { x = -10.4, y = 6.1 }

        TerracePond ->
            { x = -7, y = 0.2 }

        FringePond ->
            { x = -9, y = 0.4 }

        LakePond ->
            { x = -10.4, y = 6.1 }


{-| 道具をしまう茅葺きの小屋
-}
hut : Shape
hut =
    List.concat
        [ box Wall ( 1.9, 1.3, 0.85 )
        , box WoodDark ( 2.0, 1.4, 0.12 )
        , box WoodDark ( 0.42, 0.06, 0.66 ) |> move 0.35 -0.66 0
        , box Wood ( 0.45, 0.05, 0.3 ) |> move -0.45 -0.66 0.35
        , [ -0.93, -0.05, 0.93 ] |> List.concatMap (\x -> box WoodDark ( 0.09, 0.09, 0.86 ) |> move x -0.64 0)
        , roof
        , stick 7 WoodDark ( 0.07, 0.07 ) ( -0.85, 0, 1.62 ) ( 0.85, 0, 1.62 )
        ]
        |> turn 0.12


{-| 四方に葺きおろした屋根
-}
roof : Shape
roof =
    lathe 4 Thatch [ ( 0, 0.72, 0 ), ( 1.1, 0.74, 0.15 ), ( 1.06, 0.88, 0.4 ), ( 0.52, 1.5, 0.85 ), ( 0.3, 1.62, 1 ), ( 0, 1.64, 1 ) ]
        |> turn (pi / 4)
        |> stretch 1.55 1.12 1


reeds : Site -> List Shape
reeds site =
    Pond.allTiles site
        |> List.filter (\t -> t.terrain == Land && nearWater site t && t.y < 13 && hash (t.seed * 43) < 0.6 && not (byCanal site t))
        |> List.concatMap
            (\t ->
                let
                    ( x, y ) =
                        Ground.centerOf t
                in
                List.range 1 5
                    |> List.map
                        (\k ->
                            let
                                r salt =
                                    hash (t.seed * 61 + k * 5 + salt)

                                h =
                                    0.45 + 0.4 * r 1

                                lean =
                                    0.25 * (r 2 - 0.5)
                            in
                            planted site (x + 0.7 * (r 3 - 0.5)) (y + 0.7 * (r 4 - 0.5)) <|
                                stick 3 Reed ( 0.028, 0.012 ) ( 0, 0, -0.05 ) ( lean, 0, h )
                                    ++ stick 3 Reed ( 0.03, 0.006 ) ( 0, 0, 0 ) ( -lean - 0.12, 0.05, h * 0.75 )
                                    ++ (if k == 1 then
                                            stick 5 ReedHead ( 0.04, 0.04 ) ( lean * 0.9, 0, h * 0.9 ) ( lean * 1.1, 0, h * 1.2 )

                                        else
                                            []
                                       )
                        )
            )


rocks : Site -> List Shape
rocks site =
    Pond.allTiles site
        |> List.filter (\t -> t.terrain == Land && nearWater site t && t.y < 13 && hash (t.seed * 47) > 0.66 && not (byCanal site t))
        |> List.concatMap
            (\t ->
                let
                    ( x, y ) =
                        Ground.centerOf t
                in
                [ ball 6 4 Stone |> stretch 0.24 0.18 0.15 |> turn (hash t.seed * 3) |> planted site (x + 0.3 * hash (t.seed * 3) - 0.1) (y - 0.1)
                , ball 6 4 Stone |> stretch 0.13 0.12 0.1 |> planted site (x - 0.25) (y + 0.25 * hash (t.seed * 9))
                ]
            )


inPaddyTile : Site -> Tile -> Bool
inPaddyTile site t =
    Ground.centerOf t |> (\( x, y ) -> Ground.inPaddy site x y)


byCanal : Site -> Tile -> Bool
byCanal site t =
    Ground.centerOf t |> (\( x, y ) -> Ground.besideCanal site x y)


{-| 小屋の足もとか
-}
nearHut : Site -> Tile -> Bool
nearHut site t =
    let
        ( x, y ) =
            Ground.centerOf t

        spot =
            hutSpot site
    in
    abs (x - spot.x) < 1.6 && abs (y - spot.y) < 1.3


bushes : Site -> List Shape
bushes site =
    Pond.allTiles site
        |> List.filter (\t -> t.terrain == Land && t.y < 13 && hash (t.seed * 59) < 0.35 && not (inPaddyTile site t) && not (nearHut site t) && not (byCanal site t) && not (t.x < 3 && abs (t.y - 6) < 3))
        |> List.map
            (\t ->
                let
                    ( x, y ) =
                        Ground.centerOf t
                in
                planted site x y (bush (if modBy 2 t.seed == 0 then Leaf else LeafWarm) (0.7 + 0.4 * hash (t.seed * 67)))
            )


{-| 桟橋
-}
pier : Shape
pier =
    List.concat
        [ List.range 0 8 |> List.concatMap (\k -> box Wood ( 0.21, 0.72, 0.05 ) |> move (0.24 * toFloat k) (0.02 * hash k) 0.3)
        , [ 0.1, 0.95, 1.85 ] |> List.concatMap (\x -> both (\s -> stick 6 WoodDark ( 0.05, 0.05 ) ( x, 0.32 * s, -0.9 ) ( x, 0.32 * s, 0.52 )))
        ]
        |> turn 0.25
        |> move -11.7 1.2 0.05


{-| 斜樋（取水施設）と、堤の柵
-}
damWorks : Site -> Shape
damWorks site =
    let
        crest =
            0.45

        posts =
            List.range -11 11 |> List.filter (\i -> abs (toFloat i - 2.6) > 1 && not (Ground.isUpper site && abs (toFloat i - (Ground.canal (Ground.valleyOf site)).x) < 0.8)) |> List.map toFloat
    in
    List.concat
        [ box Stone ( 0.75, 0.55, 0.75 ) |> move 2.6 -6.05 0.1
        , box Metal ( 0.12, 0.12, 0.4 ) |> move 2.6 -6.05 0.85
        , lathe 10 Buoy [ ( 0.15, -0.02, 0.2 ), ( 0.18, 0, 0.8 ), ( 0.15, 0.02, 0.6 ) ] |> move 2.6 -6.05 1.24
        , List.range 0 3 |> List.concatMap (\k -> box Stone ( 0.6, 0.3, 0.12 ) |> move 2.6 (-5.75 + 0.3 * toFloat k) (0.22 - 0.2 * toFloat k))
        , posts |> List.concatMap (\x -> stick 5 Wood ( 0.035, 0.03 ) ( x, -7.05, crest - 0.35 ) ( x, -7.05, crest + 0.22 ))
        ]


{-| 上の池の水路：堤を越える水の道、石の岸と水、途中の集水ます（あれば）
-}
canalWorks : Ground.Valley -> Shape
canalWorks valley =
    let
        { x, mouth, front, sump } =
            Ground.canal valley

        level =
            Ground.canalLevel valley

        deep =
            0.7

        run paint width top from to dx =
            box paint ( width, to - from, deep ) |> move (x + dx) ((from + to) / 2) (top - deep)

        -- 堤の上から水路口まで、水が落ちてくる段々
        fall k =
            let
                ( y, top ) =
                    ( -5.95 - 0.3 * toFloat k, max (0.5 - 0.022 * toFloat (k * k)) (Ground.height (Ground.upperOf valley) x (-5.95 - 0.3 * toFloat k) + 0.1) )
            in
            run Stream 0.7 top (y - 0.15) (y + 0.15) 0
                ++ both (\s -> run Stone 0.16 (top + 0.12) (y - 0.15) (y + 0.15) (0.42 * s))

        -- 水路口から下の池まで、段々に合わせて下る
        pieces =
            ceiling ((mouth - front) / 0.25)

        reach k =
            let
                y =
                    mouth - 0.25 * (toFloat k + 0.5)

                top =
                    level y
            in
            run Stream 0.8 top (y - 0.13) (y + 0.13) 0
                ++ both (\s -> run Stone 0.16 (top + 0.14) (y - 0.13) (y + 0.13) (0.45 * s))

        -- 集水ます
        pit y =
            run Stone 1.7 (level y + 0.18) (y - 0.7) (y + 0.7) 0
                ++ run Stream 1.3 (level y + 0.2) (y - 0.5) (y + 0.5) 0
    in
    List.concat
        [ List.range 0 5 |> List.concatMap fall
        , List.range 0 (pieces - 1) |> List.concatMap reach
        , Maybe.map pit sump |> Maybe.withDefault []
        ]


{-| 里はずれの池：水路口の手前に張る網（スキルで仕掛ける）
-}
canalNet : Model
canalNet =
    let
        { x, net } =
            Ground.canal Ground.Lakeside

        level =
            Ground.canalLevel Ground.Lakeside net

        ( low, high ) =
            ( level - 0.1, level + 0.75 )
    in
    unshaded
        [ both (\s -> stick 6 Wood ( 0.06, 0.06 ) ( x + 0.6 * s, net, level - 0.4 ) ( x + 0.6 * s, net, high + 0.12 ))
        , List.range -3 3 |> List.concatMap (\k -> stick 4 Cage ( 0.022, 0.022 ) ( x + 0.18 * toFloat k, net, low ) ( x + 0.18 * toFloat k, net, high ))
        , List.range 0 4 |> List.concatMap (\k -> stick 4 Cage ( 0.022, 0.022 ) ( x - 0.6, net, low + 0.2 * toFloat k ) ( x + 0.6, net, low + 0.2 * toFloat k ))
        ]


{-| 草むら。池のまわりと堤の法面に散らす
-}
grass : Site -> Shape
grass site =
    List.range 1 1800
        |> List.concatMap
            (\k ->
                let
                    r salt =
                        hash (k * 13 + salt)

                    ( x, y ) =
                        ( -21 + 42 * r 1, -8.3 + 18 * r 2 )

                    h =
                        0.16 + 0.16 * r 3

                    clear =
                        (Ground.isUpper site || y < 7.3)
                            && not (Ground.inPaddy site x y)
                            && not (Ground.besideCanal site x y)
                            && (case Pond.cellAt site (round (x + 11.5)) (round (7.5 - y)) of
                                    Just cell ->
                                        (Pond.tileAt cell).terrain /= Water && not (y < -5.9 && y > -7.05)

                                    Nothing ->
                                        y > -5.9 || y < -7.05
                               )
                in
                if clear then
                    planted site x y <|
                        List.concat
                            [ blade Blade 0.035 ( -0.12, 0, h * 0.8 )
                            , blade Blade 0.035 ( 0.02, 0.03, h )
                            , blade Blade 0.035 ( 0.13, 0, h * 0.7 )
                            ]

                else
                    []
            )


{-| 堤の下の田んぼと、棚田の稲（高さは季節で変わる）
-}
rice : Ground.Valley -> Float -> Model
rice valley h =
    let
        clump lean x y =
            inScene valley x y <|
                List.concat
                    [ blade Blade 0.04 ( -0.16 * h / 0.4 + lean, 0, h * 0.85 )
                    , blade Blade 0.05 ( lean, 0.02, h )
                    , blade Blade 0.04 ( 0.16 * h / 0.4 + lean, 0, h * 0.85 )
                    ]

        terraced row y =
            List.range 0 60
                |> List.map (\i -> -12.6 + 0.42 * toFloat i)
                |> List.indexedMap
                    (\i x ->
                        if Ground.besideCanal (Ground.upperOf valley) x y then
                            []

                        else
                            clump (0.12 * (hash (i * 7 + row) - 0.5)) (x + upper.x) (y + upper.y)
                    )

        upper =
            Ground.origin (Ground.upperOf valley)

        fields =
            -- 里はずれの池の谷では、池を大きく写すため、田んぼを省く
            case valley of
                Ground.Hillside ->
                    List.range -1 7

                Ground.Lakeside ->
                    []
    in
    unshaded
        (fields
            |> List.concatMap
                (\field ->
                    List.range 0 329
                        |> List.map
                            (\i ->
                                let
                                    ( x, y ) =
                                        ( -23.15 + 6.8 * toFloat field + 0.42 * toFloat (modBy 15 i), Ground.riceRow (i // 15) )

                                    lean =
                                        0.12 * (hash (i * 7 + field) - 0.5)
                                in
                                clump lean x y
                            )
                )
            |> (++) (List.indexedMap terraced (Ground.terraceRows (Ground.upperOf valley)) |> List.concat)
        )


{-| 動かない風景ぜんぶを1つのメッシュにしたもの。影は近くの木と建物だけ。
`leafless` は冬の風景で、木は葉を落とす。木や草を作るのに時間がかかるので、2つをまとめて作る
-}
landscape : Ground.Valley -> { leafy : Model, leafless : Model }
landscape valley =
    let
        inside =
            List.concatMap (\site -> trees site |> List.filter (\p -> Ground.isUpper site || p.y < 7.3) |> List.map (inValley site)) (Ground.pondsIn valley)

        around =
            woods valley

        near =
            inside ++ List.filter (\p -> p.y < 24 && abs p.x < 21) around

        fixed =
            everywhere valley alwaysThere

        model shape crown =
            { body = Shape.mesh shape
            , shadow =
                Just
                    (Shape.shadow
                        ((near |> List.concatMap (\p -> crown p |> grow p.crown |> inScene valley p.x p.y))
                            ++ everywhere valley buildingShadows
                        )
                    )
            }
    in
    { leafy =
        model (List.concatMap .shape (inside ++ around) ++ everywhere valley grass ++ everywhere valley (bushes >> List.concat) ++ fixed)
            (\_ -> ball 7 4 Leaf |> stretch 0.68 0.68 0.62 |> move 0 0 1.3)
    , leafless =
        model (List.concatMap .bare (inside ++ around) ++ fixed)
            (\p ->
                if p.evergreen then
                    ball 7 4 Leaf |> stretch 0.5 0.5 0.8 |> move 0 0 1.2

                else
                    stick 4 Bark ( 0.12, 0.03 ) ( 0, 0, 0 ) ( 0, 0, 1.7 )
            )
    }


{-| 谷にある池のものを、どれも谷の座標に置く
-}
everywhere : Ground.Valley -> (Site -> Shape) -> Shape
everywhere valley build =
    List.concatMap (\site -> build site |> shifted site) (Ground.pondsIn valley)


shifted : Site -> Shape -> Shape
shifted site =
    let
        o =
            Ground.origin site
    in
    move o.x o.y o.z


inValley : Site -> Plant -> Plant
inValley site p =
    let
        o =
            Ground.origin site
    in
    { p | x = p.x + o.x, y = p.y + o.y, shape = shifted site p.shape, bare = shifted site p.bare }


alwaysThere : Site -> Shape
alwaysThere site =
    List.concat [ List.concat (reeds site), List.concat (rocks site), if site == ValleyPond then pier else [], if Ground.isUpper site then canalWorks (Ground.valleyOf site) else [], damWorks site, planted site (hutSpot site).x (hutSpot site).y hut ]


buildingShadows : Site -> Shape
buildingShadows site =
    List.concat
        [ planted site (hutSpot site).x (hutSpot site).y (box Wall ( 1.9, 1.3, 0.8 ) |> turn 0.12)
        , planted site (hutSpot site).x (hutSpot site).y (lathe 4 Thatch [ ( 0, 0.82, 0 ), ( 1.05, 0.83, 0 ), ( 0, 1.6, 0 ) ] |> turn (pi / 4) |> stretch 1.55 1.12 1 |> turn 0.12)
        , box Stone ( 0.75, 0.55, 1.1 ) |> move 2.6 -6.05 0.1
        ]


{-| 堤の草地に咲く花（春は黄色い花、夏は青い花、秋はヒガンバナ）
-}
damFlowers : Ground.Valley -> Model
damFlowers valley =
    unshaded
        (List.concatMap damBlooms (Ground.pondsIn valley))


damBlooms : Site -> List Shape
damBlooms site =
        (List.range 0 90
            |> List.map
                (\k ->
                    let
                        ( x, y ) =
                            ( -12 + 24 * hash (k * 7 + 3), -7.05 - 0.75 * hash (k * 11 + 8) )

                        h =
                            0.24 + 0.1 * hash (k * 3)
                    in
                    if Ground.besideCanal site x y then
                        []

                    else
                    shifted site <| planted site x y <|
                        stick 3 Blade ( 0.012, 0.01 ) ( 0, 0, 0 ) ( 0, 0, h )
                            ++ (ball 6 3 RoadsideFlower |> stretch 0.095 0.095 0.05 |> move 0 0 h)
                )
        )

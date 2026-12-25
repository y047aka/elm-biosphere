module View.Scene.Models exposing
    ( Model
    , beetle, burrow, cage, carp, continuous, crayfish, dragonfly, funa, juvenile, loach, medaka, scorpion, snail
    , pads, weeds
    , banks, fence, levee, leveePool, sign, signSpots, tub, tubSpots
    , damFlowers, person, rice, scenery, winterScenery
    )

{-| 立体の模型。動物と人は +x の方を向いている。

模型はどれも一度だけ作り（トップレベルの値）、描くときは位置と向きを変えて使い回す。

-}

import Domain.Pond as Pond exposing (Terrain(..), Tile)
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


{-| かご罠。引数は餌がまだ効いているか（浮きの色）
-}
cage : Bool -> Model
cage fresh =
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
        , buoy (buoyPaint fresh)
        ]
        [ box Cage ( 0.7, 0.44, 0.44 ) ]


{-| 連続捕獲装置：明るい部屋（餌）と暗い部屋
-}
continuous : Bool -> Model
continuous fresh =
    shaded
        [ box Metal ( 0.42, 0.46, 0.42 ) |> move -0.22 0 0
        , box MetalDark ( 0.42, 0.5, 0.46 ) |> move 0.22 0 0
        , box MetalDark ( 0.3, 0.34, 0.03 ) |> move -0.22 0 0.42
        , box Metal ( 0.3, 0.05, 0.05 ) |> move 0.22 0 0.46
        , buoy (buoyPaint fresh) |> move -0.22 0 0
        ]
        [ box Metal ( 0.86, 0.48, 0.44 ) ]


-- RECOVERY AIDS


{-| 水草の囲い：2×2マスを囲む竹の杭と網。中心が原点、水面が高さ0
-}
fence : Model
fence =
    let
        half =
            0.94

        side a =
            List.concat
                [ [ -1, 0 ] |> List.concatMap (\k -> stick 6 Wood ( 0.045, 0.04 ) ( half * k, -half, -0.75 ) ( half * k, -half, 0.5 ))
                , [ -0.12, 0.12, 0.38 ] |> List.concatMap (\z -> stick 3 White ( 0.014, 0.014 ) ( -half, -half, z ) ( half, -half, z ))
                , List.range 0 7
                    |> List.concatMap
                        (\k ->
                            let
                                x =
                                    -half + 2 * half * toFloat k / 8

                                x1 =
                                    x + 2 * half / 8
                            in
                            stick 3 White ( 0.009, 0.009 ) ( x, -half, -0.35 ) ( x1, -half, 0.38 )
                                ++ stick 3 White ( 0.009, 0.009 ) ( x1, -half, -0.35 ) ( x, -half, 0.38 )
                        )
                ]
                |> turn a
    in
    unshaded (List.map (\k -> side (toFloat k * pi / 2)) [ 0, 1, 2, 3 ])


{-| 観察の看板（トンボとメダカの絵つき）。手前（-y）を向く
-}
sign : Model
sign =
    let
        board =
            box Wood ( 0.86, 0.06, 0.56 ) |> move 0 0 0.42
    in
    shaded
        [ both (\s -> stick 5 WoodDark ( 0.04, 0.04 ) ( 0.32 * s, 0.03, -0.1 ) ( 0.32 * s, 0.03, 0.98 ))
        , board
        , box White ( 0.74, 0.02, 0.44 ) |> move 0 -0.035 0.48
        , ball 7 5 Medaka |> stretch 0.13 0.02 0.055 |> move -0.17 -0.05 0.6
        , ball 6 4 Weed |> stretch 0.03 0.02 0.14 |> move 0.02 -0.05 0.64
        , ball 7 5 Dragonfly |> stretch 0.12 0.02 0.025 |> move 0.2 -0.05 0.77
        , both (\s -> ball 6 4 Dragonfly |> stretch 0.03 0.02 0.09 |> move 0.2 -0.05 (0.77 + 0.07 * s))
        , lathe 4 Thatch [ ( 0, 0, 0.1 ), ( 0.62, 0, 0.4 ), ( 0, 0.2, 0.9 ) ] |> turn (pi / 4) |> stretch 1.05 0.35 1 |> move 0 0 1.0
        ]
        [ board ]


signSpots : List ( Float, Float )
signSpots =
    [ ( -7.6, -7.0 ), ( 7.2, -7.0 ), ( -3.4, -7.0 ), ( 10.2, -7.0 ), ( 0.2, -7.0 ) ]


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


tubSpots : List ( Float, Float )
tubSpots =
    [ ( 4.3, -6.95 ), ( 5.5, -7.05 ), ( 8.7, -6.95 ), ( 11.6, -7.0 ) ]


{-| 池の中ほどから `angle` の向きへ進み、水面の上に出た所（岸）
-}
shoreAt : Float -> ( Float, Float )
shoreAt angle =
    let
        at r =
            ( r * cos angle, 1 + r * sin angle )

        go r =
            let
                ( x, y ) =
                    at r
            in
            if r > 14 || Ground.height x y > 0.02 then
                at r

            else
                go (r + 0.1)
    in
    go 3


{-| なだらかな土の岸（1段ごとに1か所）。岸の段差に土を盛り、草を生やす
-}
banks : List Model
banks =
    [ 0.12, pi - 0.12, 0.95 ]
        |> List.indexedMap
            (\i angle ->
                let
                    ( x, y ) =
                        shoreAt angle

                    tuft k =
                        let
                            r salt =
                                hash (i * 97 + k * 5 + salt)

                            ( gx, gy ) =
                                ( -0.3 + 1.2 * r 1, 2.4 * (r 2 - 0.5) )
                        in
                        [ -1, 0, 1 ]
                            |> List.concatMap (\s -> blade Blade 0.045 ( 0.12 * s, 0, 0.3 + 0.2 * r 3 ))
                            |> turn -angle
                            |> move gx gy 0.2
                in
                unshaded
                    [ (ball 16 6 Mud |> stretch 1.3 1.6 0.16)
                        ++ (ball 16 6 Leaf |> stretch 1.15 1.5 0.27 |> move 0.45 0 0)
                        ++ List.concatMap tuft (List.range 0 26)
                        |> turn angle
                        |> move x y 0
                    ]
            )


{-| 浅場の小さな堤：奥の浅場に、岸に沿って低く土を盛る。池干しで水を抜くと、内側に水が残る
-}
levee : Model
levee =
    alongLevee 1.5
        |> List.map
            (\( k, angle, ( x, y ) ) ->
                (ball 7 4 Mud |> stretch 0.42 0.3 0.5)
                    ++ (if modBy 2 k == 0 then
                            ball 6 4 Stone |> stretch 0.13 0.11 0.1 |> move 0.1 -0.1 0.42

                        else
                            []
                       )
                    |> turn (angle + pi / 2)
                    |> move x y -0.33
            )
        |> unshaded


{-| 堤の内側に残る水（池干しで水位が下がったときに見せる）
-}
leveePool : Model
leveePool =
    alongLevee 0.75
        |> List.map (\( _, _, ( x, y ) ) -> disc 12 Dragonfly 0.3 |> grow 0.68 |> move x y -0.2)
        |> unshaded


{-| 奥の岸から `inward` だけ池の側に入った線の上の点（番号・向き・位置）。岸の細かな出入りはならす
-}
alongLevee : Float -> List ( Int, Float, ( Float, Float ) )
alongLevee inward =
    List.range 0 15
        |> List.map
            (\k ->
                let
                    angle =
                        1.02 + 1.1 * toFloat k / 15

                    r =
                        List.range -4 4
                            |> List.map (\i -> shoreAt (angle + 0.09 * toFloat i))
                            |> List.map (\( sx, sy ) -> sqrt (sx ^ 2 + (sy - 1) ^ 2) / 9)
                            |> List.sum
                in
                ( k, angle, ( (r - inward) * cos angle, 1 + (r - inward) * sin angle ) )
            )


buoyPaint : Bool -> Paint
buoyPaint fresh =
    if fresh then
        Buoy

    else
        BuoyFaded



-- PEOPLE


{-| 麦わら帽子と胴長（ウェーダー）の協力者。背の高さはおよそ1.15
-}
person : Paint -> Model
person shirt =
    shaded
        [ both (\s -> lathe 7 Wader [ ( 0, 0, 0 ), ( 0.1, 0.01, 0.1 ), ( 0.085, 0.3, 0.7 ) ] |> move 0 (0.085 * s) 0)
        , lathe 10 Wader [ ( 0.13, 0.22, 0.3 ), ( 0.19, 0.3, 0.6 ), ( 0.185, 0.46, 1 ) ]
        , lathe 10 shirt [ ( 0.19, 0.44, 0.2 ), ( 0.18, 0.58, 0.7 ), ( 0.09, 0.68, 1 ), ( 0, 0.69, 1 ) ]
        , both
            (\s ->
                stick 6 shirt ( 0.06, 0.05 ) ( 0, 0.15 * s, 0.6 ) ( 0.12, 0.25 * s, 0.4 )
                    ++ (ball 6 4 Skin |> grow 0.055 |> move 0.13 (0.26 * s) 0.37)
            )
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
planted : Float -> Float -> Shape -> Shape
planted x y =
    move x y (Ground.height x y)


{-| `bare` は葉を落とした冬の姿（針葉樹はそのまま）
-}
type alias Plant =
    { x : Float, y : Float, seed : Int, shape : Shape, bare : Shape, crown : Float, evergreen : Bool }


tree : Int -> Float -> Float -> Plant
tree seed x y =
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
        planted x y <|
            if pick < 0.3 then
                conifer (size * 0.95)

            else
                bareTree seed size
    , shape =
        planted x y <|
            if pick < 0.3 then
                conifer (size * 0.95)

            else if pick < 0.4 then
                broadleaf (y > 15) seed Blossom size

            else if pick < 0.68 then
                broadleaf (y > 15) seed Leaf size

            else
                broadleaf (y > 15) seed LeafWarm size
    }


{-| 盤面の中の木。池のすぐ手前には置かない（水面が隠れるため）
-}
trees : List Plant
trees =
    Pond.allTiles
        |> List.filterMap
            (\t ->
                let
                    ( x, y ) =
                        Ground.centerOf t

                    hidesWater =
                        List.range 1 3 |> List.any (\k -> isWaterAt t.x (t.y - k) || isWaterAt (t.x - 1) (t.y - k) || isWaterAt (t.x + 1) (t.y - k))
                in
                if t.terrain == Land && t.y < 12 && t.shore == Pond.NaturalShore && hash (t.seed * 3) < 0.62 && not hidesWater && not (nearWater t) then
                    Just (tree t.seed (x + 0.4 * (hash (t.seed * 7) - 0.5)) (y + 0.4 * (hash (t.seed * 11) - 0.5)))

                else
                    Nothing
            )
        |> List.filter (hidesHut >> not)


{-| 小屋に重なる所と、その手前
-}
hidesHut : Plant -> Bool
hidesHut p =
    abs (p.x - hutX) < 2.1 && p.y < hutY + 1.4 && p.y > hutY - 4


isWaterAt : Int -> Int -> Bool
isWaterAt x y =
    Pond.cellAt x y |> Maybe.andThen Pond.water |> (/=) Nothing


nearWater : Tile -> Bool
nearWater t =
    List.any (\( dx, dy ) -> isWaterAt (t.x + dx) (t.y + dy)) [ ( 1, 0 ), ( -1, 0 ), ( 0, 1 ), ( 0, -1 ), ( 1, 1 ), ( -1, 1 ), ( 1, -1 ), ( -1, -1 ) ]


{-| 奥の里山と、両脇の林
-}
woods : List Plant
woods =
    let
        spot k ( x, y ) =
            tree (1000 + k) (x + 1.0 * (hash (k * 5 + 7) - 0.5)) (y + 0.9 * (hash (k * 9 + 5) - 0.5))

        north =
            List.range 0 13
                |> List.concatMap (\j -> List.range -20 20 |> List.map (\i -> ( toFloat i * 1.55 + 0.7 * toFloat (modBy 2 j), 9.6 + toFloat j * 1.55 )))

        sides =
            List.range -2 5
                |> List.concatMap (\j -> [ 14, 15.8, 17.6, 19.4, 21.2, 23 ] |> List.concatMap (\x -> [ ( x, toFloat j * 1.6 ), ( -x, toFloat j * 1.6 ) ]))
    in
    List.indexedMap spot (north ++ sides)
        |> List.filter (\p -> hash (p.seed * 19) < 0.86 && not (hidesHut p))


hutX : Float
hutX =
    -9.6


hutY : Float
hutY =
    9.3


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


reeds : List Shape
reeds =
    Pond.allTiles
        |> List.filter (\t -> t.terrain == Land && nearWater t && t.y < 13 && hash (t.seed * 43) < 0.6)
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
                            planted (x + 0.7 * (r 3 - 0.5)) (y + 0.7 * (r 4 - 0.5)) <|
                                stick 3 Reed ( 0.028, 0.012 ) ( 0, 0, -0.05 ) ( lean, 0, h )
                                    ++ stick 3 Reed ( 0.03, 0.006 ) ( 0, 0, 0 ) ( -lean - 0.12, 0.05, h * 0.75 )
                                    ++ (if k == 1 then
                                            stick 5 ReedHead ( 0.04, 0.04 ) ( lean * 0.9, 0, h * 0.9 ) ( lean * 1.1, 0, h * 1.2 )

                                        else
                                            []
                                       )
                        )
            )


rocks : List Shape
rocks =
    Pond.allTiles
        |> List.filter (\t -> t.terrain == Land && nearWater t && t.y < 13 && hash (t.seed * 47) > 0.66)
        |> List.concatMap
            (\t ->
                let
                    ( x, y ) =
                        Ground.centerOf t
                in
                [ ball 6 4 Stone |> stretch 0.24 0.18 0.15 |> turn (hash t.seed * 3) |> planted (x + 0.3 * hash (t.seed * 3) - 0.1) (y - 0.1)
                , ball 6 4 Stone |> stretch 0.13 0.12 0.1 |> planted (x - 0.25) (y + 0.25 * hash (t.seed * 9))
                ]
            )


bushes : List Shape
bushes =
    Pond.allTiles
        |> List.filter (\t -> t.terrain == Land && t.y < 13 && hash (t.seed * 59) < 0.35 && not (t.x < 3 && abs (t.y - 6) < 3))
        |> List.map
            (\t ->
                let
                    ( x, y ) =
                        Ground.centerOf t
                in
                planted x y (bush (if modBy 2 t.seed == 0 then Leaf else LeafWarm) (0.7 + 0.4 * hash (t.seed * 67)))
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
damWorks : Shape
damWorks =
    let
        crest =
            0.45

        posts =
            List.range -11 11 |> List.filter (\i -> abs (toFloat i - 2.6) > 1) |> List.map toFloat
    in
    List.concat
        [ box Stone ( 0.75, 0.55, 0.75 ) |> move 2.6 -6.05 0.1
        , box Metal ( 0.12, 0.12, 0.4 ) |> move 2.6 -6.05 0.85
        , lathe 10 Buoy [ ( 0.15, -0.02, 0.2 ), ( 0.18, 0, 0.8 ), ( 0.15, 0.02, 0.6 ) ] |> move 2.6 -6.05 1.24
        , List.range 0 3 |> List.concatMap (\k -> box Stone ( 0.6, 0.3, 0.12 ) |> move 2.6 (-5.75 + 0.3 * toFloat k) (0.22 - 0.2 * toFloat k))
        , posts |> List.concatMap (\x -> stick 5 Wood ( 0.035, 0.03 ) ( x, -7.05, crest - 0.35 ) ( x, -7.05, crest + 0.22 ))
        ]


{-| 草むら。池のまわりと堤の法面に散らす
-}
grass : Shape
grass =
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
                        case Pond.cellAt (round (x + 11.5)) (round (7.5 - y)) of
                            Just cell ->
                                (Pond.tileAt cell).terrain /= Water && not (y < -5.9 && y > -7.05)

                            Nothing ->
                                y > -5.9 || y < -7.05
                in
                if clear then
                    planted x y <|
                        List.concat
                            [ blade Blade 0.035 ( -0.12, 0, h * 0.8 )
                            , blade Blade 0.035 ( 0.02, 0.03, h )
                            , blade Blade 0.035 ( 0.13, 0, h * 0.7 )
                            ]

                else
                    []
            )


{-| 堤の下の田んぼの稲（高さは季節で変わる）
-}
rice : Float -> Model
rice h =
    unshaded
        (List.range -1 7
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
                                planted x y <|
                                    List.concat
                                        [ blade Blade 0.04 ( -0.16 * h / 0.4 + lean, 0, h * 0.85 )
                                        , blade Blade 0.05 ( lean, 0.02, h )
                                        , blade Blade 0.04 ( 0.16 * h / 0.4 + lean, 0, h * 0.85 )
                                        ]
                            )
                )
        )


{-| 動かない風景ぜんぶを1つのメッシュにしたもの。影は近くの木と建物だけ
-}
scenery : Model
scenery =
    { body = Shape.mesh (List.concatMap .shape (trees ++ woods) ++ grass ++ List.concat bushes ++ alwaysThere)
    , shadow =
        Just
            (Shape.shadow
                (nearTrees
                    |> List.concatMap (\p -> ball 7 4 Leaf |> stretch 0.68 0.68 0.62 |> move 0 0 1.3 |> grow p.crown |> planted p.x p.y)
                    |> (++) buildingShadows
                )
            )
    }


{-| 冬の風景。木は葉を落とす
-}
winterScenery : Model
winterScenery =
    { body = Shape.mesh (List.concatMap .bare (trees ++ woods) ++ alwaysThere)
    , shadow =
        Just
            (Shape.shadow
                (nearTrees
                    |> List.concatMap
                        (\p ->
                            (if p.evergreen then
                                ball 7 4 Leaf |> stretch 0.5 0.5 0.8 |> move 0 0 1.2

                             else
                                stick 4 Bark ( 0.12, 0.03 ) ( 0, 0, 0 ) ( 0, 0, 1.7 )
                            )
                                |> grow p.crown
                                |> planted p.x p.y
                        )
                    |> (++) buildingShadows
                )
            )
    }


nearTrees : List Plant
nearTrees =
    trees ++ List.filter (\p -> p.y < 15 && abs p.x < 21) woods


alwaysThere : Shape
alwaysThere =
    List.concat [ List.concat reeds, List.concat rocks, pier, damWorks, planted hutX hutY hut ]


buildingShadows : Shape
buildingShadows =
    List.concat
        [ planted hutX hutY (box Wall ( 1.9, 1.3, 0.8 ) |> turn 0.12)
        , planted hutX hutY (lathe 4 Thatch [ ( 0, 0.82, 0 ), ( 1.05, 0.83, 0 ), ( 0, 1.6, 0 ) ] |> turn (pi / 4) |> stretch 1.55 1.12 1 |> turn 0.12)
        , box Stone ( 0.75, 0.55, 1.1 ) |> move 2.6 -6.05 0.1
        ]


{-| 堤の草地に咲く花（春は黄色い花、夏は青い花、秋はヒガンバナ）
-}
damFlowers : Model
damFlowers =
    unshaded
        (List.range 0 90
            |> List.map
                (\k ->
                    let
                        ( x, y ) =
                            ( -12 + 24 * hash (k * 7 + 3), -7.05 - 0.75 * hash (k * 11 + 8) )

                        h =
                            0.24 + 0.1 * hash (k * 3)
                    in
                    planted x y <|
                        stick 3 Blade ( 0.012, 0.01 ) ( 0, 0, 0 ) ( 0, 0, h )
                            ++ (ball 6 3 RoadsideFlower |> stretch 0.095 0.095 0.05 |> move 0 0 h)
                )
        )

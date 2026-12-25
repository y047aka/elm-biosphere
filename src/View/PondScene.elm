module View.PondScene exposing (Carrying(..), Config, Popup, Stage, cellAtPoint, legend, stage, uncollected, view)

{-| ため池の立体図。

  - 地形・木・生きもの・罠・人は elm-3d-scene で描く（日なたと影つき）。
  - 水面と舞い落ちるものは自作のシェーダー（`View.Scene.Water`）を、同じ深度で重ねる。
  - 操作と文字は、その上に重ねた透明な SVG で受け持つ。マス目をカメラで画面に投影して、
    `Config` のイベントを出す。

カメラは画面の大きさに合わせて決め（`stage`）、遊んでいる間は動かさない。マスを押し間違えにくく、投影も軽い。

-}

import Angle
import Array exposing (Array)
import Axis3d
import BoundingBox3d
import Camera3d exposing (Camera3d)
import Color
import Direction3d
import Domain.Calendar as Calendar exposing (Season(..))
import Domain.Crayfish as Crayfish exposing (Class(..), Place(..), Stature(..))
import Domain.Management exposing (TrapKind(..))
import Domain.Natives as Natives exposing (Native(..))
import Domain.Pond as Pond exposing (Cell, Footing(..), Tile, WaterCell)
import Domain.Shop as Shop exposing (Goods(..), Plot(..), Ware(..))
import Domain.Trap as Trap exposing (Trap)
import Domain.WaterDict as WaterDict
import Domain.World as World exposing (World)
import Html exposing (Html)
import Html.Attributes as H
import Illuminance
import Json.Decode as Decode
import Length exposing (Meters)
import Math.Matrix4 as Mat4 exposing (Mat4)
import Math.Vector3 as Vec3 exposing (vec3)
import Point3d
import Quantity
import Scene3d exposing (Entity)
import Scene3d.Light as Light
import Scene3d.Material as Material
import Scene3d.Mesh as Mesh
import Svg exposing (Svg)
import Svg.Attributes as A
import Svg.Events as E
import Temperature
import Triangle3d
import Vector3d
import View.Scene.Ground as Ground
import View.Scene.Models as Models exposing (Model)
import View.Scene.Palette as Palette exposing (hash)
import View.Scene.Shape exposing (Space)
import View.Scene.Water as Water
import WebGL
import WebGL.Matrices



-- CONFIG


type alias Popup =
    { cell : Cell, text : String, age : Float }


{-| 持ち上げて動かしているもの（元のマス）か、これから場所を選ぶ品物。どちらの間も時間は止まる
-}
type Carrying
    = CarryTrap WaterCell
    | CarryFence WaterCell
    | CarryNew Plot


type alias Config msg =
    { onClick : Cell -> msg
    , onHover : Maybe Cell -> msg
    , onPress : Cell -> msg -- マウスボタンを押した（罠・囲いのドラッグ開始）
    , onRelease : Cell -> msg -- マウスボタンを離した（罠・囲いのドロップ）
    , carrying : Maybe Carrying -- 動かしている・置こうとしているもの
    , onTouchStart : Cell -> msg -- 罠・囲いのあるマスに指で触れた
    , onTouchMove : Float -> Float -> msg -- ドラッグ中に指が動いた（ページ上の座標）
    , onTouchEnd : Float -> Float -> msg -- 指を離した（ページ上の座標）
    , onTouchCancel : msg
    , hover : Maybe Cell -- 動かしている間、移動先の候補になっているマス
    , popups : List Popup
    , dayProgress : Float -- 1日のうちどこまで進んだか（0〜1）。協力者の巡回の動きに使う
    }



-- CAMERA


{-| 画面の大きさに合わせた、池の写し方。

`width`・`height` は SVG の座標での大きさ。池の幅がどの画面でもおよそ720になるようにして、
文字や印の大きさを池に揃える（小さな画面では `label` 倍に拡大する）

-}
type alias Stage =
    { width : Float
    , height : Float
    , label : Float
    , pixels : ( Int, Int )
    , camera : Camera3d Meters Space
    , projection : Mat4
    }


{-| 画面いっぱいに風景を描き、上下に重ねるパネル（`top`・`bottom`）の間に池と堤の人が収まるように、
カメラの画角・角度・位置を決める。大きさは CSS のピクセル
-}
stage : { width : Float, height : Float, top : Float, bottom : Float, pixelRatio : Float } -> Stage
stage area =
    let
        -- 縦長の画面ほど上から見下ろし、池を縦に大きく見せる
        pitch =
            clamp 39 60 (39 + (1.45 - area.width / area.height) * 32)

        -- 収めたい範囲の大きさ（SVG の座標）
        ( pondWidth, pondHeight ) =
            ( 752, 262 * sin (degrees pitch) / sin (degrees 39) )

        scale =
            min (area.width / pondWidth) (max 60 (area.height - area.top - area.bottom) / pondHeight)

        ( w, h ) =
            ( area.width / scale, area.height / scale )

        -- 描く細かさ。大きな画面では重くなりすぎないよう抑える
        density =
            min (min 2 area.pixelRatio) (sqrt (2600000 / (area.width * area.height)))

        at y =
            let
                distance =
                    43.5

                cam =
                    Camera3d.lookAt
                        { eyePoint = Point3d.meters 0 (y - distance * cos (degrees pitch)) (distance * sin (degrees pitch))
                        , focalPoint = Point3d.meters 0 y 0
                        , upDirection = Direction3d.positiveZ
                        , projection = Camera3d.Perspective
                        , fov = Camera3d.angle (Angle.radians (2 * atan (tan (degrees 11.75) * h / 480)))
                        }
            in
            { width = w
            , height = h
            , label = clamp 1 1.7 (0.85 / scale)
            , pixels = ( round (area.width * density), round (area.height * density) )
            , camera = cam
            , projection = viewProjection cam (w / h)
            }

        target =
            (area.top + (area.height - area.top - area.bottom) / 2) / scale

        middle st =
            (Tuple.second (project st 0 8.2 0) + Tuple.second (project st 0 -8.2 0)) / 2

        -- カメラを奥へ動かすほど、池は画面の下へ動く
        search n low high =
            let
                y =
                    (low + high) / 2
            in
            if n <= 0 then
                at y

            else if middle (at y) < target then
                search (n - 1) y high

            else
                search (n - 1) low y
    in
    search 16 -12 14


{-| elm-3d-scene が場面の大きさから決める手前と奥の限界を、同じ式で求める。
自作のシェーダーで描く水面の深度を、elm-3d-scene の描いたものと合わせるため。
地形がいちばん大きいので、`backdrop` がいつも場面の大きさを決める
-}
viewProjection : Camera3d Meters Space -> Float -> Mat4
viewProjection camera aspect =
    let
        b =
            BoundingBox3d.extrema sceneBounds

        corners =
            [ b.minX, b.maxX ]
                |> List.concatMap (\x -> [ b.minY, b.maxY ] |> List.concatMap (\y -> [ b.minZ, b.maxZ ] |> List.map (Point3d.xyz x y)))
                |> List.map (Point3d.relativeTo (Camera3d.frame camera))

        bounds =
            BoundingBox3d.hullN corners
                |> Maybe.withDefault (BoundingBox3d.singleton Point3d.origin)

        diameter =
            BoundingBox3d.dimensions bounds
                |> (\( dx, dy, dz ) -> Vector3d.length (Vector3d.xyz dx dy dz))

        near =
            Quantity.max clipDepth (Quantity.negate (BoundingBox3d.maxZ bounds))
                |> Quantity.multiplyBy 0.99

        far =
            Quantity.negate (BoundingBox3d.minZ bounds)
                |> Quantity.plus diameter
                |> Quantity.multiplyBy 1.01
    in
    Mat4.mul
        (WebGL.Matrices.projectionMatrix camera { nearClipDepth = near, farClipDepth = far, aspectRatio = aspect })
        (WebGL.Matrices.viewMatrix camera)


clipDepth : Length.Length
clipDepth =
    Length.meters 5


sceneBounds : BoundingBox3d.BoundingBox3d Meters Space
sceneBounds =
    BoundingBox3d.from
        (Point3d.meters (Ground.extent.west - 1) (Ground.extent.south - 1) -9)
        (Point3d.meters (Ground.extent.east + 1) (Ground.extent.north + 1) 11)


{-| 場面の大きさを一定に保つための、見えない目印（箱の対角にある小さな点）
-}
backdrop : Entity Space
backdrop =
    let
        b =
            BoundingBox3d.extrema sceneBounds

        far =
            Point3d.xyz b.maxX b.maxY b.maxZ
    in
    [ Triangle3d.from (Point3d.xyz b.minX b.minY b.minZ) far far ]
        |> Mesh.triangles
        |> Scene3d.mesh (Material.color Color.black)


{-| 池の中の位置 → 絵の座標
-}
project : Stage -> Float -> Float -> Float -> ( Float, Float )
project st x y z =
    let
        p =
            Mat4.transform st.projection (vec3 x y z)
    in
    ( (Vec3.getX p + 1) / 2 * st.width, (1 - Vec3.getY p) / 2 * st.height )


{-| 画面上の池の位置（ページ座標）から、指の下のマスを求める
-}
cellAtPoint : Stage -> World -> { x : Float, y : Float, width : Float } -> ( Float, Float ) -> Maybe Cell
cellAtPoint st world rect ( px, py ) =
    let
        scale =
            rect.width / st.width

        ( sx, sy ) =
            ( (px - rect.x) / scale, (py - rect.y) / scale )

        level =
            Ground.levelAt (World.drawdownNow world)

        distance t =
            let
                ( x, y ) =
                    Ground.centerOf t

                ( cx, cy ) =
                    project st x y (max level (Ground.height x y))
            in
            -- 奥行き方向は縮んで見えるので、その分だけ縦の差を大きく数える
            (sx - cx) ^ 2 + ((sy - cy) * 1.45) ^ 2
    in
    Pond.allTiles
        |> List.map (\t -> ( distance t, t.cell ))
        |> nearest
        |> Maybe.andThen
            (\( d, cell ) ->
                if d < 24 ^ 2 then
                    Just cell

                else
                    Nothing
            )


nearest : List ( Float, a ) -> Maybe ( Float, a )
nearest =
    List.foldl
        (\( d, a ) best ->
            case best of
                Just ( b, _ ) ->
                    if d < b then
                        Just ( d, a )

                    else
                        best

                Nothing ->
                    Just ( d, a )
        )
        Nothing



-- VIEW


{-| `time` は眺めの時計（秒）。水面の揺れや人の動きに使い、池の中の日付とは別に進む
-}
view : { look : Palette.Look, time : Float, stage : Stage } -> Config msg -> World -> Html msg
view scene config world =
    let
        look =
            scene.look

        time =
            scene.time

        viewpoint =
            scene.stage

        unit =
            units world

        frame =
            { look = look
            , stage = viewpoint
            , time = time
            , level = Ground.levelAt (World.drawdownNow world)
            , season = Calendar.season world.date
            , moment = toFloat (Calendar.daysElapsed world.date) + config.dayProgress
            }

        entities =
            List.concat
                [ backdrop
                    :: Scene3d.mesh (Material.texturedMatte look.ground) Ground.terrain
                    :: List.map (\m -> place frame m { x = 0, y = 0, z = 0, heading = 0, size = 1 }) (seasonal frame.season)
                , List.map (trap frame config) (WaterDict.toList world.traps)
                , fences frame config world
                , aids frame world
                , volunteers frame world
                , walker frame config.dayProgress world
                ]

        creatures =
            backdrop
                :: crayfish frame unit world
                ++ plants frame world
                ++ natives frame world

        water layer =
            Water.surface layer
                { view = viewpoint.projection
                , eye = Vec3.fromRecord (Point3d.toMeters (Camera3d.eyePoint viewpoint.camera))
                , level = frame.level
                , murk = clamp 0 1 (World.turbidity world)
                , time = time
                , season = frame.season
                }

        drifting =
            case frame.season of
                Spring ->
                    [ Water.drift Water.Petals viewpoint.projection time ]

                Summer ->
                    []

                Autumn ->
                    [ Water.drift Water.Leaves viewpoint.projection time ]

                Winter ->
                    [ Water.drift Water.Snow viewpoint.projection time ]
    in
    Html.div [ H.class "pond-3d", H.class (seasonClass frame.season) ]
        [ Html.div [ H.class "scene" ]
            [ WebGL.toHtmlWith
                [ WebGL.depth 1, WebGL.stencil 0, WebGL.alpha True, WebGL.antialias, WebGL.clearColor 0.35 0.5 0.38 1 ]
                [ H.width (Tuple.first viewpoint.pixels), H.height (Tuple.second viewpoint.pixels), H.class "scene-canvas" ]
                (List.concat
                    [ render viewpoint frame.season True entities
                    , [ water Water.Body ]
                    , render viewpoint frame.season False creatures
                    , water Water.Skin :: drifting
                    ]
                )
            , Html.div [ H.class "lens lens-far" ] []
            , Html.div [ H.class "lens lens-near" ] []
            , Html.div [ H.class "lens-light" ] []
            ]
        , overlay frame config world
        ]


{-| 模型1つが表す数
-}
units : World -> { adult : Int, juvenile : Int, burrow : Int }
units world =
    let
        totals =
            World.crayfishTotals world
    in
    { adult = unitFor 150 totals.active
    , juvenile = unitFor 120 totals.juveniles
    , burrow = unitFor 60 (totals.burrowed + Crayfish.brooding (World.crayfishCensus world))
    }


seasonClass : Season -> String
seasonClass season =
    case season of
        Spring ->
            "spring"

        Summer ->
            "summer"

        Autumn ->
            "autumn"

        Winter ->
            "winter"


{-| 季節で入れ替わる風景
-}
seasonal : Season -> List Model
seasonal season =
    case season of
        Spring ->
            [ Models.scenery, Models.damFlowers, seedlings ]

        Summer ->
            [ Models.scenery, Models.damFlowers, tallRice ]

        Autumn ->
            [ Models.scenery, Models.damFlowers, tallRice ]

        Winter ->
            [ Models.winterScenery, stubble ]


seedlings : Model
seedlings =
    Models.rice 0.2


tallRice : Model
tallRice =
    Models.rice 0.5


stubble : Model
stubble =
    Models.rice 0.1


{-| 季節ごとの日差しで描く。水の中のものは影を落とさない
-}
render : Stage -> Season -> Bool -> List (Entity Space) -> List WebGL.Entity
render st season shadows entities =
    let
        ( sunTemperature, sunLux, skyLux ) =
            case season of
                Spring ->
                    ( 5400, 74000, 26000 )

                Summer ->
                    ( 5600, 86000, 25000 )

                Autumn ->
                    ( 4500, 74000, 24000 )

                Winter ->
                    ( 6100, 58000, 33000 )

        sun =
            Light.directional (Light.castsShadows shadows)
                { direction = Direction3d.xyZ (Angle.degrees 38) (Angle.degrees -44)
                , intensity = Illuminance.lux sunLux
                , chromaticity = Light.colorTemperature (Temperature.kelvins sunTemperature)
                }

        sky =
            Light.overhead
                { upDirection = Direction3d.positiveZ
                , chromaticity = Light.skylight
                , intensity = Illuminance.lux skyLux
                }

        bounce =
            Light.overhead
                { upDirection = Direction3d.negativeZ
                , chromaticity = Light.daylight
                , intensity = Illuminance.lux 17000
                }
    in
    Scene3d.toWebGLEntities
        { lights = Scene3d.threeLights sun sky bounce
        , camera = st.camera
        , clipDepth = clipDepth
        , exposure = Scene3d.exposureValue 14.75
        , toneMapping = Scene3d.noToneMapping
        , whiteBalance = Light.daylight
        , aspectRatio = st.width / st.height
        , supersampling = 1
        , entities = entities
        }



-- PLACING MODELS


type alias Frame =
    { look : Palette.Look
    , stage : Stage
    , time : Float
    , level : Float -- 水面の高さ
    , season : Season
    , moment : Float -- 日数（1日の途中も含む）。動物の動きに使う
    }


type alias Pose =
    { x : Float, y : Float, z : Float, heading : Float, size : Float }


place : Frame -> Model -> Pose -> Entity Space
place frame model pose =
    let
        material =
            Material.texturedMatte frame.look.props
    in
    (case model.shadow of
        Just shadow ->
            Scene3d.meshWithShadow material model.body shadow

        Nothing ->
            Scene3d.mesh material model.body
    )
        |> Scene3d.scaleAbout Point3d.origin pose.size
        |> Scene3d.rotateAround Axis3d.z (Angle.radians pose.heading)
        |> Scene3d.translateBy (Vector3d.meters pose.x pose.y pose.z)


{-| 池底から `clearance` 上。ただし深い所では、濁った水ごしにも見えるよう水面の近くまで浮かせて描く
-}
swimZ : Frame -> Float -> Float -> Float -> Float
swimZ frame depthShown x y =
    max (Ground.height x y + 0.01) (frame.level - depthShown)


{-| 決まった間隔で行き先を変えながら、なめらかに動き回る。返り値は位置（-0.5〜0.5 のずれ）と向き
-}
wander : Float -> Int -> Float -> { dx : Float, dy : Float, heading : Float }
wander period seed moment =
    let
        t =
            moment / period + hash (seed * 3)

        i =
            floor t

        ease k =
            k * k * (3 - 2 * k)

        point k =
            ( hash (seed * 17 + k * 101) - 0.5, hash (seed * 23 + k * 103) - 0.5 )

        ( x0, y0 ) =
            point i

        ( x1, y1 ) =
            point (i + 1)

        k0 =
            ease (t - toFloat i)

        aim ( ax, ay ) ( bx, by ) =
            atan2 (by - ay) (bx - ax)

        -- 向きは、次の行き先へゆっくり変える
        h0 =
            aim ( x0, y0 ) ( x1, y1 )

        previous =
            aim (point (i - 1)) ( x0, y0 )

        swing =
            h0 - previous - 2 * pi * toFloat (round ((h0 - previous) / (2 * pi)))
    in
    { dx = x0 + (x1 - x0) * k0
    , dy = y0 + (y1 - y0) * k0
    , heading = previous + swing * ease (clamp 0 1 ((t - toFloat i) * 4))
    }


still : Int -> { dx : Float, dy : Float, heading : Float }
still seed =
    { dx = hash (seed * 17) - 0.5, dy = hash (seed * 23) - 0.5, heading = 2 * pi * hash (seed * 29) }



-- LIVING THINGS


{-| 1つの模型が表す数。模型の数がおよそ `maxDots` に収まるようにする
-}
unitFor : Float -> Float -> Int
unitFor maxDots count =
    max 1 (ceiling (count / maxDots))


{-| 端数は確率的に丸める（小数の個体も、時々1つの点として見える）
-}
dotCount : Int -> Float -> Int -> Int
dotCount seed count unit =
    let
        x =
            count / toFloat unit

        whole =
            floor x
    in
    if hash seed < x - toFloat whole then
        whole + 1

    else
        whole


weedModels : Array Model
weedModels =
    Array.initialize 4 (\i -> Models.weeds (i + 1))


padModels : Array Model
padModels =
    Array.initialize 4 (\i -> Models.pads False (i + 1))


floweringPads : Array Model
floweringPads =
    Array.initialize 4 (\i -> Models.pads True (i + 1))


plants : Frame -> World -> List (Entity Space)
plants frame world =
    Pond.waterCells
        |> List.concatMap
            (\c ->
                let
                    t =
                        Pond.waterTile c

                    amount =
                        round ((World.patchAt c world).plant * 4)

                    ( x, y ) =
                        Ground.centerOf t

                    heading =
                        toFloat (floor (4 * hash (t.seed * 7))) * pi / 2 + 0.12 * sin (frame.time * 0.5 + x)

                    bed =
                        Ground.height x y

                    draw models z size =
                        Array.get (min 4 amount - 1) models
                            |> Maybe.map (\m -> place frame m { x = x, y = y, z = z, heading = heading, size = size })
                in
                if amount < 1 then
                    []

                else
                    List.filterMap identity
                        [ draw weedModels bed (clamp 0.3 1.1 (0.3 + 0.75 * (frame.level - bed)))
                        , if t.baseDepth < 1.1 && hash (t.seed * 83) < 0.5 then
                            draw
                                (if frame.season == Summer then
                                    floweringPads

                                 else
                                    padModels
                                )
                                (max (bed + 0.03) (frame.level + 0.012 + 0.006 * sin (frame.time * 1.2 + x * 2)))
                                1

                          else
                            Nothing
                        ]
            )


crayfish : Frame -> { adult : Int, juvenile : Int, burrow : Int } -> World -> List (Entity Space)
crayfish frame unit world =
    let
        lively =
            Crayfish.activity (World.waterTemperature world) > 0.3

        around ( x, y ) seed =
            if lively then
                wander 3.5 seed frame.moment

            else
                still seed

        some model size salt count each t =
            List.range 1 (dotCount (t.seed * 101 + salt) count each)
                |> List.map
                    (\k ->
                        let
                            seed =
                                t.seed * 31 + k * 7 + salt

                            ( cx, cy ) =
                                Ground.centerOf t

                            at =
                                around ( cx, cy ) seed

                            ( x, y ) =
                                ( cx + at.dx * 0.95, cy + at.dy * 0.95 )
                        in
                        place frame
                            model
                            { x = x
                            , y = y
                            , z = swimZ frame 0.24 x y
                            , heading = at.heading
                            , size = size * (0.9 + 0.2 * hash seed)
                            }
                    )
    in
    Pond.waterCells
        |> List.concatMap
            (\c ->
                let
                    t =
                        Pond.waterTile c

                    p =
                        (World.patchAt c world).crayfish
                in
                List.concat
                    [ some Models.crayfish 0.78 11 (Crayfish.get (Adult Larger Active) p) unit.adult t
                    , some Models.crayfish 0.56 23 (Crayfish.get (Adult Smaller Active) p) unit.adult t
                    , some Models.juvenile 0.55 37 (Crayfish.juveniles p) unit.juvenile t
                    , List.range 1 (dotCount (t.seed * 7) (Crayfish.burrowed p + Crayfish.brooding p) unit.burrow)
                        |> List.map
                            (\k ->
                                let
                                    at =
                                        still (t.seed * 13 + k * 5)

                                    ( cx, cy ) =
                                        Ground.centerOf t

                                    ( x, y ) =
                                        ( cx + at.dx * 0.8, cy + at.dy * 0.8 )
                                in
                                place frame Models.burrow { x = x, y = y, z = swimZ frame 0.16 x y, heading = at.heading, size = 1 }
                            )
                    ]
            )


natives : Frame -> World -> List (Entity Space)
natives frame world =
    let
        wet =
            Pond.waterCells
                |> List.map Pond.waterTile
                |> List.filter (\t -> t.baseDepth - World.drawdownNow world > 0.15)
                |> Array.fromList

        tileFor k =
            Array.get (floor (hash k * toFloat (Array.length wet))) wet

        -- 池を広く泳ぐもの：行き先のマスを数日おきに変える
        roam period seed =
            let
                t =
                    frame.moment / period + hash (seed * 5)

                i =
                    floor t

                k =
                    t - toFloat i

                e =
                    k * k * (3 - 2 * k)
            in
            Maybe.map2
                (\a b ->
                    let
                        ( ( ax, ay ), ( bx, by ) ) =
                            ( Ground.centerOf a, Ground.centerOf b )

                        ( x, y ) =
                            ( ax + (bx - ax) * e, ay + (by - ay) * e )
                    in
                    { x = x, y = y, heading = atan2 (by - ay) (bx - ax) + 0.12 * sin (frame.time * 5 + toFloat seed) }
                )
                (tileFor (seed * 1009 + i * 37))
                (tileFor (seed * 1009 + (i + 1) * 37))

        some species each most draw =
            List.range 1 (min most (ceiling (Natives.get species world.natives / each)))
                |> List.filterMap draw

        swimmer model salt period size depthShown k =
            roam period (salt + k)
                |> Maybe.map (\p -> place frame model { x = p.x, y = p.y, z = swimZ frame depthShown p.x p.y, heading = p.heading, size = size })
    in
    List.concat
        [ some Snail 40 12 (swimmer Models.snail 1700 60 1 0.2)
        , some Loach 15 12 (swimmer Models.loach 1300 14 1 0.2)
        , some Funa 12 12 (swimmer Models.funa 1200 9 0.85 0.26)
        , some Medaka 25 20 (swimmer Models.medaka 1100 7 1 0.18)
        , some WaterScorpion 4 10 (swimmer Models.scorpion 1500 24 0.9 0.12)
        , some DivingBeetle 2 10 (swimmer Models.beetle 1400 10 1 0.14)
        , some Dragonfly
            120
            14
            (\k ->
                roam 5 (1600 + k)
                    |> Maybe.map
                        (\p ->
                            place frame
                                Models.dragonfly
                                { x = p.x + 0.4 * sin (frame.time * 0.9 + toFloat k)
                                , y = p.y + 0.3 * cos (frame.time * 0.7 + toFloat k)
                                , z = 0.75 + 0.35 * hash k + 0.08 * sin (frame.time * 3 + toFloat k)
                                , heading = p.heading
                                , size = 0.95
                                }
                        )
            )
        , List.range 1 world.carp |> List.filterMap (swimmer Models.carp 1900 11 1.35 0.28)
        ]



-- TRAPS AND PEOPLE


{-| 巡回の人影がまだ着いていない罠の中身。引き上げは1日の終わりに済んでいるが、
人影が着くまでは、引き上げた数を罠の中身として見せる
-}
uncollected : Float -> World -> WaterCell -> Float
uncollected progress world c =
    let
        legs =
            toFloat (List.length world.rounds.hauled)
    in
    world.rounds.hauled
        |> List.indexedMap Tuple.pair
        |> List.filter (\( i, ( hc, _ ) ) -> hc == c && progress * legs < toFloat (i + 1))
        |> List.map (\( _, ( _, got ) ) -> got)
        |> List.sum


{-| その日の巡回の道順（先頭が出発点）と、罠ごとに回収した数。まだ巡回していなければ空
-}
crewRoute : World -> List ( WaterCell, Float )
crewRoute world =
    case ( world.rounds.from, world.rounds.hauled ) of
        ( from, [] ) ->
            -- その日は何も引き上げていない：最後に引き上げた罠のそばで待つ
            from |> Maybe.map (\c -> [ ( c, 0 ) ]) |> Maybe.withDefault []

        ( Just c, hauled ) ->
            ( c, 0 ) :: hauled

        ( Nothing, (( first, _ ) :: _) as hauled ) ->
            ( first, 0 ) :: hauled


cages : { fresh : Model, stale : Model }
cages =
    { fresh = Models.cage True, stale = Models.cage False }


continuousTraps : { fresh : Model, stale : Model }
continuousTraps =
    { fresh = Models.continuous True, stale = Models.continuous False }


{-| 罠。ドラッグ中は、水から持ち上げて指の下のマスに見せる
-}
trap : Frame -> Config msg -> ( WaterCell, Trap ) -> Entity Space
trap frame config ( c, tr ) =
    let
        lifted =
            config.carrying == Just (CarryTrap c)

        t =
            if lifted then
                Pond.tileAt (config.hover |> Maybe.withDefault (Pond.cellOf c))

            else
                Pond.waterTile c

        ( x, y ) =
            Ground.centerOf t

        models =
            case Trap.kind tr of
                CageTrap ->
                    cages

                ContinuousTrap ->
                    continuousTraps
    in
    place frame
        (if Trap.bait tr > 0.5 then
            models.fresh

         else
            models.stale
        )
        { x = x
        , y = y

        -- 半分ほど水面から出して、どこに置いたか分かるようにする
        , z =
            swimZ frame 0.3 x y
                + 0.015
                * sin (frame.time * 1.4 + x * 3 + y)
                + (if lifted then
                    0.5

                   else
                    0
                  )
        , heading = 0.5 * (hash (t.seed * 13) - 0.5) + 0.05 * sin (frame.time * 0.8 + x)
        , size = 1.05
        }


{-| 水草の囲い。ドラッグ中は、置ける所まで持ち上げて見せる
-}
fences : Frame -> Config msg -> World -> List (Entity Space)
fences frame config world =
    let
        at cells =
            let
                centers =
                    List.map (Pond.waterTile >> Ground.centerOf) cells

                n =
                    toFloat (max 1 (List.length centers))
            in
            ( List.sum (List.map Tuple.first centers) / n, List.sum (List.map Tuple.second centers) / n )

        draw cells =
            let
                lifted =
                    case config.carrying of
                        Just (CarryFence from) ->
                            if List.member from cells then
                                Just from

                            else
                                Nothing

                        _ ->
                            Nothing

                ( x, y ) =
                    at (lifted |> Maybe.andThen (\from -> movedTo config world from) |> Maybe.withDefault cells)
            in
            place frame
                Models.fence
                { x = x
                , y = y
                , z =
                    if lifted == Nothing then
                        0

                    else
                        0.45
                , heading = 0
                , size = 1
                }
    in
    List.map draw world.fences


{-| 囲いを指の下へ動かせるなら、そのマス
-}
movedTo : Config msg -> World -> WaterCell -> Maybe (List WaterCell)
movedTo config world from =
    config.hover
        |> Maybe.andThen Pond.water
        |> Maybe.andThen (\to -> World.movedFence from to world |> Result.toMaybe)


{-| 買った、回復を手伝う品：看板・避難ビオトープの容器・土の岸・浅場の堤
-}
aids : Frame -> World -> List (Entity Space)
aids frame world =
    let
        count goods =
            World.boughtCount (Goods goods) world

        standing model spots goods =
            List.take (count goods) spots
                |> List.map (\( x, y ) -> place frame model { x = x, y = y, z = Ground.height x y, heading = 0, size = 1 })

        fixed models goods =
            List.take (count goods) models
                |> List.map (\m -> place frame m { x = 0, y = 0, z = 0, heading = 0, size = 1 })
    in
    List.concat
        [ standing Models.sign Models.signSpots Sign
        , standing Models.tub Models.tubSpots Tub
        , fixed Models.banks Bank
        , fixed [ Models.levee ] Levee
        , if World.drawdownNow world > 0.3 then
            fixed [ Models.leveePool ] Levee

          else
            []
        ]


people : Array Model
people =
    Array.fromList (List.map Models.person [ Palette.ShirtBlue, Palette.ShirtYellow, Palette.ShirtGreen, Palette.ShirtPink ])


someone : Int -> Model
someone k =
    Array.get (modBy 4 k) people |> Maybe.withDefault Models.crayfish


{-| 堤の下の道に並ぶ協力者。ときどき体を揺らし、池の方を向いている
-}
volunteers : Frame -> World -> List (Entity Space)
volunteers frame world =
    let
        n =
            world.crew.volunteers

        gap =
            min 1.5 (20 / toFloat (max 1 (n - 1)))
    in
    List.range 0 (n - 1)
        |> List.map
            (\k ->
                let
                    x =
                        -10.4 + gap * toFloat k + 0.25 * (hash (k * 5) - 0.5)

                    y =
                        -7.75 + 0.3 * (hash (k * 7) - 0.5)
                in
                place frame
                    (someone k)
                    { x = x
                    , y = y
                    , z = Ground.height x y + 0.05 * max 0 (sin (frame.time * 2.6 + toFloat k * 2.1)) ^ 6
                    , heading = -(pi / 2) + 0.9 * sin (frame.time * 0.35 + toFloat k * 1.7)
                    , size = 1
                    }
            )


{-| 巡回している協力者のいる所。罠のとなりを、胴長で水に入って歩く
-}
walkerAt : Float -> World -> Maybe { x : Float, y : Float, heading : Float, legs : Float }
walkerAt progress world =
    let
        route =
            crewRoute world |> List.map (Tuple.first >> Pond.waterTile >> Ground.centerOf)

        legs =
            toFloat (List.length route - 1)

        t =
            clamp 0 (max 0 legs) (progress * legs)

        i =
            min (floor t) (max 0 (List.length route - 2))

        k =
            t - toFloat i
    in
    case List.drop i route of
        ( x0, y0 ) :: ( x1, y1 ) :: _ ->
            Just { x = x0 + (x1 - x0) * k + 0.62, y = y0 + (y1 - y0) * k + 0.1, heading = atan2 (y1 - y0) (x1 - x0), legs = legs }

        [ ( x, y ) ] ->
            Just { x = x + 0.62, y = y + 0.1, heading = -(pi / 2), legs = 0 }

        [] ->
            Nothing


walker : Frame -> Float -> World -> List (Entity Space)
walker frame progress world =
    case walkerAt progress world of
        Just p ->
            [ place frame
                (someone 1)
                { x = p.x
                , y = p.y
                , z =
                    swimZ frame 0.36 p.x p.y
                        + (if p.legs > 0 then
                            0.05 * abs (sin (frame.time * 9))

                           else
                            0
                          )
                , heading = p.heading
                , size = 1.1
                }
            ]

        Nothing ->
            []



-- OVERLAY：操作と文字


overlay : Frame -> Config msg -> World -> Html msg
overlay frame config world =
    let
        corners t =
            let
                ( x, y ) =
                    Ground.centerOf t

                z =
                    max frame.level (Ground.height x y)
            in
            [ ( -0.5, -0.5 ), ( 0.5, -0.5 ), ( 0.5, 0.5 ), ( -0.5, 0.5 ) ]
                |> List.map (\( dx, dy ) -> project frame.stage (x + dx) (y + dy) z)
                |> List.map (\( sx, sy ) -> f sx ++ "," ++ f sy)
                |> String.join " "

        above t up =
            let
                ( x, y ) =
                    Ground.centerOf t
            in
            project frame.stage x y (max frame.level (Ground.height x y) + up)
    in
    Svg.svg
        ([ A.viewBox ("0 0 " ++ f frame.stage.width ++ " " ++ f frame.stage.height)
         , A.style ("--label:" ++ f frame.stage.label)
         , A.id "pond-svg"
         , A.class
            (case config.carrying of
                Nothing ->
                    "pond-svg"

                Just (CarryNew _) ->
                    "pond-svg choosing"

                Just _ ->
                    "pond-svg dragging"
            )
         ]
            ++ touchDragEvents config
        )
        [ Svg.defs []
            [ Svg.radialGradient [ A.id "stirred" ]
                [ Svg.stop [ A.offset "30%", A.stopColor "#7d6236", A.stopOpacity "1" ] []
                , Svg.stop [ A.offset "100%", A.stopColor "#7d6236", A.stopOpacity "0" ] []
                ]
            ]
        , Svg.g [] (List.filterMap (stirred above world) Pond.waterCells)
        , Svg.g [] (List.concatMap (ripple above) config.popups)
        , Svg.g [] (List.filterMap (badge frame.stage.label above config world) (WaterDict.toList world.traps))
        , Svg.g [] (openPlots corners config world)
        , Svg.g [] (List.map (hitArea corners config world) Pond.allTiles)
        , Svg.g [] (dropMark corners above config world)
        , Svg.g [] (gains above config.dayProgress world)
        , Svg.g [] (List.map (popup above) config.popups)
        ]


f : Float -> String
f v =
    String.fromFloat (toFloat (round (v * 10)) / 10)


type alias Above =
    Tile -> Float -> ( Float, Float )


{-| 探したばかりのマス：泥が巻き上がって、ザリガニが隠れている
-}
stirred : Above -> World -> WaterCell -> Maybe (Svg msg)
stirred above world c =
    let
        w =
            World.wariness c world

        ( x, y ) =
            above (Pond.waterTile c) 0
    in
    if w < 0.95 then
        Just (Svg.ellipse [ A.cx (f x), A.cy (f y), A.rx "24", A.ry "16", A.fill "url(#stirred)", A.opacity (f (0.85 * (1 - w))), A.pointerEvents "none" ] [])

    else
        Nothing


{-| 探ったところに広がる波紋
-}
ripple : Above -> Popup -> List (Svg msg)
ripple above p =
    let
        ( x, y ) =
            above (Pond.tileAt p.cell) 0

        ring delay =
            let
                k =
                    (p.age - delay) / 900
            in
            if k > 0 && k < 1 then
                [ Svg.ellipse
                    [ A.cx (f x)
                    , A.cy (f y)
                    , A.rx (f (6 + 30 * k))
                    , A.ry (f ((6 + 30 * k) * 0.64))
                    , A.fill "none"
                    , A.stroke "#fff"
                    , A.strokeWidth (f (3.2 * (1 - k)))
                    , A.opacity (f (1 - k))
                    , A.pointerEvents "none"
                    ]
                    []
                ]

            else
                []
    in
    List.concatMap ring [ 0, 220, 440 ]


badge : Float -> Above -> Config msg -> World -> ( WaterCell, Trap ) -> Maybe (Svg msg)
badge scale above config world ( c, tr ) =
    let
        n =
            round (Trap.count tr + uncollected config.dayProgress world c)

        label =
            String.fromInt n

        w =
            11 + 6.5 * toFloat (String.length label)

        ( x, y ) =
            above (Pond.waterTile c) 1.0

        full =
            Trap.isFull tr
    in
    if n < 1 then
        Nothing

    else
        Just
            (Svg.g
                [ A.transform ("translate(" ++ f x ++ "," ++ f y ++ ") scale(" ++ f scale ++ ")")
                , A.class
                    (if full then
                        "trap-badge full"

                     else
                        "trap-badge"
                    )
                ]
                [ Svg.rect [ A.x (f (-w / 2)), A.y "-8", A.width (f w), A.height "15", A.rx "7.5" ] []
                , Svg.text_ [ A.y "3.5", A.textAnchor "middle" ] [ Svg.text label ]
                ]
            )


hitArea : (Tile -> String) -> Config msg -> World -> Tile -> Svg msg
hitArea corners config world t =
    let
        -- 押して動かせるもの（罠か囲い）がある。場所を選んでいる間は、押しても持ち上げない
        movable =
            case ( config.carrying, t.water ) of
                ( Just (CarryNew _), _ ) ->
                    False

                ( _, Just wc ) ->
                    WaterDict.member wc world.traps || World.fenceAt wc world /= Nothing

                ( _, Nothing ) ->
                    False
    in
    Svg.polygon
        ([ A.points (corners t)
         , A.class
            (if movable then
                "hit has-trap"

             else if Pond.isWater t then
                "hit"

             else
                "land"
            )
         , E.onClick (config.onClick t.cell)
         , E.onMouseDown (config.onPress t.cell)
         , E.onMouseUp (config.onRelease t.cell)
         ]
            ++ (if config.carrying /= Nothing then
                    [ E.onMouseOver (config.onHover (Just t.cell)) ]

                else
                    []
               )
            ++ (if movable then
                    -- 罠や囲いに触れたらドラッグを始める。画面のスクロールと、後から来るマウスイベントを止める
                    [ E.preventDefaultOn "touchstart" (Decode.succeed ( config.onTouchStart t.cell, True )) ]

                else
                    []
               )
        )
        []


{-| 囲い・植え付けの場所を選んでいる間：使える浅場を明るくする
-}
openPlots : (Tile -> String) -> Config msg -> World -> List (Svg msg)
openPlots corners config world =
    let
        usable test =
            Pond.waterCells
                |> List.filter
                    (\c ->
                        case test c of
                            Ok _ ->
                                True

                            Err _ ->
                                False
                    )
                |> List.map (\c -> Svg.polygon [ A.points (corners (Pond.waterTile c)), A.class "plot-open" ] [])
    in
    case config.carrying of
        Just (CarryNew plot) ->
            usable (\c -> World.plotAt plot c world)

        Just (CarryFence from) ->
            usable (\c -> World.movedFence from c world)

        _ ->
            []


{-| 動かしている間：指の下のマスに、置けるか・撤去になるかを示す
-}
dropMark : (Tile -> String) -> Above -> Config msg -> World -> List (Svg msg)
dropMark corners above config world =
    let
        mark name t =
            Svg.polygon [ A.points (corners t), A.class name ] []

        plot result over =
            case result of
                Ok cells ->
                    List.map (Pond.waterTile >> mark "drop-ok") cells

                Err _ ->
                    [ mark "drop-ng" (Pond.tileAt over) ]
    in
    case ( config.carrying, config.hover ) of
        ( Just (CarryTrap from), Just over ) ->
            let
                t =
                    Pond.tileAt over

                ( x, y ) =
                    above t 0

                ok wc =
                    not (WaterDict.member wc world.traps)
                        && (World.fenceAt wc world == Nothing)
                        && Pond.footing (World.drawdownNow world) t
                        /= Exposed
            in
            if Pond.cellOf from == over then
                []

            else
                case Pond.water over of
                    Just wc ->
                        if ok wc then
                            [ mark "drop-ok" t ]

                        else
                            [ mark "drop-ng" t ]

                    Nothing ->
                        [ mark "drop-remove" t
                        , Svg.text_ [ A.x (f x), A.y (f (y + 4)), A.textAnchor "middle", A.class "drop-remove-label" ] [ Svg.text "撤去" ]
                        ]

        ( Just (CarryFence from), Just over ) ->
            case Pond.water over of
                Just to ->
                    plot (World.movedFence from to world) over

                Nothing ->
                    [ mark "drop-ng" (Pond.tileAt over) ]

        ( Just (CarryNew new), Just over ) ->
            case Pond.water over of
                Just c ->
                    plot (World.plotAt new c world) over

                Nothing ->
                    []

        _ ->
            []


{-| 巡回の人影が罠に着いたところで、回収した数を浮かべる
-}
gains : Above -> Float -> World -> List (Svg msg)
gains above progress world =
    let
        route =
            crewRoute world

        legs =
            toFloat (List.length route - 1)
    in
    route
        |> List.indexedMap
            (\i ( c, got ) ->
                let
                    since =
                        progress * legs - toFloat i

                    ( x, y ) =
                        above (Pond.waterTile c) 1.3
                in
                if i > 0 && got >= 0.5 && since >= 0 && since < 1.5 then
                    Just
                        (Svg.text_
                            [ A.x (f x), A.y (f (y - since * 8)), A.textAnchor "middle", A.class "popup crew-gain", A.opacity (f (clamp 0 1 (1.5 - since))) ]
                            [ Svg.text ("+" ++ String.fromInt (round got)) ]
                        )

                else
                    Nothing
            )
        |> List.filterMap identity


popup : Above -> Popup -> Svg msg
popup above p =
    let
        ( x, y ) =
            above (Pond.tileAt p.cell) 0.5
    in
    Svg.text_
        [ A.x (f x)
        , A.y (f (y - p.age * 0.02))
        , A.textAnchor "middle"
        , A.class "popup"
        , A.opacity (f (clamp 0 1 (1 - p.age / 1500)))
        ]
        [ Svg.text p.text ]


{-| ドラッグ中だけ、指の動きを池全体で受け取る。
タッチでは指を動かしても別のマスに mouseover が届かないので、座標からマスを求める
-}
touchDragEvents : Config msg -> List (Svg.Attribute msg)
touchDragEvents config =
    let
        point toMsg =
            Decode.map2 toMsg
                (Decode.at [ "changedTouches", "0", "pageX" ] Decode.float)
                (Decode.at [ "changedTouches", "0", "pageY" ] Decode.float)
                |> Decode.map (\m -> ( m, True ))

        follow =
            [ E.preventDefaultOn "touchmove" (point config.onTouchMove)
            , E.preventDefaultOn "touchend" (point config.onTouchEnd)
            , E.on "touchcancel" (Decode.succeed config.onTouchCancel)
            ]
    in
    case config.carrying of
        Just (CarryTrap _) ->
            follow

        Just (CarryFence _) ->
            follow

        -- 場所を選んでいる間は、ふつうに押して決める
        _ ->
            []


{-| 凡例：模型1つが何匹を表すか
-}
legend : World -> Html msg
legend world =
    let
        unit =
            units world

        item color name n =
            Html.span [ H.class "unit" ]
                [ Html.span [ H.class "swatch", H.style "background" color ] []
                , Html.text (name ++ " = " ++ String.fromInt n ++ "匹")
                ]
    in
    Html.div [ H.class "units", H.title "池の中の模型1つが、およそ何匹を表しているか" ]
        [ item "#c62828" "成体" unit.adult
        , item "#ff9a78" "稚ザリ" unit.juvenile
        , item "#2e1f12" "巣穴" unit.burrow
        ]

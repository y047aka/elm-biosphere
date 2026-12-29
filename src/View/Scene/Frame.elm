module View.Scene.Frame exposing
    ( Stage
    , Shot(..)
    , stage
    , sceneBounds
    , projectIn
    , Place
    , Pool
    , prepare
    , poolOf
    , seasonal
    , Frame
    , Pose
    , put
    , swimZ
    , wander
    , still
    , loopSteps
    , onLoop
    , seasonClass
    )

{-| 池の絵の土台：写す所（カメラ）、作っておく風景、立体を置く位置。

生きもの（`Creatures`）・人（`Crew`）・上に重ねる絵（`Overlay`）は、どれも `Frame` を受け取って描く。
-}

import Angle
import Array exposing (Array)
import Axis3d
import BoundingBox3d
import Camera3d exposing (Camera3d)
import Direction3d
import Domain.Calendar as Calendar exposing (Season(..))
import Domain.Pond as Pond exposing (Site(..))
import Length exposing (Meters)
import Math.Matrix4 as Mat4 exposing (Mat4)
import Math.Vector3 as Vec3 exposing (vec3)
import Point3d
import Scene3d exposing (Entity)
import Scene3d.Material as Material
import Scene3d.Mesh as Mesh
import Vector3d
import View.Scene.Ground as Ground
import View.Scene.Lens as Lens
import View.Scene.Models as Models exposing (Model)
import View.Scene.Palette as Palette exposing (hash)
import View.Scene.Shape exposing (Space)
import View.Scene.Water as Water
import WebGL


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
    , zoom : Float -- 谷池を1としたときの、池の写る大きさ
    }


{-| 谷のどこを写すか
-}
type Shot
    = Upper -- 棚田の小さな池
    | Lower -- 谷あいのため池
    | Both -- 里はずれの池と、水路でつながった下の大きな池


{-| 画面いっぱいに風景を描き、上下に重ねるパネル（`top`・`bottom`）の間に池と堤の人が収まるように、
カメラの画角・角度・位置を決める。大きさは CSS のピクセル
-}
stage : Shot -> { width : Float, height : Float, top : Float, bottom : Float, pixelRatio : Float } -> Stage
stage shot area =
    let
        upper =
            case shot of
                Both ->
                    Ground.origin FringePond

                _ ->
                    Ground.origin TerracePond

        -- 棚田の池は、画面いっぱいになるまで大きく写す。`far`〜`near` は収めたい奥行きの範囲（堤の下の人まで）、
        -- `tall` はその範囲の高さ（谷あいの池だけを写すときを1とする）
        { zoom, far, near, tall, x, z } =
            case shot of
                Upper ->
                    if area.width < area.height then
                        { zoom = 2.2, far = upper.y - 0.6, near = upper.y - 8.2, tall = 1, x = upper.x, z = upper.z }

                    else
                        -- 横長の画面では、奥の棚田まで入れる
                        { zoom = 1.6, far = upper.y + 2.4, near = upper.y - 8.2, tall = 1, x = upper.x, z = upper.z }

                Lower ->
                    { zoom = 1, far = 8.2, near = -8.2, tall = 1, x = 0, z = 0 }

                Both ->
                    if area.width < area.height then
                        { zoom = 1.02, far = upper.y + 2.2, near = -8.2, tall = 1.5, x = -0.4, z = 0 }

                    else
                        { zoom = 1, far = upper.y + 2.6, near = -8.2, tall = 1.85, x = 0, z = 0 }

        -- 縦長の画面ほど上から見下ろし、池を縦に大きく見せる
        pitch =
            max roomy (clamp 39 steepest (39 + (1.45 - area.width / area.height) * 32))

        steepest =
            if shot == Both then
                70

            else
                64

        -- 横長でも上下に余裕があれば、少し見下ろして池を大きく見せる（48度まで）
        roomy =
            asin (clamp 0 1 ((area.height - area.top - area.bottom) * 752 / area.width / (262 * tall) * sin (degrees 39)))
                * (180 / pi)
                |> clamp 39 48

        -- 収めたい範囲の大きさ（SVG の座標）
        ( pondWidth, pondHeight ) =
            ( 752, 262 * tall * sin (degrees pitch) / sin (degrees 39) )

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
                        { eyePoint = Point3d.meters x (y - distance * cos (degrees pitch)) (z + distance * sin (degrees pitch))
                        , focalPoint = Point3d.meters x y z
                        , upDirection = Direction3d.positiveZ
                        , projection = Camera3d.Perspective
                        , fov = Camera3d.angle (Angle.radians (2 * atan (tan (degrees 11.75) * h / 480 / zoom)))
                        }
            in
            { width = w
            , height = h
            , label = clamp 1 1.7 (0.85 / scale)
            , pixels = ( round (area.width * density), round (area.height * density) )
            , camera = cam
            , projection = Lens.viewProjection sceneBounds cam (w / h)
            , zoom = zoom
            }

        target =
            (area.top + (area.height - area.top - area.bottom) / 2) / scale

        middle st =
            (Tuple.second (project st x far (if shot == Both then upper.z else z)) + Tuple.second (project st x near z)) / 2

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
    search 16 (z - 14) 40


sceneBounds : BoundingBox3d.BoundingBox3d Meters Space
sceneBounds =
    BoundingBox3d.from
        (Point3d.meters (Ground.extent.west - 1) (Ground.extent.south - 1) -9)
        (Point3d.meters (Ground.extent.east + 1) (Ground.extent.north + 1) 15)


{-| 池の中の位置 → 絵の座標
-}
project : Stage -> Float -> Float -> Float -> ( Float, Float )
project st x y z =
    let
        p =
            Mat4.transform st.projection (vec3 x y z)
    in
    ( (Vec3.getX p + 1) / 2 * st.width, (1 - Vec3.getY p) / 2 * st.height )


{-| その池の座標での位置 → 絵の座標
-}
projectIn : { x : Float, y : Float, z : Float } -> Stage -> Float -> Float -> Float -> ( Float, Float )
projectIn o st x y z =
    project st (x + o.x) (y + o.y) (z + o.z)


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
seasonal : Place -> Season -> List Model
seasonal p season =
    case season of
        Spring ->
            [ p.scenery, p.damFlowers, p.seedlings ]

        Summer ->
            [ p.scenery, p.damFlowers, p.tallRice ]

        Autumn ->
            [ p.scenery, p.damFlowers, p.tallRice ]

        Winter ->
            [ p.winterScenery, p.stubble ]


{-| 1度だけ作り、描くたびに使い回すもの：動かない風景の模型と、池ごとの水面・見回りの通り道。
作るのに少し時間がかかるので、`Main` のモデルに持っておく
-}
type alias Place =
    { valley : Ground.Valley
    , terrain : Mesh.Textured Space
    , scenery : Model
    , winterScenery : Model
    , damFlowers : Model
    , seedlings : Model
    , tallRice : Model
    , stubble : Model
    , pools : List ( Site, Pool )
    }


type alias Pool =
    { water : WebGL.Mesh Water.Ground
    , heart : { x : Float, y : Float } -- 池の中心
    , loop : Array Float
    }


prepare : Ground.Valley -> Place
prepare valley =
    let
        { leafy, leafless } =
            Models.landscape valley

        pool site =
            let
                heart =
                    heartOf site
            in
            ( site, { water = Water.surfaceMesh site, heart = heart, loop = loopAround site heart } )
    in
    { valley = valley
    , terrain = Ground.terrain valley
    , scenery = leafy
    , winterScenery = leafless
    , damFlowers = Models.damFlowers valley
    , seedlings = Models.rice valley 0.2
    , tallRice = Models.rice valley 0.5
    , stubble = Models.rice valley 0.1
    , pools = List.map pool (Ground.pondsIn valley)
    }


poolOf : Site -> Place -> Pool
poolOf site place =
    List.filter (Tuple.first >> (==) site) place.pools
        |> List.head
        |> Maybe.map Tuple.second
        |> Maybe.withDefault { water = WebGL.triangles [], heart = { x = 0, y = 0 }, loop = Array.empty }


{-| 1つの池を描くためのもの。位置はどれもその池の座標で決め、描くときに `origin` だけずらして谷に置く
-}
type alias Frame =
    { site : Site
    , pool : Pool
    , origin : { x : Float, y : Float, z : Float }
    , look : Palette.Look
    , stage : Stage
    , time : Float
    , level : Float -- 水面の高さ
    , season : Season
    , moment : Float -- 日数（1日の途中も含む）。動物の動きに使う
    }


type alias Pose =
    { x : Float, y : Float, z : Float, heading : Float, size : Float }


put : Frame -> Model -> Pose -> Entity Space
put frame model pose =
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
        |> Scene3d.translateBy (Vector3d.meters (pose.x + frame.origin.x) (pose.y + frame.origin.y) (pose.z + frame.origin.z))


{-| 池底から `clearance` 上。ただし深い所では、濁った水ごしにも見えるよう水面の近くまで浮かせて描く
-}
swimZ : Frame -> Float -> Float -> Float -> Float
swimZ frame depthShown x y =
    max (Ground.height frame.site x y + 0.01) (frame.level - depthShown)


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


{-| 罠を見て回る協力者の通り道：池の中心から見た向き（48方向）ごとの、岸際までの距離。
でこぼこをならして、なめらかな一周にする
-}
loopAround : Site -> { x : Float, y : Float } -> Array Float
loopAround site heart =
    let
        rim k =
            let
                a =
                    2 * pi * toFloat k / toFloat loopSteps

                far r =
                    if r > 14 || Ground.height site (heart.x + r * cos a) (heart.y + r * sin a) > -0.1 then
                        r

                    else
                        far (r + 0.25)
            in
            far 1

        rims =
            Array.initialize loopSteps rim

        smooth k =
            List.range -2 2
                |> List.map (\d -> Array.get (modBy loopSteps (k + d)) rims |> Maybe.withDefault 1)
                |> List.sum
                |> (\total -> total / 5 - 0.5)
    in
    Array.initialize loopSteps smooth


loopSteps : Int
loopSteps =
    48


{-| 池の中心
-}
heartOf : Site -> { x : Float, y : Float }
heartOf site =
    let
        centers =
            List.map (Pond.waterTile >> Ground.centerOf) (Pond.waterCells site)

        n =
            toFloat (List.length centers)
    in
    { x = List.sum (List.map Tuple.first centers) / n, y = List.sum (List.map Tuple.second centers) / n }


{-| 通り道の上の1点（`turn` は周回数。時計回り）
-}
onLoop : Pool -> Float -> ( Float, Float )
onLoop { heart, loop } turn =
    let
        t =
            -turn * toFloat loopSteps

        i =
            floor t

        radius k =
            Array.get (modBy loopSteps k) loop |> Maybe.withDefault 1

        r =
            radius i + (radius (i + 1) - radius i) * (t - toFloat i)

        a =
            -2 * pi * turn
    in
    ( heart.x + r * cos a, heart.y + r * sin a )

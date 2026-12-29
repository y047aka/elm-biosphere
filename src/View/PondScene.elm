module View.PondScene exposing (Carrying(..), Config, Place, Popup, Shot(..), Stage, cellAtPoint, legend, prepare, stage, view)

{-| ため池の立体図。

  - 地形・木・生きもの・罠・人は elm-3d-scene で描く（日なたと影つき）。
  - 水面と舞い落ちるものは自作のシェーダー（`View.Scene.Water`）を、同じ深度で重ねる。
  - 操作と文字は、その上に重ねた透明な SVG で受け持つ。マス目をカメラで画面に投影して、
    `Config` のイベントを出す。

カメラは画面の大きさに合わせて決め（`stage`）、遊んでいる間は動かさない。
2つの池は1つの谷にあり、ステージによって写す所（`Shot`）だけが変わる。マスを押し間違えにくく、投影も軽い。

-}

import Angle
import Array exposing (Array)
import Axis3d
import BoundingBox3d
import Camera3d exposing (Camera3d)
import Direction3d
import Domain.Calendar as Calendar exposing (Season(..))
import Domain.Crayfish as Crayfish exposing (Build(..), Class(..), State(..))
import Domain.Management as Management exposing (Tool(..), TrapKind(..))
import Domain.Natives as Natives exposing (Native(..))
import Domain.Pond as Pond exposing (Cell, Footing(..), Site(..), Tile, WaterCell)
import Domain.Restoring as Restoring
import Domain.Skill exposing (Skill(..))
import Domain.Trap as Trap exposing (Trap)
import Domain.WaterDict as WaterDict
import Domain.Waterway as Waterway
import Domain.Water
import Domain.World as World exposing (World)
import Html exposing (Html)
import Html.Attributes as H
import Json.Decode as Decode
import Length exposing (Meters)
import Math.Matrix4 as Mat4 exposing (Mat4)
import Math.Vector3 as Vec3 exposing (vec3)
import Point3d
import Scene3d exposing (Entity)
import Scene3d.Material as Material
import Scene3d.Mesh as Mesh
import Svg exposing (Svg)
import Svg.Attributes as A
import Svg.Events as E
import Vector3d
import View.Layer as Layer exposing (Layer)
import View.Scene.Ground as Ground
import View.Scene.Lens as Lens
import View.Scene.Models as Models exposing (Model)
import View.Scene.Palette as Palette exposing (hash)
import View.Scene.Shape exposing (Space)
import View.Scene.Water as Water
import WebGL



-- CONFIG


type alias Popup =
    { cell : Cell, text : String, age : Float }


{-| 持ち上げて動かしているもの（つかんだマス）。その間は時間が止まる
-}
type Carrying
    = CarryTrap WaterCell
    | CarryFence WaterCell


type alias Config msg =
    { onClick : Cell -> msg
    , onHover : Maybe Cell -> msg
    , onPress : Cell -> msg -- マウスボタンを押した（罠・囲いのドラッグ開始）
    , onRelease : Cell -> msg -- マウスボタンを離した（罠・囲いのドロップ）
    , carrying : Maybe Carrying -- 動かしているもの
    , onTouchStart : Cell -> msg -- 罠・囲いのあるマスに指で触れた
    , onTouchMove : Float -> Float -> msg -- ドラッグ中に指が動いた（ページ上の座標）
    , onTouchEnd : Float -> Float -> msg -- 指を離した（ページ上の座標）
    , onTouchCancel : msg
    , hover : Maybe Cell -- 動かしている間、移動先の候補になっているマス
    , popups : List Popup
    , plates : List ( Site, Html msg ) -- 池のそばに立てる名札
    , layer : Maybe Layer -- 重ねて見ている情報
    , dayProgress : Float -- 1日のうちどこまで進んだか（0〜1）。捕れた数の表示に使う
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


{-| 画面上の池の位置（ページ座標）から、指の下のマスを求める
-}
cellAtPoint : Stage -> List World -> { x : Float, y : Float, width : Float } -> ( Float, Float ) -> Maybe Cell
cellAtPoint st worlds rect ( px, py ) =
    let
        scale =
            rect.width / st.width

        ( sx, sy ) =
            ( (px - rect.x) / scale, (py - rect.y) / scale )

        tilesOf world =
            let
                level =
                    Ground.levelAt (World.drawdownNow world)

                distance t =
                    let
                        ( x, y ) =
                            Ground.centerOf t

                        ( cx, cy ) =
                            projectIn (Ground.origin world.site) st x y (max level (Ground.height world.site x y))
                    in
                    -- 奥行き方向は縮んで見えるので、その分だけ縦の差を大きく数える
                    (sx - cx) ^ 2 + ((sy - cy) * 1.45) ^ 2
            in
            Pond.allTiles world.site |> List.map (\t -> ( distance t, t.cell ))
    in
    List.concatMap tilesOf worlds
        |> nearest
        |> Maybe.andThen
            (\( d, cell ) ->
                if d < (24 * st.zoom) ^ 2 then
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


{-| `time` は眺めの時計（秒）。水面の揺れや人の動きに使い、池の中の日付とは別に進む。
`active` は手入れをしている池、`resting` は眺めるだけの池。
どちらにもない池は、まだ手を付けていない濁った水だけを描く

-}
view : { look : Palette.Look, time : Float, stage : Stage, place : Place, date : Calendar.Date } -> Config msg -> { active : List World, resting : List World } -> Html msg
view scene config given =
    let
        -- 押している間に画面の部品が入れ替わらないよう、並びはいつも池の順にする
        ordered ponds =
            List.concatMap (\site -> List.filter (\w -> w.site == site) ponds) here

        here =
            Ground.pondsIn scene.place.valley

        worlds =
            { active = ordered given.active, resting = ordered given.resting }

        look =
            scene.look

        time =
            scene.time

        viewpoint =
            scene.stage

        season =
            Calendar.season scene.date

        frameOf site level =
            { site = site
            , pool = poolOf site scene.place
            , origin = Ground.origin site
            , look = look
            , stage = viewpoint
            , time = time
            , level = level
            , season = season
            , moment = toFloat (Calendar.daysBetween Calendar.start scene.date) + config.dayProgress
            }

        frameFor world =
            frameOf world.site (Ground.levelAt (World.drawdownNow world))

        valley =
            frameOf Pond.firstSite 0 |> (\fr -> { fr | origin = { x = 0, y = 0, z = 0 } })

        shown =
            worlds.active ++ worlds.resting

        -- 動かしているもの・行き先・浮かぶ文字は、その池の分だけを渡す
        configFor site =
            let
                mine =
                    Pond.siteOf >> (==) site
            in
            { config
                | hover = config.hover |> Maybe.andThen (\c -> if mine c then Just c else Nothing)
                , popups =
                    List.filter
                        (.cell >> mine)
                        config.popups
                , carrying =
                    case config.carrying of
                        Just (CarryTrap c) ->
                            if mine (Pond.cellOf c) then
                                config.carrying

                            else
                                Nothing

                        Just (CarryFence c) ->
                            if mine (Pond.cellOf c) then
                                config.carrying

                            else
                                Nothing

                        Nothing ->
                            Nothing
            }

        fixtures world =
            let
                frame =
                    frameFor world

                round =
                    trapRound frame world
            in
            List.concat
                [ if World.trapsWorking world then
                    List.map
                        (\( c, t ) -> trap frame (configFor world.site) ( c, t ) |> Scene3d.translateBy (Vector3d.meters 0 0 (hoisted round c)))
                        (WaterDict.toList world.traps)

                  else
                    -- 池干しの間は、協力者が引き上げている
                    []
                , bundles frame world
                , fence frame (configFor world.site) world
                , tubs frame world
                , if world.waterway /= Nothing && World.knows CanalNet world then
                    [ put frame Models.canalNet { x = 0, y = 0, z = 0, heading = 0, size = 1 } ]

                  else
                    []
                , volunteers frame world
                , trapWork frame round
                , netWork frame world
                , burrowWork frame world
                , ownPerson frame world
                ]

        animals world =
            let
                frame =
                    frameFor world
            in
            -- 手を出せない池のザリガニは、水路を上るものも含めて見せない（見えているのに何もできないと、もどかしいため）
            (if List.any (\w -> w.site == world.site) worlds.active then
                crayfish frame (units world) world ++ climbers frame config.dayProgress world

             else
                []
            )
                ++ plants frame world
                ++ natives frame world
                ++ egrets frame world

        entities =
            Lens.backdrop sceneBounds
                :: Scene3d.mesh (Material.texturedMatte look.ground) scene.place.terrain
                :: List.map (\m -> put valley m { x = 0, y = 0, z = 0, heading = 0, size = 1 }) (seasonal scene.place season)
                ++ List.concatMap fixtures shown

        creatures =
            Lens.backdrop sceneBounds :: List.concatMap animals shown

        water layer =
            (here
                |> List.map
                    (\site ->
                        let
                            o =
                                Ground.origin site

                            ( level, murk ) =
                                case List.filter (\w -> w.site == site) shown of
                                    w :: _ ->
                                        ( Ground.levelAt (World.drawdownNow w), clamp 0 1 (World.turbidity w) )

                                    [] ->
                                        ( 0, 0.7 )
                        in
                        Water.surface (poolOf site scene.place).water
                            layer
                            { view = Mat4.translate (vec3 o.x o.y o.z) viewpoint.projection
                            , eye = Vec3.sub (Vec3.fromRecord (Point3d.toMeters (Camera3d.eyePoint viewpoint.camera))) (vec3 o.x o.y o.z)
                            , level = level
                            , murk = murk
                            , time = time
                            , season = season
                            }
                    ))

        drifting =
            case season of
                Spring ->
                    [ Water.drift Water.Petals viewpoint.projection time ]

                Summer ->
                    []

                Autumn ->
                    [ Water.drift Water.Leaves viewpoint.projection time ]

                Winter ->
                    [ Water.drift Water.Snow viewpoint.projection time ]
    in
    Html.div [ H.classList [ ( "pond-3d", True ), ( "layered", config.layer /= Nothing ), ( seasonClass season, True ) ] ]
        [ Html.div [ H.class "scene" ]
            [ WebGL.toHtmlWith
                [ WebGL.depth 1, WebGL.stencil 0, WebGL.alpha True, WebGL.antialias, WebGL.clearColor 0.35 0.5 0.38 1 ]
                [ H.width (Tuple.first viewpoint.pixels), H.height (Tuple.second viewpoint.pixels), H.class "scene-canvas" ]
                (List.concat
                    [ Lens.render viewpoint season True entities
                    , water Water.Body
                    , Lens.render viewpoint season False creatures
                    , water Water.Skin ++ drifting
                    ]
                )
            , if List.length worlds.active > 1 then
                Html.text ""

              else
                -- 奥の池も手入れするときは、ぼかさない
                Html.div [ H.class "lens lens-far" ] []
            , Html.div [ H.class "lens lens-near" ] []
            , Html.div [ H.class "lens-light" ] []
            ]
        , overlay viewpoint config (List.map (\w -> ( frameFor w, configFor w.site, w )) worlds.active) (List.filter (\site -> List.all (\w -> w.site /= site) worlds.active) here |> List.map (\site -> frameOf site 0))
        , Html.div [ H.class "pond-plates" ] (List.map (plate viewpoint) config.plates)
        ]


{-| 池の名札を、奥の岸の左寄りに立てる
-}
plate : Stage -> ( Site, Html msg ) -> Html msg
plate st ( site, content ) =
    let
        -- 縦長の画面では、大きな池の名札を手前の草地に置く（奥に立てると、上の池の人を隠す）
        below =
            st.width < st.height && not (Ground.isUpper site)

        ( x, y ) =
            if below then
                projectIn (Ground.origin site) st 0 -8.8 0

            else
                projectIn (Ground.origin site) st plateSpot.x (Ground.shoreAt site plateSpot.x + 0.9) 0.4

        percent v whole =
            String.fromFloat (100 * v / whole) ++ "%"

        plateSpot =
            if Ground.isUpper site then
                { x = -1.5 }

            else
                { x = -5.5 }
    in
    Html.div [ H.classList [ ( "pond-plate-spot", True ), ( "below", below ) ], H.style "left" (percent x st.width), H.style "top" (percent y st.height) ] [ content ]


{-| 模型1つが表す数
-}
units : World -> { adult : Int, juvenile : Int, burrow : Int }
units world =
    let
        totals =
            World.crayfishTotals world
    in
    { adult = unitFor 150 totals.active
    , juvenile = unitFor 120 totals.immature
    , burrow = unitFor 60 (List.sum (List.map (\c -> World.burrowedAt c world) (Pond.waterCells world.site)))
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



-- PLACING MODELS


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
    Pond.waterCells world.site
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
                        Ground.height world.site x y

                    draw models z size =
                        Array.get (min 4 amount - 1) models
                            |> Maybe.map (\m -> put frame m { x = x, y = y, z = z, heading = heading, size = size })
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
                        put frame
                            model
                            { x = x
                            , y = y
                            , z = swimZ frame 0.24 x y
                            , heading = at.heading
                            , size = size * (0.9 + 0.2 * hash seed)
                            }
                    )
    in
    Pond.waterCells world.site
        |> List.concatMap
            (\c ->
                let
                    t =
                        Pond.waterTile c

                    p =
                        (World.patchAt c world).crayfish
                in
                List.concat
                    [ some Models.crayfish 0.78 11 (Crayfish.get (Adult Large Active) p) unit.adult t
                    , some Models.crayfish 0.56 23 (Crayfish.get (Adult Medium Active) p) unit.adult t
                    , some Models.juvenile 0.75 41 (Crayfish.get Subadult p) unit.juvenile t
                    , some Models.juvenile 0.5 37 (Crayfish.get Juvenile p) unit.juvenile t
                    , List.range 1 (dotCount (t.seed * 7) (World.burrowedAt c world) unit.burrow)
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
                                put frame Models.burrow { x = x, y = y, z = swimZ frame 0.16 x y, heading = at.heading, size = 1 }
                            )
                    ]
            )


{-| 冬の水位下げや池干しの間、浅い所に来るサギ。12日ごとに立つ場所を変える
-}
egrets : Frame -> World -> List (Entity Space)
egrets frame world =
    if Domain.Water.drawsEgrets world.water then
        let
            wading =
                Pond.waterCells world.site
                    |> List.map Pond.waterTile
                    |> List.filter
                        (\t ->
                            let
                                depth =
                                    t.baseDepth - World.drawdownNow world
                            in
                            depth > 0.05 && depth < 0.3
                        )
                    |> Array.fromList

            stand k =
                let
                    turnOf =
                        floor (frame.moment / 12 + hash (k * 7)) * 41 + k * 1009
                in
                Array.get (floor (hash turnOf * toFloat (Array.length wading))) wading
                    |> Maybe.map
                        (\t ->
                            let
                                ( x, y ) =
                                    Ground.centerOf t
                            in
                            put frame Models.egret { x = x, y = y, z = Ground.height frame.site x y, heading = 6.28 * hash (turnOf + 3), size = 1 }
                        )
        in
        List.range 1 3 |> List.filterMap stand

    else
        []


natives : Frame -> World -> List (Entity Space)
natives frame world =
    let
        wet =
            Pond.waterCells world.site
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
                |> Maybe.map (\p -> put frame model { x = p.x, y = p.y, z = swimZ frame depthShown p.x p.y, heading = p.heading, size = size })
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
                            put frame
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

        model =
            case Trap.kind tr of
                CageTrap ->
                    Models.cage

                ContinuousTrap ->
                    Models.continuous
    in
    put frame
        model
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
fence : Frame -> Config msg -> World -> List (Entity Space)
fence frame config world =
    let
        ( cells, z ) =
            case config.carrying of
                Just (CarryFence from) ->
                    ( movedTo config world from |> Maybe.withDefault world.fence, 0.45 )

                _ ->
                    ( world.fence, 0 )

        centers =
            List.map (Pond.waterTile >> Ground.centerOf) cells

        middle xs =
            List.sum xs / toFloat (List.length xs)
    in
    if List.isEmpty cells then
        []

    else
        [ put frame Models.fence { x = middle (List.map Tuple.first centers), y = middle (List.map Tuple.second centers), z = z, heading = 0, size = 1 } ]


{-| 囲いを指の下へ動かせるなら、そのマス
-}
movedTo : Config msg -> World -> WaterCell -> Maybe (List WaterCell)
movedTo config world from =
    config.hover
        |> Maybe.andThen Pond.water
        |> Maybe.andThen (\to -> World.movedFence from to world |> Result.toMaybe)


{-| 沈めた人工水草。罠と重ならないよう、マスの端に寄せる
-}
bundles : Frame -> World -> List (Entity Space)
bundles frame world =
    let
        dd =
            World.drawdownNow world
    in
    if World.trapsWorking world then
        World.bundleSpots world
            |> List.filter (\c -> Pond.footing dd (Pond.waterTile c) /= Exposed)
            |> List.map
                (\c ->
                    let
                        ( x, y ) =
                            Ground.centerOf (Pond.waterTile c)
                    in
                    put frame Models.bundle { x = x - 0.3, y = y + 0.3, z = Ground.levelAt dd - 0.5, heading = x, size = 1 }
                )

    else
        []


{-| 避難ビオトープの容器を、堤の下の道に並べる
-}
tubs : Frame -> World -> List (Entity Space)
tubs frame world =
    if World.knows RefugeTub world then
        List.take Restoring.tubs (Models.tubSpots world.site)
            |> List.map (\( x, y ) -> put frame Models.tub { x = x, y = y, z = Ground.height world.site x y, heading = 0, size = 1 })

    else
        []


people : Array Model
people =
    Array.fromList (List.map Models.person [ Palette.ShirtBlue, Palette.ShirtYellow, Palette.ShirtGreen, Palette.ShirtPink ])


netters : Array Model
netters =
    Array.fromList (List.map Models.netter [ Palette.ShirtYellow, Palette.ShirtPink, Palette.ShirtBlue, Palette.ShirtGreen ])


hauler : Model
hauler =
    Models.hauler Palette.ShirtGreen


digging : { down : Model, up : Model }
digging =
    { down = Models.digger False Palette.ShirtPink, up = Models.digger True Palette.ShirtPink }


someone : Int -> Model
someone k =
    Array.get (modBy 4 k) people |> Maybe.withDefault Models.crayfish


{-| 堤の下の道に並ぶ協力者。ときどき体を揺らし、池の方を向いている
-}
volunteers : Frame -> World -> List (Entity Space)
volunteers frame world =
    let
        -- 1つの池だけを手入れするときの人数は、飾り
        present =
            if Pond.paired world.site then
                World.workers world

            else
                5

        -- 池に入っている人の分だけ、堤の列は短くなる
        n =
            present - World.netters world - World.haulers world - World.diggers world

        -- 並び始めの位置と、並べる幅。小さな池では、堤のまんなかに寄せる
        ( west, breadth ) =
            case world.site of
                ValleyPond ->
                    ( -10.4, 20 )

                TerracePond ->
                    ( -3.9, 7.8 )

                FringePond ->
                    ( -6.4, 12 )

                LakePond ->
                    ( -10.4, 20 )

        gap =
            min 1.5 (breadth / toFloat (max 1 (n - 1)))
    in
    List.range 0 (n - 1)
        |> List.map
            (\k ->
                let
                    y =
                        -7.75 + 0.3 * (hash (k * 7) - 0.5)

                    along =
                        west + gap * toFloat k + 0.25 * (hash (k * 5) - 0.5)

                    -- 水路の上には立たない
                    x =
                        if Ground.isUpper world.site && Ground.besideCanal world.site along y then
                            (Ground.canal (Ground.valleyOf world.site)).x - 1.2

                        else
                            along
                in
                put frame
                    (someone k)
                    { x = x
                    , y = y
                    , z = Ground.height world.site x y + 0.05 * max 0 (sin (frame.time * 2.6 + toFloat k * 2.1)) ^ 6
                    , heading = -(pi / 2) + 0.9 * sin (frame.time * 0.35 + toFloat k * 1.7)
                    , size = 1
                    }
            )


{-| 水路の上の位置（下の端が0、上の端が1）→ 里はずれの池の座標での奥行きと、水面の高さ。
水路の水面から、堤を越えて、池の水面へつながる
-}
canalSpot : Frame -> Float -> { y : Float, z : Float }
canalSpot frame at =
    let
        way =
            Ground.canal Ground.Lakeside

        y =
            Ground.climb way.front at

        level =
            Ground.canalLevel Ground.Lakeside
    in
    { y = y
    , z =
        if y < way.mouth then
            level y

        else if y < -5.8 then
            level way.mouth + (0.55 - level way.mouth) * min 1 ((y - way.mouth) / 0.9)

        else
            frame.level
    }


{-| 水路を上ってくるザリガニ。混み合うので3匹に1匹だけを描き、日の進みに合わせてなめらかに動かす
-}
climbers : Frame -> Float -> World -> List (Entity Space)
climbers frame dayProgress world =
    let
        draw c =
            let
                { y, z } =
                    canalSpot frame (c.was + (c.at - c.was) * dayProgress)

                sway =
                    toFloat c.id * 2.4
            in
            put frame
                Models.crayfish
                { x = (Ground.canal Ground.Lakeside).x + 0.2 * sin (frame.time * 0.8 + sway)
                , y = y
                , z = z
                , heading = pi / 2 + 0.35 * sin (frame.time * 2.2 + sway)
                , size = 1
                }
    in
    Maybe.map Waterway.climbers world.waterway |> Maybe.withDefault [] |> List.filter (\c -> modBy 3 c.id == 0) |> List.map draw


{-| 水路から池へ入った数を池の口に、網で捕れた数を網の上に浮かべる
-}
tallies : Frame -> Float -> World -> List (Svg msg)
tallies frame dayProgress world =
    let
        ( x, y ) =
            projectIn frame.origin frame.stage ((Ground.canal Ground.Lakeside).x + 0.6) -4.4 1

        ( netX, netY ) =
            canalSpot frame Waterway.netAt |> (\at -> projectIn frame.origin frame.stage (Ground.canal Ground.Lakeside).x at.y (at.z + 1))

        tally { day, count, netted } =
            let
                k =
                    -- 毎日のように入る時期に重ならないよう、1日で消す
                    toFloat (Calendar.daysElapsed world.date - day) + dayProgress

                rising name ( left, top ) words =
                    Svg.text_
                        [ A.x (f left), A.y (f (top - k * 14)), A.textAnchor "middle", A.class ("popup " ++ name), A.opacity (f (min 1 (4 * (1 - k)))) ]
                        [ Svg.text words ]
            in
            if k >= 0 && k < 1 then
                [ if count > 0 && World.knows InflowSurvey world then
                    Just (rising "entered" ( x, y ) (String.fromInt count ++ "匹が池へ"))

                  else
                    Nothing
                , if netted > 0 then
                    Just (rising "crew-gain" ( netX + 34 * frame.stage.label, netY ) ("+" ++ String.fromInt netted))

                  else
                    Nothing
                ]
                    |> List.filterMap identity

            else
                []
    in
    List.concatMap tally world.entering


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


{-| 「網を任せる」を習得してから、浅場をたも網で探る協力者。1か所で数秒すくっては、となりの浅場へ歩く
（眺めの時計で動く。実際に捕れるのは、毎日の `World.step` で探った分で、この動きは数に影響しない）
-}
netWork : Frame -> World -> List (Entity Space)
netWork frame world =
    if World.netters world > 0 then
        let
            dd =
                World.drawdownNow world

            shallows c =
                let
                    depth =
                        (Pond.waterTile c).baseDepth - dd
                in
                depth > 0.05 && depth < 0.4
        in
        makeRounds frame
            { spots = workplaces shallows world
            , from = 0.5
            , step = 2

            -- 池の中の方を向き、網を左右に動かしてすくう
            , facing = \( x, y ) -> atan2 (frame.pool.heart.y - y) (frame.pool.heart.x - x) + 0.55 * sin (frame.time * 2.2)
            , model = \_ -> Array.get 0 netters |> Maybe.withDefault Models.crayfish
            }

    else
        []


{-| 行き先を指示して探らせる、自分の人物。ほかの人と違い、`World.walk` が動かした、いまの位置に立つ
-}
ownPerson : Frame -> World -> List (Entity Space)
ownPerson frame world =
    case world.walker of
        Just walker ->
            let
                ( hx, hy ) =
                    walker.heading

                sway =
                    if walker.goal == Nothing then
                        0

                    else
                        0.35 * sin (frame.time * 6)

                model =
                    if World.hand world == Management.Bare then
                        someone 0

                    else
                        Array.get 2 netters |> Maybe.withDefault Models.crayfish
            in
            [ wader frame model (Ground.spotOf walker.at) (atan2 -hy hx + sway) ]

        Nothing ->
            []


{-| 「巣穴掘りを任せる」を習得してから、岸辺の土手をシャベルで掘って回る協力者
（網の協力者とは逆に回る。この動きは数に影響しない）
-}
burrowWork : Frame -> World -> List (Entity Space)
burrowWork frame world =
    if World.diggers world > 0 then
        let
            dd =
                World.drawdownNow world

            bank c =
                List.length (Pond.neighbors c) < 4 && Management.reach Spade (Pond.footing dd (Pond.waterTile c)) /= Nothing
        in
        makeRounds frame
            { spots = workplaces bank world
            , from = 0.75
            , step = -2

            -- 岸の方を向く
            , facing = \( x, y ) -> atan2 (y - frame.pool.heart.y) (x - frame.pool.heart.x)
            , model =
                \walking ->
                    if not walking && sin (frame.time * 3.6) < 0 then
                        digging.down

                    else
                        digging.up
            }

    else
        []


{-| 協力者が作業できるマス。池をひと回りする順に並べる
-}
workplaces : (WaterCell -> Bool) -> World -> Array WaterCell
workplaces fit world =
    Pond.waterCells world.site
        |> List.filter (\c -> fit c && not (World.insideFence c world) && not (WaterDict.member c world.traps))
        |> List.sortBy Pond.bearing
        |> Array.fromList


{-| 1か所で数秒はたらいては、`step` か所先へ歩く協力者。`from` は、始める場所（池をひと回りするうちのどこか）
-}
makeRounds : Frame -> { spots : Array WaterCell, from : Float, step : Int, facing : ( Float, Float ) -> Float, model : Bool -> Model } -> List (Entity Space)
makeRounds frame { spots, from, step, facing, model } =
    let
        clock =
            frame.time / 9

        turn =
            floor clock

        -- 最後の3割で、次の場所へ歩く
        walking =
            clamp 0 1 ((clock - toFloat turn - 0.7) / 0.3)

        spot i =
            Array.get (modBy (max 1 (Array.length spots)) (floor (from * toFloat (Array.length spots)) + i * step)) spots |> Maybe.map (Pond.waterTile >> Ground.centerOf)
    in
    Maybe.map2
        (\( x0, y0 ) ( x1, y1 ) ->
            let
                ( x, y ) =
                    ( x0 + (x1 - x0) * walking, y0 + (y1 - y0) * walking )
            in
            wader frame
                (model (walking > 0))
                ( x, y )
                (if walking > 0 then
                    atan2 (y1 - y0) (x1 - x0)

                 else
                    facing ( x, y )
                )
        )
        (spot turn)
        (spot (turn + 1))
        |> Maybe.map List.singleton
        |> Maybe.withDefault []


{-| 胴長で水に入っている協力者
-}
wader : Frame -> Model -> ( Float, Float ) -> Float -> Entity Space
wader frame model ( x, y ) heading =
    put frame
        model
        { x = x
        , y = y
        , z = swimZ frame 0.36 x y + 0.04 * abs (sin (frame.time * 5))
        , heading = heading
        , size = 1.1
        }


{-| 「罠を任せる」を習得してから、罠を順に見て回る協力者。罠のそばで立ち止まって引き上げ、次の罠へ岸際を歩く
（回収は毎日まとめて済んでいて、この動きは数に影響しない）
-}
trapWork : Frame -> Maybe Round -> List (Entity Space)
trapWork frame round =
    case round of
        Just { at, heading } ->
            [ wader frame hauler at heading ]

        Nothing ->
            []


{-| 見て回っている協力者が、その罠を引き上げている高さ
-}
hoisted : Maybe Round -> WaterCell -> Float
hoisted round c =
    case Maybe.andThen .hoisting round of
        Just ( cell, lift ) ->
            if cell == c then
                lift

            else
                0

        Nothing ->
            0


type alias Round =
    { at : ( Float, Float ), heading : Float, hoisting : Maybe ( WaterCell, Float ) }


{-| 罠を見て回る協力者の、いまの居場所と、引き上げている罠。

池を回る時計は一定の速さで進み、罠のある向きの前後では、その罠のそばに立ち止まる。
罠が増えたり動いたりしても、居場所が大きく飛ばないようにするため

-}
trapRound : Frame -> World -> Maybe Round
trapRound frame world =
    if World.haulers world == 0 then
        Nothing

    else
        let
            { heart, loop } =
                frame.pool

            -- 1周の秒数。歩く速さが、どの池でもだいたい同じになるようにする
            lap =
                clamp 45 90 (Array.foldl (+) 0 loop * 2 * pi / toFloat loopSteps / 0.5)

            fraction x =
                x - toFloat (floor x)

            now =
                fraction (frame.time / lap)

            stopAt c =
                let
                    ( x, y ) =
                        Ground.centerOf (Pond.waterTile c)
                in
                { cell = c, x = x, y = y, turn = fraction (-(atan2 (y - heart.y) (x - heart.x)) / (2 * pi)) }

            -- ほとんど同じ向きに並んだ罠は、1つだけに寄る
            spaced stop kept =
                case kept of
                    last :: _ ->
                        if stop.turn - last.turn < 0.02 then
                            kept

                        else
                            stop :: kept

                    [] ->
                        [ stop ]

            stops =
                WaterDict.toList world.traps |> List.map (Tuple.first >> stopAt) |> List.sortBy .turn |> List.foldl spaced []

            -- 罠の手前（岸に沿った側の、少し池寄り）に立つ。通り道からのずれで表す
            offset stop =
                let
                    ( px, py ) =
                        onLoop frame.pool stop.turn

                    a =
                        -2 * pi * stop.turn
                in
                ( stop.x - 0.8 * sin a - 0.35 * cos a - px, stop.y + 0.8 * cos a - 0.35 * sin a - py )
        in
        Maybe.map2
            (\from to ->
                let
                    gap =
                        if from.cell == to.cell then
                            1

                        else
                            fraction (to.turn - from.turn)

                    gone =
                        fraction (now - from.turn)

                    -- 立ち止まっている時間の半分
                    hold =
                        min (1.8 / lap) (0.3 * gap)

                    along u =
                        let
                            s =
                                clamp 0 1 ((u - hold) / (gap - 2 * hold))

                            ( px, py ) =
                                onLoop frame.pool (from.turn + gap * s)

                            ( ( ax, ay ), ( bx, by ) ) =
                                ( offset from, offset to )
                        in
                        ( px + ax + (bx - ax) * s, py + ay + (by - ay) * s )

                    ( x, y ) =
                        along gone

                    beside stop left =
                        { at = ( x, y ), heading = atan2 (stop.y - y) (stop.x - x), hoisting = Just ( stop.cell, 0.45 * sin (pi / 2 * (1 - left / hold)) ) }
                in
                if gone < hold then
                    beside from gone

                else if gone > gap - hold then
                    beside to (gap - gone)

                else
                    let
                        ( nextX, nextY ) =
                            along (gone + 0.002)
                    in
                    { at = ( x, y ), heading = atan2 (nextY - y) (nextX - x), hoisting = Nothing }
            )
            (List.sortBy (\s -> fraction (now - s.turn)) stops |> List.head)
            (List.sortBy (\s -> negate (fraction (now - s.turn))) stops |> List.head)



-- OVERLAY：操作と文字


{-| `resting` は、いまは手を出せない池。押されたことだけを伝える
-}
overlay : Stage -> Config msg -> List ( Frame, Config msg, World ) -> List Frame -> Html msg
overlay st config ponds resting =
    let
        -- 2つの池があるときは、比べられるよう、同じ色の幅で塗る
        shades =
            Maybe.map (\layer -> { layer = layer, scale = Layer.scale layer (List.map (\( _, _, world ) -> world) ponds) }) config.layer
    in
    Svg.svg
        ([ A.viewBox ("0 0 " ++ f st.width ++ " " ++ f st.height)
         , A.style ("--label:" ++ f st.label)
         , A.id "pond-svg"
         , A.class
            (case config.carrying of
                Nothing ->
                    "pond-svg"

                Just _ ->
                    "pond-svg dragging"
            )
         ]
            ++ touchDragEvents config
        )
        (Svg.defs []
            [ Svg.radialGradient [ A.id "stirred" ]
                [ Svg.stop [ A.offset "30%", A.stopColor "#7d6236", A.stopOpacity "1" ] []
                , Svg.stop [ A.offset "100%", A.stopColor "#7d6236", A.stopOpacity "0" ] []
                ]
            ]
            :: List.map (restingArea config) resting
            ++ List.map (\( frame, own, world ) -> pondOverlay shades frame own world) ponds
        )


restingArea : Config msg -> Frame -> Svg msg
restingArea config frame =
    Svg.g []
        (Pond.waterCells frame.site
            |> List.map
                (\c ->
                    Svg.polygon [ A.points (outline frame (Pond.waterTile c)), A.class "land", E.onClick (config.onClick (Pond.cellOf c)) ] []
                )
        )


{-| マスの四隅
-}
outline : Frame -> Tile -> String
outline frame t =
    let
        ( x, y ) =
            Ground.centerOf t

        z =
            max frame.level (Ground.height frame.site x y)
    in
    [ ( -0.5, -0.5 ), ( 0.5, -0.5 ), ( 0.5, 0.5 ), ( -0.5, 0.5 ) ]
        |> List.map (\( dx, dy ) -> projectIn frame.origin frame.stage (x + dx) (y + dy) z)
        |> List.map (\( sx, sy ) -> f sx ++ "," ++ f sy)
        |> String.join " "


pondOverlay : Maybe Shades -> Frame -> Config msg -> World -> Svg msg
pondOverlay shades frame config world =
    let
        corners =
            outline frame

        above t up =
            let
                ( x, y ) =
                    Ground.centerOf t
            in
            projectIn frame.origin frame.stage x y (max frame.level (Ground.height world.site x y) + up)
    in
    Svg.g []
        [ Svg.g [] (List.filterMap (stirred above world) (Pond.waterCells world.site))
        , Svg.g [] (Maybe.map (heatmap corners world) shades |> Maybe.withDefault [])
        , Svg.g [] (walkMarks corners config world)
        , Svg.g [] (List.concatMap (ripple above) config.popups)
        , Svg.g [] (openPlots corners config world)

        -- 盛り上がった堤のマスが水のマスを隠さないよう、陸・水の順に重ねる
        , Svg.g []
            (Pond.allTiles world.site
                |> List.partition (Pond.isWater >> not)
                |> (\( dry, wet ) -> List.map (hitArea corners config world) dry ++ List.map (hitArea corners config world) wet)
            )
        , Svg.g [] (dropMark corners config world)
        , Svg.g [] (burrowMarks frame above world)
        , Svg.g [] (counts frame above config world)
        , Svg.g [] (trapLogs frame above config world)
        , Svg.g [] (gains above config.dayProgress world)
        , Svg.g [] (tallies frame config.dayProgress world)
        , Svg.g [] (walkerNote frame world)
        , Svg.g [] (List.map (popup above) config.popups)
        , Svg.g [] (Maybe.map (valueMark frame above config world) shades |> Maybe.withDefault [])
        ]


{-| 自分の人物が探る範囲：いまの行き先と、指しているマスへ行った場合
-}
walkMarks : (Tile -> String) -> Config msg -> World -> List (Svg msg)
walkMarks corners config world =
    let
        area name c =
            World.walkArea c world |> List.map (\i -> Svg.polygon [ A.points (corners (Pond.waterTile i)), A.class name ] [])

        next =
            if config.carrying == Nothing then
                config.hover |> Maybe.andThen Pond.water |> Maybe.andThen (onlyIf (\c -> Pond.siteOf (Pond.cellOf c) == world.site && not (World.insideFence c world)))

            else
                Nothing

        onlyIf ok c =
            if ok c then
                Just c

            else
                Nothing
    in
    case world.walker of
        Just walker ->
            (Maybe.map (area "walk-now") walker.goal |> Maybe.withDefault [])
                ++ (Maybe.map (area "walk-next") next |> Maybe.withDefault [])

        Nothing ->
            []


{-| 自分の人物の上に、いまの行き先で捕った数を書く
-}
walkerNote : Frame -> World -> List (Svg msg)
walkerNote frame world =
    case world.walker of
        Just walker ->
            let
                words =
                    if walker.goal == Nothing then
                        "行き先を押す"

                    else if List.isEmpty walker.week then
                        "移動中"

                    else
                        String.fromInt (List.length walker.week) ++ "日で" ++ String.fromInt (round (List.sum walker.week)) ++ "匹"

                ( gx, gy ) =
                    Ground.spotOf walker.at

                ( x, y ) =
                    projectIn frame.origin frame.stage gx gy (frame.level + 1.55)

                k =
                    frame.stage.label

                wide =
                    (14 + 10.5 * toFloat (String.length words)) * k
            in
            [ Svg.g [ A.class "walker-note" ]
                [ Svg.rect [ A.x (f (x - wide / 2)), A.y (f (y - 18 * k)), A.width (f wide), A.height (f (17 * k)), A.rx (f (8.5 * k)) ] []
                , Svg.text_ [ A.x (f x), A.y (f (y - 5.6 * k)), A.textAnchor "middle" ] [ Svg.text words ]
                ]
            ]

        Nothing ->
            []


type alias Shades =
    { layer : Layer, scale : { low : Float, mid : Float, high : Float } }


{-| 情報レイヤー：水のマスを、値の色で塗る
-}
heatmap : (Tile -> String) -> World -> Shades -> List (Svg msg)
heatmap corners world { layer, scale } =
    Pond.waterCells world.site
        |> List.filterMap
            (\c ->
                Layer.reading layer world c
                    |> Maybe.map (\v -> Svg.polygon [ A.points (corners (Pond.waterTile c)), A.class "heat", A.fill (Layer.color layer scale v) ] [])
            )


{-| 指しているマスの値
-}
valueMark : Frame -> Above -> Config msg -> World -> Shades -> List (Svg msg)
valueMark frame above config world { layer } =
    case ( config.carrying, config.hover |> Maybe.andThen Pond.water ) of
        ( Nothing, Just c ) ->
            if Pond.siteOf (Pond.cellOf c) /= world.site then
                []

            else
                let
                    words =
                        Layer.reading layer world c |> Maybe.map (Layer.format layer) |> Maybe.withDefault "なし"

                    k =
                        frame.stage.label

                    ( x, y ) =
                        above (Pond.waterTile c) 0.9

                    wide =
                        (16 + 9 * toFloat (String.length words)) * k
                in
                [ Svg.g [ A.class "heat-value" ]
                    [ Svg.rect [ A.x (f (x - wide / 2)), A.y (f (y - 22 * k)), A.width (f wide), A.height (f (20 * k)), A.rx (f (6 * k)) ] []
                    , Svg.text_ [ A.x (f x), A.y (f (y - 7.5 * k)), A.textAnchor "middle" ] [ Svg.text words ]
                    ]
                ]

        _ ->
            []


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


hitArea : (Tile -> String) -> Config msg -> World -> Tile -> Svg msg
hitArea corners config world t =
    let
        -- 押して動かせるもの（罠か囲い）がある
        movable =
            case t.water of
                Just wc ->
                    (WaterDict.member wc world.traps && World.trapsWorking world) || World.insideFence wc world

                Nothing ->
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
            ++ (if config.carrying /= Nothing || config.layer /= Nothing || world.walker /= Nothing then
                    [ E.onMouseOver (config.onHover (Just t.cell)) ]

                else
                    []
               )
            ++ (if movable then
                    -- 罠や囲いに触れたらドラッグを始める。画面のスクロールと、後から来るマウスイベントを止める
                    -- すばやいタップでは、池全体の受け取り（`touchDragEvents`）を描く前に指が離れるので、ここでも受け取る
                    [ E.preventDefaultOn "touchstart" (Decode.succeed ( config.onTouchStart t.cell, True ))
                    , E.preventDefaultOn "touchend" (touchPoint config.onTouchEnd)
                    ]

                else
                    []
               )
        )
        []


{-| 囲いを動かしている間：囲える浅場を明るくする
-}
openPlots : (Tile -> String) -> Config msg -> World -> List (Svg msg)
openPlots corners config world =
    case config.carrying of
        Just (CarryFence _) ->
            World.plotCells world |> List.map (\c -> Svg.polygon [ A.points (corners (Pond.waterTile c)), A.class "plot-open" ] [])

        _ ->
            []


{-| 動かしている間：指の下のマスに、置けるかを示す
-}
dropMark : (Tile -> String) -> Config msg -> World -> List (Svg msg)
dropMark corners config world =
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

                ok wc =
                    not (WaterDict.member wc world.traps)
                        && not (World.insideFence wc world)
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
                        [ mark "drop-ng" t ]

        ( Just (CarryFence from), Just over ) ->
            case Pond.water over of
                Just to ->
                    plot (World.movedFence from to world) over

                Nothing ->
                    [ mark "drop-ng" (Pond.tileAt over) ]

        _ ->
            []


{-| それぞれの罠の上に、いま中にいる数を出す。押すと回収する。
仲間が毎日回収しているときは、その日に入った数
-}
counts : Frame -> Above -> Config msg -> World -> List (Svg msg)
counts frame above config world =
    let
        byHand =
            World.haulsByHand world

        k =
            frame.stage.label

        inside c tr =
            if byHand then
                Trap.held tr

            else
                List.filter (Tuple.first >> (==) c) world.landed |> List.head |> Maybe.map Tuple.second |> Maybe.withDefault 0

        badge ( c, tr ) =
            let
                n =
                    round (inside c tr)

                words =
                    String.fromInt n

                ( x, y ) =
                    above (Pond.waterTile c) 0.55

                wide =
                    (11 + 7 * toFloat (String.length words)) * k

                tall =
                    17 * k
            in
            Svg.g
                (A.class
                    ("trap-count"
                        ++ (if n == 0 then
                                " none"

                            else if byHand && Trap.fullness tr >= 0.85 then
                                " full"

                            else
                                ""
                           )
                        ++ (if byHand then
                                " by-hand"

                            else
                                ""
                           )
                    )
                    :: (if byHand && config.carrying == Nothing then
                            [ E.onClick (config.onClick (Pond.cellOf c)) ]

                        else
                            []
                       )
                )
                [ -- 指でも押しやすいよう、見えない余白をつける（下は罠のドラッグをじゃましない）
                  Svg.rect [ A.class "reach", A.x (f (x - wide / 2 - 6 * k)), A.y (f (y - tall - 8 * k)), A.width (f (wide + 12 * k)), A.height (f (tall + 8 * k)) ] []
                , Svg.rect [ A.x (f (x - wide / 2)), A.y (f (y - tall)), A.width (f wide), A.height (f tall), A.rx (f (tall / 2)) ] []
                , Svg.text_ [ A.x (f x), A.y (f (y - tall * 0.27)), A.textAnchor "middle" ] [ Svg.text words ]
                ]
    in
    if World.trapsWorking world then
        WaterDict.toList world.traps
            |> List.filter (\( c, _ ) -> config.carrying /= Just (CarryTrap c))
            |> List.map badge

    else
        []


{-| 罠ごとの記録：最近の7日に、1日あたり何匹入ったかを、罠の下に書く。
池の罠の平均と比べて、よく入る罠と入りの悪い罠を塗り分ける
-}
trapLogs : Frame -> Above -> Config msg -> World -> List (Svg msg)
trapLogs frame above config world =
    let
        rates =
            WaterDict.toList world.traps |> List.filterMap (\( c, tr ) -> Trap.perDay tr |> Maybe.map (Tuple.pair c))

        mean =
            List.sum (List.map Tuple.second rates) / toFloat (max 1 (List.length rates))

        words n =
            if n < 9.95 then
                String.fromFloat (toFloat (round (n * 10)) / 10)

            else
                String.fromInt (round n)

        grade n =
            if mean < 0.05 then
                ""

            else if n >= 1.5 * mean then
                " good"

            else if n <= 0.5 * mean then
                " poor"

            else
                ""

        -- 罠の多い2つの池では、込み合わないよう、目立って良い罠と悪い罠だけに書く
        worthSaying ( _, n ) =
            not (Pond.paired world.site) || grade n /= ""

        draw ( c, n ) =
            let
                ( x, y ) =
                    above (Pond.waterTile c) 0.55
            in
            Svg.text_
                [ A.x (f x)
                , A.y (f (y + 13 * frame.stage.label))
                , A.textAnchor "middle"
                , A.class ("survey" ++ grade n)
                ]
                [ Svg.text (words n ++ "/日") ]
    in
    if World.knows TrapLog world && World.trapsWorking world then
        List.filter (\( c, _ ) -> config.carrying /= Just (CarryTrap c)) rates |> List.filter worthSaying |> List.map draw

    else
        []


{-| 巣穴の調査：巣穴の多い所に、その数を書く
-}
burrowMarks : Frame -> Above -> World -> List (Svg msg)
burrowMarks frame above world =
    World.burrowCounts world
        |> List.map
            (\( c, n ) ->
                let
                    ( x, y ) =
                        above (Pond.waterTile c) 0.1

                    -- 罠があるマスでは、罠の数字をよけて左へ
                    aside =
                        if WaterDict.member c world.traps then
                            -34

                        else
                            0
                in
                Svg.text_ [ A.x (f (x + aside * frame.stage.label)), A.y (f (y + 4 * frame.stage.label)), A.textAnchor "middle", A.class "survey" ] [ Svg.text ("🕳️" ++ String.fromInt n) ]
            )


{-| 罠で捕れた数を、その罠の上に浮かべる。1日のうちに時計回りに順に出す
-}
gains : Above -> Float -> World -> List (Svg msg)
gains above progress world =
    let
        shown =
            List.filter (\( _, got ) -> got >= 0.5) (world.landed ++ world.lifted)

        n =
            toFloat (List.length shown)
    in
    shown
        |> List.indexedMap
            (\i ( c, got ) ->
                let
                    since =
                        (progress - 0.4 * toFloat i / n) / 0.6

                    ( x, y ) =
                        above (Pond.waterTile c) 1.6
                in
                if since >= 0 && since < 1 then
                    Just
                        (Svg.text_
                            [ A.x (f x), A.y (f (y - since * 12)), A.textAnchor "middle", A.class "popup crew-gain", A.opacity (f (min 1 (2 * (1 - since)))) ]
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
        follow =
            [ E.preventDefaultOn "touchmove" (touchPoint config.onTouchMove)
            , E.preventDefaultOn "touchend" (touchPoint config.onTouchEnd)
            , E.on "touchcancel" (Decode.succeed config.onTouchCancel)
            ]
    in
    case config.carrying of
        Just (CarryTrap _) ->
            follow

        Just (CarryFence _) ->
            follow

        Nothing ->
            []


touchPoint : (Float -> Float -> msg) -> Decode.Decoder ( msg, Bool )
touchPoint toMsg =
    Decode.map2 toMsg
        (Decode.at [ "changedTouches", "0", "pageX" ] Decode.float)
        (Decode.at [ "changedTouches", "0", "pageY" ] Decode.float)
        |> Decode.map (\m -> ( m, True ))


{-| 凡例：模型の色が何を表すか。模型の数はおおよその多さで、何匹かは示さない
-}
legend : Html msg
legend =
    let
        item color name =
            Html.span [ H.class "unit" ]
                [ Html.span [ H.class "swatch", H.style "background" color ] []
                , Html.text name
                ]
    in
    Html.div [ H.class "units", H.title "池の中の模型の数は、おおよその多さを表します" ]
        [ item "#c62828" "成体（M・L）"
        , item "#ff9a78" "稚ザリ・S"
        , item "#2e1f12" "巣穴"
        ]

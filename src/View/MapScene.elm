module View.MapScene exposing (Atlas, Condition, Focus, Stage, Walkers(..), load, pin, prepare, stage, untouched, view)

{-| 地域の地図の立体図。4つの池がひとつの谷にあることと、それぞれの池のいまの様子（濁り・水草・ザリガニ・トンボ）を見せる。

池の場面（`View.PondScene`）と同じ描き方で、カメラだけが遠い。池を選ぶと、そこへ寄っていく。
池の名前や説明は、上に重ねる HTML（`Main`）が受け持つ。

-}

import Angle
import Array exposing (Array)
import Axis3d
import BoundingBox3d
import Camera3d exposing (Camera3d)
import Direction3d
import Domain.Calendar exposing (Season(..))
import Domain.Pond as Pond exposing (Site(..))
import Html exposing (Html)
import Html.Attributes as H
import Length exposing (Meters)
import Math.Matrix4 as Mat4 exposing (Mat4)
import Math.Vector3 as Vec3 exposing (vec3)
import Point3d
import Scene3d exposing (Entity)
import Scene3d.Material as Material
import Scene3d.Mesh as Mesh
import Task exposing (Task)
import Vector3d
import View.Scene.Lens as Lens
import View.Scene.Models as Models exposing (Model)
import View.Scene.Palette as Palette exposing (Paint(..), hash)
import View.Scene.Region as Region
import View.Scene.Shape exposing (Space)
import View.Scene.Water as Water
import WebGL
import WebGL.Texture


{-| 1度だけ作って使い回すもの
-}
type alias Atlas =
    { terrain : Mesh.Textured Space
    , scenery : Model
    , pools : List { spot : Region.Spot, site : Maybe Site, mesh : WebGL.Mesh Water.Ground }
    , trails : List ( ( Site, Site ), Array ( Float, Float ) ) -- 池から池へ歩く道
    }


prepare : () -> Atlas
prepare () =
    { terrain = Region.terrain
    , scenery = Region.scenery
    , pools =
        ( Nothing, Region.lowerPond )
            :: List.map (\site -> ( Just site, Region.spotOf site )) Pond.sites
            |> List.map (\( site, spot ) -> { spot = spot, site = site, mesh = Water.meshOf (Region.poolVertices spot) })
    , trails = List.map (\( from, to ) -> ( ( from, to ), Array.fromList (Region.trail from to) )) [ ( TerracePond, ValleyPond ), ( ValleyPond, VillagePond ), ( ValleyPond, FringePond ), ( VillagePond, FringePond ) ]
    }


load : Season -> Task WebGL.Texture.Error Palette.Look
load season =
    Palette.load (Region.image season) season


{-| 池の様子。どれも0〜1
-}
type alias Condition =
    { murk : Float -- 濁り
    , plants : Float -- 水草の被度
    , crayfish : Float -- ザリガニの成体が、始めの何割か
    , life : Float -- 在来の生きものの戻り具合
    }


untouched : Site -> Condition
untouched site =
    case site of
        VillagePond ->
            -- まだ水草と生きもののいる池に、ザリガニが入り始めたところ
            { murk = 0.15, plants = 0.55, crayfish = 0.05, life = 1 }

        FringePond ->
            { murk = 0.15, plants = 0.55, crayfish = 0.05, life = 1 }

        _ ->
            { murk = 0.95, plants = 0, crayfish = 1, life = 0 }


{-| カメラが寄っていく池と、どこまで寄ったか（0〜1）
-}
type alias Focus =
    Maybe ( Site, Float )


type Walkers
    = At Site
    | OnTheWay { from : Site, to : Site } Float -- 池から池へ（0〜1）



-- STAGE


type alias Stage =
    { width : Float
    , height : Float
    , pixels : ( Int, Int )
    , camera : Camera3d Meters Space
    , projection : Mat4
    }


bounds : BoundingBox3d.BoundingBox3d Meters Space
bounds =
    BoundingBox3d.from
        (Point3d.meters (Region.extent.west - 1) (Region.extent.south - 1) -2)
        (Point3d.meters (Region.extent.east + 1) (Region.extent.north + 1) 14)


{-| 4つの池と道が、上下に重ねる文字と説明（`left`・`top`・`bottom`）を除いた所に収まるように、カメラを決める
-}
stage : { width : Float, height : Float, left : Float, top : Float, bottom : Float, pixelRatio : Float } -> Focus -> Stage
stage area focus =
    let
        pitch =
            clamp 40 54 (40 + (1.3 - area.width / area.height) * 22)

        clear =
            max 80 (area.height - area.top - area.bottom)

        lens =
            tan (degrees 13)

        -- 収めたい範囲：横は池と道、縦は上の池から、いちばん下の大きな池まで
        far =
            max (6.9 / (lens * (area.width - area.left) / area.height)) (8.1 / (lens * clear / area.height))

        ( near, ( x, y, z ) ) =
            case focus of
                Just ( site, k ) ->
                    let
                        s =
                            Region.spotOf site

                        ease =
                            k * k * (3 - 2 * k)

                        mix a b =
                            a + (b - a) * ease
                    in
                    ( mix far (6.5 * s.rx + 3), ( mix home.x s.x, mix home.y s.y, mix home.z s.level ) )

                Nothing ->
                    ( far, ( home.x, home.y, home.z ) )

        -- 空いている帯のまんなかに谷の中心が来るように、見る点をずらす
        home =
            { x = -0.4 - 0.8 * area.left / area.height * far * lens, y = -2.8 + (area.top - area.bottom) / area.height * far * lens / sin (degrees pitch), z = 1.3 }

        camera =
            Camera3d.lookAt
                { eyePoint = Point3d.meters x (y - near * cos (degrees pitch)) (z + near * sin (degrees pitch))
                , focalPoint = Point3d.meters x y z
                , upDirection = Direction3d.positiveZ
                , projection = Camera3d.Perspective
                , fov = Camera3d.angle (Angle.degrees 26)
                }

        density =
            min (min 2 area.pixelRatio) (sqrt (2600000 / (area.width * area.height)))
    in
    { width = area.width
    , height = area.height
    , pixels = ( round (area.width * density), round (area.height * density) )
    , camera = camera
    , projection = Lens.viewProjection bounds camera (area.width / area.height)
    }


{-| 池の名札を立てる所（CSS のピクセル）
-}
pin : Stage -> Site -> { x : Float, y : Float }
pin st site =
    let
        s =
            Region.spotOf site

        p =
            Mat4.transform st.projection (vec3 s.x (s.y + s.ry * 0.7) (s.level + 0.3))
    in
    { x = (Vec3.getX p + 1) / 2 * st.width, y = (1 - Vec3.getY p) / 2 * st.height }



-- VIEW


view :
    { look : Palette.Look, time : Float, stage : Stage, atlas : Atlas, season : Season, walkers : Walkers, condition : Site -> Condition }
    -> Html msg
view scene =
    let
        st =
            scene.stage

        material =
            Material.texturedMatte scene.look.props

        put model pose =
            (case model.shadow of
                Just shadow ->
                    Scene3d.meshWithShadow material model.body shadow

                Nothing ->
                    Scene3d.mesh material model.body
            )
                |> Scene3d.scaleAbout Point3d.origin pose.size
                |> Scene3d.rotateAround Axis3d.z (Angle.radians pose.heading)
                |> Scene3d.translateBy (Vector3d.meters pose.x pose.y pose.z)

        solid =
            Lens.backdrop bounds
                :: Scene3d.mesh (Material.texturedMatte scene.look.ground) scene.atlas.terrain
                :: put scene.atlas.scenery { x = 0, y = 0, z = 0, heading = 0, size = 1 }
                :: walkers scene put

        creatures =
            Lens.backdrop bounds
                :: source scene.time put
                ++ List.concatMap (\site -> pondLife scene.time site (scene.condition site) put) Pond.sites

        eye =
            Vec3.fromRecord (Point3d.toMeters (Camera3d.eyePoint st.camera))

        water layer { spot, site, mesh } =
            let
                s =
                    spot

                centre =
                    vec3 s.x s.y s.level
            in
            Water.surface mesh
                layer
                { view = st.projection |> Mat4.translate centre |> Mat4.scale3 (1 / Region.poolScale) (1 / Region.poolScale) (1 / Region.poolScale)
                , eye = Vec3.scale Region.poolScale (Vec3.sub eye centre)
                , level = 0
                , murk = Maybe.map (scene.condition >> .murk) site |> Maybe.withDefault 0.8
                , time = scene.time
                , season = scene.season
                }

        pools =
            scene.atlas.pools
    in
    Html.div [ H.class "map-3d" ]
        [ WebGL.toHtmlWith
            [ WebGL.depth 1, WebGL.stencil 0, WebGL.alpha True, WebGL.antialias, WebGL.clearColor 0.62 0.78 0.72 1 ]
            [ H.width (Tuple.first st.pixels), H.height (Tuple.second st.pixels), H.class "scene-canvas" ]
            (List.concat
                [ Lens.render st scene.season True solid
                , List.map (water Water.Body) pools
                , Lens.render st scene.season False creatures
                , List.map (water Water.Skin) pools
                ]
            )
        , Html.div [ H.class "map-light" ] []
        ]


type alias Pose =
    { x : Float, y : Float, z : Float, heading : Float, size : Float }


{-| 下の大きな池にいるザリガニ
-}
source : Float -> (Model -> Pose -> Entity Space) -> List (Entity Space)
source time put =
    let
        s =
            Region.lowerPond

        one k =
            let
                a =
                    2.4 * toFloat k

                r =
                    0.45 + 0.4 * hash (k * 7)
            in
            put Models.crayfish
                { x = s.x + r * s.rx * cos a + 0.05 * sin (time * 0.5 + toFloat k)
                , y = s.y + r * s.ry * sin a
                , z = s.level - 0.06
                , heading = 6 * hash (k * 13) + 0.35 * sin (time * 0.4 + toFloat (k * 3))
                , size = 0.42
                }
    in
    List.map one (List.range 1 14)


{-| 池の様子を、少ない数の大きめの模型で表す
-}
pondLife : Float -> Site -> Condition -> (Model -> Pose -> Entity Space) -> List (Entity Space)
pondLife time site c put =
    let
        s =
            Region.spotOf site

        ( crowd, leaves, wings ) =
            case site of
                TerracePond ->
                    ( 5, 7, 2 )

                ValleyPond ->
                    ( 14, 26, 4 )

                VillagePond ->
                    ( 10, 18, 3 )

                FringePond ->
                    ( 10, 18, 3 )

        some most share =
            List.range 1 (round (toFloat most * clamp 0 1 share))

        crayfish k =
            let
                ( x, y ) =
                    Region.streamside site k (0.1 + 0.5 * hash (k * 7))
            in
            put Models.crayfish
                { x = x + 0.05 * sin (time * 0.5 + toFloat k)
                , y = y
                , z = s.level - 0.06
                , heading = 6 * hash (k * 13) + 0.35 * sin (time * 0.4 + toFloat (k * 3))
                , size = 0.42
                }

        leaf k =
            let
                ( x, y ) =
                    Region.streamside site (k + 3) (0.07 + 0.62 * hash (k * 5))
            in
            put (if modBy 3 k == 0 then floweringPads else plainPads)
                { x = x, y = y, z = s.level + 0.01, heading = 6 * hash (k * 3), size = 0.62 }

        dragonfly k =
            let
                a =
                    time * (0.25 + 0.1 * hash k) + toFloat k * 2.1
            in
            put Models.dragonfly
                { x = s.x + 0.6 * s.rx * cos a
                , y = s.y + 0.6 * s.ry * sin (a * 1.3)
                , z = s.level + 0.55 + 0.1 * sin (time * 1.7 + toFloat k)
                , heading = a + pi / 2
                , size = 0.75
                }
    in
    List.map crayfish (some crowd (sqrt (max 0 c.crayfish)))
        ++ List.map leaf (some leaves (c.plants * 1.6))
        ++ List.map dragonfly (some wings c.life)


plainPads : Model
plainPads =
    Models.pads False 2


floweringPads : Model
floweringPads =
    Models.pads True 3


people : List Model
people =
    List.map Models.person [ ShirtBlue, ShirtYellow, ShirtGreen ]


{-| 駆除の仲間3人。池の堤のそばに立つか、道を1列に歩く
-}
walkers : { scene | atlas : Atlas, time : Float, walkers : Walkers } -> (Model -> Pose -> Entity Space) -> List (Entity Space)
walkers scene put =
    let
        at trail k =
            let
                length =
                    toFloat (Array.length trail - 1)

                t =
                    clamp 0 (length - 0.001) (k * length)

                spot i =
                    Array.get i trail |> Maybe.withDefault ( 0, 0 )

                ( ( ax, ay ), ( bx, by ) ) =
                    ( spot (floor t), spot (floor t + 1) )

                f =
                    t - toFloat (floor t)
            in
            { x = ax + (bx - ax) * f, y = ay + (by - ay) * f, heading = atan2 (by - ay) (bx - ax) }

        stand spot heading bob person =
            put person { x = spot.x, y = spot.y, z = Region.height spot.x spot.y + bob, heading = heading, size = 0.62 }
    in
    case scene.walkers of
        At site ->
            let
                start =
                    case site of
                        TerracePond ->
                            { x = -4.6, y = 3.95 }

                        ValleyPond ->
                            { x = 1.9, y = -2.75 }

                        VillagePond ->
                            { x = 2.2, y = -9.45 }

                        FringePond ->
                            { x = -4.6, y = -10.55 }
            in
            List.indexedMap
                (\i person ->
                    stand { x = start.x + 0.5 * toFloat i, y = start.y + 0.06 * toFloat (modBy 2 i) }
                        (-(pi / 2) + 0.5 * sin (scene.time * 0.5 + toFloat i * 2))
                        0
                        person
                )
                people

        OnTheWay way k ->
            let
                trail =
                    List.filter (Tuple.first >> (==) ( way.from, way.to )) scene.atlas.trails |> List.head |> Maybe.map Tuple.second |> Maybe.withDefault Array.empty
            in
            List.indexedMap
                (\i person ->
                    let
                        spot =
                            at trail (k - 0.055 * toFloat i * rampUp k)
                    in
                    stand { x = spot.x + 0.5 * toFloat i * (1 - rampUp k), y = spot.y } spot.heading (0.07 * abs (sin (scene.time * 7 + toFloat i * 1.3))) person
                )
                people


{-| 歩き始めと歩き終わりでは横に並び、その間は1列になる
-}
rampUp : Float -> Float
rampUp k =
    clamp 0 1 (min (k * 8) ((1 - k) * 8))

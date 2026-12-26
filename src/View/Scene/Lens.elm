module View.Scene.Lens exposing (backdrop, render, viewProjection)

{-| 立体の場面を写すための共通の道具：光と、自作のシェーダーに渡す行列。池の場面と地域の地図で使う。
-}

import Angle
import BoundingBox3d exposing (BoundingBox3d)
import Camera3d exposing (Camera3d)
import Color
import Direction3d
import Domain.Calendar exposing (Season(..))
import Illuminance
import Length exposing (Meters)
import Math.Matrix4 as Mat4 exposing (Mat4)
import Point3d
import Quantity
import Scene3d exposing (Entity)
import Scene3d.Light as Light
import Scene3d.Material as Material
import Scene3d.Mesh as Mesh
import Temperature
import Triangle3d
import Vector3d
import View.Scene.Shape exposing (Space)
import WebGL
import WebGL.Matrices


{-| elm-3d-scene が場面の大きさから決める手前と奥の限界を、同じ式で求める。
自作のシェーダーで描く水面の深度を、elm-3d-scene の描いたものと合わせるため。
地形がいちばん大きいので、`backdrop` がいつも場面の大きさを決める
-}
viewProjection : BoundingBox3d Meters Space -> Camera3d Meters Space -> Float -> Mat4
viewProjection sceneBounds camera aspect =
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


{-| 場面の大きさを一定に保つための、見えない目印（箱の対角にある小さな点）
-}
backdrop : BoundingBox3d Meters Space -> Entity Space
backdrop sceneBounds =
    let
        b =
            BoundingBox3d.extrema sceneBounds

        far =
            Point3d.xyz b.maxX b.maxY b.maxZ
    in
    [ Triangle3d.from (Point3d.xyz b.minX b.minY b.minZ) far far ]
        |> Mesh.triangles
        |> Scene3d.mesh (Material.color Color.black)


{-| 季節ごとの日差しで描く。水の中のものは影を落とさない
-}
render : { a | camera : Camera3d Meters Space, width : Float, height : Float } -> Season -> Bool -> List (Entity Space) -> List WebGL.Entity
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

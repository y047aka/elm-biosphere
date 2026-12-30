module View.Scene.Water exposing (Drift(..), Ground, Layer(..), drift, meshOf, surface, surfaceMesh)

{-| 水面と、舞い落ちるもの（花びら・落ち葉・雪）。

elm-3d-scene の材質では表せない、透け・濁り・さざ波・映り込みを、自作のシェーダーで描く。
どちらも elm-3d-scene の描いた後に、同じ深度のまま重ねる。

-}

import Domain.Calendar exposing (Season(..))
import Domain.Pond exposing (Site)
import Math.Matrix4 exposing (Mat4)
import Math.Vector3 exposing (Vec3, vec3)
import TriangularMesh
import View.Scene.Ground as Ground
import View.Scene.Palette exposing (hash)
import WebGL
import WebGL.Settings as Settings
import WebGL.Settings.Blend as Blend
import WebGL.Settings.DepthTest as DepthTest


{-| 色は前もってアルファを掛けて出す
-}
settings : List Settings.Setting
settings =
    [ Blend.add Blend.one Blend.oneMinusSrcAlpha
    , DepthTest.lessOrEqual { write = False, near = 0, far = 1 }
    ]



-- SURFACE


{-| 水は2枚に分けて重ねる。その間に泳ぐものを描くと、水の中にいるように見えて、
濁った池でも見失わない
-}
type Layer
    = Body -- 水の色と深さ
    | Skin -- 水面の映り込み・きらめき・岸の波


type alias Uniforms =
    { view : Mat4
    , eye : Vec3
    , skin : Float
    , level : Float
    , murk : Float
    , time : Float
    , skyLow : Vec3
    , skyHigh : Vec3
    , trees : Vec3
    }


{-| 水面。`murk` は濁り（`World.turbidity`。澄んだ池で約0.05、手つかずの池の夏で約0.7。この幅いっぱいで見た目を変える）、`level` は水面の高さ、`time` は秒
-}
surface : WebGL.Mesh Ground -> Layer -> { view : Mat4, eye : Vec3, level : Float, murk : Float, time : Float, season : Season } -> WebGL.Entity
surface mesh layer { view, eye, level, murk, time, season } =
    let
        ( skyLow, skyHigh, trees ) =
            case season of
                Spring ->
                    ( vec3 0.8 0.92 0.98, vec3 0.45 0.72 0.93, vec3 0.36 0.55 0.33 )

                Summer ->
                    ( vec3 0.74 0.92 1, vec3 0.26 0.62 0.92, vec3 0.15 0.4 0.24 )

                Autumn ->
                    ( vec3 1 0.88 0.72, vec3 0.5 0.68 0.85, vec3 0.62 0.38 0.18 )

                Winter ->
                    ( vec3 0.9 0.94 0.98, vec3 0.62 0.74 0.86, vec3 0.42 0.42 0.4 )
    in
    WebGL.entityWith settings
        surfaceVertex
        surfaceFragment
        mesh
        { view = view
        , skin =
            case layer of
                Body ->
                    0

                Skin ->
                    1
        , eye = eye
        , level = level, murk = clamp 0 1 ((murk - 0.05) / 0.65), time = time, skyLow = skyLow, skyHigh = skyHigh, trees = trees }


{-| 水面の格子の点。高さは、その下の地面
-}
type alias Ground =
    { position : Vec3 }


surfaceMesh : Site -> WebGL.Mesh Ground
surfaceMesh site =
    meshOf (Ground.waterVertices site)


{-| 水面の格子（位置と、その下の地面の高さ）から作る
-}
meshOf : TriangularMesh.TriangularMesh { x : Float, y : Float, ground : Float } -> WebGL.Mesh Ground
meshOf vertices =
    WebGL.triangles (TriangularMesh.mapVertices (\p -> { position = vec3 p.x p.y p.ground }) vertices |> TriangularMesh.faceVertices)


surfaceVertex : WebGL.Shader { position : Vec3 } Uniforms { spot : Vec3, below : Float }
surfaceVertex =
    [glsl|
        precision highp float;
        attribute vec3 position;
        uniform mat4 view;
        uniform float level;
        varying vec3 spot;
        varying float below;

        void main() {
            spot = vec3(position.xy, level);
            below = level - position.z;
            gl_Position = view * vec4(spot, 1.0);
        }
    |]


surfaceFragment : WebGL.Shader {} Uniforms { spot : Vec3, below : Float }
surfaceFragment =
    [glsl|
        precision highp float;
        uniform vec3 eye;
        uniform float skin;
        uniform float murk;
        uniform float time;
        uniform vec3 skyLow;
        uniform vec3 skyHigh;
        uniform vec3 trees;
        varying vec3 spot;
        varying float below;

        float hash(vec2 p) {
            p = fract(p * vec2(123.34, 345.45));
            p += dot(p, p + 34.345);
            return fract(p.x * p.y);
        }

        float noise(vec2 p) {
            vec2 i = floor(p);
            vec2 f = fract(p);
            f = f * f * (3.0 - 2.0 * f);
            return mix(
                mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
                mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
                f.y);
        }

        float waves(vec2 p) {
            return noise(p * 1.6 + vec2(time * 0.22, time * 0.13)) * 0.6
                + noise(p * 3.7 - vec2(time * 0.31, -time * 0.2)) * 0.3
                + noise(p * 8.0 + vec2(-time * 0.5, time * 0.6)) * 0.1;
        }

        void main() {
            if (below < 0.0) { discard; }

            vec2 p = spot.xy;
            float e = 0.07;
            float w = waves(p);
            vec2 slope = vec2(waves(p + vec2(e, 0.0)) - w, waves(p + vec2(0.0, e)) - w) / e;
            vec3 n = normalize(vec3(-slope * 0.1, 1.0));
            vec3 toEye = normalize(eye - spot);
            vec3 r = reflect(-toEye, n);

            // 水の色：澄むと、底まで透ける青緑。濁ると、底の見えない泥色で、巻き上がった泥がむらになって流れる
            float deep = 1.0 - exp(-below * 1.3);
            vec3 clean = mix(vec3(0.42, 0.92, 0.84), vec3(0.05, 0.50, 0.66), deep);
            vec3 muddy = mix(vec3(0.62, 0.50, 0.27), vec3(0.37, 0.31, 0.15), deep);
            float silt = noise(p * 0.7 + vec2(time * 0.04, -time * 0.03)) * 0.65 + noise(p * 1.9 - vec2(time * 0.06, 0.0)) * 0.35;
            muddy *= 0.82 + 0.36 * silt;
            vec3 body = mix(clean, muddy, murk);
            float cover = clamp(1.0 - exp(-below * mix(1.0, 5.0, murk)), mix(0.1, 0.3, murk), mix(0.8, 0.97, murk));

            // 底に揺れる光の網
            float net = 1.0 - abs(noise(p * 2.6 + slope * 0.15 + time * 0.25) * 2.0 - 1.0);
            net *= 1.0 - abs(noise(p * 3.1 - time * 0.2 + 7.0) * 2.0 - 1.0);
            float caustic = pow(net, 4.0) * exp(-below * 0.9) * (1.0 - murk) * (1.0 - murk) * 0.42;

            if (skin < 0.5) {
                gl_FragColor = vec4(min(body * cover + vec3(1.0, 0.97, 0.86) * caustic, vec3(1.0)), cover);
                return;
            }

            // 空・雲・奥の林の映り込み
            float fresnel = 0.1 + 0.9 * pow(1.0 - max(dot(n, toEye), 0.0), 3.0);
            vec3 sky = mix(skyLow, skyHigh, clamp(r.z * 1.15 - 0.1, 0.0, 1.0));
            vec2 c = p * 0.17 + r.xy * 1.1 + vec2(time * 0.012, 0.0);
            float cloud = smoothstep(0.5, 0.78, noise(c) * 0.65 + noise(c * 2.7) * 0.35);
            sky = mix(sky, vec3(1.0), cloud * 0.8);
            float shade = smoothstep(4.2, 7.6, p.y + slope.y * 0.5 + (noise(p * 1.1) - 0.5) * 1.6);
            sky = mix(sky, trees, shade * 0.8);
            float mirror = clamp(fresnel * 1.0 + cloud * 0.08 + shade * 0.16, 0.0, 0.6);

            // 日の光のきらめき
            float glint = pow(max(dot(r, normalize(vec3(-0.35, 0.62, 0.72))), 0.0), 220.0);
            float sparkle = step(0.992, noise(p * 9.0 + slope * 0.6 + time * 0.7)) * (1.0 - shade);

            // 岸の白い波
            float lap = below + (noise(p * 5.0 + time * 0.35) - 0.5) * 0.07 + sin(time * 1.1 + p.x * 1.7 + p.y) * 0.012;
            float foam = smoothstep(0.05, 0.015, lap) * 0.5;

            // 泳ぐものにかかる薄い水の色
            float veil = mix(0.04, 0.6, murk) * smoothstep(0.0, 0.25, below);
            vec3 color = body * veil;
            float alpha = veil;
            color = color * (1.0 - mirror) + sky * mirror;
            alpha = alpha * (1.0 - mirror) + mirror;
            color = color * (1.0 - foam) + vec3(foam);
            alpha = alpha * (1.0 - foam) + foam;
            color += vec3(1.0, 0.97, 0.86) * (glint * 0.4 + sparkle * 0.35);
            gl_FragColor = vec4(min(color, vec3(1.0)), clamp(alpha, 0.0, 1.0));
        }
    |]



-- DRIFTING PETALS, LEAVES AND SNOW


type Drift
    = Petals
    | Leaves
    | Snow


type alias DriftUniforms =
    { view : Mat4
    , time : Float
    , fall : Float
    , size : Float
    , color : Vec3
    , color2 : Vec3
    }


drift : Drift -> Mat4 -> Float -> WebGL.Entity
drift kind view time =
    WebGL.entityWith settings
        driftVertex
        driftFragment
        (case kind of
            Snow ->
                manyFlakes

            _ ->
                fewFlakes
        )
        (case kind of
            Petals ->
                { view = view, time = time, fall = 0.55, size = 0.085, color = vec3 1 0.8 0.87, color2 = vec3 1 0.93 0.95 }

            Leaves ->
                { view = view, time = time, fall = 0.7, size = 0.11, color = vec3 0.88 0.4 0.12, color2 = vec3 0.96 0.72 0.2 }

            Snow ->
                { view = view, time = time, fall = 0.8, size = 0.055, color = vec3 1 1 1, color2 = vec3 0.93 0.97 1 }
        )


type alias Flake =
    { start : Vec3, corner : Vec3 }


flakes : Int -> WebGL.Mesh Flake
flakes count =
    List.range 1 count
        |> List.concatMap
            (\k ->
                let
                    start =
                        vec3 (-16 + 32 * hash (k * 3 + 1)) (-9 + 22 * hash (k * 5 + 2)) (7 * hash (k * 7 + 3))

                    at x y =
                        { start = start, corner = vec3 x y (hash (k * 11)) }
                in
                [ ( at -1 -1, at 1 -1, at 1 1 ), ( at -1 -1, at 1 1, at -1 1 ) ]
            )
        |> WebGL.triangles


fewFlakes : WebGL.Mesh Flake
fewFlakes =
    flakes 70


manyFlakes : WebGL.Mesh Flake
manyFlakes =
    flakes 260


driftVertex : WebGL.Shader Flake DriftUniforms { place : Vec3 }
driftVertex =
    [glsl|
        precision highp float;
        attribute vec3 start;
        attribute vec3 corner;
        uniform mat4 view;
        uniform float time;
        uniform float fall;
        uniform float size;
        varying vec3 place;

        void main() {
            float z = mod(start.z - time * fall * (0.7 + corner.z * 0.6), 7.0);
            float sway = time * 1.3 + corner.z * 40.0;
            float spin = sway * 1.7;
            vec3 at = vec3(start.x + sin(sway) * 0.35 + (7.0 - z) * 0.25, start.y + cos(sway * 0.8) * 0.2, z);
            vec2 q = corner.xy * vec2(1.0, 0.35 + 0.65 * abs(cos(spin))) * size;
            q = mat2(cos(spin), sin(spin), -sin(spin), cos(spin)) * q;
            place = corner;
            gl_Position = view * vec4(at + vec3(q.x, q.y * 0.6, q.y * 0.7), 1.0);
        }
    |]


driftFragment : WebGL.Shader {} DriftUniforms { place : Vec3 }
driftFragment =
    [glsl|
        precision highp float;
        uniform vec3 color;
        uniform vec3 color2;
        varying vec3 place;

        void main() {
            float d = length(place.xy);
            float a = smoothstep(1.0, 0.75, d) * 0.92;
            gl_FragColor = vec4(mix(color, color2, step(0.5, place.z)) * a, a);
        }
    |]

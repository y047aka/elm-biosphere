module View.PondScene exposing (cellAtPoint, legend, view)

{-| ため池の立体図。

  - 地形・木・生きもの・罠・人は elm-3d-scene で描く（日なたと影つき）。
  - 水面と舞い落ちるものは自作のシェーダー（`View.Scene.Water`）を、同じ深度で重ねる。
  - 操作と文字は、その上に重ねた透明な SVG で受け持つ。マス目をカメラで画面に投影して、
    `Overlay.Config` のイベントを出す。

カメラは画面の大きさに合わせて決め（`Frame.stage`）、遊んでいる間は動かさない。
2つの池は1つの谷にあり、ステージによって写す所（`Frame.Shot`）だけが変わる。マスを押し間違えにくく、投影も軽い。

-}

import Camera3d
import Domain.Calendar as Calendar exposing (Season(..))
import Domain.Management as Management exposing (TrapKind(..))
import Domain.Pond as Pond exposing (Cell, Footing(..), Site, WaterCell)
import Domain.Restoring as Restoring
import Domain.Skill exposing (Skill(..))
import Domain.Trap as Trap exposing (Trap)
import Domain.WaterDict as WaterDict
import Domain.World as World exposing (World)
import Html exposing (Html)
import Html.Attributes as H
import Math.Matrix4 as Mat4
import Math.Vector3 as Vec3 exposing (vec3)
import Point3d
import Scene3d exposing (Entity)
import Scene3d.Material as Material
import Vector3d
import View.Overlay as Overlay exposing (Config, Carrying(..))
import View.Scene.Creatures as Creatures
import View.Scene.Crew as Crew
import View.Scene.Frame as Frame exposing (Stage, Place, Frame, put, projectIn, swimZ)
import View.Scene.Ground as Ground
import View.Scene.Lens as Lens
import View.Scene.Models as Models
import View.Scene.Palette as Palette exposing (hash)
import View.Scene.Shape exposing (Space)
import View.Scene.Water as Water
import WebGL



-- CAMERA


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
            , pool = Frame.poolOf site scene.place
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
                    if Maybe.map (Overlay.carriedFrom >> Pond.cellOf >> mine) config.carrying == Just True then
                        config.carrying

                    else
                        Nothing
            }

        fixtures world =
            let
                frame =
                    frameFor world

                round =
                    Crew.trapRound frame world
            in
            List.concat
                [ if World.trapsWorking world then
                    List.map
                        (\( c, t ) -> trap frame (configFor world.site) ( c, t ) |> Scene3d.translateBy (Vector3d.meters 0 0 (Crew.hoisted round c)))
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
                , Crew.volunteers frame world
                , Crew.trapWork frame round
                , Crew.netWork frame world
                , Crew.burrowWork frame world
                , Crew.ownPerson frame world
                ]

        animals world =
            let
                frame =
                    frameFor world
            in
            -- 手を出せない池のザリガニは、水路を上るものも含めて見せない（見えているのに何もできないと、もどかしいため）
            (if List.any (\w -> w.site == world.site) worlds.active then
                Creatures.crayfish frame (Creatures.units world) world ++ Creatures.climbers frame config.dayProgress world

             else
                []
            )
                ++ Creatures.plants frame world
                ++ Creatures.natives frame world
                ++ Creatures.egrets frame world

        entities =
            Lens.backdrop Frame.sceneBounds
                :: Scene3d.mesh (Material.texturedMatte look.ground) scene.place.terrain
                :: List.map (\m -> put valley m { x = 0, y = 0, z = 0, heading = 0, size = 1 }) (Frame.seasonal scene.place season)
                ++ List.concatMap fixtures shown

        creatures =
            Lens.backdrop Frame.sceneBounds :: List.concatMap animals shown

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
                        Water.surface (Frame.poolOf site scene.place).water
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
    Html.div [ H.classList [ ( "pond-3d", True ), ( "layered", config.layer /= Nothing ), ( Frame.seasonClass season, True ) ] ]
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
        , Overlay.overlay viewpoint config (List.map (\w -> ( frameFor w, configFor w.site, w )) worlds.active) (List.filter (\site -> List.all (\w -> w.site /= site) worlds.active) here |> List.map (\site -> frameOf site 0))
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
                    ( Overlay.movedTo config world from |> Maybe.withDefault world.fence, 0.45 )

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



-- OVERLAY：操作と文字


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

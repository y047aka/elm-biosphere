module View.Scene.Creatures exposing
    ( units
    , plants
    , crayfish
    , egrets
    , natives
    , canalSpot
    , climbers
    )

{-| 水草・ザリガニ・在来の生きもの・サギを、池に置く
-}

import Array exposing (Array)
import Domain.Calendar as Calendar exposing (Season(..))
import Domain.Crayfish as Crayfish exposing (Build(..), Class(..), State(..))
import Domain.Natives as Natives exposing (Native(..))
import Domain.Pond as Pond
import Domain.Water
import Domain.Waterway as Waterway
import Domain.World as World exposing (World)
import Scene3d exposing (Entity)
import View.Scene.Frame as Frame exposing (Frame, put, swimZ)
import View.Scene.Ground as Ground
import View.Scene.Models as Models exposing (Model)
import View.Scene.Palette as Palette exposing (hash)
import View.Scene.Shape exposing (Space)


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
                Frame.wander 3.5 seed frame.moment

            else
                Frame.still seed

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
                                        Frame.still (t.seed * 13 + k * 5)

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

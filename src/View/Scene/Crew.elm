module View.Scene.Crew exposing
    ( volunteers
    , netWork
    , ownPerson
    , burrowWork
    , trapWork
    , hoisted
    , Round
    , trapRound
    )

{-| 堤で待つ人、仕事をして回る仲間、自分の人物
-}

import Array exposing (Array)
import Domain.Management as Management exposing (Tool(..))
import Domain.Pond as Pond exposing (Site(..), WaterCell)
import Domain.WaterDict as WaterDict
import Domain.World as World exposing (World)
import Scene3d exposing (Entity)
import View.Scene.Frame as Frame exposing (Frame, put, swimZ)
import View.Scene.Ground as Ground
import View.Scene.Models as Models exposing (Model)
import View.Scene.Palette as Palette exposing (hash)
import View.Scene.Shape exposing (Space)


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


{-| キーで歩かせる、自分の人物。ほかの人と違い、`World.walk` が動かした、いまの位置に立つ。2回探るごとに、網をひと振りする
-}
ownPerson : Frame -> World -> List (Entity Space)
ownPerson frame world =
    case world.walker of
        Just walker ->
            let
                ( hx, hy ) =
                    walker.heading

                ( x, y ) =
                    Ground.spotOf walker.at

                swing =
                    if walker.sinceSwing < 0.5 then
                        0.5 * sin (walker.sinceSwing / 0.5 * 2 * pi)

                    else
                        0

                bob =
                    if walker.moving then
                        0.05 * abs (sin (frame.time * 3.5))

                    else
                        0

                model =
                    if World.hand world == Management.Bare then
                        someone 0

                    else
                        Array.get 2 netters |> Maybe.withDefault Models.crayfish
            in
            [ put frame model { x = x, y = y, z = swimZ frame 0.36 x y + bob, heading = atan2 -hy hx + swing, size = 1.25 } ]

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
                clamp 45 90 (Array.foldl (+) 0 loop * 2 * pi / toFloat Frame.loopSteps / 0.5)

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
                        Frame.onLoop frame.pool stop.turn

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
                                Frame.onLoop frame.pool (from.turn + gap * s)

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

module View.Overlay exposing
    ( Config
    , Popup
    , Carrying(..)
    , carriedFrom
    , Shades
    , overlay
    , movedTo
    )

{-| 池の絵の上に重ねる透明な SVG：操作の受け取りと、数や印
-}

import Domain.Calendar as Calendar
import Domain.Pond as Pond exposing (Cell, Footing(..), Site, Tile, WaterCell)
import Domain.Skill exposing (Skill(..))
import Domain.Trap as Trap
import Domain.WaterDict as WaterDict
import Domain.Waterway as Waterway
import Domain.World as World exposing (World)
import Html exposing (Html)
import Json.Decode as Decode
import Svg exposing (Svg)
import Svg.Attributes as A
import Svg.Events as E
import View.Layer as Layer exposing (Layer)
import View.Scene.Creatures as Creatures
import View.Scene.Frame as Frame exposing (Stage, Frame, projectIn)
import View.Scene.Ground as Ground


type alias Popup =
    { cell : Cell, text : String, age : Float }


{-| 持ち上げて動かしているもの（つかんだマス）。その間は時間が止まる
-}
type Carrying
    = CarryTrap WaterCell
    | CarryFence WaterCell


{-| 動かしているものを、つかんだマス
-}
carriedFrom : Carrying -> WaterCell
carriedFrom carrying =
    case carrying of
        CarryTrap from ->
            from

        CarryFence from ->
            from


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


{-| 囲いを指の下へ動かせるなら、そのマス
-}
movedTo : Config msg -> World -> WaterCell -> Maybe (List WaterCell)
movedTo config world from =
    config.hover
        |> Maybe.andThen Pond.water
        |> Maybe.andThen (\to -> World.movedFence from to world |> Result.toMaybe)


{-| 水路から池へ入った数を池の口に、網で捕れた数を網の上に浮かべる
-}
tallies : Frame -> Float -> World -> List (Svg msg)
tallies frame dayProgress world =
    let
        ( x, y ) =
            projectIn frame.origin frame.stage ((Ground.canal Ground.Lakeside).x + 0.6) -4.4 1

        ( netX, netY ) =
            Creatures.canalSpot frame Waterway.netAt |> (\at -> projectIn frame.origin frame.stage (Ground.canal Ground.Lakeside).x at.y (at.z + 1))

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


{-| まだ一度も歩いていないうちは、自分の人物の上に操作を書く
-}
walkerNote : Frame -> World -> List (Svg msg)
walkerNote frame world =
    case world.walker of
        Just walker ->
            if walker.walked then
                []

            else
                let
                    ( gx, gy ) =
                        Ground.spotOf walker.at

                    ( x, y ) =
                        projectIn frame.origin frame.stage gx gy (frame.level + 1.7)

                    k =
                        frame.stage.label

                    wide =
                        142 * k
                in
                [ Svg.g [ A.class "walker-note" ]
                    [ Svg.rect [ A.x (f (x - wide / 2)), A.y (f (y - 20 * k)), A.width (f wide), A.height (f (19 * k)), A.rx (f (9.5 * k)) ] []
                    , Svg.text_ [ A.x (f x), A.y (f (y - 6.4 * k)), A.textAnchor "middle" ] [ Svg.text "WASD・矢印キーで歩く" ]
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
                    , A.rx (f (5 + 19 * k))
                    , A.ry (f ((5 + 19 * k) * 0.64))
                    , A.fill "none"
                    , A.stroke "#fff"
                    , A.strokeWidth (f (2 * (1 - k)))
                    , A.opacity (f (0.6 * (1 - k)))
                    , A.pointerEvents "none"
                    ]
                    []
                ]

            else
                []
    in
    List.concatMap ring [ 0, 300 ]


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
            ++ (if config.carrying /= Nothing || config.layer /= Nothing then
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

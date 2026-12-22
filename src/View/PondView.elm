module View.PondView exposing (Config, Popup, cellAtPoint, cellSize, crewRoute, dotCount, height, legend, legendDots, touchDragEvents, uncollected, unitFor, view, width)

{-| ため池の平面図（SVG）。立体の池（`View.PondScene`）と切り替えて使う。
WebGL が使えないときの代わりにもなる。
-}

import Array
import Dict
import Domain.Calendar as Calendar exposing (Season(..))
import Domain.Crayfish as Crayfish
import Domain.Management exposing (TrapKind(..))
import Domain.Natives as Natives exposing (Native(..))
import Domain.Pond as Pond exposing (Cell, Footing(..), Terrain(..), Tile, WaterCell)
import Domain.Trap as Trap exposing (Trap)
import Domain.WaterDict as WaterDict
import Domain.World as World exposing (World)
import Svg exposing (Svg)
import Svg.Attributes as A
import Svg.Events as E
import Json.Decode as Decode


cellSize : Float
cellSize =
    30


width : Float
width =
    toFloat Pond.cols * cellSize


height : Float
height =
    toFloat Pond.rows * cellSize


type alias Popup =
    { cell : Cell, text : String, age : Float }


type alias Config msg =
    { onClick : Cell -> msg
    , onHover : Maybe Cell -> msg
    , onPress : Cell -> msg -- マウスボタンを押した（罠のドラッグ開始）
    , onRelease : Cell -> msg -- マウスボタンを離した（罠のドロップ）
    , dragging : Maybe Cell -- ドラッグ中の罠があるマス
    , onTouchStart : Cell -> msg -- 罠のあるマスに指で触れた
    , onTouchMove : Float -> Float -> msg -- ドラッグ中に指が動いた（ページ上の座標）
    , onTouchEnd : Float -> Float -> msg -- 指を離した（ページ上の座標）
    , onTouchCancel : msg
    , hover : Maybe Cell -- ドラッグ中、移動先の候補になっているマス
    , popups : List Popup
    , dayProgress : Float -- 1日のうちどこまで進んだか（0〜1）。協力者の巡回の動きに使う
    }


view : Config msg -> World -> Svg msg
view config world =
    let
        dd =
            World.drawdownNow world

        day =
            Calendar.daysElapsed world.date

        season =
            Calendar.season world.date

        totals =
            World.crayfishTotals world

        adultUnit =
            unitFor 700 totals.active

        juvenileUnit =
            unitFor 500 totals.juveniles

        burrowUnit =
            unitFor 250 totals.burrowed

        tilesList =
            Pond.allTiles
    in
    Svg.svg
        ([ A.viewBox ("0 0 " ++ String.fromFloat width ++ " " ++ String.fromFloat (height + 26))
        , A.class
            (if config.dragging == Nothing then
                "pond-svg"

             else
                "pond-svg dragging"
            )
        , A.id "pond-svg"
        ]
            ++ touchDragEvents config
        )
        [ Svg.defs []
            [ Svg.radialGradient [ A.id "shine" ]
                [ Svg.stop [ A.offset "0%", A.stopColor "#ffffff", A.stopOpacity "0.25" ] []
                , Svg.stop [ A.offset "100%", A.stopColor "#ffffff", A.stopOpacity "0" ] []
                ]
            ]
        , Svg.g [] (List.map (groundTile season) tilesList)
        , Svg.g [] (List.map (waterTile dd) tilesList)
        , Svg.g [] (List.concatMap (decoration season) tilesList)
        , Svg.g [] (List.concatMap (plants world) tilesList)
        , Svg.g [] (List.filterMap (murk world dd) tilesList)
        , Svg.g [] (List.concatMap (burrows world burrowUnit) tilesList)
        , Svg.g [] (natives world dd day)
        , Svg.g [] (List.concatMap (crayfishDots world dd day adultUnit juvenileUnit) tilesList)
        , Svg.g [] (List.map (\( c, tr ) -> trap (dimIf (config.dragging == Just (Pond.cellOf c))) (uncollected config.dayProgress world c) ( c, tr )) (WaterDict.toList world.traps))
        , Svg.g [] (dragGhost config world dd)
        , Svg.g [] (volunteers world)
        , Svg.g [] (crewRounds config.dayProgress world)
        , Svg.g [] (List.filterMap (wariness world) tilesList)
        , seasonTint season
        , Svg.g [] (List.map (hitArea config world) tilesList)
        , Svg.g [] (List.map popup config.popups)
        , legend adultUnit juvenileUnit burrowUnit
        ]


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
    in
    case config.dragging of
        Just _ ->
            [ E.preventDefaultOn "touchmove" (point config.onTouchMove)
            , E.preventDefaultOn "touchend" (point config.onTouchEnd)
            , E.on "touchcancel" (Decode.succeed config.onTouchCancel)
            ]

        Nothing ->
            []


{-| 画面上の池の位置・大きさ（ページ座標）から、指の下のマスを求める
-}
cellAtPoint : { x : Float, y : Float, width : Float } -> ( Float, Float ) -> Maybe Cell
cellAtPoint rect ( px, py ) =
    let
        scale =
            rect.width / width

        col =
            floor ((px - rect.x) / scale / cellSize)

        row =
            floor ((py - rect.y) / scale / cellSize)
    in
    Pond.cellAt col row


unitFor : Float -> Float -> Int
unitFor maxDots count =
    max 1 (ceiling (count / maxDots))


{-| 0〜1の擬似乱数（描画位置の揺らぎ用）
-}
hash : Int -> Float
hash n =
    let
        x =
            sin (toFloat n * 12.9898 + 78.233) * 43758.5453
    in
    x - toFloat (floor x)


cellX : Tile -> Float
cellX t =
    toFloat t.x * cellSize


cellY : Tile -> Float
cellY t =
    toFloat t.y * cellSize


f : Float -> String
f =
    String.fromFloat



-- TERRAIN


groundTile : Season -> Tile -> Svg msg
groundTile season t =
    let
        fill =
            case t.terrain of
                Land ->
                    if t.y == Pond.rows - 1 then
                        "#b9a98a"

                    else
                        case season of
                            Autumn ->
                                "#b5b56a"

                            Winter ->
                                "#a9b08a"

                            _ ->
                                "#8fbf6a"

                Embankment ->
                    "#c7b47a"

                Water ->
                    "#7a5a3a"
    in
    Svg.rect
        [ A.x (f (cellX t))
        , A.y (f (cellY t))
        , A.width (f (cellSize + 0.6))
        , A.height (f (cellSize + 0.6))
        , A.fill fill
        ]
        []


depthColor : Float -> String
depthColor depth =
    let
        k =
            clamp 0 1 (depth / 1.6)

        mix a b =
            String.fromInt (round (a + (b - a) * k))
    in
    "rgb(" ++ mix 150 30 ++ "," ++ mix 205 100 ++ "," ++ mix 215 150 ++ ")"


waterTile : Float -> Tile -> Svg msg
waterTile dd t =
    if Pond.isWater t then
        let
            fill =
                case Pond.footing dd t of
                    Exposed ->
                        if t.baseDepth - dd > -0.3 then
                            "#6e5233"

                        else
                            "#8f7250"

                    Submerged d ->
                        depthColor d
        in
        Svg.rect
            [ A.x (f (cellX t))
            , A.y (f (cellY t))
            , A.width (f (cellSize + 0.6))
            , A.height (f (cellSize + 0.6))
            , A.fill fill
            ]
            []

    else
        Svg.text ""


decoration : Season -> Tile -> List (Svg msg)
decoration season t =
    case t.terrain of
        Land ->
            if t.y < Pond.rows - 2 && hash (t.seed * 3) < 0.5 then
                let
                    cx =
                        cellX t + 6 + 18 * hash (t.seed * 7)

                    cy =
                        cellY t + 6 + 18 * hash (t.seed * 11)

                    color =
                        case season of
                            Autumn ->
                                if hash t.seed < 0.5 then
                                    "#d9822b"

                                else
                                    "#c9a227"

                            Winter ->
                                "#6d7f5e"

                            _ ->
                                "#3f7d3a"
                in
                [ Svg.circle [ A.cx (f cx), A.cy (f cy), A.r (f (7 + 5 * hash t.seed)), A.fill color, A.opacity "0.9" ] [] ]

            else
                []

        Embankment ->
            [ Svg.line
                [ A.x1 (f (cellX t + 4))
                , A.y1 (f (cellY t + 22))
                , A.x2 (f (cellX t + 8))
                , A.y2 (f (cellY t + 16))
                , A.stroke "#7d9a4a"
                , A.strokeWidth "1.5"
                ]
                []
            ]
                ++ (if t.x == 12 then
                        -- 取水施設（斜樋）
                        [ Svg.rect [ A.x (f (cellX t + 9)), A.y (f (cellY t - 6)), A.width "12", A.height "20", A.fill "#8d8d8d", A.stroke "#555", A.rx "2" ] [] ]

                    else
                        []
                   )

        Water ->
            []


seasonTint : Season -> Svg msg
seasonTint season =
    case season of
        Winter ->
            Svg.rect [ A.x "0", A.y "0", A.width (f width), A.height (f height), A.fill "#e8f0ff", A.opacity "0.18", A.pointerEvents "none" ] []

        _ ->
            Svg.text ""



-- LIVING THINGS


{-| 池の中のマスならザリガニと水草の記録
-}
patchOf : World -> Tile -> Maybe World.Patch
patchOf world t =
    Maybe.map (\c -> World.patchAt c world) t.water


plants : World -> Tile -> List (Svg msg)
plants world t =
    case patchOf world t of
        Just p ->
            let
                n =
                    round (p.plant * 6)
            in
            List.range 1 n
                |> List.map
                    (\k ->
                        let
                            seed =
                                t.seed * 31 + k * 7
                        in
                        Svg.ellipse
                            [ A.cx (f (cellX t + 3 + 24 * hash seed))
                            , A.cy (f (cellY t + 3 + 24 * hash (seed + 1)))
                            , A.rx (f (3 + 3 * hash (seed + 2)))
                            , A.ry (f (2 + 2 * hash (seed + 3)))
                            , A.fill
                                (if modBy 2 k == 0 then
                                    "#3f8f3a"

                                 else
                                    "#64a84a"
                                )
                            , A.opacity "0.85"
                            ]
                            []
                    )

        Nothing ->
            []


crayfishDots : World -> Float -> Int -> Int -> Int -> Tile -> List (Svg msg)
crayfishDots world dd day adultUnit juvenileUnit t =
    case patchOf world t of
        Just p ->
            let
                c =
                    p.crayfish

                act =
                    Crayfish.activity (World.waterTemperature world)

                -- 活発な季節は日ごとに位置が変わる
                jitterDay =
                    if act > 0.3 then
                        day

                    else
                        0

                adults =
                    dotCount (t.seed * 101 + day) (Crayfish.active c) adultUnit

                juveniles =
                    dotCount (t.seed * 211 + day) (Crayfish.juveniles c) juvenileUnit

                place salt k =
                    ( cellX t + 3 + 24 * hash (t.seed * 997 + k * 13 + jitterDay * 7 + salt)
                    , cellY t + 3 + 24 * hash (t.seed * 991 + k * 17 + jitterDay * 5 + salt)
                    )

                adultDot k =
                    let
                        ( x, y ) =
                            place 0 k

                        angle =
                            360 * hash (t.seed + k * 3 + jitterDay)
                    in
                    Svg.g [ A.transform ("translate(" ++ f x ++ "," ++ f y ++ ") rotate(" ++ f angle ++ ")") ]
                        [ Svg.ellipse [ A.cx "0", A.cy "0", A.rx "3.4", A.ry "2", A.fill "#c62828", A.stroke "#6d1010", A.strokeWidth "0.5" ] []
                        , Svg.circle [ A.cx "3.6", A.cy "-1.4", A.r "1.1", A.fill "#c62828" ] []
                        , Svg.circle [ A.cx "3.6", A.cy "1.4", A.r "1.1", A.fill "#c62828" ] []
                        ]

                juvenileDot k =
                    let
                        ( x, y ) =
                            place 5 k
                    in
                    Svg.circle [ A.cx (f x), A.cy (f y), A.r "1.2", A.fill "#ef6c5a" ] []
            in
            List.map juvenileDot (List.range 1 juveniles)
                ++ List.map adultDot (List.range 1 adults)

        Nothing ->
            []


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


burrows : World -> Int -> Tile -> List (Svg msg)
burrows world unit t =
    case patchOf world t of
        Just p ->
            let
                n =
                    dotCount (t.seed * 7) (Crayfish.burrowed p.crayfish + Crayfish.brooding p.crayfish) unit
            in
            List.range 1 n
                |> List.map
                    (\k ->
                        Svg.circle
                            [ A.cx (f (cellX t + 4 + 22 * hash (t.seed * 3 + k * 19)))
                            , A.cy (f (cellY t + 4 + 22 * hash (t.seed * 5 + k * 23)))
                            , A.r "2.4"
                            , A.fill "#2e1f12"
                            , A.stroke "#b33"
                            , A.strokeWidth "0.8"
                            ]
                            []
                    )

        Nothing ->
            []


dimIf : Bool -> Float
dimIf b =
    if b then
        0.35

    else
        1


{-| ドラッグ中：マウスの下のマスに、罠の影と置けるかどうかの枠を描く
-}
dragGhost : Config msg -> World -> Float -> List (Svg msg)
dragGhost config world dd =
    case ( config.dragging |> Maybe.andThen Pond.water, config.hover ) of
        ( Just from, Just over ) ->
            if Pond.cellOf from == over then
                []

            else
                let
                    t =
                        Pond.tileAt over

                    target =
                        Pond.water over

                    ok =
                        case target of
                            Just wc ->
                                not (WaterDict.member wc world.traps)
                                    && Pond.footing dd (Pond.waterTile wc) /= Exposed

                            Nothing ->
                                False

                    frame =
                        Svg.rect
                            [ A.x (f (cellX t + 1))
                            , A.y (f (cellY t + 1))
                            , A.width (f (cellSize - 2))
                            , A.height (f (cellSize - 2))
                            , A.class
                                (if target == Nothing then
                                    "drop-remove"

                                 else if ok then
                                    "drop-ok"

                                 else
                                    "drop-ng"
                                )
                            ]
                            []

                    -- 陸の上：離すと撤去になることを知らせる
                    removeLabel =
                        if target == Nothing then
                            [ Svg.text_
                                [ A.x (f (cellX t + cellSize / 2))
                                , A.y (f (cellY t + 19))
                                , A.textAnchor "middle"
                                , A.class "drop-remove-label"
                                ]
                                [ Svg.text "撤去" ]
                            ]

                        else
                            []

                    ghost =
                        case ( target, WaterDict.get from world.traps ) of
                            ( Just wc, Just tr ) ->
                                if ok then
                                    [ trap 0.6 (uncollected config.dayProgress world wc) ( wc, tr ) ]

                                else
                                    []

                            _ ->
                                []
                in
                frame :: ghost ++ removeLabel

        _ ->
            []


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


trap : Float -> Float -> ( WaterCell, Trap ) -> Svg msg
trap opacity waiting ( c, tr ) =
    Pond.waterTile c
        |> (\t ->
                let
                    kind =
                        Trap.kind tr

                    color =
                        case kind of
                            CageTrap ->
                                "#f2c14e"

                            ContinuousTrap ->
                                "#e9eef2"

                    full =
                        Trap.isFull tr

                    body =
                        case kind of
                            ContinuousTrap ->
                                -- 明るい部屋（左、餌）と暗い部屋（右）。浮きは餌の効き
                                Svg.g [ A.transform ("translate(" ++ f (cellX t + 4) ++ "," ++ f (cellY t + 11) ++ ")") ]
                                    [ Svg.rect [ A.x "0", A.y "0", A.width "11", A.height "11", A.rx "2", A.fill color, A.stroke (edge "#455a64"), A.strokeWidth "1.2" ] []
                                    , Svg.rect [ A.x "11", A.y "0", A.width "11", A.height "11", A.rx "2", A.fill "#37474f", A.stroke (edge "#263238"), A.strokeWidth "1.2" ] []
                                    , Svg.path [ A.d "M9 3 L13 5.5 L9 8", A.fill "none", A.stroke "#90a4ae", A.strokeWidth "1" ] []
                                    , Svg.line [ A.x1 "5.5", A.y1 "0", A.x2 "5.5", A.y2 "-6", A.stroke "#fff", A.strokeWidth "1" ] []
                                    , Svg.circle [ A.cx "5.5", A.cy "-7", A.r "2", A.fill "#ff7043", A.fillOpacity (f (0.2 + 0.8 * Trap.bait tr)), A.stroke "#ff7043", A.strokeWidth "0.6" ] []
                                    ]

                            _ ->
                                Svg.g [ A.transform ("translate(" ++ f (cellX t + 8) ++ "," ++ f (cellY t + 9) ++ ")") ]
                                    [ Svg.rect [ A.x "0", A.y "0", A.width "14", A.height "11", A.rx "3", A.fill color, A.stroke (edge "#5a4300"), A.strokeWidth "1.2" ] []
                                    , Svg.line [ A.x1 "4.5", A.y1 "0", A.x2 "4.5", A.y2 "11", A.stroke "#5a4300", A.strokeWidth "0.8" ] []
                                    , Svg.line [ A.x1 "9.5", A.y1 "0", A.x2 "9.5", A.y2 "11", A.stroke "#5a4300", A.strokeWidth "0.8" ] []
                                    , Svg.line [ A.x1 "7", A.y1 "0", A.x2 "7", A.y2 "-6", A.stroke "#fff", A.strokeWidth "1" ] []

                                    -- 浮き：餌が古くなるほど色が抜ける
                                    , Svg.circle [ A.cx "7", A.cy "-7", A.r "2", A.fill "#ff7043", A.fillOpacity (f (0.2 + 0.8 * Trap.bait tr)), A.stroke "#ff7043", A.strokeWidth "0.6" ] []
                                    ]

                    edge normal =
                        if full then
                            "#e53935"

                        else
                            normal

                    n =
                        round (Trap.count tr + waiting)

                    badgeWidth =
                        toFloat (8 + 5 * String.length (String.fromInt n))

                    badge =
                        if n >= 1 then
                            [ Svg.g [ A.transform ("translate(" ++ f (cellX t + 24) ++ "," ++ f (cellY t + 6) ++ ")") ]
                                [ Svg.rect
                                    [ A.x (f (-badgeWidth / 2))
                                    , A.y "-6"
                                    , A.width (f badgeWidth)
                                    , A.height "11"
                                    , A.rx "5"
                                    , A.fill
                                        (if full then
                                            "#e53935"

                                         else
                                            "#fff"
                                        )
                                    , A.stroke "#5a4300"
                                    , A.strokeWidth "0.8"
                                    ]
                                    []
                                , Svg.text_
                                    [ A.x "0"
                                    , A.y "2.5"
                                    , A.textAnchor "middle"
                                    , A.fontSize "8"
                                    , A.fontWeight "bold"
                                    , A.fill
                                        (if full then
                                            "#fff"

                                         else
                                            "#b33"
                                        )
                                    ]
                                    [ Svg.text
                                        (String.fromInt n)
                                    ]
                                ]
                            ]

                        else
                            []
                in
                Svg.g [ A.opacity (f opacity), A.pointerEvents "none" ] (body :: badge)
           )


natives : World -> Float -> Int -> List (Svg msg)
natives world dd day =
    let
        wet =
            Pond.waterCells
                |> List.map Pond.waterTile
                |> List.filter (\t -> Pond.footing dd t /= Exposed)
                |> Array.fromList

        n =
            Array.length wet

        icon species unit maxIcons draw =
            let
                count =
                    min maxIcons (ceiling (Natives.get species world.natives / unit))

                salt =
                    case species of
                        Medaka ->
                            1

                        Funa ->
                            2

                        Loach ->
                            3

                        DivingBeetle ->
                            4

                        WaterScorpion ->
                            5

                        Dragonfly ->
                            6

                        Snail ->
                            7
            in
            if n == 0 then
                []

            else
                List.range 1 count
                    |> List.filterMap
                        (\k ->
                            Array.get (floor (hash (salt * 1000 + k * 37 + (day // 3)) * toFloat n)) wet
                                |> Maybe.map
                                    (\t ->
                                        draw
                                            (cellX t + 4 + 22 * hash (k * 3 + day))
                                            (cellY t + 4 + 22 * hash (k * 5 + day))
                                            (360 * hash (k + salt + day // 2))
                                    )
                        )

        fish color len x y angle =
            Svg.g [ A.transform ("translate(" ++ f x ++ "," ++ f y ++ ") rotate(" ++ f angle ++ ")") ]
                [ Svg.ellipse [ A.cx "0", A.cy "0", A.rx (f len), A.ry (f (len * 0.38)), A.fill color, A.opacity "0.9" ] []
                , Svg.polygon [ A.points (f -len ++ ",0 " ++ f (-len * 1.6) ++ "," ++ f (-len * 0.5) ++ " " ++ f (-len * 1.6) ++ "," ++ f (len * 0.5)), A.fill color ] []
                ]

        emoji size symbol x y _ =
            Svg.text_ [ A.x (f x), A.y (f y), A.fontSize (f size), A.textAnchor "middle" ] [ Svg.text symbol ]

        loach x y angle =
            Svg.g [ A.transform ("translate(" ++ f x ++ "," ++ f y ++ ") rotate(" ++ f angle ++ ")") ]
                [ Svg.path [ A.d "M -6 0 Q -3 -2 0 0 T 6 0", A.stroke "#8d6e4f", A.strokeWidth "2.2", A.fill "none", A.strokeLinecap "round" ] [] ]

        carp =
            List.range 1 world.carp
                |> List.filterMap
                    (\k ->
                        Array.get (floor (hash (9000 + k * 41 + day) * toFloat (max 1 n))) wet
                            |> Maybe.map (\t -> fish "#e08a3c" 9 (cellX t + 15) (cellY t + 15) (360 * hash (k + day)))
                    )
    in
    List.concat
        [ icon Snail 40 12 (emoji 9 "🐌")
        , icon Loach 15 12 loach
        , icon Funa 12 12 (fish "#7c8c6e" 6)
        , icon Medaka 25 20 (fish "#d8e6f0" 3)
        , icon Dragonfly 120 14 (\x y a -> fish "#6b8e23" 2.5 x y a)
        , icon WaterScorpion 4 10 (emoji 11 "🦗")
        , icon DivingBeetle 2 10 (emoji 11 "🪲")
        , carp
        ]


volunteers : World -> List (Svg msg)
volunteers world =
    List.range 0 (world.crew.volunteers - 1)
        |> List.map
            (\k ->
                Svg.text_
                    [ A.x (f (30 + toFloat k * min 42 (660 / toFloat (max 1 (world.crew.volunteers - 1)))))
                    , A.y (f (height - 6))
                    , A.fontSize "18"
                    , A.textAnchor "middle"
                    ]
                    [ Svg.text "🧑\u{200D}🌾" ]
            )



{-| 協力者の巡回：巡回する人影は1人だけ。前の日に最後に引き上げた罠から歩き出し、
その日に引き上げた罠を1日かけて順にたどる。日が変わっても、人影は前の日に着いた所から続けて歩くので途切れない。
協力者が多いほど1日に回る罠が多いので、人影の歩みが速くなる。
人影が罠に着いたところで、回収した数を浮かべる。動きは見た目だけ（引き上げは1日の終わりに済んでいる）
-}
crewRounds : Float -> World -> List (Svg msg)
crewRounds progress world =
    walk progress (crewRoute world)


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


{-| 罠の並び（先頭が出発点）を1日かけてたどる。2番目以降の罠に着いたとき回収した数を浮かべる
-}
walk : Float -> List ( WaterCell, Float ) -> List (Svg msg)
walk progress path =
    let
        points =
            List.map (\( c, got ) -> ( centerOf c, got )) path

        len =
            List.length points

        legs =
            max 1 (len - 1)

        at i =
            List.drop i points |> List.head |> Maybe.map Tuple.first |> Maybe.withDefault ( 0, 0 )

        t =
            clamp 0 (toFloat (len - 1)) (progress * toFloat legs)

        i0 =
            floor t

        frac =
            t - toFloat i0

        ( x0, y0 ) =
            at i0

        ( x1, y1 ) =
            at (min (len - 1) (i0 + 1))

        ( fx, fy ) =
            ( x0 + (x1 - x0) * frac + 12, y0 + (y1 - y0) * frac - 12 )

        figure =
            Svg.g [ A.class "crew-walker" ]
                [ Svg.circle [ A.cx (f fx), A.cy (f fy), A.r "12", A.fill "#fffbe8", A.opacity "0.85", A.stroke "#2e6b3a", A.strokeWidth "1.5" ] []
                , Svg.text_
                    [ A.x (f fx)
                    , A.y (f (fy + 6))
                    , A.fontSize "17"
                    , A.textAnchor "middle"
                    ]
                    [ Svg.text "🚶" ]
                ]

        gains =
            points
                |> List.indexedMap
                    (\i ( ( x, y ), got ) ->
                        let
                            since =
                                progress * toFloat legs - toFloat i
                        in
                        if i > 0 && got >= 0.5 && since >= 0 && since < 1.5 then
                            Just
                                (Svg.text_
                                    [ A.x (f x)
                                    , A.y (f (y - 18 - since * 8))
                                    , A.textAnchor "middle"
                                    , A.class "popup crew-gain"
                                    , A.opacity (f (clamp 0 1 (1.5 - since)))
                                    ]
                                    [ Svg.text ("+" ++ String.fromInt (round got)) ]
                                )

                        else
                            Nothing
                    )
                |> List.filterMap identity
    in
    if len == 0 then
        []

    else
        gains ++ [ figure ]


centerOf : WaterCell -> ( Float, Float )
centerOf c =
    let
        t =
            Pond.waterTile c
    in
    ( cellX t + cellSize / 2, cellY t + cellSize / 2 )



-- OVERLAYS


{-| 池全体の濁り：泥色の膜で水底（水草）が見えにくくなる。深い所ほど濃い
-}
murk : World -> Float -> Tile -> Maybe (Svg msg)
murk world dd t =
    case Pond.footing dd t of
        Submerged d ->
            if Pond.isWater t then
                Just
                    (Svg.rect
                        [ A.x (f (cellX t))
                        , A.y (f (cellY t))
                        , A.width (f (cellSize + 0.6))
                        , A.height (f (cellSize + 0.6))
                        , A.fill "#8c7a45"
                        , A.opacity (String.fromFloat (clamp 0 0.85 (World.turbidity world * (0.45 + 0.5 * d))))
                        , A.pointerEvents "none"
                        ]
                        []
                    )

            else
                Nothing

        Exposed ->
            Nothing



{-| 探したばかりのマス：水が濁り、ザリガニが隠れている
-}
wariness : World -> Tile -> Maybe (Svg msg)
wariness world t =
    let
        w =
            t.water |> Maybe.map (\c -> World.wariness c world) |> Maybe.withDefault 1
    in
    if w < 0.95 then
        Just
            (Svg.rect
                [ A.x (f (cellX t))
                , A.y (f (cellY t))
                , A.width (f cellSize)
                , A.height (f cellSize)
                , A.fill "#8a6a3a"
                , A.opacity (String.fromFloat (0.7 * (1 - w)))
                , A.pointerEvents "none"
                ]
                []
            )

    else
        Nothing


hitArea : Config msg -> World -> Tile -> Svg msg
hitArea config world t =
    let
        hasTrap =
            case t.water of
                Just wc ->
                    WaterDict.member wc world.traps

                Nothing ->
                    False
    in
    Svg.rect
        ([ A.x (f (cellX t))
        , A.y (f (cellY t))
        , A.width (f cellSize)
        , A.height (f cellSize)
        , A.fill "transparent"
        , A.class
            (if hasTrap then
                "hit has-trap"

             else if Pond.isWater t then
                "hit"

             else
                ""
            )
        , E.onClick (config.onClick t.cell)
        , E.onMouseDown (config.onPress t.cell)
        , E.onMouseUp (config.onRelease t.cell)
        ]
            ++ (if config.dragging /= Nothing then
                    -- マウスの位置は、罠をドラッグしているときだけ追う（移動先の枠を描くため）
                    [ E.onMouseOver (config.onHover (Just t.cell)) ]

                else
                    []
               )
            ++ (if hasTrap then
                    -- 罠に触れたらドラッグを始める。画面のスクロールと、後から来るマウスイベントを止める
                    [ E.preventDefaultOn "touchstart" (Decode.succeed ( config.onTouchStart t.cell, True )) ]

                else
                    []
               )
        )
        []


popup : Popup -> Svg msg
popup p =
    let
        t =
            Pond.tileAt p.cell
    in
    Svg.text_
        [ A.x (f (cellX t + 15))
        , A.y (f (cellY t - p.age * 0.02))
        , A.textAnchor "middle"
        , A.class "popup"
        , A.opacity (f (clamp 0 1 (1 - p.age / 1500)))
        ]
        [ Svg.text p.text ]


legend : Int -> Int -> Int -> Svg msg
legend adultUnit juvenileUnit burrowUnit =
    Svg.g [] [ legendDots adultUnit juvenileUnit burrowUnit, legendDepth ]


legendDots : Int -> Int -> Int -> Svg msg
legendDots adultUnit juvenileUnit burrowUnit =
    let
        y =
            height + 17

        unitText u =
            if u == 1 then
                "1匹"

            else
                String.fromInt u ++ "匹"
    in
    Svg.g [ A.class "legend" ]
        [ Svg.rect [ A.x "0", A.y (f height), A.width (f width), A.height "26", A.fill "#fbf8f1" ] []
        , Svg.ellipse [ A.cx "14", A.cy (f (y - 4)), A.rx "4", A.ry "2.4", A.fill "#c62828" ] []
        , Svg.text_ [ A.x "24", A.y (f y) ] [ Svg.text ("成体 = " ++ unitText adultUnit) ]
        , Svg.circle [ A.cx "134", A.cy (f (y - 4)), A.r "1.6", A.fill "#ef6c5a" ] []
        , Svg.text_ [ A.x "142", A.y (f y) ] [ Svg.text ("稚ザリ = " ++ unitText juvenileUnit) ]
        , Svg.circle [ A.cx "262", A.cy (f (y - 4)), A.r "2.6", A.fill "#2e1f12", A.stroke "#b33" ] []
        , Svg.text_ [ A.x "272", A.y (f y) ] [ Svg.text ("巣穴 = " ++ unitText burrowUnit) ]
        , Svg.rect [ A.x "380", A.y (f (y - 9)), A.width "10", A.height "8", A.rx "2", A.fill "#f2c14e", A.stroke "#5a4300" ] []
        , Svg.text_ [ A.x "396", A.y (f y) ] [ Svg.text "罠" ]
        , Svg.ellipse [ A.cx "432", A.cy (f (y - 4)), A.rx "4", A.ry "2.6", A.fill "#64a84a" ] []
        , Svg.text_ [ A.x "440", A.y (f y) ] [ Svg.text "水草" ]
        ]


legendDepth : Svg msg
legendDepth =
    let
        y =
            height + 17
    in
    Svg.g [ A.class "legend" ]
        [ Svg.text_ [ A.x "490", A.y (f y) ] [ Svg.text "浅" ]
        , Svg.rect [ A.x "506", A.y (f (y - 10)), A.width "14", A.height "10", A.fill (depthColor 0.1) ] []
        , Svg.rect [ A.x "520", A.y (f (y - 10)), A.width "14", A.height "10", A.fill (depthColor 0.8) ] []
        , Svg.rect [ A.x "534", A.y (f (y - 10)), A.width "14", A.height "10", A.fill (depthColor 1.6) ] []
        , Svg.text_ [ A.x "552", A.y (f y) ] [ Svg.text "深" ]
        , Svg.rect [ A.x "580", A.y (f (y - 10)), A.width "14", A.height "10", A.fill "#6e5233" ] []
        , Svg.text_ [ A.x "598", A.y (f y) ] [ Svg.text "干上がった池底" ]
        ]

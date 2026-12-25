module Main exposing (main)

{-| ため池よみがえり大作戦 〜アメリカザリガニ駆除シミュレーション〜
-}

import Browser
import Browser.Dom
import Browser.Events
import Dict
import Domain.Calendar as Calendar exposing (Season(..))
import Domain.Command exposing (Command(..))
import Domain.Crayfish as Crayfish
import Domain.Management as M exposing (Method(..), Tool(..), TrapKind(..), Usage(..))
import Domain.Water as Water
import Domain.Trap as Trap
import Domain.WaterDict as WaterDict
import Domain.Natives as Natives exposing (Native(..))
import Domain.Pond as Pond exposing (Cell, Footing(..), WaterCell)
import Domain.Progress as Progress exposing (Phase(..))
import Domain.Shop as Shop exposing (Goods(..), Plot(..), Ware(..))
import Domain.Story as Story exposing (Story(..))
import Domain.World as World exposing (World)
import Html exposing (Html, button, div, h1, h2, h3, p, span, text)
import Html.Attributes exposing (class, classList, style, title)
import Html.Events exposing (on, onClick)
import Json.Decode
import Task
import View.Charts as Charts
import View.PondScene as PondScene exposing (Carrying(..))
import View.Scene.Ground as Ground
import View.Scene.Palette as Palette
import WebGL.Texture


{-| ブラウザから受け取るもの
-}
type alias Flags =
    { seed : Int
    , webgl : Bool -- 立体で描けるか
    , width : Float -- 画面の大きさ
    , height : Float
    , pixelRatio : Float
    , calm : Bool -- 動きを減らす設定か（水面などを揺らし続けない）
    }


main : Program Flags Model Msg
main =
    Browser.element
        { init = init
        , update = update
        , view = view
        , subscriptions = subscriptions
        }



-- MODEL


type Screen
    = TitleScreen
    | Playing


{-| 池の見た目の準備。色と地面の画像を季節ごとに作る
-}
type Looks
    = Preparing
    | Ready SeasonLooks
    | Unavailable -- WebGL が使えない


type alias SeasonLooks =
    { spring : Palette.Look, summer : Palette.Look, autumn : Palette.Look, winter : Palette.Look }


{-| 1秒に進む日数
-}
daysPerSecond : Float
daysPerSecond =
    1


type alias LogEntry =
    { date : String, story : Story }


type alias Model =
    { world : World
    , flags : Flags
    , screen : Screen
    , accumulator : Float
    , dialog : List Story
    , log : List LogEntry
    , toast : Maybe { text : String, age : Float }
    , hover : Maybe Cell -- 動かしている・置こうとしているものの行き先
    , carrying : Maybe Carrying -- ドラッグで動かしている罠・囲いか、これから場所を選ぶ品物
    , peek : Maybe Ware -- 説明を見ている棚の品物
    , pondRect : Maybe { x : Float, y : Float, width : Float } -- タッチの座標からマスを求めるための池の位置
    , popups : List PondScene.Popup
    , looks : Looks
    , layout : Layout
    , stage : PondScene.Stage
    , details : Bool -- 「くわしい情報」を開いているか（開いている間は時間が止まる）
    , scenery : Float -- 眺めの時計（秒）。水面の揺れなどに使う
    }


init : Flags -> ( Model, Cmd Msg )
init flags =
    let
        ( layout, stage ) =
            arrange flags
    in
    ( { world = World.init flags.seed
      , flags = flags
      , screen = TitleScreen
      , accumulator = 0
      , dialog = []
      , log = []
      , toast = Nothing
      , hover = Nothing
      , carrying = Nothing
      , peek = Nothing
      , pondRect = Nothing
      , popups = []
      , looks =
            if flags.webgl then
                Preparing

            else
                Unavailable
      , layout = layout
      , stage = stage
      , details = False
      , scenery = 0
      }
    , if flags.webgl then
        loadLooks

      else
        Cmd.none
    )


{-| 画面の形に合わせたパネルの置き方
-}
type Layout
    = Wide -- 池を画面いっぱいに描き、上端と下端にパネルを重ねる
    | Low -- 高さの足りない横長（横向きのスマホなど）。パネルを1行ずつに絞る
    | Tall -- 縦長（スマホなど）。上に池、下にパネル


{-| 画面の大きさから、パネルの置き方と池の写し方を決める。
パネルの高さは docs/index.html の CSS（.wide・.low・.tall）と揃えること
-}
arrange : Flags -> ( Layout, PondScene.Stage )
arrange screen =
    let
        on layout height top bottom =
            ( layout
            , PondScene.stage { width = screen.width, height = height, top = top, bottom = bottom, pixelRatio = screen.pixelRatio }
            )
    in
    if screen.width < 0.95 * screen.height || screen.width < 700 then
        on Tall (tallPondHeight screen) 62 8

    else if screen.height < 600 then
        on Low screen.height 44 52

    else
        on Wide screen.height 150 122


tallPondHeight : Flags -> Float
tallPondHeight screen =
    min (0.56 * screen.height) screen.width


loadLooks : Cmd Msg
loadLooks =
    let
        look season =
            Palette.load (Ground.image season) season
    in
    Task.attempt GotLooks (Task.map4 SeasonLooks (look Spring) (look Summer) (look Autumn) (look Winter))



-- UPDATE


type Msg
    = StartGame
    | GotLooks (Result WebGL.Texture.Error SeasonLooks)
    | Frame Float
    | ClickCell Cell
    | HoverCell (Maybe Cell)
    | PressCell Cell
    | DropOnCell Cell
    | DropOutside
    | CancelDrag
    | TouchStartCell Cell
    | GotPondRect (Result Browser.Dom.Error Browser.Dom.Element)
    | TouchMoveTo Float Float
    | TouchEndAt Float Float
    | Issue Command
    | PeekWare (Maybe Ware)
    | PressWare Ware
    | CancelPlacing
    | CloseDialog
    | ShowDetails Bool
    | Resized Int Int
    | Restart


update : Msg -> Model -> ( Model, Cmd Msg )
update msg model =
    case msg of
        StartGame ->
            ( receive [ Welcome ] { model | screen = Playing }, Cmd.none )

        Resized width height ->
            let
                flags =
                    model.flags

                resized =
                    { flags | width = toFloat width, height = toFloat height }

                ( layout, stage ) =
                    arrange resized
            in
            ( { model | flags = resized, layout = layout, stage = stage, carrying = Nothing }, Cmd.none )

        ShowDetails open ->
            ( { model | details = open, carrying = Nothing }, Cmd.none )

        Frame dt ->
            ( { model | scenery = model.scenery + min 100 dt / 1000 } |> age dt |> advance dt, Cmd.none )

        GotLooks result ->
            ( { model
                | looks =
                    case result of
                        Ok looks ->
                            Ready looks

                        Err _ ->
                            Unavailable
              }
            , Cmd.none
            )

        HoverCell cell ->
            ( { model | hover = cell }, Cmd.none )

        ClickCell cell ->
            click cell { model | peek = Nothing }

        PressCell cell ->
            -- 罠や囲いのあるマスで押したら、ドラッグを始める（そのまま離せば普通のクリック）
            case ( model.carrying, Pond.water cell ) of
                ( Nothing, Just c ) ->
                    if WaterDict.member c model.world.traps then
                        ( { model | carrying = Just (CarryTrap c), hover = Just cell }, Cmd.none )

                    else if World.fenceAt c model.world /= Nothing then
                        ( { model | carrying = Just (CarryFence c), hover = Just cell }, Cmd.none )

                    else
                        ( model, Cmd.none )

                _ ->
                    ( model, Cmd.none )

        DropOnCell cell ->
            let
                released =
                    { model | carrying = Nothing }
            in
            case ( model.carrying, Pond.water cell ) of
                ( Just (CarryTrap from), Just to ) ->
                    if from == to then
                        -- 同じマスで離した：クリックとして扱う（click イベントが続いて届く）
                        ( released, Cmd.none )

                    else
                        ( command (MoveTrap from to) Nothing released, Cmd.none )

                ( Just (CarryTrap from), Nothing ) ->
                    -- 陸に出した：撤去
                    ( command (RemoveTrap from) Nothing released, Cmd.none )

                ( Just (CarryFence from), Just to ) ->
                    if from == to then
                        ( released, Cmd.none )

                    else
                        ( command (MoveFence from to) Nothing released, Cmd.none )

                ( Just (CarryFence _), Nothing ) ->
                    ( { released | toast = Just { text = M.refusalText M.NotShallow, age = 0 } }, Cmd.none )

                _ ->
                    ( model, Cmd.none )

        DropOutside ->
            -- 池の絵の外で離した：罠は撤去、囲いは元の場所のまま
            case model.carrying of
                Just (CarryTrap from) ->
                    ( command (RemoveTrap from) Nothing { model | carrying = Nothing }, Cmd.none )

                Just (CarryFence _) ->
                    ( { model | carrying = Nothing }, Cmd.none )

                _ ->
                    ( model, Cmd.none )

        CancelDrag ->
            ( { model | carrying = Nothing }, Cmd.none )

        TouchStartCell cell ->
            -- 指で罠や囲いに触れた：ドラッグを始め、指の座標をマスに直すために池の位置を測る
            let
                ( m, _ ) =
                    update (PressCell cell) model
            in
            ( { m | hover = Just cell }, Task.attempt GotPondRect (Browser.Dom.getElement "pond-svg") )

        GotPondRect result ->
            case result of
                Ok el ->
                    ( { model | pondRect = Just { x = el.element.x, y = el.element.y, width = el.element.width } }, Cmd.none )

                Err _ ->
                    ( model, Cmd.none )

        TouchMoveTo px py ->
            ( { model | hover = touchedCell model ( px, py ) }, Cmd.none )

        TouchEndAt px py ->
            let
                lifted =
                    case model.carrying of
                        Just (CarryTrap from) ->
                            Just from

                        Just (CarryFence from) ->
                            Just from

                        _ ->
                            Nothing
            in
            case ( lifted, touchedCell model ( px, py ) ) of
                ( Just from, Just cell ) ->
                    if Pond.cellOf from == cell then
                        -- 指を動かさずに離した：タップ（クリックと同じ）
                        update (ClickCell cell) { model | carrying = Nothing }

                    else
                        update (DropOnCell cell) model

                ( Just from, Nothing ) ->
                    if model.pondRect == Nothing then
                        -- 池の位置をまだ測れていない（すばやいタップ）：タップとして扱う
                        update (ClickCell (Pond.cellOf from)) { model | carrying = Nothing }

                    else
                        -- 池の外で離した
                        update DropOutside model

                _ ->
                    ( { model | carrying = Nothing }, Cmd.none )

        Issue cmd ->
            ( command cmd Nothing model, Cmd.none )

        PeekWare ware ->
            ( { model | peek = ware }, Cmd.none )

        PressWare ware ->
            -- 説明を見てから、もう一度押すと買う（マウスでは、重ねただけで説明が出る）
            if model.peek /= Just ware then
                ( { model | peek = Just ware, carrying = Nothing }, Cmd.none )

            else
                case ( ware, World.obstacle ware model.world ) of
                    ( _, Just refusal ) ->
                        ( { model | toast = Just { text = M.refusalText refusal, age = 0 } }, Cmd.none )

                    ( Goods goods, Nothing ) ->
                        ( command (Buy goods) Nothing { model | carrying = Nothing }, Cmd.none )

                    ( Plot plot, Nothing ) ->
                        ( { model | carrying = Just (CarryNew plot), hover = Nothing, peek = Nothing, toast = Nothing }, Cmd.none )

        CancelPlacing ->
            ( { model | carrying = Nothing }, Cmd.none )

        CloseDialog ->
            ( { model | dialog = List.drop 1 model.dialog, accumulator = 0 }, Cmd.none )

        Restart ->
            let
                ( fresh, _ ) =
                    let
                        flags =
                            model.flags
                    in
                    init { flags | seed = flags.seed + 1 }
            in
            ( receive [ Welcome ] { fresh | screen = Playing, looks = model.looks }, Cmd.none )


{-| 池を押したとき。場所を選んでいる品物があれば、そこに使う。なければ「探る」。罠のあるマスなら引き上げる
-}
click : Cell -> Model -> ( Model, Cmd Msg )
click cell model =
    case ( model.carrying, Pond.water cell ) of
        ( Just (CarryNew plot), Just c ) ->
            let
                laid =
                    command (Lay plot c) Nothing model
            in
            -- 使えない場所なら、そのまま選び直せる
            if List.length laid.world.bought > List.length model.world.bought then
                ( { laid | carrying = Nothing }, Cmd.none )

            else
                ( laid, Cmd.none )

        ( Just (CarryNew _), Nothing ) ->
            ( { model | toast = Just { text = M.refusalText M.NotShallow, age = 0 } }, Cmd.none )

        ( _, Nothing ) ->
            ( { model | toast = Just { text = "池の中を選んでください", age = 0 } }, Cmd.none )

        ( _, Just c ) ->
            if WaterDict.member c model.world.traps then
                ( command (HaulTrap c) (Just c) model, Cmd.none )

            else if World.fenceAt c model.world /= Nothing then
                ( { model | toast = Just { text = "水草の囲いです。ドラッグで動かせます", age = 0 } }, Cmd.none )

            else
                ( command (Gather c) (Just c) model, Cmd.none )


command : Command -> Maybe WaterCell -> Model -> Model
command cmd popupCell model =
    case World.apply cmd model.world of
        Ok ( world, stories ) ->
            let
                -- 巡回の人影がまだ着いていない罠を自分で引き上げたら、協力者が回収した分も自分の回収として見せる
                early =
                    case cmd of
                        HaulTrap c ->
                            PondScene.uncollected model.accumulator model.world c

                        RemoveTrap c ->
                            PondScene.uncollected model.accumulator model.world c

                        _ ->
                            0

                gained =
                    World.totalCaught world - World.totalCaught model.world + early

                missText cell =
                    case cmd of
                        HaulTrap _ ->
                            "空っぽ…"

                        _ ->
                            if World.wariness cell model.world < 0.6 then
                                "警戒して隠れた…"

                            else
                                "逃げられた…"

                popups =
                    case ( cmd, popupCell ) of
                        ( _, Just cell ) ->
                            { cell = Pond.cellOf cell
                            , text =
                                if gained >= 0.5 then
                                    "+" ++ String.fromInt (round gained) ++ "匹"

                                else
                                    missText cell
                            , age = 0
                            }
                                :: model.popups

                        ( _, Nothing ) ->
                            model.popups

                toast =
                    case cmd of
                        DecideKaibori False ->
                            Just { text = "🚰 今年の池干しは見送りました", age = 0 }

                        Buy goods ->
                            Just { text = purchaseToast (Goods goods) gained world, age = 0 }

                        Lay plot _ ->
                            Just { text = purchaseToast (Plot plot) gained world, age = 0 }

                        MoveFence _ _ ->
                            Just { text = "囲いを動かしました", age = 0 }

                        PlaceSpare ->
                            Just { text = "手元の罠を置きました（" ++ String.fromInt (World.spareTraps world) ++ "個残り）", age = 0 }

                        PlaceTrap c ->
                            Just
                                { text =
                                    (WaterDict.get c world.traps |> Maybe.map (Trap.kind >> M.trapLabel) |> Maybe.withDefault "罠")
                                        ++ "を置きました："
                                        ++ sitingAt c model.world
                                , age = 0
                                }

                        MoveTrap _ c ->
                            Just { text = "罠を動かしました：" ++ sitingAt c model.world, age = 0 }

                        RemoveTrap _ ->
                            Just
                                { text =
                                    if gained >= 0.5 then
                                        "罠を撤去し、中の " ++ String.fromInt (round gained) ++ " 匹を回収しました"

                                    else
                                        "罠を撤去しました"
                                , age = 0
                                }

                        _ ->
                            model.toast
            in
            receive stories { model | world = world, popups = popups, toast = toast }

        Err refusal ->
            { model | toast = Just { text = M.refusalText refusal, age = 0 } }


{-| 品物を買ったときの知らせ
-}
purchaseToast : Ware -> Float -> World -> String
purchaseToast ware gained world =
    let
        count =
            World.boughtCount ware world

        news =
            case ware of
                Plot Fence ->
                    "ネットで囲いました。中の水草は食べられません"

                Plot Planting ->
                    "水草を植えました"

                Goods goods ->
                    case goods of
                        Sharpen ->
                            M.handLabel world.gatherer.hand ++ "が Lv." ++ String.fromInt world.gatherer.level ++ " になりました"

                        Net ->
                            "たも網に持ちかえました。池をクリックすると、たも網ですくいます"

                        Shovel ->
                            "シャベルを手に入れました。巣穴のあるマスをクリックすると、先に掘ります"

                        MoreTraps ->
                            "かご罠が増えました（置いた罠 "
                                ++ String.fromInt (WaterDict.size world.traps)
                                ++ "個"
                                ++ (if World.spareTraps world > 0 then
                                        "・手元 " ++ String.fromInt (World.spareTraps world) ++ "個"

                                    else
                                        ""
                                   )
                                ++ "）"

                        Conversion ->
                            "いちばん捕れているかご罠を、連続捕獲装置に改造しました（" ++ String.fromInt world.owned.continuous ++ "個）"

                        GearUp u ->
                            M.upgradeLabel u ++ "を " ++ String.fromInt (M.upgradeLevel u world.gear) ++ "段目にしました"

                        Meeting ->
                            "観察会を開き、協力者が " ++ String.fromInt world.crew.volunteers ++ "人になりました"

                        FishingDerby ->
                            "釣り大会で " ++ String.fromInt (round gained) ++ " 匹釣れました"

                        Carp ->
                            "コイを3匹放流しました（池のコイ " ++ String.fromInt world.carp ++ "匹）"

                        Sign ->
                            "看板を立てました（" ++ String.fromInt count ++ "枚）。回復からの応援が ＋" ++ String.fromInt (round (100 * Shop.signBonus * toFloat count)) ++ "% です"

                        Tub ->
                            "池のそばに容器を置きました（" ++ String.fromInt count ++ "つ）"

                        Bank ->
                            "岸をなだらかにしました（" ++ String.fromInt count ++ "か所）"

                        Levee ->
                            "奥の浅場に低い堤を築きました"
    in
    Shop.icon ware ++ " " ++ news


receive : List Story -> Model -> Model
receive stories model =
    let
        date =
            Calendar.format model.world.date
    in
    { model
        | dialog = model.dialog ++ List.filter Story.isImportant stories
        , log = List.take 40 (List.map (LogEntry date) (List.reverse stories) ++ model.log)
    }


age : Float -> Model -> Model
age dt model =
    { model
        | popups =
            model.popups
                |> List.map (\p -> { p | age = p.age + dt })
                |> List.filter (\p -> p.age < 1500)
        , toast =
            model.toast
                |> Maybe.map (\t -> { t | age = t.age + dt })
                |> Maybe.andThen
                    (\t ->
                        if t.age > 3500 then
                            Nothing

                        else
                            Just t
                    )
    }


{-| 時間が流れているか。罠や囲いを持ち上げている間・場所を選んでいる間も止める。ドラッグ中に解説が割り込むと、
手を離したときに罠を池の外へ出した（撤去した）ことになってしまうため
-}
running : Model -> Bool
running model =
    model.screen == Playing && currentLook model /= Nothing && not model.details && model.carrying == Nothing && List.isEmpty model.dialog && model.world.plan == Nothing


advance : Float -> Model -> Model
advance dt model =
    if running model then
        let
            -- 1コマで進むのは最大0.25日。タブを離れていた間の時間はまとめて進めない
            progress =
                model.accumulator + min 250 dt / 1000 * daysPerSecond
        in
        if progress >= 1 then
            let
                ( world, stories ) =
                    World.step model.world
            in
            receive stories { model | world = world, accumulator = progress - 1 }

        else
            { model | accumulator = progress }

    else
        model



-- SUBSCRIPTIONS


subscriptions : Model -> Sub Msg
subscriptions model =
    Sub.batch
        [ if running model || lively model || not (List.isEmpty model.popups) || model.toast /= Nothing then
            Browser.Events.onAnimationFrameDelta Frame

          else
            Sub.none
        , Browser.Events.onResize Resized
        , case model.carrying of
            Nothing ->
                Sub.none

            Just (CarryNew _) ->
                Sub.none

            Just _ ->
                -- 池の外で離したらドラッグをやめる
                Browser.Events.onMouseUp (Json.Decode.succeed DropOutside)
        ]



{-| 知らせを読んでいる間も水面を揺らす。「視差効果を減らす」設定のときは揺らさない
-}
lively : Model -> Bool
lively model =
    model.screen == Playing && currentLook model /= Nothing && not model.flags.calm



-- VIEW


view : Model -> Html Msg
view model =
    case model.screen of
        TitleScreen ->
            titleScreen

        Playing ->
            div [ class ("game " ++ layoutClass model.layout) ]
                [ div
                    [ class "stage"
                    , style "height"
                        (if model.layout == Tall then
                            String.fromFloat (tallPondHeight model.flags) ++ "px"

                         else
                            "100%"
                        )
                    ]
                    [ pond model, placingView model, toastView model ]
                , div [ class "top" ]
                    [ statusPanel model.world
                    , crayfishPanel model.world
                    , latestLog model
                    ]
                , toolbar model
                , detailsView model
                , planView model
                , dialogView model
                ]


layoutClass : Layout -> String
layoutClass layout =
    case layout of
        Wide ->
            "wide"

        Low ->
            "low"

        Tall ->
            "tall"


{-| くわしい情報：回復の目標、全期間のグラフ、できごとの履歴。読んでいる間は時間が止まる
-}
detailsView : Model -> Html Msg
detailsView model =
    if model.details then
        div [ class "overlay" ]
            [ div [ class "dialog details" ]
                [ div [ class "details-head" ]
                    [ h2 [] [ text "📊 くわしい情報" ]
                    , span [ class "hint" ] [ text "開いている間は時間が止まります" ]
                    , button [ class "start", onClick (ShowDetails False) ] [ text "池にもどる" ]
                    ]
                , div [ class "more" ]
                    [ goalsPanel model.world
                    , chartsPanel model.world
                    , logView model
                    ]
                ]
            ]

    else
        text ""


pond : Model -> Html Msg
pond model =
    let
        config =
            { onClick = ClickCell
            , onHover = HoverCell
            , onPress = PressCell
            , onRelease = DropOnCell
            , carrying = model.carrying
            , onTouchStart = TouchStartCell
            , onTouchMove = TouchMoveTo
            , onTouchEnd = TouchEndAt
            , onTouchCancel = CancelDrag
            , hover = model.hover
            , popups = model.popups
            , dayProgress = model.accumulator
            }
    in
    case ( currentLook model, model.looks ) of
        ( Just look, _ ) ->
            PondScene.view { look = look, time = model.scenery, stage = model.stage } config model.world

        ( Nothing, Unavailable ) ->
            div [ class "pond-note" ] [ text "この池は WebGL で描いています。お使いの環境では WebGL が使えないため、表示できません。別のブラウザか、ブラウザの「ハードウェア アクセラレーション」を有効にしてお試しください。" ]

        ( Nothing, _ ) ->
            div [ class "pond-note" ] [ text "池を準備しています…" ]


{-| いまの季節の見た目
-}
currentLook : Model -> Maybe Palette.Look
currentLook model =
    case model.looks of
        Ready looks ->
            Just
                (case Calendar.season model.world.date of
                    Spring ->
                        looks.spring

                    Summer ->
                        looks.summer

                    Autumn ->
                        looks.autumn

                    Winter ->
                        looks.winter
                )

        _ ->
            Nothing


titleScreen : Html Msg
titleScreen =
    div [ class "title-screen" ]
        [ div [ class "title-card" ]
            [ div [ class "title-icon" ] [ text "🦞🏞️🌿" ]
            , h1 [] [ text "ため池よみがえり大作戦" ]
            , p [ class "subtitle" ] [ text "アメリカザリガニ駆除シミュレーション" ]
            , p []
                [ text "里山のため池で、特定外来生物アメリカザリガニが大繁殖しています。水草は食べ尽くされ、メダカやゲンゴロウ、トンボのヤゴが姿を消しつつあります。" ]
            , p []
                [ text "地域の仲間と力を合わせてザリガニを減らし、ため池の生きものを取り戻しましょう。はじめは手づかみだけ。捕まえるほど地域の「応援」が集まり、網や罠、水草を守る囲いなどをそろえられます。池が回復するほど、毎日の応援も増えていきます。" ]
            , div [ class "howto" ]
                [ div [] [ text "🖱️ 池をクリックしてザリガニを捕まえる" ]
                , div [] [ text "💛 集まった「応援」で、画面の下の棚から品物を選ぶ" ]
                , div [] [ text "🌿 池が回復するほど、毎日集まる応援が増える" ]
                , div [] [ text "📈 画面の上のパネルと「くわしい情報」で生きものの増減を確認" ]
                , div [] [ text "🏁 生態系の回復、または根絶でクリア" ]
                ]
            , button [ class "start", onClick StartGame ] [ text "はじめる" ]
            ]
        ]


{-| 日付・水温・水位・透明度・駆除段階
-}
statusPanel : World -> Html Msg
statusPanel w =
    let
        temperature =
            World.waterTemperature w

        act =
            Crayfish.activity temperature

        activityText =
            if act > 0.8 then
                "活発"

            else if act > 0.3 then
                "やや鈍い"

            else
                "ほぼ休眠"

        phase =
            World.currentPhase w
    in
    div [ class "panel status" ]
        [ div [ class "stat date" ] [ text ("📅 " ++ Calendar.format w.date ++ "（" ++ Calendar.seasonLabel (Calendar.season w.date) ++ "）") ]
        , div [ class "stat", title "表層水温。ザリガニの活性を左右します" ]
            [ text ("🌡️ 水温 " ++ String.fromInt (round temperature) ++ "℃（ザリガニは" ++ activityText ++ "）") ]
        , div [ class "stat" ] [ text ("💧 " ++ Water.label w.water) ]
        , div [ class "stat", title "水の透明度。ザリガニやコイが泥をかき回すと濁り、水草が戻ると澄みます。濁ると光が届かず水草が育ちにくくなります" ]
            [ text ("🔍 透明度 " ++ String.fromInt (round (World.transparency w)) ++ "cm（" ++ clarityText (World.transparency w) ++ "）") ]
        , div [ class ("phase phase-" ++ phaseClass phase), title (Progress.phaseDescription phase) ]
            [ text ("駆除段階: " ++ Progress.phaseLabel phase) ]
        ]


clarityText : Float -> String
clarityText cm =
    if cm < 30 then
        "泥色"

    else if cm < 60 then
        "濁っている"

    else if cm < 100 then
        "やや澄んでいる"

    else
        "底まで見える"


phaseClass : Phase -> String
phaseClass phase =
    case phase of
        HighDensity ->
            "high"

        Declining ->
            "declining"

        LowDensity ->
            "low"

        Eradicated ->
            "eradicated"


touchedCell : Model -> ( Float, Float ) -> Maybe Cell
touchedCell model point =
    model.pondRect |> Maybe.andThen (\rect -> PondScene.cellAtPoint model.stage model.world rect point)


toastView : Model -> Html Msg
toastView model =
    case model.toast of
        Just t ->
            div [ class "toast" ] [ text t.text ]

        Nothing ->
            text ""



-- TOOLBAR


toolbar : Model -> Html Msg
toolbar model =
    let
        w =
            model.world

        caught =
            World.totalCaught w

        crew =
            w.crew

        -- チャージ制のもの：●●○ と次の1回分までの進み具合
        usageView method extra =
            case M.usage method of
                Charged charged ->
                    let
                        c =
                            M.chargeOf charged crew

                        maxStock =
                            (M.chargeSpec charged).max
                    in
                    span [ class "charge" ]
                        [ span [ class "pips" ] [ text (String.repeat c.stock "●" ++ String.repeat (maxStock - c.stock) "○") ]
                        , if c.stock < maxStock then
                            div [ class "bar charge-bar" ] [ div [ class "fill", style "width" (pct c.progress) ] [] ]

                          else
                            text ""
                        ]

                _ ->
                    span [ class "tool-cost" ] [ text extra ]

        isEmpty method =
            case M.usage method of
                Charged charged ->
                    (M.chargeOf charged crew).stock == 0

                _ ->
                    False

        g =
            w.gatherer

        -- 状態を示すチップ（押すものではない）。チャージ制のものは ●●○ を添える
        chip icon name method extra =
            div
                [ classList [ ( "tool", True ), ( "chip", True ), ( "empty", isEmpty method ) ]
                , title (M.methodDescription method)
                ]
                [ span [ class "tool-icon" ] [ text icon ]
                , span [ class "tool-name" ] [ text name ]
                , usageView method extra
                ]

        -- 探る道具：手に持っているもの（素手 → たも網）
        handChip =
            chip (M.handIcon g.hand) (M.handLabel g.hand ++ " Lv." ++ String.fromInt g.level) (Catch (M.handTool g.hand)) "クリックで探る"

        spadeChip =
            if g.spade then
                chip "⛏️" "シャベル" (Catch Spade) ""

            else
                text ""

        trapChip =
            if w.owned.cage + w.owned.continuous == 0 then
                text ""

            else
                chip "🪤"
                    ("罠 " ++ String.fromInt (WaterDict.size w.traps) ++ "個")
                    (SetTrap CageTrap)
                    (if w.owned.continuous > 0 then
                        "うち連続 " ++ String.fromInt w.owned.continuous

                     else
                        "ドラッグで動かす"
                    )
    in
    div [ class "toolbar" ]
        [ supportView w
        , div [ class "tools" ]
            [ handChip
            , spadeChip
            , trapChip
            ]
        , div [ class "crew" ]
            [ span [ title "協力者が多いほど、罠の巡回で1日に引き上げられる罠が増え、釣り大会や巣穴掘りの準備も速くなります" ]
                [ text ("👥 協力者 " ++ String.fromInt crew.volunteers ++ "人") ]
            , roundsView w
            ]
        , PondScene.legend w
        , button [ class "details-button", onClick (ShowDetails True) ] [ text "📊 くわしい情報" ]
        , shelfView model
        , wareCard model
        ]


{-| 手元の応援と、池の回復の度合い（毎日の応援のもと）
-}
supportView : World -> Html Msg
supportView w =
    div [ class "support", title "ザリガニを1匹捕まえると応援が1つ集まります。水草・在来の生きもの・水の澄み具合が戻るほど、毎日集まる応援も増えます" ]
        [ div [ class "support-row" ]
            [ span [ class "support-total" ] [ text "💛 応援 ", span [ class "num" ] [ text (String.fromInt (floor w.support)) ] ]
            , span [ class "support-daily" ] [ text ("毎日 ＋" ++ oneDecimal (World.dailySupport w)) ]
            ]
        , div [ class "support-recovery" ]
            [ text ("🌿 池の回復 " ++ int (100 * World.recovery w) ++ "%") ]
        , div [ class "bar" ] [ div [ class "fill", style "width" (pct (World.recovery w)) ] [] ]
        ]


oneDecimal : Float -> String
oneDecimal x =
    String.fromFloat (toFloat (round (x * 10)) / 10)


{-| 棚：いま買える品物。時間は止まらない。まだ使えない次の方法も、いちばん右に予告する
-}
shelfView : Model -> Html Msg
shelfView model =
    let
        w =
            model.world

        spare =
            World.spareTraps w

        -- 手元に置ききれない罠があれば、押すと空いている良い場所に置く
        spareItem =
            if spare > 0 then
                button [ class "ware spare", onClick (Issue PlaceSpare), title "手元に残っている罠を、空いている良い場所に1個置きます。置いた罠はドラッグで動かせます" ]
                    [ span [ class "ware-icon" ] [ text "🪤" ]
                    , span [ class "ware-name" ] [ text ("手元の罠 " ++ String.fromInt spare ++ "個") ]
                    , span [ class "ware-price" ] [ text "押して置く" ]
                    ]

            else
                text ""

        item ware =
            let
                price =
                    World.priceOf ware w

                blocked =
                    World.obstacle ware w /= Nothing
            in
            button
                [ classList
                    [ ( "ware", True )
                    , ( kindClass ware, True )
                    , ( "blocked", blocked )
                    , ( "peeked", model.peek == Just ware )
                    ]
                , onClick (PressWare ware)
                , onMouse "pointerenter" (PeekWare (Just ware))
                , onMouse "pointerleave" (PeekWare Nothing)
                ]
                [ span [ class "ware-icon" ] [ text (Shop.icon ware) ]
                , span [ class "ware-name" ] [ text (Shop.label ware) ]
                , span [ class "ware-price" ] [ text ("💛 " ++ int price) ]
                , div [ class "ware-progress", style "width" (pct (w.support / price)) ] []
                ]

        teaser =
            case M.nextLocked (World.totalCaught w) of
                Just method ->
                    div [ class "ware locked" ]
                        [ span [ class "ware-icon" ] [ text "🔒" ]
                        , span [ class "ware-name" ] [ text
                                (case method of
                                    Catch Spade ->
                                        Shop.label (Goods Shovel)

                                    _ ->
                                        M.methodLabel method
                                )
                            ]
                        , span [ class "ware-price" ] [ text ("あと" ++ String.fromInt (ceiling (toFloat (M.unlockAt method) - World.totalCaught w)) ++ "匹") ]
                        ]

                Nothing ->
                    text ""
    in
    div [ class "shelf" ] (spareItem :: List.map item (World.shelf w) ++ [ teaser ])


{-| マウスのときだけ受け取る（指で触れたときは、押したときの処理だけにする）
-}
onMouse : String -> Msg -> Html.Attribute Msg
onMouse event msg =
    on event
        (Json.Decode.field "pointerType" Json.Decode.string
            |> Json.Decode.andThen
                (\kind ->
                    if kind == "mouse" then
                        Json.Decode.succeed msg

                    else
                        Json.Decode.fail "マウスではない"
                )
        )


kindClass : Ware -> String
kindClass ware =
    case Shop.kind ware of
        Shop.Hunting ->
            "kind-tool"

        Shop.Trapping ->
            "kind-trap"

        Shop.People ->
            "kind-crew"

        Shop.Recovery ->
            "kind-recovery"


{-| 説明を見ている品物：効き目と、実際の保全での根拠
-}
wareCard : Model -> Html Msg
wareCard model =
    case model.peek of
        Just ware ->
            let
                w =
                    model.world

                count =
                    World.boughtCount ware w

                owned =
                    case ( ware, Shop.limit ware ) of
                        ( _, Just most ) ->
                            String.fromInt count ++ " / " ++ String.fromInt most

                        ( Goods Sharpen, _ ) ->
                            "いま Lv." ++ String.fromInt w.gatherer.level

                        ( Goods (GearUp u), _ ) ->
                            "いま " ++ String.fromInt (M.upgradeLevel u w.gear) ++ "段（" ++ String.fromInt M.upgradeMax ++ "段まで）"

                        ( Goods MoreTraps, _ ) ->
                            "いま " ++ String.fromInt (w.owned.cage + w.owned.continuous) ++ "個"

                        ( Goods Conversion, _ ) ->
                            "いま " ++ String.fromInt w.owned.continuous ++ "個"

                        ( Goods Meeting, _ ) ->
                            "いま " ++ String.fromInt w.crew.volunteers ++ "人"

                        ( Goods Carp, _ ) ->
                            "いま " ++ String.fromInt w.carp ++ "匹"

                        _ ->
                            ""
            in
            if List.member ware (World.shelf w) then
                div [ class "ware-card", class (kindClass ware) ]
                    [ div [ class "ware-card-head" ]
                        [ span [ class "ware-card-name" ] [ text (Shop.icon ware ++ " " ++ Shop.label ware) ]
                        , span [ class "ware-card-owned" ] [ text owned ]
                        ]
                    , p [] [ text (Shop.description ware) ]
                    , case Shop.evidence ware of
                        Just why ->
                            p [ class "ware-evidence" ] [ text ("📖 " ++ why) ]

                        Nothing ->
                            text ""
                    , p [ class "ware-action" ]
                        [ text
                            (case World.obstacle ware w of
                                Just refusal ->
                                    M.refusalText refusal

                                Nothing ->
                                    "押すと、応援 " ++ int (World.priceOf ware w) ++ " で" ++ buyVerb ware
                            )
                        ]
                    ]

            else
                text ""

        Nothing ->
            text ""


buyVerb : Ware -> String
buyVerb ware =
    case ware of
        Plot _ ->
            "場所を選びます"

        Goods FishingDerby ->
            "開きます"

        Goods Meeting ->
            "開きます"

        Goods Carp ->
            "放流します"

        _ ->
            "そろえます"


{-| 囲い・植え付けの場所を選んでいる間の案内。時間は止まっている
-}
placingView : Model -> Html Msg
placingView model =
    case model.carrying of
        Just (CarryNew plot) ->
            div [ class "placing" ]
                [ text
                    (Shop.icon (Plot plot)
                        ++ (case plot of
                                Fence ->
                                    " 囲う所を選んでください（明るい浅場）"

                                Planting ->
                                    " 植える所を選んでください（明るい浅場）"
                           )
                    )
                , button [ onClick CancelPlacing ] [ text "やめる" ]
                ]

        _ ->
            text ""


{-| 協力者の巡回：1日に引き上げられる罠の数と、1周にかかる日数。
1周が3日を超えると、餌が切れたり罠がいっぱいになったりして効きが落ちる
-}
roundsView : World -> Html Msg
roundsView w =
    if M.unlocked (World.totalCaught w) (SetTrap CageTrap) then
        let
            perDay =
                String.fromFloat (toFloat (round (M.roundsPerDay w.crew * 10)) / 10)
        in
        case World.loopDays w of
            Just days ->
                let
                    slow =
                        days > 3
                in
                span
                    [ classList [ ( "rounds", True ), ( "slow", slow ) ]
                    , title
                        ("協力者が池のまわりを時計回りに巡回し、1日に" ++ perDay ++ "個の罠を引き上げます。"
                            ++ (if slow then
                                    "罠が多くて回りきれません。1周が3日を超えると、餌が切れたり罠がいっぱいになったりします。協力者を増やすか、罠をクリックして自分でも引き上げましょう"

                                else
                                    "1周が3日以内なら、罠はよく働きます"
                               )
                        )
                    ]
                    [ text
                        ("🚶 巡回 1周"
                            ++ String.fromFloat (toFloat (round (days * 10)) / 10)
                            ++ "日"
                            ++ (if slow then
                                    " ⚠"

                                else
                                    ""
                               )
                        )
                    ]

            Nothing ->
                span [ class "rounds", title "協力者が池のまわりを巡回して、置いた罠を順番に引き上げます" ]
                    [ text ("🚶 巡回 1日" ++ perDay ++ "個") ]

    else
        text ""


pct : Float -> String
pct ratio =
    String.fromFloat (100 * clamp 0 1 ratio) ++ "%"



-- PANELS


{-| 常に見えるところに置く、最新のザリガニの状況。上から次の3つのまとまり。

1.  いまの数：成体（と密度）・稚ザリ・当初比、見出しの横に先週からの増減
2.  推移と内訳：最近半年の積み上げグラフと、抱卵メス・成体・稚ザリごとの凡例
3.  駆除の実績：累計捕獲数、罠1個1日あたりの捕獲（罠を使ったとき）、手段ごとの内訳

-}
crayfishPanel : World -> Html Msg
crayfishPanel w =
    let
        t =
            World.crayfishTotals w

        today =
            Calendar.daysElapsed w.date

        -- 1週間以上前の記録のうち、いちばん新しいもの
        weekAgo =
            w.history |> List.filter (\s -> s.day <= today - 7) |> List.head

        trend =
            case weekAgo of
                Just s ->
                    let
                        diff =
                            round t.adults - round (Crayfish.adultsTotal s.crayfish)
                    in
                    if diff > 0 then
                        span [ class "trend up" ] [ text ("先週から ▲" ++ String.fromInt diff) ]

                    else if diff < 0 then
                        span [ class "trend down" ] [ text ("先週から ▼" ++ String.fromInt -diff) ]

                    else
                        span [ class "trend" ] [ text "先週から ±0" ]

                Nothing ->
                    text ""

        kpi label value =
            div [ class "kpi" ] [ span [ class "kpi-label" ] [ text label ], span [ class "num" ] [ text value ] ]

        c =
            w.caught

        area =
            toFloat Pond.waterTileCount * Pond.cellArea

        density =
            String.fromFloat (toFloat (round (t.adults / area * 100)) / 100) ++ "匹/m²"

        kpiWithNote label value note =
            div [ class "kpi" ]
                [ span [ class "kpi-label" ] [ text label ]
                , span [ class "num" ] [ text value ]
                , span [ class "kpi-note" ] [ text note ]
                ]

        -- 罠を使ったことがあるときだけ出す
        cpue =
            w.cpue |> Maybe.map (\v -> String.fromFloat (toFloat (round (v * 10)) / 10) ++ "匹")

        -- 捕ったことのある手段だけ並べる
        byMethod =
            [ ( "手", c.hands ), ( "網", c.net ), ( "釣り", c.fishing ), ( "罠", c.traps ), ( "掘り", c.dig ), ( "池干し", c.kaibori ) ]
                |> List.filter (\( _, n ) -> n >= 0.5)
                |> List.map (\( name, n ) -> name ++ " " ++ int n)
    in
    div [ class "panel crayfish" ]
        [ div [ class "panel-head" ] [ h3 [] [ text "🦞 ザリガニの状況" ], trend ]

        -- 1. いまの数
        , div [ class "summary" ]
            [ kpiWithNote "成体" (int t.adults) density
            , kpi "稚ザリ" (int t.juveniles)
            , kpi "当初比" (String.fromInt (round (100 * t.adults / max 1 w.initialAdults)) ++ "%")
            ]

        -- 2. 推移と内訳
        , crayfishChart "最近半年の推移" 36 (List.take 26 w.history) w

        -- 3. 駆除の実績
        , div [ class "panel-foot" ]
            [ span [ class "section-label" ] [ text "駆除の実績" ]
            , span [] [ text "累計 ", span [ class "num" ] [ text (int (World.totalCaught w) ++ "匹") ] ]
            , if List.isEmpty byMethod then
                text ""

              else
                span [ class "catch-breakdown" ] [ text ("（" ++ String.join "・" byMethod ++ "）") ]
            , case cpue of
                Just v ->
                    span [] [ text "罠1個1日 ", span [ class "num" ] [ text v ] ]

                Nothing ->
                    text ""
            ]
        ]


{-| 区分の色（稚ザリは大きいほど濃い）
-}
classColor : Crayfish.Class -> String
classColor cl =
    case cl of
        Crayfish.Young Crayfish.Small ->
            "#f7c6bd"

        Crayfish.Young Crayfish.Medium ->
            "#f0a093"

        Crayfish.Young Crayfish.Large ->
            "#e07a6b"

        Crayfish.Adult Crayfish.Smaller Crayfish.InBurrow ->
            "#bca89e"

        Crayfish.Adult Crayfish.Smaller Crayfish.Active ->
            "#d9604f"

        Crayfish.Adult Crayfish.Larger Crayfish.InBurrow ->
            "#8d6e63"

        Crayfish.Adult Crayfish.Larger Crayfish.Active ->
            "#c62828"

        Crayfish.Brooding Crayfish.Eggs ->
            "#9c6bc0"

        Crayfish.Brooding Crayfish.Hatchlings ->
            "#6a2c91"


{-| ザリガニの内訳の積み上げ折れ線グラフ（下から稚ザリ小・中・大、小さな成体（巣穴・活動中）、大きな成体（巣穴・活動中）、抱卵メス（卵・子））と凡例
-}
crayfishChart : String -> Float -> List World.Snapshot -> World -> Html Msg
crayfishChart caption height history w =
    let
        snaps =
            List.map .crayfish (List.reverse history)

        now =
            World.crayfishCensus w

        layers =
            List.map
                (\cl -> { color = classColor cl, values = List.map (Crayfish.get cl) snaps })
                Crayfish.allClasses

        -- 凡例は「抱卵メス・成体・稚ザリ」の3つにまとめ、グラフの積み上げと同じく上から並べる
        groups =
            [ ( "抱卵メス", [ Crayfish.Brooding Crayfish.Hatchlings, Crayfish.Brooding Crayfish.Eggs ] )
            , ( "大きな成体", [ Crayfish.Adult Crayfish.Larger Crayfish.Active, Crayfish.Adult Crayfish.Larger Crayfish.InBurrow ] )
            , ( "小さな成体", [ Crayfish.Adult Crayfish.Smaller Crayfish.Active, Crayfish.Adult Crayfish.Smaller Crayfish.InBurrow ] )
            , ( "稚ザリ", [ Crayfish.Young Crayfish.Large, Crayfish.Young Crayfish.Medium, Crayfish.Young Crayfish.Small ] )
            ]

        legendItem cl =
            span [ class "legend-item" ]
                [ span [ class "swatch", style "background" (classColor cl) ] []
                , text (shortLabel cl ++ " ")
                , span [ class "num" ] [ text (int (Crayfish.get cl now)) ]
                ]

        legendGroup ( name, classes ) =
            div [ class "legend-group" ]
                [ span [ class "legend-name" ] [ text name ]
                , span [ class "num legend-total" ] [ text (int (List.sum (List.map (\cl -> Crayfish.get cl now) classes))) ]
                , span [ class "legend-items" ] (List.map legendItem classes)
                ]
    in
    div [ class "crayfish-chart" ]
        [ span [ class "section-label" ] [ text caption ]
        , div [ style "height" (String.fromFloat height ++ "px") ]
            [ Charts.stacked { w = 240, h = height, label = "ザリガニの内訳" } (List.map (\l -> { color = l.color, values = l.values }) layers) ]
        , div [ class "chart-legend" ] (List.map legendGroup groups)
        ]


{-| 凡例の中の短い名前（まとまりの名前と組み合わせて読む）
-}
shortLabel : Crayfish.Class -> String
shortLabel cl =
    case cl of
        Crayfish.Young Crayfish.Small ->
            "小"

        Crayfish.Young Crayfish.Medium ->
            "中"

        Crayfish.Young Crayfish.Large ->
            "大"

        Crayfish.Adult _ Crayfish.Active ->
            "活動中"

        Crayfish.Adult _ Crayfish.InBurrow ->
            "巣穴"

        Crayfish.Brooding Crayfish.Eggs ->
            "卵"

        Crayfish.Brooding Crayfish.Hatchlings ->
            "子"


int : Float -> String
int x =
    String.fromInt (round x)


goalsPanel : World -> Html Msg
goalsPanel w =
    let
        goals =
            World.goals w

        goalRow g =
            div [ classList [ ( "goal", True ), ( "met", g.current >= g.target ) ] ]
                [ div [ class "row" ]
                    [ span []
                        [ text
                            ((if g.current >= g.target then
                                "✅ "

                              else
                                "⬜ "
                             )
                                ++ g.label
                            )
                        ]
                    , span [ class "num" ] [ text (int g.current ++ " / " ++ int g.target ++ g.unit) ]
                    ]
                , div [ class "bar" ] [ div [ class "fill", style "width" (pct (g.current / g.target)) ] [] ]
                ]
    in
    div [ class "panel" ]
        [ h3 [] [ text "🏁 生態系回復の目標" ]
        , div [] (List.map goalRow goals)
        , p [ class "hint" ] [ text "すべて達成すると、この池はよみがえります。ザリガニの根絶でもクリア" ]
        ]


chartsPanel : World -> Html Msg
chartsPanel w =
    let
        history =
            List.reverse w.history

        series label color pick current =
            div [ class "series" ]
                [ div [ class "series-label" ] [ span [] [ text label ], span [ class "num" ] [ text current ] ]
                , Charts.sparkline { color = color, w = 200, h = 30, label = label } (List.map pick history)
                ]

        t =
            World.crayfishTotals w

        native n color =
            series (Natives.label n) color (\s -> Natives.get n s.natives) (int (Natives.get n w.natives))
    in
    div [ class "panel" ]
        [ h3 [] [ text "📈 生きものの推移（週ごと）" ]
        , div [ class "series" ]
            [ div [ class "series-label" ] [ span [] [ text "ザリガニ（積み上げ）" ], span [ class "num" ] [ text (int t.total) ] ]
            , crayfishChart "これまでの全期間" 60 w.history w
            ]
        , series "水草の被度" "#3f8f3a" (\s -> s.plantCover * 100) (int (World.plantCover w * 100) ++ "%")
        , series "透明度" "#4a90b8" .transparency (int (World.transparency w) ++ "cm")
        , native Medaka "#2a6f97"
        , native Funa "#2a6f97"
        , native Loach "#2a6f97"
        , native DivingBeetle "#2a6f97"
        , native WaterScorpion "#2a6f97"
        , native Dragonfly "#2a6f97"
        , native Snail "#2a6f97"
        , series "コイ" "#b26a1e" (\s -> toFloat s.carp) (String.fromInt w.carp)
        ]


{-| そのマスに置いた罠への入りやすさ
-}
sitingAt : WaterCell -> World -> String
sitingAt c w =
    let
        t =
            Pond.waterTile c
    in
    case Pond.footing (World.drawdownNow w) t of
        Submerged d ->
            sitingText (Trap.siting { shore = t.shore, depth = d })

        Exposed ->
            "干上がっている"


{-| 罠の置き場所の良し悪し（岸辺のかご罠を基準の1とした倍率）
-}
sitingText : Float -> String
sitingText s =
    if s >= 1 then
        "◎ よく入る（岸際）"

    else if s >= 0.5 then
        "○ まあまあ（沖の浅場）"

    else if s >= 0.3 then
        "△ 入りにくい（沖の中深）"

    else
        "× ほとんど入らない（沖の深場）"


{-| 最近のできごと（全履歴は「くわしい情報」の `logView`）
-}
latestLog : Model -> Html Msg
latestLog model =
    div [ class "panel latest" ]
        [ h3 [] [ text "📜 さいきんのできごと" ]
        , logEntries (List.take 3 model.log)
        ]


logEntries : List LogEntry -> Html Msg
logEntries entries =
    div [ class "log-entries" ]
        (List.map
            (\e ->
                div [ class "log-entry" ]
                    [ span [ class "log-date" ] [ text e.date ]
                    , text (Story.icon e.story ++ " " ++ Story.title e.story)
                    ]
            )
            entries
        )


logView : Model -> Html Msg
logView model =
    div [ class "panel log" ]
        [ h3 [] [ text "📜 できごと（すべて）" ]
        , logEntries model.log
        ]


{-| 季節の節目で決めること（決めるまで時間は止まる）
-}
planView : Model -> Html Msg
planView model =
    case ( model.world.plan, model.dialog ) of
        ( Just World.KaiboriPlan, [] ) ->
            div [ class "overlay" ]
                [ div [ class "dialog plan" ]
                    [ h2 [] [ text "🚰 この冬、池干しをしますか？" ]
                    , p []
                        [ text ("10月中旬になり、田んぼに水を使わない時期が来ました。" ++ "池干し（かいぼり）は、もともとはため池の底にたまった泥を出して、貯められる水の量を保つための管理作業です。ふだんより多くの人手が要ります。" ++ "池の水を抜いて干すと、浅場のザリガニは干上がり、残った水たまりでまとめて捕れます。コイも回収されます。") ]
                    , p []
                        [ text "ただし巣穴に潜った個体は残ります。干し上がった日に、置いてある罠はすべて引き上げられます。池干しは1シーズンに1回だけで、見送ると次の秋まで待つことになります。" ]
                    , div [ class "dialog-buttons" ]
                        [ button [ class "start", onClick (Issue (DecideKaibori True)) ] [ text "池干しをする（すぐ水を抜き始める）" ]
                        , button [ onClick (Issue (DecideKaibori False)) ] [ text "今年は見送る" ]
                        ]
                    ]
                ]

        _ ->
            text ""


{-| 1年のふりかえりの表：年のはじめと終わりを並べる
-}
yearTable : Story.YearReview -> Html Msg
yearTable r =
    let
        row label unit f =
            Html.tr []
                [ Html.th [] [ text label ]
                , Html.td [] [ text (String.fromInt (f r.start) ++ unit) ]
                , Html.td [] [ text "→" ]
                , Html.td [] [ text (String.fromInt (f r.end) ++ unit) ]
                ]

        caughtLine =
            "この1年の捕獲："
                ++ String.fromInt r.caught
                ++ "匹"
                ++ (if List.isEmpty r.byMethod then
                        ""

                    else
                        "（" ++ String.join "・" (List.map (\( name, n ) -> name ++ " " ++ String.fromInt n) r.byMethod) ++ "）"
                   )
                ++ (case r.caughtLastYear of
                        Just last ->
                            "　前の年 " ++ String.fromInt last ++ "匹"

                        Nothing ->
                            ""
                   )
    in
    div [ class "year-review" ]
        [ Html.table []
            [ Html.thead [] [ Html.tr [] [ Html.th [] [], Html.th [] [ text "年のはじめ" ], Html.th [] [], Html.th [] [ text "年の終わり" ] ] ]
            , Html.tbody []
                [ row "成体" "匹" .adults
                , row "稚ザリ" "匹" .juveniles
                , row "水草" "%" .plantCover
                , row "透明度" "cm" .transparency
                , row "協力者" "人" .volunteers
                , row "罠" "個" .traps
                ]
            ]
        , p [ class "year-caught" ] [ text caughtLine ]
        ]


dialogView : Model -> Html Msg
dialogView model =
    case model.dialog of
        story :: _ ->
            let
                paragraphs =
                    String.split "\n\n" (Story.body story)
                        |> List.map (\para -> p [] (List.intersperse (Html.br [] []) (List.map text (String.split "\n" para))))

                final =
                    case story of
                        YearEnded r ->
                            if r.year == 5 then
                                [ finalEvaluation model.world ]

                            else
                                []

                        _ ->
                            []

                restart =
                    case story of
                        YearEnded r ->
                            r.year == 5

                        EradicationAchieved ->
                            True

                        EcosystemRecovered ->
                            True

                        _ ->
                            False
            in
            div [ class "overlay" ]
                [ div [ class "dialog" ]
                    ([ div [ class "dialog-icon" ] [ text (Story.icon story) ]
                     , h2 [] [ text (Story.title story) ]
                     ]
                        ++ (case story of
                                YearEnded r ->
                                    [ yearTable r ]

                                _ ->
                                    []
                           )
                        ++ paragraphs
                        ++ final
                        ++ [ div [ class "dialog-buttons" ]
                                ([ button [ class "start", onClick CloseDialog ] [ text "続ける" ] ]
                                    ++ (if restart then
                                            [ button [ class "secondary-button", onClick Restart ] [ text "最初からやり直す" ] ]

                                        else
                                            []
                                       )
                                )
                           ]
                    )
                ]

        [] ->
            text ""


finalEvaluation : World -> Html Msg
finalEvaluation w =
    let
        goals =
            World.goals w

        met =
            List.length (List.filter (\g -> g.current >= g.target) goals)

        phase =
            World.currentPhase w

        stars =
            case phase of
                Eradicated ->
                    3

                LowDensity ->
                    if met >= 4 then
                        3

                    else
                        2

                Declining ->
                    1

                HighDensity ->
                    0

        message =
            case stars of
                3 ->
                    "すばらしい！ため池はよみがえりました。"

                2 ->
                    "ザリガニを低密度に抑えられています。この調子で続けましょう。"

                1 ->
                    "ザリガニは減ってきましたが、まだ回復には届きません。稚ザリ対策や池干しを組み合わせてみましょう。"

                _ ->
                    "ザリガニの勢いは衰えていません。繁殖力の高さを上回る捕獲が必要です。"
    in
    div [ class "evaluation" ]
        [ div [ class "stars" ] [ text (String.repeat stars "★" ++ String.repeat (3 - stars) "☆") ]
        , p [] [ text ("5年間の活動お疲れさまでした。" ++ message) ]
        , p [] [ text ("駆除段階: " ++ Progress.phaseLabel phase ++ " ／ 回復目標 " ++ String.fromInt met ++ "/" ++ String.fromInt (List.length goals) ++ " 達成") ]
        , p [ class "hint" ] [ text "「続ける」でこのまま遊び続けることもできます。" ]
        ]

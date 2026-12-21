module Main exposing (main)

{-| ため池よみがえり大作戦 〜アメリカザリガニ駆除シミュレーション〜
-}

import Browser
import Browser.Dom
import Browser.Events
import Dict
import Domain.Calendar as Calendar
import Domain.Crayfish as Crayfish
import Domain.Management as M exposing (Command(..), Method(..), Tool(..), TrapKind(..), Usage(..))
import Domain.Water as Water
import Domain.Trap as Trap
import Domain.WaterDict as WaterDict
import Domain.Natives as Natives exposing (Native(..))
import Domain.Pond as Pond exposing (Cell, Footing(..), WaterCell)
import Domain.Progress as Progress exposing (Phase(..))
import Domain.Story as Story exposing (Story(..))
import Domain.World as World exposing (World)
import Html exposing (Html, a, button, div, h1, h2, h3, p, span, text)
import Html.Attributes exposing (class, classList, disabled, href, id, style, title)
import Html.Events exposing (onClick)
import Json.Decode
import Task
import View.Charts as Charts
import View.PondView as PondView


main : Program Int Model Msg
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


type Speed
    = Paused
    | Slow
    | Normal
    | Fast


daysPerSecond : Speed -> Float
daysPerSecond speed =
    case speed of
        Paused ->
            0

        Slow ->
            1

        Normal ->
            3

        Fast ->
            8


{-| クリックしたマスに何をするか
-}
type Mode
    = Catching Tool
    | Trapping -- 罠を置く・引き上げる
    | Upgrading -- かご罠を連続捕獲装置に改造する


type alias LogEntry =
    { date : String, story : Story }


type alias Model =
    { world : World
    , seed : Int
    , screen : Screen
    , speed : Speed
    , mode : Mode
    , accumulator : Float
    , dialog : List Story
    , log : List LogEntry
    , toast : Maybe { text : String, age : Float }
    , hover : Maybe Cell -- ドラッグ中の罠の移動先
    , dragging : Maybe WaterCell -- ドラッグで動かしている罠
    , pondRect : Maybe { x : Float, y : Float, width : Float } -- タッチの座標からマスを求めるための池の位置
    , popups : List PondView.Popup
    , shopOpen : Bool -- お店を開いている（開いている間は時間が止まる）
    , shopMilestone : Maybe Int -- 累計捕獲数の節目に達して、お店が自動で開いたとき
    , shopSince : Float -- 前にお店を閉じたときの累計捕獲数（それより後に入荷した品物に NEW を付ける）
    }


init : Int -> ( Model, Cmd Msg )
init seed =
    ( { world = World.init seed
      , seed = seed
      , screen = TitleScreen
      , speed = Slow
      , mode = Catching Hands
      , accumulator = 0
      , dialog = []
      , log = []
      , toast = Nothing
      , hover = Nothing
      , dragging = Nothing
      , pondRect = Nothing
      , popups = []
      , shopOpen = False
      , shopMilestone = Nothing
      , shopSince = 0
      }
    , Cmd.none
    )



-- UPDATE


type Msg
    = StartGame
    | Frame Float
    | SetSpeed Speed
    | SelectMode Mode
    | ClickCell Cell
    | HoverCell (Maybe Cell)
    | PressCell Cell
    | DropOnCell Cell
    | DropOutside
    | CancelDrag
    | TouchStartCell Cell
    | GotPondRect (Result Browser.Dom.Error Browser.Dom.Element)
    | NoOp
    | TouchMoveTo Float Float
    | TouchEndAt Float Float
    | Issue Command
    | CloseDialog
    | Restart
    | OpenShop
    | CloseShop


update : Msg -> Model -> ( Model, Cmd Msg )
update msg model =
    update_ msg model
        |> Tuple.mapFirst (reachMilestone model)


{-| 累計捕獲数が節目を越えたら、お店を開く（ローグライクの報酬選択のように、そこで次の一手を選ぶ）
-}
reachMilestone : Model -> Model -> Model
reachMilestone before after =
    if after.screen /= Playing then
        after

    else
        case M.milestoneCrossed (World.totalCaught before.world) (World.totalCaught after.world) of
            Just m ->
                { after | shopOpen = True, shopMilestone = Just m }

            Nothing ->
                after


update_ : Msg -> Model -> ( Model, Cmd Msg )
update_ msg model =
    case msg of
        StartGame ->
            -- タイトル画面でスクロールした位置が残らないよう、先頭に戻す
            ( receive [ Welcome ] { model | screen = Playing }, Task.perform (\_ -> NoOp) (Browser.Dom.setViewport 0 0) )

        NoOp ->
            ( model, Cmd.none )

        Frame dt ->
            ( model |> age dt |> advance dt, Cmd.none )

        SetSpeed speed ->
            ( { model | speed = speed, accumulator = 0 }, Cmd.none )

        SelectMode mode ->
            ( { model | mode = mode }, Cmd.none )

        HoverCell cell ->
            ( { model | hover = cell }, Cmd.none )

        ClickCell cell ->
            case ( model.mode, Pond.water cell ) of
                ( _, Nothing ) ->
                    ( { model | toast = Just { text = "池の中を選んでください", age = 0 } }, Cmd.none )

                ( Catching tool, Just c ) ->
                    if model.speed == Paused then
                        ( { model | toast = Just { text = "⏸ 一時停止中は捕獲できません（▶で時間を進めてください）", age = 0 } }, Cmd.none )

                    else
                        ( command (CatchAt tool c) (Just c) model, Cmd.none )

                ( Trapping, Just c ) ->
                    if WaterDict.member c model.world.traps then
                        ( whileRunning (command (HaulTrap c) (Just c)) model, Cmd.none )

                    else
                        ( command (PlaceTrap c) Nothing model, Cmd.none )

                ( Upgrading, Just c ) ->
                    case WaterDict.get c model.world.traps |> Maybe.map Trap.kind of
                        Just CageTrap ->
                            ( command (UpgradeTrap c) (Just c) model, Cmd.none )

                        Just ContinuousTrap ->
                            ( whileRunning (command (HaulTrap c) (Just c)) model, Cmd.none )

                        Nothing ->
                            ( { model | toast = Just { text = "⚙️ 改造するかご罠をクリックしてください", age = 0 } }, Cmd.none )

        PressCell cell ->
            -- 罠のあるマスで押したら、ドラッグを始める（そのまま離せば普通のクリック）
            case Pond.water cell of
                Just c ->
                    if WaterDict.member c model.world.traps then
                        ( { model | dragging = Just c, hover = Just cell }, Cmd.none )

                    else
                        ( model, Cmd.none )

                Nothing ->
                    ( model, Cmd.none )

        DropOnCell cell ->
            case model.dragging of
                Just from ->
                    if Pond.cellOf from == cell then
                        -- 同じマスで離した：クリックとして扱う（click イベントが続いて届く）
                        ( { model | dragging = Nothing }, Cmd.none )

                    else
                        case Pond.water cell of
                            Just to ->
                                ( command (MoveTrap from to) Nothing { model | dragging = Nothing }, Cmd.none )

                            Nothing ->
                                -- 陸に出した：撤去
                                ( removeTrap from { model | dragging = Nothing }, Cmd.none )

                Nothing ->
                    ( model, Cmd.none )

        DropOutside ->
            -- 池の絵の外で離した：撤去
            case model.dragging of
                Just from ->
                    ( removeTrap from { model | dragging = Nothing }, Cmd.none )

                Nothing ->
                    ( model, Cmd.none )

        CancelDrag ->
            ( { model | dragging = Nothing }, Cmd.none )

        TouchStartCell cell ->
            -- 指で罠に触れた：ドラッグを始め、指の座標をマスに直すために池の位置を測る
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
            case ( model.dragging, touchedCell model ( px, py ) ) of
                ( Just from, Just cell ) ->
                    if Pond.cellOf from == cell then
                        -- 指を動かさずに離した：タップ（クリックと同じ）
                        update (ClickCell cell) { model | dragging = Nothing }

                    else
                        update (DropOnCell cell) model

                ( Just from, Nothing ) ->
                    if model.pondRect == Nothing then
                        -- 池の位置をまだ測れていない（すばやいタップ）：タップとして扱う
                        update (ClickCell (Pond.cellOf from)) { model | dragging = Nothing }

                    else
                        -- 池の外で離した：撤去
                        update DropOutside model

                _ ->
                    ( { model | dragging = Nothing }, Cmd.none )

        Issue cmd ->
            if isEvent cmd then
                -- お店で開くイベント：うまく始まったらお店を閉じて、池の様子を見せる
                case World.refusal cmd model.world of
                    Nothing ->
                        ( whileRunning (command cmd Nothing >> closeShop) model, Cmd.none )

                    Just _ ->
                        ( command cmd Nothing model, Cmd.none )

            else
                ( command cmd Nothing model, Cmd.none )

        OpenShop ->
            ( { model | shopOpen = True, shopMilestone = Nothing }, Cmd.none )

        CloseShop ->
            ( closeShop model, Cmd.none )

        CloseDialog ->
            ( { model | dialog = List.drop 1 model.dialog, accumulator = 0 }, Cmd.none )

        Restart ->
            let
                ( fresh, _ ) =
                    init (model.seed + 1)
            in
            ( receive [ Welcome ] { fresh | screen = Playing }, Cmd.none )


{-| 罠を撤去する（池の外へドラッグしたとき）。中身は回収されて捕獲になるので、
中身の入った罠は時間が流れているときだけ撤去できる。一時停止中に撤去して置き直すと、
時間を使わずに引き上げと餌の入れ替えができてしまうため
-}
removeTrap : WaterCell -> Model -> Model
removeTrap c model =
    let
        full =
            (WaterDict.get c model.world.traps |> Maybe.map Trap.count |> Maybe.withDefault 0) >= 0.5
    in
    if full && model.speed == Paused then
        { model | toast = Just { text = "⏸ 中身の入った罠は、一時停止中は撤去できません。▶で時間を進めてください", age = 0 } }

    else
        command (RemoveTrap c) Nothing model


{-| 捕獲は時間が流れているときだけ。一時停止中の連打で捕り放題にならないようにする
（罠の設置・移動、空の罠の撤去、かいぼりの開始などの計画は一時停止中もできる）
-}
isEvent : Command -> Bool
isEvent cmd =
    case cmd of
        HoldFishingDerby ->
            True

        StartKaibori ->
            True

        _ ->
            False


closeShop : Model -> Model
closeShop model =
    { model | shopOpen = False, shopMilestone = Nothing, shopSince = World.totalCaught model.world, accumulator = 0 }


whileRunning : (Model -> Model) -> Model -> Model
whileRunning act model =
    if model.speed == Paused then
        { model | toast = Just { text = "⏸ 一時停止中は捕獲できません。▶で時間を進めてください", age = 0 } }

    else
        act model


command : Command -> Maybe WaterCell -> Model -> Model
command cmd popupCell model =
    case World.apply cmd model.world of
        Ok ( world, stories ) ->
            let
                -- 巡回の人影がまだ着いていない罠を自分で引き上げたら、協力者が回収した分も自分の回収として見せる
                early =
                    case cmd of
                        HaulTrap c ->
                            PondView.uncollected model.accumulator model.world c

                        RemoveTrap c ->
                            PondView.uncollected model.accumulator model.world c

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
                        HoldFishingDerby ->
                            Just { text = "🎣 釣り大会で " ++ String.fromInt (round gained) ++ " 匹釣れました", age = 0 }

                        PlaceTrap c ->
                            Just
                                { text =
                                    (WaterDict.get c world.traps |> Maybe.map (Trap.kind >> M.trapLabel) |> Maybe.withDefault "罠")
                                        ++ "を置きました："
                                        ++ sitingAt c model.world
                                , age = 0
                                }

                        BuyTrap ->
                            Just
                                { text =
                                    "🛒 かご罠を買いました（持っている罠 "
                                        ++ String.fromInt (world.owned.cage + world.owned.continuous)
                                        ++ "個・手持ち "
                                        ++ String.fromInt (floor (World.wallet world))
                                        ++ "匹分）"
                                , age = 0
                                }

                        UpgradeTrap _ ->
                            Just
                                { text =
                                    "⚙️ かご罠を連続捕獲装置に改造しました（連続捕獲装置 "
                                        ++ String.fromInt world.owned.continuous
                                        ++ "個・手持ち "
                                        ++ String.fromInt (floor (World.wallet world))
                                        ++ "匹分）"
                                , age = 0
                                }

                        BuyUpgrade u ->
                            Just
                                { text =
                                    M.upgradeIcon u
                                        ++ " "
                                        ++ M.upgradeLabel u
                                        ++ "を "
                                        ++ String.fromInt (M.upgradeLevel u world.gear)
                                        ++ "段目にしました（手持ち "
                                        ++ String.fromInt (floor (World.wallet world))
                                        ++ "匹分）"
                                , age = 0
                                }

                        InviteVolunteer ->
                            Just
                                { text =
                                    "👥 観察会を開き、協力者が1人増えました（"
                                        ++ String.fromInt world.crew.volunteers
                                        ++ "人・巡回 1日"
                                        ++ String.fromFloat (toFloat (round (M.roundsPerDay world.crew * 10)) / 10)
                                        ++ "個）"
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


running : Model -> Bool
running model =
    model.screen == Playing && List.isEmpty model.dialog && model.speed /= Paused && not model.shopOpen


advance : Float -> Model -> Model
advance dt model =
    if running model then
        let
            acc =
                model.accumulator + min 250 dt / 1000 * daysPerSecond model.speed

            loop n m =
                if n <= 0 || not (List.isEmpty m.dialog) then
                    m

                else
                    let
                        ( world, stories ) =
                            World.step m.world
                    in
                    loop (n - 1) (receive stories { m | world = world })

            steps =
                floor acc
        in
        loop steps { model | accumulator = acc - toFloat steps }

    else
        model



-- SUBSCRIPTIONS


subscriptions : Model -> Sub Msg
subscriptions model =
    Sub.batch
        [ if running model || not (List.isEmpty model.popups) || model.toast /= Nothing then
            Browser.Events.onAnimationFrameDelta Frame

          else
            Sub.none
        , if model.dragging /= Nothing then
            -- 池の外で離したらドラッグをやめる
            Browser.Events.onMouseUp (Json.Decode.succeed DropOutside)

          else
            Sub.none
        ]



-- VIEW


view : Model -> Html Msg
view model =
    case model.screen of
        TitleScreen ->
            titleScreen

        Playing ->
            div [ class "game" ]
                [ -- 1画面に収める部分：池・駆除手段・最新の情報
                  div [ class "play" ]
                    [ header model
                    , div [ class "stage" ]
                        [ div [ class "pond-area" ]
                            [ div [ class "pond-wrap" ]
                            [ PondView.view
                                { onClick = ClickCell
                                , onHover = HoverCell
                                , onPress = PressCell
                                , onRelease = DropOnCell
                                , dragging = Maybe.map Pond.cellOf model.dragging
                                , onTouchStart = TouchStartCell
                                , onTouchMove = TouchMoveTo
                                , onTouchEnd = TouchEndAt
                                , onTouchCancel = CancelDrag
                                , hover = model.hover
                                , popups = model.popups
                , dayProgress = model.accumulator
                                }
                                model.world
                            , toastView model
                            ]
                            ]
                        , div [ class "side" ]
                            [ crayfishPanel model.world
                            , latestLog model
                            , a [ class "more-link", href "#more" ] [ text "📊 くわしい情報・グラフ（下へ） ▼" ]
                            ]
                        ]
                    , toolbar model
                    ]

                -- スクロールした先：副次的な情報
                , div [ class "more", id "more" ]
                    [ goalsPanel model.world
                    , chartsPanel model.world
                    , logView model
                    ]
                , shopView model
                , dialogView model
                ]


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
                [ text "地域の仲間と力を合わせてザリガニを減らし、ため池の生きものを取り戻しましょう。はじめは手づかみだけ。捕まえたザリガニは手持ちになり、累計が節目に達するたびにお店が開きます。網・罠などの道具や、釣り大会・池干しなどのイベントから、次の一手を選びましょう。" ]
            , div [ class "howto" ]
                [ div [] [ text "🖱️ 池をクリックして捕獲・罠の設置" ]
                , div [] [ text "🛒 節目ごとにお店が開く。捕獲数で道具・罠・イベントを選ぶ" ]
                , div [] [ text "⏳ 道具は使うと準備中に。協力者が増えると準備が速くなる" ]
                , div [] [ text "📈 右のパネルで生きものの増減を確認" ]
                , div [] [ text "🏁 生態系の回復、または根絶でクリア" ]
                ]
            , button [ class "start", onClick StartGame ] [ text "はじめる" ]
            ]
        ]


header : Model -> Html Msg
header model =
    let
        w =
            model.world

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

        speedButton speed label =
            button
                [ classList [ ( "speed", True ), ( "active", model.speed == speed ) ]
                , onClick (SetSpeed speed)
                ]
                [ text label ]
    in
    div [ class "header" ]
        [ div [ class "brand" ] [ text "🏞️", span [ class "brand-name" ] [ text " ため池よみがえり大作戦" ] ]
        , div [ class "stat" ] [ text ("📅 " ++ Calendar.format w.date ++ "（" ++ Calendar.seasonLabel (Calendar.season w.date) ++ "）") ]
        , div [ class "stat", title "表層水温。ザリガニの活性を左右します" ]
            [ text ("🌡️ 水温 " ++ String.fromInt (round temperature) ++ "℃ ・ ザリガニ: " ++ activityText) ]
        , div [ class "stat" ] [ text ("💧 " ++ Water.label w.water) ]
        , div [ class "stat", title "水の透明度。ザリガニやコイが泥をかき回すと濁り、水草が戻ると澄みます。濁ると光が届かず水草が育ちにくくなります" ]
            [ text ("🔍 透明度 " ++ String.fromInt (round (World.transparency w)) ++ "cm（" ++ clarityText (World.transparency w) ++ "）") ]
        , div [ class ("phase phase-" ++ phaseClass phase), title (Progress.phaseDescription phase) ]
            [ text ("駆除段階: " ++ Progress.phaseLabel phase) ]
        , div [ class "speeds" ]
            [ speedButton Paused "⏸"
            , speedButton Slow "▶"
            , speedButton Normal "▶▶"
            , speedButton Fast "▶▶▶"
            ]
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
    model.pondRect |> Maybe.andThen (\rect -> PondView.cellAtPoint rect point)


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

        methodButton msg isActive isAction method icon extra =
            let
                isUnlocked =
                    M.unlocked caught method
            in
            button
                [ classList
                    [ ( "tool", True )
                    , ( "active", isActive )
                    , ( "action", isAction )
                    , ( "locked", not isUnlocked )
                    , ( "empty", isUnlocked && isEmpty method )
                    ]
                , onClick msg
                , disabled (not isUnlocked)
                , title (M.methodDescription method)
                ]
                [ span [ class "tool-icon" ] [ text (lockIcon isUnlocked icon) ]
                , span [ class "tool-name" ] [ text (M.methodLabel method) ]
                , if isUnlocked then
                    usageView method extra

                  else
                    span [ class "tool-cost" ] [ text (lockText method) ]
                ]

        modeButton mode method icon extra =
            methodButton (SelectMode mode) (model.mode == mode) False method icon extra

        -- 道具はお店で買ったものだけ並べる
        catchButton tool icon =
            if World.owns tool w then
                modeButton (Catching tool) (Catch tool) icon ""

            else
                text ""

        trapsUnlocked =
            M.unlocked caught (SetTrap CageTrap)

        -- 罠のボタンと、その下の「＋1個買う」ボタン（値段は捕獲数）。置くときは、改造した罠が手元にあれば先に置く
        trapButton =
            let
                owned =
                    w.owned.cage + w.owned.continuous

                placed =
                    WaterDict.size w.traps

                price =
                    M.trapPrice CageTrap w.owned.cage

                affordable =
                    World.wallet w >= toFloat price
            in
            if owned > 0 then
                div [ class "tool-group" ]
                    [ modeButton Trapping (SetTrap CageTrap) "🪤" ("置いた " ++ String.fromInt placed ++ "/" ++ String.fromInt owned ++ "個")
                    , button
                        [ classList [ ( "buy", True ), ( "affordable", affordable ) ]
                        , onClick (Issue BuyTrap)
                        , title ("かご罠を1個買います（" ++ String.fromInt price ++ "匹分。買うたびに値上がりします）")
                        ]
                        [ text ("＋1個 " ++ String.fromInt price ++ "匹分") ]
                    ]

            else
                text ""

        -- 連続捕獲装置：置いてあるかご罠をクリックして改造する
        upgradeButton =
            let
                price =
                    M.trapPrice ContinuousTrap w.owned.continuous
            in
            if M.unlocked caught (SetTrap ContinuousTrap) && w.owned.cage + w.owned.continuous > 0 then
                modeButton Upgrading
                    (SetTrap ContinuousTrap)
                    "⚙️"
                    ("改造 " ++ String.fromInt price ++ "匹分（" ++ String.fromInt w.owned.continuous ++ "個）")

            else
                text ""
    in
    div [ class "toolbar" ]
        [ div [ class "crew" ]
            [ span [ class "wallet", title "捕ったザリガニの数がそのまま手持ちになり、お店で道具や罠、イベントに使えます（お店が開く節目と入荷は、使った分を引かない累計で決まります）" ]
                [ text ("🦞 手持ち " ++ String.fromInt (floor (World.wallet w)) ++ "匹分") ]
            , span [ title "協力者が多いほど、罠の巡回で1日に引き上げられる罠が増え、釣り大会や巣穴掘りの準備も速くなります" ]
                [ text ("👥 協力者 " ++ String.fromInt crew.volunteers ++ "人") ]
            , if trapsUnlocked && crew.volunteers < M.maxVolunteers then
                let
                    price =
                        M.invitePrice w.invited
                in
                button
                    [ classList [ ( "buy", True ), ( "inline", True ), ( "affordable", World.wallet w >= toFloat price ) ]
                    , onClick (Issue InviteVolunteer)
                    , title ("観察会を開いて、協力者を1人招きます（" ++ String.fromInt price ++ "匹分。招くたびに値上がりします）")
                    ]
                    [ text ("＋1人 " ++ String.fromInt price ++ "匹分") ]

              else
                text ""
            , roundsView w
            , unlockProgress caught
            , button [ class "tool small shop-open", onClick OpenShop, title "捕獲数を使って、道具・罠・イベント・改良・協力者を選びます" ] [ text "🛒 お店" ]
            , button
                [ class "tool small carp", onClick (Issue ReleaseCarp), title "コイを3匹放流します（国内外来種）" ]
                [ text "🐟 コイを放流" ]
            ]
        , div [ class "tools" ]
            [ catchButton Hands "✋"
            , catchButton DipNet "🥅"
            , trapButton
            , catchButton Spade "⛏️"
            , upgradeButton
            ]
        ]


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


lockIcon : Bool -> String -> String
lockIcon isUnlocked icon =
    if isUnlocked then
        icon

    else
        "🔒"


lockText : Method -> String
lockText method =
    "累計" ++ String.fromInt (M.unlockAt method) ++ "匹"


{-| 次にお店が開くまでの進み具合（と、そのとき入荷する品物）
-}
unlockProgress : Float -> Html Msg
unlockProgress caught =
    let
        next =
            M.nextMilestone caught

        previous =
            if next > 2000 then
                next - 1000

            else
                M.milestones
                    |> List.filter (\m -> toFloat m <= caught)
                    |> List.maximum
                    |> Maybe.withDefault 0

        ratio =
            (caught - toFloat previous) / toFloat (next - previous)

        arriving =
            M.allMethods
                |> List.filter (\m -> M.unlockAt m == next)
                |> List.map M.methodLabel
    in
    div [ class "unlock", title "累計捕獲数がこの数に達すると、お店が開きます" ]
        [ span []
            [ text
                ("🛒 次のお店: "
                    ++ String.fromInt (floor caught)
                    ++ "/"
                    ++ String.fromInt next
                    ++ (case arriving of
                            [] ->
                                ""

                            labels ->
                                "（" ++ String.join "・" labels ++ " 入荷）"
                       )
                )
            ]
        , div [ class "bar" ] [ div [ class "fill", style "width" (pct ratio) ] [] ]
        ]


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

        Crayfish.Adult Crayfish.InBurrow ->
            "#8d6e63"

        Crayfish.Adult Crayfish.Active ->
            "#c62828"

        Crayfish.Brooding Crayfish.Eggs ->
            "#9c6bc0"

        Crayfish.Brooding Crayfish.Hatchlings ->
            "#6a2c91"


{-| ザリガニの内訳の積み上げ折れ線グラフ（下から稚ザリ小・中・大、巣穴の成体、活動中の成体、抱卵メス（卵・子））と凡例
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
            , ( "ほかの成体", [ Crayfish.Adult Crayfish.Active, Crayfish.Adult Crayfish.InBurrow ] )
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

        Crayfish.Adult Crayfish.Active ->
            "活動中"

        Crayfish.Adult Crayfish.InBurrow ->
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
        , p [ class "hint" ] [ text "すべて達成、またはザリガニ根絶でクリア" ]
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


{-| 最近のできごと（全履歴はスクロールした先の `logView`）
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


{-| お店：手持ちの捕獲数で、道具・罠・イベント・改良・協力者を選ぶ。開いている間は時間が止まる。
累計捕獲数が節目に達すると自動で開く。押せない品物には、その理由を出す
-}
shopView : Model -> Html Msg
shopView model =
    if not model.shopOpen || not (List.isEmpty model.dialog) then
        text ""

    else
        let
            w =
                model.world

            caught =
                World.totalCaught w

            have =
                World.wallet w

            price n =
                String.fromInt n ++ "匹分"

            -- 押せないときは、ボタンの下にその理由を出す
            buy cmd label =
                let
                    why =
                        if isEvent cmd && model.speed == Paused then
                            Just "⏸ 一時停止中は開けません。▶で時間を進めてください"

                        else
                            World.refusal cmd w |> Maybe.map M.refusalText
                in
                div [ class "shop-action" ]
                    [ button
                        [ classList [ ( "start", True ), ( "shop-buy", True ) ]
                        , onClick (Issue cmd)
                        , disabled (why /= Nothing)
                        ]
                        [ text label ]
                    , case why of
                        Just reason ->
                            div [ class "shop-why" ] [ text reason ]

                        Nothing ->
                            text ""
                    ]

            done message =
                div [ class "shop-done" ] [ text message ]

            -- 品物1つ。`method` がまだ入荷していなければ灰色にして、入荷する累計捕獲数を出す
            item method icon name status desc action =
                let
                    arrived =
                        M.unlocked caught method

                    isNew =
                        arrived && toFloat (M.unlockAt method) > model.shopSince
                in
                div [ classList [ ( "shop-item", True ), ( "locked", not arrived ), ( "new", isNew ) ] ]
                    [ div [ class "shop-head" ]
                        [ span [ class "shop-name" ]
                            [ text
                                ((if arrived then
                                    icon

                                  else
                                    "🔒"
                                 )
                                    ++ " "
                                    ++ name
                                )
                            , if isNew then
                                span [ class "shop-new" ] [ text "NEW" ]

                              else
                                text ""
                            ]
                        , span [ class "shop-level" ]
                            [ text
                                (if arrived then
                                    status

                                 else
                                    "累計" ++ String.fromInt (M.unlockAt method) ++ "匹で入荷"
                                )
                            ]
                        ]
                    , if arrived then
                        -- まだ入荷していない品物は1行だけ（説明は入荷してから）
                        div [] [ p [ class "shop-desc" ] [ text desc ], action ]

                      else
                        text ""
                    ]

            section label items =
                div [ class "shop-section" ]
                    [ h3 [ class "shop-heading" ] [ text label ]
                    , div [ class "shop-items" ] items
                    ]

            toolItem tool icon =
                let
                    owned =
                        World.owns tool w
                in
                item (Catch tool)
                    icon
                    (M.methodLabel (Catch tool))
                    (if owned then
                        "持っています"

                     else
                        price (M.toolPrice tool)
                    )
                    (M.methodDescription (Catch tool))
                    (if owned then
                        done "ツールバーから使えます"

                     else
                        buy (BuyTool tool) ("買う（" ++ price (M.toolPrice tool) ++ "）")
                    )

            cagePrice =
                M.trapPrice CageTrap w.owned.cage

            cageItem =
                item (SetTrap CageTrap)
                    "🪤"
                    "かご罠"
                    ("持っている " ++ String.fromInt (w.owned.cage + w.owned.continuous) ++ "個")
                    (M.methodDescription (SetTrap CageTrap) ++ "買うたびに値上がりします。")
                    (buy BuyTrap ("1個買う（" ++ price cagePrice ++ "）"))

            continuousItem =
                item (SetTrap ContinuousTrap)
                    "⚙️"
                    "連続捕獲装置（かご罠の改造）"
                    ("改造 " ++ price (M.trapPrice ContinuousTrap w.owned.continuous))
                    (M.methodDescription (SetTrap ContinuousTrap))
                    (done "ツールバーの「連続捕獲装置」を選び、置いてあるかご罠をクリックすると改造できます")

            derby =
                M.chargeOf M.DerbyDays w.crew

            derbyItem =
                item Derby
                    "🎣"
                    (M.methodLabel Derby)
                    ("1回 " ++ price M.derbyPrice ++ "・" ++ String.repeat derby.stock "●" ++ String.repeat ((M.chargeSpec M.DerbyDays).max - derby.stock) "○")
                    (M.methodDescription Derby ++ "1回開くと、次の準備に約3週間かかります。")
                    (buy HoldFishingDerby ("開く（" ++ price M.derbyPrice ++ "）"))

            kaiboriItem =
                item Kaibori
                    "🚰"
                    (M.methodLabel Kaibori)
                    ("1回 " ++ price M.kaiboriPrice ++ "・年1回")
                    (M.methodDescription Kaibori ++ "10月中旬〜2月に、1シーズン1回まで。")
                    (buy StartKaibori ("始める（" ++ price M.kaiboriPrice ++ "）"))

            upgradeItem u =
                let
                    lv =
                        M.upgradeLevel u w.gear
                in
                item (SetTrap CageTrap)
                    (M.upgradeIcon u)
                    (M.upgradeLabel u)
                    (String.repeat lv "★" ++ String.repeat (M.upgradeMax - lv) "☆")
                    (M.upgradeDescription u)
                    (if lv >= M.upgradeMax then
                        done "これ以上は改良できません"

                     else
                        buy (BuyUpgrade u) (String.fromInt (lv + 1) ++ "段目にする（" ++ price (M.upgradePrice u w.gear) ++ "）")
                    )

            inviteItem =
                item (SetTrap CageTrap)
                    "👥"
                    "観察会を開く"
                    ("協力者 " ++ String.fromInt w.crew.volunteers ++ "人")
                    "池の生きもの観察会を開いて、地域の人に活動を知ってもらい、協力者を1人招く。協力者が増えると、巡回で1日に引き上げられる罠が1.2個増え、釣り大会や巣穴掘りの準備も速くなる。"
                    (if w.crew.volunteers >= M.maxVolunteers then
                        done ("協力者は" ++ String.fromInt M.maxVolunteers ++ "人までです")

                     else
                        buy InviteVolunteer ("1人招く（" ++ price (M.invitePrice w.invited) ++ "）")
                    )

            ( headIcon, heading, lead ) =
                case model.shopMilestone of
                    Just m ->
                        ( "🎉", "累計 " ++ String.fromInt m ++ "匹！お店が開きました", "手持ちの捕獲数で、次の一手を選びましょう。" )

                    Nothing ->
                        ( "🛒", "お店", "" )
        in
        div [ class "overlay" ]
            [ div [ class "dialog shop" ]
                [ div [ class "dialog-icon" ] [ text headIcon ]
                , h2 [] [ text heading ]
                , if lead == "" then
                    text ""

                  else
                    p [ class "shop-lead" ] [ text lead ]
                , p [ class "shop-wallet" ] [ text ("🦞 手持ち " ++ price (floor have) ++ "（開いている間は時間が止まります）") ]
                , section "道具" [ toolItem DipNet "🥅", toolItem Spade "⛏️" ]
                , section "罠" [ cageItem, continuousItem ]
                , section "イベント" [ derbyItem, kaiboriItem ]
                , section "改良" (List.map upgradeItem M.allUpgrades)
                , section "仲間" [ inviteItem ]
                , div [ class "dialog-buttons" ] [ button [ class "start", onClick CloseShop ] [ text "閉じる" ] ]
                ]
            ]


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

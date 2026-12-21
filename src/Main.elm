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
    | Trapping TrapKind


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
    , hover : Maybe Cell
    , selected : Maybe Cell
    , dragging : Maybe WaterCell -- ドラッグで動かしている罠
    , pondRect : Maybe { x : Float, y : Float, width : Float } -- タッチの座標からマスを求めるための池の位置
    , popups : List PondView.Popup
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
      , selected = Nothing
      , dragging = Nothing
      , pondRect = Nothing
      , popups = []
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


update : Msg -> Model -> ( Model, Cmd Msg )
update msg model =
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
            -- 最後に触れたマスは「この場所」パネルに表示する（マウスが乗っていないとき）
            let
                touched =
                    { model | selected = Just cell }
            in
            case ( model.mode, Pond.water cell ) of
                ( _, Nothing ) ->
                    ( { touched | toast = Just { text = "池の中を選んでください", age = 0 } }, Cmd.none )

                ( Catching tool, Just c ) ->
                    if model.speed == Paused then
                        -- 一時停止中は捕獲せず、その場所の様子を見るだけ
                        ( { touched | toast = Just { text = "⏸ 一時停止中：この場所の様子を表示しています（捕獲は▶で時間を進めてから）", age = 0 } }, Cmd.none )

                    else
                        ( command (CatchAt tool c) (Just c) touched, Cmd.none )

                ( Trapping kind, Just c ) ->
                    if WaterDict.member c model.world.traps then
                        ( whileRunning (command (HaulTrap c) (Just c)) touched, Cmd.none )

                    else
                        ( command (PlaceTrap kind c) Nothing touched, Cmd.none )

        PressCell cell ->
            -- 罠のあるマスで押したら、ドラッグを始める（そのまま離せば普通のクリック）
            case Pond.water cell of
                Just c ->
                    if WaterDict.member c model.world.traps then
                        ( { model | dragging = Just c }, Cmd.none )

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
                                ( command (MoveTrap from to) Nothing { model | dragging = Nothing, selected = Just cell }, Cmd.none )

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

        Issue HoldFishingDerby ->
            ( whileRunning (command HoldFishingDerby Nothing) model, Cmd.none )

        Issue PatrolTraps ->
            ( whileRunning (command PatrolTraps Nothing) model, Cmd.none )

        Issue cmd ->
            ( command cmd Nothing model, Cmd.none )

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
                gained =
                    World.totalCaught world - World.totalCaught model.world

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
                        ( PatrolTraps, _ ) ->
                            -- 見回り：中身があった罠ごとに表示する
                            (WaterDict.toList model.world.traps
                                |> List.filter (\( _, tr ) -> Trap.count tr >= 0.5)
                                |> List.map (\( wc, tr ) -> { cell = Pond.cellOf wc, text = "+" ++ String.fromInt (round (Trap.count tr)) ++ "匹", age = 0 })
                            )
                                ++ model.popups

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

                        PatrolTraps ->
                            Just { text = "🚶 見回りで罠を全部引き上げ、" ++ String.fromInt (round gained) ++ " 匹回収しました", age = 0 }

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
    model.screen == Playing && List.isEmpty model.dialog && model.speed /= Paused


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
                                , highlight = highlightFor model
                                , selected =
                                    -- 最後に触れたマスの枠は、マウスが乗っていないときだけ出す
                                    if model.hover == Nothing then
                                        model.selected

                                    else
                                        Nothing
                                , popups = model.popups
                                }
                                model.world
                            , toastView model
                            ]
                            ]
                        , div [ class "side" ]
                            [ summaryPanel model.world
                            , latestLog model
                            , inspectPanel model
                            , a [ class "more-link", href "#more" ] [ text "📊 くわしい情報・グラフ（下へ） ▼" ]
                            ]
                        ]
                    , toolbar model
                    ]

                -- スクロールした先：副次的な情報
                , div [ class "more", id "more" ]
                    [ statusPanel model.world
                    , goalsPanel model.world
                    , chartsPanel model.world
                    , logView model
                    ]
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
                [ text "地域の仲間と力を合わせてザリガニを減らし、ため池の生きものを取り戻しましょう。はじめは手づかみだけ。捕まえた数に応じて、網・釣り大会・罠・池干しが使えるようになります。" ]
            , div [ class "howto" ]
                [ div [] [ text "🖱️ 池をクリックして捕獲・罠の設置" ]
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


highlightFor : Model -> List Cell
highlightFor model =
    case ( model.dragging, model.hover ) of
        ( Just _, _ ) ->
            -- ドラッグ中は移動先の枠を PondView が描く
            []

        ( Nothing, hover ) ->
            highlightHover model hover


highlightHover : Model -> Maybe Cell -> List Cell
highlightHover model hover =
    case hover of
        Nothing ->
            []

        Just cell ->
            case model.mode of
                Catching tool ->
                    case Pond.water cell of
                        Just c ->
                            World.footprint tool c |> List.map Pond.cellOf

                        Nothing ->
                            []

                _ ->
                    [ cell ]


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

        catchButton tool icon =
            modeButton (Catching tool) (Catch tool) icon ""

        trapButton kind icon =
            modeButton (Trapping kind) (SetTrap kind) icon "設置/引き上げ"

        actionButton cmd method icon extra =
            methodButton (Issue cmd) False True method icon extra

        trapsIn group =
            w.traps |> WaterDict.filter (\tr -> M.trapGroup (Trap.kind tr) == group) |> WaterDict.size
    in
    div [ class "toolbar" ]
        [ div [ class "crew" ]
            [ span [ title "協力者が多いほど、道具の準備（チャージの回復）が速くなり、見回れる罠も増えます" ]
                [ text ("👥 協力者 " ++ String.fromInt crew.volunteers ++ "人（準備 ×" ++ String.fromFloat (toFloat (round (M.rechargeSpeed crew * 10)) / 10) ++ "）") ]
            , span [ title "かご罠・アナゴカゴの数（協力者が多いほど、たくさん見回れます）" ]
                [ text ("🪤 罠 " ++ String.fromInt (trapsIn M.HandTended) ++ " / " ++ String.fromInt (M.trapLimit crew M.HandTended)) ]
            , if M.unlocked caught (SetTrap ContinuousTrap) then
                span [ title "連続捕獲装置の台数（池の広さで決まります）" ]
                    [ text ("⚙️ 装置 " ++ String.fromInt (trapsIn M.Installed) ++ " / " ++ String.fromInt (M.trapLimit crew M.Installed)) ]

              else
                text ""
            , unlockProgress caught
            , button
                [ class "tool small carp", onClick (Issue ReleaseCarp), title "コイを3匹放流します（国内外来種）" ]
                [ text "🐟 コイを放流" ]
            ]
        , div [ class "tools" ]
            [ catchButton Hands "✋"
            , catchButton DipNet "🥅"
            , actionButton HoldFishingDerby Derby "🎣" ""
            , trapButton CageTrap "🪤"
            , actionButton PatrolTraps Patrol "🚶" ""
            , catchButton Seine "🪢"
            , actionButton StartKaibori Kaibori "🚰" "年1回（10月中旬〜2月）"
            , trapButton ContinuousTrap "⚙️"
            , trapButton NettedAnagoTrap "🕸️"
            ]
        ]


lockIcon : Bool -> String -> String
lockIcon isUnlocked icon =
    if isUnlocked then
        icon

    else
        "🔒"


lockText : Method -> String
lockText method =
    "累計" ++ String.fromInt (M.unlockAt method) ++ "匹"


unlockProgress : Float -> Html Msg
unlockProgress caught =
    case M.nextLocked caught of
        Just method ->
            let
                previous =
                    M.allMethods
                        |> List.filter (M.unlocked caught)
                        |> List.map M.unlockAt
                        |> List.maximum
                        |> Maybe.withDefault 0

                ratio =
                    (caught - toFloat previous) / toFloat (M.unlockAt method - previous)
            in
            div [ class "unlock" ]
                [ span [] [ text ("次のアンロック: " ++ M.methodLabel method ++ " (" ++ String.fromInt (round caught) ++ "/" ++ String.fromInt (M.unlockAt method) ++ ")") ]
                , div [ class "bar" ] [ div [ class "fill", style "width" (pct ratio) ] [] ]
                ]

        Nothing ->
            div [ class "unlock" ] [ text "すべての方法がアンロック済み" ]


pct : Float -> String
pct ratio =
    String.fromFloat (100 * clamp 0 1 ratio) ++ "%"



-- PANELS


statusPanel : World -> Html Msg
statusPanel w =
    let
        t =
            World.crayfishTotals w

        c =
            w.caught

        area =
            toFloat Pond.waterTileCount * Pond.cellArea

        row label value =
            div [ class "row" ] [ span [] [ text label ], span [ class "num" ] [ text value ] ]
    in
    div [ class "panel" ]
        [ h3 [] [ text "🦞 アメリカザリガニ" ]
        , row "成体（活動中）" (int t.active)
        , row "成体（巣穴の中）" (int t.burrowed)
        , row "稚ザリ" (int t.juveniles)
        , row "成体の密度" (String.fromFloat (toFloat (round (t.adults / area * 100)) / 100) ++ " 匹/m²")
        , row "当初の成体数との比" (String.fromInt (round (100 * t.adults / max 1 w.initialAdults)) ++ "%")
        , div [ class "divider" ] []
        , row "累計捕獲数" (int (World.totalCaught w))
        , div [ class "catch-breakdown" ]
            [ text
                ("手 " ++ int c.hands ++ " ・ 網 " ++ int c.net ++ " ・ 曳き網 " ++ int c.seine ++ " ・ 釣り " ++ int c.fishing ++ " ・ 罠 " ++ int c.traps ++ " ・ 池干し " ++ int c.kaibori)
            ]
        , row "罠1個1日あたりの捕獲(CPUE)"
            (case w.cpue of
                Just v ->
                    String.fromFloat (toFloat (round (v * 10)) / 10) ++ " 匹"

                Nothing ->
                    "―"
            )
        , row "コイ" (String.fromInt w.carp ++ " 匹")
        ]


{-| 常に見えるところに置く、いちばん大事な数字
-}
summaryPanel : World -> Html Msg
summaryPanel w =
    let
        t =
            World.crayfishTotals w

        cell label value =
            div [ class "kpi" ] [ span [ class "kpi-label" ] [ text label ], span [ class "num" ] [ text value ] ]
    in
    div [ class "panel summary" ]
        [ cell "🦞 成体" (int t.adults)
        , cell "稚ザリ" (int t.juveniles)
        , cell "当初比" (String.fromInt (round (100 * t.adults / max 1 w.initialAdults)) ++ "%")
        , cell "累計捕獲" (int (World.totalCaught w))
        ]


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
        , series "ザリガニ成体" "#c62828" .adults (int t.adults)
        , series "稚ザリ" "#e57368" .juveniles (int t.juveniles)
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


inspectPanel : Model -> Html Msg
inspectPanel model =
    let
        -- マウスが乗っているマスを優先し、なければ最後に触れたマス（タッチ操作のとき）
        target =
            case model.hover of
                Just cell ->
                    Just cell

                Nothing ->
                    model.selected

        -- 罠の置き場所の評価：罠の設置モードか、罠をドラッグしているとき
        placing =
            case ( model.dragging |> Maybe.andThen (\c -> WaterDict.get c model.world.traps), model.mode ) of
                ( Just tr, _ ) ->
                    Just (Trap.kind tr)

                ( Nothing, Trapping kind ) ->
                    Just kind

                _ ->
                    Nothing
    in
    case target |> Maybe.andThen Pond.water of
        Just wc ->
            let
                t =
                    Pond.waterTile wc

                patch =
                    World.patchAt wc model.world

                dd =
                    World.drawdownNow model.world

                row label value =
                    div [ class "row" ] [ span [] [ text label ], span [ class "num" ] [ text value ] ]

                depthText =
                    case Pond.footing dd t of
                        Exposed ->
                            "干上がっている"

                        Submerged d ->
                            String.fromInt (round (d * 100)) ++ "cm（" ++ Pond.zoneLabel (Pond.zone d) ++ "）"

                shoreText =
                    case t.shore of
                        Pond.DamShore ->
                            "堤のそば（巣穴が多い）"

                        Pond.NaturalShore ->
                            "岸辺"

                        Pond.Offshore ->
                            "沖"

                c =
                    patch.crayfish
            in
            div [ class "panel" ]
                ([ h3 [] [ text "🔍 この場所" ]
                , row "水深" depthText
                , row "場所" shoreText
                , row "水草" (String.fromInt (round (patch.plant * 100)) ++ "%")
                , row "成体（活動中）" (String.fromFloat (toFloat (round (c.adults * 10)) / 10))
                , row "成体（巣穴）" (String.fromFloat (toFloat (round (c.burrowed * 10)) / 10))
                , row "稚ザリ" (String.fromFloat (toFloat (round (c.juveniles * 10)) / 10))
                ]
                    ++ (case ( placing, Pond.footing dd t ) of
                            ( Just kind, Submerged d ) ->
                                [ row ("ここに" ++ M.trapLabel kind ++ "を置くと")
                                    (case Trap.maxDepth kind of
                                        Just limit ->
                                            if d >= limit then
                                                "× 置けない（水深" ++ String.fromInt (round (limit * 100)) ++ "cm以上）"

                                            else
                                                "◎ 置ける（水深" ++ String.fromInt (round (limit * 100)) ++ "cm未満なら岸でも沖でも同じ）"

                                        Nothing ->
                                            sitingText (Trap.siting { shore = t.shore, depth = d })
                                    )
                                ]

                            _ ->
                                []
                       )
                    ++ (case WaterDict.get wc model.world.traps of
                            Just tr ->
                                let
                                    held =
                                        Trap.held tr
                                in
                                [ div [ class "divider" ] []
                                , row "罠" (M.trapLabel (Trap.kind tr))
                                , row "中身" ("成体 " ++ String.fromInt (round held.adults) ++ "・稚ザリ " ++ String.fromInt (round held.juveniles))
                                , row "空き"
                                    (if Trap.isFull tr then
                                        "いっぱい"

                                     else
                                        String.fromInt (round (Trap.room tr * 100)) ++ "%"
                                    )
                                , row "餌の効き"
                                    (if Trap.autoFed tr then
                                        "自動給餌（毎日新しい）"

                                     else
                                        String.fromInt (round (Trap.bait tr * 100)) ++ "%"
                                    )
                                , row "引き上げてから" (String.fromInt (Trap.soakDays tr) ++ "日")
                                , div [ class "hint" ] [ text "ドラッグで移動、池の外へ出すと撤去" ]
                                ]

                            Nothing ->
                                []
                       )
                )

        Nothing ->
            div [ class "panel hint-panel" ] [ text "🔍 池の上にマウスを置く（タッチ操作ではタップする）と、その場所の様子が表示されます。" ]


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

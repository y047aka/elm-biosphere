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
import Domain.Report as Report exposing (Report)
import Domain.Shop as Shop exposing (Goods(..), Ware(..))
import Domain.Skill as Skill exposing (Skill(..))
import Domain.Story as Story exposing (Story(..))
import Domain.Trouble as Trouble
import Domain.World as World exposing (World)
import Html exposing (Html, button, div, h1, h2, h3, p, span, text)
import Html.Attributes exposing (attribute, class, classList, style, title)
import Html.Events exposing (on, onClick)
import Html.Keyed
import Json.Decode
import Task
import View.Charts as Charts
import View.PondScene as PondScene exposing (Carrying(..))
import View.Scene.Ground as Ground
import View.Scene.Palette as Palette
import View.SkillTree as SkillTree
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


{-| 池の上に開く画面
-}
type Panel
    = NoPanel
    | Menu Tab


{-| ポーズメニューのタブ
-}
type Tab
    = ReportTab Int -- 季節のレポート。0がいまの季節の途中経過、1からは前の季節へさかのぼる
    | SkillTab (Maybe Skill) -- スキルツリーと、説明を見ているスキル
    | ChartTab
    | EventTab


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
    { day : Int, date : String, story : Story }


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
    , shelfRest : Float -- 棚の品が消えて並びがずれたあと、押しても買わない残り時間（ミリ秒）
    , pondRect : Maybe { x : Float, y : Float, width : Float } -- タッチの座標からマスを求めるための池の位置
    , popups : List PondScene.Popup
    , looks : Looks
    , layout : Layout
    , stage : PondScene.Stage
    , panel : Panel -- 開いている画面（開いている間は時間が止まる）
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
      , shelfRest = 0
      , pondRect = Nothing
      , popups = []
      , looks =
            if flags.webgl then
                Preparing

            else
                Unavailable
      , layout = layout
      , stage = stage
      , panel = NoPanel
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
    = Wide -- 池を画面いっぱいに描き、上端と下端に帯を重ねる
    | Low -- 高さの足りない横長（横向きのスマホなど）。下端を1行に絞る
    | Tall -- 縦長（スマホなど）。上に池、下に応援と棚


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
        on Tall (tallPondHeight screen) 44 8

    else if screen.height < 600 then
        on Low screen.height 44 52

    else
        on Wide screen.height 50 112


tallPondHeight : Flags -> Float
tallPondHeight screen =
    max (0.5 * screen.height) (screen.height - tallToolbar)


{-| 縦長の画面で、池の下に置く応援と棚の高さ。CSS の .tall と揃えること
-}
tallToolbar : Float
tallToolbar =
    204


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
    | ReadStory Story -- 知らせや履歴を押して、解説を開く
    | Open Panel
    | PressPause -- Esc・Pキー：メニューを開け閉めする
    | LearnSkill Skill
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

        PressPause ->
            if not (List.isEmpty model.dialog) || model.world.plan /= Nothing then
                ( model, Cmd.none )

            else if model.panel /= NoPanel then
                ( { model | panel = NoPanel }, Cmd.none )

            else if model.carrying /= Nothing then
                ( { model | carrying = Nothing }, Cmd.none )

            else
                ( { model | panel = Menu (ReportTab 0), peek = Nothing }, Cmd.none )

        Open panel ->
            ( { model | panel = panel, carrying = Nothing, peek = Nothing }, Cmd.none )

        LearnSkill skill ->
            ( command (Learn skill) Nothing model, Cmd.none )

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

                ( Just (CarryTrap _), Nothing ) ->
                    ( { released | toast = Just { text = M.refusalText M.NotSubmerged, age = 0 } }, Cmd.none )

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
            -- 池の絵の外で離した：罠も囲いも元の場所のまま
            case model.carrying of
                Just CarryNew ->
                    ( model, Cmd.none )

                _ ->
                    ( { model | carrying = Nothing }, Cmd.none )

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
            if model.shelfRest > 0 then
                -- 続けて押していた品が消え、隣の品が指の下にずれてきた。手が止まるまで買わない
                ( { model | shelfRest = shelfPause }, Cmd.none )

            else if model.peek /= Just ware then
                ( { model | peek = Just ware, carrying = Nothing }, Cmd.none )

            else
                case ( ware, World.obstacle ware model.world ) of
                    ( _, Just refusal ) ->
                        ( { model | toast = Just { text = M.refusalText refusal, age = 0 } }, Cmd.none )

                    ( Goods goods, Nothing ) ->
                        let
                            bought =
                                command (Buy goods) Nothing { model | carrying = Nothing }

                            next =
                                World.shelf bought.world |> List.filter ((==) ware) |> List.head
                        in
                        -- 続けて買える品なら、説明を出したままにする
                        ( { bought
                            | peek = next
                            , shelfRest =
                                if next == Nothing then
                                    shelfPause

                                else
                                    0
                          }
                        , Cmd.none
                        )

                    ( Fence, Nothing ) ->
                        ( { model | carrying = Just CarryNew, hover = Nothing, peek = Nothing, toast = Nothing }, Cmd.none )

        CancelPlacing ->
            ( { model | carrying = Nothing }, Cmd.none )

        ReadStory story ->
            ( { model | dialog = model.dialog ++ [ story ] }, Cmd.none )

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


{-| 棚の並びがずれてから、続けて押しても買わない時間（ミリ秒）
-}
shelfPause : Float
shelfPause =
    700


{-| 池を押したとき。場所を選んでいる品物があれば、そこに使う。なければ「探る」
-}
click : Cell -> Model -> ( Model, Cmd Msg )
click cell model =
    case ( model.carrying, Pond.water cell ) of
        ( Just CarryNew, Just c ) ->
            let
                laid =
                    command (LayFence c) Nothing model
            in
            -- 使えない場所なら、そのまま選び直せる
            if List.length laid.world.bought > List.length model.world.bought then
                ( { laid | carrying = Nothing }, Cmd.none )

            else
                ( laid, Cmd.none )

        ( Just CarryNew, Nothing ) ->
            ( { model | toast = Just { text = M.refusalText M.NotShallow, age = 0 } }, Cmd.none )

        ( _, Nothing ) ->
            ( { model | toast = Just { text = "池の中を選んでください", age = 0 } }, Cmd.none )

        ( _, Just c ) ->
            if World.fenceAt c model.world /= Nothing then
                ( { model | toast = Just { text = "水草の囲いです。ドラッグで動かせます", age = 0 } }, Cmd.none )

            else
                ( command (Gather c) (Just c) model, Cmd.none )


command : Command -> Maybe WaterCell -> Model -> Model
command cmd popupCell model =
    case World.apply cmd model.world of
        Ok ( world, stories ) ->
            let
                gained =
                    World.totalCaught world - World.totalCaught model.world

                missText cell =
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

                        Learn skill ->
                            Just
                                { text =
                                    if Skill.isEvent skill then
                                        Skill.icon skill ++ " " ++ Skill.label skill ++ "で " ++ String.fromInt (round gained) ++ " 匹釣れました"

                                    else
                                        Skill.icon skill ++ " 「" ++ Skill.label skill ++ "」を習得しました"
                                , age = 0
                                }

                        Buy goods ->
                            Just { text = purchaseToast (Goods goods) world, age = 0 }

                        LayFence _ ->
                            Just { text = purchaseToast Fence world, age = 0 }

                        MoveFence _ _ ->
                            Just { text = "囲いを動かしました", age = 0 }

                        MoveTrap _ c ->
                            Just { text = "罠を動かしました：" ++ sitingAt c model.world, age = 0 }

                        _ ->
                            model.toast
            in
            receive stories { model | world = world, popups = popups, toast = toast }

        Err refusal ->
            { model | toast = Just { text = M.refusalText refusal, age = 0 } }


{-| 品物を買ったときの知らせ
-}
purchaseToast : Ware -> World -> String
purchaseToast ware world =
    let
        count =
            World.boughtCount ware world

        news =
            case ware of
                Fence ->
                    "ネットで囲い、中に水草の苗を植えました"

                Goods goods ->
                    case goods of
                        Carp ->
                            "コイを3匹放流しました（池のコイ " ++ String.fromInt world.carp ++ "匹）"

                        Tub ->
                            "池のそばに容器を置きました（" ++ String.fromInt count ++ "つ）"
    in
    Shop.icon ware ++ " " ++ news


receive : List Story -> Model -> Model
receive stories model =
    let
        date =
            Calendar.format model.world.date
    in
    { model
        | dialog = model.dialog ++ List.filter Story.stopsTime stories
        , log = List.take 40 (List.map (LogEntry (Calendar.daysElapsed model.world.date) date) (List.reverse stories) ++ model.log)
    }


age : Float -> Model -> Model
age dt model =
    { model
        | shelfRest = max 0 (model.shelfRest - dt)
        , popups =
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
    model.screen == Playing && currentLook model /= Nothing && model.panel == NoPanel && model.carrying == Nothing && List.isEmpty model.dialog && model.world.plan == Nothing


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
        , if model.screen == Playing then
            Browser.Events.onKeyDown pauseKey

          else
            Sub.none
        , case model.carrying of
            Nothing ->
                Sub.none

            Just CarryNew ->
                Sub.none

            Just _ ->
                -- 池の外で離したらドラッグをやめる
                Browser.Events.onMouseUp (Json.Decode.succeed DropOutside)
        ]



{-| 押しっぱなしでは、開け閉めを繰り返さない
-}
pauseKey : Json.Decode.Decoder Msg
pauseKey =
    Json.Decode.map2 Tuple.pair
        (Json.Decode.field "key" Json.Decode.string)
        (Json.Decode.field "repeat" Json.Decode.bool)
        |> Json.Decode.andThen
            (\( key, held ) ->
                if not held && List.member key [ "Escape", "p", "P" ] then
                    Json.Decode.succeed PressPause

                else
                    Json.Decode.fail "ほかのキー"
            )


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
                    [ div [ class "top-left" ] [ dateView model.world, newsView model ]
                    , crayfishCount model.world
                    ]
                , toolbar model
                , menuView model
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


{-| ポーズメニュー：季節のレポート・スキル・グラフ・できごとを、タブで切り替える。開いている間は時間が止まる
-}
menuView : Model -> Html Msg
menuView model =
    case model.panel of
        NoPanel ->
            text ""

        Menu tab ->
            let
                tabButton icon label current target =
                    button
                        [ classList [ ( "tab", True ), ( "current", current ) ]
                        , attribute "aria-current"
                            (if current then
                                "page"

                             else
                                "false"
                            )
                        , onClick (Open (Menu target))
                        ]
                        [ span [ class "tab-icon" ] [ text icon ], span [] [ text label ] ]

                ( isReport, isSkill ) =
                    case tab of
                        ReportTab _ ->
                            ( True, False )

                        SkillTab _ ->
                            ( False, True )

                        _ ->
                            ( False, False )
            in
            div [ class "overlay" ]
                [ div [ class "dialog menu", attribute "role" "dialog", attribute "aria-label" "ポーズメニュー" ]
                    [ div [ class "menu-head" ]
                        [ Html.nav [ class "tabs" ]
                            [ tabButton "📋" "レポート" isReport (ReportTab 0)
                            , tabButton "🌳" "スキル" isSkill (SkillTab Nothing)
                            , tabButton "📈" "グラフ" (tab == ChartTab) ChartTab
                            , tabButton "📜" "できごと" (tab == EventTab) EventTab
                            ]
                        , button [ class "start menu-close", attribute "aria-label" "池にもどる", onClick (Open NoPanel) ]
                            [ text "▶", span [ class "menu-close-word" ] [ text " 池にもどる" ] ]
                        ]
                    , case tab of
                        ReportTab ago ->
                            reportTab ago model.world

                        SkillTab selected ->
                            SkillTree.view
                                { onSelect = Just >> SkillTab >> Menu >> Open
                                , onLearn = LearnSkill
                                , selected = selected
                                }
                                model.world

                        ChartTab ->
                            chartsPanel model.world

                        EventTab ->
                            logView model
                    ]
                ]


{-| いまの季節の途中経過（といまの池の数字）か、前の季節のレポート
-}
reportTab : Int -> World -> Html Msg
reportTab ago w =
    let
        past =
            w.reports |> List.drop (ago - 1) |> List.head

        turn label symbol target =
            button
                [ class "season-turn"
                , attribute "aria-label" label
                , Html.Attributes.disabled (target < 0 || target > List.length w.reports)
                , onClick (Open (Menu (ReportTab target)))
                ]
                [ text symbol ]

        heading title =
            div [ class "season-pick" ]
                [ turn "前の季節" "◀" (ago + 1)
                , h2 [] [ text title ]
                , turn "次の季節" "▶" (ago - 1)
                ]
    in
    case ( ago, past ) of
        ( 0, _ ) ->
            let
                r =
                    World.reportSoFar w
            in
            div []
                [ heading (Report.icon r ++ " " ++ String.fromInt r.year ++ "年目 " ++ Calendar.seasonLabel r.season ++ "（途中）")
                , div [ class "more" ]
                    [ div [ class "panel" ] [ reportTable r ]
                    , goalsPanel w
                    , div [ class "stack" ] [ conditionPanel w, belongingsPanel w ]
                    ]
                ]

        ( _, Just r ) ->
            div []
                [ heading (Report.icon r ++ " " ++ Report.title r)
                , div [ class "panel past-report" ]
                    (reportTable r :: List.map (\t -> p [] [ text t ]) (Report.changes r) ++ reportTroubles r)
                ]

        _ ->
            text ""


{-| スキルツリーを開くボタン。使えるポイントの数を添え、習得できるものがあれば目立たせる
-}
treeButton : World -> Html Msg
treeButton w =
    let
        left =
            World.pointsLeft w

        ready =
            List.any (\s -> World.learnable s w == Ok ()) Skill.all

        from =
            toFloat (Skill.caughtFor (World.pointsEarned w))

        to =
            toFloat (Skill.caughtFor (World.pointsEarned w + 1))
    in
    button
        [ classList [ ( "tree-button", True ), ( "ready", ready ) ]
        , title "メニューのスキルを開く。ザリガニを捕まえるとポイントが貯まります"
        , onClick (Open (Menu (SkillTab Nothing)))
        ]
        [ text "🌳 スキル"
        , if left > 0 then
            span [ class "tree-badge" ] [ text (String.fromInt left) ]

          else
            text ""
        , div [ class "ware-progress", style "width" (pct ((World.totalCaught w - from) / (to - from))) ] []
        ]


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
                [ text "地域の仲間と力を合わせてザリガニを減らし、ため池の生きものを取り戻しましょう。はじめは手づかみだけ。捕まえるほど「スキルポイント」と地域の「応援」が集まります。どんな力を伸ばすかは、あなた次第です。" ]
            , div [ class "howto" ]
                [ div [] [ text "🖱️ 池をクリックしてザリガニを捕まえる" ]
                , div [] [ text "🌳 スキルツリーで、技・罠・仲間・水辺の力を伸ばす" ]
                , div [] [ text "💛 「応援」で、水草の囲いや、水生昆虫の避難先を作る" ]
                , div [] [ text "⏸ 季節のレポートやグラフは「メニュー」で確認（時間が止まります）" ]
                , div [] [ text "🏁 生態系の回復、または根絶でクリア" ]
                ]
            , button [ class "start", onClick StartGame ] [ text "はじめる" ]
            ]
        ]


{-| 日付。池干しの間は、水抜き・干し上げ・注水の進み具合も添える
-}
dateView : World -> Html Msg
dateView w =
    div [ class "pill date" ]
        [ text ("📅 " ++ Calendar.format w.date ++ "（" ++ Calendar.seasonLabel (Calendar.season w.date) ++ "）")
        , if Water.isLowered w.water then
            span [ class "pill-note" ] [ text ("🚰 " ++ Water.label w.water) ]

          else
            text ""
        ]


{-| ザリガニの成体の数と、先週から増えたか減ったか（2%未満の揺れは出さない）。
成体がいなくなっても稚ザリが残っていれば、根絶ではないことが分かるように稚ザリの数を添える
-}
crayfishCount : World -> Html Msg
crayfishCount w =
    let
        t =
            World.crayfishTotals w

        change =
            adultsWeekAgo w |> Maybe.map (\before -> ( t.adults - before, 0.02 * before )) |> Maybe.withDefault ( 0, 0 )
    in
    div [ class "pill crayfish-count", title "池にいるアメリカザリガニの成体の数。内訳や推移は「メニュー」のグラフで見られます" ]
        [ span [] [ text "🦞 ザリガニの成体 ", span [ class "num" ] [ text (int t.adults) ], text "匹" ]
        , if round t.adults == 0 && round t.juveniles > 0 then
            span [ class "pill-note" ] [ text ("稚ザリ " ++ int t.juveniles ++ "匹") ]

          else
            case change of
                ( diff, slight ) ->
                    if diff >= 0.5 && diff > slight then
                        span [ class "trend up" ] [ text "▲", span [ class "trend-word" ] [ text " 増えている" ] ]

                    else if diff <= -0.5 && diff < -slight then
                        span [ class "trend down" ] [ text "▼", span [ class "trend-word" ] [ text " 減っている" ] ]

                    else
                        text ""
        ]


{-| 1週間以上前の記録のうち、いちばん新しいものの成体の数
-}
adultsWeekAgo : World -> Maybe Float
adultsWeekAgo w =
    w.history
        |> List.filter (\s -> s.day <= Calendar.daysElapsed w.date - 7)
        |> List.head
        |> Maybe.map (.crayfish >> Crayfish.adultsTotal)


{-| 時間を止めずに知らせるできごとを、8日（約8秒）のあいだ1行ずつ、3つまで出す。押すと解説が開く。
消えたあとも、メニューの「できごと」から読める
-}
newsView : Model -> Html Msg
newsView model =
    let
        recent e =
            Calendar.daysElapsed model.world.date - e.day < 8 && not (Story.stopsTime e.story)

        ( minor, main_ ) =
            List.filter recent model.log |> List.partition (.story >> Story.isMinor)

        item e =
            ( String.fromInt e.day ++ Story.title e.story
            , button [ class "pill news", title "押すと解説を読めます（読んでいる間は時間が止まります）", onClick (ReadStory e.story) ]
                [ span [] [ text (Story.icon e.story) ]
                , span [ class "news-text" ] [ text (Story.headline e.story) ]
                , span [ class "news-more" ] [ text "›" ]
                ]
            )
    in
    Html.Keyed.node "div" [ class "news-list", attribute "role" "status" ] (List.map item (List.take 3 (main_ ++ minor)))


{-| いまの池：季節のレポートの表にない数字（水温・水位・駆除段階・密度・これまでの捕獲）
-}
conditionPanel : World -> Html Msg
conditionPanel w =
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

        adults =
            (World.crayfishTotals w).adults

        density =
            adults / (toFloat Pond.waterTileCount * Pond.cellArea)

        -- 小数点以下 digits 桁
        rounded digits x =
            String.fromFloat (toFloat (round (x * 10 ^ digits)) / 10 ^ digits)

        c =
            w.caught

        -- 捕ったことのある手段だけ並べる
        byMethod =
            [ ( "手づかみ", c.hands ), ( "たも網", c.net ), ( "釣り大会", c.fishing ), ( "罠", c.traps ), ( "巣穴掘り", c.dig ), ( "池干し", c.kaibori ) ]
                |> List.filter (\( _, n ) -> n >= 0.5)
                |> List.map (\( name, n ) -> name ++ " " ++ int n)
    in
    div [ class "panel status" ]
        [ h3 [] [ text "💧 いまの池" ]
        , div [ class "stat", title "表層水温。ザリガニの活性を左右します" ]
            [ text ("🌡️ 水温 " ++ String.fromInt (round temperature) ++ "℃（ザリガニは" ++ activityText ++ "）") ]
        , div [ class "stat", title "水の透明度。ザリガニやコイが泥をかき回すと濁り、水草が戻ると澄みます。濁ると光が届かず水草が育ちにくくなります" ]
            [ text ("🌊 " ++ Water.label w.water ++ "・水は" ++ clarityText (World.transparency w)) ]
        , div [ class "stat" ]
            [ text ("🦞 成体は1m²に" ++ rounded 2 density ++ "匹（始めの" ++ String.fromInt (round (100 * adults / max 1 w.initialAdults)) ++ "%）") ]
        , div [ class ("phase phase-" ++ phaseClass phase), title (Progress.phaseDescription phase) ]
            [ text ("駆除段階: " ++ Progress.phaseLabel phase) ]
        , div [ class "stat" ]
            [ text ("これまでの捕獲 " ++ int (World.totalCaught w) ++ "匹")
            , if List.isEmpty byMethod then
                text ""

              else
                span [ class "catch-breakdown" ] [ text ("（" ++ String.join "・" byMethod ++ "）") ]
            ]
        , case w.cpue of
            Just v ->
                div [ class "stat", title "罠1個1日あたりの捕獲数（CPUE）。実際の駆除でも、密度の目安に使われます" ]
                    [ text ("罠1個1日あたり " ++ rounded 1 v ++ "匹") ]

            Nothing ->
                text ""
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


{-| 画面の下：応援と池の回復、品物の棚
-}
toolbar : Model -> Html Msg
toolbar model =
    div [ class "toolbar" ]
        [ supportView model.world
        , div [ class "panel-buttons" ]
            [ treeButton model.world
            , button [ class "details-button", attribute "aria-label" "メニュー", title "時間を止めて、レポート・スキル・グラフ・できごとを見る（Esc）", onClick (Open (Menu (ReportTab 0))) ]
                [ span [ class "pause-mark" ] [], span [ class "details-word" ] [ text "メニュー" ] ]
            ]
        , shelfView model
        , wareCard model
        ]


{-| いまの持ち物と、協力者の人数、池の中の模型1つが何匹を表すか
-}
belongingsPanel : World -> Html Msg
belongingsPanel w =
    let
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

        hand =
            World.hand w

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
            chip (M.handIcon hand) (M.handLabel hand) (Catch (M.handTool hand)) "クリックで探る"

        spadeChip =
            if World.knows BurrowDigging w then
                chip "⛏️" "シャベル" (Catch Spade) ""

            else
                text ""

        trapChip =
            if WaterDict.size w.traps == 0 then
                text ""

            else
                chip "🪤"
                    ("罠 " ++ String.fromInt (WaterDict.size w.traps) ++ "個")
                    (SetTrap CageTrap)
                    (if World.trapsPlaced M.ContinuousTrap w > 0 then
                        "うち連続 " ++ String.fromInt (World.trapsPlaced M.ContinuousTrap w)

                     else
                        "ドラッグで動かす"
                    )
    in
    div [ class "panel belongings" ]
        [ h3 [] [ text "🎒 持ち物と協力者" ]
        , div [ class "tools" ] [ handChip, spadeChip, trapChip ]
        , div [ class "crew" ]
            [ text ("👥 協力者 " ++ String.fromInt crew.volunteers ++ "人（多いほど、巣穴掘りの準備が速くなる）") ]
        , PondScene.legend w
        ]


{-| 手元の応援と、池の回復の度合い
-}
supportView : World -> Html Msg
supportView w =
    div [ class "support", title "ザリガニを1匹捕まえると、応援が1つ集まります。池の回復は、水草・在来の生きもの・水の澄み具合が戻った度合いです" ]
        [ div [ class "support-total" ]
            [ text "💛 応援 "
            , span [ class "num" ] [ text (String.fromInt (floor w.support)) ]
            ]
        , div [ class "support-recovery" ]
            [ text "🌿 池の回復 "
            , div [ class "bar" ] [ div [ class "fill", style "width" (pct (World.recovery w)) ] [] ]
            , span [ class "num" ] [ text (int (100 * World.recovery w) ++ "%") ]
            ]
        ]


{-| 棚：いま買える品物。時間は止まらない
-}
shelfView : Model -> Html Msg
shelfView model =
    let
        w =
            model.world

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
    in
    div [ class "shelf" ]
        (List.map item (World.shelf w)
            ++ (if List.isEmpty w.learned then
                    [ div [ class "shelf-note" ] [ text "🌳 スキルを習得すると、ここに並ぶ品が増えます" ] ]

                else
                    []
               )
        )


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
        Fence ->
            "場所を選びます"

        Goods Carp ->
            "放流します"

        _ ->
            "そろえます"


{-| 囲いの場所を選んでいる間の案内。時間は止まっている
-}
placingView : Model -> Html Msg
placingView model =
    if model.carrying == Just CarryNew then
        div [ class "placing" ]
            [ text (Shop.icon Fence ++ " 囲う所を選んでください（明るい浅場）")
            , button [ onClick CancelPlacing ] [ text "やめる" ]
            ]

    else
        text ""


pct : Float -> String
pct ratio =
    String.fromFloat (100 * clamp 0 1 ratio) ++ "%"



-- PANELS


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
    div [ class "more" ]
        [ div [ class "panel" ]
            [ div [ class "panel-head" ] [ h3 [] [ text "🦞 ザリガニ（積み上げ）" ], span [ class "num" ] [ text (int t.total ++ "匹") ] ]
            , crayfishChart "週ごと・これまでの全期間" 120 w.history w
            ]
        , div [ class "panel" ]
            [ h3 [] [ text "🐟 在来の生きもの" ]
            , native Medaka "#2a6f97"
            , native Funa "#2a6f97"
            , native Loach "#2a6f97"
            , native DivingBeetle "#2a6f97"
            , native WaterScorpion "#2a6f97"
            , native Dragonfly "#2a6f97"
            , native Snail "#2a6f97"
            ]
        , div [ class "panel" ]
            [ h3 [] [ text "🌿 水辺" ]
            , series "水草の被度" "#3f8f3a" (\s -> s.plantCover * 100) (int (World.plantCover w * 100) ++ "%")
            , series "透明度" "#4a90b8" .transparency (int (World.transparency w) ++ "cm")
            , series "コイ" "#b26a1e" (\s -> toFloat s.carp) (String.fromInt w.carp)
            ]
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


logView : Model -> Html Msg
logView model =
    let
        entry e =
            button [ class "log-entry", onClick (ReadStory e.story) ]
                [ span [ class "log-date" ] [ text e.date ]
                , text (Story.icon e.story ++ " " ++ Story.title e.story)
                ]
    in
    div [ class "panel log" ]
        [ h3 [] [ text "📜 できごと（押すと解説を読めます）" ]
        , div [ class "log-entries" ] (List.map entry model.log)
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
                        [ text "ただし巣穴に潜った個体は残ります。その間、罠は協力者が引き上げておき、満水に戻ったら元の場所に置き直します。池干しは1シーズンに1回だけで、見送ると次の秋まで待つことになります。" ]
                    , div [ class "dialog-buttons" ]
                        [ button [ class "start", onClick (Issue (DecideKaibori True)) ] [ text "池干しをする（すぐ水を抜き始める）" ]
                        , button [ onClick (Issue (DecideKaibori False)) ] [ text "今年は見送る" ]
                        ]
                    ]
                ]

        _ ->
            text ""


{-| 季節のレポートの表：季節のはじめと終わりを並べる
-}
reportTable : Report -> Html Msg
reportTable r =
    let
        row label unit f =
            Html.tr []
                [ Html.th [] [ text label ]
                , Html.td [] [ text (String.fromInt (f r.start) ++ unit) ]
                , Html.td [] [ text "→" ]
                , Html.td [] [ text (String.fromInt (f r.end) ++ unit) ]
                ]

        caughtLine =
            "この"
                ++ Calendar.seasonLabel r.season
                ++ "の捕獲："
                ++ String.fromInt r.caught
                ++ "匹"
                ++ (if List.isEmpty r.byMethod then
                        ""

                    else
                        "（" ++ String.join "・" (List.map (\( name, n ) -> name ++ " " ++ String.fromInt n) r.byMethod) ++ "）"
                   )
    in
    div [ class "season-report" ]
        [ Html.table []
            [ Html.thead [] [ Html.tr [] [ Html.th [] [], Html.th [] [ text r.start.date ], Html.th [] [], Html.th [] [ text r.end.date ] ] ]
            , Html.tbody []
                [ row "池の回復" "%" .recovery
                , row "成体" "匹" .adults
                , row "稚ザリ" "匹" .juveniles
                , row "水草" "%" .plantCover
                , row "透明度" "cm" .transparency
                , row "協力者" "人" .volunteers
                , row "罠" "個" .traps
                ]
            ]
        , p [ class "report-caught" ] [ text caughtLine ]
        ]


{-| 季節のレポートの、池の困りごと。起きた事実だけを書き、手だてには触れない
-}
reportTroubles : Report -> List (Html Msg)
reportTroubles r =
    if List.isEmpty r.troubles then
        []

    else
        [ div [ class "report-troubles" ]
            (h3 [] [ text "池の困りごと" ]
                :: List.map
                    (\t ->
                        p []
                            [ Html.strong [] [ text (Trouble.icon t ++ " " ++ Trouble.headline t) ]
                            , Html.br [] []
                            , text (Trouble.explanation t)
                            ]
                    )
                    r.troubles
            )
        ]


dialogView : Model -> Html Msg
dialogView model =
    case model.dialog of
        story :: _ ->
            let
                paragraphs =
                    String.split "\n\n" (Story.body story)
                        |> List.filter ((/=) "")
                        |> List.map (\para -> p [] (List.intersperse (Html.br [] []) (List.map text (String.split "\n" para))))

                final =
                    case story of
                        SeasonEnded r ->
                            if Report.isFinal r then
                                [ finalEvaluation model.world ]

                            else
                                []

                        _ ->
                            []

                isReport =
                    case story of
                        SeasonEnded _ ->
                            True

                        _ ->
                            False

                restart =
                    case story of
                        SeasonEnded r ->
                            Report.isFinal r

                        EradicationAchieved ->
                            True

                        EcosystemRecovered ->
                            True

                        _ ->
                            False
            in
            div [ class "overlay" ]
                [ div [ class "dialog", classList [ ( "report", isReport ) ] ]
                    ([ div [ class "dialog-icon" ] [ text (Story.icon story) ]
                     , h2 [] [ text (Story.title story) ]
                     ]
                        ++ (case story of
                                SeasonEnded r ->
                                    [ reportTable r ]

                                _ ->
                                    []
                           )
                        ++ paragraphs
                        ++ (case story of
                                SeasonEnded r ->
                                    reportTroubles r

                                _ ->
                                    []
                           )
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

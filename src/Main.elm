module Main exposing (main)

{-| ため池よみがえり大作戦 〜アメリカザリガニ駆除シミュレーション〜
-}

import Browser
import Browser.Dom
import Browser.Events
import Dict
import Domain.Activity as Activity
import Domain.Calendar as Calendar exposing (Date, Season(..))
import Domain.Catches as Catches exposing (Catches, Means(..))
import Domain.Command exposing (Command(..))
import Domain.Crayfish as Crayfish exposing (Build(..), Class(..), State(..))
import Domain.Management as M exposing (Method(..), Tool(..), TrapKind(..), Usage(..))
import Domain.Water as Water
import Domain.Trap as Trap
import Domain.WaterDict as WaterDict
import Domain.Natives as Natives exposing (Native(..))
import Domain.Pond as Pond exposing (Cell, Footing(..), Site, WaterCell)
import Domain.Progress as Progress exposing (Aim(..), Phase(..))
import Domain.Report as Report exposing (Report)
import Domain.Skill as Skill exposing (Skill(..))
import Domain.Story as Story exposing (Story(..))
import Domain.Trouble as Trouble
import Domain.Waterway as Waterway
import Domain.World as World exposing (World)
import Html exposing (Html, button, div, h1, h2, h3, p, span, text)
import Html.Attributes exposing (attribute, class, classList, style, title)
import Html.Events exposing (on, onClick)
import Html.Keyed
import Json.Decode
import Process
import Task
import View.Charts as Charts
import View.MapScene as MapScene exposing (Condition)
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
    = MapScreen -- 地域の地図。池を選んで始め、池を移るときもここを通る
    | Playing


{-| 池の上に開く画面
-}
type Panel
    = NoPanel
    | Menu Tab
    | Leaving -- 池を選びなおすか、確かめる


{-| ポーズメニューのタブ
-}
type Tab
    = ReportTab Int -- 季節のレポート。0がいまの季節の途中経過、1からは前の季節へさかのぼる
    | SkillTab (Maybe Skill) -- スキルツリーと、説明を見ているスキル
    | CatchTab Span -- ザリガニの駆除と、内訳を見ている期間
    | ShoreTab -- 在来の生きものと、水草・透明度・コイ
    | EventTab


{-| 駆除の内訳を見る期間。季節と月は、グラフの棒の番号（古い順）
-}
type Span
    = Throughout
    | InSeason Int
    | InMonth Int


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


{-| 地域の地図の状態。池が変わっても引き継ぐ
-}
type alias Map =
    { atlas : MapScene.Atlas
    , looks : MapLooks
    , selected : Site -- 説明を見ている池
    , journey : Maybe Journey
    , records : List Record -- これまでに活動した池
    }


type MapLooks
    = Drawing
    | Drawn SeasonLooks
    | Undrawable


{-| 活動した池の、離れたときの様子
-}
type alias Record =
    { site : Site, condition : Condition, summary : String }


{-| 池へ向かう途中。前の池から歩き（`walk` 秒。その間に次の春まで季節がめぐる）、着いたら池に寄っていく
-}
type alias Journey =
    { from : Site
    , to : Site
    , greeting : Story
    , kit : Skill.Kit
    , leaving : Date
    , opening : Date
    , walk : Float
    , clock : Float
    }


{-| 池に寄っていくのにかける秒数
-}
zoomSeconds : Float
zoomSeconds =
    1.1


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
    , hover : Maybe Cell -- 動かしているものの行き先
    , carrying : Maybe Carrying -- ドラッグで動かしている罠・囲い
    , pondRect : Maybe { x : Float, y : Float, width : Float } -- タッチの座標からマスを求めるための池の位置
    , popups : List PondScene.Popup
    , looks : Looks
    , layout : Layout
    , map : Map
    , place : Maybe PondScene.Place -- 選んだ池の風景（まだ作っていなければ Nothing）
    , stage : PondScene.Stage
    , panel : Panel -- 開いている画面（開いている間は時間が止まる）
    , scenery : Float -- 眺めの時計（秒）。水面の揺れなどに使う
    }


init : Flags -> ( Model, Cmd Msg )
init flags =
    let
        map =
            { atlas = MapScene.prepare ()
            , looks =
                if flags.webgl then
                    Drawing

                else
                    Undrawable
            , selected = Pond.firstSite
            , journey = Nothing
            , records = []
            }
    in
    -- まず春の地図だけを見せ、残りは地図が出てから順に準備する
    ( titled map Calendar.start Nothing Pond.firstSite (Skill.starter Pond.firstSite) flags
    , if flags.webgl then
        Task.attempt GotFirstMap (MapScene.load Spring)

      else
        Cmd.none
    )


{-| 地図の画面。`place` は、作ってあればその池の風景
-}
titled : Map -> Date -> Maybe PondScene.Place -> Site -> Skill.Kit -> Flags -> Model
titled map opening place site kit flags =
    let
        ( layout, stage ) =
            arrange site flags
    in
    { world = World.init site opening (upstream map) kit flags.seed
    , flags = flags
    , screen = MapScreen
    , accumulator = 0
    , dialog = []
    , log = []
    , toast = Nothing
    , hover = Nothing
    , carrying = Nothing
    , pondRect = Nothing
    , popups = []
    , looks =
          if flags.webgl then
              Preparing

          else
              Unavailable
    , layout = layout
    , map = map
    , place = place
    , stage = stage
    , panel = NoPanel
    , scenery = 0
    }


{-| 選んだ池で始める。`greeting` は始めの説明、`kit` は前の池から持ってきたもの、`opening` は始める日。風景の準備ができていれば、そのまま使う
-}
enter : Story -> Date -> Skill.Kit -> Site -> Model -> ( Model, Cmd Msg )
enter greeting opening kit site model =
    let
        flags =
            model.flags

        next =
            { flags | seed = flags.seed + 1 }

        ( place, looks ) =
            case model.place of
                Just p ->
                    if p.site == site then
                        ( p, model.looks )

                    else
                        ( PondScene.prepare site, unready )

                Nothing ->
                    ( PondScene.prepare site, unready )

        unready =
            if flags.webgl then
                Preparing

            else
                Unavailable

        fresh =
            titled model.map opening (Just place) site kit next
    in
    ( receive [ greeting ] { fresh | screen = Playing, looks = looks }
    , if looks == Preparing then
        loadLooks site

      else
        Cmd.none
    )


{-| 池へ向かう。地図を描けないときと、動きを減らす設定のときは、すぐに着く
-}
depart : Journey -> Model -> ( Model, Cmd Msg )
depart journey model =
    let
        map =
            model.map

        leaving =
            { model | screen = MapScreen, panel = NoPanel, dialog = [], carrying = Nothing, map = { map | journey = Just journey, selected = journey.to } }
    in
    case ( map.looks, model.flags.calm ) of
        ( Drawn _, False ) ->
            ( leaving, Cmd.none )

        _ ->
            arrive journey leaving


arrive : Journey -> Model -> ( Model, Cmd Msg )
arrive journey model =
    let
        map =
            model.map

        there =
            { model | map = { map | journey = Nothing } }
    in
    if journey.walk <= 0 && model.world.site == journey.to && model.place /= Nothing && World.untouched model.world && Calendar.firstYear model.world.date == 1 then
        -- 先に準備しておいた池
        ( receive [ journey.greeting ] { there | screen = Playing }, Cmd.none )

    else
        enter journey.greeting journey.opening journey.kit journey.to there


{-| 里はずれの池へ上ってくる数を決めるもと：上の2つの池に残っている割合（池の広さで重みを付ける。活動していない池は手つかずのまま）
-}
upstream : Map -> Float
upstream map =
    let
        left site =
            recordOf site map |> Maybe.map (.condition >> .crayfish) |> Maybe.withDefault 1 |> clamp 0 1

        above =
            List.filter (not << Pond.climbable) Pond.sites
    in
    List.sum (List.map (\site -> Pond.squareMeters site * left site) above) / List.sum (List.map Pond.squareMeters above)


{-| 離れる池の様子を、地図に残す
-}
recorded : Model -> Map
recorded model =
    let
        w =
            model.world

        map =
            model.map

        record =
            { site = w.site
            , condition =
                { murk =
                    -- 手つかずの池の濁りは約0.7。地図では、それを始めの色に揃える
                    0.95 * min 1 (World.turbidity w / 0.7)
                , plants = World.plantCover w
                , crayfish = (if Pond.climbable w.site then
                        -- 始めはほとんどいないので、この広さの池が増えきったときと比べる
                        (World.crayfishTotals w).adults / 800

                     else
                        (World.crayfishTotals w).adults / max 1 w.initialAdults
                    )
                , life = World.recovery w
                }
            , summary =
                if World.eradicated w then
                    "根絶を確認しました"

                else if Progress.aim w.site == Recover && Progress.recovered (World.goals w) then
                    "回復の目標を達成しました"

                else if Progress.aim w.site == Protect && Progress.recovered (World.goals w) then
                    "水草と生きものを守りました"

                else
                    "ザリガニを" ++ int (World.totalCaught w) ++ "匹駆除しました"
            }
    in
    { map | records = record :: List.filter (\r -> r.site /= w.site) map.records }


{-| 画面の形に合わせたパネルの置き方。どの形でも、池を画面いっぱいに描き、上端にだけ表示を重ねる
-}
type Layout
    = Wide -- 上端に1行
    | Low -- 高さの足りない横長（横向きのスマホなど）。上端に細い1行
    | Tall -- 縦長（スマホなど）。上端に2行


{-| 画面の大きさから、パネルの置き方と池の写し方を決める。
パネルの高さは docs/index.html の CSS（.wide・.low・.tall）と揃えること
-}
arrange : Site -> Flags -> ( Layout, PondScene.Stage )
arrange site screen =
    let
        on layout top bottom =
            ( layout
            , PondScene.stage site { width = screen.width, height = screen.height, top = top, bottom = bottom, pixelRatio = screen.pixelRatio }
            )
    in
    if screen.width < 0.95 * screen.height || screen.width < 700 then
        on Tall 90 14

    else if screen.height < 600 then
        on Low 44 6

    else
        on Wide 50 14


loadLooks : Site -> Cmd Msg
loadLooks site =
    let
        look season =
            Palette.load (Ground.image site season) season
    in
    Task.attempt (GotLooks site) (Task.map4 SeasonLooks (look Spring) (look Summer) (look Autumn) (look Winter))



-- UPDATE


type Msg
    = StartGame Site
    | SelectPond Site -- 地図で池を選び、説明を見る
    | Hurry -- 移動の場面をとばす
    | GotFirstMap (Result WebGL.Texture.Error Palette.Look) -- 春の地図が描けるようになった
    | PrepareFirstPond
    | GotMapLooks (Result WebGL.Texture.Error SeasonLooks)
    | GotLooks Site (Result WebGL.Texture.Error SeasonLooks)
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
    | CloseDialog
    | ReadStory Story -- 知らせや履歴を押して、解説を開く
    | Open Panel
    | PressPause -- Esc・Pキー：メニューを開け閉めする
    | LearnSkill Skill
    | Resized Int Int
    | Restart
    | Undertake Skill -- 結びの章：季節の変わり目に選んだ取り組みを始める
    | MoveOn Site -- 次のステージの池へ
    | ChooseAgain -- 地図に戻って、池を選ぶ


update : Msg -> Model -> ( Model, Cmd Msg )
update msg model =
    case msg of
        StartGame site ->
            let
                map =
                    model.map
            in
            -- 新しく始めると、地域は始めの様子に戻る
            depart
                { from = site, to = site, greeting = Welcome site, kit = Skill.starter site, leaving = Calendar.start, opening = Calendar.start, walk = 0, clock = 0 }
                { model | map = { map | records = [] } }

        SelectPond site ->
            let
                map =
                    model.map
            in
            ( { model | map = { map | selected = site } }, Cmd.none )

        Hurry ->
            case model.map.journey of
                Just journey ->
                    arrive journey model

                Nothing ->
                    ( model, Cmd.none )

        GotFirstMap result ->
            let
                map =
                    model.map
            in
            case result of
                Ok look ->
                    ( { model | map = { map | looks = Drawn { spring = look, summer = look, autumn = look, winter = look } } }
                    , Cmd.batch
                        [ Task.perform (\_ -> PrepareFirstPond) (Process.sleep 300)
                        , Task.attempt GotMapLooks
                            (Process.sleep 2500 |> Task.andThen (\_ -> Task.map3 (SeasonLooks look) (MapScene.load Summer) (MapScene.load Autumn) (MapScene.load Winter)))
                        ]
                    )

                Err _ ->
                    ( { model | map = { map | looks = Undrawable } }, Cmd.none )

        PrepareFirstPond ->
            if model.place == Nothing && model.screen == MapScreen && model.map.journey == Nothing then
                ( { model | place = Just (PondScene.prepare model.world.site) }, loadLooks model.world.site )

            else
                ( model, Cmd.none )

        GotMapLooks result ->
            let
                map =
                    model.map
            in
            case result of
                Ok looks ->
                    ( { model | map = { map | looks = Drawn looks } }, Cmd.none )

                Err _ ->
                    -- 春の色のまま使う
                    ( model, Cmd.none )

        Resized width height ->
            let
                flags =
                    model.flags

                resized =
                    { flags | width = toFloat width, height = toFloat height }

                ( layout, stage ) =
                    arrange model.world.site resized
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
                ( { model | panel = Menu (ReportTab 0) }, Cmd.none )

        Open panel ->
            ( { model | panel = panel, carrying = Nothing }, Cmd.none )

        LearnSkill skill ->
            ( command (Learn skill) Nothing model, Cmd.none )

        Frame dt ->
            let
                seconds =
                    min 100 dt / 1000

                now =
                    { model | scenery = model.scenery + seconds }

                map =
                    model.map
            in
            case ( model.screen, map.journey ) of
                ( MapScreen, Just journey ) ->
                    if journey.clock >= journey.walk + zoomSeconds then
                        arrive journey now

                    else
                        ( { now | map = { map | journey = Just { journey | clock = journey.clock + seconds } } }, Cmd.none )

                _ ->
                    ( now |> age dt |> advance dt, Cmd.none )

        GotLooks site result ->
            if site == model.world.site then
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

            else
                -- 別の池に移ったあとに届いた
                ( model, Cmd.none )

        HoverCell cell ->
            ( { model | hover = cell }, Cmd.none )

        ClickCell cell ->
            click cell model

        PressCell cell ->
            -- 罠や囲いのあるマスで押したら、ドラッグを始める（そのまま離せば普通のクリック）
            case ( model.carrying, Pond.water cell ) of
                ( Nothing, Just c ) ->
                    if WaterDict.member c model.world.traps then
                        ( { model | carrying = Just (CarryTrap c), hover = Just cell }, Cmd.none )

                    else if World.insideFence c model.world then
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

        ReadStory story ->
            ( { model | dialog = model.dialog ++ [ story ] }, Cmd.none )

        Undertake skill ->
            update CloseDialog (command (Learn skill) Nothing model)

        CloseDialog ->
            ( { model | dialog = List.drop 1 model.dialog, accumulator = 0 }, Cmd.none )

        Restart ->
            let
                map =
                    model.map
            in
            enter (Welcome model.world.site) Calendar.start (Skill.starter model.world.site) model.world.site { model | map = { map | records = [] } }

        MoveOn site ->
            depart
                { from = model.world.site
                , to = site
                , greeting = MovedOn { to = site, done = World.eradicated model.world || (Progress.aim model.world.site == Recover && Progress.recovered (World.goals model.world)) }
                , kit = World.kit model.world
                , leaving = model.world.date
                , opening = Calendar.nextSpring model.world.date
                , walk = 6
                , clock = 0
                }
                { model | map = recorded model }

        ChooseAgain ->
            let
                map =
                    recorded model
            in
            ( { model | screen = MapScreen, panel = NoPanel, dialog = [], carrying = Nothing, map = { map | selected = model.world.site } }, Cmd.none )


{-| 池を押したとき：そこを探る
-}
click : Cell -> Model -> ( Model, Cmd Msg )
click cell model =
    case Pond.water cell of
        Nothing ->
            ( { model | toast = Just { text = "池の中を選んでください", age = 0 } }, Cmd.none )

        Just c ->
            if World.insideFence c model.world then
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
                                { text = Skill.icon skill ++ " " ++ learnedToast (round gained) skill
                                , age = 0
                                }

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


{-| 習得したときの知らせ
-}
learnedToast : Int -> Skill -> String
learnedToast gained skill =
    case skill of
        FishingDay ->
            "釣り大会で " ++ String.fromInt gained ++ " 匹釣れました"

        WeedFence ->
            "浅場を囲い、中に水草の苗を植えました"

        RefugeTub ->
            "池のそばに、水草を植えた容器を置きました"

        _ ->
            if Skill.carp skill > 0 then
                "コイを" ++ String.fromInt (Skill.carp skill) ++ "匹放しました"

            else
                "「" ++ Skill.label skill ++ "」を習得しました"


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


{-| 時間が流れているか。罠や囲いを持ち上げている間も止める。ドラッグ中に解説が割り込むと、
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
    not model.flags.calm
        && (case model.screen of
                Playing ->
                    currentLook model /= Nothing

                MapScreen ->
                    case model.map.looks of
                        Drawn _ ->
                            True

                        _ ->
                            False
           )



-- VIEW


view : Model -> Html Msg
view model =
    case model.screen of
        MapScreen ->
            mapView model

        Playing ->
            div [ class ("game " ++ layoutClass model.layout) ]
                [ div [ class "stage" ] [ pond model, toastView model ]
                , div [ class "top" ]
                    [ div [ class "top-bar" ]
                        [ dateView model.world, recoveryView model.world, caughtCount model.world, menuButtons model.world ]
                    , newsView model
                    ]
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


{-| ポーズメニュー：季節のレポート・スキル・駆除・水辺・できごとを、タブで切り替える。開いている間は時間が止まる
-}
menuView : Model -> Html Msg
menuView model =
    case model.panel of
        NoPanel ->
            text ""

        Leaving ->
            div [ class "overlay" ]
                [ div [ class "dialog plan" ]
                    [ h2 [] [ text "🏞️ 池を選びなおしますか？" ]
                    , p [] [ text "地域の地図に戻ります。この池の活動はここで終わりになり、続きからは遊べません。" ]
                    , div [ class "dialog-buttons" ]
                        [ button [ class "start", onClick (Open NoPanel) ] [ text "この池を続ける" ]
                        , button [ onClick ChooseAgain ] [ text "池を選びなおす" ]
                        ]
                    ]
                ]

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

                isCatch =
                    case tab of
                        CatchTab _ ->
                            True

                        _ ->
                            False
            in
            div [ class "overlay" ]
                [ div [ class "dialog menu", attribute "role" "dialog", attribute "aria-label" "ポーズメニュー" ]
                    [ div [ class "menu-head" ]
                        [ Html.nav [ class "tabs" ]
                            [ tabButton "📋" "レポート" isReport (ReportTab 0)
                            , tabButton "🌳" "スキル" isSkill (SkillTab Nothing)
                            , tabButton "🦞" "駆除" isCatch (CatchTab Throughout)
                            , tabButton "🌿" "水辺" (tab == ShoreTab) ShoreTab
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

                        CatchTab picked ->
                            catchesTab picked model.world

                        ShoreTab ->
                            shoreTab model.world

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
                    [ div [ class "panel" ] [ reportTable w r ]
                    , goalsPanel w
                    , div [ class "stack" ] [ conditionPanel w, belongingsPanel w ]
                    ]
                , div [ class "dialog-buttons" ] [ button [ class "secondary-button", onClick (Open Leaving) ] [ text "池を選びなおす" ] ]
                ]

        ( _, Just r ) ->
            div []
                [ heading (Report.icon r ++ " " ++ Report.title r)
                , div [ class "panel past-report" ]
                    (reportTable w r :: List.map (\t -> p [] [ text t ]) (Report.changes r) ++ reportTroubles r)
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
            List.any (\s -> World.learnable s w == Ok ()) (Skill.all w.site)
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
        , div [ class "ware-progress", style "width" (pct (World.nextPoint w).progress) ] []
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
    case ( currentLook model, model.place, model.looks ) of
        ( Just look, Just place, _ ) ->
            PondScene.view { look = look, time = model.scenery, stage = model.stage, place = place } config model.world

        ( _, _, Unavailable ) ->
            div [ class "pond-note" ] [ text "この池は WebGL で描いています。お使いの環境では WebGL が使えないため、表示できません。別のブラウザか、ブラウザの「ハードウェア アクセラレーション」を有効にしてお試しください。" ]

        _ ->
            div [ class "pond-note" ] [ text "池を準備しています…" ]


{-| いまの季節の見た目
-}
lookOf : Season -> SeasonLooks -> Palette.Look
lookOf season looks =
    case season of
        Spring ->
            looks.spring

        Summer ->
            looks.summer

        Autumn ->
            looks.autumn

        Winter ->
            looks.winter


currentLook : Model -> Maybe Palette.Look
currentLook model =
    case model.looks of
        Ready looks ->
            Just (lookOf (Calendar.season model.world.date) looks)

        _ ->
            Nothing


{-| 地域の地図：立体の谷に3つの池の名札を立て、選んだ池の説明を添える。
余白（`left`・`top`・`bottom`）は、docs/index.html の CSS（.map-screen）と揃えること
-}
mapView : Model -> Html Msg
mapView model =
    let
        { flags, map } =
            model

        ( left, top, bottom ) =
            case model.layout of
                Wide ->
                    ( 380, 20, 20 )

                Low ->
                    ( 310, 6, 6 )

                Tall ->
                    ( 0, 110, 250 )

        ( walked, zoomed ) =
            case map.journey of
                Just j ->
                    ( if j.walk > 0 then
                        clamp 0 1 (j.clock / j.walk)

                      else
                        1
                    , clamp 0 1 ((j.clock - j.walk) / zoomSeconds)
                    )

                Nothing ->
                    ( 0, 0 )

        stage =
            MapScene.stage
                { width = flags.width, height = flags.height, left = left, top = top, bottom = bottom, pixelRatio = flags.pixelRatio }
                (Maybe.map (\j -> ( j.to, zoomed )) map.journey)

        date =
            case map.journey of
                Just j ->
                    Calendar.add (round (walked * toFloat (Calendar.daysBetween j.leaving j.opening))) j.leaving

                Nothing ->
                    Calendar.start

        season =
            Calendar.season date

        scene =
            case map.looks of
                Drawn looks ->
                    MapScene.view
                        { look = lookOf season looks
                        , time = model.scenery
                        , stage = stage
                        , atlas = map.atlas
                        , season = season
                        , walkers =
                            case map.journey of
                                Just j ->
                                    if j.walk > 0 then
                                        MapScene.OnTheWay { from = j.from, to = j.to } walked

                                    else
                                        MapScene.At j.to

                                Nothing ->
                                    MapScene.At map.selected
                        , condition = \site -> recordOf site map |> Maybe.map .condition |> Maybe.withDefault (MapScene.untouched site)
                        }

                Drawing ->
                    div [ class "map-note" ] [ text "地図を準備しています…" ]

                Undrawable ->
                    div [ class "map-note" ] [ text "この地図と池は WebGL で描いています。お使いの環境では WebGL が使えないため、表示できません。別のブラウザか、ブラウザの「ハードウェア アクセラレーション」を有効にしてお試しください。" ]

        pinOf index site =
            let
                at =
                    MapScene.pin stage site
            in
            button
                [ classList [ ( "map-pin", True ), ( "selected", site == map.selected ) ]
                , style "left" (pixels at.x)
                , style "top" (pixels at.y)
                , attribute "aria-pressed" (if site == map.selected then "true" else "false")
                , onClick (SelectPond site)
                ]
                [ span [ class "stage-number" ] [ text (String.fromInt (index + 1)) ], text (Pond.siteName site) ]
    in
    div [ class ("map-screen " ++ layoutClass model.layout) ]
        (scene
            :: (case map.journey of
                    Nothing ->
                        [ div [ class "map-title" ]
                            [ h1 [] [ text "ため池よみがえり大作戦" ]
                            , p [] [ text "アメリカザリガニ駆除シミュレーション" ]
                            ]
                        , if map.looks == Undrawable then
                            text ""

                          else
                            div [ class "map-pins" ] (List.indexedMap pinOf Pond.sites)
                        , mapCard map
                        ]

                    Just j ->
                        if j.walk > 0 then
                            [ div [ class "map-journey" ]
                                [ div [ class "pill date" ] [ text ("📅 " ++ Calendar.format date ++ "（" ++ Calendar.seasonLabel season ++ "）") ]
                                , div [ class "pill" ] [ text (Pond.siteName j.to ++ "へ") ]
                                , button [ class "map-skip", onClick Hurry ] [ text "とばす" ]
                                ]
                            ]

                        else
                            []
               )
        )


pixels : Float -> String
pixels v =
    String.fromInt (round v) ++ "px"


recordOf : Site -> Map -> Maybe Record
recordOf site map =
    List.filter (\r -> r.site == site) map.records |> List.head


{-| 選んだ池の説明。広さ・深さ・目標と、どんな池かを見せる
-}
mapCard : Map -> Html Msg
mapCard map =
    let
        site =
            map.selected

        size =
            String.fromInt (10 * round (Pond.squareMeters site / 10))

        depth =
            String.fromFloat (toFloat (round (Pond.deepest site * 100)) / 100)

        goal =
            case Progress.aim site of
                Recover ->
                    "生態系の回復（根絶でも達成）"

                Protect ->
                    "水草と生きものを守る"

                Eradicate ->
                    "根絶"

        character =
            case site of
                Pond.TerracePond ->
                    "下の棚田に水を送る池です。はじめは手づかみだけ。捕まえた数でスキルを選び、自分の腕を磨きます。習得したスキルは、次の池でも使えます。"

                Pond.ValleyPond ->
                    "谷をせき止めた、大きなため池です。仲間を集め、罠を増やし、水辺を育てます。ここから始めるときは、スキルポイントを" ++ String.fromInt (Skill.starter site).points ++ "持って始めます。"

                Pond.FringePond ->
                    "里のはずれの、水草と生きものが残る池です。下の大きな池から、水路を上ってザリガニが入ってきます。仲間と取り組むことを季節ごとに選び、1年を見届けます。各地で実際に行われている活動も紹介します。"
    in
    div [ class "map-card" ]
        [ p [ class "map-intro" ] [ text "里山のため池でアメリカザリガニが大繁殖し、水草も、メダカやトンボのヤゴも姿を消しつつあります。地域の仲間と、池の生きものを取り戻しましょう。" ]
        , h2 [] [ text (Pond.siteName site) ]
        , p [ class "map-facts" ]
            [ span [] [ text ("🏁 " ++ goal) ]
            , span [] [ text ("広さ 約" ++ size ++ "m²・深さ 最大" ++ depth ++ "m") ]
            , span [] [ text ("📅 " ++ String.fromInt (Progress.years site) ++ "年") ]
            ]
        , p [] [ text character ]
        , case recordOf site map of
            Just r ->
                p [ class "map-record" ] [ text ("これまでの活動：" ++ r.summary) ]

            Nothing ->
                text ""
        , button [ class "start", onClick (StartGame site) ] [ text "この池から始める" ]
        , if List.isEmpty map.records then
            text ""

          else
            p [ class "hint" ] [ text "始めると、地域は最初の様子に戻ります。" ]
        , Html.details []
            [ Html.summary [] [ text "遊びかた" ]
            , p [] [ text "🖱️ 池をクリックしてザリガニを捕まえる" ]
            , p [] [ text "🌳 スキルツリーで、できることを増やす" ]
            , p [] [ text "⏸ 季節のレポートや、駆除と水辺の記録は「メニュー」で確認（時間が止まります）" ]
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


{-| これまでに駆除したザリガニの数と、先週の分。
残っている数は現実の池では数えられないので、「生息数の推定」を習得したときだけ、先週の分の代わりに出す
-}
caughtCount : World -> Html Msg
caughtCount w =
    div [ class "pill crayfish-count", title "これまでに駆除したアメリカザリガニの数。手段や大きさの内訳は「メニュー」で見られます" ]
        [ span [] [ text "🦞 駆除", span [ class "caught-word" ] [ text "したザリガニ" ], text " ", span [ class "num" ] [ text (int (World.totalCaught w)) ], text "匹" ]
        , if World.eradicated w then
            span [ class "pill-note" ] [ text "🎉 根絶" ]

          else
            case ( World.estimate w, World.weeklyCatches w ) of
                ( Just remaining, _ ) ->
                    span [ class "pill-note" ] [ text ("残り約" ++ approx (Crayfish.total remaining) ++ "匹") ]

                ( Nothing, lastWeek :: _ ) ->
                    span [ class "pill-note" ] [ text ("先週 " ++ int (Catches.total lastWeek) ++ "匹") ]

                _ ->
                    text ""
        ]


{-| 推定した数
-}
approx : Float -> String
approx =
    Report.approximate >> String.fromInt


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


{-| いまの池：季節のレポートの表にない数字（水温・水位・これまでの駆除と、先週の手間あたりの捕獲）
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

        total =
            Catches.sumRows (Catches.table w.caught)

        -- 先週、同じ手間で捕れた数
        rates =
            case World.weeklyCatches w of
                lastWeek :: _ ->
                    List.filterMap (\means -> Maybe.map2 (rate means) (Catches.effortLabel means) (Catches.perEffort means lastWeek)) Catches.allMeans

                [] ->
                    []

        rate means unit n =
            Catches.icon means ++ " " ++ Catches.label means ++ unit ++ "あたり " ++ Catches.decimal n ++ "匹"
    in
    div [ class "panel status" ]
        [ h3 [] [ text "💧 いまの池" ]
        , div [ class "stat", title "表層水温。ザリガニの活性を左右します" ]
            [ text ("🌡️ 水温 " ++ String.fromInt (round temperature) ++ "℃（ザリガニは" ++ activityText ++ "）") ]
        , div [ class "stat", title "水の透明度。ザリガニやコイが泥をかき回すと濁り、水草が戻ると澄みます。濁ると光が届かず水草が育ちにくくなります" ]
            [ text ("🌊 " ++ Water.label w.water ++ "・水は" ++ clarityText (World.transparency w)) ]
        , div [ class "stat" ]
            [ text ("🦞 これまでの駆除 " ++ String.fromInt total.total ++ "匹")
            , if total.brooding > 0 then
                span [ class "catch-breakdown" ] [ text ("（うち抱卵メス " ++ String.fromInt total.brooding ++ "匹）") ]

              else
                text ""
            ]
        , case World.estimate w of
            Just remaining ->
                div [ class "stat", title "駆除の記録から推定した数です。週に1回更新します" ]
                    [ text ("📊 残りの推定 約" ++ approx (Crayfish.total remaining) ++ "匹")
                    , div [ class "catch-breakdown" ]
                        [ text
                            ("稚ザリ "
                                ++ approx (Crayfish.get Juvenile remaining)
                                ++ "・S "
                                ++ approx (Crayfish.get Subadult remaining)
                                ++ "・M "
                                ++ approx (Crayfish.adultsOf Medium remaining)
                                ++ "・L "
                                ++ approx (Crayfish.adultsOf Large remaining)
                                ++ "（うち抱卵メス "
                                ++ approx (Crayfish.brooding remaining)
                                ++ "）"
                            )
                        ]
                    ]

            Nothing ->
                text ""
        , if List.isEmpty rates then
            text ""

          else
            div [ class "stat", title "同じ手間で捕れた数（CPUE）。実際の駆除でも、ザリガニが減ったかどうかの目安に使われます" ]
                (text "🔎 先週、同じ手間で捕れた数" :: List.map (\t -> div [ class "catch-breakdown" ] [ text t ]) rates)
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



{-| 時間を止めて開く画面への入口
-}
menuButtons : World -> Html Msg
menuButtons w =
    div [ class "panel-buttons" ]
        [ treeButton w
        , button [ class "details-button", attribute "aria-label" "メニュー", title "時間を止めて、レポート・スキル・駆除と水辺の記録・できごとを見る（Esc）", onClick (Open (Menu (ReportTab 0))) ]
            [ span [ class "pause-mark" ] [], span [ class "details-word" ] [ text "メニュー" ] ]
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
            chip (M.handIcon hand) (M.handLabel hand) (Catch (M.handTool hand))
                "クリックで探る"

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
                        "うち2部屋 " ++ String.fromInt (World.trapsPlaced M.ContinuousTrap w)

                     else
                        "ドラッグで動かす"
                    )
    in
    div [ class "panel belongings" ]
        [ h3 [] [ text "🎒 持ち物と協力者" ]
        , div [ class "tools" ] [ handChip, spadeChip, trapChip ]
        , div [ class "crew" ]
            [ text ("👥 協力者 " ++ String.fromInt crew.volunteers ++ "人（「仲間」の枝のスキルで増える）") ]
        , PondScene.legend
        ]


{-| 池の回復の度合い
-}
recoveryView : World -> Html Msg
recoveryView w =
    div [ class "pill pond-recovery", title "水草・在来の生きもの・水の澄み具合が戻った（残っている）度合いです" ]
        [ span [] [ text "🌿 ", span [ class "recovery-word" ] [ text (recoveryLabel w) ] ]
        , div [ class "bar" ] [ div [ class "fill", style "width" (pct (World.recovery w)) ] [] ]
        , span [ class "num" ] [ text (int (100 * World.recovery w) ++ "%") ]
        ]


{-| 守る池では、始めから豊かなので「回復」とは呼ばない
-}
recoveryLabel : World -> String
recoveryLabel w =
    if Progress.aim w.site == Protect then
        "池の豊かさ"

    else
        "池の回復"


pct : Float -> String
pct ratio =
    String.fromFloat (100 * clamp 0 1 ratio) ++ "%"



-- PANELS


{-| 積み上げグラフの1層。色と名前と、週ごとの記録から値を取り出す関数
-}
type alias Layer record =
    { name : String, color : String, pick : record -> Float }


{-| 手段の色。隣り合う色が、色覚の違いによらず見分けられる並びにしてある（順番を変えたら、確かめなおす）
-}
meansLayers : List (Layer Catches)
meansLayers =
    let
        color means =
            case means of
                ByHand ->
                    "#257de0"

                ByNet ->
                    "#f47230"

                ByClub ->
                    "#00b894"

                ByDigging ->
                    "#f2a600"

                ByTrap ->
                    "#ee7fac"

                ByDerby ->
                    "#008a17"

                ByDraining ->
                    "#6a4ce2"

                ByWaterway ->
                    "#ec4647"
    in
    List.map (\means -> { name = Catches.label means, color = color means, pick = Catches.got means >> Crayfish.total }) Catches.allMeans


sizeLayers : List (Layer Crayfish.Census)
sizeLayers =
    [ { name = "稚ザリ", color = "#eda092", pick = Crayfish.get Juvenile }
    , { name = "S", color = "#df6f5e", pick = Crayfish.get Subadult }
    , { name = "M", color = "#bd3a30", pick = Crayfish.adultsOf Medium }
    , { name = "L", color = "#7d1010", pick = Crayfish.adultsOf Large }
    ]


{-| 積み上げグラフと凡例（いまの数と割合）。`records` は古い順。凡例は、グラフの積み上げと同じく上から並べる
-}
layeredChart : String -> List (Layer record) -> List ( String, Int ) -> List record -> Html Msg
layeredChart name layers counts records =
    let
        used =
            present counts layers
    in
    div [ class "crayfish-chart" ]
        [ div [ style "height" "110px" ]
            [ Charts.stacked { w = 240, h = 110, label = name } (List.map (\layer -> { color = layer.color, values = List.map layer.pick records }) used) ]
        , legend used counts
        ]


{-| 1匹でも数えた層だけ
-}
present : List ( String, Int ) -> List (Layer record) -> List (Layer record)
present counts =
    List.filter (\layer -> countOf layer.name counts > 0)


countOf : String -> List ( String, Int ) -> Int
countOf name counts =
    counts |> List.filter (\( n, _ ) -> n == name) |> List.map Tuple.second |> List.sum


{-| 凡例：層の名前・数・割合。グラフの積み上げと同じく上から並べる
-}
legend : List (Layer record) -> List ( String, Int ) -> Html Msg
legend layers counts =
    let
        whole =
            List.sum (List.map Tuple.second counts)

        row layer =
            div [ class "legend-group" ]
                [ span [ class "legend-item legend-name" ] [ span [ class "swatch", style "background" layer.color ] [], text layer.name ]
                , span [ class "num legend-total" ] [ text (String.fromInt (countOf layer.name counts) ++ "匹") ]
                , span [ class "num" ] [ text (int (100 * toFloat (countOf layer.name counts) / toFloat (max 1 whole)) ++ "%") ]
                ]
    in
    div [ class "chart-legend" ] (List.map row (List.reverse layers))


{-| 期間ごとの駆除数。手段は季節ごと、大きさは月ごとに並べる。棒を押すと、その期間の内訳を凡例に出す（もう一度押すと全期間に戻る）
-}
harvestPanel : Span -> World -> Html Msg
harvestPanel picked w =
    let
        -- 続けて遊んで長くなったら、棒が細くなりすぎないように新しい6年分だけを描く
        seasons =
            List.reverse (List.take 24 (World.reportSoFar w :: w.reports))

        months =
            List.reverse (List.take 72 (World.monthlyCatches w))

        at i list =
            List.drop i list |> List.head

        nameOf r =
            String.fromInt r.year ++ "年目の" ++ Calendar.seasonLabel r.season

        monthOf m =
            String.fromInt (Calendar.month m.lastDay) ++ "月"

        yearOf m =
            String.fromInt (Calendar.gameYear m.lastDay) ++ "年目"

        chosen =
            case picked of
                Throughout ->
                    Nothing

                InSeason i ->
                    at i seasons |> Maybe.map (\r -> { name = nameOf r, caught = r.caught })

                InMonth i ->
                    at i months |> Maybe.map (\m -> { name = yearOf m ++ "の" ++ monthOf m, caught = m.caught })

        pickedSeasons =
            case picked of
                InSeason i ->
                    [ i ]

                _ ->
                    []

        -- 季節を選んでいるときは、その季節の月をすべて目立たせる
        pickedMonths =
            case picked of
                Throughout ->
                    []

                InSeason i ->
                    let
                        belongs r ( _, m ) =
                            Calendar.season m.lastDay == r.season && Calendar.seasonYear m.lastDay == r.year
                    in
                    at i seasons
                        |> Maybe.map (\r -> List.indexedMap Tuple.pair months |> List.filter (belongs r) |> List.map Tuple.first)
                        |> Maybe.withDefault []

                InMonth i ->
                    [ i ]

        meansCounts caught =
            Catches.table caught |> List.map (Tuple.mapBoth Catches.label .total)

        sizesOf row =
            [ ( "稚ザリ", row.juvenile ), ( "S", row.subadult ), ( "M", row.medium ), ( "L", row.large ) ]

        sizeCounts caught =
            sizesOf (Catches.sumRows (Catches.table caught))

        listed counts =
            counts |> List.filter (\( _, n ) -> n > 0) |> List.map (\( n, k ) -> n ++ String.fromInt k) |> String.join "・"

        shown =
            chosen |> Maybe.map .caught |> Maybe.withDefault w.caught

        whole =
            Catches.sumRows (Catches.table w.caught)

        now =
            Catches.sumRows (Catches.table shown)

        detailOf name sum counts =
            name
                ++ "："
                ++ String.fromInt sum
                ++ "匹"
                ++ (if sum > 0 then
                        "（" ++ listed counts ++ "）"

                    else
                        ""
                   )

        seasonColumn r sum counts parts =
            { group = String.fromInt r.year ++ "年目"
            , tick = Calendar.seasonLabel r.season
            , detail = detailOf (nameOf r) sum counts
            , sum = sum
            , parts = parts
            }

        totalOf caught =
            (Catches.sumRows (Catches.table caught)).total

        meansBySeason =
            let
                used =
                    present (meansCounts w.caught) meansLayers

                column r =
                    seasonColumn r (totalOf r.caught) (meansCounts r.caught) (List.map (\layer -> { color = layer.color, value = layer.pick r.caught }) used)
            in
            div [ class "harvest-chart" ]
                [ span [ class "section-label" ] [ text "手段ごと（季節別）" ]
                , div [ class "harvest-beside" ]
                    [ Charts.columns { label = "手段ごとの、季節別の駆除数", picked = pickedSeasons, onPick = pick << InSeason } (List.map column seasons)
                    , legend used (meansCounts shown)
                    ]
                ]

        sizesByMonth =
            let
                column m =
                    { group = yearOf m
                    , tick = String.fromInt (Calendar.month m.lastDay)
                    , detail = detailOf (yearOf m ++ "の" ++ monthOf m) (totalOf m.caught) (sizeCounts m.caught)
                    , sum = totalOf m.caught
                    , parts = List.map (\layer -> { color = layer.color, value = layer.pick (Catches.census m.caught) }) sizeLayers
                    }
            in
            div [ class "harvest-chart harvest-months" ]
                [ span [ class "section-label" ] [ text "大きさごと（月別）" ]
                , Charts.columns { label = "大きさごとの、月別の駆除数", picked = pickedMonths, onPick = pick << InMonth } (List.map column months)
                , sizeLine (sizeCounts shown)
                ]

        -- 大きさごとの数を1行に並べる（色の見本を兼ねる）
        sizeLine counts =
            let
                count layer ( name, n ) =
                    span [ class "legend-item" ]
                        [ span [ class "swatch", style "background" layer.color ] [], text name, span [ class "num" ] [ text (String.fromInt n) ] ]
            in
            div [ class "legend-items size-line" ] (List.map2 count sizeLayers counts)

        -- これまでに使った手段ごとに、季節 × 大きさ。下の数は、選んだ季節か、これまでの合計
        meansChart ( means, _ ) =
            let
                rowIn caught =
                    Catches.table caught |> List.filter (Tuple.first >> (==) means) |> Catches.sumRows

                row =
                    rowIn shown

                column r =
                    seasonColumn r
                        (rowIn r.caught).total
                        (sizesOf (rowIn r.caught))
                        (List.map (\layer -> { color = layer.color, value = layer.pick (Catches.got means r.caught) }) sizeLayers)
            in
            div []
                [ div [ class "means-head" ] [ Html.strong [] [ text (Catches.label means) ], span [ class "num" ] [ text (String.fromInt row.total ++ "匹") ] ]
                , Charts.columns { label = Catches.label means ++ "で捕れた大きさの、季節ごとの数", picked = pickedSeasons, onPick = pick << InSeason } (List.map column seasons)
                , sizeLine (sizesOf row)
                ]

        pick span =
            Open
                (Menu
                    (CatchTab
                        (if picked == span then
                            Throughout

                         else
                            span
                        )
                    )
                )

        notes =
            [ if List.length w.reports >= 24 then
                "グラフは新しい6年分です。"

              else
                ""
            , case w.reports |> List.reverse |> List.head of
                Just r ->
                    if r.days < 60 && List.length w.reports < 24 then
                        "始めの春は、5月だけの数です。"

                    else
                        ""

                Nothing ->
                    ""
            , "右端の" ++ Calendar.seasonLabel (Calendar.season w.date) ++ "と" ++ String.fromInt (Calendar.month w.date) ++ "月は、まだ途中です。"
            , if now.brooding > 0 then
                "M・Lのうち、抱卵メスは" ++ String.fromInt now.brooding ++ "匹。"

              else
                ""
            ]
    in
    div [ class "panel harvest" ]
        [ div [ class "panel-head" ] [ h3 [] [ text "🦞 これまでの駆除" ], span [ class "num" ] [ text (String.fromInt whole.total ++ "匹") ] ]
        , if whole.total == 0 then
            p [ class "hint" ] [ text "まだ記録がありません" ]

          else
            div []
                [ p [ class "harvest-scope" ]
                    (case chosen of
                        Just r ->
                            [ Html.strong [] [ text (r.name ++ " " ++ String.fromInt now.total ++ "匹") ], text "　もう一度押すと、合計に戻ります" ]

                        Nothing ->
                            [ Html.strong [] [ text "これまでの合計" ], text "　棒を押すと、その期間の内訳が出ます" ]
                    )
                , div [ class "harvest-charts" ] [ meansBySeason, sizesByMonth ]
                , div [ class "harvest-means" ]
                    [ span [ class "section-label" ] [ text "手段ごとの、捕れた大きさ（季節別）" ]
                    , span [ class "hint" ] [ text "　目盛りは手段ごとに違います" ]
                    , div [ class "means-charts" ] (List.map meansChart (Catches.table w.caught))
                    ]
                , p [ class "hint" ] [ text (String.concat notes) ]
                ]
        ]


{-| 手段 × 大きさの表。手間あたりの数（罠は1個1日、ほかは1回）も添える
-}
catchTable : Catches -> Html Msg
catchTable caught =
    let
        rows =
            Catches.table caught

        cells name r last =
            Html.tr []
                (Html.th [] [ text name ]
                    :: Html.td [ class "catch-total" ] [ text (String.fromInt r.total) ]
                    :: List.map (\n -> Html.td [] [ text (String.fromInt n) ]) [ r.juvenile, r.subadult, r.medium, r.large ]
                    ++ [ Html.td [] [ text last ] ]
                )

        each means =
            Catches.perEffort means caught |> Maybe.map Catches.decimal |> Maybe.withDefault "–"

        whole =
            Catches.sumRows rows
    in
    div [ class "catch-table" ]
        [ Html.table []
            [ Html.thead [] [ Html.tr [] (List.map (\t -> Html.th [] [ text t ]) [ "", "合計", "稚ザリ", "S", "M", "L", "1回あたり" ]) ]
            , Html.tbody []
                (List.map (\( means, r ) -> cells (Catches.label means) r (each means)) rows
                    ++ (if List.length rows > 1 then
                            [ cells "合計" whole "" ]

                        else
                            []
                       )
                )
            ]
        , p [ class "hint" ]
            [ text
                ((if whole.brooding > 0 then
                    "M・Lのうち抱卵メスは" ++ String.fromInt whole.brooding ++ "匹。"

                  else
                    ""
                 )
                    ++ (if List.any (Tuple.first >> (==) ByTrap) rows then
                            "罠は1個1日あたりの数。"

                        else
                            ""
                       )
                )
            ]
        ]


int : Float -> String
int x =
    String.fromInt (round x)


goalsPanel : World -> Html Msg
goalsPanel w =
    let
        goals =
            World.goals w

        heading =
            case Progress.aim w.site of
                Recover ->
                    "生態系回復の目標"

                Protect ->
                    "守りたい生きもの"

                Eradicate ->
                    "根絶の目標"

        ( rows, hint ) =
            case Progress.aim w.site of
                Recover ->
                    ( List.map goalRow goals, "すべて達成すると、この池はよみがえります。ザリガニの根絶でもクリア" )

                Protect ->
                    ( List.map goalRow goals, "ザリガニは毎年入ってくるので、根絶は目標にしません" )

                Eradicate ->
                    ( [ goalRow
                            { label = "1匹も捕れない日が続く"
                            , current =
                                if World.eradicated w then
                                    toFloat Progress.quietDays

                                else
                                    toFloat w.quiet.days
                            , target = toFloat Progress.quietDays
                            , unit = "日"
                            }
                      ]
                    , "この日数に届いたら、みんなで一斉に調べます。見つからなければ根絶です。ザリガニが動く季節に、探るか罠を置いた日だけを数えます"
                    )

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
        [ h3 [] [ text ("🏁 " ++ heading) ]
        , div [] rows
        , p [ class "hint" ] [ text hint ]
        ]


{-| ザリガニの駆除の記録
-}
catchesTab : Span -> World -> Html Msg
catchesTab picked w =
    let
        weeks =
            List.reverse (World.weeklyCatches w)

        -- 残りの推定。推定を始めてからの分だけを描く
        remainingPanel now =
            div [ class "panel" ]
                [ div [ class "panel-head" ] [ h3 [] [ text "📊 残りの推定" ], span [ class "num" ] [ text ("約" ++ approx (Crayfish.total now) ++ "匹") ] ]
                , layeredChart "残っているザリガニの推定"
                    sizeLayers
                    (List.map (\layer -> ( layer.name, Report.approximate (layer.pick now) )) sizeLayers)
                    (w.history |> List.filter .surveyed |> List.reverse |> List.map .crayfish)
                , p [ class "hint" ] [ text ("推定を始めてからの推移（週に1回更新）。M・Lのうち、抱卵メスは約" ++ approx (Crayfish.brooding now) ++ "匹") ]
                ]

        -- 使った週だけをつないだ、手間あたりの捕獲の推移
        rateSeries ( means, color ) =
            case ( Catches.effortLabel means, List.filterMap (Catches.perEffort means) weeks ) of
                ( Just unit, (_ :: _) as values ) ->
                    let
                        name =
                            Catches.label means ++ "（" ++ unit ++ "あたり）"
                    in
                    [ div [ class "series" ]
                        [ div [ class "series-label" ] [ span [] [ text name ], span [ class "num" ] [ text (values |> List.reverse |> List.head |> Maybe.map Catches.decimal |> Maybe.withDefault "") ] ]
                        , Charts.sparkline { color = color, w = 200, h = 30, label = name } values
                        ]
                    ]

                _ ->
                    []

        rates =
            List.map2 (\means layer -> ( means, layer.color )) Catches.allMeans meansLayers |> List.concatMap rateSeries
    in
    div [ class "more" ]
        [ harvestPanel picked w
        , World.estimate w |> Maybe.map remainingPanel |> Maybe.withDefault (text "")
        , div [ class "panel" ]
            (h3 [] [ text "🔎 週ごとの駆除" ]
                :: div [ class "series" ]
                    [ div [ class "series-label" ] [ span [] [ text "1週間の駆除" ], span [ class "num" ] [ text ((List.reverse weeks |> List.head |> Maybe.map (Catches.total >> int) |> Maybe.withDefault "0") ++ "匹") ] ]
                    , Charts.sparkline { color = "#c0392b", w = 200, h = 30, label = "1週間の駆除" } (List.map Catches.total weeks)
                    ]
                :: rates
                ++ (if List.isEmpty rates then
                        []

                    else
                        [ p [ class "hint" ] [ text "同じ手間で捕れる数は、池のザリガニが減るほど少なくなります。水温や、技・罠の改良でも変わります。残っている数は数えられないので、実際の駆除でもこれを目安にします。" ] ]
                   )
            )
        ]


{-| 在来の生きものと水辺の、始めからの推移（週ごと）
-}
shoreTab : World -> Html Msg
shoreTab w =
    let
        history =
            List.reverse w.history

        series label color pick current =
            div [ class "series" ]
                [ div [ class "series-label" ] [ span [] [ text label ], span [ class "num" ] [ text current ] ]
                , Charts.sparkline { color = color, w = 200, h = 30, label = label } (List.map pick history)
                ]

        native n color =
            series (Natives.label n) color (\s -> Natives.get n s.natives) (int (Natives.get n w.natives))
    in
    div [ class "more shore" ]
        [ div [ class "panel" ]
            [ h3 [] [ text "🐟 在来の生きもの" ]
            , div [ class "shore-series" ] (List.map (\n -> native n "#2a6f97") Natives.all)
            ]
        , div [ class "panel" ]
            [ h3 [] [ text "🌿 水草・透明度・コイ" ]
            , div [ class "shore-series" ]
                [ series "水草の被度" "#3f8f3a" (\s -> s.plantCover * 100) (int (World.plantCover w * 100) ++ "%")
                , series "透明度" "#4a90b8" .transparency (int (World.transparency w) ++ "cm")
                , series "コイ" "#b26a1e" (\s -> toFloat s.carp) (String.fromInt w.carp)
                ]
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
reportTable : World -> Report -> Html Msg
reportTable w r =
    let
        row label unit f =
            Html.tr []
                [ Html.th [] [ text label ]
                , Html.td [] [ text (String.fromInt (f r.start) ++ unit) ]
                , Html.td [] [ text "→" ]
                , Html.td [] [ text (String.fromInt (f r.end) ++ unit) ]
                ]

        remainingText mark =
            mark.remaining |> Maybe.map (\n -> "約" ++ String.fromInt n ++ "匹") |> Maybe.withDefault "–"

    in
    div [ class "season-report" ]
        [ Html.table []
            [ Html.thead [] [ Html.tr [] [ Html.th [] [], Html.th [] [ text r.start.date ], Html.th [] [], Html.th [] [ text r.end.date ] ] ]
            , Html.tbody []
                [ row (recoveryLabel w) "%" .recovery
                , row "水草" "%" .plantCover
                , row "透明度" "cm" .transparency
                , row "協力者" "人" .volunteers
                , row "罠" "個" .traps
                , case r.end.remaining of
                    Just _ ->
                        Html.tr []
                            [ Html.th [] [ text "残りの推定" ]
                            , Html.td [] [ text (remainingText r.start) ]
                            , Html.td [] [ text "→" ]
                            , Html.td [] [ text (remainingText r.end) ]
                            ]

                    Nothing ->
                        text ""
                ]
            ]
        , p [ class "report-caught" ]
            [ text ("🦞 この" ++ Calendar.seasonLabel r.season ++ "に駆除したザリガニ ")
            , Html.strong [] [ text (int (Catches.total r.caught) ++ "匹") ]
            ]
        , if round (Catches.total r.caught) > 0 then
            catchTable r.caught

          else
            text ""
        , if Pond.climbable w.site then
            p [ class "report-caught" ]
                [ text "🌾 水路を上って池に入った "
                , Html.strong [] [ text (String.fromInt (r.end.entered - r.start.entered) ++ "匹") ]
                , text "　水路で止めた "
                , Html.strong [] [ text (int (Crayfish.total (Catches.got ByWaterway r.caught)) ++ "匹") ]
                ]

          else
            text ""
        ]


{-| 結びの章：各地の活動の紹介
-}
activityView : Activity.Activity -> Html Msg
activityView a =
    div [ class "activity" ]
        [ h3 [] [ text "実際の活動から" ]
        , p [] [ Html.strong [] [ text (a.place ++ "　" ++ a.title) ] ]
        , p [] [ text a.body ]
        , p [ class "activity-source" ] [ text Activity.source ]
        ]


{-| 結びの章：次の季節に、仲間と取り組むことを選ぶ
-}
undertakings : World -> List Skill -> Html Msg
undertakings w choices =
    let
        choice s =
            button [ class "undertaking", onClick (Undertake s) ]
                [ span [ class "node-icon" ] [ text (Skill.icon s) ]
                , span []
                    [ Html.strong [] [ text (Skill.label s) ]
                    , text (Skill.description s)
                    ]
                ]
    in
    div [ class "undertakings" ]
        (h3 [] [ text ("この" ++ Calendar.seasonLabel (Calendar.season w.date) ++ "から、仲間と取り組むこと") ] :: List.map choice choices)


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
                            if r.final then
                                [ if model.world.site == Pond.FringePond then
                                    closingView model.world

                                  else
                                    finalEvaluation model.world
                                ]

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
                            r.final

                        EradicationAchieved ->
                            True

                        EradicationConfirmed ->
                            True

                        EcosystemRecovered ->
                            True

                        _ ->
                            False

                again =
                    button [ class "secondary-button", onClick Restart ] [ text "最初からやり直す" ]

                -- 結びの章では、始まりと季節の変わり目に、取り組みを選び、実際の活動を紹介する
                turning =
                    model.world.site
                        == Pond.FringePond
                        && (case story of
                                SeasonEnded r ->
                                    not r.final

                                Welcome _ ->
                                    True

                                MovedOn _ ->
                                    True

                                _ ->
                                    False
                           )

                choices =
                    if turning then
                        List.filter (\s -> World.learnable s model.world == Ok ()) Skill.channel

                    else
                        []

                -- 区切りになる知らせでは、次の池へ進める。根絶できたかどうかは問わない
                buttons =
                    case ( restart, Pond.nextSite model.world.site ) of
                        ( False, _ ) ->
                            if List.isEmpty choices then
                                [ button [ class "start", onClick CloseDialog ] [ text "続ける" ] ]

                            else
                                [ button [ class "secondary-button", onClick CloseDialog ] [ text "今は何も始めずに見守る" ] ]

                        ( True, Nothing ) ->
                            [ button [ class "start", onClick CloseDialog ] [ text "続ける" ]
                            , again
                            , button [ class "secondary-button", onClick ChooseAgain ] [ text "池を選ぶ" ]
                            ]

                        ( True, Just next ) ->
                            [ button [ class "start", onClick (MoveOn next) ] [ text ("次の池へ：" ++ Pond.siteName next) ]
                            , button [ class "secondary-button", onClick CloseDialog ] [ text "この池を続ける" ]
                            , again
                            ]
            in
            div [ class "overlay" ]
                [ div [ class "dialog", classList [ ( "report", isReport ) ] ]
                    ([ div [ class "dialog-icon" ] [ text (Story.icon story) ]
                     , h2 [] [ text (Story.title story) ]
                     ]
                        ++ (case story of
                                SeasonEnded r ->
                                    [ reportTable model.world r ]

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
                        ++ (if List.isEmpty choices then
                                []

                            else
                                [ undertakings model.world choices ]
                           )
                        ++ (if turning then
                                [ activityView (Activity.forSeason (Calendar.season model.world.date)) ]

                            else
                                []
                           )
                        ++ [ div [ class "dialog-buttons" ] buttons ]
                    )
                ]

        [] ->
            text ""


{-| 結びの章の終わり：点数は付けず、1年で起きたことと、実際の活動への入り口をまとめる
-}
closingView : World -> Html Msg
closingView w =
    let
        got means =
            int (Crayfish.total (Catches.got means w.caught)) ++ "匹"

        entered =
            Maybe.map Waterway.enteredSoFar w.waterway |> Maybe.withDefault 0

        ( remaining, short ) =
            List.partition (\g -> g.current >= g.target) (World.goals w) |> Tuple.mapBoth (List.map .label) (List.map .label)
    in
    div [ class "closing" ]
        [ p []
            [ text ("この1年に、" ++ String.fromInt entered ++ "匹のザリガニが水路を上って池に入り、" ++ got ByWaterway ++ "を水路で止めました。池の中では、仲間が" ++ got ByClub ++ "を捕まえました。") ]
        , p []
            [ text
                (if List.isEmpty remaining then
                    "水草も生きものも、大きく減ってしまいました。"

                 else
                    String.join "・" remaining
                        ++ "は、回復の目安を上回っています。"
                        ++ (if List.isEmpty short then
                                ""

                            else
                                String.join "・" short ++ "は、目安を下回りました。"
                           )
                )
            , text "次の年も、ザリガニはまた上ってきます。"
            ]
        , activityView Activity.closing
        , h3 [] [ text "参加してみたいと思ったら" ]
        , p [] [ text "ザリガニの駆除は、少なくとも数年は続けることが大切とされています。自治体や自然観察の施設、保全団体の催しが、最初の入り口になります。" ]
        , p [] [ text "自分たちで始めるときは、池の持ち主や管理者の許可が要ります。使う道具や地域によっては、都道府県の許可も要ります。捕まえたザリガニを、生きたまま野外に放すことは法律で禁じられています。" ]
        ]


finalEvaluation : World -> Html Msg
finalEvaluation w =
    let
        goals =
            World.goals w

        met =
            List.length (List.filter (\g -> g.current >= g.target) goals)

        phase =
            World.currentPhase w

        aim =
            Progress.aim w.site

        stars =
            if World.eradicated w then
                3

            else
                case ( aim, phase ) of
                    ( _, Declining ) ->
                        1

                    ( _, HighDensity ) ->
                        0

                    _ ->
                        -- 低密度。根絶が目標の池では、確かめていなければここまで
                        if aim == Recover && met >= 4 then
                            3

                        else
                            2

        message =
            case ( stars, aim ) of
                ( 3, Recover ) ->
                    "すばらしい！ため池はよみがえりました。"

                ( 3, Eradicate ) ->
                    "すばらしい！この池のザリガニを根絶しました。"

                ( 2, Recover ) ->
                    "ザリガニを低密度に抑えられています。この調子で続けましょう。"

                ( 2, Eradicate ) ->
                    "ザリガニはずっと少なくなりましたが、根絶は確かめられていません。最後の数匹まで追いましょう。"

                ( 1, _ ) ->
                    "ザリガニは減ってきましたが、まだ十分ではありません。稚ザリ対策や池干しを組み合わせてみましょう。"

                _ ->
                    "ザリガニの勢いは衰えていません。繁殖力の高さを上回る捕獲が必要です。"
    in
    div [ class "evaluation" ]
        [ div [ class "stars" ] [ text (String.repeat stars "★" ++ String.repeat (3 - stars) "☆") ]
        , p [] [ text (String.fromInt (Progress.years w.site) ++ "年間の活動お疲れさまでした。" ++ message) ]
        , p [] [ text ("駆除したザリガニ " ++ int (World.totalCaught w) ++ "匹"
                    ++ (if aim == Recover then
                            " ／ 回復目標 " ++ String.fromInt met ++ "/" ++ String.fromInt (List.length goals) ++ " 達成"

                        else
                            ""
                       )
                )
            ]
        , p [ class "hint" ]
            [ text
                (if Pond.nextSite w.site == Nothing then
                    "「続ける」でこのまま遊び続けることもできます。"

                 else
                    "次の池へは、いまの結果のままで進めます。習得したスキルと、残ったポイントも持っていきます。"
                )
            ]
        ]

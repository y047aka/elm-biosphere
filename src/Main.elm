module Main exposing (main)

{-| ため池よみがえり大作戦 〜アメリカザリガニ捕獲シミュレーション〜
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
import Domain.Management as M exposing (Method(..), Tool(..), TrapKind(..))
import Domain.Water as Water exposing (Winter(..))
import Domain.Trap as Trap
import Domain.WaterDict as WaterDict
import Domain.Natives as Natives exposing (Native(..))
import Domain.Pair as Pair exposing (Pair)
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
import View.Layer as Layer exposing (Layer)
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
    = MapScreen -- 地域の地図。ここから始め、次の池へ移るときもここを通る
    | Playing


{-| 池の上に開く画面
-}
type Panel
    = NoPanel
    | Menu Tab
    | Leaving -- 地図にもどるか、確かめる


{-| 自分の人物を歩かせる向き（画面の上下左右）
-}
type Way
    = Up
    | Down
    | Leftward
    | Rightward


{-| ポーズメニューのタブ
-}
type Tab
    = ReportTab Int -- 季節のレポート。0がいまの季節の途中経過、1からは前の季節へさかのぼる
    | SkillTab (Maybe Skill) -- スキルツリーと、説明を見ているスキル
    | ShoreTab -- 在来の生きものと、水草・透明度・コイ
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
    { site : Site, condition : Condition, summary : String, done : Bool } -- done は、目標に届いて離れたか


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
    { day : Int, date : String, site : Site, story : Story }


type alias Model =
    { world : World -- いま手入れしている池
    , partner : Maybe World -- 一緒に手入れしている、もう1つの池（3つ目のステージの、下の大きな池）
    , other : Maybe World -- 同じ谷に見える、前に手入れした池（離れたときの様子のまま、眺めとして描くだけ）
    , flags : Flags
    , screen : Screen
    , accumulator : Float
    , dialog : List ( Site, Story )
    , log : List LogEntry
    , toast : Maybe { text : String, age : Float }
    , hover : Maybe Cell -- 動かしているものの行き先
    , carrying : Maybe Carrying -- ドラッグで動かしている罠・囲い
    , pondRect : Maybe { x : Float, y : Float, width : Float } -- タッチの座標からマスを求めるための池の位置
    , popups : List PondScene.Popup
    , looks : Looks
    , layout : Layout
    , map : Map
    , place : Maybe PondScene.Place -- 谷の風景（まだ作っていなければ Nothing）
    , stage : PondScene.Stage
    , panel : Panel -- 開いている画面（開いている間は時間が止まる）
    , layer : Maybe Layer -- 池に重ねて見ている情報
    , choosingLayer : Bool -- 情報レイヤーの一覧を開いているか
    , ways : List Way -- 押している、歩く向きのキー
    , focus : Site -- メニューで見ている池（2つの池を手入れしているとき）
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
    ( titled map Calendar.start Nothing Pond.firstSite (Skill.starting Pond.firstSite) flags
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
            arrange (shotOf site) flags

        ( world, partner ) =
            if Pond.paired site then
                Pair.begin opening kit flags.seed |> (\pair -> ( pair.upper, Just pair.lower ))

            else
                ( World.init site opening kit flags.seed, Nothing )
    in
    { world = world
    , partner = partner
    , other = Nothing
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
    , layer = Nothing
    , choosingLayer = False
    , ways = []
    , focus = site
    , scenery = 0
    }


{-| 手入れしている池（1つか、里はずれの池と下の大きな池の2つ）
-}
tended : Model -> List World
tended model =
    model.world :: (Maybe.map List.singleton model.partner |> Maybe.withDefault [])


{-| そのマスのある、手入れしている池
-}
worldAt : Cell -> Model -> Maybe World
worldAt cell model =
    List.filter (\w -> w.site == Pond.siteOf cell) (tended model) |> List.head


{-| メニューで見ている池
-}
focused : Model -> World
focused model =
    List.filter (\w -> w.site == model.focus) (tended model) |> List.head |> Maybe.withDefault model.world


{-| 手入れしている池が、どれも目標に届いているか
-}
allSettled : Model -> Bool
allSettled model =
    List.all World.settled (tended model)


{-| これまでに捕獲した数（2つの池と水路の合計）
-}
caughtInAll : Model -> Float
caughtInAll model =
    List.sum (List.map World.totalCaught (tended model))


{-| 選んだ池で始める。`greeting` は始めの説明、`kit` は前の池から持ってきたもの、`opening` は始める日。風景の準備ができていれば、そのまま使う
-}
enter : Story -> Date -> Skill.Kit -> Site -> Model -> ( Model, Cmd Msg )
enter greeting opening kit site model =
    let
        flags =
            model.flags

        next =
            { flags | seed = flags.seed + 1 }

        valley =
            Ground.valleyOf site

        -- 別の谷へ移るときは、風景を作り直す
        ready =
            Maybe.map .valley model.place == Just valley

        place =
            case ( model.place, ready ) of
                ( Just p, True ) ->
                    p

                _ ->
                    PondScene.prepare valley

        fresh =
            titled model.map opening (Just place) site kit next
    in
    ( receive [ ( site, greeting ) ] { fresh
            | screen = Playing
            , looks =
                if ready then
                    model.looks

                else
                    fresh.looks
        }
    , if ready || not flags.webgl then
        Cmd.none

      else
        loadLooks valley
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
    if journey.walk <= 0 && model.world.site == journey.to && Maybe.map .valley model.place == Just (Ground.valleyOf journey.to) && World.untouched model.world && Calendar.firstYear model.world.date == 1 then
        -- 先に準備しておいた池
        ( receive [ ( journey.to, journey.greeting ) ] { there | screen = Playing }, Cmd.none )

    else
        enter journey.greeting journey.opening journey.kit journey.to there
            |> Tuple.mapFirst
                (\m ->
                    if journey.from /= journey.to && Ground.valleyOf journey.from == Ground.valleyOf journey.to then
                        { m | other = Just (World.leave model.world) }

                    else
                        m
                )


{-| 離れる池の様子を、地図に残す
-}
recorded : Model -> Map
recorded model =
    let
        map =
            model.map

        conditionOf w =
            { murk =
                World.turbidity w
            , plants = World.plantCover w
            , crayfish = (World.crayfishTotals w).adults / max 1 w.initialAdults
            , life = World.recovery w
            }

        fresh w =
            { site = w.site
            , condition = conditionOf w
            , summary =
                if World.eradicated w then
                    "根絶を確認しました"

                else if World.settled w then
                    "回復の目標を達成しました"

                else
                    "ザリガニを" ++ int (World.totalCaught w) ++ "匹捕獲しました"
            , done = allSettled model
            }
    in
    { map | records = List.map fresh (tended model) ++ List.filter (\old -> List.all (\w -> w.site /= old.site) (tended model)) map.records }



{-| ステージごとの、谷の写し方
-}
shotOf : Site -> PondScene.Shot
shotOf site =
    case site of
        Pond.TerracePond ->
            PondScene.Upper

        Pond.ValleyPond ->
            PondScene.Lower

        Pond.FringePond ->
            PondScene.Both

        Pond.LakePond ->
            PondScene.Both


{-| 画面の形に合わせたパネルの置き方。どの形でも、池を画面いっぱいに描き、上端にだけ表示を重ねる
-}
type Layout
    = Wide -- 上端に1行
    | Low -- 高さの足りない横長（横向きのスマホなど）。上端に細い1行
    | Tall -- 縦長（スマホなど）。上端に2行


{-| 画面の大きさから、パネルの置き方と池の写し方を決める。
パネルの高さは docs/index.html の CSS（.wide・.low・.tall）と揃えること
-}
arrange : PondScene.Shot -> Flags -> ( Layout, PondScene.Stage )
arrange shot screen =
    let
        on layout top bottom =
            ( layout
            , PondScene.stage shot { width = screen.width, height = screen.height, top = top, bottom = bottom, pixelRatio = screen.pixelRatio }
            )
    in
    if screen.width < 0.95 * screen.height || screen.width < 700 then
        on Tall 90 14

    else if screen.height < 600 then
        on Low 44 6

    else
        on Wide 50 14


loadLooks : Ground.Valley -> Cmd Msg
loadLooks valley =
    let
        look season =
            Palette.load (Ground.image valley season) season
    in
    Task.attempt (GotLooks valley) (Task.map4 SeasonLooks (look Spring) (look Summer) (look Autumn) (look Winter))



-- UPDATE


type Msg
    = StartGame
    | SelectPond Site -- 地図で池を押し、説明を見る
    | Hurry -- 移動の場面をとばす
    | GotFirstMap (Result WebGL.Texture.Error Palette.Look) -- 春の地図が描けるようになった
    | PrepareFirstPond
    | GotMapLooks (Result WebGL.Texture.Error SeasonLooks)
    | GotLooks Ground.Valley (Result WebGL.Texture.Error SeasonLooks)
    | Frame Float
    | ClickCell Cell
    | Focus Site -- メニューで見る池を選ぶ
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
    | ReadStory Site Story -- 知らせや履歴を押して、解説を開く
    | Open Panel
    | ChooseLayer Bool -- 情報レイヤーの一覧を開け閉めする
    | ShowLayer (Maybe Layer)
    | KeyDown Way
    | KeyUp Way
    | LostFocus -- 画面を離れた：押したままのキーを忘れる
    | PressPause -- Esc・Pキー：メニューを開け閉めする
    | LearnSkill Skill
    | Resized Int Int
    | Restart
    | MoveOn Site -- 次のステージの池へ
    | ChooseAgain -- 地図にもどる


update : Msg -> Model -> ( Model, Cmd Msg )
update msg model =
    case msg of
        StartGame ->
            let
                map =
                    model.map

                site =
                    map.selected
            in
            -- 選んだ池から始める。新しく始めると、地域は始めの様子に戻る
            depart
                { from = site, to = site, greeting = Welcome site, kit = Skill.starting site, leaving = Calendar.start, opening = Calendar.start, walk = 0, clock = 0 }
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
                ( { model | place = Just (PondScene.prepare (Ground.valleyOf Pond.firstSite)) }, loadLooks (Ground.valleyOf Pond.firstSite) )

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
                    arrange (shotOf model.world.site) resized
            in
            ( { model | flags = resized, layout = layout, stage = stage, carrying = Nothing }, Cmd.none )

        PressPause ->
            if not (List.isEmpty model.dialog) || deciding model then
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

        KeyDown way ->
            ( { model | ways = way :: List.filter ((/=) way) model.ways }, Cmd.none )

        KeyUp way ->
            ( { model | ways = List.filter ((/=) way) model.ways }, Cmd.none )

        LostFocus ->
            ( { model | ways = [] }, Cmd.none )

        GotLooks valley result ->
            ( if Maybe.map .valley model.place /= Just valley then
                -- 待っている間に、別の谷へ移った
                model

              else
                { model
                | looks =
                    case result of
                        Ok looks ->
                            Ready looks

                        Err _ ->
                            Unavailable
              }
            , Cmd.none
            )

        ChooseLayer open ->
            ( { model | choosingLayer = open }, Cmd.none )

        ShowLayer layer ->
            ( { model | layer = layer, choosingLayer = False, hover = Nothing }, Cmd.none )

        HoverCell cell ->
            ( { model | hover = cell }, Cmd.none )

        ClickCell cell ->
            click cell model

        PressCell cell ->
            -- 罠や囲いのあるマスで押したら、ドラッグを始める（そのまま離せば普通のクリック）
            case ( model.carrying, Pond.water cell, worldAt cell model ) of
                ( Nothing, Just c, Just w ) ->
                    if WaterDict.member c w.traps then
                        ( { model | carrying = Just (CarryTrap c), hover = Just cell }, Cmd.none )

                    else if World.insideFence c w then
                        ( { model | carrying = Just (CarryFence c), hover = Just cell }, Cmd.none )

                    else
                        ( model, Cmd.none )

                _ ->
                    ( model, Cmd.none )

        DropOnCell cell ->
            let
                released =
                    { model | carrying = Nothing }

                home =
                    case model.carrying of
                        Just (CarryTrap from) ->
                            Pond.siteOf (Pond.cellOf from)

                        Just (CarryFence from) ->
                            Pond.siteOf (Pond.cellOf from)

                        Nothing ->
                            Pond.siteOf cell
            in
            if Pond.siteOf cell /= home then
                ( { released | toast = Just { text = "動かせるのは、同じ池の中だけです", age = 0 } }, Cmd.none )

            else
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

        ReadStory site story ->
            ( { model | dialog = model.dialog ++ [ ( site, story ) ] }, Cmd.none )

        CloseDialog ->
            ( { model | dialog = List.drop 1 model.dialog, accumulator = 0 }, Cmd.none )

        Focus site ->
            ( { model | focus = site }, Cmd.none )

        Restart ->
            let
                map =
                    model.map
            in
            enter (Welcome Pond.firstSite) Calendar.start (Skill.starting Pond.firstSite) Pond.firstSite { model | map = { map | records = [] } }

        MoveOn site ->
            depart
                { from = model.world.site
                , to = site
                , greeting = MovedOn { to = site, done = allSettled model }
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


{-| クリックで回収する罠があるか
-}
holdsTrap : WaterCell -> World -> Bool
holdsTrap c w =
    World.haulsByHand w && WaterDict.member c w.traps


{-| 池を押したとき：罠があれば回収し、なければそこを探る
-}
click : Cell -> Model -> ( Model, Cmd Msg )
click cell model =
    let
        site =
            Pond.siteOf cell
    in
    if Maybe.map2 holdsTrap (Pond.water cell) (worldAt cell model) == Just True then
        case Pond.water cell of
            Just c ->
                ( command (Haul c) (Just cell) model, Cmd.none )

            Nothing ->
                ( model, Cmd.none )

    else if model.partner /= Nothing then
        ( { model
            | toast =
                Just
                    { text =
                        case ( Pond.water cell, worldAt cell model ) of
                            ( Just c, Just w ) ->
                                if World.insideFence c w then
                                    "水草の囲いです。ドラッグで動かせます"

                                else if WaterDict.member c w.traps then
                                    "罠はドラッグで動かせます。別の池へは、名札の「＋」で回します"

                                else
                                    "ここでは、捕獲は仲間と罠に任せています"

                            _ ->
                                "ここでは、捕獲は仲間と罠に任せています"
                    , age = 0
                    }
          }
        , Cmd.none
        )

    else if model.world.site /= site then
        ( { model
            | toast =
                Just
                    { text =
                        case site of
                            Pond.TerracePond ->
                                "棚田の小さな池です。いまは谷あいのため池を手入れしています"

                            _ ->
                                Pond.siteName site ++ "は、この池の次に手入れします"
                    , age = 0
                    }
          }
        , Cmd.none
        )

    else
        case Pond.water cell of
            Nothing ->
                ( { model | toast = Just { text = "池の中を選んでください", age = 0 } }, Cmd.none )

            Just c ->
                if World.insideFence c model.world then
                    ( { model | toast = Just { text = "水草の囲いです。ドラッグで動かせます", age = 0 } }, Cmd.none )

                else
                    ( command (Gather c) (Just cell) model, Cmd.none )


command : Command -> Maybe Cell -> Model -> Model
command cmd spotted model =
    let
        applied =
            case model.partner of
                Just lower ->
                    Pair.apply cmd { upper = model.world, lower = lower }
                        |> Result.map (\( pair, stories ) -> ( tending pair model, stories ))

                Nothing ->
                    World.apply cmd model.world
                        |> Result.map (\( world, stories ) -> ( { model | world = world }, List.map (Tuple.pair world.site) stories ))
    in
    case applied of
        Ok ( after, stories ) ->
            let
                gained =
                    caughtInAll after - caughtInAll model

                missed =
                    case cmd of
                        Gather cell ->
                            if World.wariness cell model.world < 0.6 then
                                "警戒して隠れた…"

                            else
                                "逃げられた…"

                        Haul _ ->
                            "まだ空です"

                        _ ->
                            ""

                popups =
                    case spotted of
                        Just cell ->
                            { cell = cell
                            , text =
                                if gained >= 0.5 then
                                    "+" ++ String.fromInt (round gained) ++ "匹"

                                else
                                    missed
                            , age = 0
                            }
                                :: model.popups

                        Nothing ->
                            model.popups

                toast =
                    case cmd of
                        DecideWinter KeepWater ->
                            Just { text = "🚰 この冬の水位を決めました", age = 0 }

                        Learn skill ->
                            Just
                                { text = Skill.icon skill ++ " " ++ learnedToast skill
                                , age = 0
                                }

                        MoveFence _ _ ->
                            Just { text = "囲いを動かしました", age = 0 }

                        MoveTrap _ c ->
                            Just { text = "罠を動かしました：" ++ (worldAt (Pond.cellOf c) model |> Maybe.withDefault model.world |> sitingAt c), age = 0 }

                        _ ->
                            model.toast
            in
            receive stories { after | popups = popups, toast = toast }

        Err refusal ->
            { model | toast = Just { text = M.refusalText refusal, age = 0 } }


tending : Pair -> Model -> Model
tending pair model =
    { model | world = pair.upper, partner = Just pair.lower }


{-| 習得したときの知らせ
-}
learnedToast : Skill -> String
learnedToast skill =
    case skill of
        WeedFence ->
            "浅場を囲い、中に水草の苗を植えました"

        RefugeTub ->
            "池のそばに、水草を植えた容器を置きました"

        CageTrapping ->
            "岸辺に罠を置きました。数字は中の数です。クリックで回収します"

        TrapSquad ->
            "これからは、仲間が毎日、罠を回収します"

        WeedBundles ->
            "岸ぎわに人工水草を沈めました。2週間に1度、仲間が引き上げます"

        TrapLog ->
            "罠の下に、1日あたりに入った数が出ます"

        BurrowSurvey ->
            "池の絵に、巣穴の多い場所と数が出ます"

        LandSurvey ->
            "次に水を下げるとき、陸へ逃げた数がレポートに出ます"

        InflowSurvey ->
            "水路から入った数が、水路の出口とレポートに出ます"

        TrapScouts ->
            "これからは、仲間が週に1度、入りの悪い罠を5個まで移します"

        _ ->
            if Skill.carp skill > 0 then
                "コイを" ++ String.fromInt (Skill.carp skill) ++ "匹放しました"

            else
                "「" ++ Skill.label skill ++ "」を習得しました"


receive : List ( Site, Story ) -> Model -> Model
receive stories model =
    noted stories { model | dialog = model.dialog ++ List.filter (Tuple.second >> Story.stopsTime) stories }


{-| できごとの記録に加える
-}
noted : List ( Site, Story ) -> Model -> Model
noted stories model =
    let
        entry ( site, story ) =
            LogEntry (today model.world) (Calendar.format model.world.date) site story
    in
    { model | log = List.take 40 (List.map entry (List.reverse stories) ++ model.log) }


{-| 2つの池を手入れしているときは、どちらの池のことかを前に付ける
-}
about : Model -> Site -> Story -> String -> String
about model site story words =
    if model.partner /= Nothing && Story.isLocal story then
        Pond.siteName site ++ "：" ++ words

    else
        words


{-| 池が変わっても続く、通算の日
-}
today : World -> Int
today w =
    Calendar.daysBetween Calendar.start w.date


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
    model.screen == Playing && currentLook model /= Nothing && model.panel == NoPanel && model.carrying == Nothing && List.isEmpty model.dialog && not (deciding model)


advance : Float -> Model -> Model
advance dt model =
    if running model then
        let
            -- 1コマで進むのは最大0.25日。タブを離れていた間の時間はまとめて進めない
            passed =
                min 250 dt / 1000 * daysPerSecond

            progress =
                model.accumulator + passed

            walked =
                walkOn passed model
        in
        if progress >= 1 then
            day { walked | accumulator = progress - 1 }

        else
            { walked | accumulator = progress }

    else
        model



{-| 自分の人物を動かし、捕れたマスに波紋と数を出す
-}
walkOn : Float -> Model -> Model
walkOn days model =
    let
        ( world, found ) =
            World.walk (direction model.ways) days model.world

        popup ( c, n ) =
            { cell = Pond.cellOf c
            , text = "+" ++ String.fromInt (round n) ++ "匹"
            , age = 0
            }
    in
    { model | world = world, popups = List.map popup (List.filter (Tuple.second >> (<) 0.5) found) ++ model.popups }


{-| 押しているキーを合わせた向き。盤面の y は、画面の手前ほど大きい
-}
direction : List Way -> ( Float, Float )
direction ways =
    let
        axis plus minus =
            case ( List.member plus ways, List.member minus ways ) of
                ( True, False ) ->
                    1

                ( False, True ) ->
                    -1

                _ ->
                    0
    in
    ( axis Rightward Leftward, axis Down Up )


{-| 1日進める
-}
day : Model -> Model
day model =
    case model.partner of
        Just lower ->
            let
                ( pair, stories ) =
                    Pair.step { upper = model.world, lower = lower }
            in
            receive stories (tending pair model)

        Nothing ->
            let
                ( world, stories ) =
                    World.step model.world
            in
            receive (List.map (Tuple.pair world.site) stories) { model | world = world }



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
        , if model.screen == Playing && model.world.walker /= Nothing then
            Sub.batch
                [ Browser.Events.onKeyDown (wayKey KeyDown)
                , Browser.Events.onKeyUp (wayKey KeyUp)
                , Browser.Events.onVisibilityChange (always LostFocus)
                ]

          else
            Sub.none
        , case model.carrying of
            Nothing ->
                Sub.none

            Just _ ->
                -- 池の外で離したらドラッグをやめる
                Browser.Events.onMouseUp (Json.Decode.succeed DropOutside)
        ]



{-| WASDと矢印キー。日本語入力や配列によらないよう、キーの場所（`code`）で見分ける。
-}
wayKey : (Way -> Msg) -> Json.Decode.Decoder Msg
wayKey toMsg =
    let
        way code =
            case code of
                "KeyW" ->
                    Json.Decode.succeed Up

                "ArrowUp" ->
                    Json.Decode.succeed Up

                "KeyS" ->
                    Json.Decode.succeed Down

                "ArrowDown" ->
                    Json.Decode.succeed Down

                "KeyA" ->
                    Json.Decode.succeed Leftward

                "ArrowLeft" ->
                    Json.Decode.succeed Leftward

                "KeyD" ->
                    Json.Decode.succeed Rightward

                "ArrowRight" ->
                    Json.Decode.succeed Rightward

                _ ->
                    Json.Decode.fail "ほかのキー"
    in
    Json.Decode.field "code" Json.Decode.string |> Json.Decode.andThen way |> Json.Decode.map toMsg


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
                    [ -- 左：いちばん見てほしいもの（いま・できること）と、新しいできごと
                      div [ class "top-main" ]
                        [ div [ class "top-row" ] [ dateView model.world, treeButton model.world, layerButton model ]
                        , div [ class "under" ] [ layerView model, newsView model ]
                        ]
                    , -- 右：補助の情報
                      catchesView (tended model)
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


{-| ポーズメニュー：季節のレポート・スキル・水辺・できごとを、タブで切り替える。開いている間は時間が止まる
-}
menuView : Model -> Html Msg
menuView model =
    case model.panel of
        NoPanel ->
            text ""

        Leaving ->
            div [ class "overlay" ]
                [ div [ class "dialog plan" ]
                    [ h2 [] [ text "🗺️ 地図にもどりますか？" ]
                    , p [] [ text "地域の地図にもどります。活動はここで終わりになり、続きからは遊べません。" ]
                    , div [ class "dialog-buttons" ]
                        [ button [ class "start", onClick (Open NoPanel) ] [ text "このまま続ける" ]
                        , button [ onClick ChooseAgain ] [ text "地図にもどる" ]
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
            in
            div [ class "overlay" ]
                [ div [ class "dialog menu", attribute "role" "dialog", attribute "aria-label" "ポーズメニュー" ]
                    [ div [ class "menu-head" ]
                        [ Html.nav [ class "tabs" ]
                            [ tabButton "📋" "レポート" isReport (ReportTab 0)
                            , tabButton "🌳" "スキル" isSkill (SkillTab Nothing)
                            , tabButton "🌿" "水辺" (tab == ShoreTab) ShoreTab
                            , tabButton "📜" "できごと" (tab == EventTab) EventTab
                            ]
                        , button [ class "start menu-close", attribute "aria-label" "池にもどる", onClick (Open NoPanel) ]
                            [ text "▶", span [ class "menu-close-word" ] [ text " 池にもどる" ] ]
                        ]
                    , case tab of
                        ReportTab ago ->
                            reportTab ago model

                        SkillTab selected ->
                            SkillTree.view
                                { onSelect = Just >> SkillTab >> Menu >> Open
                                , onLearn = LearnSkill
                                , selected = selected
                                , carp = List.sum (List.map .carp (tended model))
                                }
                                model.world

                        ShoreTab ->
                            div [] [ pondPicker model, shoreTab (focused model) ]

                        EventTab ->
                            logView model
                    ]
                ]


{-| いまの季節の途中経過（といまの池の数字）か、前の季節のレポート
-}
reportTab : Int -> Model -> Html Msg
reportTab ago model =
    let
        w =
            focused model

        both =
            model.partner /= Nothing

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
                , pairPanel (Just << World.reportSoFar) model
                , pondPicker model
                , div [ class "more" ]
                    [ if both then
                        text ""

                      else
                        div [ class "panel" ] [ reportTable w r ]
                    , harvestNow w
                    , remainingPanel w
                    , goalsPanel model
                    , div [ class "stack" ] [ conditionPanel w, belongingsPanel w ]
                    ]
                , div [ class "dialog-buttons" ] (onward model ++ [ button [ class "secondary-button", onClick (Open Leaving) ] [ text "地図にもどる" ] ])
                ]

        ( _, Just r ) ->
            div []
                [ heading (Report.icon r ++ " " ++ Report.title r)
                , pairPanel (.reports >> List.drop (ago - 1) >> List.head) model
                , pondPicker model
                , div [ class "report-columns" ]
                    [ div [ class "panel past-report" ]
                        ((if both then
                            text ""

                          else
                            reportTable w r
                         )
                            :: List.map (\t -> p [] [ text t ]) (Report.changes r) ++ reportTroubles r)
                    , harvestAt r w
                    ]
                ]

        _ ->
            text ""


{-| 2つの池を手入れしているとき、くわしく見る池を選ぶ
-}
pondPicker : Model -> Html Msg
pondPicker model =
    let
        choice w =
            button
                [ classList [ ( "pond-choice", True ), ( "current", w.site == model.focus ) ]
                , attribute "aria-pressed"
                    (if w.site == model.focus then
                        "true"

                     else
                        "false"
                    )
                , onClick (Focus w.site)
                ]
                [ text (Pond.siteName w.site) ]
    in
    if model.partner == Nothing then
        text ""

    else
        div [ class "pond-picker" ] (List.map choice (tended model))


{-| 2つの池の、その季節の変わり方を並べた表（1つの池だけのときは出さない）
-}
pairPanel : (World -> Maybe Report) -> Model -> Html Msg
pairPanel reportOf model =
    if model.partner == Nothing then
        text ""

    else
        div [ class "panel pair-panel" ] [ pairTable (List.filterMap (\w -> reportOf w |> Maybe.map (Tuple.pair w)) (tended model)) ]


pairTable : List ( World, Report ) -> Html Msg
pairTable columns =
    let
        row label cell =
            Html.tr [] (Html.th [] [ text label ] :: List.map (\( w, r ) -> Html.td [] [ text (cell w r) ]) columns)

        change unit pick _ r =
            String.fromInt (pick r.start) ++ " → " ++ String.fromInt (pick r.end) ++ unit

        about_ n =
            Maybe.map String.fromInt n |> Maybe.withDefault "–"

        climbed =
            columns
                |> List.filter (\( w, _ ) -> w.waterway /= Nothing && World.knows InflowSurvey w)
                |> List.map (\( _, r ) -> ( r.end.entered - r.start.entered, Catches.got ByWaterway r.caught |> Crayfish.total ))
                |> List.head

        season =
            List.head columns |> Maybe.map (\( _, r ) -> Calendar.seasonLabel r.season) |> Maybe.withDefault ""
    in
    div [ class "season-report" ]
        [ Html.table [ class "pair-table" ]
            [ Html.thead [] [ Html.tr [] (Html.th [] [] :: List.map (\( w, _ ) -> Html.th [] [ text (Pond.siteName w.site) ]) columns) ]
            , Html.tbody []
                [ row "池の回復" (change "%" .recovery)
                , row "水草" (change "%" .plantCover)
                , row "透明度" (change "cm" .transparency)
                , if List.any (\( _, r ) -> r.end.remaining /= Nothing) columns then
                    row "残りの推定" (\_ r -> about_ r.start.remaining ++ " → " ++ about_ r.end.remaining ++ "匹")

                  else
                    text ""
                , row (season ++ "の捕獲") (\_ r -> int (Catches.total r.caught - Crayfish.total (Catches.got ByWaterway r.caught)) ++ "匹")
                , if List.any (\( _, r ) -> Catches.byAnimals r.caught >= 0.5) columns then
                    row "うち、コイ・サギによる捕食" (\_ r -> int (Catches.byAnimals r.caught) ++ "匹")

                  else
                    text ""
                , if List.any (\( w, r ) -> World.knows LandSurvey w && r.end.strayed > r.start.strayed) columns then
                    row "陸へ逃げた" (\_ r -> String.fromInt (r.end.strayed - r.start.strayed) ++ "匹")

                  else
                    text ""
                ]
            ]
        , case climbed of
            Just ( entered, netted ) ->
                p [ class "report-caught" ]
                    [ text "🌾 水路を上って小さな池に入った "
                    , Html.strong [] [ text (String.fromInt entered ++ "匹") ]
                    , text "　網で捕獲した "
                    , Html.strong [] [ text (int netted ++ "匹") ]
                    ]

            Nothing ->
                text ""
        ]


{-| 区切りの知らせを閉じて続けたあとも、レポートから次へ進めるボタン
-}
onward : Model -> List (Html Msg)
onward model =
    if Pond.nextSite model.world.site /= Nothing && (allSettled model || Calendar.daysElapsed model.world.date >= 365 * Progress.years model.world.site) then
        [ nextButton model ]

    else
        []


{-| 次のステージへ進むボタン
-}
nextButton : Model -> Html Msg
nextButton model =
    case Pond.nextSite model.world.site of
        Just next ->
            button [ class "start", onClick (MoveOn next) ] [ text ("次の池へ：" ++ Pond.siteName next) ]

        Nothing ->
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


{-| 情報レイヤーの一覧を開くボタン
-}
layerButton : Model -> Html Msg
layerButton model =
    button
        [ classList [ ( "layer-button", True ), ( "on", model.layer /= Nothing ) ]
        , title "池を、水温や捕獲数などで塗り分けて見る"
        , attribute "aria-label" "情報レイヤー"
        , attribute "aria-expanded"
            (if model.choosingLayer then
                "true"

             else
                "false"
            )
        , onClick (ChooseLayer (not model.choosingLayer))
        ]
        [ text "🎨", span [ class "layer-word" ] [ text " 情報" ] ]


{-| 情報レイヤーの一覧か、いま見ているレイヤーの凡例
-}
layerView : Model -> Html Msg
layerView model =
    let
        choice layer =
            let
                name =
                    [ span [] [ text (Layer.icon layer) ], span [] [ text (Layer.label layer) ] ]
            in
            case Layer.access model.world layer of
                Layer.Open ->
                    [ button
                        [ classList [ ( "layer-choice", True ), ( "current", model.layer == Just layer ) ]
                        , title (Layer.note layer)
                        , onClick (ShowLayer (Just layer))
                        ]
                        name
                    ]

                Layer.Needs skill ->
                    [ button [ class "layer-choice", Html.Attributes.disabled True ]
                        (name ++ [ span [ class "layer-need" ] [ text ("🔒 " ++ Skill.label skill) ] ])
                    ]

                Layer.Absent ->
                    []
    in
    if model.choosingLayer then
        div [ class "layer-box" ]
            (List.concatMap choice Layer.all
                ++ (if model.layer /= Nothing then
                        [ button [ class "layer-choice layer-off", onClick (ShowLayer Nothing) ] [ text "✕ ふつうの表示にもどす" ] ]

                    else
                        []
                   )
            )

    else
        case model.layer of
            Just layer ->
                let
                    { low, mid, high } =
                        Layer.scale layer (tended model)
                in
                div [ class "layer-box legend" ]
                    [ div [ class "legend-head" ]
                        [ span [] [ text (Layer.icon layer ++ " " ++ Layer.label layer) ]
                        , button [ attribute "aria-label" "ふつうの表示にもどす", onClick (ShowLayer Nothing) ] [ text "✕" ]
                        ]
                    , div [ class "legend-ramp", style "background" ("linear-gradient(to right," ++ String.join "," (Layer.stops layer) ++ ")") ] []
                    , div [ class "legend-ends" ] (List.map (\v -> span [] [ text (Layer.format layer v) ]) [ low, mid, high ])
                    , div [ class "legend-note" ] [ text (Layer.note layer) ]
                    ]

            Nothing ->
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
            , plates =
                case model.partner of
                    Just lower ->
                        let
                            ( above, below ) =
                                ( World.workers model.world, World.workers lower )
                        in
                        [ ( model.world.site, plateView { upper = above + 1, spare = below } model.world )
                        , ( lower.site, plateView { upper = above - 1, spare = above } lower )
                        ]

                    Nothing ->
                        []
            , layer = model.layer
            , dayProgress = model.accumulator
            }

        others =
            Maybe.map List.singleton model.other |> Maybe.withDefault []
    in
    case ( currentLook model, model.place, model.looks ) of
        ( Just look, Just place, _ ) ->
            PondScene.view { look = look, time = model.scenery, stage = model.stage, place = place, date = model.world.date }
                config
                { active = tended model, resting = others }

        ( _, _, Unavailable ) ->
            div [ class "pond-note" ] [ text "この池は WebGL で描いています。お使いの環境では WebGL が使えないため、表示できません。別のブラウザか、ブラウザの「ハードウェア アクセラレーション」を有効にしてお試しください。" ]

        _ ->
            div [ class "pond-note" ] [ text "池を準備しています…" ]


{-| 池の名札：来ている仲間と、置いてある罠の数。「＋」で、もう1つの池から仲間を1人回す（世話をしている罠も一緒に移る）。
`upper` は、押したあとに里はずれの池にいる人数
-}
plateView : { upper : Int, spare : Int } -> World -> Html Msg
plateView { upper, spare } w =
    div [ class "pond-plate" ]
        [ div [ class "plate-words" ]
            [ span [ class "plate-name" ]
                [ text
                    (Pond.siteName w.site
                        ++ (if World.settled w then
                                " 🎉"

                            else
                                ""
                           )
                    )
                ]
            , span [ class "plate-crew" ]
                [ text ("👥 " ++ String.fromInt (World.workers w) ++ "人　🪤 " ++ String.fromInt (WaterDict.size w.traps) ++ "個") ]
            ]
        , button
            [ class "plate-more"
            , title "もう1つの池から、仲間を1人回す（世話をしている罠も移る）"
            , attribute "aria-label" (Pond.siteName w.site ++ "に、仲間を1人回す")
            , Html.Attributes.disabled (spare == 0)
            , onClick (Issue (Allot upper))
            ]
            [ text "＋" ]
        ]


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


{-| 地域の地図：立体の谷に2つの池の名札を立て、選んだ池の説明を添える。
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
                        , condition = \site -> recordOf site map |> Maybe.map .condition |> Maybe.withDefault MapScene.untouched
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
                            , p [] [ text "アメリカザリガニ捕獲シミュレーション" ]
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

        sites =
            site :: (Pond.partner site |> Maybe.map List.singleton |> Maybe.withDefault [])

        size =
            List.map (\s -> String.fromInt (10 * round (Pond.squareMeters s / 10)) ++ "m²") sites |> String.join "と"

        depth =
            String.fromFloat (toFloat (round ((List.map Pond.deepest sites |> List.maximum |> Maybe.withDefault 0) * 100)) / 100)

        goal =
            case Progress.aim site of
                Recover ->
                    if Pond.paired site then
                        "両方の池の、生態系の回復"

                    else
                        "生態系の回復（根絶でも達成）"

                Eradicate ->
                    "根絶"

        character =
            case site of
                Pond.TerracePond ->
                    "下の棚田に水を送る池です。はじめは手掴みだけ。捕まえた数でスキルを選び、自分の腕を磨きます。習得したスキルは、次の池でも使えます。"

                Pond.ValleyPond ->
                    "谷をせき止めた、大きなため池です。仲間を集め、罠を増やし、水辺を育てます。ここから始めると、たも網とかご罠までは習得ずみです。"

                Pond.FringePond ->
                    "水路でつながった、小さな池と大きな池です。捕獲は地元の人たちに任せ、仲間と罠を2つの池にどう分けるかを決めます。ここから始めると、前の池までのおもなスキルは習得ずみです。"

                Pond.LakePond ->
                    ""
    in
    div [ class "map-card" ]
        [ p [ class "map-intro" ] [ text "里山のため池でアメリカザリガニが大繁殖し、水草も、メダカやトンボのヤゴも姿を消しつつあります。地域の仲間と、池の生きものを取り戻しましょう。" ]
        , h2 [] [ text (Pond.siteName site) ]
        , p [ class "map-facts" ]
            [ span [] [ text ("🏁 " ++ goal) ]
            , span [] [ text ("広さ 約" ++ size ++ "・深さ 最大" ++ depth ++ "m") ]
            , span [] [ text ("📅 " ++ String.fromInt (Progress.years site) ++ "年") ]
            ]
        , p [] [ text character ]
        , case recordOf site map of
            Just r ->
                p [ class "map-record" ] [ text ("これまでの活動：" ++ r.summary) ]

            Nothing ->
                text ""
        , button [ class "start", onClick StartGame ] [ text "この池からはじめる" ]
        , if List.isEmpty map.records then
            text ""

          else
            p [ class "hint" ] [ text "始めると、地域は最初の様子に戻ります。" ]
        , Html.details []
            [ Html.summary [] [ text "遊びかた" ]
            , p [] [ text "🖱️ 池をクリックしてザリガニを捕まえる" ]
            , p [] [ text "⌨️ 1つ目と2つ目の池では、WASD・矢印キーで自分の人物を歩かせて、進む先を探ることもできる" ]
            , p [] [ text "🌳 スキルツリーで、できることを増やす" ]
            , p [] [ text "📋 日付や捕獲した数を押すと、季節のレポートや水辺の記録が開く（時間が止まります）" ]
            ]
        ]


{-| 上端の表示。押すと、くわしく見られるタブを開く（時間が止まる）
-}
pill : { name : String, hint : String, tab : Tab } -> List (Html Msg) -> Html Msg
pill { name, hint, tab } content =
    button [ class ("pill " ++ name), title hint, onClick (Open (Menu tab)) ]
        (content ++ [ span [ class "pill-more", attribute "aria-hidden" "true" ] [ text "›" ] ])


{-| 日付。池干しの間は、水抜き・干し上げ・注水の進み具合も添える
-}
dateView : World -> Html Msg
dateView w =
    pill { name = "date", hint = "押すと、季節のレポートを開きます", tab = ReportTab 0 }
        [ text ("📅 " ++ Calendar.format w.date ++ "（" ++ Calendar.seasonLabel (Calendar.season w.date) ++ "）")
        , if w.water /= Water.Full then
            span [ class "pill-note" ] [ text ("🚰 " ++ Water.label w.water) ]

          else
            text ""
        ]


{-| 捕獲のまとめ：これまでの総数、先週の数、週ごとの棒（新しい12週。右端が先週）。押すとレポートを開く。

残っている数は現実の池では数えられないので、「大きさを測る調査」を習得したときだけ添える。
先週の数と棒は、始めの1週が終わってから出し、根絶したらしまう

-}
catchesView : List World -> Html Msg
catchesView worlds =
    let
        done =
            List.all World.eradicated worlds

        -- 週ごとの数（新しい順）
        weeks =
            if done then
                []

            else
                worlds
                    |> List.map (World.weeklyCatches 12 >> List.map (Catches.total >> round))
                    |> List.foldl
                        (\more sofar ->
                            if List.isEmpty sofar then
                                more

                            else
                                List.map2 (+) more sofar
                        )
                        []

        -- 数匹の週が大きく見えすぎないように、目盛りの上端は10匹より下げない
        top =
            weeks |> List.maximum |> Maybe.withDefault 0 |> max 10

        bar n =
            span [ class "weekly-bar", style "height" (String.fromFloat (100 * toFloat n / toFloat top) ++ "%") ] []

        lastWeek =
            case weeks of
                n :: _ ->
                    [ span [] [ text ("先週 " ++ String.fromInt n ++ "匹") ] ]

                [] ->
                    []

        remaining =
            if done then
                [ span [ class "pill-note" ] [ text "🎉 根絶" ] ]

            else
                case List.filterMap World.estimate worlds of
                    [] ->
                        []

                    known ->
                        let
                            count pick =
                                approx (List.sum (List.map pick known))
                        in
                        [ span [ class "pill-note" ] [ text ("残り 大人約" ++ count Crayfish.adultsTotal ++ "・子ども約" ++ count Crayfish.immature ++ "匹") ] ]

        line name items =
            if List.isEmpty items then
                text ""

            else
                div [ class name ] items
    in
    button
        [ class "catches"
        , title "これまでに捕獲したアメリカザリガニの数と、週ごとの捕獲数。押すと、手段や大きさの内訳をレポートで見られます"
        , onClick (Open (Menu (ReportTab 0)))
        ]
        [ div [ class "catches-head" ]
            [ span [] [ text "🦞 捕獲", span [ class "caught-word" ] [ text "したザリガニ" ] ]
            , span [] [ span [ class "num" ] [ text (int (List.sum (List.map World.totalCaught worlds))) ], text "匹", span [ class "pill-more", attribute "aria-hidden" "true" ] [ text " ›" ] ]
            ]
        , line "catches-sub" (lastWeek ++ remaining)
        , line "weekly-bars" (List.map bar (List.reverse weeks))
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
            today model.world - e.day < 8 && not (Story.stopsTime e.story)

        ( minor, main_ ) =
            List.filter recent model.log |> List.partition (.story >> Story.isMinor)

        item e =
            ( String.fromInt e.day ++ Pond.siteName e.site ++ Story.title e.story
            , button [ class "pill news", title "押すと解説を読めます（読んでいる間は時間が止まります）", onClick (ReadStory e.site e.story) ]
                [ span [] [ text (Story.icon e.story) ]
                , span [ class "news-text" ] [ text (about model e.site e.story (Story.headline e.story)) ]
                , span [ class "news-more" ] [ text "›" ]
                ]
            )
    in
    Html.Keyed.node "div" [ class "news-list", attribute "role" "status" ] (List.map item (List.take 3 (main_ ++ minor)))


{-| いまの池：季節のレポートの表にない数字（水温・水位）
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
    in
    div [ class "panel status" ]
        [ h3 [] [ text "💧 いまの池" ]
        , div [ class "stat", title "表層水温。ザリガニの活性を左右します" ]
            [ text ("🌡️ 水温 " ++ String.fromInt (round temperature) ++ "℃（ザリガニは" ++ activityText ++ "）") ]
        , div [ class "stat", title "水の透明度。ザリガニやコイが泥をかき回すと濁り、水草が戻ると澄みます。濁ると光が届かず水草が育ちにくくなります" ]
            [ text ("🌊 " ++ Water.label w.water ++ "・水は" ++ clarityText (World.transparency w)) ]
        , div [ class "stat", title "濁っているほど、手や網で探るときにザリガニを見つけにくくなります" ]
            [ text ("🔍 透明度 " ++ String.fromInt (round (World.transparency w)) ++ "cm・見つけやすさは" ++ sightText (World.sight w)) ]
        ]


sightText : Float -> String
sightText sight =
    if sight < 0.9 then
        "低い"

    else if sight < 1.2 then
        "ふつう"

    else
        "高い"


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
    model.pondRect |> Maybe.andThen (\rect -> PondScene.cellAtPoint model.stage (tended model ++ (Maybe.map List.singleton model.other |> Maybe.withDefault [])) rect point)


toastView : Model -> Html Msg
toastView model =
    case model.toast of
        Just t ->
            div [ class "toast" ] [ text t.text ]

        Nothing ->
            text ""



{-| いまの持ち物と、池の中の模型1つが何匹を表すか
-}
belongingsPanel : World -> Html Msg
belongingsPanel w =
    let
        hand =
            World.hand w

        -- 状態を示すチップ（押すものではない）
        chip icon name method extra =
            div
                [ class "tool chip"
                , title (M.methodDescription method)
                ]
                [ span [ class "tool-icon" ] [ text icon ]
                , span [ class "tool-name" ] [ text name ]
                , span [ class "tool-cost" ] [ text extra ]
                ]

        -- 探る道具：手に持っているもの（素手 → たも網）
        handChip =
            chip (M.handIcon hand) (M.handLabel hand) (Catch (M.handTool hand))
                (if w.walker /= Nothing then
                    "歩く先かクリックで探る"

                 else if Pond.paired w.site then
                    "仲間が使う"

                 else
                    "クリックで探る"
                )

        spadeChip =
            if World.knows BurrowDigging w then
                chip "⛏️" "シャベル" (Catch Spade) "巣穴があれば掘る"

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

                     else if World.haulsByHand w then
                        "クリックで回収、ドラッグで動かす"

                     else
                        "ドラッグで動かす"
                    )
    in
    div [ class "panel belongings" ]
        [ h3 [] [ text "🎒 持ち物" ]
        , div [ class "tools" ]
            (if Pond.paired w.site then
                -- 自分では捕らないステージ
                [ trapChip ]

             else
                [ handChip, spadeChip, trapChip ]
            )
        , if Pond.paired w.site then
            div [ class "crew" ] [ text ("👥 この池に来ている仲間 " ++ String.fromInt (World.workers w) ++ "人") ]

          else
            text ""
        , PondScene.legend
        ]


pct : Float -> String
pct ratio =
    String.fromFloat (100 * clamp 0 1 ratio) ++ "%"



-- PANELS


{-| 積み上げグラフの1層。色と名前と、週ごとの記録から値を取り出す関数
-}
type alias Stack record =
    { name : String, color : String, pick : record -> Float }


{-| 手段の色。隣り合う色が、色覚の違いによらず見分けられる並びにしてある（順番を変えたら、確かめなおす）
-}
meansLayers : List (Stack Catches)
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

                ByCarp ->
                    "#0096a8"

                ByEgrets ->
                    "#8aa800"
    in
    List.map (\means -> { name = Catches.label means, color = color means, pick = Catches.got means >> Crayfish.total }) Catches.allMeans


sizeLayers : List (Stack Crayfish.Census)
sizeLayers =
    [ { name = "稚ザリ", color = "#eda092", pick = Crayfish.get Juvenile }
    , { name = "S", color = "#df6f5e", pick = Crayfish.get Subadult }
    , { name = "M", color = "#bd3a30", pick = Crayfish.adultsOf Medium }
    , { name = "L", color = "#7d1010", pick = Crayfish.adultsOf Large }
    ]


{-| 積み上げグラフと凡例（いまの数と割合）。`records` は古い順。凡例は、グラフの積み上げと同じく上から並べる
-}
layeredChart : String -> List (Stack record) -> List ( String, Int ) -> List record -> Html Msg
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
present : List ( String, Int ) -> List (Stack record) -> List (Stack record)
present counts =
    List.filter (\layer -> countOf layer.name counts > 0)


countOf : String -> List ( String, Int ) -> Int
countOf name counts =
    counts |> List.filter (\( n, _ ) -> n == name) |> List.map Tuple.second |> List.sum


{-| 凡例：層の名前・数・割合。グラフの積み上げと同じく上から並べる
-}
legend : List (Stack record) -> List ( String, Int ) -> Html Msg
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


{-| 期間ごとの捕獲数。上は大きさごとに月別、下は手段ごとに季節別（大きさで棒を分ける）。凡例の数は、これまでの合計
-}
harvestPanel : { title : String, ongoing : Bool } -> World.Harvest -> Html Msg
harvestPanel { title, ongoing } harvest =
    let
        -- 続けて遊んで長くなったら、棒が細くなりすぎないように新しい6年分だけを描く
        seasons =
            List.reverse (List.take 24 harvest.seasons)

        months =
            List.reverse (List.take 72 harvest.months)

        nameOf r =
            String.fromInt r.year ++ "年目の" ++ Calendar.seasonLabel r.season

        monthOf m =
            String.fromInt (Calendar.month m.lastDay) ++ "月"

        yearOf m =
            String.fromInt (Calendar.gameYear m.lastDay) ++ "年目"

        meansCounts caught =
            Catches.table caught |> List.map (Tuple.mapBoth Catches.label .total)

        sizesOf row =
            [ ( "稚ザリ", row.juvenile ), ( "S", row.subadult ), ( "M", row.medium ), ( "L", row.large ) ]

        sizeCounts caught =
            sizesOf (Catches.sumRows (Catches.table caught))

        listed counts =
            counts |> List.filter (\( _, n ) -> n > 0) |> List.map (\( n, k ) -> n ++ String.fromInt k) |> String.join "・"

        whole =
            Catches.sumRows (Catches.table harvest.caught)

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

        totalOf caught =
            (Catches.sumRows (Catches.table caught)).total

        -- 季節ごとに、大きさ別の棒を並べ、それぞれを手段で積み上げる
        meansBySeason =
            let
                used =
                    present (meansCounts harvest.caught) meansLayers

                colored =
                    List.map2 Tuple.pair Catches.allMeans meansLayers
                        |> List.filter (\( _, layer ) -> List.member layer.name (List.map .name used))

                bar caught size ( _, n ) =
                    { name = String.left 1 size.name
                    , sum = n
                    , parts = List.map (\( means, layer ) -> { color = layer.color, value = size.pick (Catches.got means caught) }) colored
                    }

                column r =
                    { group = String.fromInt r.year ++ "年目"
                    , tick = Calendar.seasonLabel r.season
                    , detail = detailOf (nameOf r) (totalOf r.caught) (sizeCounts r.caught)
                    , bars = List.map2 (bar r.caught) sizeLayers (sizeCounts r.caught)
                    }
            in
            div [ class "harvest-chart harvest-seasons" ]
                [ span [ class "section-label" ] [ text "手段ごと（季節別）" ]
                , span [ class "hint" ] [ text "　左から稚ザリ・S・M・L" ]
                , Charts.columns "手段ごとの、季節別・大きさ別の捕獲数" (List.map column seasons)
                , countsLine used (meansCounts harvest.caught)
                ]

        sizesByMonth =
            let
                column m =
                    { group = yearOf m
                    , tick = String.fromInt (Calendar.month m.lastDay)
                    , detail = detailOf (yearOf m ++ "の" ++ monthOf m) (totalOf m.caught) (sizeCounts m.caught)
                    , bars =
                        [ { name = ""
                          , sum = totalOf m.caught
                          , parts = List.map (\layer -> { color = layer.color, value = layer.pick (Catches.census m.caught) }) sizeLayers
                          }
                        ]
                    }
            in
            div [ class "harvest-chart harvest-months" ]
                [ span [ class "section-label" ] [ text "大きさごと（月別）" ]
                , Charts.columns "大きさごとの、月別の捕獲数" (List.map column months)
                , countsLine sizeLayers (sizeCounts harvest.caught)
                ]

        -- 色の見本を兼ねて、これまでの合計を横に並べる
        countsLine layers counts =
            let
                count layer =
                    span [ class "legend-item" ]
                        [ span [ class "swatch", style "background" layer.color ] [], text layer.name, span [ class "num" ] [ text (String.fromInt (countOf layer.name counts)) ] ]
            in
            div [ class "legend-items counts-line" ] (List.map count layers)

        notes =
            [ if List.length harvest.seasons > 24 then
                "グラフは新しい6年分です。"

              else
                ""
            , case harvest.seasons |> List.reverse |> List.head of
                Just r ->
                    if not (ongoing && List.length harvest.seasons == 1) && r.days < 60 && List.length harvest.seasons <= 24 then
                        "始めの春は、5月だけの数です。"

                    else
                        ""

                Nothing ->
                    ""
            , case ( ongoing, harvest.months ) of
                ( True, m :: _ ) ->
                    "右端の" ++ Calendar.seasonLabel (Calendar.season m.lastDay) ++ "と" ++ monthOf m ++ "は、まだ途中です。"

                _ ->
                    ""
            , if whole.brooding > 0 then
                "M・Lのうち、抱卵メスは" ++ String.fromInt whole.brooding ++ "匹。"

              else
                ""
            ]
    in
    div [ class "panel harvest" ]
        [ div [ class "panel-head" ] [ h3 [] [ text ("🦞 " ++ title) ], span [ class "num" ] [ text (String.fromInt whole.total ++ "匹") ] ]
        , if whole.total == 0 then
            p [ class "hint" ] [ text "まだ記録がありません" ]

          else
            div []
                [ div [ class "harvest-charts" ] [ sizesByMonth, meansBySeason ]
                , p [ class "hint" ] [ text (String.concat notes) ]
                ]
        ]


{-| きょうまでの捕獲のグラフ
-}
harvestNow : World -> Html Msg
harvestNow w =
    harvestPanel { title = "これまでの捕獲", ongoing = True } (World.harvestSoFar w)


{-| レポートの季節の終わりまでの捕獲のグラフ
-}
harvestAt : Report -> World -> Html Msg
harvestAt r w =
    harvestPanel { title = String.fromInt r.year ++ "年目の" ++ Calendar.seasonLabel r.season ++ "までの捕獲", ongoing = False } (World.harvestUntil r w)


int : Float -> String
int x =
    String.fromInt (round x)


goalsPanel : Model -> Html Msg
goalsPanel model =
    let
        w =
            focused model

        goals =
            World.goals w

        heading =
            case World.aim w of
                Recover ->
                    "生態系回復の目標"

                Eradicate ->
                    "根絶の目標"

        ( rows, hint ) =
            case World.aim w of
                Recover ->
                    ( List.map goalRow goals
                    , if Pond.paired w.site then
                        "両方の池ですべて達成すると、2つの池がよみがえります"

                      else
                        "すべて達成すると、この池はよみがえります。ザリガニの根絶でもクリア"
                    )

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


{-| 残りの推定。推定を始めてからの分だけを描く。「大きさを測る調査」を習得するまでは出さない
-}
remainingPanel : World -> Html Msg
remainingPanel w =
    case World.estimate w of
        Just now ->
            let
                records =
                    w.history |> List.filter .surveyed |> List.reverse |> List.map .crayfish
            in
            div [ class "panel remaining" ]
                [ div [ class "panel-head" ] [ h3 [] [ text "📊 残りの推定" ], span [ class "num" ] [ text ("約" ++ approx (Crayfish.total now) ++ "匹") ] ]
                , if List.length records < 2 then
                    p [ class "hint" ] [ text "推移のグラフは、記録が2週分たまると出ます。" ]

                  else
                    layeredChart "残っているザリガニの推定"
                        sizeLayers
                        (List.map (\layer -> ( layer.name, Report.approximate (layer.pick now) )) sizeLayers)
                        records
                , p [ class "hint" ] [ text ("推定を始めてからの推移（週に1回更新）。M・Lのうち、抱卵メスは約" ++ approx (Crayfish.brooding now) ++ "匹") ]
                ]

        Nothing ->
            text ""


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
            World.tileNow c w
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
            button [ class "log-entry", onClick (ReadStory e.site e.story) ]
                [ span [ class "log-date" ] [ text e.date ]
                , text (Story.icon e.story ++ " " ++ about model e.site e.story (Story.title e.story))
                ]
    in
    div [ class "panel log" ]
        [ h3 [] [ text "📜 できごと（押すと解説を読めます）" ]
        , div [ class "log-entries" ] (List.map entry model.log)
        ]


{-| この冬の水位をどうするか、答えを待っているか
-}
deciding : Model -> Bool
deciding model =
    model.world.plan /= Nothing


{-| 季節の節目で決めること（決めるまで時間は止まる）。習得したものだけを並べる
-}
planView : Model -> Html Msg
planView model =
    let
        canDrain =
            World.knows DrainingTogether model.world

        canLower =
            World.knows WinterLowering model.world

        full =
            model.world.water == Water.Full

        option winter name words =
            button [ class "winter-option", onClick (Issue (DecideWinter winter)) ]
                [ span [ class "winter-name" ] [ text name ], span [ class "winter-words" ] [ text words ] ]
    in
    case ( deciding model, model.dialog ) of
        ( True, [] ) ->
            div [ class "overlay" ]
                [ div [ class "dialog plan" ]
                    [ h2 [] [ text "🚰 この冬、池の水位をどうしますか？" ]
                    , p []
                        [ text
                            ("田んぼに水を使わない、10月中旬〜2月にだけ選べます。選べるのは1シーズンに1回だけです。"
                                ++ (if model.partner /= Nothing then
                                        "里はずれの池と下の大きな池の、両方に行います。"

                                    else
                                        ""
                                   )
                            )
                        ]
                    , div [ class "winter-options" ]
                        ((if full && canLower then
                            [ option LowerWater "📉 水位を下げる" "2月末まで、途中まで下げておく。罠は水ぎわへ移して続けられる。浅くなった所のザリガニをサギが食べ、干上がった巣穴は乾く。" ]

                          else
                            []
                         )
                            ++ (if canDrain then
                                    [ option DrainPond "🚰 池干しをする" "約7週間かけて水を抜いて干し、また水をためる。浅場は干上がり、残った水たまりでまとめて捕れる。コイも回収される。その間、罠は使えない。巣穴に潜った個体は残る。" ]

                                else
                                    []
                               )
                            ++ [ if full then
                                    option KeepWater "今年は見送る" "満水のまま冬を越す。"

                                 else
                                    option KeepWater "水位を下げたままにする" "池干しはせず、2月末までこのまま続ける。"
                               ]
                        )
                    , if canDrain then
                        p [ class "hint" ] [ text "池干し（かいぼり）は、もともとはため池の底にたまった泥を出して、貯められる水の量を保つための管理作業です。ふだんより多くの人手が要ります。" ]

                      else
                        text ""
                    ]
                ]

        _ ->
            text ""


{-| 季節のレポートの表：季節のはじめと終わりの池を並べ、捕獲の総数を添える（手段や大きさの内訳はグラフで見る）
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
                [ row "池の回復" "%" .recovery
                , row "水草" "%" .plantCover
                , row "透明度" "cm" .transparency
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
            [ text ("🦞 この" ++ Calendar.seasonLabel r.season ++ "に捕獲したザリガニ ")
            , Html.strong [] [ text (int (Catches.total r.caught) ++ "匹") ]
            , text (preyNote (Catches.byAnimals r.caught))
            ]
        , if w.waterway /= Nothing && World.knows InflowSurvey w then
            p [ class "report-caught" ]
                [ text "🌾 水路を上って池に入った "
                , Html.strong [] [ text (String.fromInt (r.end.entered - r.start.entered) ++ "匹") ]
                ]

          else
            text ""
        ]


{-| 捕獲数のうち、コイとサギに食べられた分の断り書き（なければ空）
-}
preyNote : Float -> String
preyNote n =
    if n >= 0.5 then
        "（うち、コイ・サギによる捕食 " ++ int n ++ "匹）"

    else
        ""


{-| 各地の活動の紹介
-}
activityView : Activity.Activity -> Html Msg
activityView a =
    div [ class "activity" ]
        [ h3 [] [ text "実際の活動から" ]
        , p [] [ Html.strong [] [ text (a.place ++ "　" ++ a.title) ] ]
        , p [] [ text a.body ]
        , p [ class "activity-source" ] [ text Activity.source ]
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
        ( site, story ) :: _ ->
            let
                reports =
                    case story of
                        SeasonEnded r ->
                            List.filterMap
                                (\w -> List.filter (\past -> past.year == r.year && past.season == r.season) w.reports |> List.head |> Maybe.map (Tuple.pair w))
                                (tended model)

                        _ ->
                            []

                -- 次のステージがない池か
                last =
                    Pond.nextSite model.world.site == Nothing

                paragraphs =
                    String.split "\n\n" (Story.body story)
                        |> List.filter ((/=) "")
                        |> List.map (\para -> p [] (List.intersperse (Html.br [] []) (List.map text (String.split "\n" para))))

                final =
                    case story of
                        SeasonEnded r ->
                            if r.final then
                                [ finalEvaluation (tended model) ]

                            else
                                []

                        EcosystemRecovered _ ->
                            if last then
                                [ closingView (tended model) ]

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

                        EcosystemRecovered _ ->
                            True

                        _ ->
                            False

                again =
                    button [ class "secondary-button", onClick Restart ] [ text "最初からやり直す" ]

                -- 区切りになる知らせでは、次へ進める。根絶できたかどうかは問わない
                buttons =
                    if not restart then
                        [ button [ class "start", onClick CloseDialog ] [ text "続ける" ] ]

                    else if last then
                        [ button [ class "start", onClick CloseDialog ] [ text (if model.partner /= Nothing then "2つの池を見守る" else "この池を見守る") ]
                        , again
                        , button [ class "secondary-button", onClick ChooseAgain ] [ text "地図にもどる" ]
                        ]

                    else
                        [ nextButton model
                        , button [ class "secondary-button", onClick CloseDialog ] [ text "この池を続ける" ]
                        , again
                        ]
            in
            div [ class "overlay" ]
                [ div [ class "dialog", classList [ ( "report", isReport ) ] ]
                    ([ div [ class "dialog-icon" ] [ text (Story.icon story) ]
                     , h2 [] [ text (about model site story (Story.title story)) ]
                     ]
                        ++ (case story of
                                SeasonEnded r ->
                                    if model.partner /= Nothing then
                                        [ pairTable reports, div [ class "pair-notes" ] (List.map pondNotes reports) ]

                                    else
                                    [ div [ class "report-columns" ]
                                        [ div [] (reportTable model.world r :: paragraphs ++ reportTroubles r)
                                        , harvestAt r model.world
                                        ]
                                    ]

                                _ ->
                                    paragraphs
                           )
                        ++ final
                        ++ (if last && isReport && List.length model.world.reports <= 4 then
                                -- 始めの1年だけ、季節ごとに1つずつ
                                [ activityView (Activity.forSeason (Calendar.season model.world.date)) ]

                            else
                                []
                           )
                        ++ [ div [ class "dialog-buttons" ] buttons ]
                    )
                ]

        [] ->
            text ""


{-| 2つの池の季節のレポートで、池ごとに添える文
-}
pondNotes : ( World, Report ) -> Html Msg
pondNotes ( w, r ) =
    div [ class "pond-notes" ]
        (h3 [] [ text (Pond.siteName w.site) ]
            :: List.map (\t -> p [] [ text t ]) (Report.changes r)
            ++ reportTroubles r
        )


{-| 最後の池が回復したときの終わり：点数は付けず、起きたことと、実際の活動への入り口をまとめる
-}
closingView : List World -> Html Msg
closingView worlds =
    let
        total each =
            List.sum (List.map each worlds)

        entered =
            total (.waterway >> Maybe.map Waterway.enteredSoFar >> Maybe.withDefault 0)

        stopped =
            total (.caught >> Catches.got ByWaterway >> Crayfish.total)
    in
    div [ class "closing" ]
        [ p []
            [ text
                (String.join "と" (List.map (.site >> Pond.siteName) worlds)
                    ++ "と水路で、合わせて"
                    ++ int (total World.totalCaught)
                    ++ "匹を捕獲しました"
                    ++ preyNote (total (.caught >> Catches.byAnimals))
                    ++ "。水路を上って小さな池に入ったザリガニは"
                    ++ String.fromInt entered
                    ++ "匹"
                    ++ (if stopped >= 1 then
                            "、水路の網で捕獲したザリガニは" ++ int stopped ++ "匹です。"

                        else
                            "です。"
                       )
                )
            ]
        , activityView Activity.closing
        , h3 [] [ text "参加してみたいと思ったら" ]
        , p [] [ text "ザリガニの捕獲は、少なくとも数年は続けることが大切とされています。自治体や自然観察の施設、保全団体の催しが、最初の入り口になります。" ]
        , p [] [ text "自分たちで始めるときは、池の持ち主や管理者の許可が要ります。使う道具や地域によっては、都道府県の許可も要ります。捕まえたザリガニを、生きたまま野外に放すことは法律で禁じられています。" ]
        ]


finalEvaluation : List World -> Html Msg
finalEvaluation worlds =
    let
        goals =
            List.concatMap World.goals worlds

        metIn =
            List.filter (\g -> g.current >= g.target) >> List.length

        site =
            List.head worlds |> Maybe.map .site |> Maybe.withDefault Pond.firstSite

        aim =
            Progress.aim site

        -- 2つの池を手入れするステージでは、進みの遅いほうの池で決める
        stars =
            List.map starsOf worlds |> List.minimum |> Maybe.withDefault 0

        starsOf w =
            if World.eradicated w then
                3

            else
                case ( aim, World.currentPhase w ) of
                    ( _, Declining ) ->
                        1

                    ( _, HighDensity ) ->
                        0

                    _ ->
                        -- 低密度。根絶が目標の池では、確かめていなければここまで
                        if aim == Recover && metIn (World.goals w) >= 4 then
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
        , p [] [ text (String.fromInt (Progress.years site) ++ "年間の活動お疲れさまでした。" ++ message) ]
        , p [] [ text ("捕獲したザリガニ " ++ int (List.sum (List.map World.totalCaught worlds)) ++ "匹" ++ preyNote (List.sum (List.map (.caught >> Catches.byAnimals) worlds))
                    ++ (if aim == Recover then
                            " ／ 回復目標 " ++ String.fromInt (metIn goals) ++ "/" ++ String.fromInt (List.length goals) ++ " 達成"

                        else
                            ""
                       )
                )
            ]
        , p [ class "hint" ]
            [ text
                (if Pond.nextSite site == Nothing then
                    "このまま、池の手入れを続けることもできます。"

                 else
                    if Maybe.map Pond.paired (Pond.nextSite site) == Just True then
                        "いまの結果のままで、次へ進めます。"

                    else
                        "いまの結果のままで、次へ進めます。習得したスキルと、残ったポイントも持っていきます。"
                )
            ]
        ]

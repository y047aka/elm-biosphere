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
import Domain.Watershed as Watershed exposing (Focus)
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
    = MapScreen -- 地域の地図。ここから始め、次の池へ移るときもここを通る
    | Playing


{-| 池の上に開く画面
-}
type Panel
    = NoPanel
    | Menu Tab
    | Leaving -- 地図にもどるか、確かめる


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
    { world : World -- いま手入れしている池。3つ目のステージでは、最後に触れたほうの池
    , other : Maybe World -- もう1つの池：2つ目のステージでは裏で進む棚田の池、3つ目ではもう片方の池
    , focus : Focus -- 3つ目のステージ：この季節に、仲間が受け持つ所
    , turns : Int -- 3つ目のステージ：受け持ちを選んだ回数
    , cleared : Bool -- 2つの池がそろって目標に届いたことを、もう伝えたか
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
    , place : Maybe PondScene.Place -- 谷の風景（まだ作っていなければ Nothing）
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
    ( titled map Calendar.start Nothing Pond.firstSite newcomer flags
    , if flags.webgl then
        Task.attempt GotFirstMap (MapScene.load Spring)

      else
        Cmd.none
    )


{-| 始めに持っているもの：手づかみだけ
-}
newcomer : Skill.Kit
newcomer =
    { skills = [], points = 0 }


{-| 地図の画面。`place` は、作ってあればその池の風景
-}
titled : Map -> Date -> Maybe PondScene.Place -> Site -> Skill.Kit -> Flags -> Model
titled map opening place site kit flags =
    let
        ( layout, stage ) =
            arrange (shotOf site False) flags
    in
    { world = World.init site opening kit flags.seed
    , other = Nothing
    , focus = Watershed.Channel
    , turns = 0
    , cleared = False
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

        place =
            case model.place of
                Just p ->
                    p

                Nothing ->
                    PondScene.prepare ()

        fresh =
            titled model.map opening (Just place) site kit next
    in
    ( receive [ greeting ] { fresh
            | screen = Playing
            , looks =
                if model.place == Nothing then
                    fresh.looks

                else
                    model.looks
        }
    , if model.place == Nothing && flags.webgl then
        loadLooks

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
            |> Tuple.mapFirst
                (\m ->
                    if journey.from /= journey.to then
                        -- 離れた池も、裏で時間が進む
                        { m | other = Just (World.leave model.world) }

                    else
                        m
                )


{-| 離れる池の様子を、地図に残す。見ていない池は、様子だけを新しくする
-}
recorded : Model -> Map
recorded model =
    let
        map =
            model.map

        conditionOf w =
            { murk =
                -- 手つかずの池の濁りは約0.7。地図では、それを始めの色に揃える
                0.95 * min 1 (World.turbidity w / 0.7)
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
            , done = World.settled w
            }

        away w =
            if joined model then
                fresh w

            else
                recordOf w.site map |> Maybe.map (\r -> { r | condition = conditionOf w }) |> Maybe.withDefault (fresh w)
    in
    { map
        | records =
            List.foldl (\r records -> r :: List.filter (\old -> old.site /= r.site) records)
                map.records
                (fresh model.world :: (Maybe.map away model.other |> Maybe.map List.singleton |> Maybe.withDefault []))
    }



-- TWO PONDS


{-| 2つの池を合わせて手入れしているか（3つ目のステージ）
-}
joined : Model -> Bool
joined model =
    model.world.shared /= Nothing


{-| 2つの池をそろえて変える。見ている池はそのまま
-}
withPonds : (Ponds -> Ponds) -> Model -> Model
withPonds change model =
    case model.other of
        Just other ->
            let
                after =
                    change (pondsOf model.world other)
            in
            if model.world.site == Pond.ValleyPond then
                { model | world = after.valley, other = Just after.terrace }

            else
                { model | world = after.terrace, other = Just after.valley }

        Nothing ->
            model


type alias Ponds =
    { valley : World, terrace : World }


pondsOf : World -> World -> Ponds
pondsOf a b =
    if a.site == Pond.ValleyPond then
        { valley = a, terrace = b }

    else
        { valley = b, terrace = a }


{-| 2つの池を合わせて手入れし始める。谷あいの池にいるまま、時間は続く
-}
joinPonds : Model -> Model
joinPonds model =
    case model.other of
        Just terrace ->
            let
                before =
                    recordOf terrace.site model.map |> Maybe.map .done |> Maybe.withDefault False

                ( layout, stage ) =
                    arrange PondScene.Whole model.flags

                next =
                    withPonds Watershed.join { model | dialog = [], panel = NoPanel, map = recorded model, layout = layout, stage = stage }

                left =
                    next.other |> Maybe.map (World.crayfishTotals >> .total) |> Maybe.withDefault 0

                found =
                    if left < 1 then
                        Story.NoneFound

                    else if before then
                        Story.CameBack

                    else
                        Story.StillThere
            in
            receive [ BothPonds { found = found, done = World.settled model.world } ] next

        Nothing ->
            model


{-| もう1つの池に持ちかえる。どちらの池も画面にあるので、変わるのはメニューの中身だけ
-}
turnTo : Site -> Model -> Model
turnTo site model =
    case model.other of
        Just other ->
            if joined model && other.site == site then
                { model | world = other, other = Just model.world }

            else
                model

        Nothing ->
            model


{-| ステージごとの、谷の写し方
-}
shotOf : Site -> Bool -> PondScene.Shot
shotOf site linked =
    if linked then
        PondScene.Whole

    else
        case site of
            Pond.TerracePond ->
                PondScene.Upper

            Pond.ValleyPond ->
                PondScene.Lower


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
        on Low
            (if shot == PondScene.Whole then
                36

             else
                44
            )
            6

    else
        on Wide
            (if shot == PondScene.Whole then
                -- 奥の小さな池は、左右のパネルの間に収まる
                12

             else
                50
            )
            14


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
    | SelectPond Site -- 地図で池を押し、説明を見る
    | Hurry -- 移動の場面をとばす
    | GotFirstMap (Result WebGL.Texture.Error Palette.Look) -- 春の地図が描けるようになった
    | PrepareFirstPond
    | GotMapLooks (Result WebGL.Texture.Error SeasonLooks)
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
    | CloseDialog
    | ReadStory Story -- 知らせや履歴を押して、解説を開く
    | Open Panel
    | PressPause -- Esc・Pキー：メニューを開け閉めする
    | LearnSkill Skill
    | Resized Int Int
    | Restart
    | Join -- 3つ目のステージ：2つの池を合わせて手入れし始める
    | TurnTo Site -- 3つ目のステージ：メニューで見る池を選ぶ
    | Assign Focus -- 3つ目のステージ：この季節に、仲間が受け持つ所を決める
    | DecideDraining Site Bool
    | MoveOn Site -- 次のステージの池へ
    | ChooseAgain -- 地図にもどる


update : Msg -> Model -> ( Model, Cmd Msg )
update msg model =
    case msg of
        StartGame ->
            let
                site =
                    Pond.firstSite

                map =
                    model.map
            in
            -- 新しく始めると、地域は始めの様子に戻る
            depart
                { from = site, to = site, greeting = Welcome site, kit = newcomer, leaving = Calendar.start, opening = Calendar.start, walk = 0, clock = 0 }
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
                ( { model | place = Just (PondScene.prepare ()) }, loadLooks )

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
                    arrange (shotOf model.world.site (joined model)) resized
            in
            ( { model | flags = resized, layout = layout, stage = stage, carrying = Nothing }, Cmd.none )

        PressPause ->
            if not (List.isEmpty model.dialog) || draining model /= Nothing then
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
            click cell model

        PressCell cell ->
            -- 罠や囲いのあるマスで押したら、ドラッグを始める（そのまま離せば普通のクリック）
            let
                facing =
                    if model.carrying == Nothing then
                        turnTo (Pond.siteOf cell) model

                    else
                        model
            in
            case ( facing.carrying, Pond.water cell ) of
                ( Nothing, Just c ) ->
                    if WaterDict.member c facing.world.traps then
                        ( { facing | carrying = Just (CarryTrap c), hover = Just cell }, Cmd.none )

                    else if World.insideFence c facing.world then
                        ( { facing | carrying = Just (CarryFence c), hover = Just cell }, Cmd.none )

                    else
                        ( model, Cmd.none )

                _ ->
                    ( model, Cmd.none )

        DropOnCell cell ->
            let
                released =
                    { model | carrying = Nothing }
            in
            if model.carrying /= Nothing && Pond.siteOf cell /= model.world.site then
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

        ReadStory story ->
            ( { model | dialog = model.dialog ++ [ story ] }, Cmd.none )

        Join ->
            ( joinPonds model, Cmd.none )

        TurnTo site ->
            ( turnTo site model, Cmd.none )

        Assign focus ->
            update CloseDialog (withPonds (Watershed.assign focus) { model | focus = focus, turns = model.turns + 1 })

        DecideDraining site yes ->
            if model.world.site == site then
                ( command (DecideKaibori yes) Nothing model, Cmd.none )

            else
                ( { model | other = Maybe.map (\w -> World.apply (DecideKaibori yes) w |> Result.map Tuple.first |> Result.withDefault w) model.other }, Cmd.none )

        CloseDialog ->
            ( { model | dialog = List.drop 1 model.dialog, accumulator = 0 }, Cmd.none )

        Restart ->
            let
                map =
                    model.map
            in
            enter (Welcome Pond.firstSite) Calendar.start newcomer Pond.firstSite { model | map = { map | records = [] } }

        MoveOn site ->
            depart
                { from = model.world.site
                , to = site
                , greeting = MovedOn { to = site, done = World.settled model.world }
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
            ( { model | screen = MapScreen, panel = NoPanel, dialog = [], carrying = Nothing, map = { map | selected = Pond.firstSite } }, Cmd.none )


{-| 池を押したとき：そこを探る
-}
click : Cell -> Model -> ( Model, Cmd Msg )
click cell touched =
    let
        site =
            Pond.siteOf cell

        model =
            turnTo site touched
    in
    if model.world.site /= site then
        ( { model
            | toast =
                Just
                    { text =
                        case site of
                            Pond.ValleyPond ->
                                "谷あいのため池は、この池の次に手入れします"

                            Pond.TerracePond ->
                                "棚田の小さな池です。いまは谷あいのため池を手入れしています"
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
                |> (if joined model then
                        withPonds Watershed.share

                    else
                        identity
                   )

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
    noted model.world.site stories { model | dialog = model.dialog ++ List.filter Story.stopsTime stories }


{-| できごとの記録に加える
-}
noted : Site -> List Story -> Model -> Model
noted site stories model =
    { model | log = List.take 40 (List.map (LogEntry (today model.world) (Calendar.format model.world.date) site) (List.reverse stories) ++ model.log) }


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
    model.screen == Playing && currentLook model /= Nothing && model.panel == NoPanel && model.carrying == Nothing && List.isEmpty model.dialog && draining model == Nothing


advance : Float -> Model -> Model
advance dt model =
    if running model then
        let
            -- 1コマで進むのは最大0.25日。タブを離れていた間の時間はまとめて進めない
            progress =
                model.accumulator + min 250 dt / 1000 * daysPerSecond
        in
        if progress >= 1 then
            day { model | accumulator = progress - 1 }

        else
            { model | accumulator = progress }

    else
        model



{-| 1日進める。もう1つの池があれば、合わせて進める
-}
day : Model -> Model
day model =
    case model.other of
        Nothing ->
            let
                ( world, stories ) =
                    World.step model.world
            in
            receive stories { model | world = world }

        Just other ->
            if joined model then
                let
                    ( ponds, stories ) =
                        Watershed.step (pondsOf model.world other)

                    ( here, there ) =
                        if model.world.site == Pond.ValleyPond then
                            ( stories.valley, stories.terrace )

                        else
                            ( stories.terrace, stories.valley )

                    -- 始めの季節が終わるまでは、2つの池の様子を見る
                    done =
                        not model.cleared && model.turns >= 2 && Watershed.recovered ponds

                    next =
                        withPonds (always ponds) model
                            |> noted other.site (List.filter (not << Story.stopsTime) there)
                            |> receive here
                in
                if done then
                    receive [ WatershedRecovered ] { next | cleared = True }

                else
                    next

            else
                let
                    ( world, stories ) =
                        World.step model.world

                    ( valley, terrace ) =
                        Watershed.behind world other
                in
                receive stories { model | world = valley, other = Just terrace }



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
                    [ -- 左：いちばん見てほしいもの（いま・できること）と、新しいできごと
                      div [ class "top-main" ]
                        [ div [ class "top-row" ] [ dateView model.world, treeButton model.world ]
                        , newsView model
                        ]
                    , -- 右：補助の情報
                      catchesView (model.world :: (if joined model then Maybe.map List.singleton model.other |> Maybe.withDefault [] else []))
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
                    , pondSwitch model
                    , case tab of
                        ReportTab ago ->
                            reportTab ago model

                        SkillTab selected ->
                            SkillTree.view
                                { onSelect = Just >> SkillTab >> Menu >> Open
                                , onLearn = LearnSkill
                                , selected = selected
                                }
                                model.world

                        ShoreTab ->
                            shoreTab model.world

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
            model.world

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
                , div [ class "report-columns" ]
                    [ div [ class "panel past-report" ]
                        (reportTable w r :: List.map (\t -> p [] [ text t ]) (Report.changes r) ++ reportTroubles r)
                    , harvestAt r w
                    ]
                ]

        _ ->
            text ""


{-| 区切りの知らせを閉じて続けたあとも、レポートから次へ進めるボタン
-}
onward : Model -> List (Html Msg)
onward model =
    if not (joined model) && (World.settled model.world || Calendar.daysElapsed model.world.date >= 365 * Progress.years model.world.site) then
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
            button [ class "start", onClick Join ] [ text "次へ：棚田の池を訪ねる" ]


{-| 見る池の切り替え（2つの池を合わせて手入れする間だけ）
-}
pondSwitch : Model -> Html Msg
pondSwitch model =
    if joined model then
        div [ class "pond-switch", attribute "role" "group", attribute "aria-label" "見る池" ]
            (List.map
                (\site ->
                    let
                        here =
                            site == model.world.site
                    in
                    button
                        [ classList [ ( "current", here ) ]
                        , attribute "aria-pressed"
                            (if here then
                                "true"

                             else
                                "false"
                            )
                        , Html.Attributes.disabled here
                        , onClick (TurnTo site)
                        ]
                        [ text (shortName site) ]
                )
                Pond.sites
            )

    else
        text ""


shortName : Site -> String
shortName site =
    case site of
        Pond.TerracePond ->
            "棚田の池"

        Pond.ValleyPond ->
            "谷あいの池"


{-| スキルツリーを開くボタン。使えるポイントの数を添え、習得できるものがあれば目立たせる
-}
treeButton : World -> Html Msg
treeButton w =
    let
        left =
            World.pointsLeft w

        ready =
            List.any (\s -> World.learnable s w == Ok ()) (Skill.all (World.treeOf w))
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

        others =
            Maybe.map List.singleton model.other |> Maybe.withDefault []
    in
    case ( currentLook model, model.place, model.looks ) of
        ( Just look, Just place, _ ) ->
            PondScene.view { look = look, time = model.scenery, stage = model.stage, place = place, date = model.world.date }
                config
                (if joined model then
                    { active = model.world :: others, resting = [] }

                 else
                    { active = [ model.world ], resting = others }
                )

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
                                        MapScene.OnTheWay walked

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

        size =
            String.fromInt (10 * round (Pond.squareMeters site / 10))

        depth =
            String.fromFloat (toFloat (round (Pond.deepest site * 100)) / 100)

        goal =
            case Progress.aim site of
                Recover ->
                    "生態系の回復（根絶でも達成）"

                Eradicate ->
                    "根絶"

        character =
            case site of
                Pond.TerracePond ->
                    "下の棚田に水を送る池です。はじめは手づかみだけ。捕まえた数でスキルを選び、自分の腕を磨きます。習得したスキルは、次の池でも使えます。"

                Pond.ValleyPond ->
                    "谷をせき止めた、大きなため池です。仲間を集め、罠を増やし、水辺を育てます。棚田の小さな池の次に向かいます。"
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
        , button [ class "start", onClick StartGame ] [ text "はじめる" ]
        , if List.isEmpty map.records then
            text ""

          else
            p [ class "hint" ] [ text "始めると、地域は最初の様子に戻ります。" ]
        , Html.details []
            [ Html.summary [] [ text "遊びかた" ]
            , p [] [ text "🖱️ 池をクリックしてザリガニを捕まえる" ]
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
        , if Water.isLowered w.water then
            span [ class "pill-note" ] [ text ("🚰 " ++ Water.label w.water) ]

          else
            text ""
        ]


{-| 捕獲のまとめ：これまでの総数、先週の数、週ごとの棒（新しい12週。右端が先週）。押すとレポートを開く。

残っている数は現実の池では数えられないので、「生息数の推定」を習得したときだけ添える。
先週の数と棒は、始めの1週が終わってから出し、根絶したらしまう

-}
catchesView : List World -> Html Msg
catchesView ponds =
    let
        linked =
            List.length ponds > 1

        done =
            List.all World.eradicated ponds

        -- 2つの池を合わせた週ごとの数（新しい順）
        weeks =
            if done && not linked then
                []

            else
                List.map (World.weeklyCatches 12 >> List.map (Catches.total >> round)) ponds |> List.foldl added []

        added a b =
            case ( a, b ) of
                ( x :: xs, y :: ys ) ->
                    x + y :: added xs ys

                ( _, [] ) ->
                    a

                ( [], _ ) ->
                    b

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
                [ span [ class "pill-note" ]
                    [ text
                        (if linked then
                            -- また上ってくるかもしれない
                            "いまは0匹"

                         else
                            "🎉 根絶"
                        )
                    ]
                ]

            else
                case List.filterMap World.estimate ponds of
                    [] ->
                        []

                    censuses ->
                        [ span [ class "pill-note" ] [ text ("残り約" ++ approx (List.sum (List.map Crayfish.total censuses)) ++ "匹") ] ]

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
            , span [] [ span [ class "num" ] [ text (int (List.sum (List.map World.totalCaught ponds))) ], text "匹", span [ class "pill-more", attribute "aria-hidden" "true" ] [ text " ›" ] ]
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
            , button [ class "pill news", title "押すと解説を読めます（読んでいる間は時間が止まります）", onClick (ReadStory e.story) ]
                [ span [] [ text (Story.icon e.story) ]
                , span [ class "news-text" ] [ text (whose model e ++ Story.headline e.story) ]
                , span [ class "news-more" ] [ text "›" ]
                ]
            )
    in
    Html.Keyed.node "div" [ class "news-list", attribute "role" "status" ] (List.map item (List.take 3 (main_ ++ minor)))


{-| 2つの池を合わせて手入れする間は、どちらの池のできごとかを添える
-}
whose : Model -> LogEntry -> String
whose model e =
    if joined model then
        shortName e.site ++ "："

    else
        ""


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
    model.pondRect |> Maybe.andThen (\rect -> PondScene.cellAtPoint model.stage (model.world :: (Maybe.map List.singleton model.other |> Maybe.withDefault [])) rect point)


toastView : Model -> Html Msg
toastView model =
    case model.toast of
        Just t ->
            div [ class "toast" ] [ text t.text ]

        Nothing ->
            text ""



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
            model.world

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
                    if joined model then
                        ( List.map goalRow goals ++ [ beyond ], "2つの池がどちらも、すべて達成するか根絶に届くとクリア。期限はありません" )

                    else
                        ( List.map goalRow goals, "すべて達成すると、この池はよみがえります。ザリガニの根絶でもクリア" )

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

        -- もう1つの池の進み具合
        beyond =
            case model.other of
                Just o ->
                    let
                        list =
                            World.goals o

                        settled =
                            World.settled o
                    in
                    p [ class "beyond" ]
                        [ text
                            ((if settled then
                                "✅ "

                              else
                                "⬜ "
                             )
                                ++ Pond.siteName o.site
                                ++ "："
                                ++ (if settled then
                                        "目標に届いています"

                                    else
                                        String.fromInt (List.length (List.filter (\g -> g.current >= g.target) list)) ++ " / " ++ String.fromInt (List.length list) ++ " 達成"
                                   )
                            )
                        ]

                Nothing ->
                    text ""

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


{-| 残りの推定。推定を始めてからの分だけを描く。「生息数の推定」を習得するまでは出さない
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
                , text (Story.icon e.story ++ " " ++ whose model e ++ Story.title e.story)
                ]
    in
    div [ class "panel log" ]
        [ h3 [] [ text "📜 できごと（押すと解説を読めます）" ]
        , div [ class "log-entries" ] (List.map entry model.log)
        ]


{-| 池干しをするか、答えを待っている池
-}
draining : Model -> Maybe Site
draining model =
    (model.world :: (Maybe.map List.singleton model.other |> Maybe.withDefault []))
        |> List.filter (\w -> w.plan /= Nothing)
        |> List.head
        |> Maybe.map .site


{-| 季節の節目で決めること（決めるまで時間は止まる）
-}
planView : Model -> Html Msg
planView model =
    case ( draining model, model.dialog ) of
        ( Just site, [] ) ->
            div [ class "overlay" ]
                [ div [ class "dialog plan" ]
                    [ h2 [] [ text
                            ("🚰 この冬、"
                                ++ (if joined model then
                                        Pond.siteName site ++ "の"

                                    else
                                        ""
                                   )
                                ++ "池干しをしますか？"
                            )
                        ]
                    , p []
                        [ text ("10月中旬になり、田んぼに水を使わない時期が来ました。" ++ "池干し（かいぼり）は、もともとはため池の底にたまった泥を出して、貯められる水の量を保つための管理作業です。ふだんより多くの人手が要ります。" ++ "池の水を抜いて干すと、浅場のザリガニは干上がり、残った水たまりでまとめて捕れます。コイも回収されます。") ]
                    , p []
                        [ text "ただし巣穴に潜った個体は残ります。その間、罠は協力者が引き上げておき、満水に戻ったら元の場所に置き直します。池干しは1シーズンに1回だけで、見送ると次の秋まで待つことになります。" ]
                    , div [ class "dialog-buttons" ]
                        [ button [ class "start", onClick (DecideDraining site True) ] [ text "池干しをする（すぐ水を抜き始める）" ]
                        , button [ onClick (DecideDraining site False) ] [ text "今年は見送る" ]
                        ]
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
            ]
        , if w.shared /= Nothing && w.waterway /= Nothing then
            p [ class "report-caught" ]
                [ text "🌾 水路を上って池に入った "
                , Html.strong [] [ text (String.fromInt (r.end.entered - r.start.entered) ++ "匹") ]
                ]

          else
            text ""
        ]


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


{-| 3つ目のステージ：この季節に、仲間が受け持つ所を選ぶ
-}
assignments : Model -> Html Msg
assignments model =
    let
        choice focus =
            let
                ( icon, label, note ) =
                    focusText focus
            in
            button [ class "undertaking", onClick (Assign focus) ]
                [ span [ class "node-icon" ] [ text icon ]
                , span []
                    [ Html.strong []
                        [ text
                            (label
                                ++ (if model.turns > 0 && focus == model.focus then
                                        "（いまの受け持ち）"

                                    else
                                        ""
                                   )
                            )
                        ]
                    , text note
                    ]
                ]
    in
    div [ class "undertakings" ]
        (h3 [] [ text ("この" ++ Calendar.seasonLabel (Calendar.season model.world.date) ++ "、仲間はどこを受け持ちますか？") ] :: List.map choice Watershed.focuses)


focusText : Focus -> ( String, String, String )
focusText focus =
    case focus of
        Watershed.Channel ->
            ( "🥅", "水路で止める", "水路口に網を張り、上ってくるザリガニを捕る。冬は水路の泥を上げ、隠れたザリガニを拾う。" )

        Watershed.Pond Pond.ValleyPond ->
            ( "🏞️", "谷あいのため池で捕る", "毎日、浅場を手づかみで探る。ここに残る数が減ると、水路を上る数も減る。" )

        Watershed.Pond Pond.TerracePond ->
            ( "🌾", "棚田の小さな池で捕る", "毎日、浅場を手づかみで探る。水路を上って入ってきたザリガニを捕る。" )


{-| 3つ目のステージの季節のレポートに添える、もう1つの池のひとこと
-}
beyondLine : Model -> Html Msg
beyondLine model =
    case ( joined model, model.other ) of
        ( True, Just o ) ->
            case o.reports of
                r :: _ ->
                    p [ class "report-caught" ]
                        [ text
                            (Pond.siteName o.site
                                ++ "では "
                                ++ int (Catches.total r.caught)
                                ++ "匹を捕獲"
                                ++ (if o.waterway == Nothing then
                                        ""

                                    else
                                        "、水路を上って池に入ったザリガニは " ++ String.fromInt (r.end.entered - r.start.entered) ++ "匹"
                                   )
                            )
                        ]

                [] ->
                    text ""

        _ ->
            text ""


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
        first :: _ ->
            let
                -- 2つの池を手入れしている間は、選んでいるほうの池のレポートを見せる
                story =
                    case ( first, joined model, model.world.reports ) of
                        ( SeasonEnded _, True, r :: _ ) ->
                            SeasonEnded r

                        _ ->
                            first

                paragraphs =
                    String.split "\n\n" (Story.body story)
                        |> List.filter ((/=) "")
                        |> List.map (\para -> p [] (List.intersperse (Html.br [] []) (List.map text (String.split "\n" para))))

                final =
                    case story of
                        SeasonEnded r ->
                            if r.final then
                                [ finalEvaluation model.world ]

                            else
                                []

                        WatershedRecovered ->
                            [ closingView model ]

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

                        WatershedRecovered ->
                            True

                        _ ->
                            False

                again =
                    button [ class "secondary-button", onClick Restart ] [ text "最初からやり直す" ]

                -- 3つ目のステージでは、始まりと季節の変わり目に、仲間の受け持ちを決める
                turning =
                    joined model
                        && (case story of
                                SeasonEnded _ ->
                                    True

                                BothPonds _ ->
                                    True

                                _ ->
                                    False
                           )

                -- 区切りになる知らせでは、次へ進める。根絶できたかどうかは問わない
                buttons =
                    if turning then
                        []

                    else if not restart then
                        [ button [ class "start", onClick CloseDialog ] [ text "続ける" ] ]

                    else if joined model then
                        [ button [ class "start", onClick CloseDialog ] [ text "2つの池を見守る" ]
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
                     , h2 [] [ text (Story.title story) ]
                     , if isReport then
                        pondSwitch model

                       else
                        text ""
                     ]
                        ++ (case story of
                                SeasonEnded r ->
                                    [ div [ class "report-columns" ]
                                        [ div [] (reportTable model.world r :: beyondLine model :: paragraphs ++ reportTroubles r)
                                        , harvestAt r model.world
                                        ]
                                    ]

                                _ ->
                                    paragraphs
                           )
                        ++ final
                        ++ (if turning then
                                [ assignments model ]

                            else
                                []
                           )
                        ++ (if turning && model.turns >= 1 && model.turns <= 4 then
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


{-| 2つの池がそろったときの終わり：点数は付けず、起きたことと、実際の活動への入り口をまとめる
-}
closingView : Model -> Html Msg
closingView model =
    let
        ponds =
            model.world :: (Maybe.map List.singleton model.other |> Maybe.withDefault [])

        caught =
            List.map World.totalCaught ponds |> List.sum

        entered =
            List.filterMap .waterway ponds |> List.map Waterway.enteredSoFar |> List.sum

        stopped =
            List.map (.caught >> Catches.got ByWaterway >> Crayfish.total) ponds |> List.sum
    in
    div [ class "closing" ]
        [ p []
            [ text
                ("2つの池と水路で、合わせて"
                    ++ int caught
                    ++ "匹を捕獲しました。水路を上って棚田の池に入ったザリガニは"
                    ++ String.fromInt entered
                    ++ "匹"
                    ++ (if stopped >= 1 then
                            "、水路で止めたザリガニは" ++ int stopped ++ "匹です。"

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
        , p [] [ text ("捕獲したザリガニ " ++ int (World.totalCaught w) ++ "匹"
                    ++ (if aim == Recover then
                            " ／ 回復目標 " ++ String.fromInt met ++ "/" ++ String.fromInt (List.length goals) ++ " 達成"

                        else
                            ""
                       )
                )
            ]
        , p [ class "hint" ]
            [ text
                "いまの結果のままで、次へ進めます。習得したスキルと、残ったポイントも持っていきます。"
            ]
        ]

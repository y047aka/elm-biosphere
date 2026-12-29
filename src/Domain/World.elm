module Domain.World exposing
    ( Patch
    , Snapshot
    , World
    , apply
    , recovery
    , knows
    , learnable
    , pointsEarned
    , reportSoFar
    , pointsLeft
    , nextPoint
    , kit
    , hand
    , gear
    , plotCells
    , movedFence
    , insideFence
    , Plan(..)
    , crayfishTotals
    , crayfishCensus
    , crayfishDensity
    , currentPhase
    , drawdownNow
    , tileNow
    , goals
    , aim
    , settled
    , leave
    , eradicated
    , room
    , untouched
    , init
    , allot
    , workers
    , patchAt
    , wariness
    , transparency
    , sight
    , turbidity
    , plantCover
    , step
    , walk
    , walkArea
    , totalCaught
    , weeklyCatches
    , Harvest
    , harvestSoFar
    , harvestUntil
    , estimate
    , trapsPlaced
    , trapsWorking
    , haulsByHand
    , diggers
    , haulers
    , netters
    , bundleSpots
    , burrowCounts
    , burrowedAt
    , waterTemperature
    , temperatureAt
    )

{-| ため池全体の状態と、1日ごとの更新。

    step : World -> ( World, List Story )

    apply : Command -> World -> Result Refusal ( World, List Story )

生態系（ザリガニ・水草・在来種・コイ）と、人の活動（道具・罠・水管理・協力者）を
ひとつの不変データとして持ち、純粋関数で更新する。

-}

import Dict exposing (Dict)
import Domain.Calendar as Calendar exposing (Date)
import Domain.CatchMap as CatchMap exposing (CatchMap)
import Domain.Catches as Catches exposing (Catches, Means(..))
import Domain.Command exposing (Command(..))
import Domain.Crayfish as Crayfish exposing (Build(..), Class(..), Crayfish, State(..))
import Domain.Disturbance as Disturbance exposing (Disturbance)
import Domain.Management as M exposing (Method(..), Refusal(..), Tool(..), TrapKind(..))
import Domain.Natives as Natives exposing (Native(..), Natives)
import Domain.Pond as Pond exposing (Site, Footing(..), Shore(..), Tile, WaterCell)
import Domain.Progress as Progress exposing (Aim(..), Phase(..))
import Domain.Report as Report exposing (Report)
import Domain.Restoring as Restoring
import Domain.Skill as Skill exposing (Skill(..))
import Domain.Story as Story exposing (Recurrence(..), Story(..))
import Domain.Trap as Trap exposing (Trap)
import Domain.Trouble as Trouble exposing (Trouble)
import Domain.Walker as Walker exposing (Walker)
import Domain.Water as Water exposing (Winter(..), Clarity, Regime(..))
import Domain.WaterDict as WaterDict exposing (WaterDict)
import Domain.Waterway as Waterway exposing (Waterway)
import Domain.WaterMap as WaterMap exposing (WaterMap)
import Random


type alias Patch =
    { plant : Float
    , crayfish : Crayfish
    }


type alias Snapshot =
    { day : Int
    , crayfish : Crayfish.Census -- 池全体の区分ごとの数
    , plantCover : Float
    , natives : Natives
    , carp : Int
    , caught : Catches -- その日までの累計
    , surveyed : Bool -- 残りの数を推定していたか
    , transparency : Float
    }


type alias World =
    { site : Site -- どの池か
    , date : Date
    , patches : WaterMap Patch
    , natives : Natives
    , carp : Int
    , water : Water.Regime
    , traps : WaterDict Trap
    , caught : Catches
    , history : List Snapshot
    , told : List Story
    , seed : Random.Seed
    , initialAdults : Float
    , seasonStart : SeasonStart
    , reports : List Report -- これまでの季節のレポート（新しい順）
    , months : List MonthCatches -- 終わった月の捕獲（新しい順）
    , monthStart : Catches -- いまの月のはじめまでの累計
    , kaiboriYears : List Int
    , disturbance : Disturbance
    , clarity : Clarity
    , matedShare : Float
    , catchMap : CatchMap -- どのマスで何匹捕獲したか
    , lifted : List ( WaterCell, Float ) -- 最後の1日に、引き上げた人工水草ごとに捕れた数（画面の表示用）
    , landed : List ( WaterCell, Float ) -- 最後の1日に、罠ごとに捕れた数（時計回り。画面の表示用）
    , brought : Int -- 前の池までに得て、持ってきたポイント（習得に使った分も含む）
    , learned : List Skill -- 習得したスキル（新しい順）
    , fence : List WaterCell -- 水草の囲いの中のマス（なければ空）
    , startCover : Float -- 始めの水草の被度（回復の度合いを測る基準）
    , plan : Maybe Plan -- 季節の節目で決めること（決めるまで時間は止まる）
    , kaiboriAsked : List Int -- 池干しをするか聞いた年（1シーズンに1回だけ聞く）
    , kaiboriStranded : Float -- 今回の池干しで干上がって死んだ数
    , strayed : Float -- 水を下げたときに陸へ逃げた数の累計（波板で捕った分も含む）
    , ashore : Crayfish.Census -- 水を下げたときに陸へ逃げ、水が戻るのを待っている数
    , shifted : List { now : WaterCell, home : WaterCell } -- 水位が下がり、仲間が水ぎわへ移した罠の、いまの場所と元の場所
    , quiet : Quiet
    , waterway : Maybe Waterway -- 下の池からザリガニが上ってくる水路（なければ Nothing）
    , entering : List { day : Int, count : Int, netted : Int } -- この数日に、水路から池へ入った数と、網で捕れた数（新しい順。画面の表示用）
    , allied : Float -- 一緒に手入れする、もう1つの池で捕った数（ポイントは合わせて数える）
    , share : Share -- 仲間と罠のうち、この池に回す分
    , walker : Maybe Walker -- 行き先を指示して探らせる、自分の人物（いない池では、マスを押して自分で探る）
    , nearby : Maybe Natives -- もう1つの池の在来種（虫はそこからも飛んでくる）
    , source : Float -- 下の池の成体の多さ（始めを1とした割合）。水路を上ってくる数を決める
    }


{-| 仲間と罠の分け方：`among` 人のうち `here` 人がこの池に来る。罠は、世話をする人についていくので、同じ割合で分かれる。
端数で合計が変わらないよう、`rest` の池は、もう一方の残りをもらう
-}
type alias Share =
    { here : Int, among : Int, rest : Bool }


{-| 1匹も捕れない日が続いているか。
捕れた数は端数を含むので、`caught` からの増え方が半分（四捨五入で1匹）に届いたら、1匹捕れたと数える
-}
type alias Quiet =
    { days : Int -- 動く季節に、探るか罠を置いても、1匹も捕れなかった日の数
    , caught : Float -- 最後に1匹捕れたときの累計
    , effort : Float -- きのうまでにかけた手間の合計
    }


{-| 季節の節目で決めること
-}
type Plan
    = WinterPlan -- 10月中旬：この冬の水位をどうするか


{-| ひと月に捕獲した分。`lastDay` は、その月の終わりの日（いまの月なら、きょう）
-}
type alias MonthCatches =
    { lastDay : Date, caught : Catches }


{-| 季節のはじめの様子（季節のレポートで比べるため）
-}
type alias SeasonStart =
    { day : Int
    , adults : Float
    , mark : Report.Mark
    , caught : Catches
    , natives : Natives
    , plantCover : Float
    }


-- INIT


totalCaught : World -> Float
totalCaught w =
    Catches.total w.caught


{-| 新しい `n` 週の、週ごとの捕獲の記録（新しい順。いまの週は、終わるまで入れない）
-}
weeklyCatches : Int -> World -> List Catches
weeklyCatches n w =
    let
        recent =
            List.take (n + 1) w.history
    in
    List.map2 (\newer older -> Catches.since older.caught newer.caught) recent (List.drop 1 recent)


{-| グラフに描く、ある日までの捕獲の記録。季節と月は新しい順
-}
type alias Harvest =
    { seasons : List Report
    , months : List MonthCatches
    , caught : Catches -- 始めからの合計
    }


{-| きょうまでの記録（先頭の季節と月は、まだ途中）
-}
harvestSoFar : World -> Harvest
harvestSoFar w =
    { seasons = reportSoFar w :: w.reports
    , months = { lastDay = w.date, caught = Catches.since w.monthStart w.caught } :: w.months
    , caught = w.caught
    }


{-| そのレポートの季節が終わった日までの記録
-}
harvestUntil : Report -> World -> Harvest
harvestUntil report w =
    let
        now =
            harvestSoFar w

        ( later, seasons ) =
            splitWhile (\r -> ( r.year, r.season ) /= ( report.year, report.season )) now.seasons

        isLater m =
            List.any (\r -> ( r.year, r.season ) == ( Calendar.seasonYear m.lastDay, Calendar.season m.lastDay )) later
    in
    { seasons = seasons
    , months = List.filter (not << isLater) now.months
    , caught = List.foldl (\r total -> Catches.since r.caught total) now.caught later
    }


splitWhile : (a -> Bool) -> List a -> ( List a, List a )
splitWhile keep list =
    case list of
        x :: rest ->
            if keep x then
                Tuple.mapFirst ((::) x) (splitWhile keep rest)

            else
                ( [], list )

        [] ->
            ( [], [] )


{-| 残っているザリガニの推定（スキル「大きさを測る調査」）。週に1回の記録ごとに更新する。
推定の計算や誤差は扱わず、池にいる数をそのまま使う。画面では、おおよその数に丸めて見せる
-}
estimate : World -> Maybe Crayfish.Census
estimate w =
    if knows SizeSurvey w then
        List.head w.history |> Maybe.map .crayfish

    else
        Nothing


{-| 池に置いている罠の数（種類ごと）
-}
trapsPlaced : TrapKind -> World -> Int
trapsPlaced kind w =
    WaterDict.foldl
        (\_ t n ->
            if Trap.kind t == kind then
                n + 1

            else
                n
        )
        0
        w.traps


{-| 罠を使えるか。池干しの間（水抜きから注水が終わるまで）は、協力者が引き上げておき、
満水に戻ったら元の場所に置き直す
-}
trapsWorking : World -> Bool
trapsWorking w =
    not (Water.isDrained w.water)


{-| 罠の中身を、プレイヤーがクリックで回収するか（「罠を任せる」を習得すると、協力者が毎日回収する）
-}
haulsByHand : World -> Bool
haulsByHand w =
    trapsWorking w && not (knows TrapSquad w)


{-| すべての罠の中にいる、まだ回収していない数
-}
heldInTraps : World -> Float
heldInTraps w =
    WaterDict.foldl (\_ t n -> n + Trap.held t) 0 w.traps


{-| 罠の中身を回収する
-}
haulAt : WaterCell -> World -> World
haulAt c w =
    case WaterDict.get c w.traps of
        Just trap ->
            { w | traps = WaterDict.insert c (Trap.emptied trap) w.traps, caught = Catches.haul (Trap.holding trap) w.caught, catchMap = CatchMap.add c (Trap.held trap) w.catchMap }

        Nothing ->
            w


haulAll : World -> World
haulAll w =
    List.foldl (Tuple.first >> haulAt) w (WaterDict.toList w.traps)


{-| 侵入から何年も経ち、ザリガニが池を支配している状態から始める。
まず捕獲なしで3年分シミュレーションを空回しして、
自然な分布・季節状態（=5月1日）にしてから在来種を初期値に置く。
-}
init : Site -> Date -> Skill.Kit -> Int -> World
init site opening carried seedValue =
    let
        natives =
            Natives.initial (Pond.roominess site)

        blank =
            { site = site
            , date = opening
            , patches =
                WaterMap.initialize site
                    (\c ->
                        { plant = 0.05 * Pond.plantCeiling (Pond.waterTile c)
                        , crayfish = Crayfish.fromList [ ( Juvenile, 4 ), ( Adult Large Active, 6 ) ]
                        }
                    )
            , natives = natives
            , carp = 0
            , water = Full
            , traps = WaterDict.empty
            , caught = Catches.empty
            , history = []
            , told = []
            , seed = Random.initialSeed seedValue
            , initialAdults = 1
            , seasonStart = { day = 0, adults = 1, mark = emptyMark, caught = Catches.empty, natives = natives, plantCover = 0 }
            , reports = []
            , months = []
            , monthStart = Catches.empty
            , kaiboriYears = []
            , disturbance = Disturbance.none
            , clarity = Water.initialClarity
            , matedShare = Crayfish.matedShare 1000
            , landed = []
            , catchMap = CatchMap.empty
            , lifted = []
            , learned = []
            , brought = carried.points
            , fence = []
            , startCover = 0
            , plan = Nothing
            , kaiboriAsked = []
            , kaiboriStranded = 0
            , ashore = Crayfish.empty
            , strayed = 0
            , shifted = []
            , quiet = { days = 0, caught = 0, effort = 0 }
            , walker =
                if site == Pond.ValleyPond then
                    Just (Walker.start (Pond.outfall site))

                else
                    Nothing
            , waterway =
                if Pond.climbable site then
                    Just Waterway.quiet

                else
                    Nothing
            , entering = []
            , allied = 0
            , share = { here = 1, among = 1, rest = False }
            , nearby = Nothing
            , source = 1
            }

        pass days w0 =
            List.foldl (\_ w -> Tuple.first (stepEcology w)) w0 (List.range 1 days)

        spunUp =
            pass (365 * 3) blank

        adults =
            (crayfishTotals spunUp).adults
    in
    { spunUp
        | date = opening
        , natives = natives
        , carp = 0
        , initialAdults = adults
        , startCover = plantCover spunUp
        , waterway = Maybe.map Waterway.recount spunUp.waterway
        , entering = []
        , told = [ Welcome site ]
    }
        |> (\w -> List.foldr learn w carried.skills)
        -- コイは、放した池にだけいる
        |> (\w -> { w | carp = 0 })
        |> (\w -> { w | seasonStart = seasonStartOf w })
        |> recordSnapshot



-- QUERIES


patchAt : WaterCell -> World -> Patch
patchAt c w =
    WaterMap.get c w.patches


drawdownNow : World -> Float
drawdownNow w =
    Water.level w.site w.date w.water


{-| いまの水位でのマス。水位が下がっているときは、干上がった所に接するマスを岸とみなす（`tilesAt`）
-}
tileNow : WaterCell -> World -> Tile
tileNow c w =
    tileAt (drawdownNow w) w.water c


{-| `dd` だけ水位が下がったときのマス。池干しの間は、もとの岸のままにする
-}
tileAt : Float -> Water.Regime -> WaterCell -> Tile
tileAt dd water c =
    let
        t =
            Pond.waterTile c

        dry n =
            Pond.footing dd (Pond.waterTile n) == Exposed
    in
    if dd > 0 && not (Water.isDrained water) && t.shore == Offshore && not (dry c) && List.any dry (Pond.neighbors c) then
        { t | shore = NaturalShore }

    else
        t


waterTemperature : World -> Float
waterTemperature w =
    Calendar.waterTemperature w.date


{-| そのマスの水温
-}
temperatureAt : WaterCell -> World -> Float
temperatureAt c w =
    warmthAt w.site (drawdownNow w) w.date (Pond.waterTile c)


{-| `dd` だけ水位が下がった池の、そのマスの水温。干上がったマスは、池の平均とみなす
-}
warmthAt : Site -> Float -> Date -> Tile -> Float
warmthAt site dd =
    let
        depths =
            Pond.waterCells site
                |> List.filterMap
                    (\c ->
                        case Pond.footing dd (Pond.waterTile c) of
                            Submerged d ->
                                Just d

                            Exposed ->
                                Nothing
                    )

        mean =
            List.sum depths / toFloat (max 1 (List.length depths))
    in
    \date t ->
        case Pond.footing dd t of
            Submerged d ->
                Calendar.waterTemperatureAt (d - mean) date

            Exposed ->
                Calendar.waterTemperature date


crayfishTotals : World -> { immature : Float, adults : Float, active : Float, burrowed : Float, total : Float }
crayfishTotals w =
    let
        sum =
            crayfishCensus w
    in
    { immature = Crayfish.immature sum
    , adults = Crayfish.adultsTotal sum
    , active = Crayfish.active sum
    , burrowed = Crayfish.burrowed sum
    , total = Crayfish.total sum
    }


{-| 池全体の区分ごとの数
-}
crayfishCensus : World -> Crayfish.Census
crayfishCensus w =
    WaterMap.foldl (\_ p acc -> Crayfish.add p.crayfish acc) Crayfish.empty w.patches


{-| 在来種への捕食圧の指標：1マスあたりの活動中のザリガニ（稚ザリは0.3匹換算）
-}
crayfishDensity : World -> Float
crayfishDensity w =
    let
        t =
            crayfishTotals w
    in
    (t.active + 0.3 * t.immature) / toFloat (Pond.waterTileCount w.site)


plantCover : World -> Float
plantCover w =
    WaterMap.sum .plant w.patches / toFloat (Pond.waterTileCount w.site)


currentPhase : World -> Phase
currentPhase w =
    let
        t =
            crayfishTotals w
    in
    case Progress.phase { initialAdults = w.initialAdults, adults = t.adults, total = t.total } of
        Progress.Eradicated ->
            -- 下から入り続ける池では、いっとき0匹になっても根絶とは言えない
            if Pond.climbable w.site then
                LowDensity

            else
                Progress.Eradicated

        other ->
            other


goals : World -> List Progress.Goal
goals w =
    Progress.recoveryGoals w.site { plantCover = plantCover w, natives = w.natives }



{-| 目標
-}
aim : World -> Aim
aim w =
    Progress.aim w.site


{-| 目標に届いているか（根絶か、回復）
-}
settled : World -> Bool
settled w =
    eradicated w || (aim w == Recover && Progress.recovered (goals w))


{-| 根絶したか。根絶を目標にする池では、一斉に調べて確かめるまでは、いなくなっていても「根絶」としない
-}
eradicated : World -> Bool
eradicated w =
    case aim w of
        Recover ->
            currentPhase w == Progress.Eradicated

        Eradicate ->
            List.member EradicationConfirmed w.told


{-| まだ1日も進めず、何もしていないか
-}
untouched : World -> Bool
untouched w =
    Calendar.daysElapsed w.date == 0 && totalCaught w <= 0


{-| 谷池を1としたときの池の広さ
-}
room : World -> Float
room w =
    Pond.roominess w.site


{-| コイの数を、谷池の広さあたりに直したもの。同じ数でも、小さな池ほど影響が大きい
-}
carpCrowd : World -> Float
carpCrowd w =
    toFloat w.carp / room w


-- DAILY STEP


{-| 1日進める
-}
step : World -> ( World, List Story )
step world =
    let
        before =
            observe world

        ( w1, ecoStories ) =
            stepEcology world

        w2 =
            watchQuiet <| monthly <| weekly (tendTraps <| sundayClass <| squadDig <| liftBundles <| clubSearch <| followWater <| readyTraps { w1 | disturbance = Disturbance.calmDown w1.disturbance })
    in
    narrate before { w2 | walker = Maybe.map Walker.nextDay w2.walker } ecoStories
        |> Tuple.mapFirst refreshPlan


{-| 人が捕った数。罠に入って、まだ回収していない分も含む（「1匹も捕れない日」を数えるので、コイやサギに食べられた分は入れない）
-}
trappedOrCaught : World -> Float
trappedOrCaught w =
    Catches.byPeople w.caught + heldInTraps w


{-| 1匹も捕れない日を数える。ザリガニの動く季節に、探るか罠を置いた日だけを数え、何もしなかった日は飛ばす
-}
watchQuiet : World -> World
watchQuiet w =
    let
        effort =
            List.sum (List.map (\means -> Catches.effort means w.caught) Catches.allMeans)

        before =
            w.quiet

        looked =
            effort > before.effort && trapsWorking w && Crayfish.activity (waterTemperature w) >= 0.3
    in
    if trappedOrCaught w - before.caught >= 0.5 then
        { w | quiet = { days = 0, caught = trappedOrCaught w, effort = effort } }

    else if looked then
        { w | quiet = { before | days = before.days + 1, effort = effort } }

    else
        { w | quiet = { before | effort = effort } }


{-| 生態系と水管理を1日分進める（物語の判定は含まない）
-}
stepEcology : World -> ( World, List Story )
stepEcology world =
    let
        date =
            Calendar.next world.date

        temperature =
            Calendar.waterTemperature date

        act =
            Crayfish.activity temperature

        doy =
            Calendar.dayOfYear date

        ( water, waterEvent ) =
            Water.advance date world.water

        dd =
            Water.level world.site date water

        -- 水位が下がっている日は、マスの岸を引き直しておく
        shoreline =
            if dd > 0 && not (Water.isDrained water) then
                Just (WaterMap.initialize world.site (tileAt dd water))

            else
                Nothing

        tileOf c =
            case shoreline of
                Just tiles ->
                    WaterMap.get c tiles

                Nothing ->
                    Pond.waterTile c

        falling =
            case water of
                Water.Lowering _ ->
                    True

                _ ->
                    False

        draining =
            Water.isLowered water

        pondAdults =
            (crayfishTotals world).adults

        warmthOf =
            warmthAt world.site dd date

        habitatOf : Tile -> Patch -> Crayfish.Habitat
        habitatOf t p =
            let
                warmth =
                    warmthOf t
            in
            { temperature = warmth
            , activity = Crayfish.activity warmth
            , dayOfYear = doy
            , footing = Pond.footing dd t
            , shore = t.shore
            , plant = p.plant
            , carp = carpCrowd world / 2
            , draining = draining || falling
            }

        seeds =
            case world.fence of
                [] ->
                    0

                cells ->
                    Restoring.seeding * List.sum (List.map (\c -> (WaterMap.get c world.patches).plant) cells) / toFloat (List.length cells)

        -- 池干しの間は、罠を引き上げておく
        sunk =
            if not (Water.isDrained water) then
                world.traps

            else
                WaterDict.empty

        -- 1. 巣穴への出入り
        burrowed =
            WaterMap.indexedMap (\c p -> { p | crayfish = Crayfish.burrow (habitatOf (tileOf c) p) p.crayfish }) (keepOut world.site world.fence world.patches)

        -- 1b. 水を下げている間、干上がったマスから陸へ逃げる
        ( remaining, fled ) =
            if draining || falling then
                fleeing dd burrowed

            else
                ( burrowed, Crayfish.empty )

        -- 2. 移動（好みの場所・罠の餌に引き寄せられる）
        moved =
            move world.site tileOf act dd world.fence sunk remaining

        -- 3. 罠
        ( trapped, filled ) =
            runTraps tileOf (warmthOf >> Crayfish.activity) dd sunk moved

        ( traps, landed ) =
            if Water.isDrained water then
                ( world.traps, [] )

            else if knows TrapSquad world then
                -- 協力者が、その日のうちに回収する
                ( WaterDict.map Trap.emptied filled, WaterDict.toList filled |> List.map (Tuple.mapSecond Trap.holding) )

            else
                ( filled, [] )

        -- 手間は、沈めている罠1個につき1日分
        tended =
            WaterDict.foldl (\_ _ -> Catches.record ByTrap Crayfish.empty) canal.caught sunk

        -- 3b. 水路を上って入ってくるザリガニ
        canal =
            case world.waterway of
                Just way ->
                    let
                        { climbed, netted, waterway } =
                            Waterway.advance
                                { dayOfYear = doy
                                , activity = act
                                , crowd = world.source
                                , stopping = List.map Skill.stopping world.learned |> List.maximum |> Maybe.withDefault 0
                                }
                                way

                        add p =
                            { p | crayfish = Crayfish.add (Waterway.census doy climbed) p.crayfish }
                    in
                    { waterway = Just waterway
                    , entering =
                        if List.isEmpty climbed && List.isEmpty netted then
                            []

                        else
                            [ { day = Calendar.daysElapsed date, count = List.length climbed, netted = List.length netted } ]
                    , patches = WaterMap.update (Pond.outfall world.site) add trapped
                    , caught = Catches.record ByWaterway (Waterway.census doy netted) world.caught
                    }

                Nothing ->
                    { waterway = Nothing, entering = [], patches = trapped, caught = world.caught }

        -- 4. 池干しの一斉捕獲など
        w0 =
            { world
                | date = date
                , water = water
                , patches = canal.patches
                , traps = traps
                , waterway = canal.waterway
                , entering = canal.entering ++ List.take 6 world.entering
                , caught =
                    List.foldl (Tuple.second >> Catches.haul) tended landed
                        |> (if walled && Crayfish.total fled > 0 then
                                Catches.record ByDraining fled

                            else
                                identity
                           )
                , strayed = world.strayed + Crayfish.total fled
                , ashore =
                    if walled then
                        world.ashore

                    else
                        Crayfish.add world.ashore fled
                , catchMap = List.foldl (\( c, got ) -> CatchMap.add c (Crayfish.total got)) (CatchMap.nextDay world.catchMap) landed
                , landed = landed |> List.map (Tuple.mapSecond Crayfish.total) |> List.sortBy (Tuple.first >> Pond.bearing)
            }

        walled =
            knows SheetFence world

        ( afterEvent, eventStories ) =
            case waterEvent of
                Just Water.LevelRestored ->
                    ( comeBack w0, [] )

                Just Water.DryReached ->
                    kaiboriHarvest w0

                Just Water.RefillComplete ->
                    ( comeBack { w0 | patches = mapWater sprout w0.patches, clarity = Water.consolidate w0.clarity }, [ SeedBankSprouts ] )

                Nothing ->
                    ( w0, [] )

        -- 5. 成長・死亡、水草、産卵・孵化。交尾の時期の終わりに交尾済みのメスの割合を決める
        mated =
            if doy == Crayfish.matingSeasonEnd then
                Crayfish.matedShare pondAdults

            else
                world.matedShare

        -- 産卵できる岸のマス（水のある岸）。沖の成体も岸に集まって産卵するとみなし、
        -- 岸のマスの成体に対する池全体の成体の比だけ、岸のマスでまとめて産む
        spawnShore t =
            t.shore /= Offshore && Pond.footing dd t /= Exposed

        freeAdults p =
            Crayfish.active p.crayfish + Crayfish.burrowed p.crayfish

        ( shoreFree, pondFree ) =
            WaterMap.foldl
                (\c p ( sh, all ) ->
                    ( if spawnShore (tileOf c) then
                        sh + freeAdults p

                      else
                        sh
                    , all + freeAdults p
                    )
                )
                ( 0, 0 )
                afterEvent.patches

        gathering =
            if shoreFree > 0 then
                pondFree / shoreFree

            else
                0

        grownAndReleased =
            WaterMap.indexedMap
                (\c p ->
                    let
                        t =
                            tileOf c

                        h =
                            habitatOf t p

                        ( alive, byCarp ) =
                            Crayfish.demography h p.crayfish

                        byEgrets =
                            egretsTake h.footing alive

                        survived =
                            Crayfish.sub alive byEgrets |> dryOut h.footing

                        ( crayfish, released ) =
                            Crayfish.brood h { mated = mated, gathering = gathering } survived

                        -- 池干しで干上がったマスで死んだ数（取り残されて死んだ個体）
                        stranded =
                            if draining && h.footing == Exposed then
                                max 0 (Crayfish.total p.crayfish - Crayfish.total survived)

                            else
                                0
                    in
                    ( { plant = growPlant temperature act seeds (Water.isDrained water) (insideFence c world) (carpCrowd afterEvent) world.clarity t h.footing p
                      , crayfish = crayfish
                      }
                    , { released = released, stranded = stranded, byCarp = byCarp, byEgrets = byEgrets }
                    )
                )
                afterEvent.patches

        -- 冬に水位を下げた池と、池干しの池：浅い所では、巣穴の外にいるものがサギに食べられる
        egretsTake foot =
            Crayfish.map
                (\cl v ->
                    case ( foot, cl ) of
                        ( _, Adult _ InBurrow ) ->
                            0

                        ( _, Adult _ Brooding ) ->
                            0

                        ( Submerged depth, _ ) ->
                            if Water.drawsEgrets water && depth < wading then
                                v * egrets

                            else
                                0

                        _ ->
                            0
                )

        -- 干上がった巣穴は乾く
        dryOut foot =
            case ( water, foot ) of
                ( Water.Low _, Exposed ) ->
                    Crayfish.map
                        (\cl v ->
                            case cl of
                                Adult _ InBurrow ->
                                    v * (1 - dryBurrows)

                                Adult _ Brooding ->
                                    v * (1 - dryBurrows)

                                _ ->
                                    v
                        )

                _ ->
                    identity

        eatenBy whom =
            WaterMap.foldl (\_ ( _, day ) -> Crayfish.add (whom day)) Crayfish.empty grownAndReleased

        strandedToday =
            WaterMap.sum (Tuple.second >> .stranded) grownAndReleased

        -- 5b. 稚ザリの誕生：子を放った母親の数からくじでひと腹ずつ決め、巣穴のまわりに加える
        ( ( spawned, broods ), spawnSeed ) =
            Random.step
                (releaseBroods world.site dd
                    (WaterMap.map (Tuple.second >> .released) grownAndReleased)
                    (WaterMap.map Tuple.first grownAndReleased)
                )
                afterEvent.seed

        broodStories =
            if pondAdults < 20 && not (List.isEmpty broods) then
                [ BroodReleased ]

            else
                []

        w3 =
            murkiness act
                { afterEvent
                    | patches = spawned
                    , seed = spawnSeed
                    , matedShare = mated
                    , kaiboriStranded = afterEvent.kaiboriStranded + strandedToday
                    , caught = Catches.eaten { carp = eatenBy .byCarp, egrets = eatenBy .byEgrets } afterEvent.caught
                    , catchMap = WaterMap.foldl (\c ( _, day ) -> CatchMap.add c (Crayfish.total day.byCarp + Crayfish.total day.byEgrets)) afterEvent.catchMap grownAndReleased
                }

        -- 6. 在来種
        ( grown, arrived, seed ) =
            Natives.step
                { room = room w3
                , dayOfYear = doy
                , activity = act
                , crayfishDensity = crayfishDensity w3
                , carp = carpCrowd w3
                , plantCover = plantCover w3
                , waterPresent = not draining
                , nearby = world.nearby
                }
                w3.natives
                w3.seed

        -- 7. ごく少数になったら0とみなす
        totals =
            crayfishTotals w3

        patches =
            if totals.total < 0.5 then
                WaterMap.map (\p -> { p | crayfish = Crayfish.empty }) w3.patches

            else
                w3.patches

    in
    ( { w3
        | natives = shelter doy { w3 | natives = grown }
        , seed = seed
        , patches = patches
      }
    , eventStories ++ broodStories ++ List.map NativeReturned arrived
    )


{-| 避難ビオトープ：繁殖期に、ヤゴとミズカマキリが少しずつ増える
-}
shelter : Int -> World -> Natives
shelter doy w =
    let
        bump native more natives =
            Natives.set native (Natives.get native natives + more) natives
    in
    if not (knows RefugeTub w) || doy < 130 || doy > 230 then
        w.natives

    else
        w.natives
            |> bump Dragonfly Restoring.tubDragonfly
            |> bump WaterScorpion Restoring.tubScorpion


{-| その日に子を放った母親の数（マスごとの期待値）から、ひと腹ずつの数をくじで決め、
母親のマスを選んでひと腹分の稚ザリを加える。ひと腹の半分は母親の巣穴のマスに、
残りはまわりの水のあるマスに散らばる。戻り値の2番目はそれぞれのひと腹の数。
-}
releaseBroods : Site -> Float -> WaterMap Float -> WaterMap Patch -> Random.Generator ( WaterMap Patch, List Float )
releaseBroods site dd mothers patches =
    let
        expected =
            WaterMap.sum identity mothers

        whole =
            floor expected

        submerged c =
            Pond.footing dd (Pond.waterTile c) /= Exposed

        nests =
            Pond.waterCells site
                |> List.map (\c -> ( WaterMap.get c mothers, c ))
                |> List.filter (\( wgt, _ ) -> wgt > 0)

        count =
            Random.float 0 1
                |> Random.map
                    (\u ->
                        if u < expected - toFloat whole then
                            whole + 1

                        else
                            whole
                    )

        oneBrood =
            case nests of
                first :: rest ->
                    Random.map2 Tuple.pair
                        (Random.weighted first rest)
                        (Random.float Crayfish.broodSize.low Crayfish.broodSize.high)
                        |> Random.map Just

                [] ->
                    Random.constant Nothing

        addJuveniles n c ps =
            WaterMap.update c (\p -> { p | crayfish = Crayfish.update Juvenile ((+) n) p.crayfish }) ps

        place ( nest, size ) ps =
            let
                around =
                    List.filter submerged (Pond.neighbors nest)

                share =
                    if List.isEmpty around then
                        0

                    else
                        size / 2 / toFloat (List.length around)
            in
            List.foldl (addJuveniles share) (addJuveniles (size - share * toFloat (List.length around)) nest ps) around
    in
    count
        |> Random.andThen (\n -> Random.list n oneBrood)
        |> Random.map
            (\drawn ->
                let
                    broods =
                        List.filterMap identity drawn
                in
                ( List.foldl place patches broods, List.map Tuple.second broods )
            )


{-| 池の中のマスごとに更新する（マスの地形情報つき）
-}
mapWater : (Tile -> Patch -> Patch) -> WaterMap Patch -> WaterMap Patch
mapWater f =
    WaterMap.indexedMap (\c p -> f (Pond.waterTile c) p)



-- WATER MANAGEMENT


{-| 水が抜けきった日：地域総出で水たまりと池底を捜索する
-}
kaiboriHarvest : World -> ( World, List Story )
kaiboriHarvest w =
    let
        dd =
            drawdownNow w

        results =
            mapWaterWithCatch
                (\t p ->
                    let
                        eff =
                            case Pond.footing dd t of
                                Exposed ->
                                    0.6

                                Submerged _ ->
                                    0.8

                        c =
                            p.crayfish

                        -- 巣穴の中の個体は残る
                        caughtHere =
                            Crayfish.map (\cl v -> v * Crayfish.catchRate Crayfish.Unbiased { adult = eff, juvenile = eff } cl) c
                    in
                    ( { p | crayfish = Crayfish.sub c caughtHere }
                    , caughtHere
                    )
                )
                w.patches

        ( patches, harvested ) =
            results

        natives =
            List.foldl
                (\n ns ->
                    let
                        survival =
                            case n of
                                Dragonfly ->
                                    0.6

                                Snail ->
                                    0.75

                                DivingBeetle ->
                                    0.85

                                WaterScorpion ->
                                    0.85

                                _ ->
                                    0.92
                    in
                    Natives.set n (Natives.get n ns * survival) ns
                )
                w.natives
                Natives.all

        w_ =
            { w
                | patches = patches
                , natives = natives
                , carp = 0
                , caught = Catches.record ByDraining harvested w.caught
                , catchMap = takenBetween w.patches patches w.catchMap
            }
    in
    ( w_
    , [ KaiboriHarvest { caught = round (Crayfish.total harvested), stranded = round w.kaiboriStranded, hidden = (crayfishTotals w_).total >= 1, carp = w.carp, traps = WaterDict.size w.traps } ]
    )


{-| 捕獲の前と後で、マスごとに減った数を記録する
-}
takenBetween : WaterMap Patch -> WaterMap Patch -> CatchMap -> CatchMap
takenBetween before after map =
    WaterMap.foldl (\c p -> CatchMap.add c (Crayfish.total p.crayfish - Crayfish.total (WaterMap.get c after).crayfish)) map before


{-| 池の中のマスごとに捕獲し、更新後の記録と捕獲数の合計を返す
-}
mapWaterWithCatch : (Tile -> Patch -> ( Patch, Crayfish.Census )) -> WaterMap Patch -> ( WaterMap Patch, Crayfish.Census )
mapWaterWithCatch f patches =
    let
        pairs =
            WaterMap.indexedMap (\c p -> f (Pond.waterTile c) p) patches
    in
    ( WaterMap.map Tuple.first pairs
    , WaterMap.foldl (\_ ( _, caught ) acc -> Crayfish.add caught acc) Crayfish.empty pairs
    )


{-| サギが歩いて食べられる水深（m）と、そこにいる個体が1日に食べられる割合、
干上がった巣穴で1日に乾いて死ぬ割合。どれも仮定で、数字の根拠はない
-}
wading : Float
wading =
    0.3


egrets : Float
egrets =
    0.015


dryBurrows : Float
dryBurrows =
    0.004


{-| 水を下げている日に、干上がったマスで活動していた成体の一部が、陸へ逃げる（割合は仮定）
-}
fleeing : Float -> WaterMap Patch -> ( WaterMap Patch, Crayfish.Census )
fleeing dd patches =
    mapWaterWithCatch
        (\t p ->
            if Pond.footing dd t == Exposed then
                let
                    gone =
                        Crayfish.map
                            (\cl v ->
                                case cl of
                                    Adult _ Active ->
                                        0.3 * v

                                    _ ->
                                        0
                            )
                            p.crayfish
                in
                ( { p | crayfish = Crayfish.sub p.crayfish gone }, gone )

            else
                ( p, Crayfish.empty )
        )
        patches


{-| 陸へ逃げたもののうち、生き延びた分が、水の戻った池の岸へ帰ってくる（割合は仮定）
-}
comeBack : World -> World
comeBack w =
    let
        shore =
            Pond.waterCells w.site |> List.filter (\c -> (Pond.waterTile c).shore /= Offshore && not (insideFence c w))

        each =
            Crayfish.scale (0.7 / toFloat (max 1 (List.length shore))) w.ashore
    in
    { w
        | ashore = Crayfish.empty
        , patches = List.foldl (\c -> WaterMap.update c (\p -> { p | crayfish = Crayfish.add each p.crayfish })) w.patches shore
    }


{-| 埋土種子からの発芽
-}
sprout : Tile -> Patch -> Patch
sprout t p =
    let
        ceiling =
            Pond.plantCeiling t
    in
    if ceiling >= 0.6 then
        { p | plant = min ceiling (p.plant + 0.12 * ceiling) }

    else
        p



-- PLANTS


{-| 水草の1日の増減。囲いの中（`fenced`）はザリガニに食べられない。
`drained` は池干しの途中。`seeds` は、囲いの中で育った株から池じゅうへ散る種や切れ端が、1日に芽吹く分
-}
growPlant : Float -> Float -> Float -> Bool -> Bool -> Float -> Clarity -> Tile -> Footing -> Patch -> Float
growPlant temperature act seeds drained fenced carp clarity t foot p =
    let
        v =
            p.plant

        ceiling =
            Pond.plantCeiling t

        warmth =
            clamp 0 1 ((temperature - 12) / 10)

        c =
            p.crayfish

        grazing =
            if fenced then
                0

            else
                0.006 * act * (Crayfish.active c + 0.25 * Crayfish.immature c) * v / (v + 0.05)

        carpDamage =
            0.0012 * carp * act * v
    in
    case foot of
        Exposed ->
            -- 池干しでは底まで乾いて枯れる。水位が下がるだけなら、湿った泥の上で休む（仮定）
            if drained then
                max 0 (v - 0.01 * v)

            else
                max 0 (v - 0.001 * v)

        Submerged _ ->
            let
                growth =
                    Water.light clarity foot * (0.035 * warmth * v * (1 - v / ceiling) + (0.0006 + seeds) * warmth * ceiling)

                dieBack =
                    if temperature < 10 then
                        0.003 * v

                    else
                        0
            in
            clamp 0 ceiling (v + growth - grazing - carpDamage - dieBack)



{-| 濁りを1日分進める（仕組みは `Water.stepClarity`）
-}
murkiness : Float -> World -> World
murkiness act w =
    { w
        | clarity =
            Water.stepClarity
                { regime = w.water
                , activity = act
                , crayfishDensity = crayfishDensity w
                , carp = carpCrowd w
                , plantCover = plantCover w
                }
                w.clarity
    }


{-| 透明度（cm）
-}
transparency : World -> Float
transparency w =
    Water.transparency w.clarity


{-| 手や網で探るときの、ザリガニの見つけやすさ（倍率）
-}
sight : World -> Float
sight w =
    Water.sight w.clarity


turbidity : World -> Float
turbidity w =
    Water.turbidity w.clarity



-- MOVEMENT


zonePreference : Float -> Float
zonePreference depth =
    case Pond.zone depth of
        Pond.Shallows ->
            1.6

        Pond.Open ->
            1.0

        Pond.Deep ->
            0.45


shoreBonus : Shore -> Float
shoreBonus s =
    case s of
        DamShore ->
            1.5

        NaturalShore ->
            1.3

        Offshore ->
            1


{-| 囲いの中（`fenced`）へは入れず、中にいたものは外へ出ていく
-}
move : Site -> (WaterCell -> Tile) -> Float -> Float -> List WaterCell -> WaterDict Trap -> WaterMap Patch -> WaterMap Patch
move site tileOf act dd fenced traps patches =
    let
        -- 行きたさの重み。`lured` なら罠の餌にも引き寄せられる
        weightsFor lured =
            WaterMap.indexedMap
                (\c p ->
                    let
                        t =
                            tileOf c
                    in
                    case ( List.member c fenced, Pond.footing dd t ) of
                        ( True, _ ) ->
                            0

                        ( False, Exposed ) ->
                            0

                        ( False, Submerged depth ) ->
                            zonePreference depth
                                * (1 + 1.5 * p.plant)
                                * shoreBonus t.shore
                                * (case ( lured, WaterDict.get c traps ) of
                                    ( True, Just trap ) ->
                                        Trap.attraction act { shore = t.shore, depth = depth } trap

                                    _ ->
                                        1
                                  )
                )
                patches

        fieldFor lured =
            let
                weights =
                    weightsFor lured

                weightOf c =
                    WaterMap.get c weights
            in
            { weightOf = weightOf
            , neighborWeight = WaterMap.initialize site (\c -> List.sum (List.map weightOf (Pond.neighbors c)))
            }

        luredField =
            fieldFor True

        plainField =
            fieldFor False

        exposedAt c =
            luredField.weightOf c == 0

        fraction base c =
            if exposedAt c then
                0.9

            else
                base * act

        diffuse { weightOf, neighborWeight } base field_ =
            WaterMap.initialize site
                (\c ->
                    let
                        here =
                            WaterMap.get c field_

                        wSum =
                            WaterMap.get c neighborWeight

                        out =
                            if wSum > 0 then
                                fraction base c * here

                            else
                                0

                        inflow =
                            Pond.neighbors c
                                |> List.map
                                    (\n ->
                                        let
                                            wn =
                                                WaterMap.get n neighborWeight
                                        in
                                        if wn > 0 then
                                            fraction base n * WaterMap.get n field_ * weightOf c / wn

                                        else
                                            0
                                    )
                                |> List.sum
                    in
                    here - out + inflow
                )

        -- 区分ごとの動きやすさ（巣穴の中の個体は動かない）
        mobility cl =
            case cl of
                Juvenile ->
                    Just 0.2

                Subadult ->
                    Just 0.2

                Adult _ Active ->
                    Just 0.6

                Adult _ InBurrow ->
                    Nothing

                Adult _ Brooding ->
                    Nothing

        -- Mは罠の餌にほとんど寄ってこない（`Crayfish.Build`）
        pulledBy cl =
            case cl of
                Adult Medium _ ->
                    plainField

                _ ->
                    luredField

        moving =
            Crayfish.allClasses
                |> List.filterMap (\cl -> mobility cl |> Maybe.map (\base -> ( cl, diffuse (pulledBy cl) base (WaterMap.map (.crayfish >> Crayfish.get cl) patches) )))
    in
    WaterMap.indexedMap
        (\c p ->
            { p | crayfish = List.foldl (\( cl, field ) cf -> Crayfish.set cl (WaterMap.get c field) cf) p.crayfish moving }
        )
        patches



-- TRAPS


{-| 1日分の罠。沈んでいる罠に、周りのザリガニが入る。戻り値は、残ったザリガニと、中身の増えた罠
-}
runTraps : (WaterCell -> Tile) -> (Tile -> Float) -> Float -> WaterDict Trap -> WaterMap Patch -> ( WaterMap Patch, WaterDict Trap )
runTraps tileOf activityOf dd traps patches =
    WaterDict.foldl
        (\wc trap ( ps, filled ) ->
            case Pond.footing dd (Pond.waterTile wc) of
                Exposed ->
                    ( ps, filled )

                Submerged depth ->
                    let
                        place =
                            { shore = (tileOf wc).shore, depth = depth }

                        -- 呼び込む範囲の水のあるマスから、置いたマスに近い順に捕る
                        fishAt cell ( ps1, inside ) =
                            if Pond.footing dd (Pond.waterTile cell) == Exposed then
                                ( ps1, inside )

                            else
                                let
                                    p =
                                        WaterMap.get cell ps1

                                    entered =
                                        Trap.fish (activityOf (Pond.waterTile wc)) place { inside = inside, here = p.crayfish } trap
                                in
                                ( WaterMap.set cell { p | crayfish = Crayfish.sub p.crayfish entered } ps1
                                , Crayfish.add inside entered
                                )

                        ( ps_, inside_ ) =
                            Trap.catchment (Trap.kind trap)
                                |> List.filterMap (\d -> Pond.offset d (Pond.cellOf wc) |> Maybe.andThen Pond.water)
                                |> List.foldl fishAt ( ps, Trap.holding trap )
                    in
                    ( ps_, WaterDict.insert wc (Trap.emptied trap |> Trap.fill inside_ |> Trap.logged trap) filled )
        )
        ( patches, traps )
        traps



-- WEEKLY


weekly : World -> World
weekly w =
    if Calendar.isWeekStart w.date then
        recordSnapshot w

    else
        w


{-| 月が変わった日に、終わった月の捕獲を書きとめる
-}
monthly : World -> World
monthly w =
    if Calendar.isMonthStart w.date then
        { w
            | months = { lastDay = Calendar.yesterday w.date, caught = Catches.since w.monthStart w.caught } :: w.months
            , monthStart = w.caught
        }

    else
        w


recordSnapshot : World -> World
recordSnapshot w =
    let
        census =
            crayfishCensus w
    in
    { w
        | history =
            { day = Calendar.daysElapsed w.date
            , crayfish = census
            , plantCover = plantCover w
            , natives = w.natives
            , carp = w.carp
            , caught = w.caught
            , surveyed = knows SizeSurvey w
            , transparency = transparency w
            }
                :: w.history
    }



-- STORIES


type alias Observation =
    { phase : Phase
    , caught : Float
    , natives : Natives
    , recovered : Bool
    , plantCover : Float
    }


observe : World -> Observation
observe w =
    { phase = currentPhase w
    , caught = totalCaught w
    , natives = w.natives
    , recovered = Progress.recovered (goals w)
    , plantCover = plantCover w
    }


{-| 前後の状態を比べて、起きた出来事を判定する
-}
narrate : Observation -> World -> List Story -> ( World, List Story )
narrate before w extra =
    let
        after =
            observe w

        temperature =
            waterTemperature w

        doy =
            Calendar.dayOfYear w.date

        totals =
            crayfishTotals w

        candidates =
            List.concat
                [ when (pointsEarned w > 0) FirstPoint
                , when (temperature < 10 && doy > 300) WinterDormancy
                , when (temperature > 15 && doy > 60 && doy < 180) SpringAwakening
                , when (doy == 245) BroodingInBurrows
                , when (doy == 276) JuvenileRelease
                , when
                    (totals.adults < 0.5 * w.initialAdults
                        && totals.immature > 2.5 * totals.adults
                        && not (Crayfish.isBreedingRelease doy)
                    )
                    Compensation
                , when (after.phase == LowDensity || after.phase == Progress.Eradicated) LowDensityReached
                , when (after.plantCover >= 0.15) PlantsReturning
                , when (Calendar.daysElapsed w.date >= 20 && transparency w < 40) MurkyWater
                , when (transparency w >= 80 && temperature >= 20 && List.member MurkyWater w.told && not (Water.isDrained w.water)) WaterClearing
                , when (Natives.get Dragonfly after.natives >= 500 * room w) DragonflyBoom
                , when (classDay w && doy < 158) ClassOpened
                , when (classDay w) CatchRules
                , when (doy == 180) SummerFalling
                , when (doy == 253 && Skill.taught w.site DrainingTogether && not (knows WinterLowering w && knows DrainingTogether w)) WinterTalkComing
                , when (w.water == Water.Low 7 || w.water == Water.Dry 3) EgretsCome
                , when (w.waterway /= Nothing && doy == Waterway.climbingStarts) ClimbersCome
                , case aim w of
                    Recover ->
                        if Pond.paired w.site then
                            -- 区切りになるのは、2つの池の両方が届いたとき（`Domain.Pair`）
                            when (settled w) PondRecovered

                        else
                            when (after.phase == Progress.Eradicated) EradicationAchieved ++ when after.recovered (EcosystemRecovered w.site)

                    Eradicate ->
                        if w.quiet.days < Progress.quietDays || eradicated w then
                            []

                        else if totals.total > 0 then
                            [ StragglersFound ]

                        else
                            [ EradicationConfirmed ]
                , Natives.all
                    |> List.filter (\n -> Natives.get n before.natives > 0 && Natives.get n after.natives <= 0)
                    |> List.map NativeLost
                , seasonReport w
                ]

        repeatable s =
            Story.recurrence s == EveryTime

        fresh =
            (extra ++ candidates)
                |> List.filter (\s -> repeatable s || not (List.member s w.told))
    in
    ( List.foldl applyStory { w | told = w.told ++ List.filter (not << repeatable) fresh } fresh
    , fresh
    )


when : Bool -> Story -> List Story
when cond s =
    if cond then
        [ s ]

    else
        []


applyStory : Story -> World -> World
applyStory s w =
    case s of
        SeasonEnded r ->
            { w | seasonStart = seasonStartOf w, reports = r :: w.reports }

        StragglersFound ->
            -- 数えなおす
            { w | quiet = { days = 0, caught = trappedOrCaught w, effort = w.quiet.effort } }

        _ ->
            w


emptyMark : Report.Mark
emptyMark =
    { date = "", plantCover = 0, transparency = 0, recovery = 0, entered = 0, strayed = 0, remaining = Nothing }


markNow : World -> Report.Mark
markNow w =
    { date = Calendar.formatDay w.date
    , plantCover = round (plantCover w * 100)
    , transparency = round (transparency w)
    , recovery = round (recovery w * 100)
    , strayed = round w.strayed
    , entered = Maybe.map Waterway.enteredSoFar w.waterway |> Maybe.withDefault 0
    , remaining = estimate w |> Maybe.map (Crayfish.total >> Report.approximate)
    }


seasonStartOf : World -> SeasonStart
seasonStartOf w =
    { day = Calendar.daysElapsed w.date, adults = (crayfishTotals w).adults, mark = markNow w, caught = w.caught, natives = w.natives, plantCover = plantCover w }


{-| 季節が変わった日に、終わった季節のレポートを出す
-}
seasonReport : World -> List Story
seasonReport w =
    if Calendar.isSeasonStart w.date then
        let
            report =
                reportFor (Calendar.yesterday w.date) w
        in
        [ SeasonEnded
            { report
                | final = report.year == Calendar.firstYear w.date + Progress.years w.site && report.season == Calendar.Spring
                , yearAgo =
                    w.reports
                        |> List.drop 3
                        |> List.head
                        |> Maybe.andThen
                            (\r ->
                                if r.days == report.days then
                                    Just r.caught

                                else
                                    Nothing
                            )
                , troubles =
                    Trouble.choose (List.take 3 w.reports |> List.concatMap .troubles)
                        (signs report.season report.days (Catches.byPeople report.caught) w)
            }
        ]

    else
        []


{-| いまの季節の、きょうまでの様子。困りごとと前の年との比較は、季節が終わってからまとめる
-}
reportSoFar : World -> Report
reportSoFar w =
    reportFor w.date w


{-| 季節のはじめから今までの数字。`day` は、年と季節の名前を決める日
-}
reportFor : Date -> World -> Report
reportFor day w =
    { year = Calendar.seasonYear day
    , season = Calendar.season day
    , days = Calendar.daysElapsed w.date - w.seasonStart.day
    , start = w.seasonStart.mark
    , end = markNow w
    , caught = Catches.since w.seasonStart.caught w.caught
    , yearAgo = Nothing
    , troubles = []
    , final = False
    }


signs : Calendar.Season -> Int -> Float -> World -> Trouble.Signs
signs season days caught w =
    let
        census =
            crayfishCensus w

        adults =
            Crayfish.adultsTotal census

        ratio a b =
            a / max 1 b

        -- 活動中の成体と、小さいので割り引いた稚ザリの、1マスあたりの数
        crowd from to =
            let
                cells =
                    List.filter (\c -> (Pond.waterTile c).baseDepth >= from && (Pond.waterTile c).baseDepth < to) (Pond.waterCells w.site)

                count c =
                    Crayfish.active (patchAt c w).crayfish + 0.3 * Crayfish.immature (patchAt c w).crayfish
            in
            ratio (List.sum (List.map count cells)) (toFloat (List.length cells))
    in
    { season = season
    , days = days
    , caught = caught
    , adultsShare = ratio adults w.initialAdults
    , adultsTrend = ratio adults w.seasonStart.adults
    , shallows = crowd 0 0.4
    , deeper = crowd 0.4 1
    , largeShare = ratio (Crayfish.adultsOf Large census) adults
    , broodingPeak =
        w.history
            |> List.filter (\h -> h.day >= w.seasonStart.day)
            |> List.map (.crayfish >> Crayfish.brooding)
            |> List.maximum
            |> Maybe.withDefault 0
    , plantCover = plantCover w
    , plantGrowth = plantCover w - w.seasonStart.plantCover
    , waterScorpions = Natives.get WaterScorpion w.natives
    , waterScorpionsLost = Natives.get WaterScorpion w.seasonStart.natives - Natives.get WaterScorpion w.natives
    }



-- COMMANDS


{-| プレイヤーの操作を適用する
-}
apply : Command -> World -> Result Refusal ( World, List Story )
apply cmd w =
    applyCommand cmd w
        |> Result.map (\( w_, stories ) -> narrateCommand w_ stories)


{-| 1度しか伝えない出来事を、伝えたことにする
-}
narrateCommand : World -> List Story -> ( World, List Story )
narrateCommand w stories =
    ( { w | told = w.told ++ List.filter (\s -> s == CarpReleased || s == CatchRules) stories }, stories )


-- SKILLS


knows : Skill -> World -> Bool
knows s w =
    List.member s w.learned


pointsEarned : World -> Int
pointsEarned w =
    w.brought + Skill.pointsFrom w.site (totalCaught w + w.allied)


{-| 次の1ポイントまでの進み具合（0〜1）と、あと何匹か
-}
nextPoint : World -> { progress : Float, remaining : Int }
nextPoint w =
    let
        caught =
            totalCaught w + w.allied

        n =
            Skill.pointsFrom w.site caught

        from =
            toFloat (Skill.caughtFor w.site n)

        to =
            toFloat (Skill.caughtFor w.site (n + 1))
    in
    { progress = (caught - from) / (to - from), remaining = max 1 (ceiling (to - caught)) }


{-| 次の池へ持っていくもの
-}
kit : World -> Skill.Kit
kit w =
    { skills = w.learned, points = pointsEarned (haulAll w) }


{-| まだ使っていないスキルポイント
-}
pointsLeft : World -> Int
pointsLeft w =
    pointsEarned w - List.sum (List.map Skill.cost w.learned)


{-| 今すぐ習得できるか（できなければ理由）
-}
learnable : Skill -> World -> Result Refusal ()
learnable s w =
    let
        missing =
            Skill.cost s - pointsLeft w

        waiting =
            Skill.parent s |> Maybe.andThen (\p -> if knows p w then Nothing else Just p)
    in
    if knows s w then
        Err AlreadyLearned

    else if not (Skill.taught w.site s) then
        Err (NotTaughtHere (Pond.siteName (Skill.opensAt s)))

    else
        case waiting of
            Just p ->
                Err (NeedsSkill (Skill.label p))

            Nothing ->
                if missing > 0 then
                    Err (NotEnoughPoints missing)

                else
                    case s of
                        WeedFence ->
                            requirePond w

                        _ ->
                            if Skill.carp s > 0 then
                                requirePond w

                            else
                                Ok ()


{-| 習得する。多くのスキルは「習得しているか」が計算に効くだけで、罠・協力者・水辺の手入れはここでその場で変わる
-}
learn : Skill -> World -> World
learn s w =
    let
        known =
            { w | learned = s :: w.learned, carp = w.carp + released }

        -- 里はずれの小さな池には放さない。メダカがいなくなると戻れず、目標に届かなくなる
        released =
            if w.site == Pond.FringePond then
                0

            else
                Skill.carp s
    in
    case s of
        CageTrapping ->
            readyTraps known

        MoreCages ->
            readyTraps known

        ManyCages ->
            readyTraps known

        CageNetwork ->
            readyTraps known

        StrongerBait ->
            readyTraps known

        FinerMesh ->
            readyTraps known

        TwinRooms ->
            readyTraps known

        WeedFence ->
            buildFence known

        WinterLowering ->
            -- この冬は見送っていても、あらためて水位下げを選べる（池干しをした冬は選べない）
            { known | kaiboriAsked = List.filter ((/=) (Calendar.gameYear w.date)) w.kaiboriAsked }

        DrainingTogether ->
            -- この冬の水位をもう決めていても、あらためて池干しを選べる
            let
                year =
                    Calendar.gameYear w.date
            in
            { known | kaiboriAsked = List.filter ((/=) year) w.kaiboriAsked, kaiboriYears = List.filter ((/=) year) w.kaiboriYears }

        _ ->
            known


{-| 手に持って探る道具
-}
hand : World -> M.Hand
hand w =
    if knows DipNetting w then
        M.Net

    else
        M.Bare


{-| 罠の改良の段階
-}
gear : World -> M.Gear
gear w =
    if knows FinerMesh w then
        M.StrongBaitFineMesh

    else if knows StrongerBait w then
        M.StrongBait

    else
        M.PlainGear


{-| 習得したスキルで持っている罠の数
-}
trapsOwned : World -> Int
trapsOwned w =
    List.map (Skill.cages w.site) w.learned |> List.maximum |> Maybe.withDefault 0 |> portion w


{-| 仲間や罠の数のうち、この池に回す分
-}
portion : World -> Int -> Int
portion w n =
    let
        { here, among, rest } =
            w.share

        part people =
            round (toFloat (n * people) / toFloat (max 1 among))
    in
    if rest then
        n - part (among - here)

    else
        part here


{-| この池に来ている仲間の数（2つの池に分けるステージだけ）
-}
workers : World -> Int
workers w =
    w.share.here


{-| 分け方を変える。多すぎる罠は、まわりにザリガニの少ないものから引き上げる
-}
allot : Share -> World -> World
allot share w0 =
    let
        w =
            { w0 | share = share }

        kept =
            WaterDict.toList w.traps
                |> List.sortBy (\( c, _ ) -> negate (Crayfish.total (patchAt c w).crayfish))
                |> List.take (trapsOwned w)

        -- 引き上げる罠の中身は、そのとき回収する
        lifted =
            WaterDict.toList w.traps |> List.map Tuple.first |> List.filter (\c -> not (List.any (Tuple.first >> (==) c) kept))

        landed =
            List.foldl haulAt w lifted
    in
    readyTraps { landed | traps = List.foldl (\( c, t ) -> WaterDict.insert c t) WaterDict.empty kept }


{-| 水位が下がったとき、仲間が罠と捕る場所を水ぎわに合わせるか（夏の農業用水でも、冬の水位下げでも。池干しの間は引き上げておく）
-}
followsWater : World -> Bool
followsWater w =
    drawdownNow w > 0 && not (Water.isDrained w.water)


{-| 干上がった罠を、いちばん近い水ぎわへ移す。元の場所に水が戻ったら、そこへ帰す
-}
followWater : World -> World
followWater w =
    let
        dd =
            drawdownNow w

        wet c =
            Pond.footing dd (Pond.waterTile c) /= Exposed

        free c acc =
            wet c && not (WaterDict.member c acc.traps) && not (insideFence c acc)

        carry from to acc =
            case WaterDict.get from acc.traps of
                Just trap ->
                    { acc | traps = acc.traps |> WaterDict.remove from |> WaterDict.insert to trap }

                Nothing ->
                    acc

        goHome entry acc =
            if not (WaterDict.member entry.now acc.traps) then
                -- 引き上げたか、プレイヤーが動かした
                acc

            else if free entry.home acc then
                carry entry.now entry.home acc

            else
                { acc | shifted = entry :: acc.shifted }

        returned =
            List.foldl goHome { w | shifted = [] } w.shifted

        stuck =
            WaterDict.toList returned.traps |> List.map Tuple.first |> List.filter (not << wet)

        apart a b =
            let
                ( s, t ) =
                    ( Pond.waterTile a, Pond.waterTile b )
            in
            (s.x - t.x) ^ 2 + (s.y - t.y) ^ 2

        retreat from acc =
            case Pond.waterCells acc.site |> List.filter (\c -> free c acc) |> List.sortBy (apart from) |> List.head of
                Just to ->
                    let
                        ( mine, others ) =
                            List.partition (\e -> e.now == from) acc.shifted

                        home =
                            List.head mine |> Maybe.map .home |> Maybe.withDefault from
                    in
                    carry from to { acc | shifted = { now = to, home = home } :: others }

                Nothing ->
                    acc
    in
    if Water.isDrained w.water || (dd <= 0 && List.isEmpty w.shifted) then
        w

    else if followsWater w then
        List.foldl retreat returned stuck

    else
        returned


{-| 罠の再配置：週に1度、仲間が、入りの悪い罠をザリガニの多い所へ移す。1つの池で5個まで。
十分に良い所（`worthMoving` 倍）がなければ動かさないので、プレイヤーの置き方が良ければそのまま残る。
ほかの罠と上下左右に並ぶ所へは移さない（プレイヤーがドラッグして並べるのは自由）
-}
tendTraps : World -> World
tendTraps w =
    if knows TrapScouts w && Calendar.isWeekStart w.date && trapsWorking w && Crayfish.activity (waterTemperature w) >= 0.3 then
        let
            dd =
                drawdownNow w

            tempted =
                Crayfish.map (\cl v -> v * Crayfish.catchRate Crayfish.Baited { adult = 1, juvenile = 0.1 } cl) >> Crayfish.total

            -- そのマスと、まわりのマスにいる、罠に入りやすい個体の数
            around =
                WaterMap.initialize w.site
                    (\c -> List.sum (List.map (\n -> tempted (patchAt n w).crayfish) (c :: Pond.neighbors c)))

            worth c =
                case Pond.footing dd (Pond.waterTile c) of
                    Exposed ->
                        0

                    Submerged depth ->
                        Trap.siting { shore = (Pond.waterTile c).shore, depth = depth } * WaterMap.get c around

            moveOne _ acc =
                case WaterDict.toList acc.traps |> List.map (\( c, trap ) -> ( worth c, ( c, trap ) )) |> List.sortBy Tuple.first |> List.head of
                    Just ( poor, ( c, trap ) ) ->
                        let
                            others =
                                WaterDict.remove c acc.traps
                        in
                        case Pond.waterCells acc.site |> List.filter (\o -> not (WaterDict.member o others) && standsAlone others o && not (insideFence o acc)) |> List.map (\o -> ( worth o, o )) |> List.sortBy (Tuple.first >> negate) |> List.head of
                            Just ( rich, to ) ->
                                if rich > worthMoving * poor && rich > 0 then
                                    { acc | traps = WaterDict.insert to (Trap.moved trap) others, shifted = List.filter (\e -> e.now /= c) acc.shifted }

                                else
                                    acc

                            Nothing ->
                                acc

                    Nothing ->
                        acc
        in
        List.foldl moveOne w (List.range 1 (min tendedAtOnce (WaterDict.size w.traps)))

    else
        w


{-| 1度に移す罠の数
-}
tendedAtOnce : Int
tendedAtOnce =
    5


{-| 上下左右のマスに、罠がないか
-}
standsAlone : WaterDict Trap -> WaterCell -> Bool
standsAlone traps c =
    not (List.any (\n -> WaterDict.member n traps) (Pond.neighbors c))


{-| 仲間が罠を移すのは、いまの場所の何倍入りそうなときか
-}
worthMoving : Float
worthMoving =
    1.5


{-| 罠を、習得したスキルに合わせる：足りない数を協力者が良い場所に置き、改良を反映し、習得していれば改造する。
水を抜いている間は置けないので、満水に戻った日に置く
-}
readyTraps : World -> World
readyTraps w =
    let
        placed =
            if trapsWorking w then
                placeCages (trapsOwned w - WaterDict.size w.traps) w

            else
                w

        better =
            { placed | traps = WaterDict.map (Trap.regear (gear w)) placed.traps }
    in
    if knows TwinRooms w then
        { better | traps = WaterDict.map Trap.upgrade better.traps }

    else
        better


{-| 1回に捕れる数の上限の倍率。巣穴掘りには効かない
-}
handiness : Tool -> World -> Float
handiness tool w =
    if knows SkilledNetting w && tool /= Spade then
        2

    else
        1


{-| 網を任せる：たも網を持った仲間1人が、毎日 `netSpots` か所、浅場を順に探る（2つの池では、それぞれに1人）
-}
clubSearch : World -> World
clubSearch w =
    if netters w > 0 then
        searchShallows netSpots (Calendar.daysElapsed w.date * 11) w

    else
        w


{-| 人工水草を沈めてある所：岸ぎわの浅いマスに、池をひと回りするように散らす（水草の囲いの中は除く）
-}
bundleSpots : World -> List WaterCell
bundleSpots w =
    if knows WeedBundles w then
        let
            shallows =
                Pond.waterCells w.site
                    |> List.filter (\c -> (Pond.waterTile c).shore /= Offshore && (Pond.waterTile c).baseDepth < 0.8 && not (insideFence c w))
                    |> List.sortBy Pond.bearing

            n =
                portion w (Skill.bundles w.site)
        in
        List.range 0 (n - 1)
            |> List.filterMap (\k -> List.drop (k * List.length shallows // max 1 n) shallows |> List.head)

    else
        []


{-| 人工水草：1束につき2週間に1度、仲間が網で受けながら引き上げる。日をずらして順に回る。
すき間に隠れていた小型の個体が、まわり1マスの分まで捕れる。割合は仮定
-}
liftBundles : World -> World
liftBundles w0 =
    let
        w =
            { w0 | lifted = [] }

        dd =
            drawdownNow w

        wet c =
            Pond.footing dd (Pond.waterTile c) /= Exposed

        spots =
            bundleSpots w

        due k =
            modBy 14 (Calendar.daysElapsed w.date + k * 14 // max 1 (List.length spots)) == 0

        act =
            Crayfish.activity (waterTemperature w)

        hiding cl =
            case cl of
                Juvenile ->
                    0.4

                Subadult ->
                    0.25

                Adult Medium Active ->
                    0.03

                _ ->
                    0

        lift c acc =
            let
                around =
                    c :: Pond.neighbors c |> List.filter wet

                found cell =
                    Crayfish.map (\cl v -> v * hiding cl * (0.3 + 0.7 * act)) (patchAt cell acc).crayfish

                all =
                    List.foldl (found >> Crayfish.add) Crayfish.empty around

                -- 1束に隠れられる数には限りがある
                room_ =
                    bundleRoom / (bundleRoom + Crayfish.total all)

                take cell =
                    WaterMap.update cell (\p -> { p | crayfish = Crayfish.sub p.crayfish (Crayfish.scale room_ (found cell)) })
            in
            { acc
                | patches = List.foldl take acc.patches around
                , caught = Catches.record ByClub (Crayfish.scale room_ all) acc.caught
                , catchMap = CatchMap.add c (room_ * Crayfish.total all) acc.catchMap
                , lifted = ( c, room_ * Crayfish.total all ) :: acc.lifted
            }
    in
    if trapsWorking w then
        List.indexedMap Tuple.pair spots
            |> List.filter (\( k, c ) -> due k && wet c)
            |> List.foldl (Tuple.second >> lift) w

    else
        w


bundleRoom : Float
bundleRoom =
    40


{-| 巣穴の調査：巣穴の多いマスと、その数（多い順に6か所まで）。巣穴1つに1匹とみなす（仮定）
-}
burrowCounts : World -> List ( WaterCell, Int )
burrowCounts w =
    if knows BurrowSurvey w then
        Pond.waterCells w.site
            |> List.map (\c -> ( c, round (burrowedAt c w) ))
            |> List.filter (\( _, n ) -> n >= 1)
            |> List.sortBy (Tuple.second >> negate)
            |> List.take 6

    else
        []


{-| たも網を持って池に入っている仲間の数。協力者の数によらず1人
-}
netters : World -> Int
netters w =
    if knows NetSquad w && trapsWorking w then
        1

    else
        0


{-| 罠を見て回っている仲間の数（罠を任せる）。協力者の数によらず1人
-}
haulers : World -> Int
haulers w =
    if knows TrapSquad w && trapsWorking w && WaterDict.size w.traps > 0 then
        1

    else
        0


{-| 巣穴を掘って回っている仲間の数（巣穴掘りを任せる）。協力者の数によらず1人
-}
diggers : World -> Int
diggers w =
    if digsNow w then
        1

    else
        0


digsNow : World -> Bool
digsNow w =
    knows BurrowSquad w && trapsWorking w


netSpots : Int
netSpots =
    1


{-| 巣穴掘りを任せる：仲間1人が、巣穴の多い所を毎日1か所掘る
-}
squadDig : World -> World
squadDig w =
    if digsNow w then
        let
            promise c =
                burrowedAt c w * wariness c w
        in
        Pond.waterCells w.site
            |> List.filter (\c -> burrowedAt c w >= digSign)
            |> List.sortBy (promise >> negate)
            |> List.take 1
            |> List.foldl (\c acc -> catchAround ByDigging Spade c acc |> Result.withDefault acc) w

    else
        w


{-| 浅場のマスを `n` か所、プレイヤーと同じ手の道具で探る。`from` で始めの場所が変わる
-}
searchShallows : Int -> Int -> World -> World
searchShallows n from w =
    let
        spots =
            Pond.waterCells w.site |> List.filter shallow

        dd =
            drawdownNow w

        -- 水位に合わせるなら、いまの浅場。合わせないなら、いつもの浅場（干上がっていることもある）
        shallow c =
            if dd > 0 && followsWater w then
                case Pond.footing dd (Pond.waterTile c) of
                    Submerged depth ->
                        depth < 0.4

                    Exposed ->
                        False

            else
                (Pond.waterTile c).baseDepth < 0.4

        at k =
            List.drop (modBy (max 1 (List.length spots)) (from + k * 17)) spots |> List.head
    in
    List.range 1 n
        |> List.filterMap at
        |> List.foldl (\c acc -> catchAround ByClub (M.handTool (hand w)) c acc |> Result.withDefault acc) w


{-| 池の回復の度合い（始めの状態で0、すっかり回復して1）。
水草の被度・在来種7種・水の澄み具合の平均で、澄み具合は2つ分に数える
-}
recovery : World -> Float
recovery w =
    let
        part from to now =
            clamp 0 1 ((now - from) / max 0.0001 (to - from))

        natives =
            Natives.all
                |> List.map (\n -> part (Natives.get n (Natives.initial (room w))) (Natives.target (room w) n) (Natives.get n w.natives))
                |> List.sum
    in
    (part w.startCover 0.35 (plantCover w) + natives + 2 * part 60 120 (transparency w))
        / toFloat (3 + List.length Natives.all)


{-| 10月中旬（農業用水を使わない季節）になったら、この冬の水位をどうするか聞く（1シーズンに1回）
-}
refreshPlan : World -> World
refreshPlan w =
    let
        year =
            Calendar.gameYear w.date
    in
    if
        w.plan == Nothing
            && (knows WinterLowering w || knows DrainingTogether w)
            && not (List.member year w.kaiboriAsked)
            && Result.toMaybe (winterReady w) /= Nothing
    then
        { w | plan = Just WinterPlan, kaiboriAsked = year :: w.kaiboriAsked }

    else
        w


-- LEAVING


{-| 次の池へ移ったあとの池。罠と囲いを引き上げ、離れたときの様子のまま残す（眺めとして描くだけで、時間は進めない）
-}
leave : World -> World
leave w =
    { w | traps = WaterDict.empty, shifted = [], fence = [], plan = Nothing }


-- FENCES


insideFence : WaterCell -> World -> Bool
insideFence c w =
    List.member c w.fence


{-| 囲いができる所：左上のマスの座標と、中のマス（すべて浅場）
-}
type alias Plot =
    { x : Int, y : Int, cells : List WaterCell }


plots : Site -> List Plot
plots site =
    case site of
        Pond.ValleyPond ->
            valleyPlots

        Pond.TerracePond ->
            terracePlots

        Pond.FringePond ->
            fringePlots

        Pond.LakePond ->
            lakePlots


valleyPlots : List Plot
valleyPlots =
    surveyPlots Pond.ValleyPond


terracePlots : List Plot
terracePlots =
    surveyPlots Pond.TerracePond


fringePlots : List Plot
fringePlots =
    surveyPlots Pond.FringePond


lakePlots : List Plot
lakePlots =
    surveyPlots Pond.LakePond


surveyPlots : Site -> List Plot
surveyPlots site =
    let
        across y =
            List.range 0 (Pond.cols - Restoring.plotWidth) |> List.filterMap (\x -> plot x y)

        plot x y =
            let
                cells =
                    List.range y (y + Restoring.plotHeight - 1)
                        |> List.concatMap (\cy -> List.range x (x + Restoring.plotWidth - 1) |> List.filterMap (\cx -> Pond.cellAt site cx cy |> Maybe.andThen Pond.water))
            in
            if List.length cells == Restoring.plotWidth * Restoring.plotHeight && List.all (\c -> (Pond.waterTile c).baseDepth < Restoring.plotDepth) cells then
                Just { x = x, y = y, cells = cells }

            else
                Nothing
    in
    List.concatMap across (List.range 0 (Pond.rows - Restoring.plotHeight))


{-| 囲いを置ける浅場（動かしている間に明るくする）
-}
plotCells : World -> List WaterCell
plotCells w =
    Pond.waterCells w.site |> List.filter (\c -> List.any (\p -> List.member c p.cells) (plots w.site))


{-| 始めの場所：罠のいちばん少ない所。同じなら、浅場のまんなか寄り
-}
buildFence : World -> World
buildFence w =
    let
        trapsIn p =
            List.length (List.filter (\c -> WaterDict.member c w.traps) p.cells)

        off p =
            abs (2 * p.x + Restoring.plotWidth - Pond.cols)

        plant c =
            WaterMap.update c (\p -> { p | plant = max p.plant (min (Pond.plantCeiling (Pond.waterTile c)) (p.plant + Restoring.plantingAmount)) })
    in
    case List.sortBy (\p -> ( trapsIn p, off p )) (plots w.site) |> List.head of
        Just best ->
            clearTraps { w | fence = best.cells, patches = List.foldl plant w.patches best.cells |> keepOut w.site best.cells }

        Nothing ->
            w


{-| 囲いの中のザリガニを、網のすぐ外のマスへ均等に追い出す。
囲うときの追い出しと、まわりの巣穴から中へ散らばった稚ザリの分
-}
keepOut : Site -> List WaterCell -> WaterMap Patch -> WaterMap Patch
keepOut site fence patches =
    let
        outside =
            Pond.waterCells site |> List.filter (\c -> not (List.member c fence) && List.any (\n -> List.member n fence) (Pond.neighbors c))

        inside =
            List.foldl (\c acc -> Crayfish.add (WaterMap.get c patches).crayfish acc) Crayfish.empty fence

        share =
            Crayfish.scale (1 / toFloat (max 1 (List.length outside))) inside
    in
    if List.isEmpty fence || List.isEmpty outside then
        patches

    else
        patches
            |> (\ps -> List.foldl (\c -> WaterMap.update c (\p -> { p | crayfish = Crayfish.empty })) ps fence)
            |> (\ps -> List.foldl (\c -> WaterMap.update c (\p -> { p | crayfish = Crayfish.add share p.crayfish })) ps outside)


{-| 囲いの中になった罠を、協力者が外の良い場所へ移す
-}
clearTraps : World -> World
clearTraps w =
    let
        shift c acc =
            case ( WaterDict.get c acc.traps, openSpot acc ) of
                ( Just trap, Just to ) ->
                    { acc | traps = acc.traps |> WaterDict.remove c |> WaterDict.insert to trap }

                _ ->
                    acc
    in
    List.foldl shift w w.fence


{-| つかんだマス `from` が `to` に来るように動かしたときの、囲いのマス。
ぴったり置けなければ、2マス以内のいちばん近い所に合わせる
-}
movedFence : WaterCell -> WaterCell -> World -> Result Refusal (List WaterCell)
movedFence from to w =
    let
        a =
            Pond.waterTile from

        b =
            Pond.waterTile to

        far now p =
            max (abs (p.x - now.x - b.x + a.x)) (abs (p.y - now.y - b.y + a.y))

        nearest now =
            plots w.site
                |> List.map (\p -> ( far now p, p.cells ))
                |> List.filter (\( d, _ ) -> d <= 2)
                |> List.sortBy Tuple.first
                |> List.head
                |> Maybe.map Tuple.second
    in
    plots w.site
        |> List.filter (\p -> p.cells == w.fence)
        |> List.head
        |> Maybe.andThen nearest
        |> Result.fromMaybe NotShallow


{-| 囲いを、中の水草ごと動かす（新しく囲う所の水草と入れ替える）
-}
relocate : List WaterCell -> World -> World
relocate cells w =
    let
        only xs ys =
            List.filter (\c -> not (List.member c ys)) xs

        swap ( a, b ) patches =
            let
                plantAt c =
                    (WaterMap.get c patches).plant
            in
            patches
                |> WaterMap.update a (\p -> { p | plant = plantAt b })
                |> WaterMap.update b (\p -> { p | plant = plantAt a })
    in
    clearTraps
        { w
            | fence = cells
            , patches = List.foldl swap w.patches (List.map2 Tuple.pair (only w.fence cells) (only cells w.fence)) |> keepOut w.site cells
        }


{-| 巣穴掘りをする目安：そのマスの巣穴にこれだけいれば、巣穴の穴や掘った跡が見つかる（仮定）
-}
digSign : Float
digSign =
    0.05


{-| そのマスの、掘れる巣穴にいる個体：巣穴にこもった成体、抱卵メス、昼間に岸の巣穴で休んでいる成体。
シャベルの届かない深い所は0
-}
burrowedAt : WaterCell -> World -> Float
burrowedAt i w =
    let
        c =
            (patchAt i w).crayfish
    in
    if M.reach Spade (Pond.footing (drawdownNow w) (Pond.waterTile i)) == Nothing then
        0

    else
        Crayfish.burrowed c + Crayfish.brooding c + Crayfish.daytimeRest (Pond.waterTile i).shore * Crayfish.active c


{-| 罠を置く場所：水があって罠のない岸辺のマスのうち、置いてある罠からいちばん離れた所。
ほかの罠と上下左右に並ばない所を優先し、岸辺が埋まっていれば沖の浅場も使う
-}
openSpot : World -> Maybe WaterCell
openSpot w =
    let
        dd =
            drawdownNow w

        free c =
            not (WaterDict.member c w.traps) && not (insideFence c w) && Pond.footing dd (Pond.waterTile c) /= Exposed

        placed =
            WaterDict.toList w.traps |> List.map (Tuple.first >> Pond.waterTile)

        distance c =
            let
                t =
                    Pond.waterTile c
            in
            placed
                |> List.map (\p -> toFloat ((p.x - t.x) ^ 2 + (p.y - t.y) ^ 2))
                |> List.minimum
                |> Maybe.withDefault 1000

        spacing c =
            if standsAlone w.traps c then
                1

            else
                0

        siting c =
            case Pond.footing dd (Pond.waterTile c) of
                Submerged d ->
                    Trap.siting { shore = (tileNow c w).shore, depth = d }

                Exposed ->
                    0
    in
    Pond.waterCells w.site
        |> List.filter free
        |> List.map (\c -> ( ( spacing c, siting c, distance c ), c ))
        |> List.sortWith (\( a, _ ) ( b, _ ) -> compare b a)
        |> List.head
        |> Maybe.map Tuple.second


{-| かご罠を、協力者が1個ずつ良い場所に置く（置ける所がなくなったら、そこまで）
-}
placeCages : Int -> World -> World
placeCages n w =
    if n <= 0 then
        w

    else
        case openSpot w of
            Just c ->
                placeCages (n - 1) { w | traps = WaterDict.insert c (Trap.set (gear w) CageTrap) w.traps }

            Nothing ->
                w


{-| 冬の水位下げや池干しを始められるか
-}
winterReady : World -> Result Refusal ()
winterReady w =
    if Water.isDrained w.water then
        Err WaterBusy

    else if not (Water.kaiboriSeason w.date) then
        Err (OutOfSeason "水を抜けるのは、農業用水を使わない10月中旬〜2月だけです")

    else if List.member (Calendar.gameYear w.date) w.kaiboriYears then
        Err (OutOfSeason "池干しや水位下げは1シーズンに1回までです")

    else
        Ok ()


{-| この冬の水位を決める
-}
decideWinter : Winter -> World -> Result Refusal ( World, List Story )
decideWinter winter w =
    let
        begun =
            { w | plan = Nothing, kaiboriYears = Calendar.gameYear w.date :: w.kaiboriYears, kaiboriStranded = 0 }

        begin skill water story =
            if knows skill w then
                winterReady w |> Result.map (\_ -> ( { begun | water = water }, [ story ] ))

            else
                Err (NeedsSkill (Skill.label skill))
    in
    case winter of
        LowerWater ->
            if w.water == Full then
                begin WinterLowering (Water.Lowering 0) LoweringStarted

            else
                -- もう下げている
                Ok ( { w | plan = Nothing }, [] )

        DrainPond ->
            -- 罠は、中身を回収してから引き上げる
            begin DrainingTogether (Water.startDraining w.water) KaiboriStarted |> Result.map (Tuple.mapFirst haulAll)

        KeepWater ->
            Ok ( { w | plan = Nothing }, [] )


{-| 手で探って捕った分を、どの手段として記録するか
-}
handMeans : M.Hand -> Means
handMeans h =
    case h of
        M.Bare ->
            ByHand

        M.Net ->
            ByNet


applyCommand : Command -> World -> Result Refusal ( World, List Story )
applyCommand cmd w =
    case cmd of
        Gather i ->
            gatherAt i w |> Result.map (\w_ -> ( w_, [] ))

        SendTo c ->
            if List.isEmpty (walkArea c w) then
                Err OutOfReach

            else
                Ok ( { w | walker = Maybe.map (Walker.send c) w.walker }, [] )

        Learn s ->
            learnable s w
                |> Result.map (\_ -> ( learn s w, when (Skill.carp s > 0 && not (List.member CarpReleased w.told)) CarpReleased ))

        Allot _ ->
            -- 2つの池にまたがるので、`Domain.Pair` が扱う
            Ok ( w, [] )

        MoveFence from to ->
            requirePond w
                |> Result.andThen (\_ -> movedFence from to w)
                |> Result.map (\cells -> ( relocate cells w, [] ))

        Haul c ->
            case WaterDict.get c w.traps of
                Nothing ->
                    Err NoTrapHere

                Just trap ->
                    if not (trapsWorking w) then
                        Err WaterBusy

                    else if Trap.held trap < 0.5 then
                        -- まだ1匹も入っていない
                        Ok ( w, [] )

                    else
                        Ok ( haulAt c w, [] )

        MoveTrap from to ->
            case WaterDict.get from w.traps of
                Nothing ->
                    Err NoTrapHere

                Just trap ->
                    if not (trapsWorking w) then
                        Err WaterBusy

                    else if from == to then
                        Ok ( w, [] )

                    else if WaterDict.member to w.traps then
                        Err TrapAlreadyThere

                    else if Pond.footing (drawdownNow w) (Pond.waterTile to) == Exposed then
                        Err NotSubmerged

                    else if insideFence to w then
                        Err InsideFence

                    else
                        Ok ( { w | traps = w.traps |> WaterDict.remove from |> WaterDict.insert to (Trap.moved trap) }, [] )

        DecideWinter winter ->
            if w.plan == Nothing then
                Ok ( w, [] )

            else
                decideWinter winter w


{-| 池干しの途中でないか
-}
requirePond : World -> Result Refusal ()
requirePond w =
    if trapsWorking w then
        Ok ()

    else
        Err WaterBusy


{-| そのマスを探る。シャベルがあり、巣穴の個体がいれば先に掘る。掘った巣穴の騒ぎは、続けて使う網の妨げにはしない
-}
gatherAt : WaterCell -> World -> Result Refusal World
gatherAt i w =
    let
        dug =
            if knows BurrowDigging w && burrowedAt i w >= digSign then
                catchAround ByDigging Spade i w
                    |> Result.map (\w_ -> { w_ | disturbance = w.disturbance })
                    |> Result.withDefault w

            else
                w
    in
    catchAround (handMeans (hand w)) (M.handTool (hand w)) i dug


{-| そのマスへ行ったときに探る範囲：まわり9マスのうち、いまの道具の届くマス。まんなかから始め、ぐるりと回る順に並べる
-}
walkArea : WaterCell -> World -> List WaterCell
walkArea c w =
    let
        ( x0, y0 ) =
            Walker.position c

        dd =
            drawdownNow w

        offset i =
            Walker.position i |> Tuple.mapBoth (\x -> x - x0) (\y -> y - y0)

        near i =
            let
                ( dx, dy ) =
                    offset i
            in
            abs dx <= 1 && abs dy <= 1

        order i =
            if i == c then
                -10

            else
                let
                    ( dx, dy ) =
                        offset i
                in
                atan2 dy dx
    in
    Pond.waterCells w.site
        |> List.filter (\i -> near i && not (insideFence i w) && M.reach (M.handTool (hand w)) (Pond.footing dd (Pond.waterTile i)) /= Nothing)
        |> List.sortBy order


{-| 自分の人物を `days` 日分動かす。行き先まで歩き、着いたら、まわりのマスを順に探る。範囲の中の罠は、そのマスの番に回収する。
戻り値に、探ったマスと、そこで捕った数を添える
-}
walk : Float -> World -> ( World, List ( WaterCell, Float ) )
walk days w =
    case Maybe.map2 Tuple.pair w.walker (Maybe.andThen .goal w.walker) of
        Nothing ->
            ( w, [] )

        Just ( walker, goal ) ->
            let
                ( x, y ) =
                    walker.at

                ( gx, gy ) =
                    Walker.position goal

                far =
                    sqrt ((gx - x) ^ 2 + (gy - y) ^ 2)

                here =
                    { walker | at = ( gx, gy ) }
            in
            if far > days * Walker.speed then
                let
                    k =
                        days * Walker.speed / far
                in
                ( { w | walker = Just { walker | at = ( x + (gx - x) * k, y + (gy - y) * k ), heading = ( gx - x, gy - y ) } }, [] )

            else if far > 0.001 then
                walk (days - far / Walker.speed) { w | walker = Just here }

            else if walker.wait > days then
                ( { w | walker = Just { walker | wait = walker.wait - days } }, [] )

            else
                let
                    area =
                        walkArea goal w

                    tired =
                        { here | wait = 1 / Walker.perDay, turn = walker.turn + 1 }

                    onward found next =
                        walk (days - walker.wait) next |> Tuple.mapSecond (\more -> found ++ more)
                in
                case List.drop (modBy (max 1 (List.length area)) walker.turn) area |> List.head of
                    Just c ->
                        let
                            searched =
                                gatherAt c w |> Result.withDefault w

                            got =
                                totalCaught searched - totalCaught w

                            hauled =
                                if trapsWorking searched then
                                    haulAt c searched

                                else
                                    searched

                            ( cx, cy ) =
                                Walker.position c

                            facing =
                                if c == goal then
                                    walker.heading

                                else
                                    ( cx - gx, cy - gy )
                        in
                        onward [ ( c, totalCaught hauled - totalCaught w ) ]
                            { hauled | walker = Just (Walker.note got { tired | heading = facing }) }

                    Nothing ->
                        onward [] { w | walker = Just tired }


{-| クリックしたマスで捕獲する
-}
catchAround : Means -> Tool -> WaterCell -> World -> Result Refusal World
catchAround means tool center w =
    let
        dd =
            drawdownNow w

        act =
            Crayfish.activity (temperatureAt center w)

        found eff =
            let
                p =
                    patchAt center w

                -- 水草が茂っていると見つけにくい。水が澄んでいると見つけやすい
                k =
                    (1 - 0.5 * p.plant) * (0.5 + 0.5 * act) * sight w
            in
            case tool of
                Spade ->
                    -- 巣穴を掘る：水草や水温によらず、巣穴の個体をねらう
                    Crayfish.map (\cl v -> v * Crayfish.digRate (Pond.waterTile center).shore cl * eff.adult) p.crayfish

                _ ->
                    Crayfish.map (\cl v -> v * Crayfish.catchRate (M.bias tool) eff cl * k) p.crayfish
    in
    case M.reach tool (Pond.footing dd (Pond.waterTile center)) of
        Nothing ->
            Err OutOfReach

        Just eff ->
            let
                expected =
                    pick (M.pickCap tool * handiness tool w) (Disturbance.catchability center w.disturbance) (found eff)

                ( classes, seed ) =
                    Random.step (landing expected) w.seed

                ( patches, got ) =
                    List.foldl (takeOne center) ( w.patches, Crayfish.empty ) classes
            in
            Ok
                { w
                    | patches = patches
                    , seed = seed
                    , caught = Catches.record means got w.caught
                    , catchMap = CatchMap.add center (Crayfish.total got) w.catchMap
                    , disturbance = Disturbance.disturb [ center ] w.disturbance
                }


{-| 捕れる見こみ（期待値）から、何匹捕れるかと、その大きさをくじで決める。捕れる数はいつも整数で、
手掴みなら、1匹を捕まえるか、逃げられるか
-}
landing : Crayfish.Census -> Random.Generator (List Class)
landing expected =
    let
        x =
            Crayfish.total expected

        sure =
            floor x
    in
    case List.map (\cl -> ( Crayfish.get cl expected, cl )) Crayfish.allClasses |> List.filter (Tuple.first >> (<) 0) of
        first :: rest ->
            Random.float 0 1
                |> Random.andThen
                    (\u ->
                        Random.list
                            (if u < x - toFloat sure then
                                sure + 1

                             else
                                sure
                            )
                            (Random.weighted first rest)
                    )

        [] ->
            Random.constant []


{-| その大きさの個体を1匹、池から取り除く。マスごとの数は期待値（小数）なので、
そのマスで1匹に足りない分は、池じゅうの同じ大きさのものから、あるだけ引く
-}
takeOne : WaterCell -> Class -> ( WaterMap Patch, Crayfish.Census ) -> ( WaterMap Patch, Crayfish.Census )
takeOne cell cl ( patches, got ) =
    let
        here =
            Crayfish.get cl (WaterMap.get cell patches).crayfish

        elsewhere =
            max 0 (WaterMap.sum (.crayfish >> Crayfish.get cl) patches - here)

        near =
            min 1 here

        far =
            min (1 - near) elsewhere

        without p =
            { p | crayfish = Crayfish.update cl (\v -> max 0 (v - near)) p.crayfish }

        thinned =
            if far > 0 then
                WaterMap.map (\p -> { p | crayfish = Crayfish.update cl ((*) (1 - far / elsewhere)) p.crayfish }) patches
                    |> WaterMap.update cell (\p -> { p | crayfish = Crayfish.set cl here p.crayfish })

            else
                patches
    in
    ( WaterMap.update cell without thinned
    , Crayfish.update cl ((+) 1) got
    )


{-| 見つけた個体を1匹ずつ捕る（飽和型）。1回に捕れる数は `cap` で頭打ちになり、
警戒（`catchability`）は上限の後にかける（多いマスでも2回目から確実に減る）。
区分ごとには、見つかる数の比で配分する
-}
pick : Float -> Float -> Crayfish.Census -> Crayfish.Census
pick cap catchability found =
    let
        x =
            Crayfish.total found
    in
    if x <= 0 then
        Crayfish.empty

    else
        Crayfish.scale (cap / (cap + x) * catchability) found


{-| 日曜の親子教室：6〜9月に、7日に1度、岸辺で、釣りとたも網で捕る。大きさは問わず、巣穴の中のものは捕れない。
2つの池があるときは、仲間と同じ割合で分かれる
-}
sundayClass : World -> World
sundayClass w =
    if classDay w then
        let
            dd =
                drawdownNow w

            -- 岸辺で活動しているもののうち、1回で捕れる割合（仮定）
            rate =
                0.08 * Crayfish.activity (waterTemperature w) * toFloat w.share.here / toFloat (max 1 w.share.among)

            ( patches, got ) =
                mapWaterWithCatch
                    (\t p ->
                        if t.shore /= Offshore && Pond.footing dd t /= Exposed then
                            let
                                caught =
                                    Crayfish.map (\cl v -> v * rate * Crayfish.catchRate Crayfish.Unbiased { adult = 1, juvenile = 1 } cl) p.crayfish
                            in
                            ( { p | crayfish = Crayfish.sub p.crayfish caught }, caught )

                        else
                            ( p, Crayfish.empty )
                    )
                    w.patches
        in
        { w | patches = patches, caught = Catches.record ByDerby got w.caught, catchMap = takenBetween w.patches patches w.catchMap }

    else
        w


classDay : World -> Bool
classDay w =
    knows SundayClass w && Calendar.isWeekStart w.date && Calendar.within ( 151, 272 ) w.date && trapsWorking w


{-| そのマスのザリガニの捕れやすさ（警戒）
-}
wariness : WaterCell -> World -> Float
wariness c w =
    Disturbance.catchability c w.disturbance

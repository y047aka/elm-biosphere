module Domain.World exposing
    ( Catches
    , Patch
    , Snapshot
    , World
    , apply
    , shelf
    , priceOf
    , obstacle
    , boughtCount
    , recovery
    , dailySupport
    , plotAt
    , movedFence
    , fenceAt
    , Plan(..)
    , crayfishTotals
    , crayfishCensus
    , crayfishDensity
    , currentPhase
    , drawdownNow
    , goals
    , init
    , patchAt
    , wariness
    , transparency
    , turbidity
    , footprint
    , tally
    , plantCover
    , step
    , totalCaught
    , trapsPlaced
    , spareTraps
    , Rounds
    , loopDays
    , waterTemperature
    )

{-| ため池全体の状態と、1日ごとの更新。

    step : World -> ( World, List Story )

    apply : Command -> World -> Result Refusal ( World, List Story )

生態系（ザリガニ・水草・在来種・コイ）と、人の活動（道具・罠・水管理・協力者）を
ひとつの不変データとして持ち、純粋関数で更新する。

-}

import Dict exposing (Dict)
import Domain.Calendar as Calendar exposing (Date)
import Domain.Command exposing (Command(..))
import Domain.Crayfish as Crayfish exposing (Class(..), Crayfish, Place(..))
import Domain.Disturbance as Disturbance exposing (Disturbance)
import Domain.Management as M exposing (Crew, Method(..), Refusal(..), Tool(..), TrapKind(..))
import Domain.Natives as Natives exposing (Native(..), Natives)
import Domain.Pond as Pond exposing (Footing(..), Shore(..), Tile, WaterCell)
import Domain.Progress as Progress exposing (Phase(..))
import Domain.Shop as Shop exposing (Goods(..), Plot(..), Ware(..))
import Domain.Story as Story exposing (Recurrence(..), Story(..))
import Domain.Trap as Trap exposing (Trap)
import Domain.Water as Water exposing (Clarity, Regime(..))
import Domain.WaterDict as WaterDict exposing (WaterDict)
import Domain.WaterMap as WaterMap exposing (WaterMap)
import Random


type alias Patch =
    { plant : Float
    , crayfish : Crayfish
    }


{-| 方法ごとの累計捕獲数（表示用に、罠は種類をまとめる）
-}
type alias Catches =
    { hands : Float
    , net : Float
    , fishing : Float
    , traps : Float
    , kaibori : Float
    , dig : Float
    }


{-| 捕獲数を記録する。方法の型に対して漏れなく場合分けするので、
新しい方法を増やしたときに記録先を決め忘れるとコンパイルエラーになる
-}
tally : Method -> Float -> Catches -> Catches
tally method n c =
    case method of
        Catch Hands ->
            { c | hands = c.hands + n }

        Catch DipNet ->
            { c | net = c.net + n }

        Catch Spade ->
            { c | dig = c.dig + n }

        Derby ->
            { c | fishing = c.fishing + n }

        SetTrap _ ->
            { c | traps = c.traps + n }

        Kaibori ->
            { c | kaibori = c.kaibori + n }


type alias Snapshot =
    { day : Int
    , crayfish : Crayfish.Census -- 池全体の区分ごとの数
    , plantCover : Float
    , natives : Natives
    , carp : Int
    , cpue : Maybe Float
    , transparency : Float
    }


type alias World =
    { date : Date
    , patches : WaterMap Patch
    , natives : Natives
    , carp : Int
    , water : Water.Regime
    , traps : WaterDict Trap
    , crew : Crew
    , caught : Catches
    , trapWeek : { catch : Float, trapDays : Float }
    , cpue : Maybe Float
    , history : List Snapshot
    , told : List Story
    , seed : Random.Seed
    , initialAdults : Float
    , yearStart : YearStart
    , kaiboriYears : List Int
    , derbyYears : List Int
    , disturbance : Disturbance
    , clarity : Clarity
    , matedShare : Float
    , owned : M.Owned -- 持っている罠の数
    , rounds : Rounds -- 協力者の巡回
    , gear : M.Gear -- 道具の改良の段階
    , gatherer : M.Gatherer -- 探る道具（池をクリックすると、これで捕る）
    , support : Float -- 手元の応援（捕獲と池の回復で集まり、棚の品物を買うと減る）
    , bought : List Ware -- 買った品物（新しい順）
    , fences : List (List WaterCell) -- 水草の囲い（1つが浅場の2×2マス）
    , startCover : Float -- 始めの水草の被度（回復の度合いを測る基準）
    , plan : Maybe Plan -- 季節の節目で決めること（決めるまで時間は止まる）
    , kaiboriAsked : List Int -- 池干しをするか聞いた年（1シーズンに1回だけ聞く）
    , stranded : Float -- 池干しで干上がって死んだザリガニの累計（捕獲には数えないが、応援にはなる）
    , kaiboriStranded : Float -- 今回の池干しで干上がって死んだ数
    }


{-| 季節の節目で決めること
-}
type Plan
    = KaiboriPlan -- 10月中旬：この冬に池干しをするか


{-| 年のはじめの様子（1年のふりかえりで比べるため）
-}
type alias YearStart =
    { mark : Story.YearMark
    , caught : Catches
    , lastYearCaught : Maybe Int
    }


{-| 協力者の巡回の状態。

  - `bearing`：最後に引き上げた罠の向き（池の中心から見た角度）。次はこの先の罠から回る
  - `carry`：使い切れなかった作業量（1日分まで持ち越す）
  - `hauled`：最後の1日に引き上げた罠と、回収した数（画面の表示用）
  - `from`：その日の巡回を始めた場所（前の日に最後に引き上げた罠。画面で人影を途切れなく歩かせるため）

-}
type alias Rounds =
    { bearing : Float
    , carry : Float
    , hauled : List ( WaterCell, Float )
    , from : Maybe WaterCell
    }



-- INIT


noCatch : Catches
noCatch =
    { hands = 0, net = 0, fishing = 0, traps = 0, kaibori = 0, dig = 0 }


totalCaught : World -> Float
totalCaught w =
    let
        c =
            w.caught
    in
    c.hands + c.net + c.fishing + c.traps + c.kaibori + c.dig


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


{-| 手元に残っている（池に置いていない）罠の数
-}
spareTraps : World -> Int
spareTraps w =
    max 0 (w.owned.cage + w.owned.continuous - WaterDict.size w.traps)


{-| 侵入から何年も経ち、ザリガニが池を支配している状態から始める。
まず駆除なしで3年分シミュレーションを空回しして、
自然な分布・季節状態（=5月1日）にしてから在来種を初期値に置く。
-}
init : Int -> World
init seedValue =
    let
        blank =
            { date = Calendar.start
            , patches =
                WaterMap.initialize
                    (\c ->
                        { plant = 0.05 * Pond.plantCeiling (Pond.waterTile c)
                        , crayfish = Crayfish.fromList [ ( Young Crayfish.Small, 4 ), ( Adult Crayfish.Larger Active, 6 ) ]
                        }
                    )
            , natives = Natives.initial
            , carp = 0
            , water = Full
            , traps = WaterDict.empty
            , crew = M.initialCrew
            , caught = noCatch
            , trapWeek = { catch = 0, trapDays = 0 }
            , cpue = Nothing
            , history = []
            , told = []
            , seed = Random.initialSeed seedValue
            , initialAdults = 1
            , yearStart = { mark = { adults = 0, juveniles = 0, plantCover = 0, transparency = 0, volunteers = 0, traps = 0 }, caught = noCatch, lastYearCaught = Nothing }
            , kaiboriYears = []
            , derbyYears = []
            , disturbance = Disturbance.none
            , clarity = Water.initialClarity
            , matedShare = Crayfish.matedShare 1000
            , owned = M.noTraps
            , rounds = { bearing = 0, carry = 0, hauled = [], from = Nothing }
            , gear = M.noGear
            , gatherer = M.initialGatherer
            , support = 0
            , bought = []
            , fences = []
            , startCover = 0
            , plan = Nothing
            , kaiboriAsked = []
            , stranded = 0
            , kaiboriStranded = 0
            }

        spunUp =
            List.foldl (\_ w -> Tuple.first (stepEcology w)) blank (List.range 1 (365 * 3))

        adults =
            (crayfishTotals spunUp).adults
    in
    { spunUp
        | date = Calendar.start
        , natives = Natives.initial
        , carp = 0
        , initialAdults = adults
        , startCover = plantCover spunUp
        , yearStart = { mark = yearMark spunUp, caught = noCatch, lastYearCaught = Nothing }
        , told = [ Welcome ]
    }
        |> recordSnapshot



-- QUERIES


patchAt : WaterCell -> World -> Patch
patchAt c w =
    WaterMap.get c w.patches


drawdownNow : World -> Float
drawdownNow w =
    Water.drawdown w.water


waterTemperature : World -> Float
waterTemperature w =
    Calendar.waterTemperature w.date


crayfishTotals : World -> { juveniles : Float, adults : Float, active : Float, burrowed : Float, total : Float }
crayfishTotals w =
    let
        sum =
            crayfishCensus w
    in
    { juveniles = Crayfish.juveniles sum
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
    (t.active + 0.3 * t.juveniles) / toFloat Pond.waterTileCount


plantCover : World -> Float
plantCover w =
    WaterMap.sum .plant w.patches / toFloat Pond.waterTileCount


currentPhase : World -> Phase
currentPhase w =
    let
        t =
            crayfishTotals w
    in
    Progress.phase { initialAdults = w.initialAdults, adults = t.adults, total = t.total }


goals : World -> List Progress.Goal
goals w =
    Progress.recoveryGoals { plantCover = plantCover w, natives = w.natives }



-- DAILY STEP


{-| 1日進める
-}
step : World -> ( World, List Story )
step world =
    let
        before =
            observe world

        ( w1, ecoStories ) =
            stepEcology world |> Tuple.mapFirst crewRounds

        w2 =
            weekly { w1 | crew = M.recharge w1.crew, disturbance = Disturbance.calmDown w1.disturbance }
    in
    narrate before w2 ecoStories
        |> Tuple.mapFirst (earn world >> (\w -> { w | support = w.support + dailySupport w }) >> refreshPlan)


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
            Water.advance world.water

        dd =
            Water.drawdown water

        draining =
            Water.isLowered water

        pondAdults =
            (crayfishTotals world).adults

        habitatOf : Tile -> Patch -> Crayfish.Habitat
        habitatOf t p =
            { temperature = temperature
            , activity = act
            , dayOfYear = doy
            , footing = Pond.footing dd t
            , shore = t.shore
            , plant = p.plant
            , carp = toFloat world.carp / 2
            , draining = draining
            }

        fenced =
            List.concat world.fences

        -- 1. 巣穴への出入り
        burrowed =
            mapWater (\t p -> { p | crayfish = Crayfish.burrow (habitatOf t p) p.crayfish }) world.patches

        -- 2. 移動（好みの場所・罠の餌に引き寄せられる）
        moved =
            move act dd fenced world.traps burrowed

        -- 3. 罠
        ( trapped, traps, trapCatch ) =
            runTraps act dd world.traps moved

        -- 4. 池干しの一斉捕獲など
        w0 =
            { world | date = date, water = water, patches = trapped, traps = traps }

        ( afterEvent, eventStories ) =
            case waterEvent of
                Just Water.DryReached ->
                    kaiboriHarvest w0

                Just Water.RefillComplete ->
                    ( { w0 | patches = mapWater sprout w0.patches, clarity = Water.consolidate w0.clarity }, [ SeedBankSprouts ] )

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
                    ( if spawnShore (Pond.waterTile c) then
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
                            Pond.waterTile c

                        h =
                            habitatOf t p

                        survived =
                            Crayfish.demography h p.crayfish

                        ( crayfish, released ) =
                            Crayfish.brood h { mated = mated, gathering = gathering } survived

                        -- 池干しで干上がったマスで死んだ数（取り残されて死んだ個体）
                        stranded =
                            if draining && h.footing == Exposed then
                                max 0 (Crayfish.total p.crayfish - Crayfish.total survived)

                            else
                                0
                    in
                    ( { plant = growPlant temperature act (List.member c fenced) (toFloat afterEvent.carp) world.clarity t h.footing p
                      , crayfish = crayfish
                      }
                    , ( released, stranded )
                    )
                )
                afterEvent.patches

        strandedToday =
            WaterMap.sum (Tuple.second >> Tuple.second) grownAndReleased

        -- 5b. 稚ザリの誕生：子を放った母親の数からくじでひと腹ずつ決め、巣穴のまわりに加える
        ( ( spawned, broods ), spawnSeed ) =
            Random.step
                (releaseBroods dd
                    (WaterMap.map (Tuple.second >> Tuple.first) grownAndReleased)
                    (WaterMap.map Tuple.first grownAndReleased)
                )
                afterEvent.seed

        broodStories =
            if pondAdults < 20 && not (List.isEmpty broods) then
                [ BroodReleased { juveniles = round (List.sum broods), mothers = List.length broods } ]

            else
                []

        w3 =
            murkiness act
                { afterEvent
                    | patches = spawned
                    , seed = spawnSeed
                    , matedShare = mated
                    , stranded = afterEvent.stranded + strandedToday
                    , kaiboriStranded = afterEvent.kaiboriStranded + strandedToday
                }

        -- 6. 在来種
        ( grown, arrived, seed ) =
            Natives.step
                { dayOfYear = doy
                , activity = act
                , crayfishDensity = crayfishDensity w3
                , carp = toFloat w3.carp
                , plantCover = plantCover w3
                , waterPresent = not draining
                }
                w3.natives
                w3.seed

        ( natives, sheltered ) =
            shelter doy { w3 | natives = grown, seed = seed }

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
        | natives = natives
        , seed = sheltered
        , patches = patches
        , trapWeek =
            { catch = w3.trapWeek.catch + trapCatch
            , trapDays = w3.trapWeek.trapDays + toFloat (activeTrapCount dd world.traps)
            }
      }
    , eventStories ++ broodStories ++ List.map NativeReturned arrived
    )


{-| 避難ビオトープと土の岸：繁殖期の在来種への効き目
-}
shelter : Int -> World -> ( Natives, Random.Seed )
shelter doy w =
    let
        count goods =
            toFloat (boughtCount (Goods goods) w)

        bump native more natives =
            Natives.set native (Natives.get native natives + more) natives

        beetles =
            Natives.get DivingBeetle w.natives

        ( roll, seed ) =
            Random.step (Random.float 0 1) w.seed

        -- 水草が戻り、ザリガニが少ない池に来たゲンゴロウが居つく（目安の数になるまで）
        settlers =
            if beetles < Natives.target DivingBeetle && plantCover w > 0.2 && crayfishDensity w < 1.5 && roll < Shop.bankArrival * count Bank then
                2

            else
                0
    in
    if doy < 130 || doy > 230 then
        ( w.natives, w.seed )

    else
        ( w.natives
            |> bump Dragonfly (Shop.tubDragonfly * count Tub)
            |> bump WaterScorpion (Shop.tubScorpion * count Tub)
            |> bump DivingBeetle (Shop.bankGrowth * count Bank * beetles * max 0 (1 - beetles / 60) + settlers)
        , seed
        )


{-| その日に子を放った母親の数（マスごとの期待値）から、ひと腹ずつの数をくじで決め、
母親のマスを選んでひと腹分の稚ザリを加える。ひと腹の半分は母親の巣穴のマスに、
残りはまわりの水のあるマスに散らばる。戻り値の2番目はそれぞれのひと腹の数。
-}
releaseBroods : Float -> WaterMap Float -> WaterMap Patch -> Random.Generator ( WaterMap Patch, List Float )
releaseBroods dd mothers patches =
    let
        expected =
            WaterMap.sum identity mothers

        whole =
            floor expected

        submerged c =
            Pond.footing dd (Pond.waterTile c) /= Exposed

        nests =
            Pond.waterCells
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
            WaterMap.update c (\p -> { p | crayfish = Crayfish.update (Young Crayfish.Small) ((+) n) p.crayfish }) ps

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
            Water.drawdown w.water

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
                    , Crayfish.total caughtHere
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

                        -- 浅場の堤の中には水が残り、底にすむ虫と貝の減り方が半分になる（仮定）
                        spared =
                            if boughtCount (Goods Levee) w > 0 && survival < 0.9 then
                                (1 + survival) / 2

                            else
                                survival
                    in
                    Natives.set n (Natives.get n ns * spared) ns
                )
                w.natives
                Natives.all

        -- 池を干したので、置いてあった罠はすべて引き上げて撤去する
        withTrapsCleared =
            WaterDict.foldl haulAt w w.traps

        trapHaul =
            totalCaught withTrapsCleared - totalCaught w

        w_ =
            { withTrapsCleared
                | patches = patches
                , natives = natives
                , carp = 0
                , traps = WaterDict.empty
                , caught = tally Kaibori harvested withTrapsCleared.caught
            }

        hidden =
            (crayfishTotals w_).total
    in
    ( w_
    , [ KaiboriHarvest { caught = round harvested, stranded = round w.kaiboriStranded, hidden = round hidden, carp = w.carp, traps = WaterDict.size w.traps, trapCatch = round trapHaul }
      , VolunteersJoined 2 "かいぼりは地域のお祭りのような一大イベントになりました。"
      ]
    )


{-| 池の中のマスごとに捕獲し、更新後の記録と捕獲数の合計を返す
-}
mapWaterWithCatch : (Tile -> Patch -> ( Patch, Float )) -> WaterMap Patch -> ( WaterMap Patch, Float )
mapWaterWithCatch f patches =
    let
        pairs =
            WaterMap.indexedMap (\c p -> f (Pond.waterTile c) p) patches
    in
    ( WaterMap.map Tuple.first pairs
    , WaterMap.sum Tuple.second pairs
    )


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


{-| 水草の1日の増減。囲いの中（`fenced`）はザリガニに食べられない
-}
growPlant : Float -> Float -> Bool -> Float -> Clarity -> Tile -> Footing -> Patch -> Float
growPlant temperature act fenced carp clarity t foot p =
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
                0.006 * act * (Crayfish.active c + 0.25 * Crayfish.juveniles c) * v / (v + 0.05)

        carpDamage =
            0.0012 * carp * act * v
    in
    case foot of
        Exposed ->
            max 0 (v - 0.01 * v)

        Submerged _ ->
            let
                growth =
                    Water.light clarity foot * (0.035 * warmth * v * (1 - v / ceiling) + 0.0006 * warmth * ceiling)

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
                , carp = toFloat w.carp
                , plantCover = plantCover w
                }
                w.clarity
    }


{-| 透明度（cm）
-}
transparency : World -> Float
transparency w =
    Water.transparency w.clarity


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
move : Float -> Float -> List WaterCell -> WaterDict Trap -> WaterMap Patch -> WaterMap Patch
move act dd fenced traps patches =
    let
        -- 行きたさの重み。`lured` なら罠の餌にも引き寄せられる
        weightsFor lured =
            WaterMap.indexedMap
                (\c p ->
                    let
                        t =
                            Pond.waterTile c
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
            , neighborWeight = WaterMap.initialize (\c -> List.sum (List.map weightOf (Pond.neighbors c)))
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
            WaterMap.initialize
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
                Young _ ->
                    Just 0.2

                Adult _ Active ->
                    Just 0.6

                Adult _ InBurrow ->
                    Nothing

                -- 卵を抱えたメスは巣穴から動かない。子を抱えたメスは水中に出てくるが動きは鈍い
                Brooding Crayfish.Eggs ->
                    Nothing

                Brooding Crayfish.Hatchlings ->
                    Just 0.2

        -- 小さな成体は罠の餌にほとんど寄ってこない（`Crayfish.Stature`）
        pulledBy cl =
            case cl of
                Adult Crayfish.Smaller _ ->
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


activeTrapCount : Float -> WaterDict Trap -> Int
activeTrapCount dd traps =
    WaterDict.foldl
        (\c _ n ->
            if Pond.footing dd (Pond.waterTile c) /= Exposed then
                n + 1

            else
                n
        )
        0
        traps


{-| 1日分の罠。水につかっている罠には周りのザリガニが入り、罠の中にたまる。
どの罠も餌が1日古くなる。戻り値の数は、この日に罠に入った数（CPUE の集計用）
-}
runTraps : Float -> Float -> WaterDict Trap -> WaterMap Patch -> ( WaterMap Patch, WaterDict Trap, Float )
runTraps act dd traps patches =
    WaterDict.foldl
        (\wc trap ( ps, ts, total ) ->
            let
                t =
                    Pond.waterTile wc
            in
            if Pond.footing dd t == Exposed then
                ( ps, WaterDict.insert wc (Trap.soak trap) ts, total )

            else
                let
                    depth =
                        case Pond.footing dd t of
                            Submerged d ->
                                d

                            Exposed ->
                                0

                    place =
                        { shore = t.shore, depth = depth }

                    -- 呼び込む範囲の水のあるマスから、置いたマスに近い順に捕る
                    fishAt cell ( ps1, trap1, got ) =
                        if Pond.footing dd (Pond.waterTile cell) == Exposed then
                            ( ps1, trap1, got )

                        else
                            let
                                p =
                                    WaterMap.get cell ps1

                                c =
                                    p.crayfish

                                ( entered, trap2 ) =
                                    Trap.fish act place c trap1
                            in
                            ( WaterMap.set cell { p | crayfish = Crayfish.sub c entered } ps1
                            , trap2
                            , got + Crayfish.total entered
                            )

                    ( ps_, trap_, gotHere ) =
                        Trap.catchment (Trap.kind trap)
                            |> List.filterMap (\d -> Pond.offset d (Pond.cellOf wc) |> Maybe.andThen Pond.water)
                            |> List.foldl fishAt ( ps, trap, 0 )
                in
                ( ps_
                , WaterDict.insert wc (Trap.soak trap_) ts
                , total + gotHere
                )
        )
        ( patches, traps, 0 )
        traps


{-| 罠を引き上げて、中身を捕獲数に加える
-}
haulAt : WaterCell -> Trap -> World -> World
haulAt wc trap w =
    let
        ( got, fresh ) =
            Trap.haul trap
    in
    { w
        | traps = WaterDict.insert wc fresh w.traps
        , caught = tally (SetTrap (Trap.kind trap)) (Crayfish.total got) w.caught
    }



-- CREW ROUNDS


{-| 協力者の巡回：前回の続きから時計回りに、作業量がなくなるまで罠を引き上げる。
1日に同じ罠を2回は引き上げない。使い切れなかった作業量は1日分まで持ち越す
-}
crewRounds : World -> World
crewRounds w =
    let
        daily =
            M.roundsPerDay w.crew

        start =
            w.rounds.bearing

        ahead b =
            if b > start then
                b - start

            else
                b - start + 2 * pi

        go list ( acc, done, ( budget, last ) ) =
            case list of
                ( c, trap ) :: rest ->
                    if budget >= 1 then
                        go rest ( haulAt c trap acc, ( c, Trap.count trap ) :: done, ( budget - 1, Pond.bearing c ) )

                    else
                        ( acc, done, ( budget, last ) )

                [] ->
                    ( acc, done, ( budget, last ) )

        ( hauledWorld, hauled, ( left, lastBearing ) ) =
            go
                (WaterDict.toList w.traps |> List.sortBy (Tuple.first >> Pond.bearing >> ahead))
                ( w, [], ( min daily (w.rounds.carry + daily), start ) )
    in
    { hauledWorld
        | rounds =
            { bearing = lastBearing
            , carry = min daily left
            , hauled = List.reverse hauled
            , from =
                case List.reverse w.rounds.hauled of
                    ( c, _ ) :: _ ->
                        Just c

                    [] ->
                        w.rounds.from
            }
    }


{-| プレイヤーが自分で罠を引き上げた（撤去した）：巡回の人影がまだ着いていなければ、
その罠で協力者が回収した分も、プレイヤーが回収したことにする（画面の表示だけの違い。
捕獲数はすでに入っている）。人影の道すじは変えず、着いても回収した数は出さない
-}
pickedUp : WaterCell -> World -> World
pickedUp i w =
    let
        r =
            w.rounds
    in
    { w
        | rounds =
            { r
                | hauled =
                    List.map
                        (\( c, got ) ->
                            if c == i then
                                ( c, 0 )

                            else
                                ( c, got )
                        )
                        r.hauled
            }
    }


{-| 巡回の1周がこれより長いと、罠の餌が古くなって（3日目で半分）罠が働かなくなる
-}
patrolLimit : Float
patrolLimit =
    3


{-| 協力者が罠を1周するのにかかる日数（罠がなければ Nothing）
-}
loopDays : World -> Maybe Float
loopDays w =
    let
        n =
            WaterDict.size w.traps
    in
    if n == 0 then
        Nothing

    else
        Just (toFloat n / M.roundsPerDay w.crew)



-- WEEKLY


weekly : World -> World
weekly w =
    if Calendar.isWeekStart w.date then
        let
            cpue =
                if w.trapWeek.trapDays > 0 then
                    Just (w.trapWeek.catch / w.trapWeek.trapDays)

                else
                    Nothing
        in
        { w
            | cpue = cpue
            , trapWeek = { catch = 0, trapDays = 0 }
        }
            |> recordSnapshot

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
            , cpue = w.cpue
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


{-| 前後の状態を比べて、起きた出来事を判定し、協力者の増加などを反映する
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
                [ unlockStories before.caught after.caught
                , when (temperature < 10 && doy > 300) WinterDormancy
                , when (temperature > 15 && doy > 60 && doy < 180) SpringAwakening
                , when (doy == 245) BroodingInBurrows
                , when (doy == 276) JuvenileRelease
                , when
                    (totals.adults < 0.5 * w.initialAdults
                        && totals.juveniles > 2.5 * totals.adults
                        && not (Crayfish.isBreedingRelease doy)
                    )
                    Compensation
                , when (after.phase /= HighDensity) AidsOffered
                , when (after.phase == LowDensity || after.phase == Progress.Eradicated) LowDensityReached
                , when (after.plantCover >= 0.15) PlantsReturning
                , when (Calendar.daysElapsed w.date >= 20 && transparency w < 40) MurkyWater
                , when (transparency w >= 80 && temperature >= 20 && List.member MurkyWater w.told && w.water == Full) WaterClearing
                , when (Natives.get Dragonfly after.natives >= 500) DragonflyBoom
                , when (after.phase == Progress.Eradicated) EradicationAchieved
                , when after.recovered EcosystemRecovered
                , Natives.all
                    |> List.filter (\n -> Natives.get n before.natives > 0 && Natives.get n after.natives <= 0)
                    |> List.map NativeLost
                , yearReview w
                ]

        repeatable s =
            Story.recurrence s == EveryTime

        fresh =
            (extra ++ candidates)
                |> List.filter (\s -> repeatable s || not (List.member s w.told))

        bonus =
            List.concatMap volunteerBonus fresh

        stories =
            fresh ++ bonus
    in
    ( List.foldl applyStory { w | told = w.told ++ List.filter (not << repeatable) fresh } stories
    , stories
    )


when : Bool -> Story -> List Story
when cond s =
    if cond then
        [ s ]

    else
        []


unlockStories : Float -> Float -> List Story
unlockStories before after =
    M.allMethods
        |> List.filter (\m -> not (M.unlocked before m) && M.unlocked after m)
        |> List.map MethodUnlocked


volunteerBonus : Story -> List Story
volunteerBonus s =
    case s of
        PlantsReturning ->
            [ VolunteersJoined 1 "水草が戻った池の様子が評判になりました。" ]

        WaterClearing ->
            [ VolunteersJoined 1 "澄んだ池の水を見て、散歩の人が声をかけてくれました。" ]

        DragonflyBoom ->
            [ VolunteersJoined 1 "トンボが飛び交う池を見て、近所の人が手伝いに来てくれました。" ]

        LowDensityReached ->
            [ VolunteersJoined 1 "活動の成果がニュースで紹介されました。" ]

        _ ->
            []


applyStory : Story -> World -> World
applyStory s w =
    case s of
        VolunteersJoined n _ ->
            let
                crew =
                    w.crew
            in
            { w | crew = { crew | volunteers = min M.maxVolunteers (crew.volunteers + n) } }

        YearEnded r ->
            { w | yearStart = { mark = r.end, caught = w.caught, lastYearCaught = Just r.caught } }

        _ ->
            w


yearMark : World -> Story.YearMark
yearMark w =
    let
        t =
            crayfishTotals w
    in
    { adults = round t.adults
    , juveniles = round t.juveniles
    , plantCover = round (plantCover w * 100)
    , transparency = round (transparency w)
    , volunteers = w.crew.volunteers
    , traps = WaterDict.size w.traps
    }


yearReview : World -> List Story
yearReview w =
    let
        d =
            Calendar.daysElapsed w.date
    in
    if d > 0 && modBy 365 d == 0 then
        let
            c0 =
                w.yearStart.caught

            c1 =
                w.caught

            diff f =
                round (f c1 - f c0)
        in
        [ YearEnded
            { year = d // 365
            , start = w.yearStart.mark
            , end = yearMark w
            , caught = round (totalCaught w - (c0.hands + c0.net + c0.fishing + c0.traps + c0.kaibori + c0.dig))
            , caughtLastYear = w.yearStart.lastYearCaught
            , byMethod =
                [ ( "手づかみ", diff .hands ), ( "たも網", diff .net ), ( "釣り大会", diff .fishing ), ( "罠", diff .traps ), ( "巣穴掘り", diff .dig ), ( "池干し", diff .kaibori ) ]
                    |> List.filter (\( _, n ) -> n > 0)
            , loopDays = loopDays w
            }
        ]

    else
        []



-- COMMANDS


{-| プレイヤーの操作を適用する
-}
apply : Command -> World -> Result Refusal ( World, List Story )
apply cmd w =
    let
        before =
            observe w
    in
    applyCommand cmd w
        |> Result.map (\( w_, stories ) -> narrateCommand before w_ stories |> Tuple.mapFirst (earn w))


narrateCommand : Observation -> World -> List Story -> ( World, List Story )
narrateCommand before w stories =
    let
        unlocks =
            unlockStories before.caught (totalCaught w)
                |> List.filter (\s -> not (List.member s w.told))

        all =
            stories ++ unlocks
    in
    ( List.foldl applyStory { w | told = w.told ++ unlocks ++ List.filter (\s -> s == CarpReleased || s == CatchRules) stories } all
    , all
    )


-- SUPPORT


{-| 操作や1日の経過で新しく捕れた（干上がって死んだ）数だけ、応援が集まる
-}
earn : World -> World -> World
earn before w =
    { w | support = w.support + Shop.perCatch * max 0 (removed w - removed before) }


removed : World -> Float
removed w =
    totalCaught w + w.stranded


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
                |> List.map (\n -> part (Natives.get n Natives.initial) (Natives.target n) (Natives.get n w.natives))
                |> List.sum
    in
    (part w.startCover 0.35 (plantCover w) + natives + 2 * part 60 120 (transparency w))
        / toFloat (3 + List.length Natives.all)


{-| 池の回復から1日に集まる応援。看板があるほど多い
-}
dailySupport : World -> Float
dailySupport w =
    (1 + Shop.signBonus * toFloat (boughtCount (Goods Sign) w)) * Shop.perDay * recovery w



-- SHOP


boughtCount : Ware -> World -> Int
boughtCount ware w =
    List.length (List.filter ((==) ware) w.bought)


priceOf : Ware -> World -> Float
priceOf ware w =
    Shop.price ware (boughtCount ware w)


{-| 10月中旬（池干しができる季節）になったら、この冬に池干しをするか聞く（1シーズンに1回）
-}
refreshPlan : World -> World
refreshPlan w =
    let
        year =
            Calendar.gameYear w.date
    in
    if
        w.plan == Nothing
            && M.unlocked (totalCaught w) Kaibori
            && not (List.member year w.kaiboriAsked)
            && Result.toMaybe (startKaibori w) /= Nothing
    then
        { w | plan = Just KaiboriPlan, kaiboriAsked = year :: w.kaiboriAsked }

    else
        w


{-| いま棚に並ぶ品物（その時点で意味のあるものだけ）。
ザリガニが多いうちは駆除の道具と水草の囲いだけ、減り始めたら回復を手伝う品も並ぶ
-}
shelf : World -> List Ware
shelf w =
    let
        has method =
            M.unlocked (totalCaught w) method

        traps =
            w.owned.cage + w.owned.continuous

        g =
            w.gatherer

        phase =
            currentPhase w

        crowded =
            phase == HighDensity || phase == Declining

        aidsOpen =
            List.member AidsOffered w.told

        -- 巡回が回りきれない（1周に `patrolLimit` 日より長くかかる）
        patrolShort =
            loopDays w |> Maybe.map (\d -> d > patrolLimit) |> Maybe.withDefault False

        inStock ware =
            Shop.limit ware |> Maybe.map (\most -> boughtCount ware w < most) |> Maybe.withDefault True

        useful ware =
            case ware of
                Plot Fence ->
                    True

                Plot Planting ->
                    aidsOpen

                Goods goods ->
                    case goods of
                        Sharpen ->
                            g.level < M.toolMaxLevel

                        Net ->
                            g.hand == M.Bare && g.level >= M.netAfterLevel

                        Shovel ->
                            has (Catch Spade) && not g.spade

                        MoreTraps ->
                            has (SetTrap CageTrap) && traps < M.maxTraps

                        -- 捕る相手がほとんどいない低密度では並べない
                        Conversion ->
                            has (SetTrap ContinuousTrap) && crowded && conversionTarget w /= Nothing

                        GearUp u ->
                            traps > 0 && M.upgradeLevel u w.gear < M.upgradeMax

                        -- 協力者はほかのことでも増えるので、巡回が回りきれているときに増やしても池は変わらない
                        Meeting ->
                            w.crew.volunteers < M.maxVolunteers && patrolShort

                        -- 釣り大会が効くのはザリガニが多いうちだけ
                        FishingDerby ->
                            crowded

                        Carp ->
                            True

                        Sign ->
                            aidsOpen

                        Tub ->
                            aidsOpen

                        Bank ->
                            aidsOpen

                        Levee ->
                            aidsOpen
    in
    List.filter (\ware -> inStock ware && useful ware) Shop.all


{-| 棚の品物が今すぐは買えない理由（季節・準備・応援不足）
-}
obstacle : Ware -> World -> Maybe Refusal
obstacle ware w =
    let
        ready =
            case ware of
                Goods FishingDerby ->
                    derbyReady w |> Result.map (\_ -> ())

                Goods Carp ->
                    requireWaterFull w

                Plot _ ->
                    requireWaterFull w

                _ ->
                    Ok ()
    in
    case ready |> Result.andThen (\_ -> pay ware w) of
        Ok _ ->
            Nothing

        Err r ->
            Just r


{-| 応援を払う（棚に並んでいて、応援が足りるときだけ）
-}
pay : Ware -> World -> Result Refusal World
pay ware w =
    let
        cost =
            priceOf ware w
    in
    if not (List.member ware (shelf w)) then
        Err NotOnShelf

    else if w.support < cost then
        Err (TooExpensive (cost - w.support))

    else
        Ok { w | support = w.support - cost, bought = ware :: w.bought }


{-| 買った品物の効果。看板・容器・岸・堤は、買った数（`boughtCount`）が毎日の計算に効く
-}
deliver : Goods -> World -> Result Refusal ( World, List Story )
deliver goods w =
    let
        g =
            w.gatherer

        plain w_ =
            Ok ( w_, [] )
    in
    case goods of
        Sharpen ->
            let
                raised =
                    min M.toolMaxLevel (g.level + 1)

                -- 手づかみが育って、棚にたも網が並ぶようになった
                netReady =
                    g.hand == M.Bare && g.level < M.netAfterLevel && raised >= M.netAfterLevel
            in
            Ok ( { w | gatherer = { g | level = raised } }, when netReady (MethodUnlocked (Catch M.DipNet)) )

        Net ->
            plain { w | gatherer = { g | hand = M.Net } }

        Shovel ->
            plain { w | gatherer = { g | spade = True } }

        MoreTraps ->
            let
                owned =
                    w.owned

                room =
                    M.maxTraps - owned.cage - owned.continuous
            in
            { w | owned = { owned | cage = owned.cage + clamp 0 M.trapsPerSet room } }
                |> placeSpares
                |> plain

        Conversion ->
            case conversionTarget w of
                Just ( i, trap ) ->
                    let
                        owned =
                            w.owned
                    in
                    plain
                        { w
                            | traps = WaterDict.insert i (Trap.upgrade trap) w.traps
                            , owned = { owned | cage = owned.cage - 1, continuous = owned.continuous + 1 }
                        }

                Nothing ->
                    Err NoTrapHere

        GearUp u ->
            let
                gear =
                    M.raise u w.gear
            in
            plain { w | gear = gear, traps = WaterDict.map (Trap.regear gear) w.traps }

        Meeting ->
            let
                crew =
                    w.crew
            in
            plain { w | crew = { crew | volunteers = min M.maxVolunteers (crew.volunteers + M.crewPerMeeting) } }

        FishingDerby ->
            derbyReady w |> Result.map fishingDerby

        Carp ->
            applyCommand ReleaseCarp w

        Sign ->
            plain w

        Tub ->
            plain w

        Bank ->
            plain w

        Levee ->
            plain w



-- PLOTS


{-| そのマスを含む囲い
-}
fenceAt : WaterCell -> World -> Maybe (List WaterCell)
fenceAt c w =
    w.fences |> List.filter (List.member c) |> List.head


{-| 選んだマスを含む浅場の2×2マスのうち、囲い・植え付けができる所。
植え付けは、囲いの中のマスをなるべく多く含む所を選ぶ
-}
plotAt : Plot -> WaterCell -> World -> Result Refusal (List WaterCell)
plotAt plot c w =
    let
        block ( dx, dy ) =
            [ ( 0, 0 ), ( 1, 0 ), ( 0, 1 ), ( 1, 1 ) ]
                |> List.filterMap (\( x, y ) -> Pond.offset ( x - dx, y - dy ) (Pond.cellOf c) |> Maybe.andThen Pond.water)

        shallow =
            [ ( 0, 0 ), ( 1, 0 ), ( 0, 1 ), ( 1, 1 ) ]
                |> List.map block
                |> List.filter (\cells -> List.length cells == 4 && List.all (\i -> (Pond.waterTile i).baseDepth < Shop.plotDepth) cells)

        fenced i =
            fenceAt i w /= Nothing

        free i =
            not (fenced i) && not (WaterDict.member i w.traps)

        bare i =
            (patchAt i w).plant < 0.5

        choose refusal_ cells =
            List.head cells |> Result.fromMaybe refusal_
    in
    if List.isEmpty shallow then
        Err NotShallow

    else
        case plot of
            Fence ->
                shallow |> List.filter (List.all free) |> choose PlotTaken

            Planting ->
                shallow
                    |> List.filter (List.any bare)
                    |> List.sortBy (\cells -> negate (List.length (List.filter fenced cells)))
                    |> choose AlreadyGreen


{-| `from` を含む囲いを、`to` を含む所へ動かしたときのマス
-}
movedFence : WaterCell -> WaterCell -> World -> Result Refusal (List WaterCell)
movedFence from to w =
    plotAt Fence to { w | fences = List.filter (not << List.member from) w.fences }


lay : Plot -> List WaterCell -> World -> World
lay plot cells w =
    case plot of
        Fence ->
            { w | fences = cells :: w.fences }

        Planting ->
            let
                plant i =
                    WaterMap.update i (\p -> { p | plant = max p.plant (min (Pond.plantCeiling (Pond.waterTile i)) (p.plant + Shop.plantingAmount)) })
            in
            { w | patches = List.foldl plant w.patches cells }


{-| 巣穴掘りをする目安：そのマスの巣穴にこれだけいれば、巣穴の穴や掘った跡が見つかる（仮定）
-}
digSign : Float
digSign =
    0.05


{-| そのマスの巣穴にいる個体（巣穴にこもった成体と抱卵メス）
-}
burrowedAt : WaterCell -> World -> Float
burrowedAt i w =
    let
        c =
            (patchAt i w).crayfish
    in
    Crayfish.burrowed c + Crayfish.brooding c


{-| 改造するかご罠：置いてあるかご罠のうち、そのマスの成体がいちばん多いもの
-}
conversionTarget : World -> Maybe ( WaterCell, Trap )
conversionTarget w =
    WaterDict.toList w.traps
        |> List.filter (\( _, t ) -> Trap.kind t == CageTrap)
        |> List.map (\( c, t ) -> ( Crayfish.adultsTotal (patchAt c w).crayfish, ( c, t ) ))
        |> List.sortBy (Tuple.first >> negate)
        |> List.head
        |> Maybe.map Tuple.second


{-| 手元の罠を置く場所：水があって罠のない岸辺のマスのうち、置いてある罠からいちばん離れた所。
岸辺が埋まっていれば沖の浅場も使う
-}
spareSpot : World -> Maybe WaterCell
spareSpot w =
    let
        dd =
            drawdownNow w

        free c =
            not (WaterDict.member c w.traps) && fenceAt c w == Nothing && Pond.footing dd (Pond.waterTile c) /= Exposed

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

        siting c =
            case Pond.footing dd (Pond.waterTile c) of
                Submerged d ->
                    Trap.siting { shore = (Pond.waterTile c).shore, depth = d }

                Exposed ->
                    0
    in
    Pond.waterCells
        |> List.filter free
        |> List.map (\c -> ( ( siting c, distance c ), c ))
        |> List.sortWith (\( a, _ ) ( b, _ ) -> compare b a)
        |> List.head
        |> Maybe.map Tuple.second


{-| 手元の罠を、置ける限りすべて置く（協力者が置いてくれる）。池干しで水位が下がっている間は置かない
-}
placeSpares : World -> World
placeSpares w =
    case placeSpare w of
        Ok w_ ->
            placeSpares w_

        Err _ ->
            w


placeSpare : World -> Result Refusal World
placeSpare w =
    case ( w.water, spareSpot w ) of
        ( Full, Just c ) ->
            applyCommand (PlaceTrap c) w |> Result.map Tuple.first

        ( Full, Nothing ) ->
            Err NoRoom

        _ ->
            -- 水位が下がっている間に置くと、満水に戻ったとき沖の深い所に残ってしまう
            Err WaterBusy


{-| 池干しを始められるか（始められるなら、水を抜き始めた状態を返す）
-}
startKaibori : World -> Result Refusal ( World, List Story )
startKaibori w =
    requireWaterFull w
        |> Result.andThen
            (\_ ->
                if Water.kaiboriSeason w.date then
                    Ok ()

                else
                    Err (OutOfSeason "池干しは、農業用水を使わない10月中旬〜2月にしかできません")
            )
        |> Result.andThen
            (\_ ->
                if List.member (Calendar.gameYear w.date) w.kaiboriYears then
                    Err (OutOfSeason "池干しは1シーズンに1回までです。池の生きものや農業への影響も考えましょう")

                else
                    Ok ()
            )
        |> Result.map
            (\_ ->
                ( { w | water = Draining 0, kaiboriYears = Calendar.gameYear w.date :: w.kaiboriYears, kaiboriStranded = 0 }
                , [ KaiboriStarted ]
                )
            )


{-| 釣り大会を開けるか（開けるなら準備の1回分を使った状態を返す）
-}
derbyReady : World -> Result Refusal World
derbyReady w =
    requireUnlocked Derby w
        |> Result.andThen (\_ -> requireWaterFull w)
        |> Result.andThen
            (\_ ->
                if Crayfish.activity (waterTemperature w) < 0.3 then
                    Err (OutOfSeason "水温が低く、ザリガニが釣れない季節です（春〜秋に開催しましょう）")

                else
                    Ok ()
            )
        |> Result.andThen (\_ -> withCharge Derby w)


requireUnlocked : Method -> World -> Result Refusal ()
requireUnlocked method w =
    if M.unlocked (totalCaught w) method then
        Ok ()

    else
        Err (Locked method)


{-| チャージ制の方法なら1回分使う（それ以外はそのまま）
-}
withCharge : Method -> World -> Result Refusal World
withCharge method w =
    M.useCharge method w.crew
        |> Result.map (\crew -> { w | crew = crew })


applyCommand : Command -> World -> Result Refusal ( World, List Story )
applyCommand cmd w =
    case cmd of
        Gather i ->
            let
                -- シャベルがあり、巣穴の個体がいて、準備ができていれば先に掘る
                ( dug, didDig ) =
                    if w.gatherer.spade && burrowedAt i w >= digSign then
                        withCharge (Catch Spade) w
                            |> Result.andThen (catchAround Spade i)
                            |> Result.map (\w_ -> ( w_, True ))
                            |> Result.withDefault ( w, False )

                    else
                        ( w, False )
            in
            case catchAround (M.handTool w.gatherer.hand) i dug of
                Ok w_ ->
                    Ok ( w_, [] )

                Err r ->
                    if didDig then
                        Ok ( dug, [] )

                    else
                        Err r

        PlaceSpare ->
            requireUnlocked (SetTrap CageTrap) w
                |> Result.andThen (\_ -> placeSpare w)
                |> Result.map (\w_ -> ( w_, [] ))

        PlaceTrap i ->
            requireUnlocked (SetTrap CageTrap) w
                |> Result.andThen
                    (\_ ->
                        let
                            spare kind =
                                trapsPlaced kind w < M.ownedOf kind w.owned

                            place kind =
                                Ok ( { w | traps = WaterDict.insert i (Trap.set w.gear kind) w.traps }, [] )
                        in
                        if Pond.footing (drawdownNow w) (Pond.waterTile i) == Exposed then
                            Err NotSubmerged

                        else if WaterDict.member i w.traps then
                            Err TrapAlreadyThere

                        else if fenceAt i w /= Nothing then
                            Err InsideFence

                        else if spare ContinuousTrap then
                            -- 改造した罠が手元にあれば、そちらを先に置く
                            place ContinuousTrap

                        else if spare CageTrap then
                            place CageTrap

                        else
                            Err (NoSpareTrap CageTrap)
                    )

        Buy goods ->
            pay (Goods goods) w |> Result.andThen (deliver goods)

        Lay plot c ->
            requireWaterFull w
                |> Result.andThen (\_ -> plotAt plot c w)
                |> Result.andThen (\cells -> pay (Plot plot) w |> Result.map (lay plot cells))
                |> Result.map (\w_ -> ( w_, [] ))

        MoveFence from to ->
            requireWaterFull w
                |> Result.andThen (\_ -> movedFence from to w)
                |> Result.map
                    (\cells ->
                        ( { w
                            | fences =
                                List.map
                                    (\old ->
                                        if List.member from old then
                                            cells

                                        else
                                            old
                                    )
                                    w.fences
                          }
                        , []
                        )
                    )

        HaulTrap i ->
            case WaterDict.get i w.traps of
                Just trap ->
                    Ok ( haulAt i trap (pickedUp i w), [] )

                Nothing ->
                    Err NoTrapHere

        MoveTrap from to ->
            case WaterDict.get from w.traps of
                Nothing ->
                    Err NoTrapHere

                Just trap ->
                    if from == to then
                        Ok ( w, [] )

                    else if WaterDict.member to w.traps then
                        Err TrapAlreadyThere

                    else if Pond.footing (drawdownNow w) (Pond.waterTile to) == Exposed then
                        Err NotSubmerged

                    else if fenceAt to w /= Nothing then
                        Err InsideFence

                    else
                        Ok ( { w | traps = w.traps |> WaterDict.remove from |> WaterDict.insert to trap }, [] )

        RemoveTrap i ->
            case WaterDict.get i w.traps of
                Just trap ->
                    Ok ( haulAt i trap (pickedUp i w) |> (\w_ -> { w_ | traps = WaterDict.remove i w_.traps }), [] )

                Nothing ->
                    Err NoTrapHere

        DecideKaibori yes ->
            case w.plan of
                Just KaiboriPlan ->
                    if yes then
                        startKaibori { w | plan = Nothing }

                    else
                        Ok ( { w | plan = Nothing }, [] )

                Nothing ->
                    Ok ( w, [] )

        ReleaseCarp ->
            requireWaterFull w
                |> Result.map (\_ -> ( { w | carp = w.carp + 3 }, [ CarpReleased ] ))


requireWaterFull : World -> Result Refusal ()
requireWaterFull w =
    if w.water == Full then
        Ok ()

    else
        Err WaterBusy


{-| 道具の範囲にある池のマス（盤面の外や陸は含まない）
-}
footprint : Tool -> WaterCell -> List WaterCell
footprint tool center =
    M.footprint tool
        |> List.filterMap (\d -> Pond.offset d (Pond.cellOf center) |> Maybe.andThen Pond.water)


{-| クリックしたマスの周囲（道具ごとの範囲）で捕獲する
-}
catchAround : Tool -> WaterCell -> World -> Result Refusal World
catchAround tool center w =
    let
        dd =
            drawdownNow w

        act =
            Crayfish.activity (waterTemperature w)

        -- 道具が届くマスだけ（届かないマスは `reach` が `Nothing` を返して除かれる）
        reachable =
            footprint tool center
                |> List.filterMap (\c -> M.reach tool (Pond.footing dd (Pond.waterTile c)) |> Maybe.map (Tuple.pair c))

        takeFrom ( wc, eff ) ( ps, total ) =
            let
                p =
                    WaterMap.get wc ps

                c =
                    p.crayfish

                -- 水草が茂っていると見つけにくい
                k =
                    (1 - 0.5 * p.plant) * (0.5 + 0.5 * act)

                -- 見つかる数（区分ごと）
                found =
                    case tool of
                        Spade ->
                            -- 巣穴を掘る：水草や水温によらず、巣穴の個体をねらう
                            Crayfish.map (\cl v -> v * Crayfish.digRate cl * eff.adult) c

                        _ ->
                            Crayfish.map (\cl v -> v * Crayfish.catchRate (M.bias tool) eff cl * k) c

                caught =
                    pick (M.pickCap tool * M.toolPower (M.gatherLevel tool w.gatherer)) (Disturbance.catchability wc w.disturbance) found
            in
            ( WaterMap.set wc { p | crayfish = Crayfish.sub c caught } ps
            , total + Crayfish.total caught
            )
    in
    if List.isEmpty reachable then
        Err OutOfReach

    else
        let
            ( patches, got ) =
                List.foldl takeFrom ( w.patches, 0 ) reachable
        in
        Ok
            { w
                | patches = patches
                , caught = tally (Catch tool) got w.caught
                , disturbance = Disturbance.disturb (List.map Tuple.first reachable) w.disturbance
            }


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


fishingDerby : World -> ( World, List Story )
fishingDerby w =
    let
        dd =
            drawdownNow w

        act =
            Crayfish.activity (waterTemperature w)

        ( patches, got ) =
            mapWaterWithCatch
                (\t p ->
                    if t.shore /= Offshore && Pond.footing dd t /= Exposed then
                        let
                            c =
                                p.crayfish

                            -- 釣りも餌で誘うので、釣れるのはおもに大きな成体
                            caught st =
                                Crayfish.get (Adult st Active) c * 0.3 * act * Crayfish.catchRate Crayfish.Baited { adult = 1, juvenile = 0 } (Adult st Active)

                            ca =
                                caught Crayfish.Smaller + caught Crayfish.Larger
                        in
                        ( { p
                            | crayfish =
                                c
                                    |> Crayfish.update (Adult Crayfish.Smaller Active) (\v -> v - caught Crayfish.Smaller)
                                    |> Crayfish.update (Adult Crayfish.Larger Active) (\v -> v - caught Crayfish.Larger)
                          }
                        , ca
                        )

                    else
                        ( p, 0 )
                )
                w.patches

        year =
            Calendar.gameYear w.date

        joined =
            if got >= 30 && not (List.member year w.derbyYears) then
                [ VolunteersJoined 1 ("釣り大会で" ++ String.fromInt (round got) ++ "匹釣れました。楽しかった参加者が仲間になってくれました。") ]

            else
                []
    in
    ( { w
        | patches = patches
        , caught = tally Derby got w.caught
        , derbyYears = year :: w.derbyYears
      }
    , joined
        ++ (if List.member CatchRules w.told then
                []

            else
                [ CatchRules ]
           )
    )


{-| そのマスのザリガニの捕れやすさ（警戒）
-}
wariness : WaterCell -> World -> Float
wariness c w =
    Disturbance.catchability c w.disturbance

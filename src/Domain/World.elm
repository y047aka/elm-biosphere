module Domain.World exposing
    ( Catches
    , Patch
    , Snapshot
    , World
    , apply
    , refusal
    , level
    , xpRate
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
    , eligibleBoons
    )

{-| ため池全体の状態と、1日ごとの更新。

    step : World -> ( World, List Story )

    apply : Command -> World -> Result Refusal ( World, List Story )

生態系（ザリガニ・水草・在来種・コイ）と、人の活動（道具・罠・水管理・協力者）を
ひとつの不変データとして持ち、純粋関数で更新する。

-}

import Dict exposing (Dict)
import Domain.Calendar as Calendar exposing (Date)
import Domain.Crayfish as Crayfish exposing (Class(..), Crayfish, Place(..))
import Domain.Disturbance as Disturbance exposing (Disturbance)
import Domain.Management as M exposing (Command(..), Crew, Method(..), Refusal(..), Tool(..), TrapKind(..))
import Domain.Natives as Natives exposing (Native(..), Natives)
import Domain.Pond as Pond exposing (Footing(..), Shore(..), Tile, WaterCell)
import Domain.Progress as Progress exposing (Phase(..))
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
    , claimed : Int -- 受け取ったレベル（カードを選び終えたレベル）
    , offer : Maybe (List M.Boon) -- レベルアップで選べるカード（選ぶまで時間は止まる）
    , seen : List M.Boon -- これまでに出たカード（新しく加わったカードを、最初の1回は必ず出すため）
    , xp : Float -- 経験値（捕った数 × そのときの倍率）
    , plan : Maybe Plan -- 季節の節目で決めること（決めるまで時間は止まる）
    , kaiboriAsked : List Int -- 池干しをするか聞いた年（1シーズンに1回だけ聞く）
    , stranded : Float -- 池干しで干上がって死んだザリガニの累計（捕獲には数えないが、経験値にはなる）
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


{-| 今のレベル（累計捕獲数で決まる）
-}
level : World -> Int
level w =
    M.levelOf w.xp


{-| いま1匹捕ったときの経験値の倍率（残りの成体が少ないほど大きい）
-}
xpRate : World -> Float
xpRate w =
    M.xpRate ((crayfishTotals w).adults / max 1 w.initialAdults)


{-| 捕った分だけ経験値を足す。倍率は捕る前の池の様子で決める
-}
gainXp : World -> World -> World
gainXp before after =
    { after
        | xp =
            after.xp
                + (max 0 (totalCaught after - totalCaught before) + max 0 (after.stranded - before.stranded))
                * xpRate before
    }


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
            , claimed = 1
            , offer = Nothing
            , seen = []
            , xp = 0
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
        |> Tuple.mapFirst (gainXp world >> refreshOffer >> refreshPlan)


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

        -- 1. 巣穴への出入り
        burrowed =
            mapWater (\t p -> { p | crayfish = Crayfish.burrow (habitatOf t p) p.crayfish }) world.patches

        -- 2. 移動（好みの場所・罠の餌に引き寄せられる）
        moved =
            move act dd world.traps burrowed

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
                    ( { plant = growPlant temperature act (toFloat afterEvent.carp) world.clarity t h.footing p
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
        ( natives, arrived, seed ) =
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
        , seed = seed
        , patches = patches
        , trapWeek =
            { catch = w3.trapWeek.catch + trapCatch
            , trapDays = w3.trapWeek.trapDays + toFloat (activeTrapCount dd world.traps)
            }
      }
    , eventStories ++ broodStories ++ List.map NativeReturned arrived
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
                    in
                    Natives.set n (Natives.get n ns * survival) ns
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


growPlant : Float -> Float -> Float -> Clarity -> Tile -> Footing -> Patch -> Float
growPlant temperature act carp clarity t foot p =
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


move : Float -> Float -> WaterDict Trap -> WaterMap Patch -> WaterMap Patch
move act dd traps patches =
    let
        -- 行きたさの重み。`lured` なら罠の餌にも引き寄せられる
        weightsFor lured =
            WaterMap.indexedMap
                (\c p ->
                    let
                        t =
                            Pond.waterTile c
                    in
                    case Pond.footing dd t of
                        Exposed ->
                            0

                        Submerged depth ->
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
        |> Result.map (\( w_, stories ) -> narrateCommand before w_ stories |> Tuple.mapFirst (gainXp w >> refreshOffer))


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


-- LEVEL UP


{-| レベルが上がっていて、まだカードを出していなければ、ランダムに3枚出す
-}
refreshOffer : World -> World
refreshOffer w =
    if w.offer == Nothing && level w > w.claimed then
        let
            eligible =
                eligibleBoons w

            -- 新しく加わった方法のカードは、まだ一度も出ていなければ必ず入れる
            debuts =
                eligible
                    |> List.filter (\b -> isDebut b w && not (List.member b w.seen))
                    |> List.take 3

            ( drawn, seed ) =
                Random.step
                    (drawBoons (3 - List.length debuts) (List.filter (\b -> not (List.member b debuts)) eligible))
                    w.seed

            cards =
                debuts ++ drawn
        in
        { w
            | offer =
                Just
                    (-- 選べるカードが1枚しかないときは「ひと休み」も並べて、望まないカード（コイの放流など）を強いない
                     if List.length cards < 2 then
                        cards ++ [ M.Rest ]

                     else
                        cards
                    )
            , seed = seed
            , seen = w.seen ++ List.filter (\b -> not (List.member b w.seen)) cards
        }

    else
        w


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


{-| 新しい方法を初めて使えるようにするカード
-}
isDebut : M.Boon -> World -> Bool
isDebut boon w =
    case boon of
        M.ToolCard (M.Evolve _) ->
            True

        M.TrapCard M.MoreTraps ->
            w.owned.cage + w.owned.continuous == 0

        M.TrapCard M.Conversion ->
            w.owned.continuous == 0

        M.EventCard M.DerbyNow ->
            True

        _ ->
            False


{-| 今出せるカード（その時点で意味のあるものだけ）
-}
eligibleBoons : World -> List M.Boon
eligibleBoons w =
    let
        has method =
            M.unlocked (totalCaught w) method

        -- 罠を持っていないうちは、罠の改良や改造は意味がない
        hasTraps =
            w.owned.cage + w.owned.continuous > 0

        onlyIf cond boon =
            if cond then
                [ boon ]

            else
                []

        g =
            w.gatherer

        toolCards =
            List.concat
                [ onlyIf (g.hand == M.Bare && g.level >= M.netAfterLevel) (M.Evolve M.ToDipNet)
                , onlyIf (has (Catch Spade) && not g.spade) (M.Evolve M.AddSpade)
                , onlyIf (g.level < M.toolMaxLevel) M.Sharpen
                ]

        trapCards =
            List.concat
                [ onlyIf (has (SetTrap CageTrap) && w.owned.cage + w.owned.continuous < M.maxTraps) M.MoreTraps
                , onlyIf (has (SetTrap ContinuousTrap) && conversionTarget w /= Nothing) M.Conversion
                , if hasTraps then
                    M.allUpgrades
                        |> List.filter (\u -> M.upgradeLevel u w.gear < M.upgradeMax)
                        |> List.map M.GearUp

                  else
                    []
                ]

        crowded =
            case currentPhase w of
                HighDensity ->
                    True

                Declining ->
                    True

                _ ->
                    False

        -- 観察会は、巡回が回りきれない（1周に `patrolShort` 日より長くかかる）ときだけ出る。
        -- 協力者は釣り大会やよい知らせでも増えるので、回りきれているときに増やしても池は変わらない
        patrolShort =
            loopDays w |> Maybe.map (\d -> d > patrolLimit) |> Maybe.withDefault False

        crewCards =
            onlyIf (w.crew.volunteers < M.maxVolunteers && patrolShort) M.CrewCard

        eventCards =
            List.concat
                [ -- 釣り大会が効くのはザリガニが多いうちだけ。低密度になると出ない
                  onlyIf (has Derby && Result.toMaybe (derbyReady w) /= Nothing && crowded) M.DerbyNow
                , onlyIf (w.water == Full) M.CarpStocking
                ]
    in
    List.map M.ToolCard toolCards
        ++ List.map M.TrapCard trapCards
        ++ crewCards
        ++ List.map M.EventCard eventCards


{-| 重みに従って、重ならないように `n` 枚引く
-}
drawBoons : Int -> List M.Boon -> Random.Generator (List M.Boon)
drawBoons n pool =
    case pool of
        first :: rest ->
            if n <= 0 then
                Random.constant []

            else
                Random.weighted ( M.boonWeight first, first ) (List.map (\b -> ( M.boonWeight b, b )) rest)
                    |> Random.andThen
                        (\b -> drawBoons (n - 1) (List.filter ((/=) b) pool) |> Random.map ((::) b))

        [] ->
            Random.constant []


{-| 選んだカードの効果
-}
grant : M.Boon -> World -> ( World, List Story )
grant boon w =
    case boon of
        M.ToolCard toolCard ->
            let
                w2 =
                    grantTool toolCard w

                -- 手づかみが育って、たも網に持ちかえられるようになった
                netReady =
                    w2.gatherer.hand == M.Bare && w.gatherer.level < M.netAfterLevel && w2.gatherer.level >= M.netAfterLevel
            in
            ( w2, when netReady (MethodUnlocked (Catch DipNet)) )

        M.TrapCard trapCard ->
            ( grantTrap trapCard w, [] )

        M.CrewCard ->
            let
                crew =
                    w.crew
            in
            ( { w | crew = { crew | volunteers = min M.maxVolunteers (crew.volunteers + M.crewPerCard) } }, [] )

        M.EventCard event ->
            grantEvent event w

        M.Rest ->
            ( w, [] )


grantTool : M.ToolBoon -> World -> World
grantTool card w =
    let
        g =
            w.gatherer

        up lv =
            min M.toolMaxLevel (lv + 1)
    in
    case card of
        M.Evolve M.ToDipNet ->
            { w | gatherer = { g | hand = M.Net } }

        M.Evolve M.AddSpade ->
            { w | gatherer = { g | spade = True } }

        M.Sharpen ->
            { w | gatherer = { g | level = up g.level } }


grantTrap : M.TrapBoon -> World -> World
grantTrap card w =
    case card of
        M.MoreTraps ->
            let
                owned =
                    w.owned

                room =
                    M.maxTraps - owned.cage - owned.continuous
            in
            { w | owned = { owned | cage = owned.cage + clamp 0 M.trapsPerBoon room } }
                |> placeSpares

        M.Conversion ->
            case conversionTarget w of
                Just ( i, trap ) ->
                    let
                        owned =
                            w.owned
                    in
                    { w
                        | traps = WaterDict.insert i (Trap.upgrade trap) w.traps
                        , owned = { owned | cage = owned.cage - 1, continuous = owned.continuous + 1 }
                    }

                Nothing ->
                    w

        M.GearUp u ->
            let
                gear =
                    M.raise u w.gear
            in
            { w | gear = gear, traps = WaterDict.map (Trap.regear gear) w.traps }


grantEvent : M.Event -> World -> ( World, List Story )
grantEvent event w =
    case event of
        M.DerbyNow ->
            derbyReady w
                |> Result.map fishingDerby
                |> Result.withDefault ( w, [] )

        M.CarpStocking ->
            ( { w | carp = w.carp + 3 }, [ CarpReleased ] )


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
            not (WaterDict.member c w.traps) && Pond.footing dd (Pond.waterTile c) /= Exposed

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


{-| 操作が今できないなら、その理由（押せないボタンに理由を出すのに使う）
-}
refusal : Command -> World -> Maybe Refusal
refusal cmd w =
    case apply cmd w of
        Ok _ ->
            Nothing

        Err r ->
            Just r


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

                        else if spare ContinuousTrap then
                            -- 改造した罠が手元にあれば、そちらを先に置く
                            place ContinuousTrap

                        else if spare CageTrap then
                            place CageTrap

                        else
                            Err (NoSpareTrap CageTrap)
                    )

        ChooseBoon index ->
            case w.offer |> Maybe.andThen (List.drop index >> List.head) of
                Just boon ->
                    Ok (grant boon { w | offer = Nothing, claimed = w.claimed + 1 })

                Nothing ->
                    Err NoOffer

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

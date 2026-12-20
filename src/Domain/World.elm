module Domain.World exposing
    ( Catches
    , Patch
    , Snapshot
    , World
    , apply
    , crayfishTotals
    , crayfishDensity
    , currentPhase
    , drawdownNow
    , goals
    , init
    , patchAt
    , wariness
    , transparency
    , plantCover
    , step
    , totalCaught
    , waterTemperature
    )

{-| ため池全体の状態と、1日ごとの更新。

    step : World -> ( World, List Story )

    apply : Command -> World -> Result Refusal ( World, List Story )

生態系（ザリガニ・水草・在来種・コイ）と、人の活動（道具・罠・水管理・協力者）を
ひとつの不変データとして持ち、純粋関数で更新する。

-}

import Array exposing (Array)
import Dict exposing (Dict)
import Domain.Calendar as Calendar exposing (Date)
import Domain.Crayfish as Crayfish exposing (Crayfish)
import Domain.Management as M exposing (Command(..), Crew, Gear(..), Refusal(..), TrapKind(..), WaterRegime(..))
import Domain.Natives as Natives exposing (Native(..), Natives)
import Domain.Pond as Pond exposing (Footing(..), Shore(..), Tile)
import Domain.Progress as Progress exposing (Phase(..))
import Domain.Story as Story exposing (Story(..))
import Random


type alias Patch =
    { plant : Float
    , crayfish : Crayfish
    }


type alias Catches =
    { hands : Float
    , net : Float
    , seine : Float
    , fishing : Float
    , traps : Float
    , kaibori : Float
    }


type alias Snapshot =
    { day : Int
    , adults : Float
    , juveniles : Float
    , plantCover : Float
    , natives : Natives
    , carp : Int
    , cpue : Maybe Float
    , transparency : Float
    }


type alias World =
    { date : Date
    , patches : Array Patch
    , natives : Natives
    , carp : Int
    , water : WaterRegime
    , traps : Dict Int TrapKind
    , crew : Crew
    , caught : Catches
    , trapWeek : { catch : Float, trapDays : Float }
    , cpue : Maybe Float
    , history : List Snapshot
    , told : List Story
    , seed : Random.Seed
    , initialAdults : Float
    , yearStart : { adults : Float, caught : Float }
    , kaiboriYears : List Int
    , derbyYears : List Int
    , wary : Dict Int Float
    , turbidity : Float
    , settled : Float
    }



-- INIT


noCatch : Catches
noCatch =
    { hands = 0, net = 0, seine = 0, fishing = 0, traps = 0, kaibori = 0 }


totalCaught : World -> Float
totalCaught w =
    let
        c =
            w.caught
    in
    c.hands + c.net + c.seine + c.fishing + c.traps + c.kaibori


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
                Array.map
                    (\t ->
                        if Pond.isWater t then
                            { plant = 0.05 * Pond.plantCeiling t
                            , crayfish = { juveniles = 4, adults = 6, burrowed = 0 }
                            }

                        else
                            { plant = 0, crayfish = Crayfish.empty }
                    )
                    Pond.tiles
            , natives = Natives.initial
            , carp = 0
            , water = Full
            , traps = Dict.empty
            , crew = M.initialCrew
            , caught = noCatch
            , trapWeek = { catch = 0, trapDays = 0 }
            , cpue = Nothing
            , history = []
            , told = []
            , seed = Random.initialSeed seedValue
            , initialAdults = 1
            , yearStart = { adults = 0, caught = 0 }
            , kaiboriYears = []
            , derbyYears = []
            , wary = Dict.empty
            , turbidity = 0.5
            , settled = 0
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
        , yearStart = { adults = adults, caught = 0 }
        , told = [ Welcome ]
    }
        |> recordSnapshot



-- QUERIES


patchAt : Int -> World -> Maybe Patch
patchAt i w =
    Array.get i w.patches


drawdownNow : World -> Float
drawdownNow w =
    M.drawdown w.water


waterTemperature : World -> Float
waterTemperature w =
    Calendar.waterTemperature w.date


crayfishTotals : World -> { juveniles : Float, adults : Float, active : Float, burrowed : Float, total : Float }
crayfishTotals w =
    let
        sum =
            Array.foldl (\p acc -> Crayfish.add p.crayfish acc) Crayfish.empty w.patches
    in
    { juveniles = sum.juveniles
    , adults = Crayfish.adultsTotal sum
    , active = sum.adults
    , burrowed = sum.burrowed
    , total = Crayfish.total sum
    }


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
    let
        ( sum, n ) =
            List.foldl
                (\i ( s, c ) ->
                    case Array.get i w.patches of
                        Just p ->
                            ( s + p.plant, c + 1 )

                        Nothing ->
                            ( s, c )
                )
                ( 0, 0 )
                Pond.waterIndices
    in
    if n == 0 then
        0

    else
        sum / n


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
            stepEcology world

        w2 =
            weekly { w1 | crew = M.recharge w1.crew, wary = calmDown w1.wary }
    in
    narrate before w2 ecoStories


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

        ( water, waterStories, waterEvent ) =
            advanceWater world.water

        dd =
            M.drawdown water

        draining =
            case water of
                Draining _ ->
                    True

                Dry _ ->
                    True

                _ ->
                    False

        pondAdults =
            (crayfishTotals world).adults

        mate =
            Crayfish.mateChance pondAdults

        habitatOf : Tile -> Patch -> Crayfish.Habitat
        habitatOf t p =
            { temperature = temperature
            , activity = act
            , dayOfYear = doy
            , footing = Pond.footing dd t
            , shore = t.shore
            , plant = p.plant
            , carp = toFloat world.carp / 2
            , mateChance = mate
            , draining = draining
            }

        -- 1. 巣穴への出入り
        burrowed =
            mapWater (\t p -> { p | crayfish = Crayfish.burrow (habitatOf t p) p.crayfish }) world.patches

        -- 2. 移動（好みの場所・罠の餌に引き寄せられる）
        moved =
            move act dd world.traps burrowed

        -- 3. 罠
        ( trapped, trapCatch ) =
            runTraps act dd world.traps moved

        -- 4. 池干しの一斉捕獲など
        w0 =
            { world | date = date, water = water, patches = trapped }

        ( afterEvent, eventStories ) =
            case waterEvent of
                Just DryReached ->
                    kaiboriHarvest w0

                Just RefillComplete ->
                    ( { w0 | patches = mapWater sprout w0.patches, settled = 1 }, [ SeedBankSprouts ] )

                Nothing ->
                    ( w0, [] )

        -- 5. 出生・成長・死亡、水草
        grown =
            mapWater
                (\t p ->
                    let
                        h =
                            habitatOf t p

                        ( c, _ ) =
                            Crayfish.demography h p.crayfish
                    in
                    { plant = growPlant temperature act (toFloat afterEvent.carp) world.turbidity t h.footing p
                    , crayfish = c
                    }
                )
                afterEvent.patches

        w3 =
            murkiness act { afterEvent | patches = grown }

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
                Array.map (\p -> { p | crayfish = Crayfish.empty }) w3.patches

            else
                w3.patches

        caught =
            w3.caught
    in
    ( { w3
        | natives = natives
        , seed = seed
        , patches = patches
        , caught = { caught | traps = caught.traps + trapCatch }
        , trapWeek =
            { catch = w3.trapWeek.catch + trapCatch
            , trapDays = w3.trapWeek.trapDays + toFloat (activeTrapCount dd world.traps)
            }
      }
    , waterStories ++ eventStories ++ List.map NativeReturned arrived
    )


mapWater : (Tile -> Patch -> Patch) -> Array Patch -> Array Patch
mapWater f patches =
    Array.indexedMap
        (\i p ->
            case Pond.tile i of
                Just t ->
                    if Pond.isWater t then
                        f t p

                    else
                        p

                Nothing ->
                    p
        )
        patches



-- WATER MANAGEMENT


type WaterEvent
    = DryReached
    | RefillComplete


advanceWater : WaterRegime -> ( WaterRegime, List Story, Maybe WaterEvent )
advanceWater regime =
    case regime of
        Full ->
            ( Full, [], Nothing )

        Draining d ->
            if d + 1 >= 10 then
                ( Dry 0, [], Just DryReached )

            else
                ( Draining (d + 1), [], Nothing )

        Dry d ->
            if d + 1 >= 21 then
                ( Refilling 0, [], Nothing )

            else
                ( Dry (d + 1), [], Nothing )

        Refilling d ->
            if d + 1 >= 25 then
                ( Full, [], Just RefillComplete )

            else
                ( Refilling (d + 1), [], Nothing )


{-| 水が抜けきった日：地域総出で水たまりと池底を捜索する
-}
kaiboriHarvest : World -> ( World, List Story )
kaiboriHarvest w =
    let
        dd =
            M.drawdown w.water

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

                        caughtHere =
                            (c.adults + c.juveniles) * eff
                    in
                    ( { p | crayfish = { c | adults = c.adults * (1 - eff), juveniles = c.juveniles * (1 - eff) } }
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

        caught =
            w.caught

        w_ =
            { w
                | patches = patches
                , natives = natives
                , carp = 0
                , caught = { caught | kaibori = caught.kaibori + harvested }
            }

        hidden =
            (crayfishTotals w_).total
    in
    ( w_
    , [ KaiboriHarvest { caught = round harvested, hidden = round hidden, carp = w.carp }
      , VolunteersJoined 2 "かいぼりは地域のお祭りのような一大イベントになりました。"
      ]
    )


mapWaterWithCatch : (Tile -> Patch -> ( Patch, Float )) -> Array Patch -> ( Array Patch, Float )
mapWaterWithCatch f patches =
    let
        pairs =
            Array.indexedMap
                (\i p ->
                    case Pond.tile i of
                        Just t ->
                            if Pond.isWater t then
                                f t p

                            else
                                ( p, 0 )

                        Nothing ->
                            ( p, 0 )
                )
                patches
    in
    ( Array.map Tuple.first pairs
    , Array.foldl (\( _, c ) s -> s + c) 0 pairs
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


growPlant : Float -> Float -> Float -> Float -> Tile -> Footing -> Patch -> Float
growPlant temperature act carp turbidity t foot p =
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
            0.006 * act * (c.adults + 0.25 * c.juveniles) * v / (v + 0.05)

        carpDamage =
            0.0012 * carp * act * v
    in
    case foot of
        Exposed ->
            max 0 (v - 0.01 * v)

        Submerged _ ->
            let
                growth =
                    light turbidity foot * (0.035 * warmth * v * (1 - v / ceiling) + 0.0006 * warmth * ceiling)

                dieBack =
                    if temperature < 10 then
                        0.003 * v

                    else
                        0
            in
            clamp 0 ceiling (v + growth - grazing - carpDamage - dieBack)



{-| 水底に届く光（0〜1）。濁っているほど、深いほど暗い
-}
light : Float -> Footing -> Float
light turbidity foot =
    case foot of
        Submerged d ->
            clamp 0.05 1 (1 - turbidity * (0.4 + 0.9 * d))

        Exposed ->
            1



-- WATER CLARITY


{-| 濁りを1日分進める。
ザリガニが泥をかき回し、コイが底を掘り返すと濁る。水草は泥を押さえ、栄養を取り込んで水を澄ませる。
かいぼりで底泥を干すと、泥が締まって数年は濁りにくくなる（徐々に元に戻る）
-}
murkiness : Float -> World -> World
murkiness act w =
    let
        t =
            crayfishTotals w

        density =
            (t.active + 0.3 * t.juveniles) / toFloat Pond.waterTileCount

        carp =
            toFloat w.carp

        target =
            case w.water of
                Draining _ ->
                    0.9

                Dry _ ->
                    w.turbidity

                Refilling _ ->
                    0.7

                Full ->
                    clamp 0.05
                        1
                        (0.35 * (1 - 0.6 * w.settled)
                            + 0.6 * act * density / (density + 4)
                            + 0.35 * carp / (carp + 3)
                            - 0.55 * plantCover w
                        )
    in
    { w
        | turbidity = w.turbidity + 0.04 * (target - w.turbidity)
        , settled = max 0 (w.settled - 1 / (3 * 365))
    }


{-| 透明度（cm）。池のいちばん深い所は約150cm
-}
transparency : World -> Float
transparency w =
    15 + 135 * (1 - w.turbidity) ^ 1.5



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


move : Float -> Float -> Dict Int TrapKind -> Array Patch -> Array Patch
move act dd traps patches =
    let
        weights =
            Array.indexedMap
                (\i p ->
                    case Pond.tile i of
                        Just t ->
                            if Pond.isWater t then
                                case Pond.footing dd t of
                                    Exposed ->
                                        0

                                    Submerged depth ->
                                        zonePreference depth
                                            * (1 + 1.5 * p.plant)
                                            * shoreBonus t.shore
                                            * (case Dict.get i traps of
                                                Just kind ->
                                                    (trapSpec kind).attraction act

                                                Nothing ->
                                                    1
                                              )

                            else
                                0

                        Nothing ->
                            0
                )
                patches

        weightOf i =
            Array.get i weights |> Maybe.withDefault 0

        neighborWeight =
            Array.initialize (Array.length patches)
                (\j -> List.sum (List.map weightOf (Pond.neighbors j)))

        exposedAt i =
            weightOf i == 0

        fraction base j =
            if exposedAt j then
                0.9

            else
                base * act

        diffuse base field =
            Array.initialize (Array.length patches)
                (\i ->
                    let
                        here =
                            Array.get i field |> Maybe.withDefault 0

                        wSum =
                            Array.get i neighborWeight |> Maybe.withDefault 0

                        out =
                            if wSum > 0 then
                                fraction base i * here

                            else
                                0

                        inflow =
                            Pond.neighbors i
                                |> List.map
                                    (\j ->
                                        let
                                            wj =
                                                Array.get j neighborWeight |> Maybe.withDefault 0
                                        in
                                        if wj > 0 then
                                            fraction base j * (Array.get j field |> Maybe.withDefault 0) * weightOf i / wj

                                        else
                                            0
                                    )
                                |> List.sum
                    in
                    here - out + inflow
                )

        adults =
            diffuse 0.6 (Array.map (.crayfish >> .adults) patches)

        juveniles =
            diffuse 0.2 (Array.map (.crayfish >> .juveniles) patches)
    in
    Array.indexedMap
        (\i p ->
            let
                c =
                    p.crayfish
            in
            { p
                | crayfish =
                    { c
                        | adults = Array.get i adults |> Maybe.withDefault c.adults
                        , juveniles = Array.get i juveniles |> Maybe.withDefault c.juveniles
                    }
            }
        )
        patches



-- TRAPS


type alias TrapSpec =
    { adultQ : Float
    , juvenileQ : Float
    , adultCap : Float
    , juvenileCap : Float
    , deterredByAdults : Bool
    , attraction : Float -> Float -- 活性 → 周囲から引き寄せる強さ（移動の重み）
    , readiness : Float -> Float -- 活性 → 入りやすさ
    , shoreBonus : Float -- 岸辺のマスに置いたときの効率の倍率
    }


{-| 罠の捕獲特性。

  - かご罠：餌で誘う。大型個体に偏り、中に大きな個体がいると小さな個体が入らなくなる
    （農林水産省・自治体の防除手引き）。
  - 入口ネット付きアナゴカゴ：入口のネットで大型個体を締め出す（同手引き）。
  - 人工巣穴トラップ：餌を使わず、隠れ家として入った個体を捕る。太さの違う筒で
    大小の個体を集められ、サイズの偏りが小さい（応用生態工学 18(2) ほか）。

-}
trapSpec : TrapKind -> TrapSpec
trapSpec kind =
    let
        baited act =
            1 + 2.5 * act
    in
    case kind of
        CageTrap ->
            { adultQ = 0.6, juvenileQ = 0.04, adultCap = 20, juvenileCap = 10, deterredByAdults = True, attraction = baited, readiness = identity, shoreBonus = 1 }

        NettedAnagoTrap ->
            { adultQ = 0.1, juvenileQ = 0.45, adultCap = 3, juvenileCap = 40, deterredByAdults = False, attraction = baited, readiness = identity, shoreBonus = 1 }

        ArtificialBurrow ->
            { adultQ = 0.2, juvenileQ = 0.2, adultCap = 8, juvenileCap = 15, deterredByAdults = False, attraction = \_ -> 1.5, readiness = \act -> 0.4 + 0.6 * act, shoreBonus = 1.5 }


activeTrapCount : Float -> Dict Int TrapKind -> Int
activeTrapCount dd traps =
    traps
        |> Dict.keys
        |> List.filter
            (\i ->
                case Pond.tile i of
                    Just t ->
                        Pond.footing dd t /= Exposed

                    Nothing ->
                        False
            )
        |> List.length


runTraps : Float -> Float -> Dict Int TrapKind -> Array Patch -> ( Array Patch, Float )
runTraps act dd traps patches =
    Dict.foldl
        (\i kind ( ps, total ) ->
            case ( Pond.tile i, Array.get i ps ) of
                ( Just t, Just p ) ->
                    if Pond.footing dd t == Exposed then
                        ( ps, total )

                    else
                        let
                            spec =
                                trapSpec kind

                            c =
                                p.crayfish

                            k =
                                spec.readiness act
                                    * (if t.shore /= Offshore then
                                        spec.shoreBonus

                                       else
                                        1
                                      )

                            ca =
                                min spec.adultCap (c.adults * (1 - e ^ (-spec.adultQ * k)))

                            deterrence =
                                if spec.deterredByAdults then
                                    e ^ (-ca / 3)

                                else
                                    1

                            cj =
                                min spec.juvenileCap (c.juveniles * (1 - e ^ (-spec.juvenileQ * k)) * deterrence)
                        in
                        ( Array.set i { p | crayfish = { c | adults = c.adults - ca, juveniles = c.juveniles - cj } } ps
                        , total + ca + cj
                        )

                _ ->
                    ( ps, total )
        )
        ( patches, 0 )
        traps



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
        t =
            crayfishTotals w
    in
    { w
        | history =
            { day = Calendar.daysElapsed w.date
            , adults = t.adults
            , juveniles = t.juveniles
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
            case s of
                NativeLost _ ->
                    True

                NativeReturned _ ->
                    True

                VolunteersJoined _ _ ->
                    True

                KaiboriHarvest _ ->
                    True

                SeedBankSprouts ->
                    True

                YearEnded _ ->
                    True

                _ ->
                    False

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
    M.allGear
        |> List.filter (\g -> not (M.unlocked before g) && M.unlocked after g)
        |> List.map GearUnlocked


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
            { w | crew = { crew | volunteers = min 16 (crew.volunteers + n) } }

        YearEnded _ ->
            let
                t =
                    crayfishTotals w
            in
            { w | yearStart = { adults = t.adults, caught = totalCaught w } }

        _ ->
            w


yearReview : World -> List Story
yearReview w =
    let
        d =
            Calendar.daysElapsed w.date
    in
    if d > 0 && modBy 365 d == 0 then
        [ YearEnded
            { year = d // 365
            , adultsBefore = round w.yearStart.adults
            , adultsAfter = round (crayfishTotals w).adults
            , caught = round (totalCaught w - w.yearStart.caught)
            , plantCover = round (plantCover w * 100)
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
        |> Result.map (\( w_, stories ) -> narrateCommand before w_ stories)


narrateCommand : Observation -> World -> List Story -> ( World, List Story )
narrateCommand before w stories =
    let
        unlocks =
            unlockStories before.caught (totalCaught w)
                |> List.filter (\s -> not (List.member s w.told))

        all =
            stories ++ unlocks
    in
    ( List.foldl applyStory { w | told = w.told ++ unlocks ++ List.filter (\s -> s == CarpReleased) stories } all
    , all
    )


requireUnlocked : Gear -> World -> Result Refusal ()
requireUnlocked gear w =
    if M.unlocked (totalCaught w) gear then
        Ok ()

    else
        Err (Locked gear)


{-| 道具のチャージを1回分使う（チャージ制でない道具はそのまま）
-}
withCharge : Gear -> World -> Result Refusal World
withCharge gear w =
    M.useCharge gear w.crew
        |> Result.map (\crew -> { w | crew = crew })


applyCommand : Command -> World -> Result Refusal ( World, List Story )
applyCommand cmd w =
    case cmd of
        CatchAt gear i ->
            requireUnlocked gear w
                |> Result.andThen (\_ -> withCharge gear w)
                |> Result.andThen (catchAround gear i)
                |> Result.map (\w_ -> ( w_, [] ))

        PlaceTrap kind i ->
            let
                gear =
                    case kind of
                        CageTrap ->
                            CageTraps

                        NettedAnagoTrap ->
                            NettedAnagoTraps

                        ArtificialBurrow ->
                            BurrowTraps
            in
            requireUnlocked gear w
                |> Result.andThen
                    (\_ ->
                        case Pond.tile i of
                            Nothing ->
                                Err NotWater

                            Just t ->
                                if not (Pond.isWater t) then
                                    Err NotWater

                                else if Pond.footing (drawdownNow w) t == Exposed then
                                    Err NotSubmerged

                                else if not (Dict.member i w.traps) && Dict.size w.traps >= M.trapLimit w.crew then
                                    Err (TrapLimitReached (M.trapLimit w.crew))

                                else
                                    Ok ( { w | traps = Dict.insert i kind w.traps }, [] )
                    )

        RemoveTrap i ->
            Ok ( { w | traps = Dict.remove i w.traps }, [] )

        HoldFishingDerby ->
            requireUnlocked FishingDerby w
                |> Result.andThen (\_ -> requireWaterFull w)
                |> Result.andThen
                    (\_ ->
                        if Crayfish.activity (waterTemperature w) < 0.3 then
                            Err (OutOfSeason "水温が低く、ザリガニが釣れない季節です（春〜秋に開催しましょう）")

                        else
                            Ok ()
                    )
                |> Result.andThen (\_ -> withCharge FishingDerby w)
                |> Result.map fishingDerby

        StartKaibori ->
            requireUnlocked Drawdown w
                |> Result.andThen (\_ -> requireWaterFull w)
                |> Result.andThen
                    (\_ ->
                        if M.kaiboriSeason w.date then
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
                        ( { w | water = Draining 0, kaiboriYears = Calendar.gameYear w.date :: w.kaiboriYears }
                        , [ KaiboriStarted ]
                        )
                    )

        ReleaseCarp ->
            requireWaterFull w
                |> Result.map (\_ -> ( { w | carp = w.carp + 3 }, [ CarpReleased ] ))


requireWaterFull : World -> Result Refusal ()
requireWaterFull w =
    if w.water == Full then
        Ok ()

    else
        Err WaterBusy


{-| 手づかみ・網の捕獲効率（成体・稚ザリ別）。
目の細かい曳き網は稚ザリをよく捕るが、大きな個体は逃げやすい
（曳き網は罠の約8倍の効率で当歳個体を捕獲：KMAE 2020）。
-}
catchEfficiency : Gear -> Footing -> { adult : Float, juvenile : Float }
catchEfficiency gear foot =
    let
        both x =
            { adult = x, juvenile = x }
    in
    case ( gear, foot ) of
        ( Hands, Exposed ) ->
            { adult = 0.6, juvenile = 0.4 }

        ( Hands, Submerged d ) ->
            if d < 0.4 then
                { adult = 0.35, juvenile = 0.2 }

            else
                both 0

        ( DipNet, Exposed ) ->
            both 0.7

        ( DipNet, Submerged d ) ->
            if d < 0.5 then
                both 0.5

            else if d < 1.0 then
                both 0.25

            else
                both 0.06

        ( Seine, Submerged d ) ->
            if d < 1.0 then
                { adult = 0.06, juvenile = 0.3 }

            else
                { adult = 0.02, juvenile = 0.1 }

        _ ->
            both 0


{-| クリックしたマスの周囲（道具ごとの範囲）で捕獲する
-}
catchAround : Gear -> Int -> World -> Result Refusal World
catchAround gear center w =
    case Pond.tile center of
        Nothing ->
            Err NotWater

        Just ct ->
            let
                dd =
                    drawdownNow w

                act =
                    Crayfish.activity (waterTemperature w)

                area =
                    M.catchOffsets gear
                        |> List.map (\( dx, dy ) -> ( ct.x + dx, ct.y + dy ))
                        |> List.filterMap
                            (\( x, y ) ->
                                if x < 0 || y < 0 || x >= Pond.cols || y >= Pond.rows then
                                    Nothing

                                else
                                    Pond.tile (y * Pond.cols + x)
                            )
                        |> List.filter Pond.isWater

                effs =
                    List.map (\t -> ( t, catchEfficiency gear (Pond.footing dd t) )) area

            in
            if not (Pond.isWater ct) then
                Err NotWater

            else if List.all (\( _, e ) -> e.adult <= 0 && e.juvenile <= 0) effs then
                Err OutOfReach

            else
                let
                    ( patches, got ) =
                        List.foldl
                            (\( t, eff ) ( ps, total ) ->
                                case Array.get t.index ps of
                                    Just p ->
                                        let
                                            c =
                                                p.crayfish

                                            snag =
                                                case gear of
                                                    Seine ->
                                                        1 - 0.6 * p.plant

                                                    _ ->
                                                        1 - 0.5 * p.plant

                                            k =
                                                snag * (0.5 + 0.5 * act)

                                            ( ca, cj ) =
                                                case handlingCap gear of
                                                    Just cap ->
                                                        let
                                                            xa =
                                                                c.adults * eff.adult * k

                                                            xj =
                                                                c.juveniles * eff.juvenile * k

                                                            x =
                                                                xa + xj

                                                            got_ =
                                                                if x <= 0 then
                                                                    0

                                                                else
                                                                    -- 警戒は上限の後にかける（多いマスでも2回目から確実に減る）
                                                                    cap * x / (cap + x) * wariness t.index w
                                                        in
                                                        if x <= 0 then
                                                            ( 0, 0 )

                                                        else
                                                            ( got_ * xa / x, got_ * xj / x )

                                                    Nothing ->
                                                        ( c.adults * eff.adult * k, c.juveniles * eff.juvenile * k )
                                        in
                                        ( Array.set t.index { p | crayfish = { c | adults = c.adults - ca, juveniles = c.juveniles - cj } } ps
                                        , total + ca + cj
                                        )

                                    Nothing ->
                                        ( ps, total )
                            )
                            ( w.patches, 0 )
                            effs

                    caught =
                        w.caught

                    caught_ =
                        case gear of
                            Hands ->
                                { caught | hands = caught.hands + got }

                            Seine ->
                                { caught | seine = caught.seine + got }

                            _ ->
                                { caught | net = caught.net + got }
                in
                Ok { w | patches = patches, caught = caught_, wary = List.foldl (\( t, _ ) acc -> Dict.update t.index (\v -> Just (Maybe.withDefault 0 v + 1)) acc) w.wary effs }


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

                            ca =
                                c.adults * 0.3 * act
                        in
                        ( { p | crayfish = { c | adults = c.adults - ca } }, ca )

                    else
                        ( p, 0 )
                )
                w.patches

        caught =
            w.caught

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
        , caught = { caught | fishing = caught.fishing + got }
        , derbyYears = year :: w.derbyYears
      }
    , joined
    )


{-| 手づかみ・たも網は「見つけた個体を1匹ずつ捕る」ので、1回に捕れる数に上限がある
（飽和型の捕獲。低密度でも1匹あたりの捕れやすさは落ちない）
-}
handlingCap : Gear -> Maybe Float
handlingCap gear =
    case gear of
        Hands ->
            Just 3

        DipNet ->
            Just 4

        _ ->
            Nothing


{-| そのマスのザリガニの捕れやすさ（警戒）。探すたびに半分になり、1日ごとに警戒が1/4まで薄れる
-}
wariness : Int -> World -> Float
wariness i w =
    0.5 ^ Maybe.withDefault 0 (Dict.get i w.wary)


{-| 1日たつと警戒が1/4まで薄れる（2〜3日でほぼ元通り）
-}
calmDown : Dict Int Float -> Dict Int Float
calmDown =
    Dict.map (\_ v -> v * 0.25) >> Dict.filter (\_ v -> v > 0.05)

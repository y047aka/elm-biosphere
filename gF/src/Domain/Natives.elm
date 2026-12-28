module Domain.Natives exposing
    ( Group(..)
    , Mobility(..)
    , Native(..)
    , Natives
    , Pressure
    , all
    , get
    , group
    , initial
    , thriving
    , label
    , mobility
    , note
    , set
    , step
    , target
    )

{-| ため池の在来生物（池全体の個体数で扱う）。

各種は「水草への依存度」「ザリガニからの捕食圧」「コイからの捕食圧」
「隠れ場所（低密度で捕食を免れやすい度合い）」「移動性」の組み合わせで特徴づける。
ザリガニは魚の卵や稚魚、水生昆虫、ヤゴ、貝を食べ、さらに水草を切断して
隠れ場所や産卵場所を奪う（間接効果）。

-}

import Random


type Native
    = Medaka
    | Funa
    | Loach
    | DivingBeetle
    | WaterScorpion
    | Dragonfly
    | Snail


type Group
    = Fish
    | Insect
    | Mollusc


{-| 池がなくなったり絶滅したりした後に戻ってこられるか
-}
type Mobility
    = Swimmer -- 魚：一度いなくなると自力では戻れない
    | Flier -- 水生昆虫・トンボ：周辺の池から飛来できる
    | Crawler -- 貝


all : List Native
all =
    [ Medaka, Funa, Loach, DivingBeetle, WaterScorpion, Dragonfly, Snail ]


type alias Natives =
    { medaka : Float
    , funa : Float
    , loach : Float
    , divingBeetle : Float
    , waterScorpion : Float
    , dragonfly : Float
    , snail : Float
    }


{-| 始めの数。`room` は、谷池を1としたときの池の広さ（下の `target`・`step` でも同じ）
-}
initial : Float -> Natives
initial room =
    { medaka = 60 * room
    , funa = 70 * room
    , loach = 40 * room
    , divingBeetle = 0
    , waterScorpion = 6 * room
    , dragonfly = 80 * room
    , snail = 150 * room
    }


{-| 生きものがそろっている池の数。回復の目安の1.3倍（倍率は仮定）
-}
thriving : Float -> Natives
thriving room =
    List.foldl (\n -> set n (1.3 * target room n)) (initial room) all


get : Native -> Natives -> Float
get n ns =
    case n of
        Medaka ->
            ns.medaka

        Funa ->
            ns.funa

        Loach ->
            ns.loach

        DivingBeetle ->
            ns.divingBeetle

        WaterScorpion ->
            ns.waterScorpion

        Dragonfly ->
            ns.dragonfly

        Snail ->
            ns.snail


set : Native -> Float -> Natives -> Natives
set n v ns =
    case n of
        Medaka ->
            { ns | medaka = v }

        Funa ->
            { ns | funa = v }

        Loach ->
            { ns | loach = v }

        DivingBeetle ->
            { ns | divingBeetle = v }

        WaterScorpion ->
            { ns | waterScorpion = v }

        Dragonfly ->
            { ns | dragonfly = v }

        Snail ->
            { ns | snail = v }


label : Native -> String
label n =
    case n of
        Medaka ->
            "メダカ"

        Funa ->
            "フナ"

        Loach ->
            "ドジョウ"

        DivingBeetle ->
            "ゲンゴロウ"

        WaterScorpion ->
            "ミズカマキリ"

        Dragonfly ->
            "トンボ(ヤゴ)"

        Snail ->
            "マルタニシ"


note : Native -> String
note n =
    case n of
        Medaka ->
            "水草に卵を産みつける。ザリガニに卵や稚魚を食べられ、水草が消えると産卵できない。"

        Funa ->
            "一度にたくさんの卵を産み、条件がよければ一気に増える。成魚は大きくザリガニに食べられないが、卵や稚魚は食べられる。春の産卵には水草が必要。"

        Loach ->
            "泥の中に潜る底生魚。底を歩き回るザリガニと生活場所が重なる。"

        DivingBeetle ->
            "絶滅が心配される水生昆虫。幼虫も成虫もザリガニに食べられやすく、産卵には水草の茎が必要。周辺の池から飛んで戻ってくることがある。"

        WaterScorpion ->
            "水草につかまって獲物を待つ水生カメムシ。水草が消えると暮らせない。"

        Dragonfly ->
            "ヤゴは底を歩くものほどザリガニに食べられやすい。ザリガニが減ると真っ先に回復する指標生物。"

        Snail ->
            "ザリガニにもコイにも食べられる。"


group : Native -> Group
group n =
    case n of
        Medaka ->
            Fish

        Funa ->
            Fish

        Loach ->
            Fish

        DivingBeetle ->
            Insect

        WaterScorpion ->
            Insect

        Dragonfly ->
            Insect

        Snail ->
            Mollusc


mobility : Native -> Mobility
mobility n =
    case group n of
        Fish ->
            Swimmer

        Insect ->
            Flier

        Mollusc ->
            Crawler


{-| 生態系回復の目安とする個体数
-}
target : Float -> Native -> Float
target room n =
    let
        inValleyPond =
            case n of
                Medaka ->
                    300

                Funa ->
                    150

                Loach ->
                    150

                DivingBeetle ->
                    6

                WaterScorpion ->
                    20

                Dragonfly ->
                    1000

                Snail ->
                    600
    in
    toFloat (ceiling (inValleyPond * room))


{-| ザリガニがどの成長段階を食べるか。

  - `Eaten c`：成体も含めて食べられる。c はザリガニ1匹/マスあたりの捕食係数。
  - `BroodOnly k`：成体は大きすぎて食べられず、卵と稚魚だけが食べられる。
    繁殖による増加が `e^(-k × 活動度 × 密度)` 倍に抑えられる（加入の阻害）。

-}
type CrayfishThreat
    = Eaten Float
    | BroodOnly Float


type alias Params =
    { growth : Float -- 繁殖期の内的増加率（1日あたり）
    , capacity : Float -- 水草が十分にあるときの環境収容力（谷池の広さで）
    , plantDependence : Float -- 0〜1
    , breeding : ( Int, Int ) -- 繁殖期（通日）
    , byCrayfish : CrayfishThreat
    , byCarp : Float -- コイ1匹あたりの捕食係数
    , refuge : Float -- 低密度での隠れやすさ
    , immigration : Float -- 飛来（1日あたりの期待個体数 or 確率）
    }


params : Native -> Params
params n =
    case n of
        Medaka ->
            { growth = 0.035, capacity = 1500, plantDependence = 0.9, breeding = ( 120, 250 ), byCrayfish = Eaten 0.004, byCarp = 0.002, refuge = 12, immigration = 0 }

        Funa ->
            { growth = 0.05, capacity = 300, plantDependence = 0.5, breeding = ( 100, 170 ), byCrayfish = BroodOnly 0.35, byCarp = 0.0005, refuge = 20, immigration = 0 }

        Loach ->
            { growth = 0.02, capacity = 600, plantDependence = 0.3, breeding = ( 130, 220 ), byCrayfish = Eaten 0.0025, byCarp = 0.002, refuge = 15, immigration = 0 }

        DivingBeetle ->
            { growth = 0.025, capacity = 60, plantDependence = 0.9, breeding = ( 130, 230 ), byCrayfish = Eaten 0.006, byCarp = 0.003, refuge = 3, immigration = 0.034 }

        WaterScorpion ->
            { growth = 0.02, capacity = 150, plantDependence = 0.95, breeding = ( 130, 230 ), byCrayfish = Eaten 0.004, byCarp = 0.002, refuge = 5, immigration = 0.006 }

        Dragonfly ->
            { growth = 0.05, capacity = 3000, plantDependence = 0.5, breeding = ( 120, 270 ), byCrayfish = Eaten 0.006, byCarp = 0.003, refuge = 40, immigration = 1.0 }

        Snail ->
            { growth = 0.02, capacity = 2000, plantDependence = 0.3, breeding = ( 140, 240 ), byCrayfish = Eaten 0.0035, byCarp = 0.006, refuge = 30, immigration = 0 }


{-| 在来種が受ける池全体の環境条件
-}
type alias Pressure =
    { room : Float -- 谷池を1としたときの池の広さ
    , dayOfYear : Int
    , activity : Float
    , crayfishDensity : Float -- 1マスあたりの活動中ザリガニ（稚ザリは0.3換算）
    , carp : Float -- 谷池の広さあたりに直した数
    , plantCover : Float -- 0〜1
    , waterPresent : Bool
    , nearby : Maybe Natives -- 水路でつながる隣の池の在来種（一緒に手入れしているときだけ）
    }


inWindow : ( Int, Int ) -> Int -> Bool
inWindow ( from, to ) doy =
    doy >= from && doy <= to


{-| 1日分の増減。飛来には乱数を使う。
戻り値の `List Native` は、この日に飛来して戻ってきた種。
-}
step : Pressure -> Natives -> Random.Seed -> ( Natives, List Native, Random.Seed )
step p natives seed0 =
    List.foldl
        (\n ( ns, arrived, seed ) ->
            let
                ( v, didArrive, seed_ ) =
                    stepOne p n (get n ns) seed
            in
            ( set n v ns
            , if didArrive then
                n :: arrived

              else
                arrived
            , seed_
            )
        )
        ( natives, [], seed0 )
        all


stepOne : Pressure -> Native -> Float -> Random.Seed -> ( Float, Bool, Random.Seed )
stepOne p n count seed =
    let
        pr =
            params n

        habitat =
            (1 - pr.plantDependence) + pr.plantDependence * min 1 (p.plantCover / 0.35)

        capacity =
            max 1 (pr.capacity * p.room * habitat)

        breeding =
            p.waterPresent && inWindow pr.breeding p.dayOfYear

        crayfishPressure =
            p.crayfishDensity * p.activity

        ( adultRate, broodSurvival ) =
            case pr.byCrayfish of
                Eaten c ->
                    ( c, 1 )

                BroodOnly k ->
                    ( 0, e ^ (-k * crayfishPressure) )

        growth =
            if breeding then
                pr.growth * broodSurvival * count * (1 - count / capacity)

            else
                0

        exposure =
            count * count / (count + pr.refuge * p.room)

        predation =
            (adultRate * p.crayfishDensity + pr.byCarp * p.carp) * p.activity * exposure

        baseline =
            0.0007 * count

        ( immigrants, arrived, seed_ ) =
            if mobility n == Flier && breeding then
                if pr.immigration >= 1 then
                    ( pr.immigration * p.room * habitat, False, seed )

                else
                    -- ゲンゴロウ・ミズカマキリ：水草が戻りザリガニが減った池に、目安の数になるまで、ときどき飛来して居つく（確率は仮定）
                    let
                        ( roll, s ) =
                            Random.step (Random.float 0 1) seed

                        welcoming =
                            habitat > 0.6 && p.crayfishDensity < 1.5

                        -- 隣の池にいれば、そこから飛んでくるので、来やすい（倍率は仮定）
                        chance =
                            if Maybe.withDefault 0 (Maybe.map (get n) p.nearby) >= 2 then
                                8 * pr.immigration

                            else
                                pr.immigration
                    in
                    if welcoming && count < target p.room n && roll < chance then
                        ( 2, count < 1, s )

                    else
                        ( 0, False, s )

            else
                ( 0, False, seed )

        next =
            count + growth - predation - baseline + immigrants
    in
    ( if next < 1 && immigrants <= 0 then
        0

      else
        max 0 next
    , arrived
    , seed_
    )

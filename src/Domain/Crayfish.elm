module Domain.Crayfish exposing
    ( Class(..)
    , Size(..)
    , Stature(..)
    , Place(..)
    , Clutch(..)
    , allClasses
    , sizes
    , isYoung
    , isAdult
    , Census
    , Crayfish
    , empty
    , get
    , set
    , update
    , fromList
    , map
    , map2
    , foldl
    , add
    , sub
    , scale
    , total
    , juveniles
    , adultsTotal
    , active
    , burrowed
    , adultsOf
    , brooding
    , catchRate
    , digRate
    , Bias(..)
    , Habitat
    , activity
    , burrow
    , demography
    , brood
    , broodSize
    , matedShare
    , matingSeasonEnd
    , isBreedingRelease
    , mateChance
    )

{-| アメリカザリガニ（_Procambarus clarkii_）の個体群（1マス分）と、その生態。

各マスで、区分（`Class`）ごとの数を期待値（Float）で持つ、段階構造つきのメタ個体群モデル。
区分は代数型で表し、数は全区分の値を必ず持つ入れ物（`Census`）に入れる。
区分を足すと、区分ごとの場合分け（ラベル・色・捕れやすさなど）の書き漏らしを
コンパイラが見つける。

パラメータの根拠（ゲーム用に単純化している）:

  - 活性と水温: 5〜38℃の広い温度耐性をもつが、10℃前後を下回ると摂餌・移動が
    大きく低下し、巣穴や泥中で冬を越す。20〜30℃で最も活発。
  - 繁殖: 1匹のメスが抱える卵は200〜500個程度（体サイズに依存）。
    メスは巣穴の中で抱卵・保育し、稚ザリはしばらく母親の腹肢につかまって過ごす。
    加入のピークは秋（主）と春（副）の年2回。（Huner 2002; SRAC fact sheet 2403;
    中国の養殖個体群の研究 PeerJ 2019）
  - 成長: 水温に依存し、条件が良ければ数か月で成熟する。
    高密度・高温・短い湛水期間では小さいサイズで成熟する（成熟サイズの可塑性）。
  - 共食い: 大型個体は脱皮直後の個体や稚ザリを捕食する。
    成体が多いほど稚ザリの死亡率が上がる密度依存的な調節として表現した。
    そのため、大きな個体だけを取り除くと稚ザリの生存率が上がる「補償作用」が起こる。
  - 巣穴: 岸辺（特に堤体）に巣穴を掘り、低水温期・水位低下時・抱卵期にこもる。
    水がなくても湿った巣穴の中で長期間生存できる。（Auburn Univ. thesis 2024;
    KMAE 2025 の冬季の水位低下実験）
  - 行動範囲: 平均すると1日に数m〜10m程度だが、時に一晩で100m以上動く。
    夜間に水際でよく活動する。（Anastácio et al. 2015; Sci. Rep. 2025）
  - アリー効果: 個体数が少なくなると交尾相手と出会えないメスが増え、
    繁殖力が落ちる。低密度化が根絶への足がかりになる理由のひとつ。

-}

import Domain.Pond exposing (Footing(..), Shore(..))


-- CLASSES


{-| 個体の区分。1マスにはすべての区分が同時にいるので、マスの中身はこの型ではなく
区分ごとの数を持つ `Census` で表す。
-}
type Class
    = Young Size -- 稚ザリ（未成熟個体）
    | Adult Stature Place -- 成体
    | Brooding Clutch -- 巣穴で抱卵・保育しているメス


{-| 稚ザリの大きさ（体長の目安。区切りはゲーム用の仮定）
-}
type Size
    = Small -- 独り立ち直後〜約2cm
    | Medium -- 約2〜4cm
    | Large -- 約4cm〜成熟前


{-| 稚ザリの大きさ（小さい順）
-}
sizes : List Size
sizes =
    [ Small, Medium, Large ]


{-| 成体の大きさ。

餌の罠に入るのは、おもに大きな成体である。英国の川のシグナルザリガニの調査では、
ふつうの罠に入る大きさ（甲長35mm以上）の個体は全体の2.3%しかおらず、
抱卵メスの最小は甲長26mmだった。甲長26〜34mmの個体は繁殖できるのに罠にほとんど入らない
（Chadwick ほか 2021）。餌の罠は大きなオスに偏る（Green ほか 2018）。
ここでは成体を「成熟したての小さな成体」と「大きな成体」の2つに分ける。
どちらも繁殖する。小さな成体は、暖かい日を積み重ねると大きな成体に育つ。

-}
type Stature
    = Smaller -- 成熟したての小さな成体（繁殖できるが、餌の罠にはほとんど入らない）
    | Larger -- 大きな成体（餌の罠によく入る）


{-| 成体がいる場所
-}
type Place
    = Active -- 水中で活動している（罠や網で捕れる）
    | InBurrow -- 巣穴にこもっている（捕れない）


{-| 抱卵メスが腹に抱えているもの
-}
type Clutch
    = Eggs -- 卵
    | Hatchlings -- 孵化した子（独り立ち前の稚ザリが腹肢につかまっている）


{-| すべての区分。グラフや一覧はこの順に並べる
-}
allClasses : List Class
allClasses =
    [ Young Small, Young Medium, Young Large, Adult Smaller InBurrow, Adult Smaller Active, Adult Larger InBurrow, Adult Larger Active, Brooding Eggs, Brooding Hatchlings ]


isYoung : Class -> Bool
isYoung cl =
    case cl of
        Young _ ->
            True

        Adult _ _ ->
            False

        Brooding _ ->
            False


{-| 成熟した個体（抱卵メスを含む）
-}
isAdult : Class -> Bool
isAdult =
    not << isYoung



-- CENSUS


{-| 区分ごとの数（期待値）。どの区分の値も必ずある（ない区分は0）
-}
type Census
    = Census Counts


type alias Counts =
    { small : Float
    , medium : Float
    , large : Float
    , smallActive : Float
    , smallBurrowed : Float
    , largeActive : Float
    , largeBurrowed : Float
    , eggs : Float
    , hatchlings : Float
    }


{-| 1マス分のザリガニ
-}
type alias Crayfish =
    Census


empty : Census
empty =
    Census { small = 0, medium = 0, large = 0, smallActive = 0, smallBurrowed = 0, largeActive = 0, largeBurrowed = 0, eggs = 0, hatchlings = 0 }


get : Class -> Census -> Float
get cl (Census c) =
    case cl of
        Young Small ->
            c.small

        Young Medium ->
            c.medium

        Young Large ->
            c.large

        Adult Smaller Active ->
            c.smallActive

        Adult Smaller InBurrow ->
            c.smallBurrowed

        Adult Larger Active ->
            c.largeActive

        Adult Larger InBurrow ->
            c.largeBurrowed

        Brooding Eggs ->
            c.eggs

        Brooding Hatchlings ->
            c.hatchlings


set : Class -> Float -> Census -> Census
set cl v (Census c) =
    Census
        (case cl of
            Young Small ->
                { c | small = v }

            Young Medium ->
                { c | medium = v }

            Young Large ->
                { c | large = v }

            Adult Smaller Active ->
                { c | smallActive = v }

            Adult Smaller InBurrow ->
                { c | smallBurrowed = v }

            Adult Larger Active ->
                { c | largeActive = v }

            Adult Larger InBurrow ->
                { c | largeBurrowed = v }

            Brooding Eggs ->
                { c | eggs = v }

            Brooding Hatchlings ->
                { c | hatchlings = v }
        )


update : Class -> (Float -> Float) -> Census -> Census
update cl f c =
    set cl (f (get cl c)) c


fromList : List ( Class, Float ) -> Census
fromList =
    List.foldl (\( cl, v ) acc -> update cl ((+) v) acc) empty


map : (Class -> Float -> Float) -> Census -> Census
map f (Census c) =
    Census
        { small = f (Young Small) c.small
        , medium = f (Young Medium) c.medium
        , large = f (Young Large) c.large
        , smallActive = f (Adult Smaller Active) c.smallActive
        , smallBurrowed = f (Adult Smaller InBurrow) c.smallBurrowed
        , largeActive = f (Adult Larger Active) c.largeActive
        , largeBurrowed = f (Adult Larger InBurrow) c.largeBurrowed
        , eggs = f (Brooding Eggs) c.eggs
        , hatchlings = f (Brooding Hatchlings) c.hatchlings
        }


map2 : (Class -> Float -> Float -> Float) -> Census -> Census -> Census
map2 f (Census a) (Census b) =
    Census
        { small = f (Young Small) a.small b.small
        , medium = f (Young Medium) a.medium b.medium
        , large = f (Young Large) a.large b.large
        , smallActive = f (Adult Smaller Active) a.smallActive b.smallActive
        , smallBurrowed = f (Adult Smaller InBurrow) a.smallBurrowed b.smallBurrowed
        , largeActive = f (Adult Larger Active) a.largeActive b.largeActive
        , largeBurrowed = f (Adult Larger InBurrow) a.largeBurrowed b.largeBurrowed
        , eggs = f (Brooding Eggs) a.eggs b.eggs
        , hatchlings = f (Brooding Hatchlings) a.hatchlings b.hatchlings
        }


foldl : (Class -> Float -> b -> b) -> b -> Census -> b
foldl f acc (Census c) =
    acc
        |> f (Young Small) c.small
        |> f (Young Medium) c.medium
        |> f (Young Large) c.large
        |> f (Adult Smaller InBurrow) c.smallBurrowed
        |> f (Adult Larger InBurrow) c.largeBurrowed
        |> f (Adult Smaller Active) c.smallActive
        |> f (Adult Larger Active) c.largeActive
        |> f (Brooding Eggs) c.eggs
        |> f (Brooding Hatchlings) c.hatchlings


add : Census -> Census -> Census
add =
    map2 (\_ a b -> a + b)


{-| 引き算（0未満にはしない）
-}
sub : Census -> Census -> Census
sub =
    map2 (\_ a b -> max 0 (a - b))


scale : Float -> Census -> Census
scale k =
    map (\_ v -> k * v)


{-| 条件に合う区分の合計
-}
sumWhere : (Class -> Bool) -> Census -> Float
sumWhere keep =
    foldl
        (\cl v acc ->
            if keep cl then
                acc + v

            else
                acc
        )
        0


total : Census -> Float
total =
    sumWhere (always True)


juveniles : Census -> Float
juveniles =
    sumWhere isYoung


{-| 成体の合計（活動中＋巣穴＋抱卵メス）
-}
adultsTotal : Census -> Float
adultsTotal =
    sumWhere isAdult


{-| 水中で活動している成体（大きさによらない）
-}
active : Census -> Float
active c =
    get (Adult Smaller Active) c + get (Adult Larger Active) c


{-| 巣穴にこもっている成体（大きさによらない）
-}
burrowed : Census -> Float
burrowed c =
    get (Adult Smaller InBurrow) c + get (Adult Larger InBurrow) c


{-| 大きさごとの成体（活動中＋巣穴。抱卵メスは含まない）
-}
adultsOf : Stature -> Census -> Float
adultsOf st c =
    get (Adult st Active) c + get (Adult st InBurrow) c


{-| 抱卵メス（卵を抱えている＋子を抱えている）
-}
brooding : Census -> Float
brooding c =
    get (Brooding Eggs) c + get (Brooding Hatchlings) c


{-| 稚ザリの大きさによる捕れやすさの偏り
-}
type Bias
    = Unbiased -- 大きさによらない（網・かいぼり）
    | Grasping -- 大きいほどつかみやすい（手づかみ）
    | Baited -- 餌に寄ってくるのは大きい稚ザリ（罠）


sizeFactor : Bias -> Size -> Float
sizeFactor bias size =
    case ( bias, size ) of
        ( Unbiased, _ ) ->
            1

        ( Grasping, Small ) ->
            0.5

        ( Grasping, Medium ) ->
            1

        ( Grasping, Large ) ->
            1.5

        ( Baited, Small ) ->
            0.2

        ( Baited, Medium ) ->
            1

        ( Baited, Large ) ->
            2.5


{-| 道具の捕れやすさ（成体・稚ザリ）を区分ごとの割合にする。
稚ザリは大きさの偏り（`Bias`）をかける。巣穴の中の個体は捕れない。
抱卵メスは捕れにくい（`broodingCatch`）
-}
catchRate : Bias -> { adult : Float, juvenile : Float } -> Class -> Float
catchRate bias eff cl =
    case cl of
        Young size ->
            eff.juvenile * sizeFactor bias size

        Adult st Active ->
            eff.adult * statureFactor bias st

        Adult _ InBurrow ->
            0

        Brooding clutch ->
            eff.adult * broodingCatch clutch


{-| 成体の大きさによる捕れやすさ（大きな成体を1として）。
餌の罠や釣りに寄ってくるのは、おもに大きな成体（`Stature`）。小さな成体は0.05倍（仮定）。
網と手づかみは大きさによらない
-}
statureFactor : Bias -> Stature -> Float
statureFactor bias st =
    case ( bias, st ) of
        ( Baited, Smaller ) ->
            smallAdultBaited

        _ ->
            1


smallAdultBaited : Float
smallAdultBaited =
    0.05


{-| 巣穴を掘ったときの見つけやすさ。巣穴にこもった成体と、巣穴で卵や子を抱えたメスが
ねらい。巣穴の外を歩いている成体はたまたま捕れる程度で、稚ザリは泥と一緒に逃げてしまう（仮定）
-}
digRate : Class -> Float
digRate cl =
    case cl of
        Young _ ->
            0

        Adult _ Active ->
            0.1

        Adult _ InBurrow ->
            0.8

        Brooding _ ->
            0.8


{-| 抱卵メスの捕れやすさ（活動中の成体を1として）。
卵を抱えたメスは巣穴にこもりがちで動きも鈍く、罠に入りにくい。子を抱えたメスは
子を付けたまま巣穴から出てくることが多いが、逃げ足は鈍いぶん慎重になる（仮定）。
-}
broodingCatch : Clutch -> Float
broodingCatch clutch =
    case clutch of
        Eggs ->
            0.25

        Hatchlings ->
            0.5



-- ACTIVITY


{-| 水温に対する活性（0〜1）。摂餌・移動・成長・罠への入りやすさに効く。
-}
activity : Float -> Float
activity temperature =
    if temperature < 8 then
        0.03

    else if temperature < 20 then
        0.03 + 0.97 * (temperature - 8) / 12

    else if temperature <= 30 then
        1

    else
        max 0.5 (1 - (temperature - 30) * 0.12)



-- REPRODUCTION


{-| 1匹のメスが一度に放つ稚ザリの数（ひと腹）。抱卵数は体の大きさで変わり
200〜500個ほど（中くらいのメスで300前後）。実際の数は `broodSize` の範囲から
くじで決める。
-}
broodSize : { low : Float, high : Float }
broodSize =
    { low = 200, high = 400 }


{-| 稚ザリが巣穴から出てくる主な時期（物語の判定用）。
-}
releaseWindows : List { from : Int, to : Int }
releaseWindows =
    [ { from = 260, to = 340 } -- 秋（9月中旬〜12月上旬）が主
    , { from = 60, to = 150 } -- 冬を越した卵が孵る春が副
    ]


isBreedingRelease : Int -> Bool
isBreedingRelease doy =
    List.any (\w -> doy >= w.from && doy <= w.to) releaseWindows


{-| 交尾済みのメスが巣穴にこもって産卵する時期。通日の範囲と、1年の産卵に占める割合。
7月下旬〜10月（岡山の池で抱卵メスが見られた時期）。遅く産んだ卵は冬を越して春に孵る。
-}
spawnWindows : List { from : Int, to : Int, share : Float }
spawnWindows =
    [ { from = 205, to = 300, share = 1 } ]


spawnRate : Int -> Float
spawnRate doy =
    spawnWindows
        |> List.filter (\w -> doy >= w.from && doy <= w.to)
        |> List.map (\w -> w.share / toFloat (w.to - w.from + 1))
        |> List.sum


{-| 交尾済みのメスの割合を決める日（通日、7月中旬。産卵の時期の直前）。
-}
matingSeasonEnd : Int
matingSeasonEnd =
    200


{-| 交尾の時期の終わりに、成体のうち「交尾を済ませたメス」の割合。
成体の半数がメスで、そのうち相手に出会えた（`mateChance`）ものが交尾済みになる。
メスは精子を蓄えておけるので、この割合は次の交尾の時期の終わりまで
（秋と翌春の産卵に）使われる。交尾のあとでオスを捕っても、メスは産卵する。
-}
matedShare : Float -> Float
matedShare pondAdults =
    0.5 * mateChance pondAdults


{-| 池全体の成体数 A から、メスが交尾相手に出会える確率（アリー効果）。
相手になるのは自分以外の A−1 匹で、確率は (A−1)/A。
ため池ほどの広さなら、雌雄がそろっていればひと夏のうちに出会えることが多い。
2匹で50%（雌雄がそろう確率込み）、4匹で75%、10匹で90%。
数は平均値で持っているので、四捨五入して1匹以下（1.5匹未満）なら繁殖しない
（最後の1匹だけで増えないようにする）。
-}
mateChance : Float -> Float
mateChance pondAdults =
    if pondAdults < 1.5 then
        0

    else
        (pondAdults - 1) / pondAdults



-- PER-CELL PROCESSES


{-| 1マスの環境条件
-}
type alias Habitat =
    { temperature : Float
    , activity : Float
    , dayOfYear : Int
    , footing : Footing
    , shore : Shore
    , plant : Float
    , carp : Float
    , draining : Bool
    }


{-| 巣穴への出入り。
-}
burrow : Habitat -> Crayfish -> Crayfish
burrow h c =
    let
        nearBank =
            h.shore /= Offshore

        coldness =
            if h.temperature < 10 then
                0.06

            else if h.temperature < 13 then
                0.02

            else
                0

        drying =
            case h.footing of
                Exposed ->
                    if nearBank then
                        0.35

                    else
                        0.15

                Submerged depth ->
                    if h.draining && depth < 0.3 then
                        0.08

                    else
                        0

        bankFactor =
            if nearBank then
                1

            else
                0.5

        rateIn =
            min 0.9 (coldness * bankFactor + drying)

        rateOut =
            case h.footing of
                Exposed ->
                    0

                Submerged _ ->
                    if h.temperature >= 13 && not h.draining then
                        0.08 * h.activity

                    else
                        0

        move st c_ =
            let
                goingIn =
                    get (Adult st Active) c_ * rateIn

                comingOut =
                    get (Adult st InBurrow) c_ * rateOut
            in
            c_
                |> update (Adult st Active) (\v -> v - goingIn + comingOut)
                |> update (Adult st InBurrow) (\v -> v + goingIn - comingOut)
    in
    c |> move Smaller |> move Larger


{-| 独り立ちから成熟までにかかる「暖かい日」（水温25℃以上で1日、15℃で0日と数える）の日数
-}
maturationDays : Float
maturationDays =
    45


{-| 成熟したての小さな成体が、大きな成体に育つまでの「暖かい日」の日数（稚ザリと同じ数え方、仮定）。
1年の暖かい日は100日ほどなので、大きくなるまでに2夏ほどかかり、そのあいだに小さな成体のまま産卵する
-}
adultGrowthDays : Float
adultGrowthDays =
    180


{-| 大きさごとの狙われやすさ（共食い・コイによる捕食）
-}
preyFactor : Size -> Float
preyFactor size =
    case size of
        Small ->
            1

        Medium ->
            0.7

        Large ->
            0.4


{-| 成長・死亡（1日分）。産卵と稚ザリの放出は `brood`。
-}
demography : Habitat -> Crayfish -> Crayfish
demography h c =
    let
        act =
            h.activity

        adultsHere =
            adultsTotal c

        youngHere =
            juveniles c

        submerged =
            case h.footing of
                Exposed ->
                    False

                Submerged _ ->
                    True

        -- 成長：15℃以上の水温で進む。小→中→大→成体と1段ずつ育ち、
        -- 夏の暖かい日を合わせて約90日積算すると成熟する
        warmth =
            clamp 0 1 ((h.temperature - 15) / 10)

        growth =
            toFloat (List.length sizes) * warmth / maturationDays

        refuge =
            1 + 4 * h.plant

        -- 稚ザリの死亡：基礎死亡 + 成体による共食い + 稚ザリ同士の競合 + コイによる捕食。
        -- 共食いとコイに狙われるのは小さい稚ザリ
        juvenileMortality size =
            0.003
                + 0.008 * act
                + 0.006 * act * adultsHere / refuge * preyFactor size
                + 0.0006 * act * youngHere / refuge
                + 0.004 * act * h.carp * preyFactor size
                + (if submerged then
                    0

                   else
                    0.25
                  )

        -- 1つ小さい段から育ってくる数
        grownFrom size =
            case size of
                Small ->
                    0

                Medium ->
                    get (Young Small) c * growth

                Large ->
                    get (Young Medium) c * growth

        young_ size =
            let
                n =
                    get (Young size) c
            in
            n + grownFrom size - n * growth - n * min 1 (juvenileMortality size)

        maturation =
            get (Young Large) c * growth

        -- 餌不足：水草が少ないほど死亡が増えるが、共食いで飢えをしのげる
        foodShortage =
            0.0012 * act / (1 + 3 * h.plant + 0.15 * youngHere / (adultsHere + 1))

        adultMortality =
            0.0011
                + 0.0004 * act * adultsHere
                + foodShortage
                + 0.0004 * act * h.carp
                + (if submerged then
                    0

                   else
                    0.06
                  )

        -- 巣穴の中は安全だが、干上がった泥の中の浅い穴では乾燥で死ぬこともある
        burrowMortality =
            0.0006
                + (case h.footing of
                    Exposed ->
                        if h.shore == Offshore then
                            0.012

                        else
                            0.002

                    Submerged _ ->
                        0
                  )

        -- 抱卵メスは巣穴の中にいるが、混み合うと巣穴の奪い合いや共食いで死ぬこともある
        broodingMortality =
            burrowMortality + 0.0004 * act * adultsHere

        -- 小さな成体は、活動しているあいだに大きな成体へ育つ
        upsizing =
            get (Adult Smaller Active) c * warmth / adultGrowthDays

        smallActive_ =
            get (Adult Smaller Active) c + maturation - upsizing - get (Adult Smaller Active) c * min 1 adultMortality

        largeActive_ =
            get (Adult Larger Active) c + upsizing - get (Adult Larger Active) c * min 1 adultMortality
    in
    fromList
        [ ( Young Small, max 0 (young_ Small) )
        , ( Young Medium, max 0 (young_ Medium) )
        , ( Young Large, max 0 (young_ Large) )
        , ( Adult Smaller Active, max 0 smallActive_ )
        , ( Adult Larger Active, max 0 largeActive_ )
        , ( Adult Smaller InBurrow, max 0 (get (Adult Smaller InBurrow) c * (1 - burrowMortality)) )
        , ( Adult Larger InBurrow, max 0 (get (Adult Larger InBurrow) c * (1 - burrowMortality)) )
        , ( Brooding Eggs, max 0 (get (Brooding Eggs) c * (1 - min 1 broodingMortality)) )
        , ( Brooding Hatchlings, max 0 (get (Brooding Hatchlings) c * (1 - min 1 broodingMortality)) )
        ]


{-| 産卵から子が独り立ちするまでの積算温度（℃・日、毎日の平均水温を足したもの）。
そのうち孵化までが約4割（約23℃で約3週間）。
-}
broodDegreeDays : { eggs : Float, hatchlings : Float }
broodDegreeDays =
    { eggs = 480, hatchlings = 742 }


{-| 卵を抱えたメスのうち、孵化までこぎつける割合（残りは卵を落とす）
-}
hatchSuccess : Float
hatchSuccess =
    0.3


{-| 卵や子が育つ速さ（1日あたり）。低水温でも遅いながら進む
-}
development : Float -> Float -> Float
development degreeDays temperature =
    clamp 0 0.4 (max 0 temperature / degreeDays)


{-| 産卵・孵化・稚ザリの放出（1日分）。

  - 産卵: 産卵の時期に、交尾済みのメス（成体 × `mated`）が水際の巣穴にこもって卵を抱える。
    繁殖の巣穴は岸のマスにしか掘らない。
  - 孵化: 卵は積算温度（`broodDegreeDays`）に応じて育つ。低水温では遅く、遅く産んだ卵は
    冬を越して春に孵る。抱卵中に卵を落とす（ひと腹ごと失敗する）ことも多く、
    孵化までこぎつけるのは `hatchSuccess`。失敗したメスは巣穴の成体に戻る。
  - 放出: 孵化した子は母親の腹肢につかまってしばらく過ごしたあと独り立ちする。
    母親は巣穴の成体に戻る。

戻り値の2番目は、その日に子を放った母親の数（期待値）。稚ザリそのものは
`World` がこの数からくじでひと腹ずつ決めて加える。

-}
brood : Habitat -> { mated : Float, gathering : Float } -> Crayfish -> ( Crayfish, Float )
brood h { mated, gathering } c =
    let
        free =
            active c + burrowed c

        -- 繁殖の巣穴は水際（岸のマス）にだけ掘る。沖にいる交尾済みのメスも岸に集まって
        -- 産卵するとみなし、岸のマスでは池全体の分をまとめて産む（`gathering` 倍）
        spawning =
            case ( h.footing, h.shore ) of
                ( Submerged _, DamShore ) ->
                    min (0.5 * free) (free * mated * gathering * spawnRate h.dayOfYear)

                ( Submerged _, NaturalShore ) ->
                    min (0.5 * free) (free * mated * gathering * spawnRate h.dayOfYear)

                _ ->
                    0

        -- 産卵するメスは、4つの成体の区分から数に比例して出る
        taken cl =
            if free > 0 then
                spawning * get cl c / free

            else
                0

        eggs =
            get (Brooding Eggs) c

        smallShare =
            if free > 0 then
                adultsOf Smaller c / free

            else
                0.5

        -- 卵を抱えている期間の平均が積算温度に合うように、孵化と脱落を分ける
        eggsOut =
            eggs * development broodDegreeDays.eggs h.temperature

        hatched =
            eggsOut * hatchSuccess

        dropped =
            eggsOut - hatched

        released =
            get (Brooding Hatchlings) c * development broodDegreeDays.hatchlings h.temperature
    in
    ( c
        |> update (Adult Smaller Active) (\v -> v - taken (Adult Smaller Active))
        |> update (Adult Larger Active) (\v -> v - taken (Adult Larger Active))
        -- 抱卵を終えた（または卵を落とした）メスは巣穴の成体に戻る。大きさは記録していないので、
        -- そのマスの成体の大きさの比で分ける
        |> update (Adult Smaller InBurrow) (\v -> v - taken (Adult Smaller InBurrow) + (dropped + released) * smallShare)
        |> update (Adult Larger InBurrow) (\v -> v - taken (Adult Larger InBurrow) + (dropped + released) * (1 - smallShare))
        |> update (Brooding Eggs) (\v -> v + spawning - hatched - dropped)
        |> update (Brooding Hatchlings) (\v -> v + hatched - released)
    , released
    )

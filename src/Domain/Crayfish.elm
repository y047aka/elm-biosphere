module Domain.Crayfish exposing
    ( Crayfish
    , Habitat
    , Stage(..)
    , activity
    , add
    , adultsTotal
    , burrow
    , demography
    , empty
    , broodSize
    , broodSuccess
    , broodsExpected
    , broodsPending
    , matedShare
    , matingSeasonEnd
    , isBreedingRelease
    , mateChance
    , scale
    , total
    )

{-| アメリカザリガニ（_Procambarus clarkii_）の個体群（1マス分）と、その生態。

各マスで「稚ザリ（未成熟個体）」「活動中の成体」「巣穴にこもる成体」の3区分を
期待値（Float）で持つ、段階構造つきのメタ個体群モデル。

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


type alias Crayfish =
    { juveniles : Float
    , adults : Float
    , burrowed : Float
    }


type Stage
    = Juvenile
    | Adult


empty : Crayfish
empty =
    { juveniles = 0, adults = 0, burrowed = 0 }


total : Crayfish -> Float
total c =
    c.juveniles + c.adults + c.burrowed


adultsTotal : Crayfish -> Float
adultsTotal c =
    c.adults + c.burrowed


add : Crayfish -> Crayfish -> Crayfish
add a b =
    { juveniles = a.juveniles + b.juveniles
    , adults = a.adults + b.adults
    , burrowed = a.burrowed + b.burrowed
    }


scale : Float -> Crayfish -> Crayfish
scale k c =
    { juveniles = k * c.juveniles, adults = k * c.adults, burrowed = k * c.burrowed }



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


{-| 交尾したメスが、その年にひと腹の稚ザリを独り立ちさせるまでこぎつける割合。
抱卵中の卵の脱落・孵化の失敗・母親の死亡で、半分ほどは途中で失敗する。
ひと腹300匹 × 0.5 で、交尾したメス1匹あたり年に平均150匹が加わる。
-}
broodSuccess : Float
broodSuccess =
    0.5


{-| 稚ザリが巣穴から出てくる時期。通日の範囲と、年間加入に占める割合。
-}
releaseWindows : List { from : Int, to : Int, share : Float }
releaseWindows =
    [ { from = 270, to = 329, share = 0.7 } -- 秋（10月〜11月）が主
    , { from = 85, to = 144, share = 0.3 } -- 春（4月〜5月）が副
    ]


isBreedingRelease : Int -> Bool
isBreedingRelease doy =
    List.any (\w -> doy >= w.from && doy <= w.to) releaseWindows


releaseRate : Int -> Float
releaseRate doy =
    releaseWindows
        |> List.filter (\w -> doy >= w.from && doy <= w.to)
        |> List.map (\w -> w.share / toFloat (w.to - w.from + 1))
        |> List.sum


{-| 交尾の時期が終わり、メスが巣穴で抱卵を始める日（通日、8月下旬）。
-}
matingSeasonEnd : Int
matingSeasonEnd =
    240


{-| 交尾の時期の終わりに、成体のうち「交尾を済ませたメス」の割合。
成体の半数がメスで、そのうち相手に出会えた（`mateChance`）ものが交尾済みになる。
メスは精子や卵を抱えたまま巣穴で過ごすので、この割合は次の交尾の時期の終わりまで
（秋と翌春の放出に）使われる。交尾のあとでオスを捕っても、抱卵メスは稚ザリを放つ。
-}
matedShare : Float -> Float
matedShare pondAdults =
    0.5 * mateChance pondAdults


{-| この日に稚ザリを放つメスの数の期待値。
交尾済みのメス（成体数 × `matedShare`）のうち `broodSuccess` の割合が、
年に一度（秋7割・春3割の時期のどこか）ひと腹を放つ。
-}
broodsExpected : Int -> Float -> Float -> Float
broodsExpected doy mated pondAdults =
    pondAdults * mated * broodSuccess * releaseRate doy


{-| 今年の交尾で決まった稚ザリの放出のうち、まだ残っている割合（0〜1）。
交尾の時期の終わり（`matingSeasonEnd`）に1になり、秋と春の放出の時期が進むにつれて減り、
春の放出が終わると0になる。
-}
broodsPending : Int -> Float
broodsPending doy =
    let
        -- 交尾の時期の終わりからの日数
        offset d =
            modBy 365 (d - matingSeasonEnd)

        x =
            offset doy

        remaining w =
            let
                from =
                    offset w.from

                to =
                    offset w.to

                len =
                    toFloat (to - from + 1)
            in
            w.share * clamp 0 1 (toFloat (to - max x from + 1) / len)
    in
    releaseWindows |> List.map remaining |> List.sum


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

        -- 抱卵期（9月〜10月）にメスの一部が巣穴にこもる
        brooding =
            if h.dayOfYear >= 240 && h.dayOfYear <= 300 then
                0.006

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
            min 0.9 ((coldness + brooding) * bankFactor + drying)

        rateOut =
            case h.footing of
                Exposed ->
                    0

                Submerged _ ->
                    if h.temperature >= 13 && not h.draining then
                        0.08 * h.activity

                    else
                        0

        goingIn =
            c.adults * rateIn

        comingOut =
            c.burrowed * rateOut
    in
    { c
        | adults = c.adults - goingIn + comingOut
        , burrowed = c.burrowed + goingIn - comingOut
    }


{-| 成長・死亡（1日分）。稚ザリの誕生は池全体のできごととして
`World` が `broodsExpected` からくじで決め、ひと腹ずつまとめて加える。
-}
demography : Habitat -> Crayfish -> Crayfish
demography h c =
    let
        act =
            h.activity

        adultsHere =
            c.adults + c.burrowed

        submerged =
            case h.footing of
                Exposed ->
                    False

                Submerged _ ->
                    True

        -- 成長：15℃以上の水温で進む。夏の暖かい日を約90日積算すると成熟
        warmth =
            clamp 0 1 ((h.temperature - 15) / 10)

        maturation =
            c.juveniles * warmth / 90

        refuge =
            1 + 4 * h.plant

        -- 稚ザリの死亡：基礎死亡 + 成体による共食い + 稚ザリ同士の競合 + コイによる捕食
        juvenileMortality =
            0.003
                + 0.008 * act
                + 0.006 * act * adultsHere / refuge
                + 0.0006 * act * c.juveniles / refuge
                + 0.004 * act * h.carp
                + (if submerged then
                    0

                   else
                    0.25
                  )

        -- 餌不足：水草が少ないほど死亡が増えるが、共食いで飢えをしのげる
        foodShortage =
            0.0012 * act / (1 + 3 * h.plant + 0.15 * c.juveniles / (adultsHere + 1))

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

        juveniles_ =
            c.juveniles - maturation - c.juveniles * min 1 juvenileMortality

        adults_ =
            c.adults + maturation - c.adults * min 1 adultMortality
    in
    { juveniles = max 0 juveniles_
    , adults = max 0 adults_
    , burrowed = max 0 (c.burrowed * (1 - burrowMortality))
    }

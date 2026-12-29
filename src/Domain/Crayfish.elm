module Domain.Crayfish exposing
    ( Class(..)
    , Build(..)
    , State(..)
    , allClasses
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
    , immature
    , adultsTotal
    , active
    , burrowed
    , adultsOf
    , withoutBrood
    , bodyLength
    , meanLength
    , brooding
    , catchRate
    , digRate
    , daytimeRest
    , Bias(..)
    , Habitat
    , activity
    , burrow
    , demography
    , brood
    , broodSize
    , broodSuccess
    , spawnPeriod
    , hidingBelow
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


{-| 個体の区分。画面では「稚ザリ・S・M・L」の4段階で見せる。
型では、まず成長段階（稚ザリガニ → 亜成体 → 成体）で分け、成体だけが大きさ（`Build`）をもつ。
繁殖できるのは成体（MとL）だけ。

抱卵は区分として並べず、成体がとりうる状態（`State`）のひとつにする。
こうすると「抱卵中の稚ザリガニ」や「抱卵中のS」は型として書けず、抱卵メスの大きさも失われない。

1マスにはすべての区分が同時にいるので、マスの中身はこの型ではなく
区分ごとの数を持つ `Census` で表す。
-}
type Class
    = Juvenile -- 稚ザリガニ（独り立ち直後〜約4cm）
    | Subadult -- S：亜成体（約4cm〜成熟前の若い個体）
    | Adult Build State -- M・L：成体


{-| 成熟した個体の大きさ。

餌の罠に入るのは、おもに大きな成体である。英国の川のシグナルザリガニの調査では、
ふつうの罠に入る大きさ（甲長35mm以上）の個体は全体の2.3%しかおらず、
抱卵メスの最小は甲長26mmだった。甲長26〜34mmの個体は繁殖できるのに罠にほとんど入らない
（Chadwick ほか 2021）。餌の罠は大きなオスに偏る（Green ほか 2018）。
どちらも繁殖する。Mは、暖かい日を積み重ねるとLに育つ。

-}
type Build
    = Medium -- M：成熟したての小さな成体（繁殖できるが、餌の罠にはほとんど入らない）
    | Large -- L：大きな成体（餌の罠によく入る）


{-| 成熟した個体の状態
-}
type State
    = Active -- 水中で活動している（罠や網で捕れる）
    | InBurrow -- 巣穴にこもっている（掘らないと捕れない）
    | Brooding -- 抱卵メス。巣穴で卵や、孵化して腹につかまった子を抱えている


{-| すべての区分。グラフや一覧はこの順に並べる
-}
allClasses : List Class
allClasses =
    [ Juvenile, Subadult ]
        ++ List.concatMap (\build -> List.map (Adult build) [ InBurrow, Active, Brooding ]) [ Medium, Large ]


{-| 成熟した個体（抱卵メスを含む）
-}
isAdult : Class -> Bool
isAdult cl =
    case cl of
        Juvenile ->
            False

        Subadult ->
            False

        Adult _ _ ->
            True



-- CENSUS


{-| 区分ごとの数（期待値）。どの区分の値も必ずある（ない区分は0）
-}
type Census
    = Census Counts


type alias Counts =
    { juvenile : Float
    , subadult : Float
    , medium : States
    , large : States
    }


{-| 成熟した個体の、状態ごとの数
-}
type alias States =
    { active : Float
    , inBurrow : Float
    , brooding : Float
    }


{-| 1マス分のザリガニ
-}
type alias Crayfish =
    Census


empty : Census
empty =
    let
        none =
            { active = 0, inBurrow = 0, brooding = 0 }
    in
    Census { juvenile = 0, subadult = 0, medium = none, large = none }


get : Class -> Census -> Float
get cl (Census c) =
    case cl of
        Juvenile ->
            c.juvenile

        Subadult ->
            c.subadult

        Adult Medium state ->
            getState state c.medium

        Adult Large state ->
            getState state c.large


getState : State -> States -> Float
getState state s =
    case state of
        Active ->
            s.active

        InBurrow ->
            s.inBurrow

        Brooding ->
            s.brooding


set : Class -> Float -> Census -> Census
set cl v (Census c) =
    Census
        (case cl of
            Juvenile ->
                { c | juvenile = v }

            Subadult ->
                { c | subadult = v }

            Adult Medium state ->
                { c | medium = setState state v c.medium }

            Adult Large state ->
                { c | large = setState state v c.large }
        )


setState : State -> Float -> States -> States
setState state v s =
    case state of
        Active ->
            { s | active = v }

        InBurrow ->
            { s | inBurrow = v }

        Brooding ->
            { s | brooding = v }


update : Class -> (Float -> Float) -> Census -> Census
update cl f c =
    set cl (f (get cl c)) c


fromList : List ( Class, Float ) -> Census
fromList =
    List.foldl (\( cl, v ) acc -> update cl ((+) v) acc) empty


map : (Class -> Float -> Float) -> Census -> Census
map f (Census c) =
    let
        states build s =
            { active = f (Adult build Active) s.active
            , inBurrow = f (Adult build InBurrow) s.inBurrow
            , brooding = f (Adult build Brooding) s.brooding
            }
    in
    Census
        { juvenile = f Juvenile c.juvenile
        , subadult = f Subadult c.subadult
        , medium = states Medium c.medium
        , large = states Large c.large
        }


map2 : (Class -> Float -> Float -> Float) -> Census -> Census -> Census
map2 f (Census a) (Census b) =
    let
        states build x y =
            { active = f (Adult build Active) x.active y.active
            , inBurrow = f (Adult build InBurrow) x.inBurrow y.inBurrow
            , brooding = f (Adult build Brooding) x.brooding y.brooding
            }
    in
    Census
        { juvenile = f Juvenile a.juvenile b.juvenile
        , subadult = f Subadult a.subadult b.subadult
        , medium = states Medium a.medium b.medium
        , large = states Large a.large b.large
        }


foldl : (Class -> Float -> b -> b) -> b -> Census -> b
foldl f acc (Census c) =
    let
        states build s =
            f (Adult build Active) s.active
                >> f (Adult build InBurrow) s.inBurrow
                >> f (Adult build Brooding) s.brooding
    in
    acc
        |> f Juvenile c.juvenile
        |> f Subadult c.subadult
        |> states Medium c.medium
        |> states Large c.large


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


{-| 成熟前の合計（稚ザリガニ＋S）
-}
immature : Census -> Float
immature =
    sumWhere (not << isAdult)


{-| 成体（M＋L）の合計（活動中＋巣穴＋抱卵メス）
-}
adultsTotal : Census -> Float
adultsTotal =
    sumWhere isAdult


{-| その状態の成体（M＋L）
-}
inState : State -> Census -> Float
inState state (Census c) =
    getState state c.medium + getState state c.large


{-| 水中で活動している成体
-}
active : Census -> Float
active =
    inState Active


{-| 巣穴にこもっている成体（抱卵メスは含まない）
-}
burrowed : Census -> Float
burrowed =
    inState InBurrow


{-| 抱卵メス
-}
brooding : Census -> Float
brooding =
    inState Brooding


{-| 大きさごとの成体（活動中＋巣穴＋抱卵メス）
-}
adultsOf : Build -> Census -> Float
adultsOf build c =
    [ Active, InBurrow, Brooding ]
        |> List.map (\state -> get (Adult build state) c)
        |> List.sum


{-| 大きさごとの成体のうち、抱卵メスを除いた数。

抱卵メスを1つの項目として数えるときに使う（M・Lと二重に数えないため）

-}
withoutBrood : Build -> Census -> Float
withoutBrood build c =
    get (Adult build Active) c + get (Adult build InBurrow) c


{-| 段階ごとの、代表の全長（cm）。

1匹ずつの大きさは計算していないので、平均の大きさを示すときだけ、この値に換算する。
生態の計算には使わない。値は仮定（docs/research/08-assumptions.md）。

-}
bodyLength : Class -> Float
bodyLength class =
    case class of
        Juvenile ->
            2.5

        Subadult ->
            5

        Adult Medium _ ->
            7

        Adult Large _ ->
            9


{-| 平均の全長（cm）。1匹もいなければ Nothing
-}
meanLength : Census -> Maybe Float
meanLength c =
    if total c > 0 then
        Just (foldl (\class n sum -> sum + n * bodyLength class) 0 c / total c)

    else
        Nothing


{-| 大きさによる捕れやすさの偏り
-}
type Bias
    = Unbiased -- 大きさによらない（網・かいぼり）
    | Grasping -- 大きいほどつかみやすい（手掴み）
    | Baited -- 餌に寄ってくるのは大きい個体（罠）


{-| 道具の捕れやすさを区分ごとの割合にする。`juvenile` は成熟前（稚ザリガニとS）の、`adult` は
成体（MとL）の基準の値で、それぞれの中の大きさの偏り（`Bias`）をかける（倍率は仮定）。
巣穴の中の個体は捕れない。抱卵メスは捕れにくい（`broodingCatch`）
-}
catchRate : Bias -> { adult : Float, juvenile : Float } -> Class -> Float
catchRate bias eff cl =
    case cl of
        Juvenile ->
            eff.juvenile
                * (case bias of
                    Unbiased ->
                        1

                    Grasping ->
                        0.6

                    Baited ->
                        0.25
                  )

        Subadult ->
            eff.juvenile
                * (case bias of
                    Unbiased ->
                        1

                    Grasping ->
                        1.5

                    Baited ->
                        2.5
                  )

        Adult build Active ->
            eff.adult * buildFactor bias build

        Adult _ InBurrow ->
            0

        Adult build Brooding ->
            eff.adult * buildFactor bias build * broodingCatch


{-| 成体の大きさによる捕れやすさ（Lを1として）。
餌の罠に寄ってくるのは、おもにL（`Build`）。Mは0.03倍（仮定）。
網と手掴みは大きさによらない
-}
buildFactor : Bias -> Build -> Float
buildFactor bias build =
    case ( bias, build ) of
        ( Baited, Medium ) ->
            0.03

        _ ->
            1


{-| 巣穴を掘ったときの見つけやすさ。巣穴にこもった成体と抱卵メスがねらい。
巣穴の外を歩いている成体はたまたま捕れる程度で、稚ザリガニとSは泥と一緒に逃げてしまう（仮定）
-}
digRate : Shore -> Class -> Float
digRate shore cl =
    case cl of
        Juvenile ->
            0

        Subadult ->
            0

        Adult _ Active ->
            0.8 * daytimeRest shore

        Adult _ InBurrow ->
            0.8

        Adult _ Brooding ->
            0.8


{-| 動く季節の成体のうち、昼間は岸の巣穴にひそんでいる割合（仮定）。
夜行性で、日中は巣穴に潜むことが多い（農林水産省の手引き23ページ）
-}
daytimeRest : Shore -> Float
daytimeRest shore =
    if shore == Offshore then
        0

    else
        0.5


{-| 抱卵メスの捕れやすさ（活動中の成体を1として、仮定）。
巣穴にこもりがちで動きも鈍く、罠に入りにくい。それでも、子を付けたまま巣穴から
出てくることがあるので、捕れないわけではない
-}
broodingCatch : Float
broodingCatch =
    0.3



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
    [ { from = spawnPeriod.from, to = spawnPeriod.to, share = 1 } ]


{-| 産卵の時期の始まりと終わり（通日）
-}
spawnPeriod : { from : Int, to : Int }
spawnPeriod =
    { from = 205, to = 300 }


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


{-| 水温がこれを下回ると巣穴にこもり始め、これ以上になると出てくる（℃。仮定）
-}
hidingBelow : Float
hidingBelow =
    13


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

            else if h.temperature < hidingBelow then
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
                    if h.temperature >= hidingBelow && not h.draining then
                        0.08 * h.activity

                    else
                        0

        move build c_ =
            let
                goingIn =
                    get (Adult build Active) c_ * rateIn

                comingOut =
                    get (Adult build InBurrow) c_ * rateOut
            in
            c_
                |> update (Adult build Active) (\v -> v - goingIn + comingOut)
                |> update (Adult build InBurrow) (\v -> v + goingIn - comingOut)
    in
    c |> move Medium |> move Large


{-| 育つのにかかる「暖かい日」（水温25℃以上で1日、15℃で0日と数える）の日数（仮定）。
独り立ちから成熟（M）までは、合わせて45日。MからLまでは180日で、1年の暖かい日は100日ほどなので
2夏ほどかかり、そのあいだにMのまま産卵する
-}
growthDays : { toSubadult : Float, toAdult : Float, toLarge : Float }
growthDays =
    { toSubadult = 30, toAdult = 15, toLarge = 180 }


{-| 狙われやすさ（共食い）。小さいほど食べられやすい（仮定）
-}
preyFactor : { juvenile : Float, subadult : Float }
preyFactor =
    { juvenile = 0.9, subadult = 0.4 }


{-| コイに食べられる割合（1日あたり）。水のあるマスで、巣穴の外にいるものだけ
-}
carpToll : Habitat -> Class -> Float
carpToll h cl =
    let
        toll rate =
            case h.footing of
                Exposed ->
                    0

                Submerged _ ->
                    rate * h.activity * h.carp
    in
    -- 巣穴の外にいれば、大きさによらず同じ割合（仮定）
    case cl of
        Adult _ InBurrow ->
            0

        Adult _ Brooding ->
            0

        _ ->
            toll 0.0036


{-| 成長・死亡（1日分）と、死亡のうちコイに食べられた数。産卵と稚ザリの放出は `brood`。
-}
demography : Habitat -> Crayfish -> ( Crayfish, Census )
demography h c =
    let
        act =
            h.activity

        adultsHere =
            adultsTotal c

        youngHere =
            immature c

        submerged =
            case h.footing of
                Exposed ->
                    False

                Submerged _ ->
                    True

        -- 成長：15℃以上の水温で進む。稚ザリガニ→S→M→Lと1段ずつ育つ
        warmth =
            clamp 0 1 ((h.temperature - 15) / 10)

        refuge =
            1 + 4 * h.plant

        -- 成熟前の死亡：基礎死亡 + 成体による共食い + 成熟前どうしの競合（コイによる捕食は `carpToll`）。
        -- 共食いで狙われるのは、おもに稚ザリガニ
        immatureMortality prey =
            0.003
                + 0.008 * act
                + 0.006 * act * adultsHere / refuge * prey
                + 0.0006 * act * youngHere / refuge
                + (if submerged then
                    0

                   else
                    0.25
                  )

        toSubadult =
            get Juvenile c * warmth / growthDays.toSubadult

        toAdult =
            get Subadult c * warmth / growthDays.toAdult

        toLarge =
            get (Adult Medium Active) c * warmth / growthDays.toLarge

        -- 餌不足：水草が少ないほど死亡が増えるが、共食いで飢えをしのげる
        foodShortage =
            0.0012 * act / (1 + 3 * h.plant + 0.15 * youngHere / (adultsHere + 1))

        adultMortality =
            0.0011
                + 0.0004 * act * adultsHere
                + foodShortage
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

        mortality cl =
            carpToll h cl
                + (case cl of
                    Juvenile ->
                        immatureMortality preyFactor.juvenile

                    Subadult ->
                        immatureMortality preyFactor.subadult

                    Adult _ Active ->
                        adultMortality

                    Adult _ InBurrow ->
                        burrowMortality

                    Adult _ Brooding ->
                        broodingMortality
                  )

        dying cl =
            get cl c * min 1 (mortality cl)

        eaten =
            map (\cl v -> v * carpToll h cl / max 1 (mortality cl)) c

        -- 育って入ってくる数 − 育って出ていく数
        growing cl =
            case cl of
                Juvenile ->
                    -toSubadult

                Subadult ->
                    toSubadult - toAdult

                Adult Medium Active ->
                    toAdult - toLarge

                Adult Large Active ->
                    toLarge

                Adult _ _ ->
                    0
    in
    ( map (\cl v -> max 0 (v + growing cl - dying cl)) c, eaten )


{-| 抱卵が終わり始める日（通日、9月10日ごろ）。

産卵から子の独り立ちまでの積算温度は1,222℃・日（毎日の平均水温を足したもの）。
産卵の時期の始まり（7月下旬）から数えると、いちばん早いひと腹がこの頃に独り立ちする。
卵か子かは区別せず、この日までは誰も抱卵を終えないことで、産卵してすぐに子が出てくるのを防ぐ。

-}
firstRelease : Int
firstRelease =
    253


{-| 抱卵メスが抱卵を終える速さ（1日あたり）。`firstRelease` からあとは水温に応じて進む。
低水温でも遅いながら進むので、秋遅くまで抱えていた卵は冬を越して春に孵る
-}
broodingEnds : Int -> Float -> Float
broodingEnds doy temperature =
    if List.any (\w -> doy >= w.from && doy < firstRelease) spawnWindows then
        0

    else
        clamp 0 0.4 (max 0 temperature / broodDegreeDays)


broodDegreeDays : Float
broodDegreeDays =
    1000


{-| 抱卵を終えたメスのうち、子が独り立ちまでこぎつける割合（残りは途中で卵や子を失う）
-}
broodSuccess : Float
broodSuccess =
    0.4


{-| 産卵と稚ザリの放出（1日分）。

  - 産卵: 産卵の時期に、交尾済みのメス（成体 × `mated`）が水際の巣穴にこもって抱卵メスになる。
    繁殖の巣穴は岸のマスにしか掘らない。
  - 放出: 水温に応じて抱卵が終わる（`broodingEnds`）。子が独り立ちするのは `broodSuccess` で、
    残りはひと腹ごと失敗する。どちらの場合も、母親は同じ大きさのまま巣穴の成体に戻る。

戻り値の2番目は、その日に子を放った母親の数（期待値）。稚ザリそのものは
`World` がこの数からくじでひと腹ずつ決めて加える。

-}
brood : Habitat -> { mated : Float, gathering : Float } -> Crayfish -> ( Crayfish, Float )
brood h { mated, gathering } c =
    let
        -- 繁殖の巣穴は水際（岸のマス）にだけ掘る。沖にいる交尾済みのメスも岸に集まって
        -- 産卵するとみなし、岸のマスでは池全体の分をまとめて産む（`gathering` 倍）
        spawning =
            if h.shore == Offshore || h.footing == Exposed then
                0

            else
                min 0.5 (mated * gathering * spawnRate h.dayOfYear)

        ending =
            broodingEnds h.dayOfYear h.temperature

        turn build =
            let
                roaming =
                    get (Adult build Active) c

                hiding =
                    get (Adult build InBurrow) c

                carrying =
                    get (Adult build Brooding) c
            in
            set (Adult build Active) (roaming * (1 - spawning))
                >> set (Adult build InBurrow) (hiding * (1 - spawning) + carrying * ending)
                >> set (Adult build Brooding) (carrying * (1 - ending) + (roaming + hiding) * spawning)
    in
    ( c |> turn Medium |> turn Large
    , brooding c * ending * broodSuccess
    )

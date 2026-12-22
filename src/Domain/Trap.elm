module Domain.Trap exposing
    ( Trap
    , Held
    , set
    , regear
    , upgrade
    , kind
    , held
    , count
    , soakDays
    , bait
    , room
    , isFull
    , catchment
    , attraction
    , appetite
    , Siting
    , siting
    , fish
    , soak
    , haul
    )

{-| 池に沈めた罠1個。

捕れたザリガニは、人が引き上げるまで罠の中にたまる（`held`）。
現実の罠と同じように、

  - 餌は日がたつと効かなくなる（24時間で引き上げた方が48時間・7日より1日あたりの捕獲が多い：
    LSU 修士論文、カリフォルニアの研究）。
  - 中がいっぱいになると、それ以上は入らない。

引き上げ（`haul`）で中身を回収し、餌を入れ替える。
罠の状態は不透明型にして、中身や餌の日数を外から勝手に書き換えられないようにしている。

-}

import Domain.Crayfish as Crayfish exposing (Census)
import Domain.Management exposing (Gear, TrapKind(..))
import Domain.Pond exposing (Shore(..))


{-| 罠の中にいるザリガニ（区分ごとの数）
-}
type alias Held =
    Census


type Trap
    = Trap { kind : TrapKind, held : Held, soak : Int, gear : Gear }


{-| 中に大きな個体がいるとき、小さな個体がどうするか
-}
type Crowding
    = SmallOnesAvoid -- 怖がって入らない
    | NoEffect


{-| 餌の入れ方
-}
type Feeder
    = ByHand -- 引き上げのときに入れ替える。日がたつと効かなくなる
    | SlowRelease Int -- 穴を開けた容器から少しずつ出る。この日数のあいだは新しい餌と同じに効く


type alias Spec =
    { adultQ : Float
    , juvenileQ : Float
    , adultCap : Float -- 1日に入る成体の上限
    , juvenileCap : Float -- 1日に入る稚ザリの上限
    , capacity : Float -- 罠に入りきる数（成体換算。稚ザリは0.3匹分）
    , crowding : Crowding
    , feeder : Feeder
    , pull : Float -- 周りから呼び寄せる強さ（活発で餌が新しいとき）
    , reach : Int -- 何マス先の個体まで呼び込んで捕るか（0なら置いたマスだけ）
    }


{-| 罠の捕獲特性。

  - かご罠：餌で誘う。大型個体に偏り、中に大きな個体がいると小さな個体が入らなくなる
    （農林水産省・自治体の防除手引き）。
  - 連続捕獲装置：明るい部屋（餌）と暗い部屋をつなぐ。餌を食べた個体は暗い部屋へ移って
    戻れないので、入口の部屋はいつも空いていて、中の成体が稚ザリを遠ざけることもない。
    小型・無電源の型（2019年〜）は、穴を開けた容器から餌を少しずつ出して約1週間もたせる。
    高密度の池では1週間で1台50〜200匹、従来の罠の約5倍。呼び寄せる範囲は半径10〜20m
    （シナイモツゴ郷の会の発表要旨 2016〜2020）。

-}
spec : TrapKind -> Spec
spec k =
    case k of
        CageTrap ->
            { adultQ = 0.6, juvenileQ = 0.04, adultCap = 20, juvenileCap = 10, capacity = 30, crowding = SmallOnesAvoid, feeder = ByHand, pull = 2.5, reach = 0 }

        ContinuousTrap ->
            { adultQ = 0.5, juvenileQ = 0.01, adultCap = 60, juvenileCap = 40, capacity = 200, crowding = NoEffect, feeder = SlowRelease 7, pull = 8, reach = 1 }



{-| 新しい餌を入れて、空の罠を置く
-}
set : Gear -> TrapKind -> Trap
set gear k =
    Trap { kind = k, held = Crayfish.empty, soak = 0, gear = gear }


{-| 道具の改良を、置いてある罠にも反映する（中身と餌の日数はそのまま）
-}
regear : Gear -> Trap -> Trap
regear gear (Trap t) =
    Trap { t | gear = gear }


{-| かご罠を連続捕獲装置に改造する（中身はそのまま移し、新しい餌を入れる）
-}
upgrade : Trap -> Trap
upgrade (Trap t) =
    Trap { t | kind = ContinuousTrap, soak = 0 }


{-| 大きなかごの改良による、入りきる数・1日に入る数の倍率
-}
sizeFactor : Trap -> Float
sizeFactor (Trap t) =
    1 + toFloat t.gear.cage / 3


kind : Trap -> TrapKind
kind (Trap t) =
    t.kind


held : Trap -> Held
held (Trap t) =
    t.held


{-| 中にいる数（成体＋稚ザリ）
-}
count : Trap -> Float
count (Trap t) =
    Crayfish.total t.held


{-| 最後に餌を入れてからの日数
-}
soakDays : Trap -> Int
soakDays (Trap t) =
    t.soak


{-| 餌の効き（0〜1）。餌を入れた日が1で、1日ごとに0.7倍
（2日目0.7、3日目0.5、1週間で約0.1）。
餌を少しずつ出す罠は、決まった日数のあいだ1のままで、その後は同じように減る。
餌の改良1段ごとに、1日ごとの落ち方が0.75・0.8・0.85倍になり、少しずつ出す罠は2日ずつ長くもつ
-}
bait : Trap -> Float
bait (Trap t) =
    let
        keep =
            0.7 + 0.05 * toFloat t.gear.bait
    in
    case (spec t.kind).feeder of
        ByHand ->
            keep ^ toFloat t.soak

        SlowRelease days ->
            keep ^ toFloat (max 0 (t.soak - (days + 2 * t.gear.bait) + 1))


{-| 罠が個体を呼び込んで捕る範囲（置いたマスからの相対位置。置いたマスが先頭）
-}
catchment : TrapKind -> List ( Int, Int )
catchment k =
    let
        r =
            (spec k).reach

        others =
            List.range -r r
                |> List.concatMap (\dy -> List.range -r r |> List.map (\dx -> ( dx, dy )))
                |> List.filter (\d -> d /= ( 0, 0 ))
    in
    ( 0, 0 ) :: others


{-| 罠の空き（0〜1）。いっぱいなら0
-}
room : Trap -> Float
room ((Trap t) as trap) =
    clamp 0 1 (1 - (Crayfish.adultsTotal t.held + 0.3 * Crayfish.juveniles t.held) / ((spec t.kind).capacity * sizeFactor trap))


isFull : Trap -> Bool
isFull trap =
    room trap < 0.05


{-| 餌への反応（0〜1）。引数は成体の数の当初比。

数が減ると1匹あたりの食べ物が増え、餌のにおいに寄ってこなくなる。数が多いうちはほぼ1で、
当初の1割で約0.5、1%で約0.1になる（`ratio / (ratio + 0.1)`）。網・シャベル・池干しには関係しない。

「罠だけでは根絶できない」ことを表すための仮定（仕組みも値も文献にはない）。
文献（英国の川のシグナルザリガニ）が示す理由は大きさの偏りで、罠に入る大きさの個体は全体の2.3%、
繁殖できるのに罠に入らない大きさの個体もいる（Chadwick ほか 2021、Green ほか 2018。
docs/research/06-removal-methods.md）。成体を大きさで分けていないので、かわりにこの仕組みで近似している。

-}
appetite : Float -> Float
appetite ratio =
    let
        r =
            max 0 ratio
    in
    if r + halfAppetite <= 0 then
        1

    else
        r / (r + halfAppetite)


halfAppetite : Float
halfAppetite =
    0.1


{-| 周囲からザリガニを引き寄せる強さ（移動の重み）。
餌のにおいで誘うので、活発な時期ほど強く効き、餌が古くなると弱まる。
岸際を歩き回る個体を呼び込むので、岸から離れた所ほど弱い
-}
attraction : Float -> Siting -> Trap -> Float
attraction act place ((Trap t) as trap) =
    1 + (spec t.kind).pull * act * bait trap * siting place


{-| 罠への入りやすさ
-}
readiness : Float -> Trap -> Float
readiness act trap =
    act * bait trap * room trap


{-| 罠を置いた場所
-}
type alias Siting =
    { shore : Shore, depth : Float }


{-| 置き場所による入りやすさ（岸辺を1とする）。

ザリガニは岸際の浅い所を歩き回り、岸の斜面や堤に巣穴を掘る。罠は岸際に沿って
置くのが基本で（防除の手引き）、岸から離れた沖ほど、深い所ほど罠に入りにくい。

  - 岸辺：1
  - 沖：水深50cm未満は0.5、1m未満は0.3、それより深いと0.15

-}
siting : Siting -> Float
siting { shore, depth } =
    case shore of
        Offshore ->
            if depth < 0.5 then
                0.5

            else if depth < 1.0 then
                0.3

            else
                0.15

        _ ->
            1


{-| 1日分の捕獲。マスにいる成体・稚ザリから罠に入った数を返し、罠の中身に足す
-}
fish : Float -> Siting -> Held -> Trap -> ( Held, Trap )
fish activity place here ((Trap t) as trap) =
    let
        s =
            spec t.kind

        k =
            readiness activity trap * siting place

        -- 区分ごとに、入ろうとする数
        willing =
            Crayfish.map
                (\cl v -> v * (1 - e ^ (-(Crayfish.catchRate Crayfish.Baited { adult = s.adultQ, juvenile = s.juvenileQ } cl) * k)))
                here

        willingAdults =
            Crayfish.adultsTotal willing

        ca =
            min (s.adultCap * sizeFactor trap * room trap) willingAdults

        deterrence =
            case s.crowding of
                SmallOnesAvoid ->
                    -- その日に入った成体と、すでに中にいる成体の両方を怖がる
                    e ^ (-(ca + Crayfish.adultsTotal t.held) / 3)

                NoEffect ->
                    1

        willingYoung =
            Crayfish.juveniles willing * deterrence

        cj =
            min (s.juvenileCap * sizeFactor trap * room trap) willingYoung

        -- 入れる数に上限があるので、成体・稚ザリそれぞれの中で区分の比に配分する
        share part whole =
            if whole > 0 then
                part / whole

            else
                0

        entered =
            Crayfish.map
                (\cl v ->
                    if Crayfish.isAdult cl then
                        v * share ca willingAdults

                    else
                        v * deterrence * share cj willingYoung
                )
                willing
    in
    ( entered
    , Trap { t | held = Crayfish.add t.held entered }
    )


{-| 1日たつ（餌が古くなる）
-}
soak : Trap -> Trap
soak (Trap t) =
    Trap { t | soak = t.soak + 1 }


{-| 引き上げて中身を回収し、餌を入れ替えて沈め直す
-}
haul : Trap -> ( Held, Trap )
haul (Trap t) =
    ( t.held, set t.gear t.kind )

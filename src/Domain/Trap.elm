module Domain.Trap exposing
    ( Trap
    , set
    , regear
    , upgrade
    , kind
    , holding
    , held
    , fullness
    , fill
    , logged
    , perDay
    , moved
    , emptied
    , catchment
    , attraction
    , Siting
    , siting
    , fish
    )

{-| 池に沈めた罠1個。

入ったザリガニは、回収するまで中に残る。いっぱいになると、それ以上入らない。
回収はプレイヤーがクリックでする。「罠を任せる」を習得すると、協力者が毎日すませる。

回収すれば餌も入れ替わるものとし、餌の古さや、中での共食い・逃げ出しは扱わない（現実の罠は、日がたつと餌が効かなくなる）。

-}

import Domain.Crayfish as Crayfish exposing (Census)
import Domain.Management exposing (Gear(..), TrapKind(..))
import Domain.Pond exposing (Shore(..))


type Trap
    = Trap { kind : TrapKind, gear : Gear, inside : Census, log : List Float } -- log：最近の7日に入った数（新しい順）。いっぱいで休んだ日は除く


{-| 中に大きな個体がいるとき、小さな個体がどうするか
-}
type Crowding
    = SmallOnesAvoid -- 怖がって入らない
    | NoEffect


type alias Spec =
    { adultQ : Float
    , juvenileQ : Float
    , adultCap : Float -- 1日に入る成体（M・L）の上限
    , juvenileCap : Float -- 1日に入る稚ザリガニ・Sの上限
    , capacity : Float -- 入りきる数（匹）。かご罠は、改良するまでは `plainCapacity`
    , crowding : Crowding
    , pull : Float -- 周りから呼び寄せる強さ（活発なとき）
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
            { adultQ = 1.0, juvenileQ = 0.06, adultCap = 20, juvenileCap = 10, capacity = 30, crowding = SmallOnesAvoid, pull = 5, reach = 0 }

        ContinuousTrap ->
            { adultQ = 0.8, juvenileQ = 0.015, adultCap = 60, juvenileCap = 40, capacity = 200, crowding = NoEffect, pull = 12, reach = 1 }



{-| 罠を置く
-}
set : Gear -> TrapKind -> Trap
set gear k =
    Trap { kind = k, gear = gear, inside = Crayfish.empty, log = [] }


{-| 道具の改良を、置いてある罠にも反映する
-}
regear : Gear -> Trap -> Trap
regear gear (Trap t) =
    Trap { t | gear = gear }


{-| かご罠を連続捕獲装置に改造する
-}
upgrade : Trap -> Trap
upgrade (Trap t) =
    Trap { t | kind = ContinuousTrap }


{-| 細かい網目による、区分ごとの捕れやすさの倍率。
網目から逃げていたM（2.5倍）と、稚ザリガニ・S（1.9倍）が罠に残る。
5mm目の網を足すと、罠で捕れる大きさの個体が全体の2.3%から10.1%に増えたが、それでも罠では駆除できない
とされた（Chadwick ほか 2021）。倍率は仮定で、罠だけでは根絶しにくい強さにしてある
-}
meshFactor : Trap -> Crayfish.Class -> Float
meshFactor (Trap t) cl =
    case ( t.gear, cl ) of
        ( StrongBaitFineMesh, Crayfish.Adult Crayfish.Medium _ ) ->
            2.5

        ( StrongBaitFineMesh, Crayfish.Juvenile ) ->
            1.9

        ( StrongBaitFineMesh, Crayfish.Subadult ) ->
            1.9

        _ ->
            1


strongBait : Gear -> Bool
strongBait gear =
    gear /= PlainGear


{-| においの強い餌による、誘う力の倍率（仮定）
-}
lureBoost : Trap -> Float
lureBoost (Trap t) =
    if strongBait t.gear then
        1.6

    else
        1


{-| いま中にいるザリガニ
-}
holding : Trap -> Census
holding (Trap t) =
    t.inside


{-| いま中にいる数
-}
held : Trap -> Float
held =
    holding >> Crayfish.total


{-| どれだけ埋まっているか（0〜1）
-}
fullness : Trap -> Float
fullness trap =
    held trap / capacity trap


{-| 新しく入った分を足す
-}
fill : Census -> Trap -> Trap
fill entered (Trap t) =
    Trap { t | inside = Crayfish.add t.inside entered }


{-| その日に入った数を書きとめる。`before` は、その日の始めの罠。
ほとんどいっぱいで休んでいた日は、場所の良し悪しが分からないので書かない
-}
logged : Trap -> Trap -> Trap
logged before ((Trap t) as after) =
    if fullness before > 0.9 then
        after

    else
        Trap { t | log = List.take 7 (held after - held before :: t.log) }


{-| 最近の7日の、1日あたりに入った数。いまの場所に置いてから3日たつまでは、まだ分からない
-}
perDay : Trap -> Maybe Float
perDay (Trap t) =
    if List.length t.log < 3 then
        Nothing

    else
        Just (List.sum t.log / toFloat (List.length t.log))


{-| 別の場所へ移した：記録をつけ直す
-}
moved : Trap -> Trap
moved (Trap t) =
    Trap { t | log = [] }


emptied : Trap -> Trap
emptied (Trap t) =
    Trap { t | inside = Crayfish.empty }


kind : Trap -> TrapKind
kind (Trap t) =
    t.kind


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


{-| 改良する前のかご罠に入りきる数
-}
plainCapacity : Float
plainCapacity =
    15


capacity : Trap -> Float
capacity (Trap t) =
    case ( t.kind, t.gear ) of
        ( CageTrap, PlainGear ) ->
            plainCapacity

        _ ->
            (spec t.kind).capacity


{-| あと何匹入るか
-}
space : Census -> Trap -> Float
space inside trap =
    max 0 (capacity trap - Crayfish.total inside)


{-| 周囲からザリガニを引き寄せる強さ（移動の重み）。
餌のにおいで誘うので、活発な時期ほど強く効く。
岸際を歩き回る個体を呼び込むので、岸から離れた所ほど弱い。いっぱいの罠は誘わない
-}
attraction : Float -> Siting -> Trap -> Float
attraction act place ((Trap t) as trap) =
    if space t.inside trap < 0.5 then
        1

    else
        1 + (spec t.kind).pull * act * lureBoost trap * siting place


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


{-| 1日分の捕獲。マスにいる個体から、罠に入る数。
`inside` は、もう中にいる数（呼び込む範囲が広い罠は、何マスかから順に捕るので、その日にほかのマスから入った分も含む）
-}
fish : Float -> Siting -> { inside : Census, here : Census } -> Trap -> Census
fish activity place { inside, here } ((Trap t) as trap) =
    let
        s =
            spec t.kind

        k =
            activity * lureBoost trap * siting place

        left =
            space inside trap

        -- 区分ごとに、入ろうとする数
        willing =
            Crayfish.map
                (\cl v -> v * (1 - e ^ (-(Crayfish.catchRate Crayfish.Baited { adult = s.adultQ, juvenile = s.juvenileQ } cl * meshFactor trap cl) * k)))
                here

        willingAdults =
            Crayfish.adultsTotal willing

        ca =
            min (min s.adultCap left) willingAdults

        deterrence =
            case s.crowding of
                SmallOnesAvoid ->
                    -- その日に入った成体と、すでに中にいる成体の両方を怖がる
                    e ^ (-(ca + Crayfish.adultsTotal inside) / 3)

                NoEffect ->
                    1

        willingYoung =
            Crayfish.immature willing * deterrence

        cj =
            min (min s.juvenileCap (left - ca)) willingYoung

        -- 入れる数に上限があるので、成体（M・L）と成熟前（稚ザリガニ・S）それぞれの中で区分の比に配分する
        share part whole =
            if whole > 0 then
                part / whole

            else
                0
    in
    Crayfish.map
        (\cl v ->
            if Crayfish.isAdult cl then
                v * share ca willingAdults

            else
                v * deterrence * share cj willingYoung
        )
        willing

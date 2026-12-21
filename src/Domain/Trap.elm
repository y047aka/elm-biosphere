module Domain.Trap exposing
    ( Trap
    , Held
    , set
    , kind
    , held
    , count
    , soakDays
    , bait
    , room
    , isFull
    , autoFed
    , maxDepth
    , catchment
    , attraction
    , Siting
    , siting
    , sitingFor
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

import Domain.Management exposing (TrapKind(..))
import Domain.Pond exposing (Shore(..))


{-| 罠の中にいるザリガニ
-}
type alias Held =
    { adults : Float, juveniles : Float }


type Trap
    = Trap { kind : TrapKind, held : Held, soak : Int }


{-| 中に大きな個体がいるとき、小さな個体がどうするか
-}
type Crowding
    = SmallOnesAvoid -- 怖がって入らない
    | NoEffect


{-| 餌の入れ方
-}
type Feeder
    = ByHand -- 引き上げのときに入れ替える。日がたつと効かなくなる
    | AutoFeeder -- 水上の給餌器が毎日落とすので、いつも新しい


type alias Spec =
    { adultQ : Float
    , juvenileQ : Float
    , adultCap : Float -- 1日に入る成体の上限
    , juvenileCap : Float -- 1日に入る稚ザリの上限
    , capacity : Float -- 罠に入りきる数（成体換算。稚ザリは0.3匹分）
    , crowding : Crowding
    , feeder : Feeder
    , pull : Float -- 周りから呼び寄せる強さ（活発で餌が新しいとき）
    , maxDepth : Maybe Float -- 置ける水深の上限（m）
    , reach : Int -- 何マス先の個体まで呼び込んで捕るか（0なら置いたマスだけ）
    }


{-| 罠の捕獲特性。

  - かご罠：餌で誘う。大型個体に偏り、中に大きな個体がいると小さな個体が入らなくなる
    （農林水産省・自治体の防除手引き）。
  - 入口ネット付きアナゴカゴ：入口のネットで大型個体を締め出す（同手引き）。
  - 連続捕獲装置：明るい部屋（餌）と暗い部屋をつなぎ、水上の自動給餌器が毎日餌を落とす。
    餌を食べた個体は暗い部屋へ移って戻れないので、入口の部屋はいつも空いていて、
    中の成体が稚ザリを遠ざけることもない。高密度の池では1週間で1台50〜200匹、
    従来の罠の約5倍。呼び寄せる範囲は半径10〜20m。水深1m未満に置く
    （シナイモツゴ郷の会の発表要旨 2016〜2020）。

-}
spec : TrapKind -> Spec
spec k =
    case k of
        CageTrap ->
            { adultQ = 0.6, juvenileQ = 0.04, adultCap = 20, juvenileCap = 10, capacity = 30, crowding = SmallOnesAvoid, feeder = ByHand, pull = 2.5, maxDepth = Nothing, reach = 0 }

        NettedAnagoTrap ->
            { adultQ = 0.1, juvenileQ = 0.45, adultCap = 3, juvenileCap = 40, capacity = 20, crowding = NoEffect, feeder = ByHand, pull = 2.5, maxDepth = Nothing, reach = 0 }

        ContinuousTrap ->
            { adultQ = 0.5, juvenileQ = 0.01, adultCap = 60, juvenileCap = 40, capacity = 200, crowding = NoEffect, feeder = AutoFeeder, pull = 8, maxDepth = Just 1.0, reach = 1 }



{-| 新しい餌を入れて、空の罠を置く
-}
set : TrapKind -> Trap
set k =
    Trap { kind = k, held = { adults = 0, juveniles = 0 }, soak = 0 }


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
    t.held.adults + t.held.juveniles


{-| 最後に餌を入れてからの日数
-}
soakDays : Trap -> Int
soakDays (Trap t) =
    t.soak


{-| 餌の効き（0〜1）。餌を入れた日が1で、1日ごとに0.7倍
（2日目0.7、3日目0.5、1週間で約0.1）。自動給餌の罠は常に1
-}
bait : Trap -> Float
bait (Trap t) =
    case (spec t.kind).feeder of
        ByHand ->
            0.7 ^ toFloat t.soak

        AutoFeeder ->
            1


{-| 自動給餌器で餌が入れ替わる罠か
-}
autoFed : Trap -> Bool
autoFed (Trap t) =
    (spec t.kind).feeder == AutoFeeder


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


{-| その罠を置ける水深の上限（m）。どこでも置けるなら `Nothing`
-}
maxDepth : TrapKind -> Maybe Float
maxDepth k =
    (spec k).maxDepth


{-| 罠の空き（0〜1）。いっぱいなら0
-}
room : Trap -> Float
room (Trap t) =
    clamp 0 1 (1 - (t.held.adults + 0.3 * t.held.juveniles) / (spec t.kind).capacity)


isFull : Trap -> Bool
isFull trap =
    room trap < 0.05


{-| 周囲からザリガニを引き寄せる強さ（移動の重み）。
餌のにおいで誘うので、活発な時期ほど強く効き、餌が古くなると弱まる。
岸際を歩き回る個体を呼び込むので、岸から離れた所ほど弱い
-}
attraction : Float -> Siting -> Trap -> Float
attraction act place ((Trap t) as trap) =
    1 + (spec t.kind).pull * act * bait trap * sitingFor t.kind place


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


{-| 罠の種類ごとの置き場所の良し悪し。
広い範囲から呼び込む罠（連続捕獲装置）は、置ける水深であれば岸でも沖でも変わらない
-}
sitingFor : TrapKind -> Siting -> Float
sitingFor k place =
    if (spec k).reach > 0 then
        1

    else
        siting place


{-| 1日分の捕獲。マスにいる成体・稚ザリから罠に入った数を返し、罠の中身に足す
-}
fish : Float -> Siting -> Held -> Trap -> ( Held, Trap )
fish activity place here ((Trap t) as trap) =
    let
        s =
            spec t.kind

        k =
            readiness activity trap * sitingFor t.kind place

        ca =
            min (s.adultCap * room trap) (here.adults * (1 - e ^ (-s.adultQ * k)))

        deterrence =
            case s.crowding of
                SmallOnesAvoid ->
                    -- その日に入った成体と、すでに中にいる成体の両方を怖がる
                    e ^ (-(ca + t.held.adults) / 3)

                NoEffect ->
                    1

        cj =
            min (s.juvenileCap * room trap) (here.juveniles * (1 - e ^ (-s.juvenileQ * k)) * deterrence)

        entered =
            { adults = ca, juveniles = cj }
    in
    ( entered
    , Trap { t | held = { adults = t.held.adults + ca, juveniles = t.held.juveniles + cj } }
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
    ( t.held, set t.kind )

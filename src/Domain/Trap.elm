module Domain.Trap exposing
    ( Trap
    , Held
    , Lure(..)
    , set
    , kind
    , held
    , count
    , soakDays
    , bait
    , room
    , isFull
    , attraction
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


{-| 罠の中にいるザリガニ
-}
type alias Held =
    { adults : Float, juveniles : Float }


type Trap
    = Trap { kind : TrapKind, held : Held, soak : Int }


{-| 罠が周りのザリガニを引き寄せる仕組み
-}
type Lure
    = Bait -- 餌のにおいで誘う。活発な時期ほど強く効き、日がたつと弱まる
    | Shelter -- 隠れ家として入る。誘う力は弱いが、肌寒い時期にもある程度入り、餌切れもない


{-| 中に大きな個体がいるとき、小さな個体がどうするか
-}
type Crowding
    = SmallOnesAvoid -- 怖がって入らない
    | NoEffect


type alias Spec =
    { adultQ : Float
    , juvenileQ : Float
    , adultCap : Float -- 1日に入る成体の上限
    , juvenileCap : Float -- 1日に入る稚ザリの上限
    , capacity : Float -- 罠に入りきる数（成体換算。稚ザリは0.3匹分）
    , lure : Lure
    , crowding : Crowding
    , shoreBonus : Float -- 岸辺のマスに置いたときの効率の倍率
    }


{-| 罠の捕獲特性。

  - かご罠：餌で誘う。大型個体に偏り、中に大きな個体がいると小さな個体が入らなくなる
    （農林水産省・自治体の防除手引き）。
  - 入口ネット付きアナゴカゴ：入口のネットで大型個体を締め出す（同手引き）。
  - 人工巣穴トラップ：餌を使わず、隠れ家として入った個体を捕る。太さの違う筒で
    大小の個体を集められ、サイズの偏りが小さい（応用生態工学 18(2) ほか）。
    筒1本に1匹ずつ入るので、入りきる数は少ない。

-}
spec : TrapKind -> Spec
spec k =
    case k of
        CageTrap ->
            { adultQ = 0.6, juvenileQ = 0.04, adultCap = 20, juvenileCap = 10, capacity = 30, lure = Bait, crowding = SmallOnesAvoid, shoreBonus = 1 }

        NettedAnagoTrap ->
            { adultQ = 0.1, juvenileQ = 0.45, adultCap = 3, juvenileCap = 40, capacity = 20, lure = Bait, crowding = NoEffect, shoreBonus = 1 }

        ArtificialBurrow ->
            { adultQ = 0.2, juvenileQ = 0.2, adultCap = 8, juvenileCap = 15, capacity = 12, lure = Shelter, crowding = NoEffect, shoreBonus = 1.5 }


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
（2日目0.7、3日目0.5、1週間で約0.1）。餌を使わない罠は常に1
-}
bait : Trap -> Float
bait (Trap t) =
    case (spec t.kind).lure of
        Bait ->
            0.7 ^ toFloat t.soak

        Shelter ->
            1


{-| 罠の空き（0〜1）。いっぱいなら0
-}
room : Trap -> Float
room (Trap t) =
    clamp 0 1 (1 - (t.held.adults + 0.3 * t.held.juveniles) / (spec t.kind).capacity)


isFull : Trap -> Bool
isFull trap =
    room trap < 0.05


{-| 周囲からザリガニを引き寄せる強さ（移動の重み）
-}
attraction : Float -> Trap -> Float
attraction act ((Trap t) as trap) =
    case (spec t.kind).lure of
        Bait ->
            1 + 2.5 * act * bait trap

        Shelter ->
            1.5


{-| 罠への入りやすさ
-}
readiness : Float -> Trap -> Float
readiness act ((Trap t) as trap) =
    (case (spec t.kind).lure of
        Bait ->
            act * bait trap

        Shelter ->
            0.4 + 0.6 * act
    )
        * room trap


{-| 1日分の捕獲。マスにいる成体・稚ザリから罠に入った数を返し、罠の中身に足す
-}
fish : { activity : Float, onShore : Bool } -> Held -> Trap -> ( Held, Trap )
fish { activity, onShore } here ((Trap t) as trap) =
    let
        s =
            spec t.kind

        k =
            readiness activity trap
                * (if onShore then
                    s.shoreBonus

                   else
                    1
                  )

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

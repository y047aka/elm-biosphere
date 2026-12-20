module Domain.Management exposing
    ( Charge
    , ChargeSpec
    , Command(..)
    , Crew
    , Gear(..)
    , Refusal(..)
    , TrapKind(..)
    , WaterRegime(..)
    , allGear
    , catchOffsets
    , chargeOf
    , chargeSpec
    , drawdown
    , gearDescription
    , gearLabel
    , initialCrew
    , kaiboriSeason
    , nextLockedGear
    , recharge
    , rechargeSpeed
    , refusalText
    , trapLabel
    , trapLimit
    , unlockAt
    , unlocked
    , useCharge
    , waterLabel
    )

{-| 駆除活動（人・道具・水管理）のモデル。

ゲーミフィケーション：最初は「手づかみ」だけ。
ザリガニの累計捕獲数に応じて、より効率のよい道具や活動が順にアンロックされる。

-}

import Dict exposing (Dict)
import Domain.Calendar as Calendar exposing (Date)
import Domain.Pond as Pond



-- GEAR / UNLOCKS


type Gear
    = Hands
    | DipNet
    | FishingDerby
    | CageTraps
    | Seine
    | BurrowTraps
    | Drawdown
    | NettedAnagoTraps


allGear : List Gear
allGear =
    [ Hands, DipNet, FishingDerby, CageTraps, Seine, BurrowTraps, Drawdown, NettedAnagoTraps ]


{-| アンロックに必要な累計捕獲数
-}
unlockAt : Gear -> Int
unlockAt gear =
    case gear of
        Hands ->
            0

        DipNet ->
            40

        FishingDerby ->
            150

        CageTraps ->
            400

        Seine ->
            800

        BurrowTraps ->
            1000

        Drawdown ->
            1500

        NettedAnagoTraps ->
            3000


unlocked : Float -> Gear -> Bool
unlocked caught gear =
    caught >= toFloat (unlockAt gear)


nextLockedGear : Float -> Maybe Gear
nextLockedGear caught =
    allGear |> List.filter (not << unlocked caught) |> List.head


gearLabel : Gear -> String
gearLabel gear =
    case gear of
        Hands ->
            "手づかみ"

        DipNet ->
            "たも網"

        FishingDerby ->
            "ザリガニ釣り大会"

        CageTraps ->
            "かご罠"

        Seine ->
            "目の細かい曳き網"

        BurrowTraps ->
            "人工巣穴トラップ"

        Drawdown ->
            "池干し(かいぼり)"

        NettedAnagoTraps ->
            "入口ネット付きアナゴカゴ"


gearDescription : Gear -> String
gearDescription gear =
    case gear of
        Hands ->
            "岸近くの浅瀬で、石や落ち葉の下に隠れたザリガニを手で捕まえる。深い所には届かない。"

        DipNet ->
            "網で浅場〜中深の水草ぎわをすくう。稚ザリもまとめて捕れる。"

        FishingDerby ->
            "地域の子どもたちとザリガニ釣り。岸辺の大きな個体がよく釣れ、参加者が仲間に加わることも。水温が低い時期は釣れない。"

        CageTraps ->
            "餌で誘い込むかご罠。置いておくだけで毎日捕れるが、大きな個体ばかり入る。中に大きな個体がいると、小さな個体は怖がって入らない。"

        Seine ->
            "目の細かい網を数人で横に引いて、浅場〜中深の一帯（横7×縦3マス）をさらう。罠に入りにくい稚ザリをまとめて捕れる。水草が茂っていると網が引っかかって効率が落ちる。"

        BurrowTraps ->
            "ザリガニが隠れ家に使う筒（人工巣穴）を沈めておき、入った個体を回収する。餌を使わないので周りから呼び寄せる力は弱いが、太さの違う筒を組み合わせて大小どちらの個体も捕れる。隠れ家を探す肌寒い時期にもある程度効き、岸辺に置くと効果が高い。"

        Drawdown ->
            "秋〜冬の農閑期に池の水を抜いて干す。浅場のザリガニは干上がり、残った水たまりで一網打尽にできる。ただし巣穴に潜った個体は生き残る。コイも回収される。"

        NettedAnagoTraps ->
            "アナゴカゴの入口に17〜22mm程度のネットを張り、大きな個体を入れないようにした小型個体用の罠。大きな個体を怖がらずに稚ザリが入るので、成体を減らした後の「補償的な増加」を抑えられる。"



{-| 手づかみ・網で1回に捕獲する範囲（クリックしたマスからの相対位置）
-}
catchOffsets : Gear -> List ( Int, Int )
catchOffsets gear =
    let
        box w h =
            List.concatMap (\dy -> List.map (\dx -> ( dx, dy )) (List.range -w w)) (List.range -h h)
    in
    case gear of
        -- 手づかみ：クリックしたマスだけ（1×1）
        Hands ->
            [ ( 0, 0 ) ]

        -- たも網：クリックしたマスから右下へ2×2
        DipNet ->
            [ ( 0, 0 ), ( 1, 0 ), ( 0, 1 ), ( 1, 1 ) ]

        -- 曳き網：横7×縦3
        Seine ->
            box 3 1

        _ ->
            [ ( 0, 0 ) ]



-- TRAPS


type TrapKind
    = CageTrap
    | NettedAnagoTrap
    | ArtificialBurrow


trapLabel : TrapKind -> String
trapLabel kind =
    case kind of
        CageTrap ->
            "かご罠"

        NettedAnagoTrap ->
            "小型個体用アナゴカゴ"

        ArtificialBurrow ->
            "人工巣穴トラップ"



-- PEOPLE


{-| 協力者と、道具ごとのチャージ（使用回数のストック）
-}
type alias Crew =
    { volunteers : Int
    , charges : Dict Int Charge
    }


initialCrew : Crew
initialCrew =
    { volunteers = 3, charges = Dict.empty }



-- CHARGES


{-| 道具のチャージ。`stock` 回まで続けて使え、`progress` が1に達すると1回分回復する
-}
type alias Charge =
    { stock : Int
    , progress : Float
    }


{-| ためておける回数と、1回分の回復にかかる日数（協力者3人のとき）
-}
type alias ChargeSpec =
    { max : Int
    , rechargeDays : Float
    }


{-| チャージ制の道具。罠（置ける数の上限）と池干し（年1回）は対象外
-}
chargeSpec : Gear -> Maybe ChargeSpec
chargeSpec gear =
    case gear of
        Hands ->
            Just { max = 4, rechargeDays = 1 }

        DipNet ->
            Just { max = 3, rechargeDays = 2 }

        Seine ->
            Just { max = 2, rechargeDays = 5 }

        FishingDerby ->
            Just { max = 1, rechargeDays = 21 }

        _ ->
            Nothing


gearKey : Gear -> Int
gearKey gear =
    case gear of
        Hands ->
            0

        DipNet ->
            1

        FishingDerby ->
            2

        CageTraps ->
            3

        Seine ->
            4

        BurrowTraps ->
            5

        Drawdown ->
            6

        NettedAnagoTraps ->
            7


{-| 協力者が多いほどチャージの回復が速い（3人で1倍、10人で約2倍）
-}
rechargeSpeed : Crew -> Float
rechargeSpeed crew =
    0.55 + 0.15 * toFloat crew.volunteers


{-| 現在のチャージ。まだ使っていない道具は満タン
-}
chargeOf : Gear -> Crew -> Maybe Charge
chargeOf gear crew =
    chargeSpec gear
        |> Maybe.map
            (\spec ->
                Dict.get (gearKey gear) crew.charges
                    |> Maybe.withDefault { stock = spec.max, progress = 0 }
            )


{-| 1回分使う。チャージがなければ、次の回復までの日数を添えて断る
-}
useCharge : Gear -> Crew -> Result Refusal Crew
useCharge gear crew =
    case ( chargeSpec gear, chargeOf gear crew ) of
        ( Just spec, Just c ) ->
            if c.stock > 0 then
                Ok { crew | charges = Dict.insert (gearKey gear) { c | stock = c.stock - 1 } crew.charges }

            else
                Err (NoCharge gear ((1 - c.progress) * spec.rechargeDays / rechargeSpeed crew))

        _ ->
            Ok crew


{-| 1日分の回復
-}
recharge : Crew -> Crew
recharge crew =
    let
        speed =
            rechargeSpeed crew

        step gear charges =
            case ( chargeSpec gear, chargeOf gear crew ) of
                ( Just spec, Just c ) ->
                    if c.stock >= spec.max then
                        charges

                    else
                        let
                            p =
                                c.progress + speed / spec.rechargeDays
                        in
                        if p >= 1 then
                            Dict.insert (gearKey gear) { stock = c.stock + 1, progress = if c.stock + 1 >= spec.max then 0 else p - 1 } charges

                        else
                            Dict.insert (gearKey gear) { c | progress = p } charges

                _ ->
                    charges
    in
    { crew | charges = List.foldl step crew.charges allGear }


{-| 協力者が多いほど、たくさんの罠を見回れる
-}
trapLimit : Crew -> Int
trapLimit crew =
    2 + 2 * crew.volunteers



-- WATER


{-| ため池の水管理の状態（日数は経過日数）
-}
type WaterRegime
    = Full
    | Draining Int
    | Dry Int
    | Refilling Int


drainDays : Int
drainDays =
    10


dryDays : Int
dryDays =
    21


refillDays : Int
refillDays =
    25


{-| 池干しができるのは農業用水を使わない10月中旬〜2月
-}
kaiboriSeason : Date -> Bool
kaiboriSeason date =
    Calendar.within ( 288, 59 ) date


{-| 現在の水位低下量（m）
-}
drawdown : WaterRegime -> Float
drawdown regime =
    case regime of
        Full ->
            0

        Draining d ->
            Pond.maxDrawdown * toFloat d / toFloat drainDays

        Dry _ ->
            Pond.maxDrawdown

        Refilling d ->
            Pond.maxDrawdown * (1 - toFloat d / toFloat refillDays)


waterLabel : WaterRegime -> String
waterLabel regime =
    case regime of
        Full ->
            "満水"

        Draining d ->
            "水抜き中 (" ++ String.fromInt d ++ "/" ++ String.fromInt drainDays ++ "日)"

        Dry d ->
            "池干し中 (" ++ String.fromInt d ++ "/" ++ String.fromInt dryDays ++ "日)"

        Refilling d ->
            "注水中 (" ++ String.fromInt d ++ "/" ++ String.fromInt refillDays ++ "日)"



-- COMMANDS


{-| プレイヤーの操作
-}
type Command
    = CatchAt Gear Int
    | PlaceTrap TrapKind Int
    | RemoveTrap Int
    | HoldFishingDerby
    | StartKaibori
    | ReleaseCarp


{-| 操作が実行できない理由
-}
type Refusal
    = Locked Gear
    | NoCharge Gear Float
    | OutOfSeason String
    | WaterBusy
    | TrapLimitReached Int
    | NotSubmerged
    | NotWater
    | OutOfReach


refusalText : Refusal -> String
refusalText r =
    case r of
        Locked gear ->
            gearLabel gear ++ "はまだ使えません（累計" ++ String.fromInt (unlockAt gear) ++ "匹でアンロック）"

        NoCharge gear days ->
            gearLabel gear ++ "は準備中です（あと約" ++ String.fromInt (max 1 (ceiling days)) ++ "日）。協力者が増えると準備が速くなります"

        OutOfSeason why ->
            why

        WaterBusy ->
            "池干しの最中はできません"

        TrapLimitReached n ->
            "今の協力者数で見回れる罠は" ++ String.fromInt n ++ "個までです"

        NotSubmerged ->
            "水がない場所には罠を置けません"

        NotWater ->
            "池の中を選んでください"

        OutOfReach ->
            "ここは深すぎて届きません"

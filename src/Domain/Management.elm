module Domain.Management exposing
    ( Command(..)
    , Crew
    , Gear(..)
    , Refusal(..)
    , TrapKind(..)
    , WaterRegime(..)
    , allGear
    , catchLabor
    , catchOffsets
    , drawdown
    , gearDescription
    , gearLabel
    , initialCrew
    , kaiboriCost
    , kaiboriSeason
    , laborCap
    , nextLockedGear
    , refillLabor
    , refusalText
    , trapLabel
    , trapLimit
    , unlockAt
    , unlocked
    , waterLabel
    )

{-| 駆除活動（人・道具・水管理）のモデル。

ゲーミフィケーション：最初は「手づかみ」だけ。
ザリガニの累計捕獲数に応じて、より効率のよい道具や活動が順にアンロックされる。

-}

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
        Seine ->
            box 3 1

        _ ->
            box 1 1


{-| 手づかみ・網で1回に使う人手
-}
catchLabor : Gear -> Int
catchLabor gear =
    case gear of
        Seine ->
            2

        _ ->
            1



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


{-| 協力者と、その週に使える「人手」（作業量）
-}
type alias Crew =
    { volunteers : Int
    , labor : Int
    }


initialCrew : Crew
initialCrew =
    { volunteers = 3, labor = 6 }


laborCap : Crew -> Int
laborCap crew =
    6 + 2 * crew.volunteers


{-| 毎週、協力者1人につき2の人手が補充される
-}
refillLabor : Crew -> Crew
refillLabor crew =
    { crew | labor = min (laborCap crew) (crew.labor + 2 * crew.volunteers) }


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


kaiboriCost : Int
kaiboriCost =
    12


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
    | NeedLabor Int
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

        NeedLabor n ->
            "人手が足りません（必要: " ++ String.fromInt n ++ "）。来週の補充を待ちましょう"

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

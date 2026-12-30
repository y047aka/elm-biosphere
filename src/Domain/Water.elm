module Domain.Water exposing
    ( Regime(..)
    , Event(..)
    , Winter(..)
    , advance
    , level
    , isLowered
    , isDrained
    , drawsEgrets
    , startDraining
    , kaiboriSeason
    , label
    , Clarity
    , ClarityDrivers
    , initialClarity
    , stepClarity
    , consolidate
    , turbidity
    , transparency
    , sight
    , light
    )

{-| 池の水：水位の管理（かいぼり）と、水の濁り。


# 水位

かいぼりは「満水 → 水抜き → 池干し → 注水 → 満水」と一方向に進む。
各段階の経過日数を持たせた直和型にすることで、「水抜き中なのに池干しの日数がある」
といったありえない状態を表現できないようにしている。

冬の水位下げは「満水 → 下げる → 低いまま → 戻す → 満水」と進む。池干しと違って水は残り、2月の終わりまで続く。

@docs Regime, Event, Winter, advance, level, isLowered, isDrained, drawsEgrets, startDraining, kaiboriSeason, label


# 濁り

池全体の濁り（0＝澄んでいる〜1＝泥色）と、かいぼりで締まった底泥の状態を
不透明型 `Clarity` にまとめる。外からは「1日進める」「かいぼりで底泥を締める」
「透明度・光を読む」ことしかできない。

@docs Clarity, ClarityDrivers, initialClarity, stepClarity, consolidate, turbidity, transparency, sight, light

-}

import Domain.Calendar as Calendar exposing (Date)
import Domain.Pond as Pond exposing (Footing(..), Site(..))



-- REGIME


{-| ため池の水管理の状態（Int はその段階での経過日数）
-}
type Regime
    = Full
    | Draining Int
    | Dry Int
    | Refilling Int
    | Lowering Int
    | Low Int
    | Raising Int


{-| この冬の水位をどうするか
-}
type Winter
    = LowerWater -- 途中まで下げる
    | DrainPond -- 池干しをする
    | KeepWater -- 今年は見送る


{-| 段階が切り替わった日に起こる出来事
-}
type Event
    = DryReached
    | RefillComplete
    | LevelRestored


drainDays : Int
drainDays =
    5


dryDays : Int
dryDays =
    21


refillDays : Int
refillDays =
    25


{-| 冬の水位下げで、下げる・戻すのにかかる日数
-}
lowerDays : Int
lowerDays =
    10


raiseDays : Int
raiseDays =
    20


{-| 冬の水位下げで下げる量（池干しで下げる量を1とした割合。仮定）
-}
partway : Float
partway =
    0.5


{-| 1日進める
-}
advance : Date -> Regime -> ( Regime, Maybe Event )
advance date regime =
    case regime of
        Full ->
            ( Full, Nothing )

        Draining d ->
            if d + 1 >= drainDays then
                ( Dry 0, Just DryReached )

            else
                ( Draining (d + 1), Nothing )

        Dry d ->
            if d + 1 >= dryDays then
                ( Refilling 0, Nothing )

            else
                ( Dry (d + 1), Nothing )

        Refilling d ->
            if d + 1 >= refillDays then
                ( Full, Just RefillComplete )

            else
                ( Refilling (d + 1), Nothing )

        Lowering d ->
            if d + 1 >= lowerDays then
                ( Low 0, Nothing )

            else
                ( Lowering (d + 1), Nothing )

        Low d ->
            if kaiboriSeason date then
                ( Low (d + 1), Nothing )

            else
                ( Raising 0, Nothing )

        Raising d ->
            if d + 1 >= raiseDays then
                ( Full, Just LevelRestored )

            else
                ( Raising (d + 1), Nothing )


{-| 水の管理で下げている量（m）
-}
drawdown : Site -> Regime -> Float
drawdown site regime =
    case regime of
        Full ->
            0

        Draining d ->
            Pond.maxDrawdown site * toFloat d / toFloat drainDays

        Dry _ ->
            Pond.maxDrawdown site

        Refilling d ->
            Pond.maxDrawdown site * (1 - toFloat d / toFloat refillDays)

        Lowering d ->
            partway * Pond.maxDrawdown site * toFloat d / toFloat lowerDays

        Low _ ->
            partway * Pond.maxDrawdown site

        Raising d ->
            partway * Pond.maxDrawdown site * (1 - toFloat d / toFloat raiseDays)


{-| その日の水位低下量（m）。水の管理で下げた分か、夏に農業用水で減った分
-}
level : Site -> Date -> Regime -> Float
level site date regime =
    max (drawdown site regime) (irrigated site date)


{-| 夏に、田んぼへ水を送って減る分（m）。どの池も下に田んぼがあるので、毎年起こる。
6月中旬から減り、8月にいちばん低くなり、9月下旬までに戻る（量と時期は仮定）
-}
irrigated : Site -> Date -> Float
irrigated site date =
    let
        doy =
            toFloat (Calendar.dayOfYear date)
    in
    summerDrop site * clamp 0 1 (min ((doy - 165) / 40) ((265 - doy) / 30))


{-| いちばん減ったときの量（m、仮定）。棚田の小さな池は浅いので、少なくする
-}
summerDrop : Site -> Float
summerDrop site =
    case site of
        TerracePond ->
            0.1

        _ ->
            0.25


{-| 水を抜いている・干している最中（生きものが干上がる期間）
-}
isLowered : Regime -> Bool
isLowered regime =
    case regime of
        Draining _ ->
            True

        Dry _ ->
            True

        _ ->
            False


{-| サギが来るか：冬の水位下げで浅くしている間と、池干しの水抜きから注水まで
-}
drawsEgrets : Regime -> Bool
drawsEgrets regime =
    case regime of
        Low _ ->
            True

        _ ->
            isDrained regime


{-| 池干しの途中か（水抜きから、満水に戻るまで）。罠は引き上げてあり、池では作業ができない
-}
isDrained : Regime -> Bool
isDrained regime =
    case regime of
        Refilling _ ->
            True

        _ ->
            isLowered regime


{-| 池干しを始める。冬の水位下げの途中なら、下がった所から続ける
-}
startDraining : Regime -> Regime
startDraining regime =
    case regime of
        Low _ ->
            Draining (ceiling (partway * toFloat drainDays))

        _ ->
            Draining 0


{-| 池干しができるのは農業用水を使わない10月中旬〜2月
-}
kaiboriSeason : Date -> Bool
kaiboriSeason date =
    Calendar.within ( 288, 59 ) date


label : Regime -> String
label regime =
    case regime of
        Full ->
            "満水"

        Draining d ->
            "水抜き中 (" ++ String.fromInt d ++ "/" ++ String.fromInt drainDays ++ "日)"

        Dry d ->
            "池干し中 (" ++ String.fromInt d ++ "/" ++ String.fromInt dryDays ++ "日)"

        Refilling d ->
            "注水中 (" ++ String.fromInt d ++ "/" ++ String.fromInt refillDays ++ "日)"

        Lowering d ->
            "水位を下げ中 (" ++ String.fromInt d ++ "/" ++ String.fromInt lowerDays ++ "日)"

        Low _ ->
            "水位を下げている（2月末まで）"

        Raising d ->
            "水位を戻し中 (" ++ String.fromInt d ++ "/" ++ String.fromInt raiseDays ++ "日)"



-- CLARITY


{-| 池の濁り。`turbidity` は 0〜1、`settled` はかいぼりで締まった底泥（1→0へ3年で戻る）
-}
type Clarity
    = Clarity { turbidity : Float, settled : Float }


initialClarity : Clarity
initialClarity =
    Clarity { turbidity = 0.5, settled = 0 }


{-| 濁りを決める要因
-}
type alias ClarityDrivers =
    { regime : Regime
    , activity : Float
    , crayfishDensity : Float -- 1マスあたり（稚ザリは0.3匹換算）
    , carp : Float
    , plantCover : Float
    }


{-| 濁りを1日分進める。
ザリガニが泥をかき回し、コイが底を掘り返すと濁る。水草は泥を押さえ、栄養を取り込んで水を澄ませる。
かいぼりで底泥を干すと、泥が締まって数年は濁りにくくなる（徐々に元に戻る）
-}
stepClarity : ClarityDrivers -> Clarity -> Clarity
stepClarity d (Clarity c) =
    let
        target =
            case d.regime of
                Draining _ ->
                    0.9

                Dry _ ->
                    c.turbidity

                Refilling _ ->
                    0.7

                _ ->
                    clamp 0.05
                        1
                        (0.35 * (1 - 0.6 * c.settled)
                            + 0.6 * d.activity * d.crayfishDensity / (d.crayfishDensity + 4)
                            + 0.35 * d.carp / (d.carp + 3)
                            - 0.55 * d.plantCover
                        )
    in
    Clarity
        { turbidity = c.turbidity + 0.04 * (target - c.turbidity)
        , settled = max 0 (c.settled - 1 / (3 * 365))
        }


{-| かいぼりで干した底泥が締まる
-}
consolidate : Clarity -> Clarity
consolidate (Clarity c) =
    Clarity { c | settled = 1 }


turbidity : Clarity -> Float
turbidity (Clarity c) =
    c.turbidity


{-| 透明度（cm）。池のいちばん深い所は約150cm
-}
transparency : Clarity -> Float
transparency (Clarity c) =
    15 + 135 * (1 - c.turbidity) ^ 1.5


{-| 手や網で探るときの、ザリガニの見つけやすさ（倍率、仮定）。
始めの池（透明度60cm）で1倍。濁ると下がり、澄むほど上がる
-}
sight : Clarity -> Float
sight c =
    clamp 0.6 1.75 (0.5 + transparency c / 120)


{-| 水底に届く光（0〜1）。濁っているほど、深いほど暗い
-}
light : Clarity -> Footing -> Float
light (Clarity c) foot =
    case foot of
        Submerged d ->
            clamp 0.05 1 (1 - c.turbidity * (0.4 + 0.9 * d))

        Exposed ->
            1

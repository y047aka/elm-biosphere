module Domain.Library.Numbers exposing
    ( spawnPeriod, broodSuccess, broodSize
    , hidingBelow
    , cellSide, adultMobility
    )

{-| 「資料」の文に入れる、ゲームの数値。計算に使っている値から作るので、調整しても文とずれない。

docs/research/ の 🎮 の文に `{broodSuccess}` のように書くと、ここの値に置きかわる。

@docs spawnPeriod, broodSuccess, broodSize
@docs hidingBelow
@docs cellSide, adultMobility

-}

import Domain.Calendar as Calendar
import Domain.Crayfish as Crayfish
import Domain.Patch as Patch
import Domain.Pond as Pond


{-| 産卵の時期（7月下旬から10月下旬）
-}
spawnPeriod : String
spawnPeriod =
    Calendar.partOfMonth Crayfish.spawnPeriod.from ++ "から" ++ Calendar.partOfMonth Crayfish.spawnPeriod.to


{-| 子を放せる母親の割合（4割）
-}
broodSuccess : String
broodSuccess =
    share Crayfish.broodSuccess


{-| 1匹が一度に放す子の数（200〜400匹）
-}
broodSize : String
broodSize =
    String.fromFloat Crayfish.broodSize.low ++ "〜" ++ String.fromFloat Crayfish.broodSize.high ++ "匹"


{-| 巣穴にこもり始める水温（13℃）
-}
hidingBelow : String
hidingBelow =
    String.fromFloat Crayfish.hidingBelow ++ "℃"


{-| マスの一辺（2.5m）
-}
cellSide : String
cellSide =
    String.fromFloat Pond.cellSide ++ "m"


{-| 1日に隣のマスへ動く成体の割合の上限（6割）
-}
adultMobility : String
adultMobility =
    share Patch.adultMobility


{-| 0.4 → 4割、0.45 → 45%
-}
share : Float -> String
share x =
    let
        percent =
            round (100 * x)
    in
    if modBy 10 percent == 0 then
        String.fromInt (percent // 10) ++ "割"

    else
        String.fromInt percent ++ "%"

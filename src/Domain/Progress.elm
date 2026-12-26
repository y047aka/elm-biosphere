module Domain.Progress exposing
    ( Goal
    , Phase(..)
    , phase
    , recovered
    , recoveryGoals
    , Aim(..)
    , aim
    , years
    , quietDays
    )

{-| 駆除の段階とクリア条件。
-}

import Domain.Natives as Natives exposing (Native(..), Natives)
import Domain.Pond as Pond exposing (Site(..))


{-| 池ごとの目標
-}
type Aim
    = Recover -- 低密度に抑えて、生態系を回復させる（根絶でも達成）
    | Protect -- 入ってくるザリガニから、いまいる生きものを守る
    | Eradicate -- 根絶し、いなくなったことを確かめる


aim : Site -> Aim
aim site =
    case site of
        ValleyPond ->
            Recover

        TerracePond ->
            Eradicate

        VillagePond ->
            Protect

        FringePond ->
            Protect


{-| 総合評価までの年数
-}
years : Site -> Int
years site =
    case site of
        ValleyPond ->
            5

        TerracePond ->
            3

        VillagePond ->
            3

        FringePond ->
            1


{-| 根絶したかを一斉に調べるまでに要る、1匹も捕れない日の数（ザリガニの動く季節だけ数える。日数は仮定）
-}
quietDays : Int
quietDays =
    30


{-| 駆除の段階（成体数が当初の何割か）
-}
type Phase
    = HighDensity
    | Declining
    | LowDensity
    | Eradicated


phase : { initialAdults : Float, adults : Float, total : Float } -> Phase
phase { initialAdults, adults, total } =
    let
        ratio =
            adults / max 1 initialAdults
    in
    if total <= 0 then
        Eradicated

    else if ratio < 0.1 then
        LowDensity

    else if ratio < 0.5 then
        Declining

    else
        HighDensity


type alias Goal =
    { label : String
    , current : Float
    , target : Float
    , unit : String
    }


{-| 生態系回復のクリア条件
-}
recoveryGoals : Site -> { plantCover : Float, natives : Natives } -> List Goal
recoveryGoals site { plantCover, natives } =
    let
        -- 里の池は、いまいる生きものを守る池なので、はじめの夏のおよそ7割を目安にする（回復の目安に掛ける倍率。割合は仮定）
        keeping k =
            if site == VillagePond then
                k

            else
                1

        nativeGoal k n =
            { label = Natives.label n
            , current = Natives.get n natives
            , target = keeping k * Natives.target (Pond.roominess site) n
            , unit = "匹"
            }
    in
    [ { label = "水草の被度", current = plantCover * 100, target = keeping 1.5 * 35, unit = "%" }
    , nativeGoal 3.1 Medaka
    , nativeGoal 2.2 Dragonfly
    , nativeGoal 2.9 DivingBeetle
    , nativeGoal 3.4 WaterScorpion
    ]


recovered : List Goal -> Bool
recovered =
    List.all (\g -> g.current >= g.target)

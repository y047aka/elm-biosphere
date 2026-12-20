module Domain.Progress exposing
    ( Goal
    , Phase(..)
    , phase
    , phaseDescription
    , phaseLabel
    , recovered
    , recoveryGoals
    )

{-| 駆除の段階とクリア条件。
-}

import Domain.Natives as Natives exposing (Native(..), Natives)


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


phaseLabel : Phase -> String
phaseLabel p =
    case p of
        HighDensity ->
            "高密度"

        Declining ->
            "減少中"

        LowDensity ->
            "低密度"

        Eradicated ->
            "根絶"


phaseDescription : Phase -> String
phaseDescription p =
    case p of
        HighDensity ->
            "ザリガニが池を支配している"

        Declining ->
            "成体が当初の半分以下"

        LowDensity ->
            "成体が当初の1割以下"

        Eradicated ->
            "ザリガニがいなくなった"


type alias Goal =
    { label : String
    , current : Float
    , target : Float
    , unit : String
    }


{-| 生態系回復のクリア条件
-}
recoveryGoals : { plantCover : Float, natives : Natives } -> List Goal
recoveryGoals { plantCover, natives } =
    let
        nativeGoal n =
            { label = Natives.label n
            , current = Natives.get n natives
            , target = Natives.target n
            , unit = "匹"
            }
    in
    [ { label = "水草の被度", current = plantCover * 100, target = 35, unit = "%" }
    , nativeGoal Medaka
    , nativeGoal Dragonfly
    , nativeGoal DivingBeetle
    , nativeGoal WaterScorpion
    ]


recovered : List Goal -> Bool
recovered =
    List.all (\g -> g.current >= g.target)

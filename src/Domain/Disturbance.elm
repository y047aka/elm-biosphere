module Domain.Disturbance exposing
    ( Disturbance
    , none
    , disturb
    , calmDown
    , catchability
    )

{-| ザリガニの警戒（同じ場所を続けて探すと隠れて捕れにくくなる）。

マスごとの「驚かされた回数」を不透明型に閉じ込め、
外からは「探した」「1日たった」「どれだけ捕れやすいか」だけを扱う。

-}

import Dict exposing (Dict)


type Disturbance
    = Disturbance (Dict Int Float)


none : Disturbance
none =
    Disturbance Dict.empty


{-| 探したマスの警戒を1段階強める
-}
disturb : List Int -> Disturbance -> Disturbance
disturb cells (Disturbance d) =
    Disturbance (List.foldl (\i acc -> Dict.update i (\v -> Just (Maybe.withDefault 0 v + 1)) acc) d cells)


{-| 1日たつと警戒が1/4まで薄れる（2〜3日でほぼ元通り）
-}
calmDown : Disturbance -> Disturbance
calmDown (Disturbance d) =
    Disturbance (d |> Dict.map (\_ v -> v * 0.25) |> Dict.filter (\_ v -> v > 0.05))


{-| そのマスのザリガニの捕れやすさ。探すたびに半分になる
-}
catchability : Int -> Disturbance -> Float
catchability i (Disturbance d) =
    0.5 ^ Maybe.withDefault 0 (Dict.get i d)

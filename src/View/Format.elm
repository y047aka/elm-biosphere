module View.Format exposing
    ( fixed1, int
    , pct
    , approx
    , pixels
    , sightText
    , clarityText
    )

{-| 画面に出す数と、その言いかえ
-}

import Domain.Report as Report


pixels : Float -> String
pixels v =
    String.fromInt (round v) ++ "px"


{-| 小数第1位まで（5 → 5.0）
-}
fixed1 : Float -> String
fixed1 v =
    let
        tenths =
            round (v * 10)
    in
    String.fromInt (tenths // 10) ++ "." ++ String.fromInt (modBy 10 tenths)


{-| 推定した数
-}
approx : Float -> String
approx =
    Report.approximate >> String.fromInt


sightText : Float -> String
sightText sight =
    if sight < 0.9 then
        "低い"

    else if sight < 1.2 then
        "ふつう"

    else
        "高い"


clarityText : Float -> String
clarityText cm =
    if cm < 30 then
        "泥色"

    else if cm < 60 then
        "濁っている"

    else if cm < 100 then
        "やや澄んでいる"

    else
        "底まで見える"


pct : Float -> String
pct ratio =
    String.fromFloat (100 * clamp 0 1 ratio) ++ "%"


int : Float -> String
int x =
    String.fromInt (round x)

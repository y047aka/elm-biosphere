module Domain.Calendar exposing
    ( Date
    , Season(..)
    , dayOfYear
    , daysElapsed
    , format
    , formatDay
    , yesterday
    , isSeasonStart
    , gameYear
    , isWeekStart
    , month
    , next
    , season
    , seasonLabel
    , start
    , waterTemperature
    , within
    )

{-| ゲーム内の暦と水温。

1日 = 1ステップ。ゲームは5月1日（1年目）から始まる。
ため池の水温は年周期の正弦波で近似する（1月下旬に約5℃、7月下旬に約27℃）。
関東〜東北南部の浅いため池の表層水温を想定している。

-}


{-| ゲーム開始からの経過日数を包む不透明型。
-}
type Date
    = Date Int


type Season
    = Spring
    | Summer
    | Autumn
    | Winter


{-| 5月1日 = 年初から120日目（0始まり）
-}
startOffset : Int
startOffset =
    120


start : Date
start =
    Date 0


next : Date -> Date
next (Date d) =
    Date (d + 1)


{-| 前の日（始まりの日より前にはならない）
-}
yesterday : Date -> Date
yesterday (Date d) =
    Date (max 0 (d - 1))


daysElapsed : Date -> Int
daysElapsed (Date d) =
    d


{-| 1月1日を0とする通日（0〜364）
-}
dayOfYear : Date -> Int
dayOfYear (Date d) =
    modBy 365 (d + startOffset)


{-| ゲーム開始（5月）から数えた「何年目」か
-}
gameYear : Date -> Int
gameYear (Date d) =
    d // 365 + 1


isWeekStart : Date -> Bool
isWeekStart (Date d) =
    modBy 7 d == 0


monthStarts : List Int
monthStarts =
    [ 0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334 ]


{-| 1〜12
-}
month : Date -> Int
month date =
    let
        doy =
            dayOfYear date
    in
    List.length (List.filter (\s -> s <= doy) monthStarts)


dayOfMonth : Date -> Int
dayOfMonth date =
    let
        doy =
            dayOfYear date

        m =
            month date

        monthStart =
            monthStarts |> List.drop (m - 1) |> List.head |> Maybe.withDefault 0
    in
    doy - monthStart + 1


season : Date -> Season
season date =
    case month date of
        3 ->
            Spring

        4 ->
            Spring

        5 ->
            Spring

        6 ->
            Summer

        7 ->
            Summer

        8 ->
            Summer

        9 ->
            Autumn

        10 ->
            Autumn

        11 ->
            Autumn

        _ ->
            Winter


{-| 季節が変わった日か（3・6・9・12月の1日）
-}
isSeasonStart : Date -> Bool
isSeasonStart date =
    season date /= season (yesterday date)


seasonLabel : Season -> String
seasonLabel s =
    case s of
        Spring ->
            "春"

        Summer ->
            "夏"

        Autumn ->
            "秋"

        Winter ->
            "冬"


{-| 通日の範囲 [from, to]（年をまたぐ範囲も可）に入っているか
-}
within : ( Int, Int ) -> Date -> Bool
within ( from, to ) date =
    let
        doy =
            dayOfYear date
    in
    if from <= to then
        doy >= from && doy <= to

    else
        doy >= from || doy <= to


{-| 表層水温（℃）
-}
waterTemperature : Date -> Float
waterTemperature date =
    let
        doy =
            toFloat (dayOfYear date)
    in
    16 - 11 * cos (2 * pi * (doy - 25) / 365)


format : Date -> String
format date =
    String.fromInt (gameYear date) ++ "年目 " ++ formatDay date


formatDay : Date -> String
formatDay date =
    String.fromInt (month date)
        ++ "月"
        ++ String.fromInt (dayOfMonth date)
        ++ "日"

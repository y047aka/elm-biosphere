module Domain.Calendar exposing
    ( Date
    , Season(..)
    , dayOfYear
    , daysElapsed
    , format
    , formatDay
    , yesterday
    , isSeasonStart
    , isMonthStart
    , gameYear
    , seasonYear
    , firstYear
    , nextSpring
    , add
    , daysBetween
    , isWeekStart
    , month
    , partOfMonth
    , next
    , season
    , seasonLabel
    , start
    , waterTemperature
    , waterTemperatureAt
    , within
    )

{-| ゲーム内の暦と水温。

1日 = 1ステップ。ゲームは5月1日（1年目）から始まる。
次の池へ進むと、次の年の5月1日から始まり、年の数えかたは続く。
ため池の水温は年周期の正弦波で近似する（1月下旬に約5℃、7月下旬に約27℃）。
関東〜東北南部の浅いため池の表層水温を想定している。

-}


{-| いまの池で始めてからの日数と、その池に来るまでにたった年数を包む不透明型。
-}
type Date
    = Date { day : Int, before : Int }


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
    Date { day = 0, before = 0 }


next : Date -> Date
next =
    add 1


{-| `n` 日あと
-}
add : Int -> Date -> Date
add n (Date d) =
    Date { d | day = d.day + n }


{-| 次の池で始める日：次に来る年の5月1日
-}
nextSpring : Date -> Date
nextSpring date =
    Date { day = 0, before = gameYear date }


{-| 2つの日の間の日数（池が違っていてもよい）
-}
daysBetween : Date -> Date -> Int
daysBetween (Date a) (Date b) =
    (b.before * 365 + b.day) - (a.before * 365 + a.day)


{-| 前の日（始まりの日より前にはならない）
-}
yesterday : Date -> Date
yesterday (Date d) =
    Date { d | day = max 0 (d.day - 1) }


daysElapsed : Date -> Int
daysElapsed (Date d) =
    d.day


{-| 1月1日を0とする通日（0〜364）
-}
dayOfYear : Date -> Int
dayOfYear (Date d) =
    modBy 365 (d.day + startOffset)


{-| ゲーム開始（5月）から数えた「何年目」か
-}
gameYear : Date -> Int
gameYear (Date d) =
    d.before + d.day // 365 + 1


{-| その日の季節が何年目のものか。年は5月1日に改まるので、3〜5月の春は、終わる日（5月31日）の年で数える
-}
seasonYear : Date -> Int
seasonYear date =
    if month date == 3 || month date == 4 then
        gameYear date + 1

    else
        gameYear date


{-| いまの池で始めた年
-}
firstYear : Date -> Int
firstYear (Date d) =
    d.before + 1


isWeekStart : Date -> Bool
isWeekStart (Date d) =
    modBy 7 d.day == 0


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


{-| 通日（1月1日を0とする）を「7月下旬」のように表す
-}
partOfMonth : Int -> String
partOfMonth doy =
    let
        started =
            List.filter (\s -> s <= doy) monthStarts

        day =
            doy - (List.maximum started |> Maybe.withDefault 0) + 1
    in
    String.fromInt (List.length started)
        ++ "月"
        ++ (if day <= 10 then
                "上旬"

            else if day <= 20 then
                "中旬"

            else
                "下旬"
           )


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


{-| 月が変わった日か
-}
isMonthStart : Date -> Bool
isMonthStart date =
    dayOfMonth date == 1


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
waterTemperature =
    waterTemperatureAt 0


{-| 池の平均の水深より `deeper` m 深い所の水温（浅い所は負の数）。
浅い所は早く温まって早く冷え、夏と冬の差も大きい。遅れ（1mで12日）と差の縮み方（1mで15%）は仮定
-}
waterTemperatureAt : Float -> Date -> Float
waterTemperatureAt deeper date =
    let
        doy =
            toFloat (dayOfYear date)
    in
    16 - 11 * (1 - 0.15 * deeper) * cos (2 * pi * (doy - 25 - 12 * deeper) / 365)


format : Date -> String
format date =
    String.fromInt (gameYear date) ++ "年目 " ++ formatDay date


formatDay : Date -> String
formatDay date =
    String.fromInt (month date)
        ++ "月"
        ++ String.fromInt (dayOfMonth date)
        ++ "日"

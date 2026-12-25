module Domain.Trouble exposing
    ( Trouble(..), all, remedies
    , Signs, arising
    , icon, headline, explanation
    )

{-| 池の困りごと：駆除を進めるうちに池に現れる問題と、それに効くスキル。

困りごとは知らせるだけで、習得の条件にも費用にも影響しない。
なぜその手だてが要るのかを、池の出来事から伝えるためにある（docs/design/troubles.md）。

@docs Trouble, all, remedies


# 気づく条件

@docs Signs, arising


# 言葉

@docs icon, headline, explanation

-}

import Domain.Skill exposing (Skill(..))


type Trouble
    = StillMany -- 捕っても減らない
    | OutOfReach -- 手の届かない深さに残る
    | ShootsEaten -- 水草の芽が食べられる
    | InsectsFading -- 水生昆虫が減る
    | SmallOnesLeft -- 小さな成体ばかり残る
    | MothersHidden -- メスが巣穴にこもる
    | BareAutumn -- 水草が戻らないまま秋になる
    | HardToFind -- 数が減って見つけにくい


{-| 同じ週にいくつも起きたときに、先に知らせる順。季節の限られるものを先にする
-}
all : List Trouble
all =
    [ MothersHidden
    , BareAutumn
    , ShootsEaten
    , StillMany
    , OutOfReach
    , SmallOnesLeft
    , InsectsFading
    , HardToFind
    ]


{-| 効く見込みのあるスキル（先に挙げたものほど、直接に効く）
-}
remedies : Trouble -> List Skill
remedies trouble =
    case trouble of
        StillMany ->
            [ CageTrapping, DipNetting, RemovalClub, SureHands ]

        OutOfReach ->
            [ DipNetting ]

        ShootsEaten ->
            [ WeedFence ]

        InsectsFading ->
            [ RefugeTub ]

        SmallOnesLeft ->
            [ DipNetting, BetterCages ]

        MothersHidden ->
            [ BurrowDigging ]

        BareAutumn ->
            [ DrainingTogether ]

        HardToFind ->
            [ ReadingCover ]


{-| 週に1度、池を見て回って分かること
-}
type alias Signs =
    { dayOfYear : Int
    , adultsShare : Float -- 成体の数（始めを1とする）
    , adultsTrend : Float -- 4週間前の成体の数を1としたときの、いまの数
    , caughtLately : Float -- この4週間で捕った数
    , shallows : Float -- 手の届く浅場の、1マスあたりのザリガニ
    , deeper : Float -- 手の届かない中深（40cm〜1m）の、1マスあたりのザリガニ
    , largeShare : Float -- 成体のうち、大きな成体の割合
    , brooding : Float -- 巣穴で卵や子を抱えているメス
    , broodingShare : Float -- 成体のうち、そのメスの割合
    , plantCover : Float
    , plantGrowth : Float -- この4週間で増えた水草の被度
    , waterScorpions : Float
    }


{-| その困りごとが起きているか（しきい値はどれもゲームとしての仮定）
-}
arising : Signs -> Trouble -> Bool
arising s trouble =
    let
        between from to =
            s.dayOfYear >= from && s.dayOfYear <= to
    in
    case trouble of
        StillMany ->
            s.caughtLately >= 20 && s.adultsTrend >= 0.9 && s.adultsShare >= 0.5

        OutOfReach ->
            s.adultsShare >= 0.2 && s.deeper >= 0.85 * s.shallows

        ShootsEaten ->
            -- 5〜8月の、水草が育つはずの時期
            between 121 243 && s.plantCover < 0.1 && s.plantGrowth < 0.005 && s.adultsShare >= 0.4

        InsectsFading ->
            s.waterScorpions < 4

        SmallOnesLeft ->
            s.adultsShare < 0.8 && s.adultsShare > 0.05 && s.largeShare <= 0.25

        MothersHidden ->
            -- 8月〜11月
            between 213 334 && s.brooding >= 5 && s.broodingShare >= 0.05

        BareAutumn ->
            -- 9月〜11月
            between 244 334 && s.plantCover < 0.06

        HardToFind ->
            s.adultsShare > 0 && s.adultsShare <= 0.25


icon : Trouble -> String
icon trouble =
    case trouble of
        StillMany ->
            "🦞"

        OutOfReach ->
            "🌊"

        ShootsEaten ->
            "🌱"

        InsectsFading ->
            "🥀"

        SmallOnesLeft ->
            "🦐"

        MothersHidden ->
            "🕳️"

        BareAutumn ->
            "🍂"

        HardToFind ->
            "🔍"


{-| 池で起きていることだけを言う（手だては、押して開くツリーで光らせる）
-}
headline : Trouble -> String
headline trouble =
    case trouble of
        StillMany ->
            "捕り続けても、成体が減らない"

        OutOfReach ->
            "手の届かない深さに、たくさん残っている"

        ShootsEaten ->
            "芽が食べられ、水草が増えない"

        InsectsFading ->
            "ミズカマキリが減ってきた"

        SmallOnesLeft ->
            "残っているのは、小さな成体ばかり"

        MothersHidden ->
            "メスが巣穴にこもり、捕れない"

        BareAutumn ->
            "水草が戻らないまま、秋になった"

        HardToFind ->
            "数が減り、見つけにくくなった"


explanation : Trouble -> String
explanation trouble =
    case trouble of
        StillMany ->
            "この4週間、捕った分を、育って加わる成体が埋めています。捕る力そのものを増やす必要があります。"

        OutOfReach ->
            "浅場では減りましたが、手づかみでは届かない深さに、同じくらいの混みぐあいで残っています。"

        ShootsEaten ->
            "水草が育つ季節なのに、芽生えるそばからザリガニに食べられています。"

        InsectsFading ->
            "ザリガニに食べられ、足場になる水草もないためです。池が回復するまでの避難先が要ります。"

        SmallOnesLeft ->
            "餌で誘う罠や釣りで捕れるのは、おもに大きな個体です。小さな成体も卵を産みます。"

        MothersHidden ->
            "巣穴で卵や子を抱えたメスは、罠にも網にもほとんど入りません。このままだと、稚ザリが出てきます。"

        BareAutumn ->
            "池底の泥には、水草のタネが眠っています。池底を干して日に当てると、芽吹くことがあります。"

        HardToFind ->
            "少なくなったザリガニは、石や水草の陰に散らばっています。やみくもに探しても、なかなか見つかりません。"

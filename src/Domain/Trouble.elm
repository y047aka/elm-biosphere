module Domain.Trouble exposing (Trouble(..), Signs, choose, headline, explanation, icon)

{-| 池の困りごと：駆除を進めるうちに池に現れる問題。季節のレポートの中で触れる。

どうすればよいかは書かない。どのスキルが効くかも名指ししない。
池で起きた事実だけを伝え、受け止め方と次の一手は遊ぶ人に任せる（docs/design/season-report.md）。

@docs Trouble, Signs, choose, headline, explanation, icon

-}

import Domain.Calendar exposing (Season(..))


type Trouble
    = MothersHidden -- メスが巣穴で子を抱えている
    | BareAutumn -- 水草が戻らないまま冬を迎える
    | ShootsEaten -- 水草の芽が食べられる
    | StillMany -- 捕っても減らない
    | DeepOnesLeft -- 浅場より深い所に残る
    | SmallOnesLeft -- 小さな成体ばかり残る
    | InsectsFading -- 水生昆虫が減る
    | HardToFind -- 数が減って見つけにくい


{-| 同じ季節にいくつも起きたときに、先に取り上げる順。季節の限られるものを先にする
-}
all : List Trouble
all =
    [ MothersHidden, BareAutumn, ShootsEaten, StillMany, DeepOnesLeft, SmallOnesLeft, InsectsFading, HardToFind ]


{-| ひと季節の池を見て分かること
-}
type alias Signs =
    { season : Season
    , days : Int
    , caught : Float -- この季節に捕った数
    , adultsShare : Float -- 成体の数（始めの池を1とする）
    , adultsTrend : Float -- 季節のはじめの成体の数を1としたときの、終わりの数
    , shallows : Float -- 浅場（40cm未満）の、1マスあたりのザリガニ
    , deeper : Float -- 中深（40cm〜1m）の、1マスあたりのザリガニ
    , largeShare : Float -- 成体のうち、大きな成体の割合
    , broodingPeak : Float -- 巣穴で卵や子を抱えていたメス（この季節でいちばん多かった週）
    , plantCover : Float
    , plantGrowth : Float -- この季節に増えた水草の被度
    , waterScorpions : Float
    , waterScorpionsLost : Float -- この季節に減った数
    }


{-| レポートで取り上げる困りごと（多くても2つ）。`recent`（この1年に取り上げたもの）は繰り返さない
-}
choose : List Trouble -> Signs -> List Trouble
choose recent signs =
    List.filter (\t -> arising signs t && not (List.member t recent)) all
        |> List.take 2


{-| その困りごとが起きたか（しきい値はどれもゲームとしての仮定）
-}
arising : Signs -> Trouble -> Bool
arising s trouble =
    case trouble of
        MothersHidden ->
            (s.season == Summer || s.season == Autumn) && s.broodingPeak >= 10

        BareAutumn ->
            s.season == Autumn && s.plantCover < 0.06

        ShootsEaten ->
            (s.season == Spring || s.season == Summer) && s.plantCover < 0.1 && s.plantGrowth < 0.01 && s.adultsShare >= 0.4

        StillMany ->
            s.caught >= 0.7 * toFloat s.days && s.adultsTrend >= 0.9 && s.adultsShare >= 0.5

        DeepOnesLeft ->
            s.adultsShare >= 0.2 && s.deeper >= 0.85 * s.shallows

        SmallOnesLeft ->
            s.adultsShare < 0.8 && s.adultsShare > 0.05 && s.largeShare <= 0.25

        InsectsFading ->
            s.waterScorpions > 0 && s.waterScorpions < 4 && s.waterScorpionsLost >= 0.3 && s.plantCover < 0.1

        HardToFind ->
            s.adultsShare > 0 && s.adultsShare <= 0.25


icon : Trouble -> String
icon trouble =
    case trouble of
        MothersHidden ->
            "🕳️"

        BareAutumn ->
            "🍂"

        ShootsEaten ->
            "🌱"

        StillMany ->
            "🦞"

        DeepOnesLeft ->
            "🌊"

        SmallOnesLeft ->
            "🦐"

        InsectsFading ->
            "🥀"

        HardToFind ->
            "🔍"


headline : Trouble -> String
headline trouble =
    case trouble of
        MothersHidden ->
            "メスが巣穴にこもり、卵や子を抱えていた"

        BareAutumn ->
            "水草が戻らないまま、冬を迎えた"

        ShootsEaten ->
            "水草の芽が食べられ、増えなかった"

        StillMany ->
            "捕り続けても、成体が減らなかった"

        DeepOnesLeft ->
            "浅場より深い所にも、多く残っている"

        SmallOnesLeft ->
            "残っているのは、小さな成体が多い"

        InsectsFading ->
            "ミズカマキリが減った"

        HardToFind ->
            "数が減り、見つけにくくなった"


{-| なぜそうなるのか（事実だけを書き、すすめる手だては書かない）
-}
explanation : Trouble -> String
explanation trouble =
    case trouble of
        MothersHidden ->
            "卵や子を抱えたメスは、巣穴からほとんど出てきません。"

        BareAutumn ->
            "芽生えても、ザリガニに食べられてしまいます。池底の泥には、水草のタネが眠っています。"

        ShootsEaten ->
            "水草が育つ季節ですが、芽生えるそばからザリガニに食べられています。"

        StillMany ->
            "捕った分を、育って加わる成体が埋めています。"

        DeepOnesLeft ->
            "浅場と、水深40cm〜1mの所の混みぐあいが、同じくらいになりました。"

        SmallOnesLeft ->
            "餌に寄ってきて捕まるのは、おもに大きな個体です。小さな成体も卵を産みます。"

        InsectsFading ->
            "ザリガニに食べられるうえ、つかまる水草も足りません。"

        HardToFind ->
            "少なくなったザリガニは、石や水草の陰に散らばっています。"

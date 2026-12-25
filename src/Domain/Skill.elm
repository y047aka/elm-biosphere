module Domain.Skill exposing
    ( Skill(..), Branch(..)
    , all, branch, parent, cost, tier
    , label, icon, description
    , experiencePerCatch, pointsFrom, experienceFor
    )

{-| スキルツリー。捕まえた数がスキルポイントになり、できること（技能・道具・罠の改良・活動）を選んで増やす。

応援（`Domain.Shop`）が「数をそろえる」ための資源なのに対し、スキルポイントは「できるようになる」ための資源。
どのスキルも1度だけ習得し、枝の下のものから順に習得する。

@docs Skill, Branch, all, branch, parent, cost, tier, label, icon, description


# ポイントの入り方

@docs experiencePerCatch, pointsFrom, experienceFor

-}

import Domain.Progress exposing (Phase(..))


type Skill
    = QuickHands -- 1回に多く捕れる（1段目）
    | SureHands -- 2段目
    | DipNetting -- たも網に持ちかえる
    | ReadingCover -- 隠れ場所を読む
    | BurrowDigging -- シャベル
    | CageTrapping -- かご罠を買える
    | BetterCages -- においの強い餌と細かい網目
    | TwinTrap -- 連続捕獲装置
    | FishingDay -- 釣り大会を開ける
    | RemovalClub -- 協力者も毎日探る
    | DrainingTogether -- 池干しに合わせて駆除する
    | WeedFence -- 水草の囲いを作れる
    | RefugeTub -- 避難ビオトープを置ける


type Branch
    = Searching
    | Tools
    | Trapping
    | Community
    | Restoring


{-| ツリーに並べる順（枝ごとに、下から上へ）
-}
all : List Skill
all =
    [ QuickHands
    , SureHands
    , DipNetting
    , ReadingCover
    , BurrowDigging
    , CageTrapping
    , BetterCages
    , TwinTrap
    , FishingDay
    , RemovalClub
    , DrainingTogether
    , WeedFence
    , RefugeTub
    ]


type alias Node =
    { branch : Branch
    , parent : Maybe Skill
    , cost : Int
    , icon : String
    , label : String
    , description : String
    }


node : Skill -> Node
node skill =
    case skill of
        QuickHands ->
            Node Searching Nothing 1 "✋" "手際よく" "探って捕るときの手際がよくなり、1回に捕れる数の上限が、始めの1.5倍になる。ザリガニが多いほど効く。"

        SureHands ->
            Node Searching (Just QuickHands) 2 "💪" "手際よく II" "1回に捕れる数の上限が、始めの3倍になる。"

        DipNetting ->
            Node Tools Nothing 2 "🥅" "たも網" "手づかみの代わりに、たも網で探る。手の届かない中深の水草ぎわまですくえ、稚ザリもまとめて捕れる。"

        ReadingCover ->
            Node Tools (Just DipNetting) 2 "👀" "隠れ場所を読む" "石や水草の陰など、ザリガニのいそうな所が分かり、1.5倍見つけやすくなる。数が減ってきたときほど効く。"

        BurrowDigging ->
            Node Tools (Just ReadingCover) 5 "⛏️" "巣穴掘り" "シャベルで巣穴を掘る。冬ごもりの個体や、巣穴で卵や子を抱えたメスは、罠にも網にもほとんど入らない。巣穴のある浅い所を探ると、準備ができていれば先に掘る。"

        CageTrapping ->
            Node Trapping Nothing 2 "🪤" "かご罠" "棚に「かご罠」が並び、応援で数を増やせる。餌で誘って捕り、協力者が毎日回収する。大きな個体ほどよく入る。"

        BetterCages ->
            Node Trapping (Just CageTrapping) 2 "🕸️" "餌と網目の改良" "すべての罠に効く。においの強い魚のあらで、誘う力が1.6倍になる。さらに罠の内側に目の細かい網（5mm目）を張る。逃げていた小さな成体（2.5倍）や稚ザリ（1.9倍）が、罠に残るようになる。それでも、罠だけで根絶するのはむずかしい。"

        TwinTrap ->
            Node Trapping (Just BetterCages) 5 "⚙️" "連続捕獲装置" "かご罠のうち、まわりにザリガニが多い3個を改造する。明るい部屋の餌で誘い、暗い部屋へ移った個体は戻れないので、入口の部屋がいつも空いている。モデル：NPO法人シナイモツゴ郷の会の連続捕獲装置（実物の使用には都道府県の特別採捕許可が必要）。"

        FishingDay ->
            Node Community Nothing 1 "🎣" "釣り大会" "棚に「釣り大会」が並ぶ。岸辺の大きな個体がまとめて釣れ、年に1度、参加者が1人協力者に加わる。"

        RemovalClub ->
            Node Community (Just FishingDay) 2 "👥" "駆除の会" "協力者が3人増え、毎日、2人に1回ぶん浅場を手づかみで探ってくれる。協力者は、池が良くなるほど増える。"

        DrainingTogether ->
            Node Community (Just RemovalClub) 5 "🚰" "池干しと駆除" "ため池を管理する人たちと話し合い、池干し（底の泥を出して水をためる量を保つための作業）に合わせて駆除できるようにする。10月中旬に、この冬に行うかを聞かれる。"

        WeedFence ->
            Node Restoring Nothing 1 "🥬" "水草の囲い" "棚に「水草の囲い」が並ぶ。浅場をネットで囲ってザリガニを入れず、中に水草の苗を植える。"

        RefugeTub ->
            Node Restoring (Just WeedFence) 2 "🪣" "避難ビオトープ" "棚に「避難ビオトープ」が並ぶ。池のそばに水草を植えた容器を置き、ヤゴとミズカマキリの避難先にする。"



branch : Skill -> Branch
branch =
    node >> .branch


{-| 先に習得しておくスキル
-}
parent : Skill -> Maybe Skill
parent =
    node >> .parent


cost : Skill -> Int
cost =
    node >> .cost


{-| 枝の下から数えた段（0から）
-}
tier : Skill -> Int
tier skill =
    case parent skill of
        Just p ->
            1 + tier p

        Nothing ->
            0


icon : Skill -> String
icon =
    node >> .icon


label : Skill -> String
label =
    node >> .label


description : Skill -> String
description =
    node >> .description



-- POINTS


{-| 1匹捕まえたときの経験。数が減るほど残りは見つけにくく、1匹から多くを学ぶ（ゲームとしての仮定）。
捕る力が伸びた中盤にポイントが一気に貯まるのを防ぎ、数の少ない後半にも貯まるようにするため
-}
experiencePerCatch : Phase -> Float
experiencePerCatch phase =
    case phase of
        HighDensity ->
            1

        Declining ->
            2

        LowDensity ->
            4

        Eradicated ->
            4


{-| 経験の累計で得たスキルポイントの合計
-}
pointsFrom : Float -> Int
pointsFrom experience =
    let
        count n =
            if experience >= toFloat (experienceFor (n + 1)) then
                count (n + 1)

            else
                n
    in
    count 0


{-| `n` ポイント目を得るのに必要な経験の累計（20・55・105・170…。間隔は15ずつ広がる）
-}
experienceFor : Int -> Int
experienceFor n =
    20 * n + 15 * (n * (n - 1) // 2)

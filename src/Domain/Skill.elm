module Domain.Skill exposing
    ( Skill(..), Branch(..)
    , Kit, starting, all, opensAt, taught, limbs, branch, parent, cost, tier, beside, column, columns, rows
    , label, icon, description, cages, bundles, conversions, people, carp, stopping, squadSize
    , Deed(..), deed, evidence
    , pointsFrom, caughtFor
    )

{-| スキルツリー。捕まえた数がスキルポイントになり、できること（技能・道具・罠の改良・活動）を選んで増やす。

どのスキルも1度だけ習得し、枝の上のものから順に習得する。

@docs Skill, Branch, Kit, starting, all, opensAt, taught, limbs, branch, parent, cost, tier, beside, column, columns, rows, label, icon, description, cages, bundles, conversions, people, carp, stopping, squadSize


# 1度だけのこと

@docs Deed, deed, evidence


# ポイントの入り方

@docs pointsFrom, caughtFor

-}

import Domain.Management as M
import Domain.Pond as Pond exposing (Site(..))
import Domain.Restoring as Restoring


type Skill
    = DipNetting -- たも網に持ちかえる
    | SkilledNetting -- たも網の2段目：1回にもっと多く捕れる
    | NetSquad -- 仲間も毎日、網で探る
    | BurrowDigging -- シャベル
    | BurrowSquad -- 仲間も巣穴を掘る
    | CageTrapping -- 最初のかご罠
    | MoreCages -- かご罠を増やす（2段目）
    | ManyCages -- 3段目
    | CageNetwork -- 4段目：岸をかご罠で囲む
    | TrapSquad -- 仲間が、罠を毎日回収する
    | StrongerBait -- 罠の改良1段目：においの強い餌
    | FinerMesh -- 2段目：細かい網目
    | TwinRooms -- 3段目：明るい部屋と暗い部屋をつないだ罠に作り変える
    | SundayClass -- 夏の日曜ごとの親子教室
    | SizeSurvey -- 調査：捕った個体の大きさの記録から、残りの数を大人と子どもに分けて推定する
    | WeedBundles -- 対策：人工水草を沈めて、小型の個体を捕る
    | TrapLog -- 調査：罠1個ごとの捕れ方
    | TrapScouts -- 対策：仲間が、罠をザリガニの多い所へ移す（罠の再配置）
    | BurrowSurvey -- 調査：岸のどこに巣穴が多いか
    | InflowSurvey -- 調査：水路から何匹入ってくるか
    | WinterLowering -- 冬に水位を途中まで下げる
    | DrainingTogether -- 池干しに合わせて捕獲する
    | LandSurvey -- 調査：水を下げたとき、陸へ何匹逃げるか
    | SheetFence -- 池のまわりを波板で囲う
    | WeedFence -- 水草の囲いを1か所に作る
    | RefugeTub -- 避難ビオトープの容器を置く
    | CanalNet -- 水路の網
    | CarpRelease -- コイを放す（取り消せない）。段ごとに同じ数ずつ
    | MoreCarp -- 2段目
    | ManyCarp -- 3段目
    | CrowdedCarp -- 4段目


type Branch
    = Searching
    | Trapping
    | Community -- 地域
    | Research -- 研究：調査を縦に、対応する対策をその横に並べる
    | Restoring


{-| 前の池から持ってきたもの：習得したスキル（新しい順）と、これまでに得たポイントの合計（習得に使った分も含む）
-}
type alias Kit =
    { skills : List Skill, points : Int }


{-| 地図から、その池をいきなり始めるときの状態。前の池までに、ひととおり習得したものとする（ポイントは使い切っている）
-}
starting : Site -> Kit
starting site =
    let
        ready =
            case site of
                TerracePond ->
                    []

                ValleyPond ->
                    [ DipNetting, SkilledNetting, NetSquad, BurrowDigging, CageTrapping ]

                _ ->
                    [ DipNetting
                    , SkilledNetting
                    , NetSquad
                    , CageTrapping
                    , TrapSquad
                    , MoreCages
                    , ManyCages
                    , StrongerBait
                    , FinerMesh
                    , SundayClass
                    , SizeSurvey
                    , TrapLog
                    , TrapScouts
                    , BurrowSurvey
                    , WinterLowering
                    , WeedFence
                    , RefugeTub
                    , DrainingTogether
                    ]
    in
    { skills = List.reverse ready, points = List.sum (List.map cost ready) }


{-| すべてのスキル。どの池でも同じ1つのツリーで、習得したものは最後まで引き継ぐ。並びは、枝ごとに上の段から
-}
all : List Skill
all =
    [ DipNetting
    , SkilledNetting
    , NetSquad
    , BurrowDigging
    , BurrowSquad
    , CageTrapping
    , MoreCages
    , StrongerBait
    , TrapSquad
    , ManyCages
    , FinerMesh
    , CageNetwork
    , TwinRooms
    , SundayClass
    , DrainingTogether
    , SizeSurvey
    , WeedBundles
    , TrapLog
    , TrapScouts
    , BurrowSurvey
    , WinterLowering
    , InflowSurvey
    , CanalNet
    , LandSurvey
    , SheetFence
    , WeedFence
    , RefugeTub
    , CarpRelease
    , MoreCarp
    , ManyCarp
    , CrowdedCarp
    ]


{-| そのスキルを習得できるようになる池。枝は順に開き、あとの池で閉じることはない
-}
opensAt : Skill -> Site
opensAt skill =
    case branch skill of
        Searching ->
            TerracePond

        Trapping ->
            TerracePond

        Community ->
            ValleyPond

        Research ->
            -- 水路のある池で、下の2段が開く
            if List.member skill [ InflowSurvey, CanalNet, LandSurvey, SheetFence ] then
                FringePond

            else
                ValleyPond

        Restoring ->
            ValleyPond


{-| その池で習得できるか
-}
taught : Site -> Skill -> Bool
taught site skill =
    stage site >= stage (opensAt skill)


stage : Site -> Int
stage site =
    case site of
        TerracePond ->
            1

        ValleyPond ->
            2

        FringePond ->
            3

        LakePond ->
            3


{-| ツリーの2つの株：自分たちでザリガニを捕る枝と、地域の人たちと池に手を入れる枝。広い画面では横に、せまい画面では縦に並べる
-}
limbs : List (List Branch)
limbs =
    [ [ Searching, Trapping ], [ Community, Research, Restoring ] ]


type alias Node =
    { branch : Branch
    , parent : Maybe Skill
    , cost : Int
    , icon : String
    , label : String
    , description : String
    }


node : Skill -> Node
node =
    nodeAt ValleyPond


{-| 池によって、罠の数の説明が変わる
-}
nodeAt : Site -> Skill -> Node
nodeAt site skill =
    case skill of
        SkilledNetting ->
            Node Searching (Just DipNetting) 2 "🥅" "たも網 II" "網さばきが上達し、1回に捕れる数の上限が、「たも網 I」の2倍になる。石や水草の陰など、ザリガニのいそうな所も分かり、1.5倍見つけやすくなる。"

        DipNetting ->
            Node Searching Nothing 2 "🥅" "たも網 I" "手掴みの代わりに、たも網で探る。1回に捕れる数の上限が6倍になり、稚ザリもまとめてすくえる。岸から、少し深い所にも届く。"

        BurrowDigging ->
            Node Searching (Just DipNetting) 2 "⛏️" "巣穴掘り" "水ぎわに入り、シャベルで巣穴を掘る。冬ごもりの個体や、巣穴にいる抱卵メスは、罠にも網にもほとんど入らない。巣穴のある浅い所を探ると、準備ができていれば先に掘る。"

        BurrowSquad ->
            Node Searching (Just BurrowDigging) 3 "🧑‍🌾" "巣穴掘りを任せる" ("掘り方を仲間に教える。9月〜2月に、協力者" ++ String.fromInt squadSize ++ "人に1回ぶん、巣穴の多い所を毎日掘ってくれる。冬ごもりの個体や、巣穴にいる抱卵メスが捕れる。")

        CageTrapping ->
            Node Trapping Nothing 2 "🪤" "かご罠" ("かご罠" ++ String.fromInt (cages site CageTrapping) ++ "個を、協力者が岸辺に置く。餌で誘って捕り、大きな個体ほどよく入る。数字は、いま中にいる数。クリックで回収する。15匹でいっぱいになり、それ以上入らない。ドラッグで場所を変えられる。")

        MoreCages ->
            Node Trapping (Just CageTrapping) 3 "➕" "罠を増やす I" (moreCages site skill ++ "罠の性能は変わらないが、池の広い範囲で捕れる。")

        ManyCages ->
            Node Trapping (Just MoreCages) 4 "➕" "罠を増やす II" (moreCages site skill ++ "岸のすき間が、さらに埋まる。")

        CageNetwork ->
            Node Trapping (Just ManyCages) 5 "➕" "罠を増やす III" (moreCages site skill
                    ++ (if Pond.paired site then
                            ""

                        else
                            "約9mおきに並び、"
                       )
                    ++ "岸のどこにいても近くに罠がある。"
                )

        TrapSquad ->
            Node Trapping (Just CageTrapping) 4 "🧺" "罠を任せる" "罠の見回りを仲間に任せる。仲間が、すべての罠を毎日回収してくれるので、いっぱいになって休む罠がなくなる。罠の場所は、これまでどおり自分で動かす。"

        TrapScouts ->
            Node Research (Just TrapLog) 3 "🧭" "罠の再配置" "仲間が週に1度、協力者1人につき1個まで、入りの悪いかご罠をザリガニの多い所へ移してくれる。ほかの罠のすぐ隣は避ける。よく入っている罠は動かさない。これまでどおり、自分でドラッグしても動かせる。"

        StrongerBait ->
            Node Trapping (Just CageTrapping) 3 "🔧" "罠の改良 I" "すべての罠の餌を、においの強い魚のあらに変える。ザリガニを誘う力と、罠に入る割合が1.6倍になる。中も広げ、30匹まで入る。"

        FinerMesh ->
            Node Trapping (Just StrongerBait) 4 "🔧" "罠の改良 II" "すべての罠の内側に、目の細かい網（5mm目）を張る。逃げていたMサイズ（2.5倍）や、Sサイズと稚ザリ（1.9倍）が、罠に残るようになる。それでも、罠だけで根絶するのはむずかしい。"

        TwinRooms ->
            Node Trapping (Just FinerMesh) 5 "🔧" "罠の改良 III" ("まわりにザリガニが多い罠" ++ String.fromInt (conversions site) ++ "個を、2部屋の罠に作り変える。明るい部屋の餌で誘い、暗い部屋へ移った個体は戻れない。入口の部屋がいつも空いているので、続けてたくさん捕れる。（実物の使用には都道府県の特別採捕許可が必要）")

        SundayClass ->
            Node Community Nothing 1 "🎣" "日曜の親子教室" ("6〜9月の日曜ごとに、親子が岸辺でザリガニを釣る。よく釣れるのは大きな個体。" ++ joining SundayClass ++ "釣ったザリガニは持ち帰る（別の場所に放すことは法律で禁止されている）。")

        NetSquad ->
            Node Searching (Just SkilledNetting) 3 "👥" "網を任せる" ("身につけた技を仲間に教え、いっしょに捕る。" ++ joining NetSquad ++ "そのうち1人が、たも網を持って池に入り、毎日1か所ずつ、あなたと同じ腕前で浅場を探ってくれる。協力者が多いほど、巣穴掘りの準備も速くなる。")

        SizeSurvey ->
            Node Research Nothing 1 "📊" "大きさを測る調査" "捕った個体の大きさと、かけた手間を記録し、残っているザリガニの数を、大人と子どもに分けて推定する。画面の上端とレポートに出て、週に1回更新される。"

        WeedBundles ->
            Node Research (Just SizeSurvey) 2 "🌿" "人工水草" ("のりの養殖網を束ねた人工水草を、岸ぎわの" ++ String.fromInt (bundles site) ++ "か所に沈める。すき間に隠れた稚ザリやSサイズを、仲間が2週間に1度、網で受けながら引き上げる（「仲間の網」に数える）。いっしょに入った虫やエビは、その場で放す。")

        TrapLog ->
            Node Research (Just SizeSurvey) 1 "📝" "罠ごとの記録" ("罠1個ごとに、1日あたり何匹入ったかを記録する。最近の7日の平均が、"
                    ++ (if Pond.paired site then
                            "目立ってよく入る罠（緑）と、入りの悪い罠（赤）の下に出る。"

                        else
                            "罠の下に出る。よく入る罠は緑、入りの悪い罠は赤で書く。"
                       )
                    ++ "いっぱいで休んだ日は除く。動かす罠を選ぶ目安になる。"
                )

        BurrowSurvey ->
            Node Research (Just TrapLog) 1 "🕳️" "巣穴の調査" "岸の土手を見て回り、巣穴を数える。巣穴の多い場所と、その数が、池の絵に出る。巣穴には、冬ごもりの個体や、卵を抱えたメスがひそんでいる。"

        InflowSurvey ->
            Node Research (Just BurrowSurvey) 1 "🌾" "入ってくる道の調査" "水路から池へ入ってくるザリガニを数える。いつ、何匹入ったかが、水路の出口と季節のレポートに出る。"

        LandSurvey ->
            Node Research (Just InflowSurvey) 1 "👣" "陸の移動の調査" "池のまわりを見回り、池干しや冬の水位下げのあいだに、陸へ逃げたザリガニを数える。逃げた数が、季節のレポートに出る。逃げたものの多くは、水が戻ると池に帰ってくる。"

        WinterLowering ->
            Node Research (Just BurrowSurvey) 2 "📉" "冬の水位下げ" "農業用水を使わない冬の間、水を途中まで下げて、サギの歩ける浅場を作る。サギがザリガニを食べに来て（食べた数も捕獲数に入る）、干上がった巣穴も乾く。罠は、仲間が新しい水ぎわへ移して続けられる。毎年10月中旬に、行うかを決める。"

        DrainingTogether ->
            Node Community (Just SundayClass) 3 "🚰" "池干しと捕獲" ("地域の行事として池干し（底の泥を出して水をためる量を保つための作業）を行い、残った水たまりでまとめて捕る。水草の種が目をさまし、コイも取り除ける。毎年10月中旬に、行うかを決める。大勢の手が要るので仲間を集め、" ++ joining DrainingTogether)

        SheetFence ->
            Node Research (Just LandSurvey) 2 "🚧" "波板の囲い" "池干しや冬の水位下げで水を下げるときに、池のまわりを波板で囲う。水がなくなって陸へ逃げるザリガニを、囲いの内側で捕る。囲わないと、逃げたものの多くは、水が戻ったあとで池に帰ってくる。"

        WeedFence ->
            Node Restoring Nothing 3 "🥬" "水草の囲い" ("協力者が、浅場の1か所（約" ++ metres Restoring.plotWidth ++ "×" ++ metres Restoring.plotHeight ++ "m）を細かい網で囲い、水草の苗を植える。食べられずに育ち、池じゅうへ広がるもとになる。ドラッグで苗ごと動かせる。")

        RefugeTub ->
            Node Restoring (Just WeedFence) 2 "🪣" "避難ビオトープ" ("池のそばに、水草を植えた容器を" ++ String.fromInt Restoring.tubs ++ "つ置き、ザリガニを抑えきれない間の避難先にする。春〜夏に、ヤゴとミズカマキリが少しずつ増える。")

        CanalNet ->
            Node Research (Just InflowSurvey) 3 "🕸️" "水路の網" ("水路の、池に入る手前に網を仕掛ける。上ってくるザリガニの" ++ caughtShare CanalNet ++ "が網に入る。協力者が見回って、入ったものを回収し、網のすき間をふさぐ。")

        CarpRelease ->
            Node Restoring Nothing 1 "🐟" "コイの放流 I" ("コイを" ++ released site ++ "放す。稚ザリを食べるのでザリガニは減り、食べた数も捕獲数に入る。一方で、コイは国内外来種で、水生昆虫やタニシなどの貝を食べ、水草を掘り返して水を濁らせる。取り除けるのは、池干しのときだけ。")

        MoreCarp ->
            Node Restoring (Just CarpRelease) 1 "🐟" "コイの放流 II" (moreCarp site)

        ManyCarp ->
            Node Restoring (Just MoreCarp) 1 "🐟" "コイの放流 III" (moreCarp site)

        CrowdedCarp ->
            Node Restoring (Just ManyCarp) 1 "🐟" "コイの放流 IV" (moreCarp site)


{-| コイを追加で放すスキルの説明
-}
moreCarp : Site -> String
moreCarp site =
    "コイをさらに" ++ released site ++ "放す。食べられる稚ザリが増えるぶん、水の濁りと、水草・水生昆虫・貝への害も大きくなる。取り除けるのは、池干しのときだけ。"


released : Site -> String
released site =
    (if Pond.paired site then
        "、下の大きな池に"

     else
        ""
    )
        ++ String.fromInt Restoring.carpReleased
        ++ "匹"


metres : Int -> String
metres squares =
    String.fromInt (round (2.5 * toFloat squares))


{-| 人工水草を沈める数（2つの池では合わせて。仮定）
-}
bundles : Site -> Int
bundles site =
    doubled site 8


{-| 水路の網で捕れる割合（仮定）
-}
stopping : Skill -> Float
stopping skill =
    case skill of
        CanalNet ->
            0.7

        _ ->
            0


caughtShare : Skill -> String
caughtShare skill =
    String.fromInt (round (10 * stopping skill)) ++ "割"


{-| 巣穴掘りを任せる：1日に1か所を掘るのに要る人数（仮定）
-}
squadSize : Int
squadSize =
    5


{-| 協力者の増え方の説明
-}
joining : Skill -> String
joining skill =
    "協力者が" ++ String.fromInt (people skill) ++ "人増える。"


{-| 罠を増やすスキルの説明の始まり：合わせて何個になるか
-}
moreCages : Site -> Skill -> String
moreCages site skill =
    "かご罠を" ++ String.fromInt (doubled site M.cagesPerStep) ++ "個増やし、合わせて" ++ String.fromInt (cages site skill) ++ "個にする。"


{-| そのスキルまで習得したときの、罠の合計（1段ごとに `M.cagesPerStep` 個ずつ、`M.maxTraps` 個まで）
-}
cages : Site -> Skill -> Int
cages site skill =
    case skill of
        CageTrapping ->
            doubled site M.cagesPerStep

        MoreCages ->
            doubled site (2 * M.cagesPerStep)

        ManyCages ->
            doubled site (3 * M.cagesPerStep)

        CageNetwork ->
            doubled site M.maxTraps

        _ ->
            0


{-| 「罠の改良 III」で改造するかご罠の数
-}
conversions : Site -> Int
conversions site =
    doubled site M.conversionSet


{-| 2つの池を並行して手入れするときは、罠を2池分（2倍）持つ
-}
doubled : Site -> Int -> Int
doubled site n =
    if Pond.paired site then
        2 * n

    else
        n


{-| 習得すると増える協力者の数
-}
people : Skill -> Int
people skill =
    case skill of
        SundayClass ->
            2

        NetSquad ->
            4

        DrainingTogether ->
            5

        _ ->
            0


{-| 習得したときに放すコイの数
-}
carp : Skill -> Int
carp skill =
    if List.member skill [ CarpRelease, MoreCarp, ManyCarp, CrowdedCarp ] then
        Restoring.carpReleased

    else
        0


{-| 力が続くのではなく、習得したその場で1度だけ行うこと
-}
type Deed
    = Build -- 作る
    | Release -- 放す


deed : Skill -> Maybe Deed
deed skill =
    case skill of
        WeedFence ->
            Just Build

        RefugeTub ->
            Just Build

        _ ->
            if carp skill > 0 then
                Just Release

            else
                Nothing


{-| 実際の保全での根拠。どこまで確かめられているかを正しく伝える
-}
evidence : Skill -> Maybe String
evidence skill =
    case skill of
        WeedFence ->
            Just "オランダの湖の実験では、囲って植えた水草は育ち、囲っただけの所は6週間たっても芽生えませんでした。"

        RefugeTub ->
            Just "環境省の手引きに、池の隣の容器をトンボ類が使った例があります。どれだけ増えるかは分かっていません。"

        CanalNet ->
            Just "宮城県の、2つのため池をつなぐ水路では、網で1年に約1,500匹が捕れた年があります。すり抜けた数は分かっていません。"

        WinterLowering ->
            Just "千葉市の舟田池では、冬に水位を1〜1.5m下げることを続けると減り、1年休むと、また増えました。"

        DrainingTogether ->
            Just "農林水産省の手引きは、池干しを一斉に捕獲する絶好の機会とし、地域のイベントにすることも提案しています。一方、コイなどの天敵が減って、ザリガニが増える可能性も挙げています。"

        LandSurvey ->
            Just "アメリカザリガニは陸も歩き、数百m離れた水辺へ移った例も知られています。環境省の手引きには、地面に埋めたバケツで、歩くザリガニを捕る例があります。"

        SheetFence ->
            Just "ため池の水を抜くとき、水域のまわりをシートで囲い、周辺へ広がるのを防いだ例があります。"

        TrapScouts ->
            Just "農林水産省の手引きは、捕獲の進み具合に合わせて、罠の場所を見直していく必要があるとしています。実証調査では、水ぎわの植物のそばや、水の出入りがある所でよく捕れました。"

        WeedBundles ->
            Just "農林水産省の手引きは、人工水草を、小型の個体（頭から胸までが20mm以下）に効く漁具としています。実証調査でも、罠では大型、人工水草では小型がおもに捕れました。"

        TrapLog ->
            Just "農林水産省の手引きは、罠の数や手間あたりに捕れた数を記録し、罠の場所や数を見直しながら続けることが重要だとしています。"

        BurrowSurvey ->
            Just "環境省の手引きは、巣穴が現れる時期に合わせて捕る方法を紹介しています。宮城県の水田地帯では、8月から9月下旬に巣穴が増えます。"

        InflowSurvey ->
            Just "宮城県のあるため池では、5か月間に、水が流れ込む所の網で1,024匹が捕れました。陸を歩いて外から来たのは24匹でした。"

        SizeSurvey ->
            Just "捕るほど、同じ手間で捕れる数が減ることを使う「除去法」です。水温などの条件がそろわないと、大きく外れることもあります。農林水産省の手引きでは、捕れる個体が小さくなることも、減ってきた目安の1つです。"

        _ ->
            Nothing


branch : Skill -> Branch
branch =
    node >> .branch


{-| 先に習得しておくスキル
-}
parent : Skill -> Maybe Skill
parent =
    node >> .parent


{-| 先に習得するスキルの真下ではなく、横に並べるか（研究の枝：調査は縦に、対策はその横に）
-}
beside : Skill -> Bool
beside skill =
    branch skill == Research && not (List.member skill [ SizeSurvey, TrapLog, BurrowSurvey, InflowSurvey, LandSurvey ])


{-| ツリーの絵での横の位置（株ごと。枝分かれの上の段は、下の2つの真ん中）
-}
column : Skill -> Float
column skill =
    case skill of
        DipNetting ->
            1

        SkilledNetting ->
            0.5

        BurrowDigging ->
            1.5

        CageTrapping ->
            3.5

        MoreCages ->
            2.5

        StrongerBait ->
            3.5

        TrapSquad ->
            4.5

        SundayClass ->
            0

        SizeSurvey ->
            1

        WeedFence ->
            4

        CarpRelease ->
            5

        _ ->
            -- 残りは、先に習得するスキルの真下か、すぐ右
            (parent skill |> Maybe.map column |> Maybe.withDefault 0)
                + (if beside skill then
                    1

                   else
                    0
                  )


columns : Int
columns =
    6


{-| そのスキルたちが並ぶ段の数
-}
rows : List Skill -> Int
rows skills =
    1 + (List.map tier skills |> List.maximum |> Maybe.withDefault 0)


cost : Skill -> Int
cost =
    node >> .cost


{-| 枝の下から数えた段（0から）
-}
tier : Skill -> Int
tier skill =
    case parent skill of
        Just p ->
            if beside skill then
                tier p

            else
                1 + tier p

        Nothing ->
            0


icon : Skill -> String
icon =
    node >> .icon


label : Skill -> String
label =
    node >> .label


description : Site -> Skill -> String
description site =
    nodeAt site >> .description



-- POINTS


{-| その池で累計 `caught` 匹を捕って得たスキルポイントの合計
-}
pointsFrom : Site -> Float -> Int
pointsFrom site caught =
    let
        count n =
            if caught >= toFloat (caughtFor site (n + 1)) then
                count (n + 1)

            else
                n
    in
    count 0


{-| その池で `n` ポイント目を得るのに必要な累計捕獲数。

  - 小さな池：15・38・69・108…（間隔は8ずつ広がる）。始めは次々に習得し、だんだんゆっくりになる
  - 谷あいの池：いつも同じ間隔。始めから多く捕れるので、広くとる。後半は捕れる数が減るので、間隔は広げない
  - 里はずれの池と下の大きな池：2つの池と水路で捕った数を合わせて数える。300匹から始めて、12匹ずつ間隔が広がる。捕れる数の大半は最初の数か月に集まるので、広くとる

-}
caughtFor : Site -> Int -> Int
caughtFor site n =
    case site of
        TerracePond ->
            15 * n + 4 * n * (n - 1)

        ValleyPond ->
            200 * n

        FringePond ->
            300 * n + 6 * n * (n - 1)

        LakePond ->
            300 * n + 6 * n * (n - 1)

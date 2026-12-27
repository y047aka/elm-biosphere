module Domain.Skill exposing
    ( Skill(..), Branch(..)
    , Kit, starter, all, channel, portable, branches, branch, parent, cost, tier, column, columns, rows
    , label, icon, description, cages, people, carp
    , Deed(..), deed, evidence
    , pointsFrom, caughtFor
    )

{-| スキルツリー。捕まえた数がスキルポイントになり、できること（技能・道具・罠の改良・活動）を選んで増やす。

どのスキルも1度だけ習得し、枝の上のものから順に習得する。

@docs Skill, Branch, Kit, starter, all, channel, portable, branches, branch, parent, cost, tier, column, columns, rows, label, icon, description, cages, people, carp


# 1度だけのこと

@docs Deed, deed, evidence


# ポイントの入り方

@docs pointsFrom, caughtFor

-}

import Domain.Management as M
import Domain.Pond as Pond exposing (Site(..))
import Domain.Restoring as Restoring


type Skill
    = QuickHands -- 1回に多く捕れる（1段目）
    | SureHands -- 2段目
    | DipNetting -- たも網に持ちかえる（手づかみの技を磨いた先）
    | ReadingCover -- 隠れ場所を読む
    | BurrowDigging -- シャベル
    | CageTrapping -- 最初のかご罠
    | MoreCages -- かご罠を増やす（2段目）
    | ManyCages -- 3段目
    | CageNetwork -- 4段目：岸をかご罠で囲む
    | StrongerBait -- 罠の改良1段目：においの強い餌
    | FinerMesh -- 2段目：細かい網目
    | TwinRooms -- 3段目：明るい部屋と暗い部屋をつないだ罠に作り変える
    | FishingDay -- 釣り大会（習得したその場で1度だけ開く）
    | RemovalClub -- 協力者も毎日探る
    | PopulationSurvey -- 駆除の記録から、残りの数を推定する
    | DrainingTogether -- 池干しに合わせて駆除する
    | WeedFence -- 水草の囲いを1か所に作る
    | RefugeTub -- 避難ビオトープの容器を置く
    | CarpRelease -- コイを放す（取り消せない）。段ごとに同じ数ずつ
    | MoreCarp -- 2段目
    | ManyCarp -- 3段目
    | CrowdedCarp -- 4段目
    | MouthNet -- 堤の下の水路口に網を張る
    | NetPatrol -- 網を見回り、数の多い8〜10月もいっぱいにしない
    | ChannelCages -- 春〜夏に、水路へかご網を置く
    | MudRaking -- 11〜3月の泥上げ
    | SumpCatch -- 8〜10月に、集水ますでまとめて捕る
    | SumpStep -- 集水ますに段差をつくり、遡上を妨げる


type Branch
    = Searching
    | Trapping
    | Channel
    | Community
    | Restoring


{-| 前の池から持ってきたもの：習得したスキル（新しい順）と、これまでに得たポイントの合計（習得に使った分も含む）
-}
type alias Kit =
    { skills : List Skill, points : Int }


{-| その池から直接始めるときの持ちもの。谷あいのため池では、小さな池で得るくらいのポイントを持って始める
-}
starter : Site -> Kit
starter site =
    case site of
        TerracePond ->
            { skills = [], points = 0 }

        ValleyPond ->
            { skills = [], points = 12 }

        VillagePond ->
            graduate

        FringePond ->
            graduate


{-| 谷あいのため池を終えるころの持ちもの
-}
graduate : Kit
graduate =
    { skills = [ RefugeTub, WeedFence, RemovalClub, FishingDay, DipNetting, SureHands, QuickHands ], points = 28 }


{-| その池で習得できるスキル。ツリーに並べる順（枝ごとに、上の段から）。
1つ目の小さな池では自分の腕を磨き、2つ目の谷あいの池では、それに加えて仲間・罠・水辺を育てる。3つ目の里の池では、罠を使わない
-}
all : Site -> List Skill
all site =
    case site of
        TerracePond ->
            basics

        ValleyPond ->
            basics ++ advanced

        VillagePond ->
            channelled

        FringePond ->
            channelled


{-| 水路でつながる池のスキル。生きもののいる池なので、ほかの生きものもかかる罠と、コイの放流は使わない
-}
channelled : List Skill
channelled =
    List.filter (\s -> branch s /= Trapping && carp s == 0) (basics ++ advanced) ++ channel


{-| 水路の対策。池ごとに整えるもので、次の池へは持っていかない
-}
channel : List Skill
channel =
    [ MouthNet, NetPatrol, ChannelCages, MudRaking, SumpCatch, SumpStep ]


{-| 次の池へ持っていけるスキルか
-}
portable : Site -> Skill -> Bool
portable to s =
    branch s /= Channel && not (Pond.climbable to && carp s > 0)


{-| その池のツリーの枝
-}
branches : Site -> List Branch
branches site =
    List.filter (\b -> List.any (\s -> branch s == b) (all site)) [ Searching, Trapping, Channel, Community, Restoring ]


basics : List Skill
basics =
    [ QuickHands
    , SureHands
    , DipNetting
    , ReadingCover
    , BurrowDigging
    , CageTrapping
    ]


advanced : List Skill
advanced =
    [ MoreCages
    , StrongerBait
    , ManyCages
    , FinerMesh
    , CageNetwork
    , TwinRooms
    , FishingDay
    , RemovalClub
    , PopulationSurvey
    , DrainingTogether
    , WeedFence
    , RefugeTub
    , CarpRelease
    , MoreCarp
    , ManyCarp
    , CrowdedCarp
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
            Node Searching Nothing 1 "✋" "手際よく I" "探って捕るときの手際がよくなり、1回に捕れる数の上限が、始めの1.5倍になる。ザリガニが多いほど効く。"

        SureHands ->
            Node Searching (Just QuickHands) 2 "💪" "手際よく II" "1回に捕れる数の上限が、始めの3倍になる。"

        DipNetting ->
            Node Searching (Just SureHands) 2 "🥅" "たも網" "手づかみの技を磨いた先の道具。手づかみの代わりに、たも網で探る。1回に捕れる数の上限が4倍になり、稚ザリもまとめてすくえる。岸から、少し深い所にも届く。"

        ReadingCover ->
            Node Searching (Just DipNetting) 2 "👀" "隠れ場所を読む" "石や水草の陰など、ザリガニのいそうな所が分かり、1.5倍見つけやすくなる。数が減ってきたときほど効く。"

        BurrowDigging ->
            Node Searching Nothing 5 "⛏️" "巣穴掘り" "水ぎわに入り、シャベルで巣穴を掘る。冬ごもりの個体や、巣穴にいる抱卵メスは、罠にも網にもほとんど入らない。巣穴のある浅い所を探ると、準備ができていれば先に掘る。"

        CageTrapping ->
            Node Trapping Nothing 4 "🪤" "かご罠" ("かご罠" ++ String.fromInt M.cagesPerStep ++ "個を、協力者が岸辺に置く。餌で誘って捕り、大きな個体ほどよく入る。捕れたザリガニは協力者が毎日回収する。ドラッグで場所を変えられる。")

        MoreCages ->
            Node Trapping (Just CageTrapping) 2 "➕" "罠を増やす I" (moreCages 2 ++ "罠の性能は変わらないが、池の広い範囲で捕れる。")

        ManyCages ->
            Node Trapping (Just MoreCages) 3 "➕" "罠を増やす II" (moreCages 3 ++ "岸のすき間が、さらに埋まる。")

        CageNetwork ->
            Node Trapping (Just ManyCages) 4 "➕" "罠を増やす III" (moreCages 4 ++ "約9mおきに並び、岸のどこにいても近くに罠がある。")

        StrongerBait ->
            Node Trapping (Just CageTrapping) 2 "🔧" "罠の改良 I" "すべての罠の餌を、においの強い魚のあらに変える。ザリガニを誘う力と、罠に入る割合が1.6倍になる。"

        FinerMesh ->
            Node Trapping (Just StrongerBait) 2 "🔧" "罠の改良 II" "すべての罠の内側に、目の細かい網（5mm目）を張る。逃げていたMサイズ（2.5倍）や、Sサイズと稚ザリ（1.9倍）が、罠に残るようになる。それでも、罠だけで根絶するのはむずかしい。"

        TwinRooms ->
            Node Trapping (Just FinerMesh) 4 "🔧" "罠の改良 III" ("まわりにザリガニが多い罠" ++ String.fromInt M.conversionSet ++ "個を、2部屋の罠に作り変える。明るい部屋の餌で誘い、暗い部屋へ移った個体は戻れない。入口の部屋がいつも空いているので、続けてたくさん捕れる。（実物の使用には都道府県の特別採捕許可が必要）")

        FishingDay ->
            Node Community Nothing 1 "🎣" "釣り大会" ("1度だけの催し。習得したその場で開き、岸辺の大きな個体をまとめて釣る。" ++ joining FishingDay ++ "水温が低い11月下旬〜3月は開けない。釣ったザリガニは持ち帰る（別の場所に放すことは法律で禁止されている）。")

        RemovalClub ->
            Node Community (Just FishingDay) 2 "👥" "駆除の会" (joining RemovalClub ++ "毎日、協力者2人に1回ぶん、浅場を手づかみで探ってくれる。協力者が多いほど、巣穴掘りの準備も速くなる。")

        PopulationSurvey ->
            Node Community (Just RemovalClub) 2 "📊" "生息数の推定" "捕った数と手間の記録から、残っているザリガニの数を推定する。画面の上端・レポート・グラフに出て、週に1回更新される。"

        DrainingTogether ->
            Node Community (Just RemovalClub) 5 "🚰" "池干しと駆除" ("ため池を管理する人たちと話し合い、池干し（底の泥を出して水をためる量を保つための作業）に合わせて駆除できるようにする。10月中旬に、この冬に行うかを聞かれる。大勢の手が要るので仲間を集め、" ++ joining DrainingTogether)

        WeedFence ->
            Node Restoring Nothing 3 "🥬" "水草の囲い" ("協力者が、浅場の1か所（約" ++ metres Restoring.plotWidth ++ "×" ++ metres Restoring.plotHeight ++ "m）を細かい網で囲い、水草の苗を植える。食べられずに育ち、池じゅうへ広がるもとになる。ドラッグで苗ごと動かせる。")

        RefugeTub ->
            Node Restoring (Just WeedFence) 2 "🪣" "避難ビオトープ" ("池のそばに、水草を植えた容器を" ++ String.fromInt Restoring.tubs ++ "つ置き、ザリガニを抑えきれない間の避難先にする。春〜夏に、ヤゴとミズカマキリが少しずつ増える。")

        MouthNet ->
            Node Channel Nothing 3 "🥅" "水路口の網" "堤の下の水路口に、仲間が網を張る。上ってきたザリガニの7割を止める。数の多い8〜10月は網がすぐいっぱいになり、3割半しか止まらない。"

        NetPatrol ->
            Node Channel (Just MouthNet) 2 "🔦" "網の見回り" "8〜10月の間、仲間が網をたびたび空にして、ごみを取り除く。この時期も6割半を止める。"

        ChannelCages ->
            Node Channel Nothing 3 "🧺" "水路のかご網" "4〜7月に、仲間が水路へかご網を置く。池に着く前に、少しずつ減らす。"

        MudRaking ->
            Node Channel (Just ChannelCages) 3 "🪏" "水路の泥上げ" "水の少ない11〜3月に、仲間が水路の泥を上げ、中に隠れたザリガニを拾う。次の春に上り始める数が減る。"

        SumpCatch ->
            Node Channel Nothing 3 "🧑‍🌾" "集水ますの捕獲" "8〜10月に、水路の途中の集水ますにたまったザリガニを、仲間がまとめて捕る。"

        SumpStep ->
            Node Channel (Just SumpCatch) 4 "🧱" "集水ますの段差" "農家の人たちと相談し、集水ますを板でせき止めて、水が落ちる段差をつくる。上ってきたザリガニの7割が、ここで引き返す。人手は要らず、一年じゅう働く。"

        CarpRelease ->
            Node Restoring Nothing 1 "🐟" "コイの放流 I" ("コイを" ++ String.fromInt Restoring.carpReleased ++ "匹放す。稚ザリを食べるのでザリガニは減るが、コイも国内外来種で、水生昆虫やタニシなどの貝を食べ、水草を掘り返して水を濁らせる。取り除けるのは、池干しのときだけ。")

        MoreCarp ->
            Node Restoring (Just CarpRelease) 1 "🐟" "コイの放流 II" (moreCarp 2)

        ManyCarp ->
            Node Restoring (Just MoreCarp) 1 "🐟" "コイの放流 III" (moreCarp 3)

        CrowdedCarp ->
            Node Restoring (Just ManyCarp) 1 "🐟" "コイの放流 IV" (moreCarp 4)


{-| コイを追加で放すスキルの説明：`step` 段目で、放した数が合わせて何匹になるか
-}
moreCarp : Int -> String
moreCarp step =
    "コイをさらに" ++ String.fromInt Restoring.carpReleased ++ "匹放す（放した数は合わせて" ++ String.fromInt (step * Restoring.carpReleased) ++ "匹）。食べられる稚ザリが増えるぶん、水の濁りと、水草・水生昆虫・貝への害も大きくなる。取り除けるのは、池干しのときだけ。"


metres : Int -> String
metres squares =
    String.fromInt (round (2.5 * toFloat squares))


{-| 協力者の増え方の説明
-}
joining : Skill -> String
joining skill =
    "協力者が" ++ String.fromInt (people skill) ++ "人増える。"


{-| 罠を増やすスキルの説明の始まり：`step` 段目で合わせて何個になるか
-}
moreCages : Int -> String
moreCages step =
    "かご罠を" ++ String.fromInt M.cagesPerStep ++ "個増やし、合わせて" ++ String.fromInt (step * M.cagesPerStep) ++ "個にする。"


{-| そのスキルまで習得したときの、罠の合計（1段ごとに `M.cagesPerStep` 個ずつ、`M.maxTraps` 個まで）
-}
cages : Skill -> Int
cages skill =
    case skill of
        CageTrapping ->
            M.cagesPerStep

        MoreCages ->
            2 * M.cagesPerStep

        ManyCages ->
            3 * M.cagesPerStep

        CageNetwork ->
            M.maxTraps

        _ ->
            0


{-| 習得すると増える協力者の数
-}
people : Skill -> Int
people skill =
    case skill of
        FishingDay ->
            2

        RemovalClub ->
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
    = Hold -- 開く
    | Build -- 作る
    | Release -- 放す


deed : Skill -> Maybe Deed
deed skill =
    case skill of
        FishingDay ->
            Just Hold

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

        MouthNet ->
            Just "宮城県大崎市では、上の池でいくら捕っても減らず、水路に網を置くと、下の大きな池から多くのザリガニが上ってきていました。網で止めながら池の中でも捕り続けた翌年は、上の池で捕れる数が減りました。止まる割合は仮定です。"

        NetPatrol ->
            Just "大崎市の網では、週1回の見回りで捕れる数が、7月までは40匹以下、8〜10月は120〜220匹でした（2018年）。止まる割合は仮定です。"

        ChannelCages ->
            Just "愛知県安城市では、約600mの水路に48〜54個のかご網を置いて試しました（2024年度）。減る割合は仮定です。"

        MudRaking ->
            Just "手引きにある方法です。上げた泥は薄く広げ、隠れているザリガニを拾います。減る割合は仮定です。"

        SumpCatch ->
            Just "農林水産省の手引きは、集水ますなど、ザリガニの集まりやすい所を選んで捕るよう勧めています。捕れる割合は仮定です。"

        SumpStep ->
            Just "宮城県の別のため池は、水が高さ55cmの板を越えて落ちるつくりで、下流からは上れないと報告されています。段差は、魚の行き来も妨げます。このゲームでは、陸を歩くなどして越えるものもいると仮定しました。"

        PopulationSurvey ->
            Just "捕るほど、同じ手間で捕れる数が減ることを使う「除去法」です。水温などの条件がそろわないと、実際の推定は大きく外れることもあります。"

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


{-| ツリーの絵での横の位置（枝分かれの上の段は、下の2つの真ん中）。
枝が2本だけの小さな池では、まんなかに寄せる
-}
column : Site -> Skill -> Float
column site skill =
    case ( site, branch skill ) of
        ( TerracePond, Trapping ) ->
            place skill + 1.5

        ( TerracePond, _ ) ->
            place skill + 2

        ( ValleyPond, _ ) ->
            place skill

        ( _, Community ) ->
            place skill + 1

        ( _, Restoring ) ->
            place skill + 1

        _ ->
            place skill


place : Skill -> Float
place skill =
    case skill of
        QuickHands ->
            0

        BurrowDigging ->
            1

        CageTrapping ->
            2.5

        MoreCages ->
            2

        StrongerBait ->
            3

        MouthNet ->
            2

        ChannelCages ->
            3

        SumpCatch ->
            4

        FishingDay ->
            4

        PopulationSurvey ->
            -- 池干しの隣。水辺の2段目までの下が空いている
            5

        WeedFence ->
            5

        CarpRelease ->
            6

        _ ->
            -- 残りは、先に習得するスキルの真下
            parent skill |> Maybe.map place |> Maybe.withDefault 0


columns : Int
columns =
    7


{-| 段の数
-}
rows : Int
rows =
    1 + (List.map tier (all ValleyPond) |> List.maximum |> Maybe.withDefault 0)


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
  - 里の池：始めからザリガニが少ないので、少ない数で得られる（15匹ずつ）

-}
caughtFor : Site -> Int -> Int
caughtFor site n =
    case site of
        TerracePond ->
            15 * n + 4 * n * (n - 1)

        ValleyPond ->
            200 * n

        VillagePond ->
            100 * n

        FringePond ->
            100 * n

module Domain.Story exposing
    ( Story(..)
    , Recurrence(..)
    , recurrence
    , YearReview
    , YearMark
    , body
    , icon
    , stopsTime
    , headline
    , isMinor
    , title
    )

{-| ゲーム中に起こる出来事と、そこから学べること（教材としての解説文）。
-}

import Domain.Management as Management exposing (Method, Tool(..))
import Domain.Natives as Natives exposing (Native)


{-| 年のはじめ・終わりの池の様子
-}
type alias YearMark =
    { adults : Int
    , juveniles : Int
    , plantCover : Int -- 水草の被度（%）
    , transparency : Int -- 透明度（cm）
    , volunteers : Int
    , traps : Int
    }


{-| 1年のふりかえり：年のはじめと終わりを比べ、捕獲の内訳と前の年の捕獲数を添える
-}
type alias YearReview =
    { year : Int
    , start : YearMark
    , end : YearMark
    , caught : Int
    , caughtLastYear : Maybe Int
    , byMethod : List ( String, Int )
    }


type Story
    = Welcome
    | MethodUnlocked Method
    | SkillUp Int -- 探る腕前がこのレベルになった
    | WinterDormancy
    | SpringAwakening
    | BroodingInBurrows
    | JuvenileRelease
    | BroodReleased { juveniles : Int, mothers : Int }
    | Compensation
    | LowDensityReached
    | KaiboriStarted
    | KaiboriHarvest { caught : Int, stranded : Int, hidden : Int, carp : Int, traps : Int }
    | SeedBankSprouts
    | CarpReleased
    | CatchRules -- 捕まえたザリガニの扱い（条件付特定外来生物）
    | PlantsReturning
    | MurkyWater
    | WaterClearing
    | DragonflyBoom
    | NativeReturned Native
    | NativeLost Native
    | VolunteersJoined Int String
    | EradicationAchieved
    | EcosystemRecovered
    | YearEnded YearReview


{-| 時間を止めて解説を見せるか。止めるのは、始まり・1年のふりかえり・目標の達成だけ
（池干しの選択は `World.Plan` が止める）。ほかは画面の端に1行で知らせ、読みたい人が開く
-}
stopsTime : Story -> Bool
stopsTime story =
    case story of
        Welcome ->
            True

        YearEnded _ ->
            True

        EradicationAchieved ->
            True

        EcosystemRecovered ->
            True

        _ ->
            False


{-| 知らせがいくつも重なったとき、後回しにするもの
-}
isMinor : Story -> Bool
isMinor story =
    case story of
        VolunteersJoined _ _ ->
            True

        MethodUnlocked _ ->
            True

        KaiboriStarted ->
            True

        _ ->
            False


{-| 画面の端に出す1行。開かなくても要点が分かるように、結果の数や次の手がかりを入れる
-}
headline : Story -> String
headline story =
    case story of
        KaiboriHarvest r ->
            "池干しで" ++ String.fromInt r.caught ++ "匹捕獲。巣穴などに約" ++ String.fromInt r.hidden ++ "匹が残る"

        BroodReleased b ->
            "残っていたメスが稚ザリを約" ++ String.fromInt b.juveniles ++ "匹放った"

        LowDensityReached ->
            "成体が始めの1割以下に。罠以外の方法も使おう"

        SkillUp skill ->
            if skill == Management.netAfterSkill then
                title story ++ "。棚にたも網が並んだ"

            else
                title story ++ "。1回に多く捕れる"

        CatchRules ->
            "釣ったザリガニを別の場所へ放すのは法律で禁止"

        CarpReleased ->
            "コイを放流。稚ザリのほか、在来の虫や貝も食べる"

        MurkyWater ->
            "水が濁り、水草が育ちにくい"

        BroodingInBurrows ->
            "繁殖期：メスが巣穴で卵を抱えている"

        _ ->
            title story


icon : Story -> String
icon story =
    case story of
        Welcome ->
            "🏞️"

        MethodUnlocked _ ->
            "🔓"

        SkillUp _ ->
            "💪"

        WinterDormancy ->
            "❄️"

        SpringAwakening ->
            "🌸"

        BroodingInBurrows ->
            "🕳️"

        JuvenileRelease ->
            "🥚"

        BroodReleased _ ->
            "🦞"

        Compensation ->
            "⚖️"

        LowDensityReached ->
            "📉"

        KaiboriStarted ->
            "🚰"

        KaiboriHarvest _ ->
            "🪣"

        SeedBankSprouts ->
            "🌱"

        CatchRules ->
            "⚖️"

        CarpReleased ->
            "🐟"

        PlantsReturning ->
            "🌿"

        MurkyWater ->
            "🟫"

        WaterClearing ->
            "💧"

        DragonflyBoom ->
            "🪽"

        NativeReturned _ ->
            "✨"

        NativeLost _ ->
            "🥀"

        VolunteersJoined _ _ ->
            "🙋"

        EradicationAchieved ->
            "🏆"

        EcosystemRecovered ->
            "🎉"

        YearEnded _ ->
            "📅"


title : Story -> String
title story =
    case story of
        Welcome ->
            "ため池にアメリカザリガニが大繁殖！"

        MethodUnlocked method ->
            "使えるようになりました：" ++ Management.methodLabel method

        SkillUp skill ->
            "探る腕前が Lv." ++ String.fromInt skill ++ " になった"

        WinterDormancy ->
            "冬が来た：ザリガニは巣穴へ"

        SpringAwakening ->
            "春：ザリガニが動き出す"

        BroodingInBurrows ->
            "繁殖期：メスが巣穴で抱卵中"

        JuvenileRelease ->
            "稚ザリが巣穴から出てきた"

        BroodReleased _ ->
            "残っていたメスが稚ザリを放った！"

        Compensation ->
            "大きな個体が減ると、稚ザリが増える？"

        LowDensityReached ->
            "低密度化を達成！"

        KaiboriStarted ->
            "池干し（かいぼり）開始"

        KaiboriHarvest _ ->
            "かいぼりの成果"

        SeedBankSprouts ->
            "干した池底から水草が芽吹いた"

        CatchRules ->
            "釣ったザリガニはどうする？"

        CarpReleased ->
            "コイを放流しました"

        PlantsReturning ->
            "水草が戻ってきた"

        MurkyWater ->
            "池の水が濁っている"

        WaterClearing ->
            "水が澄んできた！"

        DragonflyBoom ->
            "ヤゴが増えている！"

        NativeReturned n ->
            Natives.label n ++ "が飛来した！"

        NativeLost n ->
            Natives.label n ++ "が池からいなくなった"

        VolunteersJoined n _ ->
            "協力者が" ++ String.fromInt n ++ "人増えました"

        EradicationAchieved ->
            "根絶達成！"

        EcosystemRecovered ->
            "この池はよみがえりました！"

        YearEnded r ->
            String.fromInt r.year ++ "年目のふりかえり"


body : Story -> String
body story =
    case story of
        Welcome ->
            "このため池では、特定外来生物アメリカザリガニが増えすぎて、水草が食べ尽くされ、メダカやゲンゴロウなどの在来の生きものが姿を消しつつあります。\n\n最初は「手づかみ」しかできません。浅瀬をクリックしてザリガニを捕まえましょう。1匹捕まえるごとに、地域から「応援」が1つ集まります。\n\n自分で捕る経験を積むほど腕前が上がり、1回に多く捕れるようになります。\n\n応援がたまったら、画面の下の棚から品物を選びましょう。水草を守る囲い、生きものの避難先などがあり、活動が進むと新しい道具や罠も並びます。応援が集まるのは、ザリガニを捕ったときだけです。ザリガニが減ると応援も集まりにくくなるので、何に使うかをよく考えましょう。\n\n目標は、ザリガニを根絶するか、低密度に抑えて水草と在来生物を回復させることです。"

        MethodUnlocked method ->
            Management.methodDescription method

        SkillUp skill ->
            "ザリガニを探して捕る経験を積み、手際がよくなりました。1回に捕れる数の上限が、始めの"
                ++ String.fromFloat (Management.toolPower Hands skill)
                ++ "倍になりました。\n\n"
                ++ (if skill == Management.netAfterSkill then
                        "手づかみに慣れたので、棚に「たも網」が並びます。持ちかえても、腕前はそのままです。\n\n"

                    else
                        ""
                   )
                ++ (if skill < Management.maxSkill then
                        "腕前は、自分で探って捕った数が増えると自然に上がります。罠や釣り大会で捕れた分は入りません。"

                    else
                        "腕前はこれが最高です。"
                   )

        WinterDormancy ->
            "水温が10℃を下回ると、アメリカザリガニは活動が鈍り、岸の巣穴や泥の中でじっと冬を越します。この季節は罠にも入らず、釣りでも釣れません。\n\n逆に言えば、ザリガニが動かない冬は池干し（かいぼり）のチャンス。ただし巣穴に潜った個体は残ってしまいます。"

        SpringAwakening ->
            "水温が上がるとザリガニは巣穴から出て、活発にエサを探し始めます。夜間、水際の浅い場所で特によく活動します。\n\n罠は浅場や岸辺、特に堤の近くに置くと効果的です。"

        BroodingInBurrows ->
            "夏の終わりから秋はアメリカザリガニの主な繁殖期です。交尾を終えたメスは巣穴にこもり、100〜400個ほど（大きなメスでは500個を超えることも）の卵をお腹に抱えて守ります。\n\n卵を抱えたメスは巣穴にこもりがちで、罠にはなかなか入りません。産卵が始まる夏までにどれだけ成体を減らせたかが、来年の数を左右します。"

        JuvenileRelease ->
            "孵化した稚ザリは、しばらく母親のお腹につかまって過ごした後、独り立ちします。ひと腹で300匹ほどの稚ザリが一度に出てきます。\n\nこれが「繁殖能力が高い」と言われる理由です。"

        BroodReleased b ->
            (if b.mothers > 1 then
                "見つけきれなかったメス" ++ String.fromInt b.mothers ++ "匹が"

             else
                "見つけきれなかったメスが"
            )
                ++ "巣穴の中で卵を抱えていて、稚ザリ約"
                ++ String.fromInt b.juveniles
                ++ "匹がいっせいに出てきました。\n\n残りがわずか数匹でも、オスとメスが出会って交尾・産卵すれば、ひと腹で数百匹に戻ってしまいます。低密度になってからも捕獲を続けることが大切です。稚ザリは罠に入りにくいので、たも網で巣穴のまわりの浅場を探しましょう。"

        Compensation ->
            "大きなザリガニは、小さな稚ザリを食べてしまいます（共食い）。そのため、罠や釣りで大きな個体ばかりを捕ると、共食いが減って稚ザリが生き残りやすくなる「補償作用」が起こることがあります。\n\n稚ザリも捕れる「たも網」や、細目のトラップを組み合わせることが大切です。"

        LowDensityReached ->
            "ザリガニの成体が最初の1割以下になりました。\n\n数が少なくなると、メスが交尾相手に出会えない「アリー効果」が働き、繁殖が追いつかなくなります。ここで手を緩めず駆除を続けることが根絶への近道です。\n\nただし、餌で誘う罠に入るのは、おもに大きな個体です。英国の川でザリガニ（シグナルザリガニ）を調べた研究では、ふつうの罠に入る大きさの個体は全体の2.3%しかおらず、繁殖できるのに罠にはほとんど入らない大きさの個体もいました。罠で数を減らすことはできても、罠だけで根絶するのはむずかしいのです。このゲームでも、成熟したばかりの小さな成体は罠にほとんど入らず、罠で大きな成体を減らすほど、残るのは小さな成体になります（「くわしい情報」のグラフの「小さな成体」）。ここからは、たも網で浅場を探したり、シャベルで巣穴を掘ったり、池干しをしたりと、ほかの方法も組み合わせましょう。水草や在来生物の回復にも注目しましょう。"

        KaiboriStarted ->
            "池の水を抜き始めました。水位が下がると、浅場が干上がり、ザリガニや魚は残った水たまりに集まります。\n\nザリガニの一部は乾燥を避けて巣穴に逃げ込みます。水がなくても湿った巣穴の中で生き延びられるのが、アメリカザリガニの手強いところです。"

        KaiboriHarvest r ->
            "地域のみんなで一斉に捕獲し、ザリガニを"
                ++ String.fromInt r.caught
                ++ "匹捕まえました。"
                ++ (if r.stranded > 0 then
                        "水を抜く間に、干上がった浅場に取り残されて死んだザリガニ（多くは稚ザリ）も約" ++ String.fromInt r.stranded ++ "匹いました（応援に数えます）。"

                    else
                        ""
                   )
                ++ (if r.carp > 0 then
                        "コイ" ++ String.fromInt r.carp ++ "匹も回収しました。"

                    else
                        ""
                   )
                ++ (if r.traps > 0 then
                        "\n\n置いてあった罠" ++ String.fromInt r.traps ++ "個は、協力者が引き上げています。池が満水に戻ったら、元の場所に置き直します。"

                    else
                        ""
                   )
                ++ "\n\nしかし、まだおよそ"
                ++ String.fromInt r.hidden
                ++ "匹が巣穴や泥の中に潜んでいます。池干しの間に、干上がった池底や水たまりを網で探しましょう。在来の魚は一時的に保護して、注水後に池へ戻します。"

        SeedBankSprouts ->
            "池底を干して日光に当てると、泥の中で眠っていた水草のタネ（埋土種子）が目を覚まします。かいぼりには水草を復活させる効果もあるのです。"

        CatchRules ->
            "アメリカザリガニは、2023年6月1日から「条件付特定外来生物」になりました。捕まえること、家で飼うこと、知り合いに無料でゆずることは、これまでどおり許可なしでできます。しかし、野外に放すこと、売ったり買ったりすること、たくさんの人に配ることは、法律で禁止されています。\n\n釣ったその場で放す「キャッチアンドリリース」は規制の対象ではありませんが、駆除のための釣り大会では持ち帰ります。持ち帰ったザリガニは、最後まで責任をもって飼うか、駆除の取り組みに渡しましょう。別の池や川に放すと、そこでも水草や生きものが食べ尽くされてしまいます。"

        CarpReleased ->
            "コイはザリガニの稚ザリを食べるので、ザリガニを減らす効果があります。しかしコイ自身も「国内外来種」で、水生昆虫やタニシなどの貝を食べ、水草を掘り返して水を濁らせます。\n\n本当にコイに頼ってよいか、在来生物の変化を見ながら考えてみましょう。"

        MurkyWater ->
            "ザリガニの多い池は、水が茶色く濁りがちです。ザリガニが底の泥をかき回して巻き上げ、泥を押さえていた水草も食べたり切ったりしてしまうからです。\n\n濁ると水底に光が届かず、水草はますます育ちにくくなります。「水草がない → 濁る → 水草が育たない」という悪循環です。ザリガニを減らしても、水草が戻り始めるまでは、なかなか澄みません。\n\n池の水の色の変化に注目しましょう。"

        WaterClearing ->
            "ザリガニが活発な暖かい季節なのに、透明度が80cmを超え、池の底が見えるようになってきました。（冬はザリガニが巣穴にこもるので一時的に澄みますが、それとは違います）水草が泥を押さえ、栄養を取り込むので、水はさらに澄み、水草はますます育ちやすくなります。悪循環が「良い循環」に変わったのです。\n\nかいぼりで池底を干すと泥が締まり、その後しばらくは濁りにくくなります。"

        PlantsReturning ->
            "ザリガニの食害が減り、水草が池に戻ってきました。水草はメダカの産卵場所、ゲンゴロウやミズカマキリの足場、稚魚の隠れ家になります。\n\n池の変化を見た地域の人たちが、活動に加わってくれました。"

        DragonflyBoom ->
            "ザリガニを減らしたため池では、真っ先にトンボのヤゴが増えることが知られています。トンボは飛んでやってきて卵を産むので、捕食者がいなくなると素早く回復するのです。"

        NativeReturned n ->
            Natives.label n ++ "が周辺の池から飛んできました。" ++ Natives.note n

        NativeLost n ->
            case Natives.mobility n of
                Natives.Swimmer ->
                    Natives.label n ++ "がこの池から姿を消しました。魚は自力で他の池から移ってくることができないため、一度いなくなると戻りません。"

                _ ->
                    Natives.label n ++ "がこの池から姿を消しました。環境が良くなれば、周辺から戻ってくるかもしれません。"

        VolunteersJoined n why ->
            why ++ " 協力者が" ++ String.fromInt n ++ "人増え、釣り大会や巣穴掘りの準備が速くなりました。"

        EradicationAchieved ->
            "池の中のアメリカザリガニがいなくなりました！\n\n実際の駆除では、捕獲がゼロの状態が何年も続くことを確認して初めて「根絶」と判断します。また、近くの水路や池からの再侵入を防ぐことも大切です。"

        EcosystemRecovered ->
            "回復の目標をすべて達成しました。水草が茂り、メダカやヤゴ、水生昆虫が戻ってきました。ザリガニを完全にゼロにできなくても、低密度に抑え続けることで生態系は回復できるのです。\n\nこのまま遊び続けて、根絶を目指すこともできます。"

        YearEnded r ->
            yearInsights r |> String.join "\n\n"


{-| 同じ出来事が何度も起こりうるか。`Once` の出来事は一度伝えたら繰り返さない
-}
type Recurrence
    = Once
    | EveryTime


recurrence : Story -> Recurrence
recurrence story =
    case story of
        NativeLost _ ->
            EveryTime

        NativeReturned _ ->
            EveryTime

        VolunteersJoined _ _ ->
            EveryTime

        KaiboriHarvest _ ->
            EveryTime

        BroodReleased _ ->
            EveryTime

        SeedBankSprouts ->
            EveryTime

        YearEnded _ ->
            EveryTime

        _ ->
            Once


{-| 1年のふりかえりの気づき：数字の変化から、次の年に向けたヒントを選ぶ
-}
yearInsights : YearReview -> List String
yearInsights r =
    let
        pct a b =
            if b <= 0 then
                0

            else
                round (100 * toFloat a / toFloat b)

        adults =
            if r.end.adults > r.start.adults then
                Just ("成体は1年で約" ++ String.fromInt r.start.adults ++ "匹から約" ++ String.fromInt r.end.adults ++ "匹に増えました。繁殖に駆除が追いついていません。メスが卵を産む夏の終わりまでに、成体を減らしておきましょう。")

            else if r.end.adults * 2 <= r.start.adults then
                Just ("成体は1年で約" ++ String.fromInt r.start.adults ++ "匹から約" ++ String.fromInt r.end.adults ++ "匹へ、半分以下に減りました（年のはじめの" ++ String.fromInt (pct r.end.adults r.start.adults) ++ "%）。")

            else
                Just ("成体は1年で約" ++ String.fromInt r.start.adults ++ "匹から約" ++ String.fromInt r.end.adults ++ "匹になりました（年のはじめの" ++ String.fromInt (pct r.end.adults r.start.adults) ++ "%）。")

        compensation =
            if r.end.adults < r.start.adults && r.end.juveniles > r.start.juveniles * 3 // 2 && r.end.juveniles > 200 then
                Just "成体は減りましたが、稚ザリは増えています。大きな個体が減ると、共食いや餌の取り合いが減って、稚ザリが生き残りやすくなるためです。たも網で稚ザリも捕りましょう。"

            else
                Nothing

        catchTrend =
            case r.caughtLastYear of
                Just last ->
                    if r.caught < last && r.end.adults < r.start.adults then
                        Just ("捕獲数は前の年（" ++ String.fromInt last ++ "匹）より少なくなりました。池のザリガニが減ってきた証拠です。")

                    else if r.caught > last then
                        Just ("捕獲数は前の年（" ++ String.fromInt last ++ "匹）より増えました。")

                    else
                        Nothing

                Nothing ->
                    Nothing

        plants =
            if r.end.plantCover >= r.start.plantCover + 10 then
                Just "水草が戻り始めています。水草はトンボのヤゴやメダカのすみかになります。"

            else
                Nothing
    in
    List.filterMap identity [ adults, compensation, catchTrend, plants ]


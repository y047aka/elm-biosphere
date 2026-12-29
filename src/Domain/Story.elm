module Domain.Story exposing
    ( Story(..)
    , Recurrence(..)
    , recurrence
    , body
    , icon
    , stopsTime
    , headline
    , isMinor
    , isLocal
    , title
    )

{-| ゲーム中に起こる出来事と、そこから学べること（教材としての解説文）。
-}

import Domain.Natives as Natives exposing (Native)
import Domain.Pond as Pond exposing (Site(..))
import Domain.Progress as Progress
import Domain.Skill as Skill
import Domain.Report as Report exposing (Report)


type Story
    = Welcome Site
    | MovedOn { to : Site, done : Bool } -- 次の池へ来た。前の池で目標（根絶の確認・回復）に届いたか
    | FirstPoint -- 始めてのスキルポイント
    | WinterDormancy
    | SpringAwakening
    | BroodingInBurrows
    | JuvenileRelease
    | BroodReleased
    | Compensation
    | LowDensityReached
    | KaiboriStarted
    | LoweringStarted -- 冬の水位下げを始めた
    | EgretsCome -- 水位を下げた池に、サギが食べに来た
    | SummerFalling -- 夏に、池の水が減り始めた
    | WinterTalkComing -- 9月：来月、冬の水位を決める
    | KaiboriHarvest { caught : Int, stranded : Int, hidden : Bool, carp : Int, traps : Int }
    | SeedBankSprouts
    | CarpReleased
    | CatchRules -- 捕まえたザリガニの扱い（条件付特定外来生物）
    | PlantsReturning
    | MurkyWater
    | WaterClearing
    | DragonflyBoom
    | NativeReturned Native
    | NativeLost Native
    | ClassOpened -- その夏の、初めての日曜の親子教室
    | EradicationAchieved
    | StragglersFound -- 一斉に調べたら、まだ残っていた
    | EradicationConfirmed -- 一斉に調べても、見つからなかった
    | EcosystemRecovered Site
    | PondRecovered -- 2つの池のうち、1つが目標に届いた
    | ClimbersCome -- 水路を上ってくるザリガニが急に増える時期が来た
    | SeasonEnded Report -- 季節のレポート（年に4回）


{-| 時間を止めて解説を見せるか。止めるのは、始まり・季節のレポート・目標の達成だけ
（池干しの選択は `World.Plan` が止める）。ほかは画面の端に1行で知らせ、読みたい人が開く
-}
stopsTime : Story -> Bool
stopsTime story =
    case story of
        Welcome _ ->
            True

        MovedOn _ ->
            True

        SeasonEnded _ ->
            True

        EradicationAchieved ->
            True

        EradicationConfirmed ->
            True

        EcosystemRecovered _ ->
            True

        _ ->
            False


{-| 知らせがいくつも重なったとき、後回しにするもの
-}
isMinor : Story -> Bool
isMinor story =
    case story of
        ClassOpened ->
            True

        KaiboriStarted ->
            True

        LoweringStarted ->
            True

        _ ->
            False


{-| 画面の端に出す1行。開かなくても要点が分かるように、結果の数や次の手がかりを入れる
-}
headline : Story -> String
headline story =
    case story of
        KaiboriHarvest r ->
            "池干しで" ++ String.fromInt r.caught ++ "匹を捕獲"
                ++ (if r.hidden then
                        "。巣穴に潜ったザリガニは残る"

                    else
                        ""
                   )

        BroodReleased ->
            "残っていたメスが稚ザリを放った"

        LowDensityReached ->
            "ザリガニがめっきり減った。罠以外の方法も使おう"

        FirstPoint ->
            "ポイントが貯まった。スキルを選ぼう"

        CatchRules ->
            "捕まえたザリガニを別の場所へ放すのは法律で禁止"

        CarpReleased ->
            "コイを放流。稚ザリのほか、在来の虫や貝も食べる"

        StragglersFound ->
            "一斉に調べたら、まだ残っていた。捕獲を続けよう"

        MurkyWater ->
            "水が濁り、水草が育ちにくい"

        BroodingInBurrows ->
            "繁殖期：メスが巣穴で卵を抱えている"

        ClimbersCome ->
            "水路を上ってくるザリガニが増えてきた"

        _ ->
            title story


{-| どの池のことかを添えて伝えるもの（2つの池を一緒に手入れしているとき）。ほかは、季節や地域のこと
-}
isLocal : Story -> Bool
isLocal story =
    case story of
        BroodReleased ->
            True

        Compensation ->
            True

        LowDensityReached ->
            True

        KaiboriHarvest _ ->
            True

        SeedBankSprouts ->
            True

        PlantsReturning ->
            True

        MurkyWater ->
            True

        WaterClearing ->
            True

        DragonflyBoom ->
            True

        NativeReturned _ ->
            True

        NativeLost _ ->
            True

        PondRecovered ->
            True

        _ ->
            False


icon : Story -> String
icon story =
    case story of
        Welcome _ ->
            "🏞️"

        MovedOn _ ->
            "🏞️"

        FirstPoint ->
            "🌳"

        WinterDormancy ->
            "❄️"

        SpringAwakening ->
            "🌸"

        BroodingInBurrows ->
            "🕳️"

        JuvenileRelease ->
            "🥚"

        BroodReleased ->
            "🦞"

        Compensation ->
            "⚖️"

        LowDensityReached ->
            "📉"

        KaiboriStarted ->
            "🚰"

        LoweringStarted ->
            "📉"

        EgretsCome ->
            "🐦"

        SummerFalling ->
            "☀️"

        WinterTalkComing ->
            "🗓️"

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

        ClassOpened ->
            "🎣"

        EradicationAchieved ->
            "🏆"

        StragglersFound ->
            "🔦"

        EradicationConfirmed ->
            "🏆"

        EcosystemRecovered _ ->
            "🎉"

        PondRecovered ->
            "🎉"

        ClimbersCome ->
            "🌾"

        SeasonEnded r ->
            Report.icon r


title : Story -> String
title story =
    case story of
        Welcome ValleyPond ->
            "ため池にアメリカザリガニが大繁殖！"

        MovedOn { to } ->
            "次は、" ++ Pond.siteName to ++ "へ"

        PondRecovered ->
            "回復の目標に届いた"

        ClimbersCome ->
            "水路を上ってくるザリガニが増えてきた"

        Welcome FringePond ->
            "里はずれの池へ"

        Welcome LakePond ->
            "下の大きな池へ"

        Welcome TerracePond ->
            "棚田の小さな池にもアメリカザリガニが！"

        FirstPoint ->
            "スキルポイントが貯まった"

        WinterDormancy ->
            "冬が来た：ザリガニは巣穴へ"

        SpringAwakening ->
            "春：ザリガニが動き出す"

        BroodingInBurrows ->
            "繁殖期：メスが巣穴で抱卵中"

        JuvenileRelease ->
            "稚ザリが巣穴から出てきた"

        BroodReleased ->
            "残っていたメスが稚ザリを放った！"

        Compensation ->
            "大きな個体が減ると、稚ザリが増える？"

        LowDensityReached ->
            "低密度化を達成！"

        KaiboriStarted ->
            "池干し（かいぼり）開始"

        LoweringStarted ->
            "水位を下げ始めました"

        EgretsCome ->
            "浅くなった池に、サギが来ました"

        SummerFalling ->
            "夏になり、池の水が減ってきました"

        WinterTalkComing ->
            "来月は、冬の水位を決める話し合い"

        KaiboriHarvest _ ->
            "かいぼりの成果"

        SeedBankSprouts ->
            "干した池底から水草が芽吹いた"

        CatchRules ->
            "捕まえたザリガニはどうする？"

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

        ClassOpened ->
            "今年の親子教室が始まりました"

        EradicationAchieved ->
            "根絶達成！"

        StragglersFound ->
            "まだ残っていた！"

        EradicationConfirmed ->
            "根絶を確認しました！"

        EcosystemRecovered FringePond ->
            "2つの池がよみがえりました！"

        EcosystemRecovered _ ->
            "この池はよみがえりました！"

        SeasonEnded r ->
            Report.title r


body : Story -> String
body story =
    case story of
        Welcome ValleyPond ->
            "谷をせき止めた、約" ++ String.fromInt (10 * round (Pond.squareMeters ValleyPond / 10)) ++ "m²のため池です。特定外来生物アメリカザリガニが増えすぎて、水草が食べ尽くされ、メダカやゲンゴロウなどの在来の生きものが姿を消しつつあります。\n\n棚田の小さな池で習得できるスキルは、すべて習得したところから始めます。この池では、WASD・矢印キーで自分の人物を歩かせると、進む先を探ります。先に罠があれば回収します。マスをクリックして捕まえることもできます。捕まえた数が「スキルポイント」になります。罠・仲間・水辺の枝から、できることを増やしましょう。\n\n目標は、ザリガニを根絶するか、低密度に抑えて水草と在来生物を回復させることです。"

        MovedOn { to, done } ->
            if to == FringePond then
                (if done then
                    "谷あいのため池には、水草とトンボが戻ってきました。その話を聞いて、里はずれから相談が来ました。"

                 else
                    "谷あいのため池の手入れは、まだ途中です。そこで学んだことを持って、里はずれの池へ向かいます。"
                )
                    ++ "\n\n季節がめぐり、次の春が来ました。"
                    ++ twinPonds
                    ++ "\n\nこれまでに習得したスキルは、仲間たちが受けついで使います。"

            else
                (if done then
                "棚田の小さな池では、最後の1匹まで捕りきりました。その話を聞いて、谷あいのため池から相談が来ました。"

             else
                "棚田の小さな池では、根絶を確かめるところまでは届きませんでした。そこで学んだことを持って、谷あいのため池へ向かいます。"
            )
                ++ "\n\n季節がめぐり、次の春が来ました。ここでもアメリカザリガニが増えすぎて、水草が食べ尽くされ、在来の生きものが姿を消しつつあります。広さは小さな池の7倍以上、深さは倍以上。最後の1匹まで追うのは、ずっとむずかしくなります。\n\nこの池では、WASD・矢印キーで自分の人物を歩かせると、進む先を探ります。マスをクリックして捕まえることもできます。\n\n根絶できなくても、できることがあります。目標は、ザリガニを低密度に抑えて、水草と在来の生きものを取り戻すことです（根絶でも達成です）。\n\n小さな池で磨いた技と、残ったポイントはそのまま使えます。ここからは、罠を増やす、仲間を集める、水辺を手入れする、も選べます。捕れる数が多いので、1ポイントに要る数も増えます。"

        ClimbersCome ->
            "池の水は、堤の下の水路を通って、下の大きな池へ流れています。その水路を、大きな池のザリガニが逆にさかのぼってきます。\n\n宮城県のため池では、水路の網で1回に捕れる数が、7月までは40匹以下だったのに、8〜10月は120〜220匹に増えました。9〜11月には、子を抱えたメスも多く入りました。"

        Welcome LakePond ->
            body (Welcome FringePond)

        Welcome FringePond ->
            twinPonds ++ "\n\nこれまでに習得したスキルは、仲間たちが受けついで使います。"

        Welcome TerracePond ->
            "棚田に水を送る、約" ++ String.fromInt (10 * round (Pond.squareMeters TerracePond / 10)) ++ "m²の小さな池です。ここでもアメリカザリガニが増え、水草がすっかりなくなりました。\n\nこの池の目標は根絶です。最後の1匹まで捕りきりましょう。捕まえた数が「スキルポイント」になります。マスをクリックするか、WASD・矢印キーで自分の人物を歩かせて捕まえます。歩くと、進む先を探ります。\n\nまずは自分の腕を磨く池です。ここで習得したスキルは、次の池でも使えます。\n\nいなくなったことは、目では分かりません。1匹も捕れない日が" ++ String.fromInt Progress.quietDays ++ "日続いたら、みんなで一斉に調べます。\n\n環境省の手引きによると、根絶に至った例はほとんどありません。その数少ない例の1つは、約230m²のため池です。罠を置き続けて見回り、翌年の春から夏には見つからなくなりました。"

        FirstPoint ->
            "ザリガニを捕まえた数が、スキルポイントになりました。「スキル」のツリーを開き、どこから伸ばすかを選びましょう。\n\nすべてを習得するのは大変なので、いま池に要るものから選びましょう。"

        WinterDormancy ->
            "水温が10℃を下回ると、アメリカザリガニは活動が鈍り、岸の巣穴や泥の中でじっと冬を越します。この季節は罠にも入らず、釣りでも釣れません。\n\n逆に言えば、ザリガニが動かない冬は池干し（かいぼり）のチャンス。ただし巣穴に潜った個体は残ってしまいます。"

        SpringAwakening ->
            "水温が上がるとザリガニは巣穴から出て、活発にエサを探し始めます。夜間、水際の浅い場所で特によく活動します。\n\n罠は浅場や岸辺、特に堤の近くに置くと効果的です。"

        BroodingInBurrows ->
            "夏の終わりから秋はアメリカザリガニの主な繁殖期です。交尾を終えたメスは巣穴にこもり、100〜400個ほど（大きなメスでは500個を超えることも）の卵をお腹に抱えて守ります。\n\n卵を抱えたメスは巣穴にこもりがちで、罠にはなかなか入りません。産卵が始まる夏までにどれだけ成体を減らせたかが、来年の数を左右します。"

        JuvenileRelease ->
            "孵化した稚ザリは、しばらく母親のお腹につかまって過ごした後、独り立ちします。ひと腹で300匹ほどの稚ザリが一度に出てきます。\n\nこれが「繁殖能力が高い」と言われる理由です。"

        BroodReleased ->
            "見つけきれなかったメスが巣穴の中で卵を抱えていて、稚ザリがいっせいに出てきました。ひと腹は200〜400匹ほどです。\n\n残りがわずか数匹でも、オスとメスが出会って交尾・産卵すれば、ひと腹で数百匹に戻ってしまいます。低密度になってからも捕獲を続けることが大切です。稚ザリは罠に入りにくいので、たも網で巣穴のまわりの浅場を探しましょう。"

        Compensation ->
            "大きなザリガニは、小さな稚ザリを食べてしまいます（共食い）。そのため、罠や釣りで大きな個体ばかりを捕ると、共食いが減って稚ザリが生き残りやすくなる「補償作用」が起こることがあります。\n\n稚ザリも捕れる「たも網」や、細目のトラップを組み合わせることが大切です。"

        LowDensityReached ->
            "池のザリガニは、始めのころよりずっと少なくなりました。\n\n数が少なくなると、メスが交尾相手に出会えない「アリー効果」が働き、繁殖が追いつかなくなります。ここで手を緩めず捕獲を続けることが根絶への近道です。\n\nただし、餌で誘う罠に入るのは、おもに大きな個体です。英国の川でザリガニ（シグナルザリガニ）を調べた研究では、ふつうの罠に入る大きさの個体は全体の2.3%しかおらず、繁殖できるのに罠にはほとんど入らない大きさの個体もいました。罠で数を減らすことはできても、罠だけで根絶するのはむずかしいのです。このゲームでも、成熟したばかりの小さな成体は罠にほとんど入らず、罠で大きな成体を減らすほど、残るのは小さなMサイズになります。ここからは、たも網で浅場を探したり、シャベルで巣穴を掘ったり、池干しをしたりと、ほかの方法も組み合わせましょう。水草や在来生物の回復にも注目しましょう。"

        KaiboriStarted ->
            "池の水を抜き始めました。水位が下がると、浅場が干上がり、ザリガニや魚は残った水たまりに集まります。\n\nザリガニの一部は乾燥を避けて巣穴に逃げ込みます。水がなくても湿った巣穴の中で生き延びられるのが、アメリカザリガニの手強いところです。"

        LoweringStarted ->
            "水位をゆっくり下げ、2月の終わりまで低いままにします。3月に、田んぼで使う水をためます。\n\nいちばん深い所の水は残るので、魚や水生昆虫はそこで冬を越せます。池干しのように、一度にたくさん捕ることはできません。"

        EgretsCome ->
            "水位を下げると、サギの歩ける浅い所が広がります。サギは、水ぎわに取り残されたザリガニを食べます。\n\n千葉市の舟田池では、冬に水位を下げる年を続けるとアメリカザリガニが減り、1年休むと、また増えました。サギ類に食べられやすくなったことが、理由の1つと考えられています。"

        SummerFalling ->
            "田んぼへ水を送るので、夏のため池は水が減ります。浅い岸辺は干上がり、ザリガニは残った水へ移ります。岸の罠は、仲間が新しい水ぎわへ移します。宮城県大崎市の、捕獲を続けているため池では、夏に水位が2m以上下がることもあります。\n\n秋になって田んぼに水を使わなくなると、水位は少しずつ戻り、罠も元の場所へ戻します。"

        WinterTalkComing ->
            "田んぼに水を使わなくなる10月中旬に、池を管理する人たちが、冬の間の水位を決めます。ザリガニを減らす方法は2つあり、スキルを習得していると選べます。冬の間に習得したときは、そのときに選べます。\n\n🚰 池干し（「地域」の「池干しと捕獲」）：水を抜いて、大勢で一度に捕ります。水草の種が目をさまし、コイも取り除けます。その間、罠は使えず、巣穴に潜った個体は残ります。\n\n📉 冬の水位下げ（「研究」）：2月の終わりまで、水を途中まで下げます。浅くなった所で、サギがザリガニを食べます。罠も続けて使えます。"

        KaiboriHarvest r ->
            "地域のみんなで一斉に捕獲し、ザリガニを"
                ++ String.fromInt r.caught
                ++ "匹捕まえました。"
                ++ (if r.stranded > 0 then
                        "水を抜く間に、干上がった浅場に取り残されて死んだザリガニ（多くは稚ザリ）も約" ++ String.fromInt r.stranded ++ "匹いました（捕獲には数えません）。"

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
                ++ (if r.hidden then
                        "\n\nしかし、巣穴や泥の中にはまだ潜んでいます。何匹残っているかは、水を抜いても分かりません。"

                    else
                        "\n\n"
                   )
                ++ "池干しの間に、干上がった池底や水たまりを網で探しましょう。在来の魚は一時的に保護して、注水後に池へ戻します。"

        SeedBankSprouts ->
            "池底を干して日光に当てると、泥の中で眠っていた水草のタネ（埋土種子）が目を覚まします。かいぼりには水草を復活させる効果もあるのです。"

        CatchRules ->
            "アメリカザリガニは、2023年6月1日から「条件付特定外来生物」になりました。捕まえること、家で飼うこと、知り合いに無料でゆずることは、これまでどおり許可なしでできます。しかし、野外に放すこと、売ったり買ったりすること、たくさんの人に配ることは、法律で禁止されています。\n\n釣ったその場で放す「キャッチアンドリリース」は規制の対象ではありませんが、数を減らすための釣りでは持ち帰ります。持ち帰ったザリガニは、最後まで責任をもって飼うか、捕獲の取り組みに渡しましょう。別の池や川に放すと、そこでも水草や生きものが食べ尽くされてしまいます。"

        CarpReleased ->
            "コイはザリガニの稚ザリを食べるので、ザリガニを減らす効果があります。しかしコイ自身も「国内外来種」で、水生昆虫やタニシなどの貝を食べ、水草を掘り返して水を濁らせます。\n\n本当にコイに頼ってよいか、在来生物の変化を見ながら考えてみましょう。"

        MurkyWater ->
            "ザリガニの多い池は、水が茶色く濁りがちです。ザリガニが底の泥をかき回して巻き上げ、泥を押さえていた水草も食べたり切ったりしてしまうからです。\n\n濁ると水底に光が届かず、水草はますます育ちにくくなります。「水草がない → 濁る → 水草が育たない」という悪循環です。ザリガニを減らしても、水草が戻り始めるまでは、なかなか澄みません。\n\n池の水の色の変化に注目しましょう。\n\n水が濁っていると、手や網で探るときも、ザリガニが見つけにくくなります。"

        WaterClearing ->
            "ザリガニが活発な暖かい季節なのに、透明度が80cmを超え、池の底が見えるようになってきました。（冬はザリガニが巣穴にこもるので一時的に澄みますが、それとは違います）水草が泥を押さえ、栄養を取り込むので、水はさらに澄み、水草はますます育ちやすくなります。悪循環が「良い循環」に変わったのです。\n\nかいぼりで池底を干すと泥が締まり、その後しばらくは濁りにくくなります。\n\n水が澄むと、手や網で探るときに、残ったザリガニも見つけやすくなります。"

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

        ClassOpened ->
            "6月から9月まで、日曜ごとに親子が岸辺で、釣りとたも網でザリガニを捕ります。釣りには大きな個体が寄ってきて、稚ザリはたも網ですくえます。\n\n神奈川県の自然環境保全センター（厚木市）では、6〜9月の土・日・祝日に、訪れた人がザリガニを釣る催しを行っています。"

        EradicationAchieved ->
            "池の中のアメリカザリガニがいなくなりました！\n\n実際の池では、捕獲がゼロの状態が何年も続くことを確認して初めて「根絶」と判断します。また、近くの水路や池からの再侵入を防ぐことも大切です。"

        StragglersFound ->
            "1匹も捕れない日が" ++ String.fromInt Progress.quietDays ++ "日続いたので、みんなで池じゅうを一斉に調べました。すると、まだザリガニが残っていました。\n\n捕れなくなっても、いなくなったとは限りません。巣穴にこもった個体や小さな稚ザリは、罠や網に入りにくいからです。ここでやめると、また増えてしまいます。"

        EradicationConfirmed ->
            "1匹も捕れない日が" ++ String.fromInt Progress.quietDays ++ "日続き、みんなで池じゅうを一斉に調べても、ザリガニは見つかりませんでした。この池のアメリカザリガニは、いなくなりました！\n\nゲームでは短くしていますが、実際には、いないことを確かめるのに長い時間がかかります。水路を通ったり、陸を歩いたりして、よその池からまた入ってくることもあるので、見回りは続きます。\n\nザリガニのいなくなった池では、水草や在来の生きものが戻っていきます。このまま続けて、見守ることもできます。"

        EcosystemRecovered FringePond ->
            "里はずれの池と下の大きな池の両方で、回復の目標をすべて達成しました。水草が茂り、メダカやヤゴ、水生昆虫が戻ってきました。\n\nザリガニは、いなくなったわけではありません。捕る手を止めると、また増えます。このまま、2つの池を見守り続けることもできます。"

        EcosystemRecovered _ ->
            "回復の目標をすべて達成しました。水草が茂り、メダカやヤゴ、水生昆虫が戻ってきました。ザリガニを完全にゼロにできなくても、低密度に抑え続けることで生態系は回復できるのです。\n\nこのまま遊び続けて、根絶を目指すこともできます。"

        PondRecovered ->
            "この池では、回復の目標をすべて達成しました。もう1つの池も目標に届くと、2つの池がよみがえります。\n\n手を離したままにすると、またザリガニが増えることがあります。"

        SeasonEnded r ->
            Report.changes r |> String.join "\n\n"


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

        ClassOpened ->
            EveryTime

        LoweringStarted ->
            EveryTime

        SummerFalling ->
            EveryTime

        KaiboriHarvest _ ->
            EveryTime

        BroodReleased ->
            EveryTime

        SeedBankSprouts ->
            EveryTime

        StragglersFound ->
            EveryTime

        SeasonEnded _ ->
            EveryTime

        ClimbersCome ->
            EveryTime

        _ ->
            Once


{-| 3つ目のステージの2つの池と、プレイヤーの役目
-}
twinPonds : String
twinPonds =
    "里はずれの小さな池（約"
        ++ String.fromInt (10 * round (Pond.squareMeters FringePond / 10))
        ++ "m²）は、水路で下の大きな池（約"
        ++ String.fromInt (10 * round (Pond.squareMeters LakePond / 10))
        ++ "m²）につながっています。大きな池のアメリカザリガニが、水路をさかのぼって小さな池へ入ってきます。\n\nここで捕獲するのは、地元の人たちです。あなたの役目は、仲間と罠を2つの池にどう分けるかと、どのスキルから習得するかを決めること。池の名札の「＋」を押すと、もう1つの池から仲間が1人移り、世話をしている罠も一緒に移ります。いつでも変えられます。2つの池と水路で捕った数を合わせて、スキルポイントになります。\n\n目標は、両方の池に、水草と在来の生きものを取り戻すことです。"

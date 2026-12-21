# ため池よみがえり大作戦 〜アメリカザリガニ駆除シミュレーション〜

里山のため池に大繁殖した **アメリカザリガニ（条件付特定外来生物）** を、地域の仲間と駆除して
生態系を取り戻す、Elm 製のカジュアルな生態系シミュレーションゲームです。
遊びながら「なぜ駆除が難しいのか」「低密度化するとなぜ生態系が回復できるのか」を学べる教材を目指しています。

## 遊び方

```bash
# ビルド（Elm 0.19.1）
elm make src/Main.elm --optimize --output=docs/elm.js
# docs/index.html をブラウザで開く
```

- 池を **俯瞰（神視点）** し、クリックで捕獲や罠の設置を行います。1日=1ステップで時間が流れ、速度は一時停止と3段階（1日/秒・3日/秒・8日/秒）。初期設定は最も遅い1日/秒です。
- **手づかみ・たも網は回数制限なし** です。そのかわり **一時停止中は捕獲できません**（罠の設置・撤去やかいぼりの開始など「計画」は一時停止中もできます）。
  時間が流れている間にどれだけ池を探せるかが勝負です。
  - **警戒**：同じマスを続けて探すと、ザリガニが水草や泥の中に隠れて水も濁り、捕れやすさが1回ごとに半分になります（マスが茶色く濁って表示されます）。
    警戒は1日ごとに1/4まで薄れ、2〜3日で元に戻ります。あちこち探し回るのがコツです。
  - **見つけた個体は捕まえやすい**：手づかみ・たも網は「見つけた個体を1匹ずつ捕る」方法なので、1回に捕れる数には上限（手づかみ1匹・たも網4匹）がありますが、
    数が少なくなっても1匹あたりの捕れやすさは落ちません（浅瀬で手づかみ35%・たも網50%）。低密度になってからの仕上げにも使えます。
- 曳き網・釣り大会は **チャージ制** です。使用回数をためておけ、使うと「準備中」になって時間（ゲーム内の日数）とともに1回分ずつ回復します。
  釣り大会は一時停止中には開けません。

  | 道具 | ためられる回数 | 1回分の回復（協力者3人のとき） |
  |---|---:|---:|
  | ✋ 手づかみ | 制限なし | — |
  | 🥅 たも網 | 制限なし | — |
  | 🪢 目の細かい曳き網 | 2 | 5日 |
  | 🎣 ザリガニ釣り大会 | 1 | 21日 |

  罠は置ける数の上限、池干しは年1回の制限で管理します。
- **協力者** は釣り大会・かいぼり・水草やトンボの回復などで増えます。協力者が増えるとチャージの回復が速くなり（3人で×1、10人で約×2）、
  見回れる罠の数も増えます（＝多くの人の協力が必要であることの演出）。
- **道具のアンロック（ゲーミフィケーション）**：最初は手づかみだけ。累計捕獲数に応じて順に解放されます。

| 累計捕獲数 | 方法 | 特徴 |
|---:|---|---|
| 0 | ✋ 手づかみ | クリックした1マスだけ。浅瀬（水深40cm未満）のみ。1回に最大1匹 |
| 40 | 🥅 たも網 | クリックした1マスだけ。手づかみより深い所（中深）まで届き、効率も高い。稚ザリも捕れる。1回に最大4匹 |
| 150 | 🎣 ザリガニ釣り大会 | 岸辺の成体をまとめて捕獲。年1回協力者が増える。低水温期は不可 |
| 400 | 🪤 かご罠 | 置くだけで毎日捕獲。餌で周囲から誘引。大型個体に偏り、中に大きな個体がいると小さな個体は入らない |
| 800 | 🪢 目の細かい曳き網 | 横7×縦3マスをさらう。罠に入りにくい稚ザリをまとめて捕れる。水草が多いと効率が落ちる |
| 1000 | 🕳️ 人工巣穴トラップ | 隠れ家の筒を沈めて捕る。餌を使わないので呼び寄せる力は弱いが、大小どちらも捕れる。肌寒い時期もある程度効き、岸辺で効果が高い |
| 1500 | 🚰 池干し（かいぼり） | 10月中旬〜2月に年1回。干上がった個体を一斉捕獲、コイも回収、埋土種子から水草が復活。ただし巣穴の個体は残る |
| 3000 | 🕸️ 入口ネット付きアナゴカゴ | 入口のネット（17〜22mm）で大型個体を締め出し、稚ザリを捕る。補償作用を抑える |

- 🐟 **コイの放流** はいつでも可能。稚ザリを食べてザリガニを減らしますが、コイ自身も国内外来種として水生昆虫・貝を食べ、水草を荒らします。
- **クリア条件**：ザリガニの根絶、または「水草の被度35%・メダカ・ヤゴ・ゲンゴロウ・ミズカマキリ」の回復目標をすべて達成。
  5年目の終わりに総合評価（★3段階）が表示されます（その後も続行可能）。
- 右パネルで各生物の個体数を週ごとのグラフで確認できます。罠1個1日あたりの捕獲数（CPUE）は実際の駆除現場でも使われる密度の指標です。

## シミュレーションの仕組み

池は 24×16 マス（1マス 2.5m 四方、約2000m²）。下流側に土の堤を持つ谷池で、堤の近くが最も深く（約1.5m）、上流側は浅い湿地です。

### アメリカザリガニ（マスごとの段階構造モデル）

各マスで「稚ザリ」「活動中の成体」「巣穴の成体」を期待値で保持し、毎日次の順で更新します。

1. **巣穴への出入り** — 低水温（<10℃）、抱卵期（9〜10月）、水位低下・干出で巣穴へ。岸辺（特に堤）ほど巣穴を掘りやすい。
2. **移動** — 浅場・岸辺・水草のあるマスを好む重み付き拡散。罠の餌は周囲の個体を引き寄せる。干上がったマスからは水のある方へ逃げる。
3. **捕獲** — 罠・手づかみ・網・釣り・かいぼり。巣穴の個体は捕れない。
4. **出生・成長・死亡**
   - 稚ザリの加入は秋（10〜11月、主）と春（4〜5月、副）。メス1匹あたり年150匹（抱卵数約300×保育期の生残）。
   - **アリー効果**：池全体の成体が少ないと交尾相手に出会えず繁殖が落ちる（`mateChance = A/(A+12)`）。
   - 成熟は15℃以上の水温で進み、暖かい日を約90日積算すると成体に。
   - **共食い**：成体が多いほど稚ザリの死亡率が上がる（水草は隠れ場所になる）。成体だけを減らすと稚ザリが生き残りやすくなる **補償作用** が起こる。
   - 餌不足による死亡は、水草や稚ザリ（共食い）がいると緩和される。
   - 干上がった泥の中の巣穴では乾燥で少しずつ死ぬが、堤の巣穴ではほとんど死なない。
5. 池全体で0.5匹未満になったら根絶。

### 水草・在来生物・コイ

- **水草**（マスごとの被度）：水温に応じてロジスティック成長＋埋土種子からの発芽。ザリガニの切断・摂食とコイの掘り返しで減る。
  成体が1マスあたり1匹程度まで減ると回復に転じる＝ **低密度化で回復できる** 仕組み。
- **在来生物**（池全体の個体数）：メダカ・フナ・ドジョウ・ゲンゴロウ・ミズカマキリ・トンボ（ヤゴ）・マルタニシ。
  繁殖期のロジスティック成長、水草への依存度に応じた環境収容力、ザリガニとコイによる捕食（低密度ほど隠れて逃れやすい）。
  フナは成魚が大きくザリガニに食べられませんが、卵と稚魚が食べられるため、ザリガニが多いと若い魚が加わらず少しずつ減ります。一度にたくさん産卵するので、ザリガニが減るとメダカより早く回復します。
  魚は一度いなくなると戻れませんが、水生昆虫やトンボは環境が良くなると周辺から飛来します。
- **コイ**：稚ザリ・成体を捕食する一方、在来の昆虫・貝を食べ、水草を荒らす。少数でも水を強く濁らせる。
- **水の濁り（透明度）**：池全体で1つの値。ザリガニが泥をかき回し（数×活性）、コイが底を掘り返すと濁り、水草が泥を押さえて澄ませる。
  毎日少しずつ目標の値に近づくので、変化には数週間かかる。濁るほど水底に光が届かず、水草が育ちにくい（深い所ほど強く効く）。
  - 「水草がない → 濁る → 水草が育たない」という **悪循環** があり、ザリガニを減らしてもすぐには澄まない。水草が戻り始めると一気に澄む。
  - かいぼりは、水を抜く間と入れ直す直後は濁るが、底泥が締まるのでその後数年は濁りにくい（3年かけて元に戻る）。
  - 画面上部に「透明度 ○cm」を表示し、池の水の色も泥色から澄んだ青へ変わる。透明度の推移はグラフでも見られる。

### 関数型ドメインモデリング

ドメインは `src/Domain/` に純粋関数としてまとめ、代数的データ型で状態と規則を表しています。

| モジュール | 主な型 |
|---|---|
| `Calendar` | `Date`（不透明型）, `Season` |
| `Pond` | `Cell`・`WaterCell`（不透明型：盤面のマス・池の中のマス）, `water : Cell -> Maybe WaterCell`, `Terrain = Land \| Embankment \| Water`, `Shore = DamShore \| NaturalShore \| Offshore`, `Zone`, `Footing = Submerged Float \| Exposed` |
| `WaterMap` / `WaterDict` | 池の中のマスごとの値の入れ物（全マスに必ず値がある／一部のマスだけ） |
| `Crayfish` | `Crayfish`（稚ザリ/成体/巣穴）, `Habitat`, `Stage` |
| `Natives` | `Native`（7種）, `Group`, `Mobility = Swimmer \| Flier \| Crawler`, `CrayfishThreat = Eaten Float \| BroodOnly Float`（成体まで食べられるか、卵・稚魚だけか） |
| `Management` | `Method = Catch Tool \| SetTrap TrapKind \| Derby \| Kaibori`, `Tool = Hands \| DipNet \| Seine`, `Technique = Picking Float \| Dragging`, `Usage = Unlimited \| Charged Charged \| TrapSlots \| OncePerSeason`, `Crew`, `Command`, `Refusal` |
| `Water` | `Regime = Full \| Draining Int \| Dry Int \| Refilling Int`, `Event = DryReached \| RefillComplete`, `Clarity`（不透明型：濁りと底泥の締まり） |
| `Disturbance` | `Disturbance`（不透明型：マスごとの警戒） |
| `Progress` | `Phase = HighDensity \| Declining \| LowDensity \| Eradicated`, `Goal` |
| `Story` | `Story`（出来事と解説文）, `Recurrence = Once \| EveryTime` |
| `World` | `step : World -> (World, List Story)`, `apply : Command -> World -> Result Refusal (World, List Story)`, 罠の `Lure = Bait \| Shelter`, `Crowding = SmallOnesAvoid \| NoEffect` |

プレイヤーの操作は `Command` として表現され、実行できない理由は `Refusal` 型で返ります（例：`Locked Method`、`NoCharge Method Float`、`OutOfSeason String`）。

型の設計で心がけていること：

- **ありえない組み合わせを書けないようにする**：駆除の方法を `Method = Catch Tool | SetTrap TrapKind | Derby | Kaibori` に分けたので、
  `CatchAt` には道具（`Tool`）しか、`PlaceTrap` には罠（`TrapKind`）しか渡せません。「池干しをクリックしたマスで使う」といった操作は型の上で書けません。
- **届かないことを値で表す**：`reach : Tool -> Footing -> Maybe Efficiency` は、道具が届かない足場では `Nothing` を返します（効率0の値で代用しない）。
- **ワイルドカードに頼らない**：捕獲数の記録（`tally`）や使用制限（`usage`）、アンロック条件は方法ごとに漏れなく場合分けしています。方法を1つ増やすと、決め忘れた箇所がコンパイルエラーで分かります。
- **フラグや関数フィールドの代わりに意味のある型を使う**：罠の誘い方は `Lure = Bait | Shelter`、大型個体がいるときの小型個体の反応は `Crowding` で表し、`Bool` や匿名関数を持たせていません。
- **マスを番号で指さない**：マスは不透明型の `Cell`（盤面）と `WaterCell`（池の中）で指します。陸か池かは `water : Cell -> Maybe WaterCell` で一度だけ判定し、
  ザリガニ・水草・罠・捕獲の操作はすべて `WaterCell` しか受け取りません（陸のクリックは画面の側で扱います）。
  ザリガニと水草の記録は `WaterMap`（池の全マスに必ず値がある）に入れるので、取り出しに `Maybe` が要りません。
  Elm の `Dict` のキーには不透明型を使えないため、罠の位置などは `WaterDict` という小さな入れ物で包んでいます。
- **内部の表現を隠す**：濁り（`Clarity`）と警戒（`Disturbance`）は不透明型で、外からは「1日進める」「かいぼりで底泥を締める」「探した」など、意味のある操作だけができます。

### バランス調整用のヘッドレス実行

画面なしで複数の駆除戦略を5年分シミュレーションし、結果を比較できます。

```bash
tools/sim.sh          # 全戦略
tools/sim.sh 0 3      # 「何もしない」と「総合」だけ
```

手づかみ・たも網は回数制限がないため、結果は1日に何回探すかで変わります（下表は各道具1日5回）。
実時間では初期速度（1日/秒）で1秒に数回クリックするのが限度で、一時停止中は捕獲できないため、これが実質的な上限になります。

| 戦略 | 5年間の結果（目安） |
|---|---|
| 何もしない | 成体約2000〜2500匹で安定。夏の透明度は約30cm。在来種は低密度で細々と生き残る程度 |
| 手づかみ・網のみ（各1日5回） | 成体は減るが稚ザリが補償的に増え、5年たっても低密度化に届かない（成体約460匹） |
| かご罠中心（協力者が少ない） | 成体は4〜6割減るが、補償作用で稚ザリが増えて頭打ち。水草は戻らない |
| 総合（網＋罠＋釣り＋かいぼり、毎日操作） | 1年目の秋に低密度化、3年目に生態系回復、4年目に根絶 |
| 総合（週1回だけ操作） | 2年目に低密度化、5年目に根絶（生態系回復の判定は5年以内に届かない） |
| コイ放流のみ | ザリガニは約2割減るが、在来種はかえって減る。夏の透明度は約15cmまで下がる |
| かご罠＋人工巣穴トラップ | 2年目に低密度化するが、かいぼりをしないと水が澄むのは5年目で、水草の回復は遅い |

## 参考文献

各文献から得た情報と、ゲームのどのパラメータに反映したかの詳しいメモは [RESEARCH_NOTES.md](RESEARCH_NOTES.md) にまとめています。

**繁殖・生活史**
- SRAC Fact Sheet 2403 *Procambarid Crawfish: Life History and Biology*（抱卵数200〜500、巣穴での抱卵・保育）
  https://www.srac.msstate.edu/pdfs/Fact%20Sheets/2403%20Procambarid%20Crawfish-%20Life%20History%20and%20Biology.pdf
- 中国の個体群の繁殖パターン（PeerJ 2019：抱卵数約430、年2回の加入ピーク）
  https://peerj.com/articles/6214
- 日本の個体群の繁殖に関する研究（2024：抱卵数100〜375）
  https://sciencedaily.com/releases/2024/01/240110115744.htm

**温度・巣穴・乾燥**
- Thermal Tolerance and Burrowing Behaviors of Red Swamp Crayfish（Auburn University 修士論文, 2024）
  https://etd.auburn.edu/handle/10415/9522
- 冬季の水位低下と巣穴形成（Knowledge & Management of Aquatic Ecosystems, 2025）
  https://www.kmae-journal.org/10.1051/kmae/2025020
- 乾燥条件での生存と巣穴の大きさ（Scientific Reports）
  https://link.springer.com/article/10.1038/srep26569

**移動・行動範囲**
- Movement patterns of invasive red swamp crayfish vary with sex and environmental factors（USGS / Scientific Reports 2025）
  https://www.usgs.gov/publications/movement-patterns-invasive-red-swamp-crayfish-vary-sex-and-environmental-factors
- Anastácio et al. (2015)：ラジオテレメトリー（平均8.8m/日、最大255m）
  https://agris.fao.org/search/en/records/65dfeab40f3e94b9e5dd9a09
- Society for Freshwater Science 2025 発表要旨（池の大きさと季節による行動圏の違い）
  https://sfs-2025.p.asnevents.com.au/days/2025-05-19/abstract/116735

**小型個体（稚ザリ）を捕る方法**
- 農林水産省「アメリカザリガニ防除の手引き」（入口ネット付きアナゴカゴ、サイズ別の漁具）
  https://d2gt7qz2p7h7rk.cloudfront.net/j/nousin/kankyo/kankyo_hozen/attach/pdf/nouson_amezari-34.pdf
- 当歳個体の除去と、筒型の罠・目の細かい曳き網の比較（KMAE 2020：曳き網は罠の約8倍の効率）
  https://www.kmae-journal.org/10.1051/kmae/2020031/pdf
- 人工巣穴トラップ（応用生態工学 18(2)）
  https://www.jstage.jst.go.jp/article/ece/18/2/18_139/_article/-char/en

**水の濁りと水草**
- Matsuzaki et al. (2009) *Contrasting impacts of invasive engineers on freshwater ecosystems: an experiment and meta-analysis*. Oecologia 158: 673–686
  https://link.springer.com/doi/10.1007/s00442-008-1180-1
- 鷲谷いづみ ほか 科研費報告（コイ・ザリガニの導入と湖沼の状態の転換）
  https://kaken.nii.ac.jp/grant/KAKENHI-PROJECT-17570026
- オランダの泥炭湖での囲い実験（アメリカザリガニと沈水植物）
  https://scholarlypublications.universiteitleiden.nl/access/item%3A4212158/download
- アメリカザリガニの泥のかき回し（bioturbation）が透明な湖に与える影響
  https://avesis.metu.edu.tr/yayin/affd1bca-f9a2-4af7-941d-b707132479c5/effects-of-the-invasive-red-swamp-crayfish-procambarus-clarkii-on-eelgrass-dominated-clearwater-lakes-the-role-of-bioturbation
- アメリカザリガニと栄養塩の水槽実験（影響は小さいとする結果）Hydrobiologia (2023)
  https://doi.org/10.1007/s10750-023-05437-7
- Scheffer & Carpenter (2003) *Catastrophic regime shifts in ecosystems*（浅い湖の澄んだ状態・濁った状態）
  https://www.waterboards.ca.gov/waterrights/water_issues/programs/bay_delta/deltaflow/docs/exhibits/swrcb/swrcb_scheffer2003.pdf
- 浅い湖の代替安定状態の総説（Hydrobiologia 2007）
  https://link.springer.com/article/10.1007/s10750-007-0616-7
- 井の頭池のかいぼりで透明度が上がり、埋土種子から水草が復活（JST サイエンスポータル 2014）
  https://scienceportal.jst.go.jp/newsflash/20141007_02/
- 東京都 井の頭池の水草の再生に関する資料
  https://www.kensetsu.metro.tokyo.lg.jp/content/000063161.pdf

**駆除と生態系の回復（日本の事例）**
- 環境省「アメリカザリガニの問題」
  https://www.env.go.jp/nature/amezari_mondai.html
- 宮城県大崎市のため池における住民主体の低密度管理（令和5年度）
  https://www.biodic.go.jp/biodiversity/activity/local_gov/hozen/r5images/268_r5_shinaimotsugo_amerikazarigani.pdf
- 水田ビオトープでの駆除によるトンボ類の回復（日本応用動物昆虫学会 講演要旨 PS02-89）
  https://pub-files.atlas.jp/fs/public/odokon68/ver_2/abstract/ja/PS02-89.pdf

多くは検索で得た要旨・抜粋をもとに確認したもので、全文は読んでいません。数値はゲームとして遊べるよう単純化・調整しています。
実際の駆除計画には、各地域の手引きや専門家の助言を参照してください。

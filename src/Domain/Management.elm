module Domain.Management exposing
    ( Method(..)
    , Tool(..)
    , TrapKind(..)
    , allMethods
    , unlockAt
    , unlocked
    , nextLocked
    , Boon(..)
    , ToolBoon(..)
    , Evolution(..)
    , Hand(..)
    , Gatherer
    , initialGatherer
    , handTool
    , handLabel
    , handIcon
    , gatherLevel
    , TrapBoon(..)
    , Event(..)
    , boonKind
    , boonIcon
    , boonLabel
    , boonDescription
    , boonWeight
    , toolIcon
    , levelAt
    , levelOf
    , xpRate
    , toolMaxLevel
    , netAfterLevel
    , toolPower
    , trapsPerBoon
    , maxTraps
    , methodLabel
    , methodDescription
    , trapLabel
    , Efficiency
    , pickCap
    , bias
    , footprint
    , reach
    , Usage(..)
    , Charged(..)
    , ChargeSpec
    , Charge
    , usage
    , chargeSpec
    , Crew
    , initialCrew
    , chargeOf
    , useCharge
    , recharge
    , rechargeSpeed
    , roundsPerDay
    , Owned
    , noTraps
    , ownedOf
    , addOwned
    , Gear
    , noGear
    , Upgrade(..)
    , allUpgrades
    , upgradeLabel
    , upgradeIcon
    , upgradeDescription
    , upgradeLevel
    , upgradeMax
    , raise
    , maxVolunteers
    , crewPerCard
    , Command(..)
    , Refusal(..)
    , refusalText
    )

{-| 駆除活動（人・方法・道具）のモデル。


# 方法

駆除の方法は性質がまったく違う4種類に分かれる。

    type Method
        = Catch Tool -- その場で捕る道具（手づかみ・たも網）
        | SetTrap TrapKind -- 置いておく罠
        | Derby -- ザリガニ釣り大会（池全体の岸辺）
        | Kaibori -- 池干し

これを1つの列挙型にすると「池干しをクリックしたマスで使う」のような
意味のない組み合わせが型の上で書けてしまう。方法の種類ごとに型を分けることで、
`CatchAt` には道具しか、`PlaceTrap` には罠しか渡せないようにしている。

ゲーミフィケーション：最初は「手づかみ」だけ。
ザリガニの累計捕獲数に応じて、より効率のよい方法が順にレベルアップのカードに加わる（アンロック）。

@docs Method, Tool, TrapKind, allMethods, unlockAt, unlocked, nextLocked, methodLabel, methodDescription, trapLabel


# レベルアップ（ヴァンパイアサバイバー風）

捕まえたザリガニの数が経験値になる。累計捕獲数が `levelAt` に達するたびにレベルが上がり、
時間が止まって、ランダムに選ばれた3枚のカード（`Boon`）から1枚を選ぶ。
新しい道具、道具のレベルアップ、罠、協力者、改良、イベントがカードとして出る。

@docs Boon, ToolBoon, Evolution, Hand, Gatherer, initialGatherer, handTool, handLabel, handIcon, gatherLevel, TrapBoon, Event, boonKind, boonIcon, boonLabel, boonDescription, boonWeight, levelAt, levelOf, toolMaxLevel, netAfterLevel, toolPower, trapsPerBoon, maxTraps


# 道具の性質

@docs Efficiency, pickCap, bias, footprint, reach


# 使用の制限

方法ごとに、使える回数の決まり方が違う。

@docs Usage, Charged, ChargeSpec, Charge, usage, chargeSpec, Crew, initialCrew, chargeOf, useCharge, recharge, rechargeSpeed


# 協力者の巡回

かご罠が使えるようになると、協力者が池のまわりを時計回りに歩き、置いてある罠を
順番に引き上げる。1日に引き上げられる罠の数は協力者の人数で決まる。
罠を増やしすぎると1周に時間がかかり、餌が切れたり罠がいっぱいになったりする。

@docs roundsPerDay


# 持っている罠

罠はレベルアップのカードで増え、持っている数まで池に置ける。

@docs Owned, noTraps, ownedOf, addOwned


# 改良と協力者

道具の改良（餌・網目）と協力者も、レベルアップのカードで増える。
連続捕獲装置は、カードを選んだその場で、置いてあるかご罠のうちいちばん捕れている1個を改造して作る。

@docs Gear, noGear, Upgrade, allUpgrades, upgradeLabel, upgradeIcon, upgradeDescription, upgradeLevel, upgradeMax, raise, maxVolunteers, crewPerCard


# 操作

@docs Command, Refusal, refusalText

-}

import Domain.Crayfish as Crayfish
import Domain.Pond exposing (Footing(..), WaterCell)



-- METHODS


{-| その場で捕る道具
-}
type Tool
    = Hands
    | DipNet
    | Spade -- 巣穴掘り


type TrapKind
    = CageTrap
    | ContinuousTrap -- 明るい部屋と暗い部屋をつないだ連続捕獲装置


type Method
    = Catch Tool
    | SetTrap TrapKind
    | Derby
    | Kaibori


{-| アンロック順
-}
allMethods : List Method
allMethods =
    [ Catch Hands
    , Catch DipNet
    , Derby
    , SetTrap CageTrap
    , Catch Spade
    , Kaibori
    , SetTrap ContinuousTrap
    ]


{-| アンロックに必要な累計捕獲数
-}
unlockAt : Method -> Int
unlockAt method =
    case method of
        Catch Hands ->
            0

        Catch DipNet ->
            -- 累計数ではなく、手づかみのレベル（`netAfterLevel`）で出る
            0

        Catch Spade ->
            1000

        Derby ->
            0

        SetTrap CageTrap ->
            500

        Kaibori ->
            1500

        SetTrap ContinuousTrap ->
            2000


unlocked : Float -> Method -> Bool
unlocked caught method =
    caught >= toFloat (unlockAt method)


nextLocked : Float -> Maybe Method
nextLocked caught =
    allMethods |> List.filter (not << unlocked caught) |> List.head


methodLabel : Method -> String
methodLabel method =
    case method of
        Catch Hands ->
            "手づかみ"

        Catch DipNet ->
            "たも網"

        Catch Spade ->
            "巣穴掘り"

        Derby ->
            "ザリガニ釣り大会"

        SetTrap CageTrap ->
            "かご罠"

        SetTrap ContinuousTrap ->
            "連続捕獲装置"

        Kaibori ->
            "池干し(かいぼり)"


methodDescription : Method -> String
methodDescription method =
    case method of
        Catch Hands ->
            "岸近くの浅瀬で、石や落ち葉の下に隠れたザリガニを手で捕まえる。深い所には届かない。"

        Catch DipNet ->
            "網で浅場〜中深の水草ぎわをすくう。稚ザリもまとめて捕れる。"

        Catch Spade ->
            "岸の泥や浅場を掘って、巣穴にこもったザリガニを捕まえる。冬ごもりの個体や、巣穴で卵や子を抱えたメスは罠にも網にもほとんど入らないので、最後の数匹を減らすのに役立つ。巣穴（池の絵の黒い点）がある、水深60cm未満の浅い所でしか使えない。手間がかかるので、使うと準備中になる。"

        Derby ->
            "地域の子どもたちとザリガニ釣り。岸辺の大きな個体がよく釣れ、参加者が仲間に加わることも。水温が低い時期は釣れない。"

        SetTrap CageTrap ->
            "餌で誘い込むかご罠。大きな個体ばかり入り、中に大きな個体がいると小さな個体は怖がって入らない。捕れたザリガニは罠の中にたまるので、罠をクリックして引き上げよう。餌は日がたつと効かなくなり、罠がいっぱいになるとそれ以上入らない。協力者が池のまわりを巡回して、罠を順番に引き上げてくれる。罠が多くて回りきれないときは、自分でも引き上げよう。2〜3日に1回は引き上げるのが目安。"

        SetTrap ContinuousTrap ->
            "置いてあるかご罠を改造して作る（レベルアップのカードで、その場で改造する）。罠を2つつなぎ、餌の入った明るい部屋と、網で覆った暗い部屋にする。餌は穴を開けた容器から少しずつ出るので約1週間もつ。餌を食べたザリガニは暗い部屋へ移って戻れないので、入口の部屋はいつも空いている。周りから広く呼び寄せ、週1回の引き上げで大量に捕れる。成体がよく入り、成体が減ると小さな個体も入るようになる。モデル：NPO法人シナイモツゴ郷の会が開発した連続捕獲装置（自動給餌器を使わない小型の型。特許取得。実物の使用には都道府県の特別採捕許可が必要）。"

        Kaibori ->
            "秋〜冬の農閑期に池の水を抜いて干す、ため池の管理作業。もともとは底にたまった泥を出して、貯められる水の量を保つために行い、ふだんより多くの人手が要る。浅場のザリガニは干上がり、残った水たまりで一網打尽にできる。ただし巣穴に潜った個体は生き残る。コイも回収される。"


trapLabel : TrapKind -> String
trapLabel kind =
    case kind of
        CageTrap ->
            "かご罠"

        ContinuousTrap ->
            "連続捕獲装置"



-- TOOLS


{-| 成体・稚ザリそれぞれの捕れやすさ
-}
type alias Efficiency =
    { adult : Float, juvenile : Float }


{-| 1回に捕れる数の頭打ち。手づかみもたも網も、見つけた個体を1匹ずつ捕る（飽和型）。
1匹あたりの捕れやすさは低密度でも落ちないが、1回に捕れる数は手間で頭打ちになる。
驚いた個体は隠れるので、同じマスを続けて探すと捕れにくくなる。
-}
pickCap : Tool -> Float
pickCap tool =
    case tool of
        Hands ->
            1

        DipNet ->
            4

        Spade ->
            3


{-| 稚ザリの大きさによる捕れやすさの偏り。手は大きい個体ほどつかみやすく、
目の細かい網は大きさによらずすくえる
-}
bias : Tool -> Crayfish.Bias
bias tool =
    case tool of
        Hands ->
            Crayfish.Grasping

        DipNet ->
            Crayfish.Unbiased

        Spade ->
            Crayfish.Unbiased


{-| 1回に捕獲する範囲（クリックしたマスからの相対位置）
-}
footprint : Tool -> List ( Int, Int )
footprint tool =
    case tool of
        Hands ->
            [ ( 0, 0 ) ]

        DipNet ->
            [ ( 0, 0 ) ]

        Spade ->
            [ ( 0, 0 ) ]


{-| その足場で道具が届くか。届かなければ `Nothing`。
-}
reach : Tool -> Footing -> Maybe Efficiency
reach tool foot =
    let
        both x =
            Just { adult = x, juvenile = x }
    in
    case ( tool, foot ) of
        ( Hands, Exposed ) ->
            Just { adult = 0.6, juvenile = 0.4 }

        ( Hands, Submerged d ) ->
            if d < 0.4 then
                Just { adult = 0.35, juvenile = 0.2 }

            else
                Nothing

        ( DipNet, Exposed ) ->
            both 0.7

        ( DipNet, Submerged d ) ->
            if d < 0.5 then
                both 0.5

            else if d < 1.0 then
                both 0.25

            else
                both 0.06

        ( Spade, Exposed ) ->
            both 0.8

        ( Spade, Submerged d ) ->
            if d < 0.3 then
                both 0.6

            else if d < 0.6 then
                both 0.4

            else
                Nothing



-- USAGE


{-| 使える回数の決まり方
-}
type Usage
    = Unlimited -- 時間が流れている間は何度でも（一時停止中は不可）
    | Charged Charged -- ためておける回数があり、日数で回復する
    | TrapSlots -- 持っている個数まで置ける
    | OncePerSeason -- 年1回


{-| チャージ制のもの
-}
type Charged
    = DerbyDays
    | DigDays


usage : Method -> Usage
usage method =
    case method of
        Catch Hands ->
            Unlimited

        Catch DipNet ->
            Unlimited

        Catch Spade ->
            Charged DigDays

        Derby ->
            Charged DerbyDays

        SetTrap _ ->
            TrapSlots

        Kaibori ->
            OncePerSeason


{-| ためておける回数と、1回分の回復にかかる日数（協力者3人のとき）
-}
type alias ChargeSpec =
    { max : Int
    , rechargeDays : Float
    }


chargeSpec : Charged -> ChargeSpec
chargeSpec charged =
    case charged of
        DerbyDays ->
            { max = 1, rechargeDays = 21 }

        DigDays ->
            { max = 3, rechargeDays = 2 }


{-| `stock` 回まで続けて使え、`progress` が1に達すると1回分回復する
-}
type alias Charge =
    { stock : Int
    , progress : Float
    }


{-| 協力者と、チャージ制のものの残り
-}
type alias Crew =
    { volunteers : Int
    , derbyDays : Charge
    , digDays : Charge
    }


full : Charged -> Charge
full charged =
    { stock = (chargeSpec charged).max, progress = 0 }


initialCrew : Crew
initialCrew =
    { volunteers = 3, derbyDays = full DerbyDays, digDays = full DigDays }


chargeOf : Charged -> Crew -> Charge
chargeOf charged crew =
    case charged of
        DerbyDays ->
            crew.derbyDays

        DigDays ->
            crew.digDays


setCharge : Charged -> Charge -> Crew -> Crew
setCharge charged c crew =
    case charged of
        DerbyDays ->
            { crew | derbyDays = c }

        DigDays ->
            { crew | digDays = c }


{-| 協力者が多いほどチャージの回復が速い（3人で1倍、10人で約2倍）
-}
rechargeSpeed : Crew -> Float
rechargeSpeed crew =
    0.55 + 0.15 * toFloat crew.volunteers


{-| 協力者が1日に引き上げられる罠の数（1人あたり1.2個）
-}
roundsPerDay : Crew -> Float
roundsPerDay crew =
    1.2 * toFloat crew.volunteers


{-| チャージ制なら1回分使う。チャージがなければ、次の回復までの日数を添えて断る
-}
useCharge : Method -> Crew -> Result Refusal Crew
useCharge method crew =
    case usage method of
        Charged charged ->
            let
                c =
                    chargeOf charged crew
            in
            if c.stock > 0 then
                Ok (setCharge charged { c | stock = c.stock - 1 } crew)

            else
                Err (NoCharge method ((1 - c.progress) * (chargeSpec charged).rechargeDays / rechargeSpeed crew))

        _ ->
            Ok crew


{-| 1日分の回復
-}
recharge : Crew -> Crew
recharge crew =
    let
        speed =
            rechargeSpeed crew

        step charged acc =
            let
                spec =
                    chargeSpec charged

                c =
                    chargeOf charged crew
            in
            if c.stock >= spec.max then
                acc

            else
                let
                    p =
                        c.progress + speed / spec.rechargeDays
                in
                if p >= 1 then
                    setCharge charged
                        { stock = c.stock + 1
                        , progress =
                            if c.stock + 1 >= spec.max then
                                0

                            else
                                p - 1
                        }
                        acc

                else
                    setCharge charged { c | progress = p } acc
    in
    List.foldl step crew [ DerbyDays, DigDays ]


{-| 持っている罠の数（種類ごと）
-}
type alias Owned =
    { cage : Int
    , continuous : Int
    }


noTraps : Owned
noTraps =
    { cage = 0, continuous = 0 }


ownedOf : TrapKind -> Owned -> Int
ownedOf kind owned =
    case kind of
        CageTrap ->
            owned.cage

        ContinuousTrap ->
            owned.continuous


addOwned : TrapKind -> Owned -> Owned
addOwned kind owned =
    case kind of
        CageTrap ->
            { owned | cage = owned.cage + 1 }

        ContinuousTrap ->
            { owned | continuous = owned.continuous + 1 }


-- UPGRADES


{-| 道具の改良の段階（0〜3）。すべての罠に効く
-}
type alias Gear =
    { bait : Int, mesh : Int }


noGear : Gear
noGear =
    { bait = 0, mesh = 0 }


type Upgrade
    = BetterBait -- 餌の改良：よく誘い、長持ちする
    | FinerMesh -- 細かい網目：小さな個体も逃げない


allUpgrades : List Upgrade
allUpgrades =
    [ BetterBait, FinerMesh ]


upgradeLabel : Upgrade -> String
upgradeLabel u =
    case u of
        BetterBait ->
            "餌の改良"

        FinerMesh ->
            "細かい網目"


upgradeIcon : Upgrade -> String
upgradeIcon u =
    case u of
        BetterBait ->
            "🐟"

        FinerMesh ->
            "🕸️"


upgradeDescription : Upgrade -> String
upgradeDescription u =
    case u of
        BetterBait ->
            "においの強い魚のあらを使い、傷みにくい容器に入れる。罠がザリガニを誘う力が1段ごとに2割増え、かご罠の餌も古くなりにくくなる（1日ごとの効きの落ち方 0.7倍 → 1段ごとに0.75・0.8・0.85倍）。連続捕獲装置の餌は1段ごとに2日長くもつ。"

        FinerMesh ->
            "罠の内側に目の細かい網（5mm目）を張る。網目から逃げていた小さな成体や稚ザリが、罠に残るようになる（小さな成体は1段ごとに＋0.5倍、稚ザリは＋0.3倍）。英国の川の調査では、5mm目の網を足すと、罠で捕れる大きさの個体が全体の2.3%から10.1%に増えた（それでも罠だけでは駆除できないとされた）。"


upgradeMax : Int
upgradeMax =
    3


upgradeLevel : Upgrade -> Gear -> Int
upgradeLevel u gear =
    case u of
        BetterBait ->
            gear.bait

        FinerMesh ->
            gear.mesh


raise : Upgrade -> Gear -> Gear
raise u gear =
    case u of
        BetterBait ->
            { gear | bait = gear.bait + 1 }

        FinerMesh ->
            { gear | mesh = gear.mesh + 1 }


{-| 観察会のカード1枚で増える協力者の人数
-}
crewPerCard : Int
crewPerCard =
    2


{-| 協力者の上限
-}
maxVolunteers : Int
maxVolunteers =
    24


-- LEVEL UP


{-| レベルアップで選ぶカード。何に効くかで5つに分ける。

    type Boon
        = ToolCard ToolBoon -- 道具：探る道具を進化させる・みがく
        | TrapCard TrapBoon -- 罠：かご罠を増やす、改造、改良
        | CrewCard -- 仲間：観察会を開いて協力者を招く（`crewPerCard` 人）
        | EventCard Event -- 出来事：釣り大会、池干し、コイの放流
        | Rest -- ほかに出せるカードがないとき

種類ごとに型を分けることで、意味のないカードは書けない。
探る道具は1つだけで（`Gatherer`）、カードで進化する（手づかみ → たも網、シャベルを足す）。
罠の改良は `Upgrade`（餌・網目）、出来事は `Event` の中からしか選べない。

-}
type Boon
    = ToolCard ToolBoon
    | TrapCard TrapBoon
    | CrewCard
    | EventCard Event
    | Rest


{-| 道具のカード：探る道具は1つで、進化させるか、みがく
-}
type ToolBoon
    = Evolve Evolution -- 道具を進化させる
    | Sharpen -- 探る道具のレベルアップ：1回に捕れる数の上限が増える


{-| 探る道具の進化（ヴァンパイアサバイバーの武器の進化のように、同じ道具が育つ）
-}
type Evolution
    = ToDipNet -- 手づかみを、たも網に持ちかえる
    | AddSpade -- シャベルを足し、探るときに巣穴も掘る


{-| 手に持って探る道具
-}
type Hand
    = Bare -- 手づかみ
    | Net -- たも網


{-| 探る道具。池をクリックすると、これで捕る。
手（手づかみ・たも網のどちらか一方）とレベル、シャベル（持っていればそのレベル）を持つ。
「手づかみとたも網を両方持っている」状態は書けない
-}
type alias Gatherer =
    { hand : Hand
    , level : Int
    , spade : Bool
    }


initialGatherer : Gatherer
initialGatherer =
    { hand = Bare, level = 1, spade = False }


{-| 手の道具の、捕り方の性質（届く深さ・捕れやすさなど）を決める `Tool`
-}
handTool : Hand -> Tool
handTool hand =
    case hand of
        Bare ->
            Hands

        Net ->
            DipNet


handLabel : Hand -> String
handLabel hand =
    methodLabel (Catch (handTool hand))


handIcon : Hand -> String
handIcon hand =
    toolIcon (handTool hand)


{-| 道具ごとのレベル（捕れる数の上限の倍率に使う）。シャベルはレベルが上がらない
-}
gatherLevel : Tool -> Gatherer -> Int
gatherLevel tool g =
    case tool of
        Spade ->
            1

        _ ->
            g.level


{-| 罠のカード
-}
type TrapBoon
    = MoreTraps -- かご罠が増える（協力者が置く）
    | Conversion -- かご罠1個を連続捕獲装置に改造する
    | GearUp Upgrade -- 罠の改良（餌・網目）


{-| 出来事のカード
-}
type Event
    = DerbyNow -- その場で釣り大会を開く
    | CarpStocking -- コイを放流する（稚ザリを食べるが、国内外来種）


{-| レベル `level` になるのに必要な経験値。
レベル1は0。次のレベルまでに要る経験値は10から始まり、1レベルごとに15ずつ増える
（倍々で増やすと、捕れる数が減る終盤にレベルがほとんど上がらなくなるため）
-}
levelAt : Int -> Int
levelAt level =
    List.range 1 (level - 1)
        |> List.map (\k -> 10 + 15 * (k - 1))
        |> List.sum


{-| 経験値から決まるレベル
-}
levelOf : Float -> Int
levelOf caught =
    let
        go level =
            if toFloat (levelAt (level + 1)) <= caught then
                go (level + 1)

            else
                level
    in
    go 1


{-| たも網に持ちかえるカードが出る、手づかみのレベル。
ヴァンパイアサバイバーの「武器を育てると進化できる」にならう。レベルはたも網に引き継ぐので、
手づかみのレベルアップはむだにならない
-}
netAfterLevel : Int
netAfterLevel =
    3


toolMaxLevel : Int
toolMaxLevel =
    5


{-| 道具のレベルによる、1回に捕れる数の上限の倍率（Lv.1で1倍、1レベルごとに＋0.5倍、Lv.5で3倍）
-}
toolPower : Int -> Float
toolPower level =
    1 + 0.5 * toFloat (level - 1)


{-| カード1枚で増えるかご罠の数
-}
trapsPerBoon : Int
trapsPerBoon =
    3


{-| 持てる罠の上限（かご罠と連続捕獲装置の合計）
-}
maxTraps : Int
maxTraps =
    30


toolIcon : Tool -> String
toolIcon tool =
    case tool of
        Hands ->
            "✋"

        DipNet ->
            "🥅"

        Spade ->
            "⛏️"


{-| カードの種類の名前（カードの上に小さく出す）
-}
boonKind : Boon -> String
boonKind boon =
    case boon of
        ToolCard _ ->
            "道具"

        TrapCard _ ->
            "罠"

        CrewCard ->
            "仲間"

        EventCard _ ->
            "出来事"

        Rest ->
            "休み"


boonIcon : Boon -> String
boonIcon boon =
    case boon of
        ToolCard (Evolve ToDipNet) ->
            "🥅"

        ToolCard (Evolve AddSpade) ->
            "⛏️"

        ToolCard Sharpen ->
            "✋"


        TrapCard MoreTraps ->
            "🪤"

        TrapCard Conversion ->
            "⚙️"

        TrapCard (GearUp u) ->
            upgradeIcon u

        CrewCard ->
            "👥"

        EventCard DerbyNow ->
            "🎣"

        EventCard CarpStocking ->
            "🐟"

        Rest ->
            "🍙"


boonLabel : Boon -> String
boonLabel boon =
    case boon of
        ToolCard (Evolve ToDipNet) ->
            "たも網に持ちかえる"

        ToolCard (Evolve AddSpade) ->
            "シャベル（巣穴も掘る）"

        ToolCard Sharpen ->
            "探る道具のレベルアップ"


        TrapCard MoreTraps ->
            "かご罠 ＋" ++ String.fromInt trapsPerBoon ++ "個"

        TrapCard Conversion ->
            "かご罠を連続捕獲装置に改造"

        TrapCard (GearUp u) ->
            upgradeLabel u

        CrewCard ->
            "観察会（協力者 ＋" ++ String.fromInt crewPerCard ++ "人）"

        EventCard DerbyNow ->
            "ザリガニ釣り大会を開く"

        EventCard CarpStocking ->
            "コイを放流（3匹）"

        Rest ->
            "ひと休み"


boonDescription : Boon -> String
boonDescription boon =
    case boon of
        ToolCard (Evolve ToDipNet) ->
            "手づかみの代わりに、たも網で探るようになる（レベルはそのまま）。" ++ methodDescription (Catch DipNet) ++ "手づかみより届く深さ・捕れやすさ・1回に捕れる数がすべて上回る（手づかみは大きい個体ほどつかみやすいが、たも網は大きさによらない）。"

        ToolCard (Evolve AddSpade) ->
            "シャベルを持っていき、池をクリックしたマスに巣穴の個体がいれば、いっしょに掘る（準備ができているときだけ）。" ++ methodDescription (Catch Spade)

        ToolCard Sharpen ->
            "慣れて手際がよくなり、手づかみ・たも網で1回に捕れる数の上限が増える（1レベルごとに5割増し、Lv." ++ String.fromInt toolMaxLevel ++ "で3倍）。手づかみが Lv." ++ String.fromInt netAfterLevel ++ " になると、たも網に持ちかえるカードが出る（レベルはたも網に引き継ぐ）。"


        TrapCard MoreTraps ->
            "かご罠が" ++ String.fromInt trapsPerBoon ++ "個増え、協力者が岸辺の空いている所に置いてくれる（" ++ String.fromInt maxTraps ++ "個まで）。罠はドラッグで好きな所へ動かせる。罠が多すぎて巡回が1周3日を超えると、餌が切れたり罠がいっぱいになったりするので、協力者も増やそう。"

        TrapCard Conversion ->
            "置いてあるかご罠のうち、まわりにザリガニがいちばん多い1個を、その場で連続捕獲装置に改造する（あとからドラッグで動かせる）。" ++ methodDescription (SetTrap ContinuousTrap)

        TrapCard (GearUp u) ->
            upgradeDescription u

        CrewCard ->
            "池の生きもの観察会を開いて、協力者を" ++ String.fromInt crewPerCard ++ "人招く。協力者が1人増えるごとに、巡回で1日に引き上げられる罠が1.2個増え、釣り大会や巣穴掘りの準備も速くなる。"

        EventCard DerbyNow ->
            "今すぐ開く。ザリガニが多いうちだけ出る（低密度になると出ない）。" ++ methodDescription Derby

        EventCard CarpStocking ->
            "コイを3匹放す。コイは稚ザリを食べるのでザリガニは減るが、コイ自身も国内外来種で、水生昆虫やタニシなどの貝を食べ、水草を掘り返して水を濁らせる。手軽だが、在来生物の回復にはかえって遠回りになる。"

        Rest ->
            "差し入れのおにぎりで一服。何も変わらない。"


{-| カードの出やすさ（重み）
-}
boonWeight : Boon -> Float
boonWeight boon =
    case boon of
        ToolCard (Evolve _) ->
            4

        ToolCard Sharpen ->
            2


        TrapCard MoreTraps ->
            4

        TrapCard Conversion ->
            3

        TrapCard (GearUp _) ->
            2

        CrewCard ->
            2.5

        EventCard DerbyNow ->
            3

        EventCard CarpStocking ->
            1.5

        Rest ->
            1



-- COMMANDS


{-| プレイヤーの操作。マスを指す操作は池の中のマス（`WaterCell`）しか受け取らない。
陸をクリックしたときの扱いは画面の側で決める
-}
type Command
    = Gather WaterCell -- 探る道具で捕る（シャベルがあれば巣穴も掘る）
    | PlaceTrap WaterCell -- 手元の罠を置く（連続捕獲装置があればそちらを先に）
    | PlaceSpare -- 手元の罠を、岸辺の空いている所に置く
    | ChooseBoon Int -- レベルアップのカードを選ぶ（何枚目か）
    | HaulTrap WaterCell -- 引き上げて中身を回収し、餌を入れ替える
    | RemoveTrap WaterCell -- 中身を回収して撤去する
    | MoveTrap WaterCell WaterCell -- 罠を別のマスへ動かす（中身と餌はそのまま）
    | ReleaseCarp -- コイを3匹放す（画面からはレベルアップのカードで）
    | DecideKaibori Bool -- 10月の節目で、この冬に池干しをするか決める


{-| 1匹あたりの経験値の倍率。残りの成体が少ないほど1匹の価値が上がる：
成体の当初比 r のとき 1 ÷ √r（1倍〜10倍）。当初比100%で1倍、25%で2倍、4%で5倍、1%以下で10倍
-}
xpRate : Float -> Float
xpRate adultRatio =
    clamp 1 10 (1 / sqrt (max 0.0001 adultRatio))


{-| 操作が実行できない理由
-}
type Refusal
    = Locked Method
    | NoCharge Method Float
    | OutOfSeason String
    | WaterBusy
    | NoSpareTrap TrapKind
    | NotSubmerged
    | OutOfReach
    | NoTrapHere
    | TrapAlreadyThere
    | NoOffer
    | NoRoom


refusalText : Refusal -> String
refusalText r =
    case r of
        Locked method ->
            methodLabel method ++ "はまだ使えません（累計" ++ String.fromInt (unlockAt method) ++ "匹からレベルアップのカードに出ます）"

        NoOffer ->
            "選べるカードがありません"

        NoRoom ->
            "罠を置ける空いた場所がありません"

        NoCharge method days ->
            methodLabel method ++ "は準備中です（あと約" ++ String.fromInt (max 1 (ceiling days)) ++ "日）。協力者が増えると準備が速くなります"

        OutOfSeason why ->
            why

        WaterBusy ->
            "池干しの最中（水抜き・干し上げ・注水）はできません。満水に戻ってからにしましょう"

        NoSpareTrap kind ->
            "持っている" ++ trapLabel kind ++ "はすべて置いています（レベルアップのカードで増やせます）"

        NotSubmerged ->
            "水がない場所には罠を置けません"

        OutOfReach ->
            "ここは深すぎて届きません"

        NoTrapHere ->
            "ここには罠がありません"

        TrapAlreadyThere ->
            "そこにはすでに罠があります"


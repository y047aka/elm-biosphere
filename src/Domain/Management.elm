module Domain.Management exposing
    ( Method(..)
    , Tool(..)
    , TrapKind(..)
    , allMethods
    , unlockAt
    , unlocked
    , nextLocked
    , Hand(..)
    , Gatherer
    , initialGatherer
    , handTool
    , handLabel
    , handIcon
    , gatherLevel
    , toolIcon
    , toolMaxLevel
    , netAfterLevel
    , toolPower
    , trapsPerSet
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
    , Gear(..)
    , Refit(..)
    , refitLabel
    , refitIcon
    , refitDescription
    , conversionSet
    , ToolStep(..)
    , nextToolStep
    , maxVolunteers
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
ザリガニの累計捕獲数に応じて、より効率のよい方法が順に棚（`Domain.Shop`）に並ぶ（アンロック）。

@docs Method, Tool, TrapKind, allMethods, unlockAt, unlocked, nextLocked, methodLabel, methodDescription, trapLabel


# 探る道具と罠の数

@docs Hand, Gatherer, initialGatherer, handTool, handLabel, handIcon, toolIcon, gatherLevel, toolMaxLevel, netAfterLevel, toolPower, trapsPerSet, maxTraps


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

罠は棚（`Domain.Shop`）で買うと増え、持っている数まで池に置ける。

@docs Owned, noTraps, ownedOf, addOwned


# 改良と協力者

罠の改良（餌・網目・連続捕獲装置）は1段ずつ進む。協力者は、池が良くなると増える。
連続捕獲装置は、買ったその場で、置いてあるかご罠のうちいちばん捕れている1個を改造して作る。

@docs Gear, Refit, refitLabel, refitIcon, refitDescription, conversionSet, maxVolunteers, ToolStep, nextToolStep


# 操作を断る理由

@docs Refusal, refusalText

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
            "罠を2つつなぎ、餌の入った明るい部屋と、網で覆った暗い部屋にする。餌は穴を開けた容器から少しずつ出るので約1週間もつ。餌を食べたザリガニは暗い部屋へ移って戻れないので、入口の部屋はいつも空いている。周りから広く呼び寄せ、週1回の引き上げで大量に捕れる。成体がよく入り、成体が減ると小さな個体も入るようになる。モデル：NPO法人シナイモツゴ郷の会が開発した連続捕獲装置（自動給餌器を使わない小型の型。特許取得。実物の使用には都道府県の特別採捕許可が必要）。"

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
    = Unlimited -- 何度でも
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


{-| 罠の改良。1段目から順に進み、すべての罠に効く
-}
type Gear
    = PlainGear
    | StrongBait -- 1段目：よく誘い、長持ちする餌
    | StrongBaitFineMesh -- 2段目：さらに細かい網目で、小さな個体も逃がさない


{-| 罠の改良の、次の段。3段目は、置いてあるかご罠を連続捕獲装置に改造する
-}
type Refit
    = ChangeBait
    | LineMesh
    | ConvertCages


refitLabel : Refit -> String
refitLabel r =
    case r of
        ChangeBait ->
            "においの強い餌"

        LineMesh ->
            "細かい網目"

        ConvertCages ->
            "連続捕獲装置"


refitIcon : Refit -> String
refitIcon r =
    case r of
        ChangeBait ->
            "🐟"

        LineMesh ->
            "🕸️"

        ConvertCages ->
            "⚙️"


refitDescription : Refit -> String
refitDescription r =
    case r of
        ChangeBait ->
            "罠の改良の1段目。においの強い魚のあらを使い、傷みにくい容器に入れる。すべての罠の誘う力が1.6倍になり、かご罠の餌も古くなりにくくなる（1日ごとの効きの落ち方 0.7倍 → 0.85倍）。"

        LineMesh ->
            "罠の改良の2段目。罠の内側に目の細かい網（5mm目）を張る。網目から逃げていた小さな成体（2.5倍）や稚ザリ（1.9倍）が、罠に残るようになる。"

        ConvertCages ->
            "罠の改良の3段目。置いてあるかご罠のうち、まわりにザリガニが多い" ++ String.fromInt conversionSet ++ "個を改造する。" ++ methodDescription (SetTrap ContinuousTrap)


{-| 3段目で連続捕獲装置に改造するかご罠の数
-}
conversionSet : Int
conversionSet =
    3


{-| 協力者の上限
-}
maxVolunteers : Int
maxVolunteers =
    24


-- GATHERER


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


{-| 探る道具の、次の段。順番は1通りで、手づかみに慣れる → たも網に持ちかえる → さらに慣れる → シャベルを足す
-}
type ToolStep
    = Practice Int -- このレベルになる
    | TakeNet
    | TakeSpade


nextToolStep : Gatherer -> Maybe ToolStep
nextToolStep g =
    if g.hand == Bare && g.level >= netAfterLevel then
        Just TakeNet

    else if g.level < toolMaxLevel then
        Just (Practice (g.level + 1))

    else if not g.spade then
        Just TakeSpade

    else
        Nothing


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


{-| 棚にたも網が並ぶ、手づかみのレベル。レベルはたも網に引き継ぐので、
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


{-| 1回の買い物で増えるかご罠の数（`maxTraps` を割り切れる数にする）
-}
trapsPerSet : Int
trapsPerSet =
    2


{-| 持てる罠の上限（かご罠と連続捕獲装置の合計）。
池の岸は約175mなので、並べると約9m間隔になる（防除マニュアルの目安は約10m間隔）
-}
maxTraps : Int
maxTraps =
    20


toolIcon : Tool -> String
toolIcon tool =
    case tool of
        Hands ->
            "✋"

        DipNet ->
            "🥅"

        Spade ->
            "⛏️"


-- REFUSALS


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
    | NoRoom
    | NotOnShelf -- 棚に並んでいない
    | TooExpensive Float -- 足りない応援の数
    | NotShallow -- 囲い・植え付けができる浅場ではない
    | PlotTaken -- 罠やほかの囲いと重なる
    | InsideFence -- 囲いの中


refusalText : Refusal -> String
refusalText r =
    case r of
        Locked method ->
            methodLabel method ++ "はまだ使えません（累計" ++ String.fromInt (unlockAt method) ++ "匹から）"

        NotOnShelf ->
            "いまは棚に並んでいません"

        TooExpensive missing ->
            "応援があと" ++ String.fromInt (ceiling missing) ++ "足りません"

        NotShallow ->
            "水深60cm未満の浅場が2×2マス続く所を選びましょう"

        PlotTaken ->
            "罠やほかの囲いと重なっています"

        InsideFence ->
            "囲いの中には罠を置けません"

        NoRoom ->
            "罠を置ける空いた場所がありません"

        NoCharge method days ->
            methodLabel method ++ "は準備中です（あと約" ++ String.fromInt (max 1 (ceiling days)) ++ "日）。協力者が増えると準備が速くなります"

        OutOfSeason why ->
            why

        WaterBusy ->
            "池干しの最中（水抜き・干し上げ・注水）はできません。満水に戻ってからにしましょう"

        NoSpareTrap kind ->
            "持っている" ++ trapLabel kind ++ "はすべて置いています"

        NotSubmerged ->
            "水がない場所には罠を置けません"

        OutOfReach ->
            "ここは深すぎて届きません"

        NoTrapHere ->
            "ここには罠がありません"

        TrapAlreadyThere ->
            "そこにはすでに罠があります"


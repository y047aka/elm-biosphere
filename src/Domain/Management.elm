module Domain.Management exposing
    ( Method(..)
    , Tool(..)
    , TrapKind(..)
    , allMethods
    , unlockAt
    , unlocked
    , nextLocked
    , toolPrice
    , derbyPrice
    , kaiboriPrice
    , milestones
    , nextMilestone
    , milestoneCrossed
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
    , trapPrice
    , Gear
    , noGear
    , Upgrade(..)
    , allUpgrades
    , upgradeLabel
    , upgradeIcon
    , upgradeDescription
    , upgradeLevel
    , upgradeMax
    , upgradePrice
    , raise
    , maxVolunteers
    , invitePrice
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
ザリガニの累計捕獲数に応じて、より効率のよい方法が順にお店に並ぶ（アンロック）。

@docs Method, Tool, TrapKind, allMethods, unlockAt, unlocked, nextLocked, methodLabel, methodDescription, trapLabel


# お店

累計捕獲数が節目（`milestones`）に達するとお店が開き、そのとき並んでいる品物から選んで、
手持ちの捕獲数で買う。道具（たも網・巣穴掘り）は1回買えばずっと使え、
釣り大会と池干しは開くたびに費用がかかるイベントとして並ぶ。

@docs toolPrice, derbyPrice, kaiboriPrice, milestones, nextMilestone, milestoneCrossed


# 道具の性質

@docs Efficiency, pickCap, bias, footprint, reach


# 使用の制限

方法ごとに、使える回数の決まり方が違う。

@docs Usage, Charged, ChargeSpec, Charge, usage, chargeSpec, Crew, initialCrew, chargeOf, useCharge, recharge, rechargeSpeed


# 協力者の巡回

かご罠が使えるようになると、協力者が池のまわりを時計回りに歩き、置いてある罠を
順番に引き上げる。1日に引き上げられる罠の数は協力者の人数で決まる。
罠を買いすぎると1周に時間がかかり、餌が切れたり罠がいっぱいになったりする。

@docs roundsPerDay


# 罠の購入

ザリガニの捕獲数が通貨になる。罠は1個ずつ買い足し、買った数まで池に置ける。
同じ種類を買うほど値段が上がる（1個ごとに1.2倍）。アンロックは、使った分を
差し引かない累計の捕獲数で決まる。

@docs Owned, noTraps, ownedOf, addOwned, trapPrice


# 改良と協力者

捕獲数は、罠を買うほかに、道具の改良（餌・かごの大きさ）と、協力者を招くこと（観察会）にも使える。
連続捕獲装置は買うのではなく、置いてあるかご罠を1個ずつ改造して作る。

@docs Gear, noGear, Upgrade, allUpgrades, upgradeLabel, upgradeIcon, upgradeDescription, upgradeLevel, upgradeMax, upgradePrice, raise, maxVolunteers, invitePrice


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
            40

        Catch Spade ->
            1000

        Derby ->
            150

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


{-| 道具の値段（捕獲数）。1回買えばずっと使える
-}
toolPrice : Tool -> Int
toolPrice tool =
    case tool of
        Hands ->
            0

        DipNet ->
            30

        Spade ->
            200


{-| 釣り大会を1回開く費用（捕獲数）。餌や道具、参加者へのお礼
-}
derbyPrice : Int
derbyPrice =
    30


{-| 池干しを1回行う費用（捕獲数）。人手と、水を抜く段取り
-}
kaiboriPrice : Int
kaiboriPrice =
    300


{-| お店が開く累計捕獲数の節目。新しい品物が入荷する数と、その間を埋める数。2000匹からあとは1000匹ごと
-}
milestones : List Int
milestones =
    [ 40, 150, 300, 500, 750, 1000, 1500, 2000 ]


milestoneAfter : Int -> Int
milestoneAfter n =
    milestones
        |> List.filter (\m -> m > n)
        |> List.head
        |> Maybe.withDefault ((n // 1000 + 1) * 1000)


{-| 次の節目（累計捕獲数）
-}
nextMilestone : Float -> Int
nextMilestone caught =
    milestoneAfter (floor caught)


{-| 累計捕獲数が `before` から `after` に増えたとき、越えた節目（いちばん大きいもの）
-}
milestoneCrossed : Float -> Float -> Maybe Int
milestoneCrossed before after =
    let
        go m found =
            if toFloat m > after then
                found

            else
                go (milestoneAfter m) (Just m)

        first =
            nextMilestone before
    in
    go first Nothing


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
            "置いてあるかご罠を改造して作る（捕獲数を払い、改造モードでかご罠をクリック）。罠を2つつなぎ、餌の入った明るい部屋と、網で覆った暗い部屋にする。餌は穴を開けた容器から少しずつ出るので約1週間もつ。餌を食べたザリガニは暗い部屋へ移って戻れないので、入口の部屋はいつも空いている。周りから広く呼び寄せ、週1回の引き上げで大量に捕れる。成体がよく入り、成体が減ると小さな個体も入るようになる。モデル：NPO法人シナイモツゴ郷の会が開発した連続捕獲装置（自動給餌器を使わない小型の型。特許取得。実物の使用には都道府県の特別採捕許可が必要）。"

        Kaibori ->
            "秋〜冬の農閑期に池の水を抜いて干す。浅場のザリガニは干上がり、残った水たまりで一網打尽にできる。ただし巣穴に潜った個体は生き残る。コイも回収される。"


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
    | TrapSlots -- 買った個数まで置ける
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


{-| すでに `n` 個持っているときの、次の1個の値段（捕獲数）。
最初の1個の値段に、1個ごとに1.2倍がかかる
-}
trapPrice : TrapKind -> Int -> Int
trapPrice kind n =
    let
        base =
            case kind of
                CageTrap ->
                    25

                ContinuousTrap ->
                    250
    in
    round (base * 1.2 ^ toFloat n)



-- UPGRADES


{-| 道具の改良の段階（0〜3）。すべての罠に効く
-}
type alias Gear =
    { bait : Int, cage : Int }


noGear : Gear
noGear =
    { bait = 0, cage = 0 }


type Upgrade
    = BetterBait -- 餌の改良：餌が長持ちする
    | BiggerCage -- 大きなかご：たくさん入る


allUpgrades : List Upgrade
allUpgrades =
    [ BetterBait, BiggerCage ]


upgradeLabel : Upgrade -> String
upgradeLabel u =
    case u of
        BetterBait ->
            "餌の改良"

        BiggerCage ->
            "大きなかご"


upgradeIcon : Upgrade -> String
upgradeIcon u =
    case u of
        BetterBait ->
            "🐟"

        BiggerCage ->
            "🧺"


upgradeDescription : Upgrade -> String
upgradeDescription u =
    case u of
        BetterBait ->
            "においの強い魚のあらを使い、傷みにくい容器に入れる。かご罠の餌が古くなりにくくなり（1日ごとの効きの落ち方 0.7倍 → 1段ごとに0.75・0.8・0.85倍）、連続捕獲装置の餌も1段ごとに2日長くもつ。巡回が1周に何日もかかるときに効く。"

        BiggerCage ->
            "かごを大きく、入口を2つにする。罠に入りきる数と、1日に入る数の上限が1段ごとに3分の1ずつ増える。ザリガニが多い時期に、罠がいっぱいになりにくくなる。"


upgradeMax : Int
upgradeMax =
    3


upgradeLevel : Upgrade -> Gear -> Int
upgradeLevel u gear =
    case u of
        BetterBait ->
            gear.bait

        BiggerCage ->
            gear.cage


{-| 今の段階から1段上げる値段（捕獲数）。1段ごとに3倍
-}
upgradePrice : Upgrade -> Gear -> Int
upgradePrice u gear =
    let
        base =
            case u of
                BetterBait ->
                    100

                BiggerCage ->
                    150
    in
    base * 3 ^ upgradeLevel u gear


raise : Upgrade -> Gear -> Gear
raise u gear =
    case u of
        BetterBait ->
            { gear | bait = gear.bait + 1 }

        BiggerCage ->
            { gear | cage = gear.cage + 1 }


{-| 協力者の上限
-}
maxVolunteers : Int
maxVolunteers =
    24


{-| 観察会を開いて協力者を1人招く値段（捕獲数）。すでに `n` 人招いたとき。1人ごとに1.3倍
-}
invitePrice : Int -> Int
invitePrice n =
    round (100 * 1.3 ^ toFloat n)



-- COMMANDS


{-| プレイヤーの操作。マスを指す操作は池の中のマス（`WaterCell`）しか受け取らない。
陸をクリックしたときの扱いは画面の側で決める
-}
type Command
    = CatchAt Tool WaterCell
    | PlaceTrap WaterCell -- 手元の罠を置く（連続捕獲装置があればそちらを先に）
    | BuyTrap -- 捕獲数を使ってかご罠を1個買う
    | BuyTool Tool -- 捕獲数を使って道具を買う（1回買えばずっと使える）
    | UpgradeTrap WaterCell -- 置いてあるかご罠を連続捕獲装置に改造する
    | BuyUpgrade Upgrade -- 道具を改良する（すべての罠に効く）
    | InviteVolunteer -- 観察会を開いて協力者を1人招く
    | HaulTrap WaterCell -- 引き上げて中身を回収し、餌を入れ替える
    | RemoveTrap WaterCell -- 中身を回収して撤去する
    | MoveTrap WaterCell WaterCell -- 罠を別のマスへ動かす（中身と餌はそのまま）
    | HoldFishingDerby
    | StartKaibori
    | ReleaseCarp


{-| 操作が実行できない理由
-}
type Refusal
    = Locked Method
    | NoCharge Method Float
    | OutOfSeason String
    | WaterBusy
    | NoSpareTrap TrapKind
    | CannotAfford Int Int -- 値段、手持ち
    | NotSubmerged
    | OutOfReach
    | NoTrapHere
    | TrapAlreadyThere
    | NotACageTrap
    | FullyUpgraded Upgrade
    | CrewFull
    | NotOwned Tool
    | AlreadyOwned Tool


refusalText : Refusal -> String
refusalText r =
    case r of
        Locked method ->
            methodLabel method ++ "はまだお店に並んでいません（累計" ++ String.fromInt (unlockAt method) ++ "匹で入荷）"

        NotOwned tool ->
            methodLabel (Catch tool) ++ "はまだ持っていません（🛒お店で" ++ String.fromInt (toolPrice tool) ++ "匹分で買えます）"

        AlreadyOwned tool ->
            methodLabel (Catch tool) ++ "はもう持っています"

        NoCharge method days ->
            methodLabel method ++ "は準備中です（あと約" ++ String.fromInt (max 1 (ceiling days)) ++ "日）。協力者が増えると準備が速くなります"

        OutOfSeason why ->
            why

        WaterBusy ->
            "池干しの最中はできません"

        NoSpareTrap kind ->
            "持っている" ++ trapLabel kind ++ "はすべて置いています（＋1で買い足せます）"

        CannotAfford price have ->
            "捕獲数が足りません（値段 " ++ String.fromInt price ++ "匹分、手持ち " ++ String.fromInt have ++ "匹分）"

        NotSubmerged ->
            "水がない場所には罠を置けません"

        OutOfReach ->
            "ここは深すぎて届きません"

        NoTrapHere ->
            "ここには罠がありません"

        NotACageTrap ->
            "改造できるのは、置いてあるかご罠だけです"

        FullyUpgraded u ->
            upgradeLabel u ++ "はこれ以上改良できません"

        CrewFull ->
            "協力者はこれ以上増やせません（" ++ String.fromInt maxVolunteers ++ "人まで）"

        TrapAlreadyThere ->
            "そこにはすでに罠があります"


module Domain.Management exposing
    ( Method(..)
    , Tool(..)
    , TrapKind(..)
    , Hand(..)
    , handTool
    , handLabel
    , handIcon
    , toolIcon
    , cagesPerStep
    , maxTraps
    , methodLabel
    , methodDescription
    , trapLabel
    , Efficiency
    , pickCap
    , bias
    , footprint
    , Footwear(..)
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
    , Gear(..)
    , conversionSet
    , initialVolunteers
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
`CatchAt` には道具しか、`SetTrap` には罠しか渡せないようにしている。

最初は「手づかみ」だけ。ほかの方法は、スキルツリー（`Domain.Skill`）で習得すると使えるようになる。

@docs Method, Tool, TrapKind, methodLabel, methodDescription, trapLabel


# 探る道具と罠の数

@docs Hand, handTool, handLabel, handIcon, toolIcon, cagesPerStep, maxTraps


# 道具の性質

@docs Efficiency, pickCap, bias, footprint, Footwear, reach


# 使用の制限

方法ごとに、使える回数の決まり方が違う。

@docs Usage, Charged, ChargeSpec, Charge, usage, chargeSpec, Crew, initialCrew, chargeOf, useCharge, recharge, rechargeSpeed


# 改良と協力者

罠の改良（餌・網目・2部屋の罠）は1段ずつ進む。協力者は、仲間の枝のスキルで増える。
2部屋の罠は、置いてあるかご罠を改造して作る。

@docs Gear, conversionSet, initialVolunteers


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
    | ContinuousTrap -- 明るい部屋と暗い部屋をつないだ2部屋の罠（実物は連続捕獲装置。NPO法人シナイモツゴ郷の会が開発）


type Method
    = Catch Tool
    | SetTrap TrapKind
    | Derby
    | Kaibori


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
            "2部屋の罠"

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
            "地域の子どもたちとザリガニ釣り。岸辺の大きな個体がよく釣れ、参加者が仲間に加わる。水温が低い時期は釣れない。釣ったザリガニは持ち帰る（別の場所に放すことは法律で禁止されている）。"

        SetTrap CageTrap ->
            "餌で誘い込むかご罠。大きな個体ばかり入り、中に大きな個体がいると小さな個体は怖がって入らない。中身の回収と餌の入れ替えは、協力者が毎日すませてくれる。置いたらドラッグで動かせる。現実の罠は、餌が日ごとに効かなくなり、いっぱいになるとそれ以上入らないので、こまめな引き上げが欠かせない。"

        SetTrap ContinuousTrap ->
            "罠を2つつなぎ、餌の入った明るい部屋と、網で覆った暗い部屋にする。餌は穴を開けた容器から少しずつ出るので約1週間もつ。餌を食べたザリガニは暗い部屋へ移って戻れないので、入口の部屋はいつも空いている。周りから広く呼び寄せ、大量に捕れる。現実には、週1回の引き上げで済むのも長所。成体がよく入り、成体が減ると小さな個体も入るようになる。実物の使用には都道府県の特別採捕許可が必要。"

        Kaibori ->
            "秋〜冬の農閑期に池の水を抜いて干す、ため池の管理作業。もともとは底にたまった泥を出して、貯められる水の量を保つために行い、ふだんより多くの人手が要る。浅場のザリガニは干上がり、残った水たまりで一網打尽にできる。ただし巣穴に潜った個体は生き残る。コイも回収される。"


trapLabel : TrapKind -> String
trapLabel kind =
    case kind of
        CageTrap ->
            "かご罠"

        ContinuousTrap ->
            "2部屋の罠"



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


{-| 岸から探るか、胴付長靴で水に入って探るか
-}
type Footwear
    = FromBank
    | Waders


{-| その足場で道具が届くか。届かなければ `Nothing`。
胴付長靴で広がるのは、立って探れる水深1mまで。それより深い所は変わらない（数値は仮定）
-}
reach : Footwear -> Tool -> Footing -> Maybe Efficiency
reach footwear tool foot =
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

            else if footwear == Waders && d < 0.6 then
                Just { adult = 0.35, juvenile = 0.2 }

            else
                Nothing

        ( DipNet, Exposed ) ->
            both 0.7

        ( DipNet, Submerged d ) ->
            if d < 0.5 then
                both 0.5

            else if d < 1.0 then
                both
                    (if footwear == Waders then
                        0.45

                     else
                        0.25
                    )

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
    | OnlyOnce -- 1度だけ（スキルを習得したとき）


{-| チャージ制のもの
-}
type Charged
    = DigDays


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
            OnlyOnce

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
    , digDays : Charge
    }


full : Charged -> Charge
full charged =
    { stock = (chargeSpec charged).max, progress = 0 }


initialCrew : Crew
initialCrew =
    { volunteers = initialVolunteers, digDays = full DigDays }


chargeOf : Charged -> Crew -> Charge
chargeOf charged crew =
    case charged of
        DigDays ->
            crew.digDays


setCharge : Charged -> Charge -> Crew -> Crew
setCharge charged c crew =
    case charged of
        DigDays ->
            { crew | digDays = c }


{-| 協力者が多いほどチャージの回復が速い（3人で1倍、10人で約2倍）
-}
rechargeSpeed : Crew -> Float
rechargeSpeed crew =
    0.55 + 0.15 * toFloat crew.volunteers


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
    List.foldl step crew [ DigDays ]


-- UPGRADES


{-| 罠の改良。1段目から順に進み、すべての罠に効く
-}
type Gear
    = PlainGear
    | StrongBait -- 1段目：よく誘う餌
    | StrongBaitFineMesh -- 2段目：さらに細かい網目で、小さな個体も逃がさない


{-| 「罠の改良 III」を習得したときに改造するかご罠の数
-}
conversionSet : Int
conversionSet =
    5


{-| 始めの協力者の数。このあとは仲間の枝のスキルで増える
-}
initialVolunteers : Int
initialVolunteers =
    3


-- GATHERER


{-| 手に持って探る道具
-}
type Hand
    = Bare -- 手づかみ
    | Net -- たも網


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


{-| 罠を増やすスキル1段（「かご罠」が1段目）で増える数
-}
cagesPerStep : Int
cagesPerStep =
    5


{-| 持てる罠の上限（かご罠と2部屋の罠の合計）。
池の岸は約175mなので、並べると約9m間隔になる（防除マニュアルの目安は約10m間隔）
-}
maxTraps : Int
maxTraps =
    4 * cagesPerStep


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
    = AlreadyLearned
    | NeedsSkill String -- 先に習得するスキルの名前
    | NotEnoughPoints Int -- 足りないスキルポイント
    | NoCharge Method Float
    | OutOfSeason String
    | WaterBusy
    | NotSubmerged
    | OutOfReach
    | NoTrapHere
    | TrapAlreadyThere
    | NotShallow -- 囲いができる広い浅場ではない
    | InsideFence -- 囲いの中


refusalText : Refusal -> String
refusalText r =
    case r of
        AlreadyLearned ->
            "もう習得しています"

        NeedsSkill name ->
            "先に「" ++ name ++ "」を習得しましょう"

        NotEnoughPoints missing ->
            "スキルポイントがあと" ++ String.fromInt missing ++ "足りません"

        NotShallow ->
            "囲いは、水深60cm未満の広い浅場にだけ置けます"

        InsideFence ->
            "囲いの中には罠を置けません"

        NoCharge method days ->
            methodLabel method ++ "は準備中です（あと約" ++ String.fromInt (max 1 (ceiling days)) ++ "日）。協力者が増えると準備が速くなります"

        OutOfSeason why ->
            why

        WaterBusy ->
            "池干しの最中（水抜き・干し上げ・注水）はできません。満水に戻ってからにしましょう"

        NotSubmerged ->
            "水がない場所には罠を置けません"

        OutOfReach ->
            "ここは深すぎて届きません"

        NoTrapHere ->
            "ここには罠がありません"

        TrapAlreadyThere ->
            "そこにはすでに罠があります"


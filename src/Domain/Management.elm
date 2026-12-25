module Domain.Management exposing
    ( Method(..)
    , Tool(..)
    , TrapKind(..)
    , Hand(..)
    , handTool
    , handLabel
    , handIcon
    , toolIcon
    , firstCages
    , moreCages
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
    , Gear(..)
    , conversionSet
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
`CatchAt` には道具しか、`SetTrap` には罠しか渡せないようにしている。

最初は「手づかみ」だけ。ほかの方法は、スキルツリー（`Domain.Skill`）で習得すると使えるようになる。

@docs Method, Tool, TrapKind, methodLabel, methodDescription, trapLabel


# 探る道具と罠の数

@docs Hand, handTool, handLabel, handIcon, toolIcon, firstCages, moreCages, maxTraps


# 道具の性質

@docs Efficiency, pickCap, bias, footprint, reach


# 使用の制限

方法ごとに、使える回数の決まり方が違う。

@docs Usage, Charged, ChargeSpec, Charge, usage, chargeSpec, Crew, initialCrew, chargeOf, useCharge, recharge, rechargeSpeed


# 改良と協力者

罠の改良（餌・網目・連続捕獲装置）は1段ずつ進む。協力者は、池が良くなると増える。
連続捕獲装置は、置いてあるかご罠を改造して作る。

@docs Gear, conversionSet, maxVolunteers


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
            "地域の子どもたちとザリガニ釣り。岸辺の大きな個体がよく釣れ、参加者が仲間に加わることも。水温が低い時期は釣れない。釣ったザリガニは持ち帰る（別の場所に放すことは法律で禁止されている）。"

        SetTrap CageTrap ->
            "餌で誘い込むかご罠。大きな個体ばかり入り、中に大きな個体がいると小さな個体は怖がって入らない。中身の回収と餌の入れ替えは、協力者が毎日すませてくれる。置いたらドラッグで動かせる。現実の罠は、餌が日ごとに効かなくなり、いっぱいになるとそれ以上入らないので、こまめな引き上げが欠かせない。"

        SetTrap ContinuousTrap ->
            "罠を2つつなぎ、餌の入った明るい部屋と、網で覆った暗い部屋にする。餌は穴を開けた容器から少しずつ出るので約1週間もつ。餌を食べたザリガニは暗い部屋へ移って戻れないので、入口の部屋はいつも空いている。周りから広く呼び寄せ、大量に捕れる。現実には、週1回の引き上げで済むのも長所。成体がよく入り、成体が減ると小さな個体も入るようになる。モデル：NPO法人シナイモツゴ郷の会が開発した連続捕獲装置（自動給餌器を使わない小型の型。特許取得。実物の使用には都道府県の特別採捕許可が必要）。"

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


-- UPGRADES


{-| 罠の改良。1段目から順に進み、すべての罠に効く
-}
type Gear
    = PlainGear
    | StrongBait -- 1段目：よく誘う餌
    | StrongBaitFineMesh -- 2段目：さらに細かい網目で、小さな個体も逃がさない


{-| 「連続捕獲装置」を習得したときの、装置の合計（置いてあるかご罠を改造し、足りない分は新しく置く）
-}
conversionSet : Int
conversionSet =
    8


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


{-| 「かご罠」を習得したときに置く数
-}
firstCages : Int
firstCages =
    4


{-| 「罠を増やす」を習得したときの、かご罠の合計
-}
moreCages : Int
moreCages =
    10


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
    = AlreadyLearned
    | NeedsSkill String -- 先に習得するスキルの名前
    | OtherWayTaken String -- 分かれ道で、もう一方（の名前）を選んだ
    | NotEnoughPoints Int -- 足りないスキルポイント
    | NoCharge Method Float
    | OutOfSeason String
    | WaterBusy
    | NotSubmerged
    | OutOfReach
    | NoTrapHere
    | TrapAlreadyThere
    | NotOnShelf -- 棚に並んでいない
    | TooExpensive Float -- 足りない応援の数
    | NotShallow -- 囲い・植え付けができる浅場ではない
    | PlotTaken -- 罠やほかの囲いと重なる
    | InsideFence -- 囲いの中


refusalText : Refusal -> String
refusalText r =
    case r of
        AlreadyLearned ->
            "もう習得しています"

        NeedsSkill name ->
            "先に「" ++ name ++ "」を習得しましょう"

        OtherWayTaken name ->
            "「" ++ name ++ "」の道を選んだので、習得できません"

        NotEnoughPoints missing ->
            "スキルポイントがあと" ++ String.fromInt missing ++ "足りません"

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


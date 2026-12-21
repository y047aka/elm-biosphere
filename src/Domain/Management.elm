module Domain.Management exposing
    ( Method(..)
    , Tool(..)
    , TrapKind(..)
    , allMethods
    , unlockAt
    , unlocked
    , nextLocked
    , methodLabel
    , methodDescription
    , trapLabel
    , Technique(..)
    , Efficiency
    , technique
    , footprint
    , reach
    , snagging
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
    , TrapGroup(..)
    , trapGroup
    , trapLimit
    , Command(..)
    , Refusal(..)
    , refusalText
    )

{-| 駆除活動（人・方法・道具）のモデル。


# 方法

駆除の方法は性質がまったく違う4種類に分かれる。

    type Method
        = Catch Tool -- その場で捕る道具（手づかみ・たも網・曳き網）
        | SetTrap TrapKind -- 置いておく罠
        | Patrol -- 罠の見回り（全部の罠をまとめて引き上げる）
        | Derby -- ザリガニ釣り大会（池全体の岸辺）
        | Kaibori -- 池干し

これを1つの列挙型にすると「池干しをクリックしたマスで使う」のような
意味のない組み合わせが型の上で書けてしまう。方法の種類ごとに型を分けることで、
`CatchAt` には道具しか、`PlaceTrap` には罠しか渡せないようにしている。

ゲーミフィケーション：最初は「手づかみ」だけ。
ザリガニの累計捕獲数に応じて、より効率のよい方法が順にアンロックされる。

@docs Method, Tool, TrapKind, allMethods, unlockAt, unlocked, nextLocked, methodLabel, methodDescription, trapLabel


# 道具の性質

@docs Technique, Efficiency, technique, footprint, reach, snagging


# 使用の制限

方法ごとに、使える回数の決まり方が違う。

@docs Usage, Charged, ChargeSpec, Charge, usage, chargeSpec, Crew, initialCrew, chargeOf, useCharge, recharge, rechargeSpeed, TrapGroup, trapGroup, trapLimit


# 操作

@docs Command, Refusal, refusalText

-}

import Domain.Pond exposing (Footing(..), WaterCell)



-- METHODS


{-| その場で捕る道具
-}
type Tool
    = Hands
    | DipNet
    | Seine


type TrapKind
    = CageTrap
    | NettedAnagoTrap
    | ContinuousTrap -- 自動給餌器つきの連続捕獲装置


type Method
    = Catch Tool
    | SetTrap TrapKind
    | Patrol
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
    , Patrol
    , Catch Seine
    , Kaibori
    , SetTrap ContinuousTrap
    , SetTrap NettedAnagoTrap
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

        Derby ->
            150

        SetTrap CageTrap ->
            400

        Patrol ->
            400

        Catch Seine ->
            800

        Kaibori ->
            1500

        SetTrap ContinuousTrap ->
            2000

        SetTrap NettedAnagoTrap ->
            3000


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

        Catch Seine ->
            "目の細かい曳き網"

        Derby ->
            "ザリガニ釣り大会"

        SetTrap CageTrap ->
            "かご罠"

        Patrol ->
            "罠の見回り"

        SetTrap NettedAnagoTrap ->
            "入口ネット付きアナゴカゴ"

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

        Catch Seine ->
            "目の細かい網を数人で横に引いて、浅場〜中深の一帯（横7×縦3マス）をさらう。罠に入りにくい稚ザリをまとめて捕れる。水草が茂っていると網が引っかかって効率が落ちる。"

        Derby ->
            "地域の子どもたちとザリガニ釣り。岸辺の大きな個体がよく釣れ、参加者が仲間に加わることも。水温が低い時期は釣れない。"

        SetTrap CageTrap ->
            "餌で誘い込むかご罠。大きな個体ばかり入り、中に大きな個体がいると小さな個体は怖がって入らない。捕れたザリガニは罠の中にたまるので、罠をクリックして引き上げよう。餌は日がたつと効かなくなり、罠がいっぱいになるとそれ以上入らない。2〜3日に1回は引き上げるのが目安。「罠の見回り」で全部の罠をまとめて引き上げることもできる。"

        Patrol ->
            "協力者と手分けして、置いてある罠を全部まとめて引き上げ、餌を入れ替える。数日に1回しかできないが、1個ずつクリックする手間が省ける。"

        SetTrap ContinuousTrap ->
            "明るい部屋と暗い部屋をつないだ罠に、水上の自動給餌器から毎日餌を落とす。餌を食べたザリガニは暗い部屋へ移って戻れないので、入口の部屋はいつも空き、餌も切れない。週1回の引き上げで大量に捕れる。成体がよく入り、成体が減ると小さな個体も入るようになる。水深1m未満に置き、池全体で4台まで。モデル：NPO法人シナイモツゴ郷の会が開発した連続捕獲装置（特許取得。実物の使用には都道府県の特別採捕許可が必要）。"

        SetTrap NettedAnagoTrap ->
            "アナゴカゴの入口に17〜22mm程度のネットを張り、大きな個体を入れないようにした小型個体用の罠。大きな個体を怖がらずに稚ザリが入るので、成体を減らした後の「補償的な増加」を抑えられる。"

        Kaibori ->
            "秋〜冬の農閑期に池の水を抜いて干す。浅場のザリガニは干上がり、残った水たまりで一網打尽にできる。ただし巣穴に潜った個体は生き残る。コイも回収される。"


trapLabel : TrapKind -> String
trapLabel kind =
    case kind of
        CageTrap ->
            "かご罠"

        NettedAnagoTrap ->
            "小型個体用アナゴカゴ"

        ContinuousTrap ->
            "連続捕獲装置"



-- TOOLS


{-| 捕り方。

  - `Picking cap`：見つけた個体を1匹ずつ捕る（手づかみ・たも網）。1匹あたりの捕れやすさは
    低密度でも落ちないが、1回に捕れる数は手間で頭打ちになる（飽和型）。
    驚いた個体は隠れるので、同じマスを続けて探すと捕れにくくなる。
  - `Dragging`：網で一帯をさらう（曳き網）。いる数に比例して捕れる。

-}
type Technique
    = Picking Float
    | Dragging


{-| 成体・稚ザリそれぞれの捕れやすさ
-}
type alias Efficiency =
    { adult : Float, juvenile : Float }


technique : Tool -> Technique
technique tool =
    case tool of
        Hands ->
            Picking 1

        DipNet ->
            Picking 4

        Seine ->
            Dragging


{-| 1回に捕獲する範囲（クリックしたマスからの相対位置）
-}
footprint : Tool -> List ( Int, Int )
footprint tool =
    case tool of
        Hands ->
            [ ( 0, 0 ) ]

        DipNet ->
            [ ( 0, 0 ) ]

        -- 横7×縦3
        Seine ->
            List.concatMap (\dy -> List.map (\dx -> ( dx, dy )) (List.range -3 3)) (List.range -1 1)


{-| その足場で道具が届くか。届かなければ `Nothing`。
目の細かい曳き網は稚ザリをよく捕るが、大きな個体は逃げやすい
（曳き網は罠の約8倍の効率で当歳個体を捕獲：KMAE 2020）。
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

        ( Seine, Exposed ) ->
            Nothing

        ( Seine, Submerged d ) ->
            if d < 1.0 then
                Just { adult = 0.06, juvenile = 0.3 }

            else
                Just { adult = 0.02, juvenile = 0.1 }


{-| 水草に引っかかって効率が落ちる割合（被度1のとき）
-}
snagging : Tool -> Float
snagging tool =
    case tool of
        Seine ->
            0.6

        _ ->
            0.5



-- USAGE


{-| 使える回数の決まり方
-}
type Usage
    = Unlimited -- 時間が流れている間は何度でも（一時停止中は不可）
    | Charged Charged -- ためておける回数があり、日数で回復する
    | TrapSlots -- 協力者の数に応じた個数まで置ける
    | OncePerSeason -- 年1回


{-| チャージ制のもの
-}
type Charged
    = SeineHauls
    | DerbyDays
    | TrapRounds


usage : Method -> Usage
usage method =
    case method of
        Catch Hands ->
            Unlimited

        Catch DipNet ->
            Unlimited

        Catch Seine ->
            Charged SeineHauls

        Derby ->
            Charged DerbyDays

        SetTrap _ ->
            TrapSlots

        Patrol ->
            Charged TrapRounds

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
        SeineHauls ->
            { max = 2, rechargeDays = 5 }

        DerbyDays ->
            { max = 1, rechargeDays = 21 }

        TrapRounds ->
            { max = 1, rechargeDays = 3 }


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
    , seineHauls : Charge
    , derbyDays : Charge
    , trapRounds : Charge
    }


full : Charged -> Charge
full charged =
    { stock = (chargeSpec charged).max, progress = 0 }


initialCrew : Crew
initialCrew =
    { volunteers = 3, seineHauls = full SeineHauls, derbyDays = full DerbyDays, trapRounds = full TrapRounds }


chargeOf : Charged -> Crew -> Charge
chargeOf charged crew =
    case charged of
        SeineHauls ->
            crew.seineHauls

        DerbyDays ->
            crew.derbyDays

        TrapRounds ->
            crew.trapRounds


setCharge : Charged -> Charge -> Crew -> Crew
setCharge charged c crew =
    case charged of
        SeineHauls ->
            { crew | seineHauls = c }

        DerbyDays ->
            { crew | derbyDays = c }

        TrapRounds ->
            { crew | trapRounds = c }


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
    List.foldl step crew [ SeineHauls, DerbyDays, TrapRounds ]


{-| 罠を数える枠。

  - `HandTended`：かご罠・アナゴカゴ。協力者が多いほど、たくさん見回れる
  - `Installed`：連続捕獲装置。架台と給餌器を据え付けるので、池の広さで台数が決まる
    （20〜30aの池に4〜5台が目安：シナイモツゴ郷の会）

-}
type TrapGroup
    = HandTended
    | Installed


trapGroup : TrapKind -> TrapGroup
trapGroup kind =
    case kind of
        ContinuousTrap ->
            Installed

        _ ->
            HandTended


trapLimit : Crew -> TrapGroup -> Int
trapLimit crew group =
    case group of
        HandTended ->
            3 + 2 * crew.volunteers

        Installed ->
            4



-- COMMANDS


{-| プレイヤーの操作。マスを指す操作は池の中のマス（`WaterCell`）しか受け取らない。
陸をクリックしたときの扱いは画面の側で決める
-}
type Command
    = CatchAt Tool WaterCell
    | PlaceTrap TrapKind WaterCell
    | HaulTrap WaterCell -- 引き上げて中身を回収し、餌を入れ替える
    | PatrolTraps -- 全部の罠を引き上げる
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
    | TrapLimitReached TrapGroup Int
    | TooDeep Float -- 置ける水深の上限（m）
    | NotSubmerged
    | OutOfReach
    | NoTrapHere
    | TrapAlreadyThere
    | NoTraps


refusalText : Refusal -> String
refusalText r =
    case r of
        Locked method ->
            methodLabel method ++ "はまだ使えません（累計" ++ String.fromInt (unlockAt method) ++ "匹でアンロック）"

        NoCharge method days ->
            methodLabel method ++ "は準備中です（あと約" ++ String.fromInt (max 1 (ceiling days)) ++ "日）。協力者が増えると準備が速くなります"

        OutOfSeason why ->
            why

        WaterBusy ->
            "池干しの最中はできません"

        TrapLimitReached HandTended n ->
            "今の協力者数で見回れる罠は" ++ String.fromInt n ++ "個までです"

        TrapLimitReached Installed n ->
            "この池に置ける連続捕獲装置は" ++ String.fromInt n ++ "台までです"

        TooDeep limit ->
            "ここは深すぎます（水深" ++ String.fromInt (round (limit * 100)) ++ "cm未満に置きます。深い池底は酸素が少なく、ザリガニがいません）"

        NotSubmerged ->
            "水がない場所には罠を置けません"

        OutOfReach ->
            "ここは深すぎて届きません"

        NoTrapHere ->
            "ここには罠がありません"

        TrapAlreadyThere ->
            "そこにはすでに罠があります"

        NoTraps ->
            "罠が置かれていません"

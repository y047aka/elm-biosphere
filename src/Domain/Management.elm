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
    , Efficiency
    , pickCap
    , bias
    , reach
    , Gear(..)
    , Refusal(..)
    , refusalText
    )

{-| 捕獲活動（人・方法・道具）のモデル。


# 方法

捕獲の方法は性質がまったく違う4種類に分かれる。

    type Method
        = Catch Tool -- その場で捕る道具（手掴み・たも網）
        | SetTrap TrapKind -- 置いておく罠
        | Derby -- 日曜の親子教室（池全体の岸辺）
        | Kaibori -- 池干し

これを1つの列挙型にすると「池干しをクリックしたマスで使う」のような
意味のない組み合わせが型の上で書けてしまう。方法の種類ごとに型を分けることで、
`CatchAt` には道具しか、`SetTrap` には罠しか渡せないようにしている。

最初は「手掴み」だけ。ほかの方法は、スキルツリー（`Domain.Skill`）で習得すると使えるようになる。

@docs Method, Tool, TrapKind, methodLabel, methodDescription


# 探る道具と罠の数

@docs Hand, handTool, handLabel, handIcon, toolIcon, cagesPerStep, maxTraps


# 道具の性質

@docs Efficiency, pickCap, bias, reach


# 罠の改良

罠の改良（餌・網目・2部屋の罠）は1段ずつ進む。
3段目では、すべてのかご罠を2部屋の罠に改造する。

@docs Gear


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
            "手掴み"

        Catch DipNet ->
            "たも網"

        Catch Spade ->
            "巣穴掘り"

        Derby ->
            "日曜の親子教室"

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
            "岸の泥や浅場を掘って、巣穴にこもったザリガニを捕まえる。昼間に巣穴で休んでいる個体、冬ごもりの個体、抱卵メスが捕れる。罠にも網にもほとんど入らないものがいるので、最後の数匹を減らすのに役立つ。巣穴（池の絵の黒い点）がある、水深60cm未満の浅い所でしか使えない。"

        Derby ->
            "夏の日曜ごとに、親子が岸辺で、釣りとたも網でザリガニを捕る。大きな個体も稚ザリも捕れる。捕まえたザリガニは持ち帰る（別の場所に放すことは法律で禁止されている）。"

        SetTrap CageTrap ->
            "餌で誘い込むかご罠。大きな個体ばかり入り、中に大きな個体がいると小さな個体は怖がって入らない。いっぱいになるとそれ以上入らないので、こまめに回収する。「罠を任せる」を習得すると、仲間が毎日回収してくれる。ドラッグで動かせる。現実の罠は、餌も日ごとに効かなくなる。"

        SetTrap ContinuousTrap ->
            "罠を2つつなぎ、餌の入った明るい部屋と、網で覆った暗い部屋にする。餌は穴を開けた容器から少しずつ出るので約1週間もつ。餌を食べたザリガニは暗い部屋へ移って戻れないので、入口の部屋はいつも空いている。周りから広く呼び寄せ、大量に捕れる。現実には、週1回の引き上げで済むのも長所。成体がよく入り、成体が減ると小さな個体も入るようになる。実物の使用には都道府県の特別採捕許可が必要。"

        Kaibori ->
            "秋〜冬の農閑期に池の水を抜いて干す、ため池の管理作業。もともとは底にたまった泥を出して、貯められる水の量を保つために行い、ふだんより多くの人手が要る。浅場のザリガニは干上がり、残った水たまりで一網打尽にできる。ただし巣穴に潜った個体は生き残る。コイも回収される。"



-- TOOLS


{-| 成体・稚ザリそれぞれの捕れやすさ
-}
type alias Efficiency =
    { adult : Float, juvenile : Float }


{-| 1回に捕れる数の頭打ち。手掴みもたも網も、見つけた個体を1匹ずつ捕る（飽和型）。
1匹あたりの捕れやすさは低密度でも落ちないが、1回に捕れる数は手間で頭打ちになる。
驚いた個体は隠れるので、同じマスを続けて探すと捕れにくくなる。
-}
pickCap : Tool -> Float
pickCap tool =
    case tool of
        Hands ->
            1

        DipNet ->
            3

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


{-| その足場で道具が届くか。届かなければ `Nothing`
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



-- UPGRADES


{-| 罠の改良。1段目から順に進み、すべての罠に効く
-}
type Gear
    = PlainGear
    | StrongBait -- 1段目：よく誘う餌
    | StrongBaitFineMesh -- 2段目：さらに細かい網目で、小さな個体も逃がさない



-- GATHERER


{-| 手に持って探る道具
-}
type Hand
    = Bare -- 手掴み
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
    | NotTaughtHere String -- まだ習得できないスキル：習得できるようになる池の名前
    | NeedsSkill String -- 先に習得するスキルの名前
    | NotEnoughPoints Int -- 足りないスキルポイント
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

        NotTaughtHere pond ->
            pond ++ "から習得できます"

        NeedsSkill name ->
            "先に「" ++ name ++ "」を習得しましょう"

        NotEnoughPoints missing ->
            "スキルポイントがあと" ++ String.fromInt missing ++ "足りません"

        NotShallow ->
            "囲いは、水深60cm未満の広い浅場にだけ置けます"

        InsideFence ->
            "囲いの中には罠を置けません"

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


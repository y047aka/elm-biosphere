module Domain.Restoring exposing
    ( plotWidth, plotHeight, plotDepth, plantingAmount, seeding
    , tubs, tubDragonfly, tubScorpion
    , carpReleased
    )

{-| 水辺のスキルで1度だけ行うことの、大きさと効き目。

効き目の大きさはどれも仮定。根拠は docs/design/recovery-aids.md。


# 水草の囲い

@docs plotWidth, plotHeight, plotDepth, plantingAmount, seeding


# 避難ビオトープ

@docs tubs, tubDragonfly, tubScorpion


# コイ

@docs carpReleased

-}


{-| 囲いの横のマス数（1マス2.5m）
-}
plotWidth : Int
plotWidth =
    6


{-| 囲いの縦のマス数
-}
plotHeight : Int
plotHeight =
    4


{-| 囲いができる深さ（m）。これより浅いマスだけ
-}
plotDepth : Float
plotDepth =
    0.6


{-| 囲いの中に植える苗で増える水草の被度
-}
plantingAmount : Float
plantingAmount =
    0.25


{-| 囲いの中の水草が茂りきったとき、散った種や切れ端から、池のほかの所に1日に芽吹く被度（上限に対する割合、暖かい時期）
-}
seeding : Float
seeding =
    0.0012


{-| 池のそばに置く容器の数
-}
tubs : Int
tubs =
    3


{-| 容器を置いてから、繁殖期の1日に増えるヤゴの数（容器を合わせて）
-}
tubDragonfly : Float
tubDragonfly =
    15


{-| 容器を置いてから、繁殖期の1日に増えるミズカマキリの数（容器を合わせて）
-}
tubScorpion : Float
tubScorpion =
    0.15


{-| 1度に放すコイの数
-}
carpReleased : Int
carpReleased =
    3

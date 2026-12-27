module Domain.Watershed exposing
    ( behind, join, share
    , step, recovered
    )

{-| 谷あいのため池と、その上の棚田の小さな池を、ひとつの水系としてつなぐ。

下の池に残ったザリガニは、水路をさかのぼって上の池へ入る。2つ目のステージの間は上の池が裏で進み、
3つ目のステージでは、棚田の池と水路をプレイヤーが、谷あいの池を仲間が受け持つ。スキルとポイント、協力者は2つの池で共通。
池の中の計算は `World` のまま変えない。


# つなぐ

@docs behind, join, share


# 進める

@docs step, recovered

-}

import Domain.Calendar as Calendar
import Domain.Pond exposing (Site(..))
import Domain.Story exposing (Story)
import Domain.Waterway as Waterway
import Domain.World as World exposing (Helpers(..), World)


{-| 2つ目のステージの1日：谷あいの池 `valley` が1日進んだあと、上の池 `terrace` を裏で進める。
次の池へ移る間に過ぎた日は、1日に2日ぶんずつ余分に進めて追いつく
-}
behind : World -> World -> ( World, World )
behind valley terrace =
    let
        late =
            Calendar.daysBetween terrace.date valley.date

    in
    List.foldl (\_ ( v, t ) -> up v t |> Tuple.mapSecond Tuple.first) ( valley, terrace ) (List.range 1 (clamp 0 3 late))


{-| 上の池を1日進め、水路を上った分を下の池から減らす
-}
up : World -> World -> ( World, ( World, List Story ) )
up valley terrace =
    let
        came w =
            Maybe.map Waterway.cameSoFar w.waterway |> Maybe.withDefault 0

        ( after, stories ) =
            World.step (World.withBelow (World.crayfishTotals valley).adults terrace)
    in
    ( World.climbedOut (came after - came terrace) valley, ( after, stories ) )


{-| 2つの池を合わせて手入れし始める
-}
join : { valley : World, terrace : World } -> { valley : World, terrace : World }
join { valley, terrace } =
    let
        linked uncounted w =
            { w | shared = Just { brought = valley.brought, elsewhere = 0, uncounted = uncounted } }
        -- 池を移る間に過ぎた日が残っていれば、ここで追いつく
        level ( v, t ) =
            if Calendar.daysBetween t.date v.date > 0 then
                level (behind v t)

            else
                ( v, t )

        ( below, above ) =
            level ( valley, terrace )
    in
    share
        { valley = linked 0 below |> World.assign Here
        , terrace = linked (World.totalCaught above) above |> World.assign Elsewhere
        }


{-| スキル・協力者・ポイントを、2つの池でそろえる
-}
share : { valley : World, terrace : World } -> { valley : World, terrace : World }
share { valley, terrace } =
    let
        counted w =
            World.totalCaught w - (Maybe.map .uncounted w.shared |> Maybe.withDefault 0)

        tell other w =
            { w | shared = Maybe.map (\s -> { s | elsewhere = counted other }) w.shared }

        -- 習得したばかりの池のほうが、スキルが多い
        ( v, t ) =
            if List.length valley.learned >= List.length terrace.learned then
                ( valley, World.follow valley terrace )

            else
                ( World.follow terrace valley, terrace )
    in
    { valley = tell t v, terrace = tell v t }


{-| 3つ目のステージの1日
-}
step : { valley : World, terrace : World } -> ( { valley : World, terrace : World }, { valley : List Story, terrace : List Story } )
step ponds =
    let
        ( valley, below ) =
            World.step ponds.valley

        ( v, ( terrace, above ) ) =
            up valley ponds.terrace
    in
    ( share { valley = v, terrace = terrace }, { valley = below, terrace = above } )


{-| どちらの池も、根絶か回復に届いているか
-}
recovered : { valley : World, terrace : World } -> Bool
recovered { valley, terrace } =
    World.settled valley && World.settled terrace

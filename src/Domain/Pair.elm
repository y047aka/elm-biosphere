module Domain.Pair exposing (Pair, begin, step, apply, settled, posted)

{-| 水路でつながった2つの池を、一緒に手入れする（3つ目のステージ）。

里はずれの小さな池（`upper`）と、下の大きな池（`lower`）。どちらもふつうの `World` で、ここではつながりだけを扱う：

  - 仲間と罠は、合わせた数を2つの池に分ける
  - 捕った数は、水路の分も合わせてポイントになり、スキルは両方の池に効く
  - 大きな池にいる数に合わせて、水路を上ってくる数が変わる。上った分を大きな池から引くことは、省いている
    （実際の大きな池は、ここで描く池より10倍以上広く、上る分は全体のごく一部になる）
  - 水生昆虫は、もう1つの池からも飛んでくる

@docs Pair, begin, step, apply, settled, posted

-}

import Domain.Calendar exposing (Date)
import Domain.Command exposing (Command(..))
import Domain.Management exposing (Refusal)
import Domain.Pond as Pond exposing (Site(..), WaterCell)
import Domain.Skill as Skill
import Domain.Story as Story exposing (Story(..))
import Domain.World as World exposing (World)


type alias Pair =
    { upper : World, lower : World }


{-| 半分ずつに分けたところから始める
-}
begin : Date -> Skill.Kit -> Int -> Pair
begin opening kit seed =
    let
        joined w =
            { w | crew = (\crew -> { crew | volunteers = crew.volunteers + helpers }) w.crew }
    in
    { upper = joined (World.init FringePond opening kit seed)
    , lower = joined (World.init LakePond opening kit (seed + 1))
    }
        |> (\pair -> allot ((pair.upper.crew.volunteers + 1) // 2) pair)


{-| 2つの池の手入れに加わる、地元の人の数（親子教室と合わせて10人。5人ずつに分けて始める）
-}
helpers : Int
helpers =
    5


{-| 里はずれの池に回している人数。残りの人は、下の大きな池にいる
-}
posted : Pair -> Int
posted pair =
    World.workers pair.upper


{-| 里はずれの池に `n` 人を回す。罠は、世話をする人についていく
-}
allot : Int -> Pair -> Pair
allot n pair =
    let
        everyone =
            pair.upper.crew.volunteers

        up =
            clamp 0 everyone n
    in
    { upper = World.allot { here = up, among = everyone, rest = False } pair.upper
    , lower = World.allot { here = everyone - up, among = everyone, rest = True } pair.lower
    }


{-| 2つの池とも、目標に届いているか
-}
settled : Pair -> Bool
settled { upper, lower } =
    World.settled upper && World.settled lower


{-| 捕った数と、いまいる在来種を、たがいに伝える
-}
inform : Pair -> Pair
inform { upper, lower } =
    { upper = { upper | allied = World.totalCaught lower, nearby = Just lower.natives }
    , lower = { lower | allied = World.totalCaught upper, nearby = Just upper.natives }
    }


{-| 1日分。できごとには、どちらの池のことかを添える
-}
step : Pair -> ( Pair, List ( Site, Story ) )
step pair =
    let
        crowd =
            (World.crayfishTotals pair.lower).adults / max 1 pair.lower.initialAdults

        above =
            pair.upper

        ( upper, above_ ) =
            World.step { above | source = min 1 crowd }

        ( lower, below ) =
            World.step pair.lower

        next =
            inform { upper = upper, lower = lower }

        ending =
            EcosystemRecovered FringePond
    in
    if settled next && not (List.member ending upper.told) then
        ( { next | upper = (\w -> { w | told = ending :: w.told }) next.upper }
        , merged above_ below ++ [ ( FringePond, ending ) ]
        )

    else
        ( next, merged above_ below )


{-| 季節の知らせなど、2つの池で同じものは1度だけ伝える。季節のレポートは、里はずれの池の分で両方を兼ねる
-}
merged : List Story -> List Story -> List ( Site, Story )
merged above below =
    let
        own s =
            case s of
                SeasonEnded _ ->
                    False

                _ ->
                    Story.isLocal s || not (List.member s above)
    in
    List.map (Tuple.pair FringePond) above ++ List.map (Tuple.pair LakePond) (List.filter own below)


apply : Command -> Pair -> Result Refusal ( Pair, List ( Site, Story ) )
apply cmd pair =
    let
        both =
            Result.map2
                (\( upper, above ) ( lower, below ) -> ( inform { upper = upper, lower = lower }, merged above below ))
                (World.apply cmd pair.upper)
                (World.apply cmd pair.lower)

        at : WaterCell -> Result Refusal ( Pair, List ( Site, Story ) )
        at c =
            if Pond.siteOf (Pond.cellOf c) == LakePond then
                World.apply cmd pair.lower |> Result.map (\( w, stories ) -> ( { pair | lower = w }, List.map (Tuple.pair LakePond) stories ))

            else
                World.apply cmd pair.upper |> Result.map (\( w, stories ) -> ( { pair | upper = w }, List.map (Tuple.pair FringePond) stories ))
    in
    case cmd of
        Gather _ ->
            -- 捕獲は、仲間と罠に任せる
            Ok ( pair, [] )

        Allot n ->
            Ok ( allot n pair, [] )

        Learn _ ->
            both

        DecideWinter _ ->
            both

        Haul c ->
            -- 捕った数は、2つの池を合わせて数える
            at c |> Result.map (Tuple.mapFirst inform)

        MoveTrap from _ ->
            at from

        MoveFence from _ ->
            at from

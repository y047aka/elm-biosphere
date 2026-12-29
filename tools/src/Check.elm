port module Check exposing (main)

{-| 前に起きた不具合が戻っていないかを確かめる（tools/check.sh）
-}

import Domain.Calendar as Calendar
import Domain.Command exposing (Command(..))
import Domain.Crayfish as Crayfish exposing (Build(..), Class(..), State(..))
import Domain.Natives as Natives exposing (Native(..))
import Domain.Pond as Pond exposing (Site(..), WaterCell)
import Domain.Progress as Progress
import Domain.Skill exposing (Skill(..))
import Domain.Story exposing (Story(..))
import Domain.Walker as Walker
import Domain.Water as Water
import Domain.WaterMap as WaterMap
import Domain.World as World exposing (World)


port results : List { name : String, passed : Bool } -> Cmd msg


main : Program () () ()
main =
    Platform.worker
        { init = \_ -> ( (), results checks )
        , update = \_ m -> ( m, Cmd.none )
        , subscriptions = \_ -> Sub.none
        }


checks : List { name : String, passed : Bool }
checks =
    [ { name = "池干しの水が戻っても、人物が深みに取り残されない"
      , passed = canWalk { deepInDryPond | water = Water.Full }
      }
    , { name = "囲いが人物の上に来ても、動けなくならない"
      , passed = fencedIn
      }
    , { name = "避難ビオトープで、いなくなったミズカマキリが増える"
      , passed = Natives.get WaterScorpion (Tuple.first tubSeason).natives >= 1
      }
    , { name = "もういないミズカマキリの「いなくなった」を知らせない"
      , passed = not (List.member (NativeLost WaterScorpion) (Tuple.second tubSeason))
      }
    , { name = "陸へ逃げたザリガニが残っている間は、根絶としない"
      , passed = World.currentPhase (someAshore 10) /= Progress.Eradicated
      }
    , { name = "陸にも池にも残っていなければ、根絶とする"
      , passed = World.currentPhase (someAshore 0) == Progress.Eradicated
      }
    ]


valley : World
valley =
    World.init ValleyPond Calendar.start { skills = [], points = 0 } 1


{-| 干上がった池の、いちばん深い所に立っている
-}
deepInDryPond : World
deepInDryPond =
    let
        dry =
            { valley | water = Water.Dry 3 }

        deepest =
            Pond.waterCells ValleyPond
                |> List.sortBy (\c -> -(Pond.waterTile c).baseDepth)
                |> List.head
    in
    case deepest of
        Just c ->
            standAt c dry

        Nothing ->
            dry


standAt : WaterCell -> World -> World
standAt c w =
    { w | walker = Maybe.map (\walker -> { walker | at = Walker.position c }) w.walker }


{-| 1日進めたあと、上下左右のどれかへ、となりのマスまで歩けるか
-}
canWalk : World -> Bool
canWalk =
    World.step >> Tuple.first >> leavesCell


leavesCell : World -> Bool
leavesCell w =
    let
        whereabouts =
            .walker >> Maybe.map .at >> Maybe.withDefault ( 0, 0 )

        ( x, y ) =
            whereabouts w

        far way =
            let
                ( tx, ty ) =
                    whereabouts (List.foldl (\_ -> World.walk way 0.05 >> Tuple.first) w (List.range 1 60))
            in
            abs (tx - x) + abs (ty - y) >= 1
    in
    List.any far [ ( 0, 1 ), ( 0, -1 ), ( 1, 0 ), ( -1, 0 ) ]


{-| 囲いのまん中に立っているときに、囲いを1マスずらす
-}
fencedIn : Bool
fencedIn =
    let
        rich =
            { valley | brought = 100 }
    in
    case World.apply (Learn WeedFence) rich of
        Ok ( w, _ ) ->
            (not (List.isEmpty w.fence))
                && List.all
                    (\c ->
                        -- 囲いのないときに立っていた所に、囲いができた
                        case World.apply (Learn WeedFence) (standAt c rich) of
                            Ok ( fenced, _ ) ->
                                leavesCell fenced

                            Err _ ->
                                False
                    )
                    w.fence

        Err _ ->
            False


{-| ミズカマキリのいない池に避難ビオトープを置いて、繁殖期を1回過ごす
-}
tubSeason : ( World, List Story )
tubSeason =
    List.foldl
        (\_ ( w, stories ) -> World.step w |> Tuple.mapSecond ((++) stories))
        ( { valley | learned = [ RefugeTub ], natives = Natives.set WaterScorpion 0 valley.natives }, [] )
        (List.range 1 115)


{-| 池の中には1匹もいないが、陸に `n` 匹いる
-}
someAshore : Float -> World
someAshore n =
    { valley
        | water = Water.Low 10
        , patches = WaterMap.map (\p -> { p | crayfish = Crayfish.empty }) valley.patches
        , ashore = Crayfish.fromList [ ( Adult Large Active, n ) ]
    }
        |> World.step
        |> Tuple.first

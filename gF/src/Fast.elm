module Fast exposing (worlds)
import Domain.Calendar as Calendar
import Domain.Command exposing (Command(..))
import Domain.Pond as Pond exposing (Site(..))
import Domain.Skill as Skill
import Domain.World as World exposing (World)
import Learner exposing (try)
worlds : () -> ( World, World )
worlds () =
    let
        first n w = if World.eradicated w || n > 900 then w else first (n + 1) (act 10 w |> World.step |> Tuple.first)
        one = first 0 (World.init TerracePond Calendar.start { skills = [], points = 0 } 2)
        second n v = if World.settled v || n > 900 then v else second (n + 1) (act 5 v |> World.step |> Tuple.first |> Learner.winter)
    in
    ( second 0 (World.init ValleyPond (Calendar.nextSpring one.date) (World.kit one) 3), World.leave one )
act : Int -> World -> World
act n w0 =
    let
        w = Learner.learn (List.filter (\s -> Skill.taught w0.site s) (Learner.order "mixed")) w0
        spots = Pond.waterCells w.site |> List.filter (\i -> (Pond.waterTile i).baseDepth < 0.5 && not (World.insideFence i w))
        spot k = List.drop (modBy (max 1 (List.length spots)) (Calendar.daysElapsed w.date * 7 + k * 13)) spots |> List.head |> Maybe.withDefault (Pond.anyWaterCell w.site)
    in
    List.foldl (\k -> try (Gather (spot k))) w (List.range 0 (n - 1))

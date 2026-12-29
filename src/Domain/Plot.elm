module Domain.Plot exposing
    ( plots
    )

{-| 水草の囲いを置ける、浅場の区画。池ごとに決まっている
-}

import Domain.Pond as Pond exposing (Site, WaterCell)
import Domain.Restoring as Restoring


{-| 囲いができる所：左上のマスの座標と、中のマス（すべて浅場）
-}
type alias Plot =
    { x : Int, y : Int, cells : List WaterCell }


plots : Site -> List Plot
plots site =
    case site of
        Pond.ValleyPond ->
            valleyPlots

        Pond.TerracePond ->
            terracePlots

        Pond.FringePond ->
            fringePlots

        Pond.LakePond ->
            lakePlots


valleyPlots : List Plot
valleyPlots =
    surveyPlots Pond.ValleyPond


terracePlots : List Plot
terracePlots =
    surveyPlots Pond.TerracePond


fringePlots : List Plot
fringePlots =
    surveyPlots Pond.FringePond


lakePlots : List Plot
lakePlots =
    surveyPlots Pond.LakePond


surveyPlots : Site -> List Plot
surveyPlots site =
    let
        across y =
            List.range 0 (Pond.cols - Restoring.plotWidth) |> List.filterMap (\x -> plot x y)

        plot x y =
            let
                cells =
                    List.range y (y + Restoring.plotHeight - 1)
                        |> List.concatMap (\cy -> List.range x (x + Restoring.plotWidth - 1) |> List.filterMap (\cx -> Pond.cellAt site cx cy |> Maybe.andThen Pond.water))
            in
            if List.length cells == Restoring.plotWidth * Restoring.plotHeight && List.all (\c -> (Pond.waterTile c).baseDepth < Restoring.plotDepth) cells then
                Just { x = x, y = y, cells = cells }

            else
                Nothing
    in
    List.concatMap across (List.range 0 (Pond.rows - Restoring.plotHeight))

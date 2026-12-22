module View.Scene.Palette exposing (Look, Paint(..), column, hash, load)

{-| 立体の池の色。

色は季節ごとに2枚の画像（SVGから作るテクスチャ）で持つ。

  - 小物用：`Paint` ごとに縦の帯を1本ずつ並べたもの。帯の下が影の側、上が日なたの側の色。
    季節が変わっても形はそのままで、この画像だけを差し替える。
  - 地面用：池と周りの草地・道・田んぼを上から描いたもの（`View.Scene.Ground` が絵を作る）。

-}

import Color exposing (Color)
import Domain.Calendar exposing (Season(..))
import Scene3d.Material as Material
import Task exposing (Task)
import WebGL.Texture


type Paint
    = Leaf
    | LeafWarm
    | Pine
    | Blossom
    | Bark
    | Blade
    | Reed
    | ReedHead
    | Stone
    | Wood
    | WoodDark
    | Thatch
    | Wall
    | Skin
    | Straw
    | ShirtBlue
    | ShirtYellow
    | ShirtGreen
    | ShirtPink
    | Wader
    | Black
    | White
    | Red
    | RedDark
    | RedPale
    | Funa
    | Medaka
    | Carp
    | Loach
    | Dragonfly
    | Beetle
    | Shell
    | Cage
    | Metal
    | MetalDark
    | Buoy
    | BuoyFaded
    | Weed
    | Pad
    | PadFlower
    | RoadsideFlower
    | Mud


paints : List Paint
paints =
    [ Leaf, LeafWarm, Pine, Blossom, Bark, Blade, Reed, ReedHead, Stone, Wood, WoodDark, Thatch, Wall, Skin, Straw, ShirtBlue, ShirtYellow, ShirtGreen, ShirtPink, Wader, Black, White, Red, RedDark, RedPale, Funa, Medaka, Carp, Loach, Dragonfly, Beetle, Shell, Cage, Metal, MetalDark, Buoy, BuoyFaded, Weed, Pad, PadFlower, RoadsideFlower, Mud ]


columns : Int
columns =
    64


{-| 帯の中央の横位置（テクスチャ座標 0〜1）
-}
column : Paint -> Float
column paint =
    let
        find i rest =
            case rest of
                first :: more ->
                    if first == paint then
                        i

                    else
                        find (i + 1) more

                [] ->
                    0
    in
    (toFloat (find 0 paints) + 0.5) / toFloat columns


{-| 帯の下（影の側）と上（日なたの側）の色
-}
shades : Season -> Paint -> ( String, String )
shades season paint =
    let
        bySeason spring summer autumn winter =
            case season of
                Spring ->
                    spring

                Summer ->
                    summer

                Autumn ->
                    autumn

                Winter ->
                    winter
    in
    case paint of
        Leaf ->
            bySeason ( "#4f8f3a", "#a9d45c" ) ( "#2c6e33", "#79b848" ) ( "#a3521f", "#f0a63a" ) ( "#6a5f4c", "#b9ab90" )

        LeafWarm ->
            bySeason ( "#5f9a3e", "#c2dd6a" ) ( "#3a7a35", "#93c653" ) ( "#96301f", "#e8683a" ) ( "#74664f", "#cbbda3" )

        Pine ->
            bySeason ( "#24573a", "#5d9a55" ) ( "#1f4f36", "#4f8f50" ) ( "#24533a", "#5b8c4f" ) ( "#2b5244", "#a9c2b4" )

        Blossom ->
            bySeason ( "#dc8fa8", "#fde3ea" ) ( "#35763a", "#86c052" ) ( "#b4552a", "#f3b04a" ) ( "#6f6153", "#c4b6a4" )

        Bark ->
            ( "#4a3324", "#8a6545" )

        Blade ->
            bySeason ( "#4c8a35", "#a8d65f" ) ( "#3b7f35", "#8cc850" ) ( "#8c7a35", "#d9c062" ) ( "#8a7d55", "#cfc198" )

        Reed ->
            bySeason ( "#5e8f3f", "#b5d46a" ) ( "#3f7f3a", "#93c255" ) ( "#8f7a3a", "#e0c36c" ) ( "#8f7f58", "#d8c79a" )

        ReedHead ->
            ( "#5b3a1f", "#8f6135" )

        Stone ->
            ( "#6f6f68", "#c4c2b4" )

        Wood ->
            ( "#7a5534", "#c49a66" )

        WoodDark ->
            ( "#4b3423", "#7d5a3c" )

        Thatch ->
            bySeason ( "#8a6b38", "#d9ba74" ) ( "#8a6b38", "#d9ba74" ) ( "#8a6b38", "#d9ba74" ) ( "#8f7a55", "#f1ead9" )

        Wall ->
            ( "#cdbf9f", "#f3ead2" )

        Skin ->
            ( "#d99b72", "#ffd9b3" )

        Straw ->
            ( "#c79a45", "#f9dd8c" )

        ShirtBlue ->
            ( "#2f6aa8", "#6fb0ea" )

        ShirtYellow ->
            ( "#cf9320", "#ffd25a" )

        ShirtGreen ->
            ( "#2f8a5a", "#79cf96" )

        ShirtPink ->
            ( "#c4567a", "#ff9fb8" )

        Wader ->
            ( "#2f3d38", "#5f7568" )

        Black ->
            ( "#17130f", "#3a322b" )

        White ->
            ( "#cfd6da", "#ffffff" )

        Red ->
            ( "#8f1414", "#ff4a30" )

        RedDark ->
            ( "#5d0c0f", "#b81f1c" )

        RedPale ->
            ( "#b5573c", "#ff9a78" )

        Funa ->
            ( "#4f5f45", "#a9b78c" )

        Medaka ->
            ( "#8fa9b5", "#f2fbff" )

        Carp ->
            ( "#b0531c", "#ffab4e" )

        Loach ->
            ( "#5f452c", "#b08c5e" )

        Dragonfly ->
            ( "#2f7f8f", "#7fe0d8" )

        Beetle ->
            ( "#23281a", "#6d7a3f" )

        Shell ->
            ( "#4b3a28", "#a8875a" )

        Cage ->
            ( "#a87414", "#ffd560" )

        Metal ->
            ( "#8b989f", "#f4f8fa" )

        MetalDark ->
            ( "#22303a", "#5d707c" )

        Buoy ->
            ( "#d9451f", "#ff8d5c" )

        BuoyFaded ->
            ( "#b9aaa0", "#f1e8e0" )

        Weed ->
            ( "#1f5f35", "#77c255" )

        Pad ->
            bySeason ( "#3f8f45", "#8ed066" ) ( "#2f8443", "#7cc95c" ) ( "#7a7a35", "#c9b053" ) ( "#6f6a45", "#a99b68" )

        PadFlower ->
            ( "#f2a7c3", "#fffafc" )

        RoadsideFlower ->
            bySeason ( "#e6b800", "#fff06a" ) ( "#6d86e0", "#c5d3ff" ) ( "#b3121f", "#ff4a3d" ) ( "#8a7d55", "#cfc198" )

        Mud ->
            ( "#2a1a10", "#7a5638" )


propImage : Season -> String
propImage season =
    let
        strip i paint =
            let
                ( low, high ) =
                    shades season paint

                id =
                    "p" ++ String.fromInt i
            in
            "<linearGradient id='"
                ++ id
                ++ "' x1='0' y1='1' x2='0' y2='0'><stop offset='0' stop-color='"
                ++ low
                ++ "'/><stop offset='1' stop-color='"
                ++ high
                ++ "'/></linearGradient><rect x='"
                ++ String.fromInt (i * 8)
                ++ "' y='0' width='8' height='64' fill='url(#"
                ++ id
                ++ ")'/>"
    in
    "<svg xmlns='http://www.w3.org/2000/svg' width='512' height='64'>"
        ++ String.concat (List.indexedMap strip paints)
        ++ "</svg>"


{-| ある季節の見た目：小物と地面のテクスチャ
-}
type alias Look =
    { props : Material.Texture Color
    , ground : Material.Texture Color
    }


{-| 季節の見た目を読み込む。引数は地面の絵（SVG）
-}
load : String -> Season -> Task WebGL.Texture.Error Look
load groundImage season =
    let
        options =
            { magnify = WebGL.Texture.linear
            , minify = WebGL.Texture.linearMipmapLinear
            , horizontalWrap = WebGL.Texture.clampToEdge
            , verticalWrap = WebGL.Texture.clampToEdge
            , flipY = True
            }

        uri svg =
            "data:image/svg+xml," ++ String.replace "#" "%23" (String.replace "%" "%25" svg)
    in
    Task.map2 Look
        (Material.loadWith { options | minify = WebGL.Texture.linear } (uri (propImage season)))
        (Material.loadWith options (uri groundImage))


{-| 0〜1の擬似乱数（置き場所の揺らぎ用）
-}
hash : Int -> Float
hash n =
    let
        x =
            sin (toFloat n * 12.9898 + 78.233) * 43758.5453
    in
    x - toFloat (floor x)

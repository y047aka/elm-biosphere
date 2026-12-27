module Domain.Activity exposing (Activity, forSeason, closing, source)

{-| 2つの池を合わせて手入れする間、季節の変わり目に紹介する、各地の実際の活動。

内容は、農林水産省「農村地域におけるアメリカザリガニ防除の手引」（2026年3月）の6.2節・3.3節・3.4節による
（docs/research/07-recovery-cases.md「地域の活動の事例」）。手引きが書かれた時点の話で、いまも続いているかは確かめていない。

@docs Activity, forSeason, closing, source

-}

import Domain.Calendar exposing (Season(..))


type alias Activity =
    { place : String, title : String, body : String }


{-| その季節が始まるときに紹介する活動
-}
forSeason : Season -> Activity
forSeason season =
    case season of
        Spring ->
            { place = "山口県山口市"
            , title = "年に1度の、生きもの観察会"
            , body = "2020年から毎年、夏休みの親子を招いて生きもの観察会を開き、ビオトープの手入れとザリガニの捕獲を参加者みんなで行っています。高齢化が進むなか、地元の企業や大学生にも声をかけ、2025年はスタッフとして5名が加わりました。"
            }

        Summer ->
            { place = "神奈川県厚木市"
            , title = "だれでも加われる、ザリガニ釣り"
            , body = "県の自然環境保全センターでは、6〜9月の土・日・祝日に、訪れた人がザリガニを釣って捕獲に加わる催しを行っています。釣りながら、水辺の生きものへの影響も伝えています。"
            }

        Autumn ->
            { place = "愛知県安城市"
            , title = "集まる場所をねらう"
            , body = "約600mの用排水路で、2024年度に48〜54個のかご網を置いて捕獲を試しました。間隔をそろえるのではなく、集水ますや陰になった所など、ザリガニの集まる場所にまとめて置いています。"
            }

        Winter ->
            { place = "宮城県大崎市"
            , title = "子どもたちが、魚の里親になる"
            , body = "NPOと農家、住民、学校が力を合わせ、ザリガニなどの捕獲と、絶滅のおそれがある魚シナイモツゴの保護を長年続けています。学校や企業が里親になって稚魚を育て、ため池に放しています。"
            }


{-| 終わりに紹介する活動
-}
closing : Activity
closing =
    { place = "岩手県奥州市"
    , title = "池を、地域の財産として守る"
    , body = "まず、ため池の成り立ちと生きもの、ザリガニの被害をまとめた冊子を、集落の農家49戸すべてに配りました。翌年の夏の捕獲活動には20名、公民館での講座には30名が集まりました。"
    }


source : String
source =
    "農林水産省「農村地域におけるアメリカザリガニ防除の手引」（2026年3月）より。手引きが書かれた時点の内容です。"

module Domain.Command exposing (Command(..))

{-| プレイヤーの操作。マスを指す操作は池の中のマス（`WaterCell`）しか受け取らない。
陸をクリックしたときの扱いは画面の側で決める
-}

import Domain.Pond exposing (WaterCell)
import Domain.Shop exposing (Goods)
import Domain.Skill exposing (Skill)


type Command
    = Gather WaterCell -- 探る道具で捕る（シャベルがあれば巣穴も掘る）
    | Learn Skill -- スキルポイントで習得する
    | Buy Goods -- 応援で品物を買う
    | LayFence WaterCell -- 応援で囲いを買い、そのマスを含む浅場の2×2マスを囲って苗を植える
    | MoveFence WaterCell WaterCell -- 囲い（の中のマス）を、別のマスを含む2×2マスへ動かす
    | MoveTrap WaterCell WaterCell -- 罠を別のマスへ動かす
    | ReleaseCarp -- コイを3匹放す（画面からは棚の品物で）
    | DecideKaibori Bool -- 10月の節目で、この冬に池干しをするか決める

module Domain.Command exposing (Command(..))

{-| プレイヤーの操作。マスを指す操作は池の中のマス（`WaterCell`）しか受け取らない。
陸をクリックしたときの扱いは画面の側で決める
-}

import Domain.Pond exposing (WaterCell)
import Domain.Shop exposing (Goods, Plot)


type Command
    = Gather WaterCell -- 探る道具で捕る（シャベルがあれば巣穴も掘る）
    | Buy Goods -- 応援で品物を買う
    | Lay Plot WaterCell -- 応援で囲い・水草を買い、そのマスを含む浅場の2×2マスに使う
    | MoveFence WaterCell WaterCell -- 囲い（の中のマス）を、別のマスを含む2×2マスへ動かす
    | PlaceTrap WaterCell -- 手元の罠を置く（連続捕獲装置があればそちらを先に）
    | PlaceSpare -- 手元の罠を、岸辺の空いている所に置く
    | HaulTrap WaterCell -- 引き上げて中身を回収し、餌を入れ替える
    | RemoveTrap WaterCell -- 中身を回収して撤去する
    | MoveTrap WaterCell WaterCell -- 罠を別のマスへ動かす（中身と餌はそのまま）
    | ReleaseCarp -- コイを3匹放す（画面からは棚の品物で）
    | DecideKaibori Bool -- 10月の節目で、この冬に池干しをするか決める

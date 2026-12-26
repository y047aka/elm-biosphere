module Domain.Command exposing (Command(..))

{-| プレイヤーの操作。マスを指す操作は池の中のマス（`WaterCell`）しか受け取らない。
陸をクリックしたときの扱いは画面の側で決める
-}

import Domain.Pond exposing (WaterCell)
import Domain.Skill exposing (Skill)
import Domain.Waterway exposing (Post)


type Command
    = Gather WaterCell -- 探る道具で捕る（シャベルがあれば巣穴も掘る）
    | Learn Skill -- スキルポイントで習得する
    | MoveFence WaterCell WaterCell -- 囲いを、つかんだマスが別のマスに来るように動かす
    | MoveTrap WaterCell WaterCell -- 罠を別のマスへ動かす
    | DecideKaibori Bool -- 10月の節目で、この冬に池干しをするか決める
    | Send Post -- 里の池：仲間を1人、その持ち場へ送る

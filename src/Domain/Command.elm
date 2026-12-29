module Domain.Command exposing (Command(..))

{-| プレイヤーの操作。マスを指す操作は池の中のマス（`WaterCell`）しか受け取らない。
陸をクリックしたときの扱いは画面の側で決める
-}

import Domain.Pond exposing (WaterCell)
import Domain.Skill exposing (Skill)
import Domain.Water exposing (Winter)


type Command
    = Gather WaterCell -- 探る道具で捕る（シャベルがあれば巣穴も掘る）
    | SendTo WaterCell -- 自分の人物の行き先を決める（1つの池だけを手入れするとき）
    | Haul WaterCell -- 罠の中身を回収する
    | Allot Int -- 2つの池に、仲間と罠を分ける（里はずれの池に回す人数）
    | Learn Skill -- スキルポイントで習得する
    | MoveFence WaterCell WaterCell -- 囲いを、つかんだマスが別のマスに来るように動かす
    | MoveTrap WaterCell WaterCell -- 罠を別のマスへ動かす
    | DecideWinter Winter -- 10月の節目で、この冬の水位をどうするか決める

# 🎯 TARGET BLITZ

的を狙って撃つ、シンプルなシューティングゲームです。

## バージョン

| ファイル | 説明 |
|---|---|
| `03_target_blitz_colab.py` | テキスト版（Google Colab・ターミナル対応） |
| `02_target_blitz_pygame.py` | Pygame版（PC用GUIアプリ） |

## 遊び方（テキスト版）

**Google Colab の場合：**
1. [Google Colab](https://colab.research.google.com) を開く
2. `03_target_blitz_colab.py` の内容をセルに貼り付ける
3. セルを実行（Shift + Enter）

**ターミナルの場合：**
```bash
python 03_target_blitz_colab.py
```

## ルール

- 的が `左` / `中央` / `右` のどこかに出現する
- 正しい位置を入力して撃て！
- 素早く答えるほどボーナス点
- 3コンボ以上でボーナス、5コンボ以上でスコア2倍！
- 全10ラウンド

## ランク

| スコア | ランク |
|---|---|
| 400以上 | S - 伝説のスナイパー |
| 300以上 | A - エース級 |
| 200以上 | B - なかなかいい |
| 100以上 | C - まだまだこれから |
| 100未満 | D - 初心者 |

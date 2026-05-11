# ==========================================
# TARGET BLITZ テキスト版（Google Colab対応）
# ==========================================
# Google Colabのセルにこのコードを貼り付けて実行してください
# ==========================================

import random   # ランダムな数を作る
import time     # 時間を計る

# ==========================================
# ゲームの設定
# ==========================================
GAME_ROUNDS = 10       # 全部で何ラウンドあるか
POSITIONS = ["左", "中央", "右"]  # 的が出る場所

# ==========================================
# ゲームで使う変数（データを入れる箱）
# ==========================================
score = 0           # スコア
combo = 0           # 連続命中（コンボ）
best_combo = 0      # 最大コンボ
hits = 0            # 命中した回数
misses = 0          # 外した回数

# ==========================================
# タイトル画面
# ==========================================
print("=" * 40)
print("    🎯 TARGET BLITZ テキスト版 🎯")
print("=" * 40)
print()
print("  ルール：")
print("  ・的が [左] [中央] [右] のどこかに出る")
print("  ・正しい位置を入力して撃て！")
print("  ・素早く答えるほどボーナス点！")
print("  ・3コンボ以上でボーナス！")
print("  ・5コンボ以上でスコア2倍！")
print()
print(f"  全{GAME_ROUNDS}ラウンド。ハイスコアを目指せ！")
print("=" * 40)
print()
input("Enter を押してスタート！ 》 ")
print()

# ==========================================
# メインのゲームループ
# ==========================================
for round_num in range(GAME_ROUNDS):

    print(f"--- ラウンド {round_num + 1}/{GAME_ROUNDS} ---")

    num_targets = random.choice([1, 1, 1, 2])
    target_positions = random.sample(POSITIONS, num_targets)

    is_red = random.random() < 0.3

    if is_red:
        target_type = "🔴"
        base_points = 30
        print(f"\n  ⚠️ 赤い的が出現！（{base_points}点）")
    else:
        target_type = "🟡"
        base_points = 10
        print(f"\n  的が出現！（{base_points}点）")

    display = ""
    for pos in POSITIONS:
        if pos in target_positions:
            display += f" [{target_type}{pos}] "
        else:
            display += f" [　　] "
    print(f"\n  {display}\n")

    start_time = time.time()

    if num_targets == 1:
        answer = input("  どこを撃つ？（左/中央/右）》 ")
    else:
        print("  ※ 的が2個！スペースで区切って入力（例: 左 右）")
        answer = input("  どこを撃つ？ 》 ")

    elapsed = time.time() - start_time

    player_shots = answer.strip().split()

    hit_count = 0
    for shot in player_shots:
        if shot in target_positions:
            hit_count += 1

    all_hit = (hit_count == num_targets) and (len(player_shots) == num_targets)

    if all_hit:
        hits += 1
        combo += 1

        if combo >= 5:
            combo_bonus = 2
        elif combo >= 3:
            combo_bonus = 1.5
        else:
            combo_bonus = 1

        if elapsed < 1.0:
            speed_bonus = 20
            speed_msg = "⚡ 超速い！"
        elif elapsed < 2.0:
            speed_bonus = 10
            speed_msg = "💨 速い！"
        elif elapsed < 3.0:
            speed_bonus = 5
            speed_msg = "👍 まあまあ！"
        else:
            speed_bonus = 0
            speed_msg = ""

        round_score = int((base_points * num_targets + speed_bonus) * combo_bonus)
        score += round_score

        if combo > best_combo:
            best_combo = combo

        print(f"\n  🎯 命中！ +{round_score}点！", end="")
        if speed_msg:
            print(f" {speed_msg}（{elapsed:.1f}秒）", end="")
        if combo >= 3:
            print(f" 🔥{combo}コンボ！（x{combo_bonus}）", end="")
        elif combo >= 2:
            print(f" {combo}コンボ！", end="")
        print()

    else:
        misses += 1
        combo = 0

        if hit_count > 0:
            print(f"\n  💥 {hit_count}個だけ命中... 全部当てないとダメ！")
        else:
            print(f"\n  ❌ ミス！ 正解は {', '.join(target_positions)} でした")

    print(f"  📊 スコア: {score}　|　コンボ: {combo}")
    print()

# ==========================================
# 結果画面
# ==========================================
print()
print("=" * 40)
print("         🏆 ゲーム終了！ 🏆")
print("=" * 40)
print()

total_shots = hits + misses
if total_shots > 0:
    accuracy = round(hits / total_shots * 100)
else:
    accuracy = 0

print(f"  スコア　　 : {score}")
print(f"  命中　　　 : {hits}回")
print(f"  ミス　　　 : {misses}回")
print(f"  命中率　　 : {accuracy}%")
print(f"  最大コンボ : {best_combo}")
print()

if score >= 400:
    rank = "S"
    comment = "🌟 伝説のスナイパー！完璧！"
elif score >= 300:
    rank = "A"
    comment = "🎯 エース級！すごい腕前！"
elif score >= 200:
    rank = "B"
    comment = "👍 なかなかいい！練習あるのみ！"
elif score >= 100:
    rank = "C"
    comment = "💪 まだまだこれから！頑張れ！"
else:
    rank = "D"
    comment = "🔰 初心者！もう一回やってみよう！"

print(f"  ランク: {rank}")
print(f"  {comment}")
print()
print("=" * 40)
print()
print("もう一度遊ぶには、このセルを再実行してね！")
print("（Shift + Enter または ▶ ボタン）")
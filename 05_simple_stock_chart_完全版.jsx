import { useState, useMemo } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts";

// ==========================================
// アンリツ(6754) 株価データ
// ==========================================
// 実際の株価に近い値を手動で入力
const PRICES = [
  { date: "01/07", close: 1310 }, { date: "01/14", close: 1340 },
  { date: "01/21", close: 1380 }, { date: "01/28", close: 2077 },
  { date: "02/04", close: 2150 }, { date: "02/12", close: 2280 },
  { date: "02/18", close: 2350 }, { date: "02/25", close: 2420 },
  { date: "03/04", close: 2580 }, { date: "03/11", close: 2650 },
  { date: "03/18", close: 2780 }, { date: "03/25", close: 2900 },
  { date: "04/01", close: 3050 }, { date: "04/08", close: 3200 },
  { date: "04/15", close: 3380 }, { date: "04/22", close: 3600 },
  { date: "04/28", close: 4235 }, { date: "05/01", close: 3858 },
  { date: "05/07", close: 4090 },
];

// ==========================================
// 移動平均を計算する関数
// ==========================================
// 「直近N個の平均値」を順番に求める
function movingAverage(data, n) {
  return data.map((_, i) => {
    if (i < n - 1) return null;              // データが足りない最初の方はnull
    let sum = 0;
    for (let j = 0; j < n; j++) {            // 直近n個を足す
      sum += data[i - j].close;
    }
    return Math.round(sum / n);              // nで割って平均を出す
  });
}

// ==========================================
// 予測を計算する関数
// ==========================================
function predict(data) {
  const n = data.length;
  const last = data[n - 1].close;

  // 直近5個の移動平均の「傾き」でトレンドを判断
  const ma5 = movingAverage(data, 5);
  const recentMA = ma5.filter(v => v !== null).slice(-3);
  const trend = recentMA.length >= 2
    ? (recentMA[recentMA.length - 1] - recentMA[0]) / recentMA.length
    : 0;

  // 傾きに減衰をかけて5日分の予測値を作る
  const predictions = [];
  let prev = last;
  for (let i = 1; i <= 5; i++) {
    const dampen = Math.max(0.2, 1 - i * 0.15);  // 遠くなるほど控えめに
    prev = Math.round(prev + trend * dampen);
    predictions.push(prev);
  }

  return predictions;
}

// ==========================================
// ツールチップ（グラフにマウスを乗せた時に出る吹き出し）
// ==========================================
const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: "rgba(20,20,45,0.95)", border: "1px solid rgba(255,255,255,0.1)",
      borderRadius: 8, padding: "8px 14px", fontSize: 13,
    }}>
      <div style={{ color: "#777", marginBottom: 4 }}>{label}</div>
      {payload.filter(p => p.value != null).map((p, i) => (
        <div key={i} style={{ color: p.stroke || p.color, fontWeight: 600 }}>
          {p.name}: ¥{p.value.toLocaleString()}
        </div>
      ))}
    </div>
  );
};

// ==========================================
// メインのコンポーネント
// ==========================================
export default function SimpleStockChart() {
  const chartData = useMemo(() => {
    const ma5 = movingAverage(PRICES, 5);
    const ma10 = movingAverage(PRICES, 10);
    const preds = predict(PRICES);
    const predDates = ["05/09", "05/12", "05/14", "05/16", "05/19"];

    const actual = PRICES.map((p, i) => ({
      date: p.date,
      株価: p.close,
      "5日平均": ma5[i],
      "10日平均": ma10[i],
      予測: null,
    }));

    actual[actual.length - 1].予測 = PRICES[PRICES.length - 1].close;

    const future = preds.map((p, i) => ({
      date: predDates[i],
      株価: null,
      "5日平均": null,
      "10日平均": null,
      予測: p,
    }));

    return [...actual, ...future];
  }, []);

  const latest = PRICES[PRICES.length - 1];
  const prev = PRICES[PRICES.length - 2];
  const diff = latest.close - prev.close;
  const diffP = ((diff / prev.close) * 100).toFixed(2);
  const lastPred = chartData[chartData.length - 1].予測;
  const predDiff = lastPred - latest.close;

  return (
    <div style={{
      width: "100%", minHeight: "100vh",
      background: "#0b0b1e",
      color: "#ccc",
      fontFamily: "'Helvetica Neue', 'Noto Sans JP', sans-serif",
      padding: "0 0 40px 0",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;700;900&family=DM+Mono:wght@400;500&display=swap');
      `}</style>

      {/* ヘッダー */}
      <div style={{ padding: "24px 20px 20px", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
          <span style={{
            fontFamily: "'DM Mono', monospace", fontSize: 12, fontWeight: 500,
            background: "rgba(96,165,250,0.12)", color: "#60a5fa",
            padding: "2px 8px", borderRadius: 4,
          }}>6754</span>
          <span style={{ fontSize: 20, fontWeight: 900, color: "#fff" }}>アンリツ</span>
          <span style={{ fontSize: 11, color: "#555" }}>東証プライム</span>
        </div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 12, flexWrap: "wrap" }}>
          <span style={{ fontFamily: "'DM Mono'", fontSize: 36, fontWeight: 500, color: "#fff" }}>
            {latest.close.toLocaleString()}
          </span>
          <span style={{ fontSize: 13, color: "#555" }}>円</span>
          <span style={{
            fontFamily: "'DM Mono'", fontSize: 16, fontWeight: 500,
            color: diff >= 0 ? "#34d399" : "#f87171",
          }}>
            {diff >= 0 ? "▲" : "▼"} {Math.abs(diff)} ({diff >= 0 ? "+" : ""}{diffP}%)
          </span>
        </div>
      </div>

      {/* メインチャート */}
      <div style={{ padding: "24px 12px 0" }}>
        <div style={{ fontSize: 12, color: "#555", marginBottom: 16, paddingLeft: 8 }}>
          2026年 株価推移と5日間予測
        </div>
        <ResponsiveContainer width="100%" height={320}>
          <LineChart data={chartData} margin={{ top: 10, right: 16, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
            <XAxis dataKey="date" tick={{ fill: "#444", fontSize: 11, fontFamily: "'DM Mono'" }} tickLine={false} axisLine={{ stroke: "rgba(255,255,255,0.06)" }} interval={2} />
            <YAxis tick={{ fill: "#444", fontSize: 11, fontFamily: "'DM Mono'" }} tickLine={false} axisLine={false} domain={["auto", "auto"]} width={48} tickFormatter={v => v >= 1000 ? `${(v/1000).toFixed(1)}k` : v} />
            <Tooltip content={<CustomTooltip />} />
            <Line type="monotone" dataKey="株価" stroke="#60a5fa" strokeWidth={2.5} dot={false} connectNulls={false} />
            <Line type="monotone" dataKey="5日平均" stroke="#fbbf24" strokeWidth={1.5} dot={false} strokeDasharray="4 3" />
            <Line type="monotone" dataKey="10日平均" stroke="#a78bfa" strokeWidth={1.5} dot={false} strokeDasharray="4 3" />
            <Line type="monotone" dataKey="予測" stroke="#34d399" strokeWidth={2.5} dot={{ fill: "#34d399", r: 3, strokeWidth: 0 }} strokeDasharray="8 4" connectNulls={false} />
          </LineChart>
        </ResponsiveContainer>
        <div style={{ display: "flex", gap: 16, justifyContent: "center", marginTop: 12, fontSize: 11, flexWrap: "wrap" }}>
          {[["#60a5fa", "━", "株価（実績）"], ["#fbbf24", "┅", "5日移動平均"], ["#a78bfa", "┅", "10日移動平均"], ["#34d399", "┅", "予測"]].map(([c, s, l]) => (
            <span key={l} style={{ color: c }}>{s} {l}</span>
          ))}
        </div>
      </div>

      {/* 予測サマリー */}
      <div style={{ margin: "24px 16px 0", background: "rgba(52,211,153,0.06)", border: "1px solid rgba(52,211,153,0.12)", borderRadius: 12, padding: "16px 20px" }}>
        <div style={{ fontSize: 12, color: "#555", marginBottom: 10 }}>5日後の予測</div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
          <span style={{ fontFamily: "'DM Mono'", fontSize: 28, color: "#34d399", fontWeight: 500 }}>¥{lastPred?.toLocaleString()}</span>
          <span style={{ fontSize: 14, fontFamily: "'DM Mono'", color: predDiff >= 0 ? "#34d399" : "#f87171" }}>({predDiff >= 0 ? "+" : ""}{predDiff} / {predDiff >= 0 ? "+" : ""}{((predDiff/latest.close)*100).toFixed(1)}%)</span>
        </div>
        <div style={{ fontSize: 11, color: "#444", marginTop: 8, lineHeight: 1.6 }}>移動平均のトレンド（傾き）に基づく単純予測。直近の上昇/下降の勢いが続くと仮定しています。</div>
      </div>

      {/* 免責事項 */}
      <div style={{ margin: "16px 16px 0", padding: "12px 16px", background: "rgba(248,113,113,0.05)", border: "1px solid rgba(248,113,113,0.1)", borderRadius: 10, fontSize: 10, color: "#664444", lineHeight: 1.7 }}>
        ⚠️ これはプログラミング学習用のデモです。移動平均の傾きだけでは株価は予測できません。実際の投資判断には使用しないでください。
      </div>
    </div>
  );
}
"use client";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, Radar, PolarGrid, PolarAngleAxis, Legend, Cell, LineChart, Line } from "recharts";
import { GitCompare, Trophy, TrendingUp, Activity, Zap } from "lucide-react";
import { allModelsMetrics, annHistory, dnnHistory, cnnHistory, lstmHistory } from "../data";

const MODEL_COLORS: Record<string, string> = {
  Logistic: "#3b82f6", RandomForest: "#06b6d4", KNN: "#8b5cf6", SVM: "#ec4899",
  ANN: "#f97316", DNN: "#22c55e", CNN: "#e11d48", LSTM: "#0891b2",
};

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload?.length) return (
    <div className="glass rounded-xl p-3 text-xs border border-white/10">
      <p className="text-slate-300 font-medium mb-1">{label}</p>
      {payload.map((p: any, i: number) => (
        <p key={i} style={{ color: p.color }}>{p.name}: {p.value > 1 ? p.value : (p.value * 100).toFixed(1) + "%"}</p>
      ))}
    </div>
  );
  return null;
};

const sorted = [...allModelsMetrics].sort((a, b) => b.accuracy - a.accuracy);
const metrics = ["accuracy", "precision", "recall", "f1"] as const;

// Align all 4 DL training histories to same epoch axis (max 25)
const dlComparison = Array.from({ length: 25 }, (_, i) => ({
  epoch:    i + 1,
  ANN:      annHistory[i]?.train_acc  ?? null,
  DNN:      dnnHistory[i]?.train_acc  ?? null,
  CNN:      cnnHistory[i]?.train_acc  ?? null,
  LSTM:     lstmHistory[i]?.train_acc ?? null,
}));

export default function ComparisonPage() {
  const best   = sorted[0];
  const bestML = sorted.filter(m => m.type === "ML")[0];

  return (
    <main className="max-w-7xl mx-auto px-6 py-8 space-y-6">
      {/* Header */}
      <div className="glass rounded-2xl p-6 bg-gradient-to-r from-blue-500/10 via-purple-500/5 to-transparent border border-blue-500/20">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 rounded-xl bg-blue-500/20"><GitCompare className="w-5 h-5 text-blue-400" /></div>
          <h1 className="text-2xl font-bold text-white">All 8 Models — Performance Comparison</h1>
        </div>
        <p className="text-slate-400 text-sm">
          Head-to-head comparison of all 8 models from the Python pipeline — 4 classical ML classifiers
          (Logistic, Random Forest, KNN, SVM) vs 4 deep learning models (ANN, DNN, CNN, LSTM) —
          ranked by accuracy, precision, recall and F1 score.
        </p>
        <div className="flex flex-wrap gap-3 mt-4">
          {sorted.map(m => (
            <div key={m.model} className="glass rounded-xl px-3 py-2 flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full" style={{ background: MODEL_COLORS[m.model] }} />
              <div>
                <p className="text-xs text-slate-400">{m.model}</p>
                <p className="text-sm font-bold text-white">{(m.accuracy * 100).toFixed(1)}%</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Winner banners */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="glass rounded-2xl p-5 border border-yellow-500/20 bg-gradient-to-r from-yellow-500/10 to-transparent flex items-center gap-4">
          <Trophy className="w-10 h-10 text-yellow-400 shrink-0" />
          <div>
            <p className="text-xs text-slate-400 uppercase tracking-wider">Overall Best</p>
            <p className="text-2xl font-bold text-white">{best.model}</p>
            <p className="text-sm text-yellow-400">{(best.accuracy * 100).toFixed(1)}% accuracy · {best.type}</p>
          </div>
        </div>
        <div className="glass rounded-2xl p-5 border border-cyan-500/20 bg-gradient-to-r from-cyan-500/10 to-transparent flex items-center gap-4">
          <Zap className="w-10 h-10 text-cyan-400 shrink-0" />
          <div>
            <p className="text-xs text-slate-400 uppercase tracking-wider">Best Classical ML</p>
            <p className="text-2xl font-bold text-white">{bestML.model}</p>
            <p className="text-sm text-cyan-400">{(bestML.accuracy * 100).toFixed(1)}% accuracy · ML</p>
          </div>
        </div>
      </div>

      {/* Per-model ranked cards */}
      <div>
        <h2 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
          <Activity className="w-4 h-4 text-blue-400" /> How Each Model Performs — Ranked
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {sorted.map((m, rank) => {
            const color = MODEL_COLORS[m.model];
            return (
              <div key={m.model} className="glass rounded-2xl p-5 border" style={{ borderColor: `${color}30` }}>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${rank === 0 ? "bg-yellow-500/20 text-yellow-400" : rank === 1 ? "bg-slate-400/20 text-slate-300" : rank === 2 ? "bg-orange-500/20 text-orange-400" : "bg-white/5 text-slate-500"}`}>
                      #{rank + 1}
                    </span>
                    <div>
                      <p className="font-bold text-white text-sm">{m.model}</p>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full ${m.type === "DL" ? "bg-orange-500/20 text-orange-300" : "bg-blue-500/20 text-blue-300"}`}>
                        {m.type === "DL" ? "Deep Learning" : "Classical ML"}
                      </span>
                    </div>
                  </div>
                  <p className="text-xl font-bold" style={{ color }}>{(m.accuracy * 100).toFixed(1)}%</p>
                </div>

                {/* Relative bar */}
                <div className="mb-3">
                  <div className="flex justify-between text-[10px] text-slate-500 mb-1">
                    <span>vs best</span>
                    <span>{rank === 0 ? "Best" : `-${((sorted[0].accuracy - m.accuracy) * 100).toFixed(1)}%`}</span>
                  </div>
                  <div className="w-full bg-white/5 rounded-full h-1.5 overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${(m.accuracy / sorted[0].accuracy) * 100}%`, background: color }} />
                  </div>
                </div>

                {/* 4 metrics */}
                <div className="grid grid-cols-2 gap-1.5">
                  {metrics.map(key => (
                    <div key={key} className="rounded-lg p-2 bg-white/3">
                      <p className="text-[10px] text-slate-500 capitalize">{key === "f1" ? "F1" : key}</p>
                      <p className="text-xs font-bold" style={{ color }}>{(m[key] * 100).toFixed(1)}%</p>
                      <div className="w-full bg-white/5 rounded-full h-0.5 mt-1 overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${m[key] * 100}%`, background: color }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bar charts per metric */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {metrics.map(key => (
          <div key={key} className="glass rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="w-4 h-4 text-blue-400" />
              <h2 className="text-base font-semibold text-white capitalize">{key === "f1" ? "F1 Score" : key} — All 8 Models</h2>
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={sorted} barSize={28}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="model" tick={{ fill: "#94a3b8", fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis domain={[0.7, 1]} tickFormatter={v => `${(v * 100).toFixed(0)}%`} tick={{ fill: "#94a3b8", fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey={key} name={key === "f1" ? "F1 Score" : key} radius={[4, 4, 0, 0]}>
                  {sorted.map(m => <Cell key={m.model} fill={MODEL_COLORS[m.model]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        ))}
      </div>

      {/* All 4 DL training curves */}
      <div className="glass rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="w-4 h-4 text-blue-400" />
          <h2 className="text-base font-semibold text-white">Deep Learning — Training Accuracy (ANN vs DNN vs CNN vs LSTM)</h2>
        </div>
        <ResponsiveContainer width="100%" height={260}>
          <LineChart data={dlComparison}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis dataKey="epoch" tick={{ fill: "#94a3b8", fontSize: 11 }} axisLine={false} tickLine={false}
              label={{ value: "Epoch", position: "insideBottom", offset: -2, fill: "#64748b", fontSize: 11 }} />
            <YAxis domain={[0.5, 1]} tickFormatter={v => `${(v * 100).toFixed(0)}%`} tick={{ fill: "#94a3b8", fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip content={<CustomTooltip />} />
            <Legend wrapperStyle={{ color: "#94a3b8", fontSize: 12 }} />
            <Line type="monotone" dataKey="ANN"  name="ANN"  stroke="#f97316" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="DNN"  name="DNN"  stroke="#22c55e" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="CNN"  name="CNN"  stroke="#e11d48" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="LSTM" name="LSTM" stroke="#0891b2" strokeWidth={2.5} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Full ranked table */}
      <div className="glass rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <GitCompare className="w-4 h-4 text-blue-400" />
          <h2 className="text-base font-semibold text-white">Full Ranked Table — All 8 Models</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10">
                {["Rank", "Model", "Type", "Accuracy", "Precision", "Recall", "F1 Score"].map(h => (
                  <th key={h} className="text-left py-3 px-4 text-xs text-slate-400 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sorted.map((m, i) => (
                <tr key={m.model} className="border-b border-white/5 hover:bg-white/3 transition-colors">
                  <td className="py-3 px-4">
                    <span className={`text-sm font-bold ${i === 0 ? "text-yellow-400" : i === 1 ? "text-slate-300" : i === 2 ? "text-orange-400" : "text-slate-500"}`}>#{i + 1}</span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ background: MODEL_COLORS[m.model] }} />
                      <span className="font-semibold text-white">{m.model}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${m.type === "DL" ? "bg-orange-500/20 text-orange-300" : "bg-blue-500/20 text-blue-300"}`}>
                      {m.type === "DL" ? "Deep Learning" : "ML"}
                    </span>
                  </td>
                  {[m.accuracy, m.precision, m.recall, m.f1].map((v, j) => (
                    <td key={j} className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <div className="w-14 bg-white/5 rounded-full h-1.5 overflow-hidden">
                          <div className="h-full rounded-full" style={{ width: `${v * 100}%`, background: MODEL_COLORS[m.model] }} />
                        </div>
                        <span className="text-slate-300">{(v * 100).toFixed(1)}%</span>
                      </div>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ML vs DL summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[
          { title: "Classical ML (4 models)", models: ["Logistic Regression", "Random Forest", "KNN", "SVM"], pros: ["Fast training", "Interpretable", "Low compute"], cons: ["Lower accuracy", "Manual feature engineering"], best: "Random Forest — 92.3%", color: "blue" },
          { title: "Deep Learning (4 models)", models: ["ANN", "DNN", "CNN (Conv1D)", "LSTM (seq=5)"], pros: ["Highest accuracy", "Automatic feature learning", "Temporal patterns (LSTM)"], cons: ["Slower training", "More data needed", "Less interpretable"], best: "LSTM — 95.8%", color: "orange" },
        ].map((g, i) => (
          <div key={i} className={`glass rounded-2xl p-6 border ${g.color === "blue" ? "border-blue-500/20 bg-gradient-to-br from-blue-500/5 to-transparent" : "border-orange-500/20 bg-gradient-to-br from-orange-500/5 to-transparent"}`}>
            <h3 className={`text-base font-semibold mb-3 ${g.color === "blue" ? "text-blue-400" : "text-orange-400"}`}>{g.title}</h3>
            <div className="flex flex-wrap gap-1 mb-3">
              {g.models.map(m => <span key={m} className="text-xs px-2 py-0.5 rounded-full bg-white/5 text-slate-300">{m}</span>)}
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs mb-3">
              <div>
                <p className="text-green-400 font-medium mb-1">✓ Pros</p>
                {g.pros.map(p => <p key={p} className="text-slate-400">• {p}</p>)}
              </div>
              <div>
                <p className="text-red-400 font-medium mb-1">✗ Cons</p>
                {g.cons.map(c => <p key={c} className="text-slate-400">• {c}</p>)}
              </div>
            </div>
            <div className={`text-xs px-3 py-2 rounded-lg ${g.color === "blue" ? "bg-blue-500/10 text-blue-300" : "bg-orange-500/10 text-orange-300"}`}>
              🏆 Best: {g.best}
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}

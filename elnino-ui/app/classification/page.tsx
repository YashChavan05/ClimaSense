"use client";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, Cell,
} from "recharts";
import { BarChart2, Zap, Clock, CheckCircle, XCircle } from "lucide-react";
import { perModelDetails, featureImportance } from "../data";

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload?.length) {
    return (
      <div className="glass rounded-xl p-3 text-xs border border-white/10">
        <p className="text-slate-300 font-medium mb-1">{label}</p>
        {payload.map((p: any, i: number) => (
          <p key={i} style={{ color: p.color }}>{p.name}: {p.value > 1 ? p.value : (p.value * 100).toFixed(1) + "%"}</p>
        ))}
      </div>
    );
  }
  return null;
};

function GaugeBar({ value, color }: { value: number; color: string }) {
  return (
    <div className="w-full bg-white/5 rounded-full h-2 overflow-hidden">
      <div className="h-full rounded-full transition-all" style={{ width: `${value * 100}%`, background: color }} />
    </div>
  );
}

function ConfusionMatrix({ matrix, color }: { matrix: number[][]; color: string }) {
  const labels = ["El Niño", "La Niña", "Neutral"];
  const max = Math.max(...matrix.flat());
  return (
    <div>
      <div className="flex gap-1 mb-1 ml-16">
        {labels.map(l => <div key={l} className="flex-1 text-center text-[10px] text-slate-500">{l}</div>)}
      </div>
      {matrix.map((row, i) => (
        <div key={i} className="flex gap-1 mb-1 items-center">
          <div className="w-16 text-[10px] text-slate-500 text-right pr-2">{labels[i]}</div>
          {row.map((val, j) => (
            <div
              key={j}
              className="flex-1 h-10 rounded-md flex items-center justify-center text-xs font-bold"
              style={{
                background: i === j ? `${color}${Math.round(0.15 + (val / max) * 0.55 * 255).toString(16).padStart(2,"0")}` : `rgba(239,68,68,${(val / max) * 0.45})`,
                color: i === j ? color : "#fca5a5",
              }}
            >
              {val}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

export default function ClassificationPage() {
  return (
    <main className="max-w-7xl mx-auto px-6 py-8 space-y-6">
      {/* Header */}
      <div className="glass rounded-2xl p-6 bg-gradient-to-r from-blue-500/10 to-transparent border border-blue-500/20">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 rounded-xl bg-blue-500/20">
            <BarChart2 className="w-5 h-5 text-blue-400" />
          </div>
          <h1 className="text-2xl font-bold text-white">Classification Models</h1>
        </div>
        <p className="text-slate-400 text-sm">
          Four classical ML classifiers trained on 6 features. Each section below shows how that specific algorithm performs — accuracy, per-class metrics, confusion matrix and training details.
        </p>
      </div>

      {/* Per-Algorithm Cards */}
      {perModelDetails.map((m) => (
        <div key={m.key} className="glass rounded-2xl p-6 border" style={{ borderColor: `${m.color}30` }}>
          {/* Model Header */}
          <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
            <div className="flex items-center gap-3">
              <div className="w-3 h-10 rounded-full" style={{ background: m.color }} />
              <div>
                <h2 className="text-xl font-bold text-white">{m.model}</h2>
                <p className="text-xs text-slate-400 font-mono mt-0.5">{m.params}</p>
              </div>
            </div>
            <div className="flex gap-3 flex-wrap">
              {[
                { label: "Accuracy",  value: m.accuracy },
                { label: "Precision", value: m.precision },
                { label: "Recall",    value: m.recall },
                { label: "F1 Score",  value: m.f1 },
              ].map(({ label, value }) => (
                <div key={label} className="text-center glass rounded-xl px-4 py-2">
                  <p className="text-[10px] text-slate-400 uppercase tracking-wider">{label}</p>
                  <p className="text-lg font-bold" style={{ color: m.color }}>{(value * 100).toFixed(1)}%</p>
                </div>
              ))}
              <div className="text-center glass rounded-xl px-4 py-2 flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                <div>
                  <p className="text-[10px] text-slate-400">Train Time</p>
                  <p className="text-lg font-bold text-slate-200">{m.trainTime}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* Metric Bars */}
            <div className="space-y-3">
              <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Overall Metrics</h3>
              {[
                { label: "Accuracy",  value: m.accuracy },
                { label: "Precision", value: m.precision },
                { label: "Recall",    value: m.recall },
                { label: "F1 Score",  value: m.f1 },
              ].map(({ label, value }) => (
                <div key={label}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-400">{label}</span>
                    <span className="font-semibold" style={{ color: m.color }}>{(value * 100).toFixed(1)}%</span>
                  </div>
                  <GaugeBar value={value} color={m.color} />
                </div>
              ))}

              {/* Strength / Weakness */}
              <div className="mt-4 space-y-2">
                <div className="flex gap-2 text-xs">
                  <CheckCircle className="w-3.5 h-3.5 text-green-400 shrink-0 mt-0.5" />
                  <span className="text-slate-400">{m.strength}</span>
                </div>
                <div className="flex gap-2 text-xs">
                  <XCircle className="w-3.5 h-3.5 text-red-400 shrink-0 mt-0.5" />
                  <span className="text-slate-400">{m.weakness}</span>
                </div>
              </div>
            </div>

            {/* Per-Class Breakdown */}
            <div>
              <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Per-Class Performance</h3>
              <div className="space-y-3">
                {m.perClass.map((c) => (
                  <div key={c.cls} className="rounded-xl p-3 bg-white/3 border border-white/5">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-xs font-semibold text-white">{c.cls}</span>
                      <span className="text-[10px] text-slate-500">n={c.support}</span>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { label: "Prec", value: c.precision },
                        { label: "Rec",  value: c.recall },
                        { label: "F1",   value: c.f1 },
                      ].map(({ label, value }) => (
                        <div key={label} className="text-center">
                          <p className="text-[10px] text-slate-500">{label}</p>
                          <p className="text-sm font-bold" style={{ color: m.color }}>{(value * 100).toFixed(0)}%</p>
                          <div className="w-full bg-white/5 rounded-full h-1 mt-1 overflow-hidden">
                            <div className="h-full rounded-full" style={{ width: `${value * 100}%`, background: m.color }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Confusion Matrix */}
            <div>
              <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Confusion Matrix</h3>
              <ConfusionMatrix matrix={m.confusionMatrix} color={m.color} />
              <p className="text-[10px] text-slate-600 mt-2 text-center">Diagonal = correct predictions</p>
            </div>
          </div>

          {/* Radar for this model */}
          <div className="mt-5 pt-5 border-t border-white/5">
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Metric Radar</h3>
            <ResponsiveContainer width="100%" height={160}>
              <RadarChart data={[
                { metric: "Accuracy",  value: m.accuracy * 100 },
                { metric: "Precision", value: m.precision * 100 },
                { metric: "Recall",    value: m.recall * 100 },
                { metric: "F1",        value: m.f1 * 100 },
              ]}>
                <PolarGrid stroke="rgba(255,255,255,0.06)" />
                <PolarAngleAxis dataKey="metric" tick={{ fill: "#64748b", fontSize: 10 }} />
                <Radar dataKey="value" stroke={m.color} fill={m.color} fillOpacity={0.2} />
                <Tooltip content={<CustomTooltip />} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      ))}

      {/* Feature Importance */}
      <div className="glass rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <Zap className="w-4 h-4 text-blue-400" />
          <h2 className="text-base font-semibold text-white">Feature Importance — Random Forest</h2>
        </div>
        <div className="space-y-4">
          {featureImportance.map((f, i) => (
            <div key={i} className="flex items-center gap-3">
              <span className="text-xs text-slate-400 w-24 text-right font-mono">{f.feature}</span>
              <div className="flex-1 bg-white/5 rounded-full h-3 overflow-hidden">
                <div className="h-full rounded-full" style={{ width: `${f.importance * 100}%`, background: "linear-gradient(90deg,#3b82f6,#8b5cf6)" }} />
              </div>
              <span className="text-xs text-slate-300 w-10 font-semibold">{(f.importance * 100).toFixed(0)}%</span>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}

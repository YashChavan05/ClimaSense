"use client";
import { useState } from "react";
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { Map, Wind, Thermometer, Layers, CheckCircle, XCircle } from "lucide-react";
import { clusterData, classDistribution, clusteringAlgorithms } from "../data";

const CLUSTER_COLORS = ["#f97316", "#3b82f6", "#22c55e", "#ef4444"];
const CLUSTER_NAMES  = ["El_Nino", "La_Nina", "Neutral", "Noise"];

export default function ClusteringPage() {
  const [active, setActive] = useState("kmeans");
  const algo = clusteringAlgorithms.find(a => a.key === active)!;

  return (
    <main className="max-w-7xl mx-auto px-6 py-8 space-y-6">
      {/* Header */}
      <div className="glass rounded-2xl p-6 bg-gradient-to-r from-green-500/10 to-transparent border border-green-500/20">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 rounded-xl bg-green-500/20"><Map className="w-5 h-5 text-green-400" /></div>
          <h1 className="text-2xl font-bold text-white">Clustering — 4 Algorithms</h1>
        </div>
        <p className="text-slate-400 text-sm">
          Four unsupervised clustering algorithms applied to the same standardized 6-feature ocean dataset.
          K-Means, Agglomerative, DBSCAN and GMM each discover climate groupings independently — no labels used.
        </p>
        <div className="flex gap-3 mt-4 flex-wrap">
          {clusteringAlgorithms.map(a => (
            <button key={a.key} onClick={() => setActive(a.key)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all border ${
                active === a.key ? "text-white border-transparent" : "text-slate-400 border-white/10 hover:text-white"
              }`}
              style={active === a.key ? { background: a.color, borderColor: a.color } : {}}>
              {a.name}
            </button>
          ))}
        </div>
      </div>

      {/* Active Algorithm Detail */}
      <div className="glass rounded-2xl p-6 border" style={{ borderColor: `${algo.color}30` }}>
        <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
          <div className="flex items-center gap-3">
            <div className="w-3 h-10 rounded-full" style={{ background: algo.color }} />
            <div>
              <h2 className="text-xl font-bold text-white">{algo.name}</h2>
              <p className="text-xs text-slate-400 font-mono mt-0.5">{algo.params}</p>
            </div>
          </div>
          <div className="flex gap-3 flex-wrap">
            <div className="glass rounded-xl px-4 py-2 text-center">
              <p className="text-[10px] text-slate-400">Clusters Found</p>
              <p className="text-lg font-bold" style={{ color: algo.color }}>
                {algo.key === "dbscan" ? "3 + noise" : "3"}
              </p>
            </div>
            <div className="glass rounded-xl px-4 py-2 text-center">
              <p className="text-[10px] text-slate-400">Type</p>
              <p className="text-lg font-bold" style={{ color: algo.color }}>
                {algo.key === "kmeans" ? "Partitional" : algo.key === "agg" ? "Hierarchical" : algo.key === "dbscan" ? "Density" : "Probabilistic"}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-5">
          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">How it Works</h3>
            <p className="text-sm text-slate-300 leading-relaxed">{algo.desc}</p>
            <div className="space-y-2 mt-3">
              <div className="flex gap-2 text-xs">
                <CheckCircle className="w-3.5 h-3.5 text-green-400 shrink-0 mt-0.5" />
                <span className="text-slate-400">{algo.strength}</span>
              </div>
              <div className="flex gap-2 text-xs">
                <XCircle className="w-3.5 h-3.5 text-red-400 shrink-0 mt-0.5" />
                <span className="text-slate-400">{algo.weakness}</span>
              </div>
            </div>
          </div>

          {/* Scatter Plot */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Geographic Distribution</h3>
            <ResponsiveContainer width="100%" height={260}>
              <ScatterChart margin={{ top: 5, right: 10, bottom: 25, left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="longitude" name="Longitude" type="number" domain={[-110.5, -109]}
                  tick={{ fill: "#94a3b8", fontSize: 10 }} axisLine={false} tickLine={false}
                  label={{ value: "Longitude", position: "insideBottom", offset: -15, fill: "#64748b", fontSize: 11 }} />
                <YAxis dataKey="latitude" name="Latitude" type="number" domain={[-0.25, 0.2]}
                  tick={{ fill: "#94a3b8", fontSize: 10 }} axisLine={false} tickLine={false}
                  label={{ value: "Latitude", angle: -90, position: "insideLeft", fill: "#64748b", fontSize: 11 }} />
                <Tooltip cursor={{ strokeDasharray: "3 3" }}
                  content={({ active: a, payload }) => {
                    if (a && payload?.length) {
                      const d = payload[0].payload;
                      const cIdx = d[algo.key as keyof typeof d] as number;
                      return (
                        <div className="glass rounded-xl p-3 text-xs border border-white/10">
                          <p className="font-semibold mb-1" style={{ color: CLUSTER_COLORS[cIdx === -1 ? 3 : cIdx] }}>
                            {cIdx === -1 ? "Noise" : CLUSTER_NAMES[cIdx]}
                          </p>
                          <p className="text-slate-300">Lon: {d.longitude}</p>
                          <p className="text-slate-300">Lat: {d.latitude}</p>
                        </div>
                      );
                    }
                    return null;
                  }} />
                {algo.uniqueClusters.map(c => (
                  <Scatter key={c} name={c === -1 ? "Noise" : CLUSTER_NAMES[c]}
                    data={clusterData.filter(d => (d[algo.key as keyof typeof d] as number) === c)}
                    fill={CLUSTER_COLORS[c === -1 ? 3 : c]} opacity={0.7} />
                ))}
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* All 4 algorithms side by side summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {clusteringAlgorithms.map(a => (
          <div key={a.key} className="glass rounded-2xl p-5 border cursor-pointer hover:scale-[1.02] transition-all"
            style={{ borderColor: `${a.color}30` }} onClick={() => setActive(a.key)}>
            <div className="flex items-center gap-2 mb-3">
              <span className="w-3 h-3 rounded-full" style={{ background: a.color }} />
              <span className="font-semibold text-white text-sm">{a.name}</span>
            </div>
            <p className="text-xs text-slate-400 mb-3 leading-relaxed line-clamp-3">{a.desc}</p>
            <div className="text-xs font-mono text-slate-500 bg-white/3 rounded-lg p-2">{a.params}</div>
            <div className="mt-3 flex gap-1 flex-wrap">
              {a.uniqueClusters.map(c => (
                <span key={c} className="text-[10px] px-2 py-0.5 rounded-full"
                  style={{ background: `${CLUSTER_COLORS[c === -1 ? 3 : c]}20`, color: CLUSTER_COLORS[c === -1 ? 3 : c] }}>
                  {c === -1 ? "Noise" : CLUSTER_NAMES[c]}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pie */}
        <div className="glass rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <Layers className="w-4 h-4 text-green-400" />
            <h2 className="text-base font-semibold text-white">Sample Distribution</h2>
          </div>
          <div className="flex items-center gap-6">
            <ResponsiveContainer width="55%" height={200}>
              <PieChart>
                <Pie data={classDistribution} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={4} dataKey="value">
                  {classDistribution.map((_, i) => <Cell key={i} fill={CLUSTER_COLORS[i]} />)}
                </Pie>
                <Tooltip content={({ active: a, payload }) => {
                  if (a && payload?.length) return (
                    <div className="glass rounded-xl p-3 text-xs border border-white/10">
                      <p style={{ color: payload[0].payload.color }} className="font-semibold">{payload[0].name}</p>
                      <p className="text-slate-300">{payload[0].value?.toLocaleString()} samples</p>
                    </div>
                  );
                  return null;
                }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-3">
              {classDistribution.map((c, i) => (
                <div key={i} className="flex items-center gap-3">
                  <span className="w-3 h-3 rounded-full shrink-0" style={{ background: c.color }} />
                  <div>
                    <p className="text-sm font-medium text-white font-mono">{c.name}</p>
                    <p className="text-xs text-slate-400">{c.value.toLocaleString()} samples</p>
                    <p className="text-xs text-slate-500">{((c.value / classDistribution.reduce((s, x) => s + x.value, 0)) * 100).toFixed(1)}%</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Cluster characteristics */}
        <div className="glass rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <Wind className="w-4 h-4 text-green-400" />
            <h2 className="text-base font-semibold text-white">Cluster Characteristics</h2>
          </div>
          <div className="space-y-3">
            {[
              { name: "El_Nino", temp: "> 27°C", zon: "+2.1 m/s", mer: "+3.4 m/s", hum: "78%", desc: "Weakened easterly trade winds, warm SST anomaly", color: "#f97316" },
              { name: "La_Nina", temp: "< 25°C", zon: "-5.8 m/s", mer: "+2.1 m/s", hum: "71%", desc: "Strengthened trade winds, cool SST anomaly",       color: "#3b82f6" },
              { name: "Neutral", temp: "25–27°C",zon: "-3.2 m/s", mer: "+1.8 m/s", hum: "74%", desc: "Normal trade winds, near-average SST",             color: "#22c55e" },
            ].map((c, i) => (
              <div key={i} className="rounded-xl p-3" style={{ background: `${c.color}12`, border: `1px solid ${c.color}30` }}>
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ background: c.color }} />
                    <span className="font-semibold text-white text-sm font-mono">{c.name}</span>
                  </div>
                  <span className="text-xs text-slate-300 flex items-center gap-1">
                    <Thermometer className="w-3 h-3" />{c.temp}
                  </span>
                </div>
                <div className="flex gap-4 text-xs text-slate-300">
                  <span>Zonal: <strong>{c.zon}</strong></span>
                  <span>Merid: <strong>{c.mer}</strong></span>
                  <span>Humidity: <strong>{c.hum}</strong></span>
                </div>
                <p className="text-xs text-slate-500 mt-1">{c.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}

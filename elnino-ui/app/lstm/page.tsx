"use client";
import { AreaChart, Area, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { TrendingUp, Activity, Brain, Layers } from "lucide-react";
import { lstmHistory } from "../data";

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload?.length) return (
    <div className="glass rounded-xl p-3 text-xs border border-white/10">
      <p className="text-slate-300 font-medium mb-1">Epoch {label}</p>
      {payload.map((p: any, i: number) => (
        <p key={i} style={{ color: p.color }}>{p.name}: {p.value > 1 ? p.value : (p.value * 100).toFixed(1) + "%"}</p>
      ))}
    </div>
  );
  return null;
};

const finalEpoch = lstmHistory[lstmHistory.length - 1];

const lstmLayers = [
  { name: "Input Sequences", shape: "(N, 5, 6)", note: "Sliding window", detail: "create_sequences() builds windows of 5 consecutive rows. Each sample = 5 days × 6 features. Label = class on day 6.", isDropout: false },
  { name: "LSTM Layer",      shape: "64 units",  note: "return_sequences=False", detail: "64 LSTM cells each with forget, input and output gates. Processes the 5-step sequence and outputs a single 64-dim vector summarizing the sequence.", isDropout: false },
  { name: "Dense",           shape: "32",        note: "ReLU hidden",  detail: "Fully connected layer that combines the LSTM output into 32 higher-level features.", isDropout: false },
  { name: "Output",          shape: "3",         note: "Softmax",      detail: "3 neurons — El_Nino, La_Nina, Neutral. Softmax converts raw scores to probabilities.", isDropout: false },
];

export default function LSTMPage() {
  return (
    <main className="max-w-7xl mx-auto px-6 py-8 space-y-6">
      {/* Header */}
      <div className="glass rounded-2xl p-6 bg-gradient-to-r from-cyan-500/10 to-transparent border border-cyan-500/20">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 rounded-xl bg-cyan-500/20"><TrendingUp className="w-5 h-5 text-cyan-400" /></div>
          <h1 className="text-2xl font-bold text-white">LSTM — Long Short-Term Memory</h1>
        </div>
        <p className="text-slate-400 text-sm">
          The only model in this project that uses temporal sequences. A sliding window of
          SEQ_LENGTH=5 consecutive observations is created using create_sequences(). Each sample
          is a (5, 6) array — 5 timesteps × 6 features. The LSTM layer with 64 units processes
          this sequence using forget, input and output gates. Achieves the highest accuracy of all 8 models.
        </p>
        <div className="flex gap-4 mt-4 flex-wrap">
          {[
            { label: "Train Accuracy", value: `${(finalEpoch.train_acc * 100).toFixed(1)}%` },
            { label: "Val Accuracy",   value: `${(finalEpoch.val_acc * 100).toFixed(1)}%`   },
            { label: "Train Loss",     value: finalEpoch.train_loss.toFixed(3)               },
            { label: "Val Loss",       value: finalEpoch.val_loss.toFixed(3)                 },
            { label: "Seq Length",     value: "5"                                            },
            { label: "LSTM Units",     value: "64"                                           },
          ].map(({ label, value }) => (
            <div key={label} className="glass rounded-xl px-4 py-2 text-center">
              <p className="text-[10px] text-slate-400">{label}</p>
              <p className="text-lg font-bold text-cyan-400">{value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Sliding window explanation */}
      <div className="glass rounded-2xl p-6 border border-cyan-500/20">
        <div className="flex items-center gap-2 mb-4">
          <Layers className="w-4 h-4 text-cyan-400" />
          <h2 className="text-base font-semibold text-white">Sliding Window — create_sequences(SEQ_LENGTH=5)</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <p className="text-sm text-slate-400 leading-relaxed mb-4">
              The function iterates through the dataset. For each position i, it takes rows i to i+5
              as the input sequence and row i+5 as the label. This converts the flat tabular data
              into overlapping sequences that capture temporal context.
            </p>
            <div className="bg-white/3 rounded-xl p-4 font-mono text-xs text-slate-300 space-y-1">
              <p className="text-cyan-400">def create_sequences(data, labels, seq_length=5):</p>
              <p className="pl-4">X_seq, y_seq = [], []</p>
              <p className="pl-4">for i in range(len(data) - seq_length):</p>
              <p className="pl-8 text-green-400">X_seq.append(data[i : i+seq_length])  # 5 rows</p>
              <p className="pl-8 text-orange-400">y_seq.append(labels[i+seq_length])    # label at day 6</p>
              <p className="pl-4">return np.array(X_seq), np.array(y_seq)</p>
            </div>
          </div>
          <div>
            <p className="text-xs text-slate-400 mb-3 uppercase tracking-wider font-semibold">Visual Example</p>
            <div className="space-y-2">
              {[
                { days: "Days 1–5", label: "Day 6 label", active: true  },
                { days: "Days 2–6", label: "Day 7 label", active: false },
                { days: "Days 3–7", label: "Day 8 label", active: false },
                { days: "Days 4–8", label: "Day 9 label", active: false },
              ].map((w, i) => (
                <div key={i} className={`flex items-center gap-3 p-2.5 rounded-xl text-xs ${w.active ? "bg-cyan-500/15 border border-cyan-500/30" : "bg-white/3 border border-white/5"}`}>
                  <div className="flex gap-1">
                    {[1,2,3,4,5].map(d => (
                      <span key={d} className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold ${w.active ? "bg-cyan-500/30 text-cyan-300" : "bg-white/5 text-slate-500"}`}>
                        {d + i}
                      </span>
                    ))}
                  </div>
                  <span className="text-slate-500">→</span>
                  <span className={w.active ? "text-cyan-300 font-semibold" : "text-slate-500"}>{w.label}</span>
                </div>
              ))}
            </div>
            <p className="text-xs text-slate-500 mt-3">
              Sequence shape after processing: (samples, 5, 6) — samples × timesteps × features
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Accuracy */}
        <div className="glass rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-4 h-4 text-cyan-400" />
            <h2 className="text-base font-semibold text-white">Training vs Validation Accuracy</h2>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={lstmHistory}>
              <defs>
                <linearGradient id="lstmTrainGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#06b6d4" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}   />
                </linearGradient>
                <linearGradient id="lstmValGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#67e8f9" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#67e8f9" stopOpacity={0}   />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="epoch" tick={{ fill: "#94a3b8", fontSize: 11 }} axisLine={false} tickLine={false}
                label={{ value: "Epoch", position: "insideBottom", offset: -2, fill: "#64748b", fontSize: 11 }} />
              <YAxis domain={[0.5, 1]} tickFormatter={v => `${(v * 100).toFixed(0)}%`}
                tick={{ fill: "#94a3b8", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ color: "#94a3b8", fontSize: 12 }} />
              <Area type="monotone" dataKey="train_acc" name="Train Acc" stroke="#06b6d4" strokeWidth={2.5} fill="url(#lstmTrainGrad)" dot={false} />
              <Area type="monotone" dataKey="val_acc"   name="Val Acc"   stroke="#67e8f9" strokeWidth={2}   fill="url(#lstmValGrad)"   dot={false} strokeDasharray="5 3" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Loss */}
        <div className="glass rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <Activity className="w-4 h-4 text-cyan-400" />
            <h2 className="text-base font-semibold text-white">Training vs Validation Loss</h2>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={lstmHistory}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="epoch" tick={{ fill: "#94a3b8", fontSize: 11 }} axisLine={false} tickLine={false}
                label={{ value: "Epoch", position: "insideBottom", offset: -2, fill: "#64748b", fontSize: 11 }} />
              <YAxis tick={{ fill: "#94a3b8", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ color: "#94a3b8", fontSize: 12 }} />
              <Line type="monotone" dataKey="train_loss" name="Train Loss" stroke="#06b6d4" strokeWidth={2.5} dot={false} />
              <Line type="monotone" dataKey="val_loss"   name="Val Loss"   stroke="#67e8f9" strokeWidth={2}   dot={false} strokeDasharray="5 3" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Architecture */}
        <div className="glass rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-5">
            <Layers className="w-4 h-4 text-cyan-400" />
            <h2 className="text-base font-semibold text-white">Network Architecture</h2>
          </div>
          <div className="space-y-2">
            {lstmLayers.map((layer, i) => (
              <div key={i} className="flex items-start gap-3">
                <div className="w-7 h-7 rounded-full bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-xs font-bold text-cyan-400 shrink-0 mt-0.5">
                  {i + 1}
                </div>
                <div className="flex-1 rounded-xl p-3 bg-white/3 border border-white/5">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm font-semibold text-white">{layer.name}</span>
                    <div className="flex gap-2">
                      <span className="text-xs px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300">{layer.shape}</span>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-white/5 text-slate-400">{layer.note}</span>
                    </div>
                  </div>
                  <p className="text-xs text-slate-500">{layer.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Config + Epoch snapshots */}
        <div className="glass rounded-2xl p-6 space-y-5">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Brain className="w-4 h-4 text-cyan-400" />
              <h2 className="text-base font-semibold text-white">Training Configuration</h2>
            </div>
            <div className="grid grid-cols-2 gap-2 text-sm">
              {[
                { label: "Optimizer",    value: "Adam"      },
                { label: "Loss",         value: "Sparse CE" },
                { label: "Epochs",       value: "20"        },
                { label: "Batch Size",   value: "32"        },
                { label: "LSTM Units",   value: "64"        },
                { label: "Seq Length",   value: "5"         },
                { label: "Input Shape",  value: "(5, 6)"    },
                { label: "Output",       value: "3 classes" },
              ].map(({ label, value }, i) => (
                <div key={i} className="flex justify-between p-2.5 rounded-lg bg-white/3 border border-white/5">
                  <span className="text-slate-400">{label}</span>
                  <span className="text-white font-mono font-medium">{value}</span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-300 mb-3">Epoch Snapshots</h3>
            <div className="space-y-1.5">
              {[0, 3, 7, 11, 15, 19].map(i => (
                <div key={i} className="flex justify-between items-center text-xs p-2 rounded-lg bg-white/3">
                  <span className="text-slate-400">Epoch {lstmHistory[i].epoch}</span>
                  <span className="text-cyan-300">Acc: {(lstmHistory[i].train_acc * 100).toFixed(1)}%</span>
                  <span className="text-blue-300">Loss: {lstmHistory[i].train_loss}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* LSTM Gates */}
      <div className="glass rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="w-4 h-4 text-cyan-400" />
          <h2 className="text-base font-semibold text-white">LSTM Gates — How Memory Works</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { gate: "Forget Gate", symbol: "f", desc: "Decides what information from the previous hidden state to throw away. For El Niño data: forgets old climate patterns when a new regime begins.", color: "#ef4444" },
            { gate: "Input Gate",  symbol: "i", desc: "Decides what new information from the current timestep to store in memory. Captures rising sea temperatures or weakening trade winds.", color: "#06b6d4" },
            { gate: "Output Gate", symbol: "o", desc: "Decides what part of the memory cell to output as the hidden state. Passes the relevant climate signal forward to the Dense layer.", color: "#22c55e" },
          ].map((g, i) => (
            <div key={i} className="rounded-xl p-4 bg-white/3 border border-white/5">
              <div className="flex items-center gap-2 mb-2">
                <span className="w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold border" style={{ background: `${g.color}20`, borderColor: `${g.color}40`, color: g.color }}>
                  {g.symbol}
                </span>
                <span className="font-semibold text-white text-sm">{g.gate}</span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">{g.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}

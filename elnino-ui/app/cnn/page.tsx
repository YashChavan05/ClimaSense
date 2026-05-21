"use client";
import { AreaChart, Area, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { Cpu, TrendingUp, Activity, Brain } from "lucide-react";
import { cnnHistory } from "../data";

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

const finalEpoch = cnnHistory[cnnHistory.length - 1];

const cnnLayers = [
  { name: "Input",       shape: "(6, 1)",   note: "Reshaped features",  color: "orange", detail: "X_train reshaped to (samples, 6, 1) — 6 features treated as 1D sequence" },
  { name: "Conv1D",      shape: "32 filters", note: "kernel_size=2",    color: "orange", detail: "32 filters of size 2 slide across the 6-step sequence detecting local feature patterns" },
  { name: "Flatten",     shape: "(160,)",   note: "Flatten conv output", color: "orange", detail: "Converts the 2D conv output (5 steps × 32 filters) into a 1D vector of 160 values" },
  { name: "Dense",       shape: "32",       note: "ReLU hidden",        color: "orange", detail: "Fully connected layer combining all extracted convolutional features" },
  { name: "Output",      shape: "3",        note: "Softmax",            color: "yellow", detail: "3 neurons — one per class. Softmax converts raw scores to probabilities summing to 1" },
];

export default function CNNPage() {
  return (
    <main className="max-w-7xl mx-auto px-6 py-8 space-y-6">
      {/* Header */}
      <div className="glass rounded-2xl p-6 bg-gradient-to-r from-pink-500/10 to-transparent border border-pink-500/20">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 rounded-xl bg-pink-500/20"><Cpu className="w-5 h-5 text-pink-400" /></div>
          <h1 className="text-2xl font-bold text-white">CNN — 1D Convolutional Neural Network</h1>
        </div>
        <p className="text-slate-400 text-sm">
          The 6 input features are reshaped into a 1D sequence of shape (6, 1) and passed through a Conv1D layer
          with 32 filters and kernel_size=2. The convolution detects local patterns across adjacent features,
          then Flatten and Dense layers produce the final 3-class prediction. Trained for 15 epochs.
        </p>
        <div className="flex gap-4 mt-4 flex-wrap">
          {[
            { label: "Train Accuracy", value: `${(finalEpoch.train_acc * 100).toFixed(1)}%` },
            { label: "Val Accuracy",   value: `${(finalEpoch.val_acc * 100).toFixed(1)}%`   },
            { label: "Train Loss",     value: finalEpoch.train_loss.toFixed(3)               },
            { label: "Val Loss",       value: finalEpoch.val_loss.toFixed(3)                 },
            { label: "Epochs",         value: "15"                                           },
            { label: "Kernel Size",    value: "2"                                            },
          ].map(({ label, value }) => (
            <div key={label} className="glass rounded-xl px-4 py-2 text-center">
              <p className="text-[10px] text-slate-400">{label}</p>
              <p className="text-lg font-bold text-pink-400">{value}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Accuracy */}
        <div className="glass rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-4 h-4 text-pink-400" />
            <h2 className="text-base font-semibold text-white">Training vs Validation Accuracy</h2>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={cnnHistory}>
              <defs>
                <linearGradient id="cnnTrainGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#ec4899" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#ec4899" stopOpacity={0}   />
                </linearGradient>
                <linearGradient id="cnnValGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#f9a8d4" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#f9a8d4" stopOpacity={0}   />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="epoch" tick={{ fill: "#94a3b8", fontSize: 11 }} axisLine={false} tickLine={false}
                label={{ value: "Epoch", position: "insideBottom", offset: -2, fill: "#64748b", fontSize: 11 }} />
              <YAxis domain={[0.5, 1]} tickFormatter={v => `${(v * 100).toFixed(0)}%`}
                tick={{ fill: "#94a3b8", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ color: "#94a3b8", fontSize: 12 }} />
              <Area type="monotone" dataKey="train_acc" name="Train Acc" stroke="#ec4899" strokeWidth={2.5} fill="url(#cnnTrainGrad)" dot={false} />
              <Area type="monotone" dataKey="val_acc"   name="Val Acc"   stroke="#f9a8d4" strokeWidth={2}   fill="url(#cnnValGrad)"   dot={false} strokeDasharray="5 3" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Loss */}
        <div className="glass rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <Activity className="w-4 h-4 text-pink-400" />
            <h2 className="text-base font-semibold text-white">Training vs Validation Loss</h2>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={cnnHistory}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="epoch" tick={{ fill: "#94a3b8", fontSize: 11 }} axisLine={false} tickLine={false}
                label={{ value: "Epoch", position: "insideBottom", offset: -2, fill: "#64748b", fontSize: 11 }} />
              <YAxis tick={{ fill: "#94a3b8", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ color: "#94a3b8", fontSize: 12 }} />
              <Line type="monotone" dataKey="train_loss" name="Train Loss" stroke="#ec4899" strokeWidth={2.5} dot={false} />
              <Line type="monotone" dataKey="val_loss"   name="Val Loss"   stroke="#f9a8d4" strokeWidth={2}   dot={false} strokeDasharray="5 3" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Architecture */}
        <div className="glass rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-5">
            <Cpu className="w-4 h-4 text-pink-400" />
            <h2 className="text-base font-semibold text-white">Network Architecture</h2>
          </div>

          {/* Reshape note */}
          <div className="mb-4 p-3 rounded-xl bg-pink-500/10 border border-pink-500/20 text-xs text-pink-300">
            <strong>Input Reshape:</strong> X_train.reshape(samples, 6, 1) — the 6 features become a sequence of 6 timesteps, each with 1 value. This lets Conv1D treat features as a 1D signal.
          </div>

          <div className="space-y-2">
            {cnnLayers.map((layer, i) => (
              <div key={i} className="flex items-start gap-3">
                <div className="w-7 h-7 rounded-full bg-pink-500/20 border border-pink-500/40 flex items-center justify-center text-xs font-bold text-pink-400 shrink-0 mt-0.5">
                  {i + 1}
                </div>
                <div className="flex-1 rounded-xl p-3 bg-white/3 border border-white/5">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm font-semibold text-white">{layer.name}</span>
                    <div className="flex gap-2">
                      <span className="text-xs px-2 py-0.5 rounded-full bg-pink-500/20 text-pink-300">{layer.shape}</span>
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
              <Brain className="w-4 h-4 text-pink-400" />
              <h2 className="text-base font-semibold text-white">Training Configuration</h2>
            </div>
            <div className="grid grid-cols-2 gap-2 text-sm">
              {[
                { label: "Optimizer",    value: "Adam"         },
                { label: "Loss",         value: "Sparse CE"    },
                { label: "Epochs",       value: "15"           },
                { label: "Batch Size",   value: "32"           },
                { label: "Conv Filters", value: "32"           },
                { label: "Kernel Size",  value: "2"            },
                { label: "Input Shape",  value: "(6, 1)"       },
                { label: "Output",       value: "3 classes"    },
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
              {[0, 2, 4, 7, 9, 12, 14].map(i => (
                <div key={i} className="flex justify-between items-center text-xs p-2 rounded-lg bg-white/3">
                  <span className="text-slate-400">Epoch {cnnHistory[i].epoch}</span>
                  <span className="text-pink-300">Acc: {(cnnHistory[i].train_acc * 100).toFixed(1)}%</span>
                  <span className="text-red-300">Loss: {cnnHistory[i].train_loss}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* How Conv1D works on this data */}
      <div className="glass rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <Cpu className="w-4 h-4 text-pink-400" />
          <h2 className="text-base font-semibold text-white">How Conv1D Works on Ocean Features</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          {[
            { title: "Input Sequence", desc: "The 6 features [latitude, longitude, zon_winds, mer_winds, humidity, air_temp] are treated as a 1D sequence of length 6. Each feature is one timestep.", color: "#ec4899" },
            { title: "Convolution Sliding", desc: "A kernel of size 2 slides across the 6-step sequence. At each position it looks at 2 adjacent features and detects local patterns — e.g. wind + humidity interaction.", color: "#f97316" },
            { title: "Feature Maps", desc: "32 different filters each learn a different local pattern. After convolution the output is (5 steps × 32 filters). Flatten converts this to 160 values for the Dense layer.", color: "#8b5cf6" },
          ].map((c, i) => (
            <div key={i} className="rounded-xl p-4 bg-white/3 border border-white/5">
              <p className="font-semibold mb-2" style={{ color: c.color }}>{c.title}</p>
              <p className="text-xs text-slate-400 leading-relaxed">{c.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}

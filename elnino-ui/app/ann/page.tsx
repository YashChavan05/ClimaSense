"use client";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend,
} from "recharts";
import { Brain, Layers, TrendingUp, Activity } from "lucide-react";
import { annHistory } from "../data";

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload?.length) {
    return (
      <div className="glass rounded-xl p-3 text-xs border border-white/10">
        <p className="text-slate-300 font-medium mb-1">Epoch {label}</p>
        {payload.map((p: any, i: number) => (
          <p key={i} style={{ color: p.color }}>{p.name}: {p.value > 1 ? p.value : (p.value * 100).toFixed(1) + "%"}</p>
        ))}
      </div>
    );
  }
  return null;
};

const layers = [
  { name: "Input Layer", neurons: 6, activation: "—", note: "6 features" },
  { name: "Dense Layer 1", neurons: 32, activation: "ReLU", note: "Hidden" },
  { name: "Dense Layer 2", neurons: 16, activation: "ReLU", note: "Hidden" },
  { name: "Output Layer", neurons: 3, activation: "Softmax", note: "3 classes" },
];

export default function ANNPage() {
  const finalEpoch = annHistory[annHistory.length - 1];

  return (
    <main className="max-w-7xl mx-auto px-6 py-8 space-y-6">
      {/* Header */}
      <div className="glass rounded-2xl p-6 bg-gradient-to-r from-purple-500/10 to-transparent border border-purple-500/20">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 rounded-xl bg-purple-500/20">
            <Brain className="w-5 h-5 text-purple-400" />
          </div>
          <h1 className="text-2xl font-bold text-white">Artificial Neural Network (ANN)</h1>
        </div>
        <p className="text-slate-400 text-sm">
          A shallow neural network with 2 hidden dense layers trained using the Adam optimizer and sparse categorical
          cross-entropy loss for 20 epochs on the El Niño classification task.
        </p>
        <div className="flex gap-4 mt-4">
          {[
            { label: "Train Accuracy", value: `${(finalEpoch.train_acc * 100).toFixed(1)}%` },
            { label: "Val Accuracy", value: `${(finalEpoch.val_acc * 100).toFixed(1)}%` },
            { label: "Train Loss", value: finalEpoch.train_loss.toFixed(3) },
            { label: "Val Loss", value: finalEpoch.val_loss.toFixed(3) },
          ].map(({ label, value }) => (
            <div key={label} className="glass rounded-xl px-4 py-2 text-center">
              <p className="text-xs text-slate-400">{label}</p>
              <p className="text-lg font-bold text-purple-400">{value}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Accuracy Curve */}
        <div className="glass rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-4 h-4 text-purple-400" />
            <h2 className="text-base font-semibold text-white">Training vs Validation Accuracy</h2>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={annHistory}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="epoch" tick={{ fill: "#94a3b8", fontSize: 11 }} axisLine={false} tickLine={false} label={{ value: "Epoch", position: "insideBottom", offset: -2, fill: "#64748b", fontSize: 11 }} />
              <YAxis domain={[0.5, 1]} tickFormatter={v => `${(v * 100).toFixed(0)}%`} tick={{ fill: "#94a3b8", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ color: "#94a3b8", fontSize: 12 }} />
              <Line type="monotone" dataKey="train_acc" name="Train Acc" stroke="#8b5cf6" strokeWidth={2.5} dot={false} />
              <Line type="monotone" dataKey="val_acc" name="Val Acc" stroke="#c084fc" strokeWidth={2} strokeDasharray="5 3" dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Loss Curve */}
        <div className="glass rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <Activity className="w-4 h-4 text-purple-400" />
            <h2 className="text-base font-semibold text-white">Training vs Validation Loss</h2>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={annHistory}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="epoch" tick={{ fill: "#94a3b8", fontSize: 11 }} axisLine={false} tickLine={false} label={{ value: "Epoch", position: "insideBottom", offset: -2, fill: "#64748b", fontSize: 11 }} />
              <YAxis tick={{ fill: "#94a3b8", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ color: "#94a3b8", fontSize: 12 }} />
              <Line type="monotone" dataKey="train_loss" name="Train Loss" stroke="#f97316" strokeWidth={2.5} dot={false} />
              <Line type="monotone" dataKey="val_loss" name="Val Loss" stroke="#fb923c" strokeWidth={2} strokeDasharray="5 3" dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Architecture Diagram */}
        <div className="glass rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-5">
            <Layers className="w-4 h-4 text-purple-400" />
            <h2 className="text-base font-semibold text-white">Network Architecture</h2>
          </div>
          <div className="space-y-3">
            {layers.map((layer, i) => (
              <div key={i} className="flex items-center gap-4">
                <div className="w-8 h-8 rounded-full bg-purple-500/20 border border-purple-500/40 flex items-center justify-center text-xs font-bold text-purple-400 shrink-0">
                  {i + 1}
                </div>
                <div className="flex-1 rounded-xl p-3 bg-white/3 border border-white/5">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-white">{layer.name}</span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300">{layer.note}</span>
                  </div>
                  <div className="flex gap-4 mt-1 text-xs text-slate-400">
                    <span>Neurons: <strong className="text-slate-200">{layer.neurons}</strong></span>
                    <span>Activation: <strong className="text-slate-200">{layer.activation}</strong></span>
                  </div>
                </div>
                {i < layers.length - 1 && (
                  <div className="absolute ml-3 mt-12 w-0.5 h-3 bg-purple-500/30" />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Config & Epoch Table */}
        <div className="glass rounded-2xl p-6 space-y-5">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Brain className="w-4 h-4 text-purple-400" />
              <h2 className="text-base font-semibold text-white">Training Configuration</h2>
            </div>
            <div className="grid grid-cols-2 gap-2 text-sm">
              {[
                { label: "Optimizer", value: "Adam" },
                { label: "Loss", value: "Sparse CE" },
                { label: "Epochs", value: "20" },
                { label: "Batch Size", value: "32" },
                { label: "Input Shape", value: "(6,)" },
                { label: "Output Classes", value: "3" },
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
            <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
              {[0, 4, 9, 14, 19].map(i => (
                <div key={i} className="flex justify-between items-center text-xs p-2 rounded-lg bg-white/3">
                  <span className="text-slate-400">Epoch {annHistory[i].epoch}</span>
                  <span className="text-purple-300">Acc: {(annHistory[i].train_acc * 100).toFixed(1)}%</span>
                  <span className="text-orange-300">Loss: {annHistory[i].train_loss}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

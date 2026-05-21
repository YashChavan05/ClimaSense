"use client";
import Link from "next/link";
import { BarChart2, Brain, Map, Layers, GitCompare, ArrowRight, Thermometer, Activity, TrendingUp, Cpu, MessageSquare } from "lucide-react";
import { modelAccuracies, classDistribution, datasetInfo } from "./data";

const sections = [
  { href: "/chatbot",        icon: MessageSquare,title: "AI Hub",          desc: "Interactive Climate Assistant & Predictor Map — query the model in real time or select buoy locations to analyze ENSO risks.", color: "green",  stat: "Interactive" },
  { href: "/classification", icon: BarChart2, title: "Classification", desc: "Logistic Regression, Random Forest, KNN & SVM — per-algorithm metrics, confusion matrices and feature importance.", color: "blue", stat: "4 ML Models" },
  { href: "/clustering",     icon: Map,       title: "Clustering",     desc: "K-Means, Agglomerative, DBSCAN and GMM — 4 unsupervised algorithms compared on the same ocean data.", color: "green",  stat: "4 Algorithms" },
  { href: "/ann",            icon: Brain,     title: "ANN",            desc: "Shallow neural network — 2 hidden Dense layers, ReLU activations, trained for 20 epochs.", color: "purple", stat: "93.4%" },
  { href: "/dnn",            icon: Layers,    title: "DNN",            desc: "Deep network with 3 hidden layers and Dropout regularization trained for 25 epochs.", color: "orange", stat: "95.1%" },
  { href: "/cnn",            icon: Cpu,       title: "CNN",            desc: "1D Convolutional network — Conv1D layer treats the 6 features as a temporal sequence, trained for 15 epochs.", color: "pink",   stat: "94.1%" },
  { href: "/lstm",           icon: TrendingUp,title: "LSTM",           desc: "Long Short-Term Memory network using a 5-step sliding window sequence — best overall accuracy.", color: "cyan",   stat: "95.8%" },
  { href: "/comparison",     icon: GitCompare,title: "Comparison",     desc: "All 8 models ranked side-by-side across accuracy, precision, recall and F1 score.", color: "blue",   stat: "8 Models" },
];

const colorMap: Record<string, string> = {
  blue:   "from-blue-500/20 to-blue-600/5 border-blue-500/20 text-blue-400",
  green:  "from-green-500/20 to-green-600/5 border-green-500/20 text-green-400",
  purple: "from-purple-500/20 to-purple-600/5 border-purple-500/20 text-purple-400",
  orange: "from-orange-500/20 to-orange-600/5 border-orange-500/20 text-orange-400",
  pink:   "from-pink-500/20 to-pink-600/5 border-pink-500/20 text-pink-400",
  cyan:   "from-cyan-500/20 to-cyan-600/5 border-cyan-500/20 text-cyan-400",
};

const glowMap: Record<string, string> = {
  blue: "glow-blue", green: "glow-green", purple: "glow-purple",
  orange: "glow-orange", pink: "", cyan: "",
};

export default function Home() {
  const best = modelAccuracies.reduce((a, b) => a.accuracy > b.accuracy ? a : b);
  const totalSamples = classDistribution.reduce((s, c) => s + c.value, 0);

  return (
    <main className="max-w-7xl mx-auto px-6 py-10 space-y-10">
      {/* Hero */}
      <div className="text-center space-y-4">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass text-xs text-slate-400 border border-white/10">
          <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse-slow" />
          Pacific Ocean Buoy Dataset · 1980–1992 · {totalSamples.toLocaleString()} observations · stratify=y split
        </div>
        <h1 className="text-4xl md:text-5xl font-bold text-white">
          El Niño <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400">AI Analysis</span>
        </h1>
        <p className="text-slate-400 max-w-2xl mx-auto text-sm leading-relaxed">
          8 models trained to classify Pacific Ocean climate patterns — El Niño, La Niña, Neutral —
          using 6 atmospheric and oceanic features. Includes 4 classical ML classifiers,
          ANN, DNN, CNN (Conv1D) and LSTM with sliding window sequences.
        </p>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { icon: Activity,     label: "Best Accuracy",   value: `${(best.accuracy * 100).toFixed(1)}%`, sub: `${best.model} model`,          color: "text-purple-400" },
          { icon: Thermometer,  label: "El Niño Threshold",value: "> 27°C",                              sub: "Sea surface temp",              color: "text-orange-400" },
          { icon: TrendingUp,   label: "Training Samples", value: datasetInfo.trainSamples.toLocaleString(), sub: "80% stratified split",      color: "text-blue-400"   },
          { icon: Brain,        label: "Models Trained",   value: "8",                                   sub: "4 ML + 4 Deep Learning",        color: "text-green-400"  },
        ].map(({ icon: Icon, label, value, sub, color }, i) => (
          <div key={i} className="glass rounded-2xl p-5 flex items-center gap-4">
            <Icon className={`w-8 h-8 ${color} shrink-0`} />
            <div>
              <p className="text-xs text-slate-400 uppercase tracking-wider">{label}</p>
              <p className="text-xl font-bold text-white">{value}</p>
              <p className="text-xs text-slate-500">{sub}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Section Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {sections.map(({ href, icon: Icon, title, desc, color, stat }) => (
          <Link key={href} href={href} className={`glass rounded-2xl p-6 border bg-gradient-to-br ${colorMap[color]} hover:scale-[1.02] transition-all duration-200 group ${glowMap[color]}`}>
            <div className="flex items-start justify-between mb-4">
              <div className={`p-3 rounded-xl bg-gradient-to-br ${colorMap[color]}`}>
                <Icon className="w-6 h-6" />
              </div>
              <span className="text-xs px-2 py-1 rounded-full bg-white/5 text-slate-400">{stat}</span>
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">{title}</h3>
            <p className="text-sm text-slate-400 leading-relaxed mb-4">{desc}</p>
            <div className="flex items-center gap-1 text-xs font-medium group-hover:gap-2 transition-all text-slate-400">
              Explore <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </Link>
        ))}
      </div>

      {/* Pipeline steps */}
      <div className="glass rounded-2xl p-6">
        <h2 className="text-sm font-semibold text-slate-300 mb-5 uppercase tracking-wider">Pipeline — Steps from Python File</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
          {[
            { step: "01", label: "Upload CSV",       color: "bg-slate-500/20 text-slate-300" },
            { step: "02", label: "Clean Data",       color: "bg-blue-500/20 text-blue-300" },
            { step: "03", label: "Detect Temp Col",  color: "bg-blue-500/20 text-blue-300" },
            { step: "04", label: "Create Labels",    color: "bg-cyan-500/20 text-cyan-300" },
            { step: "05", label: "Feature Select",   color: "bg-cyan-500/20 text-cyan-300" },
            { step: "06", label: "Train/Test Split", color: "bg-purple-500/20 text-purple-300" },
            { step: "07", label: "ML Models",        color: "bg-orange-500/20 text-orange-300" },
            { step: "08", label: "Confusion Matrix", color: "bg-orange-500/20 text-orange-300" },
            { step: "09", label: "Clustering ×4",    color: "bg-green-500/20 text-green-300" },
            { step: "10", label: "ANN",              color: "bg-purple-500/20 text-purple-300" },
            { step: "11", label: "DNN",              color: "bg-purple-500/20 text-purple-300" },
            { step: "12", label: "CNN (Conv1D)",     color: "bg-pink-500/20 text-pink-300" },
            { step: "13", label: "LSTM",             color: "bg-cyan-500/20 text-cyan-300" },
            { step: "14", label: "Comparison",       color: "bg-yellow-500/20 text-yellow-300" },
            { step: "15", label: "Temp Trend",       color: "bg-red-500/20 text-red-300" },
            { step: "16", label: "History Plots",    color: "bg-slate-500/20 text-slate-300" },
          ].map(({ step, label, color }) => (
            <div key={step} className={`rounded-xl p-3 text-center ${color} border border-white/5`}>
              <p className="text-[10px] font-bold opacity-60">STEP {step}</p>
              <p className="text-xs font-medium mt-0.5">{label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Class legend */}
      <div className="glass rounded-2xl p-6">
        <h2 className="text-sm font-semibold text-slate-300 mb-4 uppercase tracking-wider">Classification Labels — from classify_elnino()</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { name: "El_Nino",  temp: "sea_temp > 27°C", desc: "Warm phase — weakened trade winds, above-normal sea surface temperatures in the central/eastern Pacific.", color: "#f97316", bg: "from-orange-500/10 to-transparent border-orange-500/20" },
            { name: "La_Nina",  temp: "sea_temp < 25°C", desc: "Cool phase — strengthened trade winds, below-normal sea surface temperatures in the central/eastern Pacific.", color: "#3b82f6", bg: "from-blue-500/10 to-transparent border-blue-500/20" },
            { name: "Neutral",  temp: "25°C ≤ temp ≤ 27°C", desc: "Normal conditions — sea surface temperatures near the long-term average with typical trade wind patterns.", color: "#22c55e", bg: "from-green-500/10 to-transparent border-green-500/20" },
          ].map((c, i) => (
            <div key={i} className={`rounded-xl p-4 bg-gradient-to-br border ${c.bg}`}>
              <div className="flex items-center gap-2 mb-2">
                <span className="w-3 h-3 rounded-full" style={{ background: c.color }} />
                <span className="font-semibold text-white font-mono">{c.name}</span>
                <span className="ml-auto text-xs px-2 py-0.5 rounded-full bg-white/5 text-slate-300">{c.temp}</span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">{c.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}

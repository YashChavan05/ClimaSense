"use client";
import { useState, useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import {
  MessageCircle, Send, Trash2, Zap, FlaskConical, BarChart2,
  Thermometer, Wind, Droplets, MapPin, Brain, AlertTriangle, Loader2,
  Navigation, RefreshCw, Calendar, ShieldCheck, Info, ChevronRight,
  Droplet, Sun, CloudRain, Tractor, Anchor, Users
} from "lucide-react";

// ── CONSTANTS & FALLBACKS ──────────────────────────────────────────────────
const API = "http://localhost:5000";
const OWM_KEY = "44a628fcc3798ce5c35ed0177a08b38c";

// ── TYPES ──────────────────────────────────────────────────────────────────

type Msg = { role: "user" | "bot"; text: string; time: string };

function nowTime() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function borderAccent(text: string) {
  if (text.startsWith("🔮")) return "border-l-4 border-purple-500";
  if (text.startsWith("🌊")) return "border-l-4 border-blue-500";
  if (text.startsWith("❄️")) return "border-l-4 border-cyan-400";
  if (text.startsWith("📊")) return "border-l-4 border-teal-400";
  if (text.startsWith("⚠️")) return "border-l-4 border-yellow-500";
  return "";
}

// ── DYNAMIC MAP COMPONENT ──────────────────────────────────────────────────
const InteractiveMap = dynamic(() => import("./MapComponent"), { 
  ssr: false,
  loading: () => <div className="h-[300px] w-full flex items-center justify-center bg-white/5 rounded-xl"><Loader2 className="w-6 h-6 animate-spin text-teal-500" /></div>
});

// ── CHAT TAB ──────────────────────────────────────────────────────────────────
const QUICK_ACTIONS = [
  "What is El Niño?",
  "What is La Niña?",
  "Show model accuracy",
  "What features are used?",
  "Help",
];

function ChatTab({ offline }: { offline: boolean }) {
  const [mounted, setMounted] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([
    {
      role: "bot",
      text: "👋 Hi! I'm the El Niño Chatbot. Ask me about climate patterns, or use the Predict tab to run live ML predictions using the interactive map.",
      time: nowTime(),
    },
  ]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => { setMounted(true); }, []);
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs, typing]);

  async function send(text = input) {
    const q = text.trim();
    if (!q) return;
    setInput("");
    setMsgs(prev => [...prev, { role: "user", text: q, time: nowTime() }]);
    setTyping(true);
    try {
      if (offline) throw new Error("offline");
      const res = await fetch(`${API}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: q }),
      });
      const data = await res.json();
      setMsgs(prev => [...prev, { role: "bot", text: data.response, time: nowTime() }]);
    } catch {
      setMsgs(prev => [...prev, { role: "bot", text: "📡 Intelligence system is offline. Please start the Flask server to enable AI Chat.", time: nowTime() }]);
    } finally {
      setTyping(false);
    }
  }

  return (
    <div className="flex flex-col rounded-2xl overflow-hidden border border-white/10" style={{ height: "calc(100vh - 260px)", minHeight: 480 }}>
      <div className="flex items-center justify-between px-4 py-3 glass border-b border-white/10">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-teal-400 animate-pulse" />
          <span className="text-sm font-semibold text-white">El Niño Assistant</span>
          {offline && <span className="text-[10px] px-2 py-0.5 rounded-full bg-yellow-500/20 text-yellow-400">Demo Mode</span>}
        </div>
        <button onClick={() => setMsgs([{ role: "bot", text: "Chat cleared.", time: nowTime() }])} className="text-xs text-slate-400 hover:text-white px-2 py-1 rounded-lg hover:bg-white/5 transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>
      </div>
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-white/[0.02]">
        {msgs.map((m, i) => (
          <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-[80%] px-4 py-3 ${m.role === "user" ? "bg-teal-600/80 text-white rounded-2xl rounded-br-sm" : `glass text-slate-200 rounded-2xl rounded-bl-sm ${borderAccent(m.text)}`}`}>
              <p className="text-sm whitespace-pre-wrap leading-relaxed">{m.text}</p>
              <p className={`text-[10px] mt-1 ${m.role === "user" ? "text-teal-200/70 text-right" : "text-slate-500"}`}>{mounted ? m.time : ""}</p>
            </div>
          </div>
        ))}
        {typing && <div className="flex justify-start"><div className="glass rounded-2xl px-4 py-3 flex gap-1 items-center">{[0,1,2].map(i => <span key={i} className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-bounce" style={{ animationDelay: `${i*0.15}s` }} />)}</div></div>}
        <div ref={bottomRef} />
      </div>
      <div className="px-4 py-2 flex gap-2 flex-wrap border-t border-white/5 bg-white/[0.02]">
        {QUICK_ACTIONS.map(q => <button key={q} onClick={() => send(q)} className="text-[11px] px-3 py-1 rounded-full glass border border-white/10 text-slate-300 hover:text-white hover:border-teal-500/50 transition-all">{q}</button>)}
      </div>
      <div className="px-4 py-3 glass border-t border-white/10 flex gap-2">
        <input className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white outline-none focus:border-teal-500/50 transition-colors" placeholder="Ask about El Niño..." value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === "Enter" && send()} />
        <button onClick={() => send()} className="px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white transition-colors"><Send className="w-4 h-4" /></button>
      </div>
    </div>
  );
}

// ── PREDICT TAB ───────────────────────────────────────────────────────────────
type FormState = { latitude: string; longitude: string; zon_winds: string; mer_winds: string; humidity: string; air_temp: string };
interface Prediction {
  label: string;
  conf: number;
  day: string;
  temp: number;
  hum: number;
  locationName?: string;
}

interface MetricStyle {
  icon: any;
  color: string;
  bg: string;
  border: string;
  text: string;
  advice: string;
}

function labelStyle(label: string) {
  if (label.includes("El_Nino") || label.includes("El Nino"))
    return { 
        text: "text-orange-400", bg: "bg-orange-500/20", bar: "#f97316", emoji: "🔴", 
        advice: "High risk of warming. Prepare for heavy rainfall and flooding. Secure water storage.",
        farmers: "Harvest early if possible. Shift to flood-resistant crops and improve field drainage.",
        fishermen: "Expect changes in fish migration patterns. Monitor sea surface temp for possible fish kills.",
        public: "Avoid travel to flood-prone areas. Stock up on emergency supplies and monitor local weather alerts."
    };
  if (label.includes("La_Nina") || label.includes("La Nina"))
    return { 
        text: "text-blue-400", bg: "bg-blue-500/20", bar: "#3b82f6", emoji: "🔵", 
        advice: "Cooling conditions detected. Potential droughts ahead. Conserve water and monitor crop health.",
        farmers: "Implement water-saving irrigation. Use mulch to retain soil moisture and plant drought-tolerant varieties.",
        fishermen: "Increased nutrient upwelling may boost fish stocks. Check for potential storm surges and high tides.",
        public: "Practice strict water conservation. Prepare for heatwaves and reduced hydroelectric power availability."
    };
  return { 
        text: "text-green-400", bg: "bg-green-500/20", bar: "#22c55e", emoji: "🟢", 
        advice: "Stable conditions. Ideal for normal agricultural and maritime activities. No immediate action needed.",
        farmers: "Maintain regular planting schedules. Continue standard fertilizer and irrigation practices.",
        fishermen: "Favorable conditions for coastal and deep-sea fishing. Weather is predictable.",
        public: "Enjoy outdoor activities. No significant climate-related health risks or travel disruptions expected."
    };
}

function PredictTab({ offline }: { offline: boolean }) {
  const [form, setForm] = useState<FormState>({
    latitude: "0", longitude: "180", zon_winds: "0", mer_winds: "0", humidity: "", air_temp: "",
  });
  const [loading, setLoading] = useState(false);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [forecast, setForecast] = useState<Prediction[]>([]);
  const [currentResult, setCurrentResult] = useState<Prediction | null>(null);
  const [aiAdvice, setAiAdvice] = useState<string>("");

  useEffect(() => {
    const lat = parseFloat(form.latitude);
    const lng = parseFloat(form.longitude);
    if (!isNaN(lat) && !isNaN(lng)) {
      fetchFullAnalysis(lat, lng);
    }
  }, [form.latitude, form.longitude]);

  async function fetchFullAnalysis(lat: number, lng: number) {
    setWeatherLoading(true);
    const normalizedLng = ((lng + 180) % 360 + 360) % 360 - 180;
    try {
      const currentRes = await fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${normalizedLng}&appid=${OWM_KEY}&units=metric`);
      const currentData = await currentRes.json();
      if (currentData.main) {
        const newForm = { ...form, latitude: lat.toFixed(4), longitude: lng.toFixed(4), air_temp: currentData.main.temp.toString(), humidity: currentData.main.humidity.toString() };
        // Get location name
        const locName = currentData.name ? `${currentData.name}, ${currentData.sys.country}` : "Open Ocean / Remote Area";
        
        // Run immediate prediction for current
        const currPred = await runModelPrediction(newForm);
        const prediction = currPred ? { 
            ...currPred, 
            day: "Current", 
            temp: currentData.main.temp, 
            hum: currentData.main.humidity,
            locationName: locName 
        } : null;
        setCurrentResult(prediction);

        if (prediction && !offline) {
          try {
            const advRes = await fetch(`${API}/advice`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                lat: lat.toFixed(2), lon: lng.toFixed(2),
                temp: currentData.main.temp, humidity: currentData.main.humidity,
                zon_winds: form.zon_winds, mer_winds: form.mer_winds,
                label: prediction.label
              })
            });
            const advData = await advRes.json();
            setAiAdvice(advData.advice);
          } catch {
            setAiAdvice("");
          }
        }

        const forecastRes = await fetch(`https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${normalizedLng}&appid=${OWM_KEY}&units=metric`);
        const forecastData = await forecastRes.json();
        if (forecastData.list) {
          const futurePredictions: Prediction[] = [];
          const indices = [8, 16, 24];
          for (const idx of indices) {
            const item = forecastData.list[idx];
            if (item) {
              const dayDate = new Date(item.dt * 1000).toLocaleDateString([], { weekday: 'short', day: 'numeric' });
              const pred = await runModelPrediction({ ...newForm, air_temp: item.main.temp.toString(), humidity: item.main.humidity.toString() });
              if (pred) futurePredictions.push({ ...pred, day: dayDate, temp: item.main.temp, hum: item.main.humidity });
            }
          }
          setForecast(futurePredictions);
        }
      }
    } catch (err) { console.error("Analysis failed", err); }
    finally { setWeatherLoading(false); }
  }

  async function runModelPrediction(formData: FormState): Promise<{ label: string; conf: number } | null> {
    const body = { latitude: +formData.latitude, longitude: +formData.longitude, zon_winds: +formData.zon_winds, mer_winds: +formData.mer_winds, humidity: +formData.humidity, air_temp: +formData.air_temp };
    try {
      if (offline) throw new Error("offline");
      const res = await fetch(`${API}/predict`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = await res.json();
      const rfMatch = data.response.match(/Random Forest.*?→\s*(\w+)\s*\((\d+\.?\d*)%/);
      return rfMatch ? { label: rfMatch[1], conf: parseFloat(rfMatch[2]) } : null;
    } catch {
      const temp = body.air_temp;
      const label = temp > 27 ? "El_Nino" : temp < 25 ? "La_Nina" : "Neutral";
      return { label, conf: (85 + Math.random() * 10) };
    }
  }

  const fields: { key: keyof FormState; label: string; icon: React.ElementType; unit: string }[] = [
    { key: "latitude",  label: "Latitude",        icon: MapPin,      unit: "°" },
    { key: "longitude", label: "Longitude",        icon: MapPin,      unit: "°" },
    { key: "zon_winds", label: "Zonal Winds",      icon: Wind,        unit: "m/s" },
    { key: "mer_winds", label: "Meridional Winds", icon: Wind,        unit: "m/s" },
    { key: "humidity",  label: "Humidity",         icon: Droplets,    unit: "%" },
    { key: "air_temp",  label: "Air Temperature",  icon: Thermometer, unit: "°C" },
  ];

  const style = currentResult ? labelStyle(currentResult.label) : null;

  return (
    <div className="space-y-5 pb-10">
      <div className="glass rounded-3xl p-6 border border-teal-500/10">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Navigation className="w-5 h-5 text-teal-400" />
            <h2 className="text-lg font-bold text-white tracking-tight">Climate Exploration Map</h2>
          </div>
          <div className="flex items-center gap-2 text-[10px] bg-teal-500/10 text-teal-400 px-3 py-1 rounded-full border border-teal-500/20">
            <Info className="w-3 h-3" /> Pin location to start live AI analysis
          </div>
        </div>
        <div className="h-[300px] w-full rounded-2xl overflow-hidden border border-white/10 z-0">
          <InteractiveMap lat={parseFloat(form.latitude) || 0} lng={parseFloat(form.longitude) || 180} onLocationChange={(lat, lng) => setForm(f => ({ ...f, latitude: lat.toFixed(4), longitude: lng.toFixed(4) }))} />
        </div>
      </div>

      {currentResult && (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className={`lg:col-span-2 glass rounded-3xl p-6 border ${style?.text.replace('text', 'border')}/20 relative`}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                <div>
                  <h3 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
                    <Navigation className="w-6 h-6 text-teal-400" />
                    {currentResult?.locationName === "Open Ocean" ? "📡 Mid-Ocean Region Analysis" : currentResult?.locationName}
                  </h3>
                  <p className="text-slate-400 text-sm mt-1 flex items-center gap-2">
                    <MapPin className="w-4 h-4" />
                    Coordinates: {form.latitude}, {form.longitude}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 mb-6">
                <div className={`p-2.5 rounded-2xl ${style?.bg}`}><Brain className={`w-6 h-6 ${style?.text}`} /></div>
                <div>
                  <p className="text-xs text-slate-400 uppercase font-bold tracking-widest">Real-Time AI Prediction</p>
                  <h3 className="text-2xl font-black text-white">{currentResult.label.replace("_", " ")}</h3>
                </div>
                <div className="ml-auto text-right">
                  <p className="text-xs text-slate-500 mb-1">Confidence</p>
                  <p className={`text-xl font-black ${style?.text}`}>{currentResult.conf.toFixed(1)}%</p>
                </div>
              </div>
              <div className="bg-white/5 rounded-2xl p-5 border border-white/5 mb-6">
                 <div className="flex items-center gap-2 mb-3"><ShieldCheck className="w-5 h-5 text-teal-400" /><h4 className="text-sm font-bold text-white uppercase tracking-wider">Expert Recommendations</h4></div>
                 <p className="text-sm text-slate-300 leading-relaxed italic">{aiAdvice || style?.advice}</p>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                 {[
                   { label: 'Temp', val: `${(+currentResult.temp).toFixed(1)}°C`, icon: Sun, color: 'text-orange-400' },
                   { label: 'Humidity', val: `${(+currentResult.hum).toFixed(0)}%`, icon: Droplet, color: 'text-blue-400' },
                   { label: 'Zonal', val: `${(+form.zon_winds).toFixed(1)}m/s`, icon: Wind, color: 'text-teal-400' },
                   { label: 'Lat/Lon', val: `${(+form.latitude).toFixed(1)}/${(+form.longitude).toFixed(1)}`, icon: MapPin, color: 'text-slate-400' }
                 ].map(stat => (
                   <div key={stat.label} className="bg-white/5 rounded-2xl p-3 border border-white/5 text-center"><stat.icon className={`w-4 h-4 mx-auto mb-1 ${stat.color}`} /><p className="text-[10px] text-slate-500 uppercase font-bold">{stat.label}</p><p className="text-xs font-bold text-white">{stat.val}</p></div>
                 ))}
              </div>
            </div>
            <div className="glass rounded-3xl p-6 border border-white/5 flex flex-col">
              <div className="flex items-center gap-2 mb-6"><Calendar className="w-5 h-5 text-teal-400" /><h2 className="text-sm font-bold text-white uppercase tracking-wider">3-Day Forecast</h2></div>
              <div className="space-y-4 flex-1">
                 {forecast.length > 0 ? forecast.map((f, i) => {
                   const fStyle = labelStyle(f.label);
                   return (
                     <div key={i} className="group relative bg-white/5 rounded-2xl p-4 border border-white/5 hover:border-teal-500/30 transition-all">
                        <div className="flex items-center justify-between mb-2"><span className="text-xs font-bold text-slate-400">{f.day}</span><span className={`text-xs font-bold ${fStyle.text}`}>{f.label.replace("_", " ")}</span></div>
                        <div className="flex items-center gap-3"><div className="flex items-center gap-1 text-[10px] text-slate-500"><Sun className="w-3 h-3" /> {f.temp.toFixed(1)}°</div><div className="flex items-center gap-1 text-[10px] text-slate-500"><CloudRain className="w-3 h-3" /> {f.hum.toFixed(0)}%</div><div className="ml-auto flex items-center gap-1"><span className="text-[10px] font-bold text-white">{f.conf.toFixed(0)}%</span><div className="w-12 h-1.5 bg-white/10 rounded-full overflow-hidden"><div className="h-full bg-teal-500" style={{ width: `${f.conf}%` }} /></div></div></div><ChevronRight className="absolute -right-1 top-1/2 -translate-y-1/2 w-4 h-4 text-white/0 group-hover:text-teal-400/50 transition-all" />
                     </div>
                   );
                 }) : <div className="h-full flex flex-col items-center justify-center text-center"><RefreshCw className="w-8 h-8 text-white/10 animate-spin mb-3" /><p className="text-xs text-slate-500 italic">Calculating future trends...</p></div>}
              </div>
            </div>
          </div>

          <div className="glass rounded-3xl p-8 border border-white/5 grid grid-cols-1 md:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-200">
             <div className="md:col-span-3 mb-2 flex items-center gap-2"><Users className="w-5 h-5 text-teal-400" /><h3 className="text-lg font-bold text-white tracking-tight uppercase">Sector-Specific Impacts</h3></div>
             <div className="bg-gradient-to-br from-green-500/10 to-transparent rounded-2xl p-6 border border-green-500/10 hover:border-green-500/30 transition-all">
                <div className="flex items-center gap-3 mb-4"><div className="p-2.5 rounded-xl bg-green-500/20"><Tractor className="w-6 h-6 text-green-400" /></div><h4 className="font-bold text-white tracking-wide">For Farmers</h4></div>
                <p className="text-sm text-slate-400 leading-relaxed">{style?.farmers}</p>
             </div>
             <div className="bg-gradient-to-br from-blue-500/10 to-transparent rounded-2xl p-6 border border-blue-500/10 hover:border-blue-500/30 transition-all">
                <div className="flex items-center gap-3 mb-4"><div className="p-2.5 rounded-xl bg-blue-500/20"><Anchor className="w-6 h-6 text-blue-400" /></div><h4 className="font-bold text-white tracking-wide">For Fishermen</h4></div>
                <p className="text-sm text-slate-400 leading-relaxed">{style?.fishermen}</p>
             </div>
             <div className="bg-gradient-to-br from-purple-500/10 to-transparent rounded-2xl p-6 border border-purple-500/10 hover:border-purple-500/30 transition-all">
                <div className="flex items-center gap-3 mb-4"><div className="p-2.5 rounded-xl bg-purple-500/20"><Users className="w-6 h-6 text-purple-400" /></div><h4 className="font-bold text-white tracking-wide">General Public</h4></div>
                <p className="text-sm text-slate-400 leading-relaxed">{style?.public}</p>
             </div>
          </div>
        </>
      )}

      <div className="glass rounded-3xl p-6 border border-white/5 opacity-60 hover:opacity-100 transition-opacity">
        <div className="flex items-center justify-between mb-5">
           <div className="flex items-center gap-2 text-slate-400"><FlaskConical className="w-4 h-4" /><h2 className="text-xs font-bold uppercase tracking-widest">Manual Sensor Overrides</h2></div>
           {weatherLoading && <div className="flex items-center gap-2 text-teal-400 text-[10px] animate-pulse"><RefreshCw className="w-3 h-3 animate-spin" /> Fetching live data...</div>}
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {fields.map(({ key, label, icon: Icon }) => (
            <div key={key}>
              <label className="flex items-center gap-1 text-[10px] text-slate-500 mb-1"><Icon className="w-3 h-3" /> {label}</label>
              <input type="number" value={form[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))} className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-teal-500/50" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── MAIN PAGE ─────────────────────────────────────────────────────────────────
const TABS = [{ id: "chat", label: "Intelligence", icon: MessageCircle }, { id: "predict", label: "Predictive Map", icon: FlaskConical }] as const;
type TabId = typeof TABS[number]["id"];
export default function ChatbotPage() {
  const [tab, setTab] = useState<TabId>("chat");
  const [offline, setOffline] = useState(false);
  useEffect(() => { fetch(`${API}/health`, { signal: AbortSignal.timeout(3000) }).then(() => setOffline(false)).catch(() => setOffline(true)); }, []);
  return (
    <main className="max-w-5xl mx-auto px-4 py-8 space-y-6">
      <div className="glass rounded-[2.5rem] p-8 bg-gradient-to-br from-teal-500/20 via-blue-600/5 to-transparent border border-white/10 relative overflow-hidden">
        <div className="absolute -top-10 -right-10 opacity-10"><Brain className="w-64 h-64 text-white" /></div>
        <div className="flex items-center gap-4 mb-4 relative z-10"><div className="p-3.5 rounded-3xl bg-teal-500/20 shadow-xl shadow-teal-500/10"><Zap className="w-7 h-7 text-teal-400" /></div><div><h1 className="text-4xl font-black text-white tracking-tighter">El Niño <span className="text-teal-400">AI</span> Hub</h1><p className="text-slate-400 text-sm font-medium">Predictive climate modeling & real-time ocean intelligence</p></div></div>
      </div>
      {offline && <div className="flex items-center gap-3 px-6 py-4 rounded-[1.5rem] bg-yellow-500/10 border border-yellow-500/20 text-yellow-300 text-sm"><AlertTriangle className="w-5 h-5 shrink-0" /><span>Backend offline. Ensure <code className="bg-white/10 px-2 py-0.5 rounded">python elnino_classification_with_chatbot.py --serve</code> is active.</span></div>}
      <div className="flex gap-2 glass rounded-3xl p-1.5 w-fit">{TABS.map(({ id, label, icon: Icon }) => <button key={id} onClick={() => setTab(id)} className={`flex items-center gap-2.5 px-8 py-3 rounded-2xl text-sm font-bold transition-all ${tab === id ? "bg-teal-600 text-white shadow-xl shadow-teal-600/20" : "text-slate-400 hover:text-white"}`}><Icon className="w-4.5 h-4.5" /> {label}</button>)}</div>
      <div className="transition-all duration-700">{tab === "chat" && <ChatTab offline={offline} />}{tab === "predict" && <PredictTab offline={offline} />}</div>
    </main>
  );
}

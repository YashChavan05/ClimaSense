"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity, BarChart2, Brain, Map, Layers, GitCompare, Cpu, TrendingUp, MessageSquare } from "lucide-react";

const navItems = [
  { href: "/",              label: "Overview",       icon: Activity   },
  { href: "/chatbot",       label: "AI Hub",         icon: MessageSquare },
  { href: "/classification",label: "Classification", icon: BarChart2  },
  { href: "/clustering",    label: "Clustering",     icon: Map        },
  { href: "/ann",           label: "ANN",            icon: Brain      },
  { href: "/dnn",           label: "DNN",            icon: Layers     },
  { href: "/cnn",           label: "CNN",            icon: Cpu        },
  { href: "/lstm",          label: "LSTM",           icon: TrendingUp },
  { href: "/comparison",    label: "Comparison",     icon: GitCompare },
];

export default function Navbar() {
  const pathname = usePathname();
  return (
    <header className="glass border-b border-white/5 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center">
            <Activity className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-base font-bold text-white">El Niño AI</h1>
            <p className="text-xs text-slate-400 hidden sm:block">8-Model Ocean Climate Dashboard</p>
          </div>
        </div>
        <nav className="flex items-center gap-1 flex-wrap">
          {navItems.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                pathname === href ? "bg-blue-600 text-white shadow-lg" : "text-slate-400 hover:text-white hover:bg-white/5"
              }`}>
              <Icon className="w-3.5 h-3.5" />
              <span className="hidden md:inline">{label}</span>
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}

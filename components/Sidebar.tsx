"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, LineChart, Star, Settings, Activity, LogOut } from "lucide-react";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/analysis", label: "Technical Analysis", icon: LineChart },
  { href: "/watchlist", label: "Watchlist", icon: Star },
  { href: "/settings", label: "Settings", icon: Settings },
];

export default function Sidebar({ className = "" }: { className?: string }) {
  const pathname = usePathname();

  return (
    <aside className={`hidden md:flex flex-col w-60 shrink-0 border-r border-line bg-surface h-full py-5 overflow-hidden select-none ${className}`}>
      <div className="flex items-center gap-2.5 px-5 mb-7">
        <div className="w-8 h-8 rounded-[8px] bg-gradient-to-br from-accent to-accent2 flex items-center justify-center text-white flex-shrink-0">
          <Activity size={16} strokeWidth={2.5} />
        </div>
        <span className="font-display text-[15px] font-bold tracking-tight">CryptoSense AI</span>
      </div>

      <nav className="flex flex-col gap-1 px-3">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = pathname?.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-[9px] text-[13.5px] font-medium transition-colors ${
                active ? "bg-accent text-white" : "text-muted hover:text-text hover:bg-surface2"
              }`}
            >
              <Icon size={17} strokeWidth={2} />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto px-3 pt-4">
        <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-[9px] text-[13.5px] font-medium text-muted">
          <LogOut size={17} strokeWidth={2} />
          No account needed
        </div>
      </div>
    </aside>
  );
}

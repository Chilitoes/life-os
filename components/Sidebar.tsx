"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Calendar,
  CheckSquare,
  DollarSign,
  Repeat2,
  FileText,
  Target,
  Sparkles,
  X,
} from "lucide-react";
import { clsx } from "clsx";

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/calendar", label: "Calendar", icon: Calendar },
  { href: "/tasks", label: "Tasks", icon: CheckSquare },
  { href: "/expenses", label: "Expenses", icon: DollarSign },
  { href: "/habits", label: "Habits", icon: Repeat2 },
  { href: "/notes", label: "Notes", icon: FileText },
  { href: "/goals", label: "Goals", icon: Target },
];

interface Props {
  isOpen?: boolean;
  onClose?: () => void;
}

export default function Sidebar({ isOpen = false, onClose }: Props) {
  const pathname = usePathname();

  return (
    <aside
      className={clsx(
        "flex flex-col flex-shrink-0 bg-bg-card border-r border-bg-border",
        // Mobile: fixed overlay drawer
        "fixed inset-y-0 left-0 z-50 w-72 transition-transform duration-300 ease-in-out",
        // Desktop: static in flex row, always visible
        "md:relative md:w-56 md:z-auto md:translate-x-0 md:min-h-screen",
        // Mobile toggle
        isOpen ? "translate-x-0" : "-translate-x-full"
      )}
    >
      {/* Logo */}
      <div className="px-5 py-5 border-b border-bg-border flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center">
            <Sparkles size={16} className="text-white" />
          </div>
          <div>
            <div className="text-text-primary font-semibold text-sm leading-tight">Life OS</div>
            <div className="text-text-muted text-[10px] leading-tight">Personal System</div>
          </div>
        </div>
        {/* Close button — mobile only */}
        <button
          onClick={onClose}
          className="md:hidden w-8 h-8 flex items-center justify-center rounded-lg hover:bg-bg-hover text-text-muted hover:text-text-primary transition-colors"
          aria-label="Close menu"
        >
          <X size={18} />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        <p className="section-title px-2 mb-3">Menu</p>
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              onClick={onClose}
              className={clsx(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all",
                active
                  ? "bg-accent/20 text-accent"
                  : "text-text-secondary hover:text-text-primary hover:bg-bg-hover"
              )}
            >
              <Icon size={16} className={active ? "text-accent" : ""} />
              {label}
              {active && (
                <div className="ml-auto w-1.5 h-1.5 rounded-full bg-accent" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-4 py-4 border-t border-bg-border">
        <div className="text-text-muted text-[10px] text-center">
          Powered by Local AI
        </div>
      </div>
    </aside>
  );
}

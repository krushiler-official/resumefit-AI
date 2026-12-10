import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Menu, Sparkles, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-12">
        {/* Logo */}
        <a href="#top" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600 text-white shadow-lg shadow-violet-200">
            <Sparkles size={21} />
          </div>
          <div>
            <div className="text-lg font-extrabold tracking-tight">
              ResumeFit<span className="text-violet-600"> AI</span>
            </div>
            <div className="text-[10px] font-semibold uppercase tracking-[2px] text-slate-400">
              Your career copilot
            </div>
          </div>
        </a>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-8 text-sm font-medium text-slate-500 md:flex">
          <a href="#analyzer" className="transition hover:text-violet-700">Analyzer</a>
          <a href="#how-it-works" className="transition hover:text-violet-700">How it works</a>
          <a href="#report" className="transition hover:text-violet-700">Report</a>
        </nav>

        {/* Desktop right actions */}
        <div className="hidden items-center gap-2 md:flex">
          <Link
            to="/history"
            className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-blue-50 hover:text-blue-700"
          >
            History
          </Link>
          {user && (
            <span className="text-sm text-slate-400">Hi, {user.name}</span>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-red-50 hover:text-red-600"
          >
            Sign out
          </button>
          <div className="hidden items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 sm:flex">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            AI-powered
          </div>
        </div>

        {/* Mobile hamburger */}
        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="rounded-xl border border-slate-200 p-2 md:hidden"
          aria-label="Toggle navigation"
        >
          {mobileOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <nav className="grid gap-1 border-t border-slate-100 bg-white p-4 md:hidden">
          {[
            ["Analyzer", "#analyzer"],
            ["How it works", "#how-it-works"],
            ["Report", "#report"],
          ].map(([label, href]) => (
            <a
              key={href}
              href={href}
              className="rounded-lg p-3 hover:bg-slate-50"
              onClick={() => setMobileOpen(false)}
            >
              {label}
            </a>
          ))}
          <Link
            to="/history"
            className="rounded-lg p-3 hover:bg-slate-50"
            onClick={() => setMobileOpen(false)}
          >
            Analysis History
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-lg p-3 text-left text-red-600 hover:bg-red-50"
          >
            Sign out
          </button>
        </nav>
      )}
    </header>
  );
}

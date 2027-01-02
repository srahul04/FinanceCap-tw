"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Activity, BarChart3, BookOpen, Check, ChevronDown, Cpu, Eye, EyeOff, FileText, LogIn, LogOut, Mail, Moon, Shield, Sun, User } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { getSupabaseClient } from "@/lib/supabase";
import { t } from "@/lib/i18n";
import { SecurityModal } from "./SecurityModal";
import { FloatingSelectionToolbar } from "./FloatingSelectionToolbar";
import { PwaInstallButton } from "./PwaInstallButton";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const {
    lang,
    theme,
    scenario,
    killSwitch,
    isLoggedIn,
    privacyMode,
    userName,
    userEmail,
    setLang,
    setTheme,
    setScenario,
    toggleKillSwitch,
    togglePrivacyMode,
    logoutUser,
    loginUser,
    tickQuotes,
  } = useAppStore();

  useEffect(() => {
    const supabase = getSupabaseClient();
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      const email = data.session?.user?.email;
      if (email) {
        const s = useAppStore.getState();
        loginUser(s.accountId, s.certPath, s.autoLoginDaily, email, email.split("@")[0]);
      }
    });
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_OUT") {
        logoutUser();
      } else if (session?.user?.email) {
        const s = useAppStore.getState();
        loginUser(
          s.accountId,
          s.certPath,
          s.autoLoginDaily,
          session.user.email,
          session.user.email.split("@")[0]
        );
      }
    });
    return () => {
      sub.subscription.unsubscribe();
    };
  }, [loginUser, logoutUser]);

  const handleLogout = async () => {
    const supabase = getSupabaseClient();
    if (supabase) await supabase.auth.signOut().catch(() => undefined);
    logoutUser();
    setAcctOpen(false);
  };

  const [mounted, setMounted] = useState(false);
  const [secOpen, setSecOpen] = useState(false);
  const [scenOpen, setScenOpen] = useState(false);
  const [acctOpen, setAcctOpen] = useState(false);
  const scenRef = useRef<HTMLDivElement | null>(null);
  const acctRef = useRef<HTMLDivElement | null>(null);
  const [clock, setClock] = useState("13:24:00");
  const text = t(lang);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (scenRef.current && !scenRef.current.contains(e.target as Node)) {
        setScenOpen(false);
      }
      if (acctRef.current && !acctRef.current.contains(e.target as Node)) {
        setAcctOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setScenOpen(false);
        setAcctOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const scenarioOptions: Array<{ value: typeof scenario; label: string }> = [
    { value: "normal", label: text.scenNormal },
    { value: "vol", label: text.scenVol },
    { value: "squeeze", label: text.scenSqueeze },
    { value: "dup", label: text.scenDup },
  ];
  const activeScenarioLabel =
    scenarioOptions.find((o) => o.value === scenario)?.label ?? text.scenNormal;

  useEffect(() => {
    setMounted(true);
    setClock(new Date().toTimeString().slice(0, 8));
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  useEffect(() => {
    const id = setInterval(() => {
      tickQuotes();
      setClock(new Date().toTimeString().slice(0, 8));
    }, 3500);
    return () => clearInterval(id);
  }, [tickQuotes]);

  // #01 Circular ViewTransition reveal on theme switch
  const handleThemeToggle = (e: React.MouseEvent<HTMLButtonElement>) => {
    const next = theme === "dark" ? "light" : "dark";
    const x = e.clientX;
    const y = e.clientY;
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => { ready: Promise<void> };
    };

    if (!doc.startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setTheme(next);
      return;
    }

    const transition = doc.startViewTransition(() => {
      document.documentElement.classList.toggle("dark", next === "dark");
      setTheme(next);
    });
    transition.ready.then(() => {
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${endRadius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 450,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          pseudoElement: "::view-transition-new(root)",
        }
      );
    });
  };

  const navItems = [
    { href: "/", label: text.navArb, shortLabel: lang === "zh" ? "套利" : "Arb", icon: BarChart3 },
    { href: "/market", label: text.navMarket, shortLabel: lang === "zh" ? "看盤" : "Watch", icon: Activity },
    { href: "/strategy", label: text.navStrategy, shortLabel: lang === "zh" ? "策略" : "Sim", icon: Cpu },
    { href: "/guide", label: lang === "zh" ? "指標說明" : "Guide", shortLabel: lang === "zh" ? "說明" : "Guide", icon: BookOpen },
    { href: "/login", label: lang === "zh" ? "登入" : "Login", shortLabel: lang === "zh" ? "登入" : "Login", icon: LogIn },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Symmetrical Hairline Header */}
      <header
        className="sticky top-0 z-40 border-b backdrop-blur-md"
        style={{
          backgroundColor: theme === "dark" ? "rgba(11,14,20,0.88)" : "rgba(248,249,251,0.9)",
          borderColor: "var(--border)",
        }}
      >
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 h-14 flex items-center justify-between gap-4">
          {/* Left: Brand & Mode */}
          <div className="flex items-center gap-4 min-w-0">
            <Link href="/" className="flex items-center gap-2.5 shrink-0">
              <span
                className="w-2 h-2 rounded-full live-dot"
                style={{ backgroundColor: killSwitch ? "var(--down)" : "var(--up)" }}
              />
              <span className="font-semibold text-sm tracking-tight">{text.brand}</span>
            </Link>

            <span className="hidden md:inline-block h-4 w-[1px]" style={{ backgroundColor: "var(--border)" }} />

            <div className="hidden md:flex items-center gap-2 text-xs num">
              <span style={{ color: "var(--up)" }}>● {text.simMode}</span>
              <span style={{ color: "var(--fg-subtle)" }}>/</span>
              <span style={{ color: "var(--down)" }}>{text.liveLocked}</span>
            </div>
          </div>

          {/* Right: Language (CH/EN ONLY), Theme, Cert Check, Kill Switch */}
          <div className="flex items-center gap-2 sm:gap-3 text-xs">
            <span className="hidden lg:inline num" style={{ color: "var(--fg-subtle)" }}>
              {mounted ? clock : "13:24:00"}
            </span>

            {/* Custom themed Scenario dropdown (100% readable in Dark & Light) */}
            <div ref={scenRef} className="relative hidden sm:block">
              <button
                type="button"
                onClick={() => setScenOpen((v) => !v)}
                aria-expanded={scenOpen}
                aria-label={text.scenarioLabel}
                className="inline-flex items-center justify-between gap-2 min-w-[140px] px-2.5 py-1 border text-xs font-medium transition-colors"
                style={{
                  borderColor: scenario !== "normal" ? "var(--warn)" : "var(--border)",
                  backgroundColor: "var(--surface)",
                  color: "var(--fg)",
                }}
              >
                <span className="truncate">{activeScenarioLabel}</span>
                <ChevronDown
                  size={13}
                  className="shrink-0 transition-transform duration-150"
                  style={{
                    color: "var(--fg-muted)",
                    transform: scenOpen ? "rotate(180deg)" : "rotate(0deg)",
                  }}
                />
              </button>

              {scenOpen && (
                <div
                  role="listbox"
                  className="absolute right-0 mt-1 w-48 border shadow-lg z-50 py-1"
                  style={{
                    backgroundColor: "var(--surface)",
                    borderColor: "var(--border-strong)",
                  }}
                >
                  {scenarioOptions.map((opt) => {
                    const active = opt.value === scenario;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        role="option"
                        aria-selected={active}
                        onClick={() => {
                          setScenario(opt.value);
                          setScenOpen(false);
                        }}
                        className="w-full px-3 py-2 text-left text-xs flex items-center justify-between gap-2 hover:bg-[var(--surface-subtle)] transition-colors"
                        style={{
                          color: active ? "var(--accent)" : "var(--fg)",
                          fontWeight: active ? 600 : 400,
                        }}
                      >
                        <span>{opt.label}</span>
                        {active && <Check size={13} style={{ color: "var(--accent)" }} />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setLang(lang === "zh" ? "en" : "zh")}
              className="px-2.5 py-1 border font-medium transition-colors"
              style={{ borderColor: "var(--border)" }}
            >
              {lang === "zh" ? "EN" : "繁中"}
            </button>

            <button
              type="button"
              onClick={handleThemeToggle}
              aria-label="Toggle theme"
              className="p-1.5 border transition-transform duration-300"
              style={{
                borderColor: "var(--border)",
                transform: theme === "dark" ? "rotate(0deg)" : "rotate(180deg)",
              }}
            >
              {theme === "dark" ? <Sun size={14} /> : <Moon size={14} />}
            </button>

            <PwaInstallButton />

            <button
              type="button"
              onClick={() => setSecOpen(true)}
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 border font-medium transition-colors"
              style={{ borderColor: "var(--border)", color: "var(--accent)" }}
            >
              <Shield size={13} />
              <span>{text.certCheck}</span>
            </button>

            <button
              type="button"
              onClick={toggleKillSwitch}
              className="px-3 py-1 font-medium border transition-colors"
              style={{
                borderColor: killSwitch ? "var(--down)" : "var(--border-strong)",
                backgroundColor: killSwitch ? "var(--down)" : "transparent",
                color: killSwitch ? "#ffffff" : "var(--down)",
              }}
            >
              {killSwitch ? text.resume : text.killSwitch}
            </button>

            {/* Top-Right Account / Login Status Control */}
            <div ref={acctRef} className="relative">
              {isLoggedIn ? (
                <>
                  <button
                    type="button"
                    onClick={() => setAcctOpen((v) => !v)}
                    aria-label="Account menu"
                    className="inline-flex items-center gap-1.5 pl-1 pr-2 py-0.5 border text-xs transition-colors"
                    style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)" }}
                  >
                    <img
                      src="/images/profile.jpg"
                      alt={userName}
                      className="w-6 h-6 rounded-full object-cover object-top shrink-0"
                    />
                    <span className="hidden lg:inline font-medium">{userName}</span>
                    <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: "var(--up)" }} />
                  </button>

                  {acctOpen && (
                    <div
                      className="absolute right-0 mt-1.5 w-56 border shadow-lg z-50 py-1 text-xs"
                      style={{ backgroundColor: "var(--surface)", borderColor: "var(--border-strong)" }}
                    >
                      <div className="px-3 py-2 border-b" style={{ borderColor: "var(--border)" }}>
                        <div className="font-semibold">{userName}</div>
                        <div className="text-[11px] num truncate" style={{ color: "var(--fg-subtle)" }}>
                          {userEmail}
                        </div>
                      </div>
                      <Link
                        href="/account"
                        onClick={() => setAcctOpen(false)}
                        className="px-3 py-2 flex items-center gap-2 hover:bg-[var(--surface-subtle)]"
                      >
                        <User size={13} />
                        <span>{lang === "zh" ? "個人投資組合與資金" : "Profile & Portfolio"}</span>
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          togglePrivacyMode();
                          setAcctOpen(false);
                        }}
                        className="w-full px-3 py-2 flex items-center gap-2 hover:bg-[var(--surface-subtle)] text-left"
                      >
                        {privacyMode ? <Eye size={13} /> : <EyeOff size={13} />}
                        <span>{privacyMode ? (lang === "zh" ? "顯示金額" : "Show Balances") : lang === "zh" ? "隱私模式（隱藏金額）" : "Privacy Mode"}</span>
                      </button>
                      <Link
                        href="/terms"
                        onClick={() => setAcctOpen(false)}
                        className="px-3 py-2 flex items-center gap-2 hover:bg-[var(--surface-subtle)]"
                      >
                        <FileText size={13} />
                        <span>{lang === "zh" ? "使用者協議與風險" : "Terms & Risk"}</span>
                      </Link>
                      <a
                        href="mailto:support@financecap.com?subject=FinanceCap-tw%20Support"
                        onClick={() => setAcctOpen(false)}
                        className="px-3 py-2 flex items-center gap-2 hover:bg-[var(--surface-subtle)]"
                      >
                        <Mail size={13} />
                        <span>{lang === "zh" ? "聯絡客服" : "Contact Support"}</span>
                      </a>
                      <div className="border-t my-1" style={{ borderColor: "var(--border)" }} />
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full px-3 py-2 flex items-center gap-2 hover:bg-[var(--surface-subtle)] text-left"
                        style={{ color: "var(--down)" }}
                      >
                        <LogOut size={13} />
                        <span>{lang === "zh" ? "登出帳戶" : "Sign Out"}</span>
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <Link
                  href="/login"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 border text-xs font-medium"
                  style={{ borderColor: "var(--border)", color: "var(--fg)" }}
                >
                  <LogIn size={13} />
                  <span className="hidden lg:inline">{lang === "zh" ? "登入" : "Sign In"}</span>
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Symmetrical Hairline Sub-Navigation (Desktop) */}
        <nav className="hidden md:block border-t" style={{ borderColor: "var(--border)" }}>
          <div className="max-w-[1440px] mx-auto px-5 sm:px-8 flex items-center justify-between overflow-x-auto">
            <div className="flex items-center gap-6">
              {navItems.map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="relative py-2.5 text-xs font-medium whitespace-nowrap flex items-center gap-2 transition-colors"
                    style={{ color: active ? "var(--fg)" : "var(--fg-muted)" }}
                  >
                    <span>{item.label}</span>
                    {active && (
                      <motion.span
                        layoutId="activeNavUnderline"
                        transition={{ type: "spring", stiffness: 520, damping: 38 }}
                        className="absolute bottom-0 left-0 right-0 h-[2px]"
                        style={{ backgroundColor: "var(--accent)" }}
                      />
                    )}
                  </Link>
                );
              })}
            </div>

            <div className="hidden md:flex items-center gap-4 text-[11px] num" style={{ color: "var(--fg-subtle)" }}>
              <span>{text.settlement}: 2027-01-20</span>
            </div>
          </div>
        </nav>
      </header>

      {/* Main Fluid Open Canvas */}
      <motion.main
        key={pathname}
        initial={{ opacity: 0, y: 5 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-8 py-5 pb-24 md:pb-6"
      >
        {children}
      </motion.main>

      {/* Minimal Footer */}
      <footer
        className="hidden md:block border-t py-4 text-[11px]"
        style={{ borderColor: "var(--border)", color: "var(--fg-subtle)" }}
      >
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 flex flex-wrap items-center justify-between gap-2">
          <span>FinanceCap · Taiwan Stock–Futures Arbitrage &amp; Simulation Suite</span>
          <span className="num">SIM ONLY · No LIVE execution enabled</span>
        </div>
      </footer>

      {/* Mobile Bottom Navigation Bar (thumb-friendly PWA navigation) */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t backdrop-blur-md grid grid-cols-5"
        style={{
          backgroundColor: theme === "dark" ? "rgba(11,14,20,0.92)" : "rgba(248,249,251,0.94)",
          borderColor: "var(--border)",
          paddingBottom: "env(safe-area-inset-bottom)",
        }}
      >
        {navItems.map((item) => {
          const active = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="relative py-2.5 flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors"
              style={{ color: active ? "var(--accent)" : "var(--fg-muted)" }}
            >
              {active && (
                <motion.span
                  layoutId="mobileNavIndicator"
                  transition={{ type: "spring", stiffness: 520, damping: 38 }}
                  className="absolute top-0 left-3 right-3 h-[2px]"
                  style={{ backgroundColor: "var(--accent)" }}
                />
              )}
              <Icon size={17} />
              <span>{item.shortLabel}</span>
            </Link>
          );
        })}
      </nav>

      <FloatingSelectionToolbar />
      <SecurityModal open={secOpen} onClose={() => setSecOpen(false)} />
    </div>
  );
}

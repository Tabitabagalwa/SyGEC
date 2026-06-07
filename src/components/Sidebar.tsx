/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import {
  LayoutDashboard,
  Users,
  Baby,
  HeartOff,
  Heart,
  Globe,
  FileCheck,
  BarChart3,
  Bot,
  Settings,
  ChevronLeft,
  ChevronRight,
  Building,
  Fingerprint,
  X,
  LogOut
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { translations, Language } from "../lib/translation";

interface SidebarProps {
  currentTab: string;
  onTabChange: (tab: string) => void;
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
  pendingCounts: {
    births: number;
    deaths: number;
    marriages: number;
    citizenship: number;
    singleStatus?: number;
  };
  lang: Language;
  mobileMenuOpen?: boolean;
  setMobileMenuOpen?: (open: boolean) => void;
  onSignOut?: () => void;
}

export default function Sidebar({
  currentTab,
  onTabChange,
  collapsed,
  setCollapsed,
  pendingCounts,
  lang,
  mobileMenuOpen,
  setMobileMenuOpen,
  onSignOut
}: SidebarProps) {
  const t = translations[lang || "fr"];

  // On mobile view, force-disable collapsed display to render full text labels beautifully
  const isMobileView = mobileMenuOpen === true;
  const isCollapsedNow = collapsed && !isMobileView;

  const menuItems = [
    { id: "dashboard", label: t.nav_dashboard, icon: LayoutDashboard },
    { id: "citizens", label: t.nav_citizens, icon: Users },
    { id: "births", icon: Baby, label: t.nav_births, badge: pendingCounts.births },
    { id: "deaths", icon: HeartOff, label: t.nav_deaths, badge: pendingCounts.deaths },
    { id: "marriages", icon: Heart, label: t.nav_marriages, badge: pendingCounts.marriages },
    { id: "single-status", icon: Fingerprint, label: t.nav_single_status, badge: pendingCounts.singleStatus },
    { id: "citizenship", label: t.nav_citizenship, icon: Globe, badge: pendingCounts.citizenship },
    { id: "certificates", label: t.nav_certificates, icon: FileCheck },
    { id: "reports", label: t.nav_reports, icon: BarChart3 },
    { id: "assistant", label: t.nav_assistant, icon: Bot, isAIEffect: true },
    { id: "admin", label: t.nav_admin, icon: Settings },
  ];

  return (
    <>
      {/* Mobile Drawer Backdrop */}
      {mobileMenuOpen && (
        <div
          id="mobile-sidebar-backdrop"
          className="fixed inset-0 bg-[#03060E]/80 backdrop-blur-xs z-40 md:hidden transition-opacity"
          onClick={() => setMobileMenuOpen && setMobileMenuOpen(false)}
        />
      )}

      <div
        id="sidebar-container"
        className={`bg-[#0B0D15]/98 text-slate-300 transition-all duration-300 flex flex-col border-r border-slate-800/80 backdrop-blur-md select-none 
          fixed md:relative inset-y-0 left-0 z-50 md:z-auto h-screen md:h-auto flex-shrink-0
          ${isCollapsedNow ? "md:w-20" : "w-64"} 
          ${mobileMenuOpen ? "translate-x-0 w-64" : "-translate-x-full md:translate-x-0"}`}
      >
        {/* Sidebar Header */}
        <div id="sidebar-header" className="p-4 flex items-center justify-between border-b border-slate-800/60 h-16">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="p-2 bg-orange-600 text-white rounded-lg shadow-md shadow-orange-950/20 flex-shrink-0">
              <Building className="w-5 h-5 font-bold" />
            </div>
            {!isCollapsedNow && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                className="flex flex-col"
              >
                <span className="font-sans font-extrabold text-[15px] tracking-wide text-white uppercase whitespace-nowrap">
                  {t.system_title}
                </span>
                <span className="text-[9px] text-orange-500 uppercase tracking-widest font-mono font-bold">
                  Civil Status Core
                </span>
              </motion.div>
            )}
          </div>
    
          {/* Collapse toggle on desktop & Close button on mobile */}
          <button
            id="sidebar-toggle-btn"
            onClick={() => {
              if (mobileMenuOpen && setMobileMenuOpen) {
                setMobileMenuOpen(false);
              } else {
                setCollapsed(!collapsed);
              }
            }}
            className="p-1 px-1.5 rounded-md hover:bg-slate-800/80 text-slate-300 border border-transparent hover:border-slate-700/50 transition-all cursor-pointer"
            title={mobileMenuOpen ? "Fermer le menu" : (collapsed ? "Expand sidebar" : "Collapse sidebar")}
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5 text-slate-400 hover:text-white md:hidden" />
            ) : (
              <span className="hidden md:block">
                {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
              </span>
            )}
          </button>
        </div>
    
        {/* Navigation List */}
        <nav id="sidebar-nav" className="flex-1 py-4 px-3 overflow-y-auto space-y-1">
          {menuItems.map((item) => {
            const IconComponent = item.icon;
            const isActive = currentTab === item.id;
            
            return (
              <button
                id={`nav-item-${item.id}`}
                key={item.id}
                onClick={() => {
                  onTabChange(item.id);
                  if (setMobileMenuOpen) {
                    setMobileMenuOpen(false);
                  }
                }}
                className={`w-full flex items-center rounded-lg p-3 text-sm font-medium transition-all group relative cursor-pointer ${
                  isActive
                    ? item.isAIEffect
                      ? "bg-amber-500/10 text-amber-400 font-bold border-l-4 border-amber-500"
                      : "bg-orange-500/10 text-orange-400 font-bold border-l-4 border-orange-500"
                    : item.isAIEffect
                    ? "text-amber-500/80 hover:bg-slate-800/40 hover:text-amber-400"
                    : "text-slate-400 hover:bg-slate-800/50 hover:text-white"
                }`}
              >
                <div className="flex items-center gap-3 w-full">
                  <IconComponent
                    className={`w-5 h-5 flex-shrink-0 transition-transform group-hover:scale-105 ${
                      isActive 
                        ? item.isAIEffect ? "text-amber-400" : "text-orange-500" 
                        : "text-slate-400 group-hover:text-slate-200"
                    }`}
                  />
                  {!isCollapsedNow && (
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="truncate font-sans font-medium text-left mr-auto"
                    >
                      {item.label}
                    </motion.span>
                  )}
                </div>
    
                {/* Notification Badge */}
                {!isCollapsedNow && item.badge !== undefined && item.badge > 0 && (
                  <span className="ml-auto bg-orange-600 text-white font-sans font-bold text-[10px] px-2 py-0.5 rounded-full animate-pulse shadow-sm">
                    {item.badge}
                  </span>
                )}
    
                {/* Collapsed Badge Indicator */}
                {isCollapsedNow && item.badge !== undefined && item.badge > 0 && (
                  <span className="absolute top-1 right-2 w-2 h-2 bg-orange-500 rounded-full animate-ping" />
                )}
    
                {/* Hover Tooltip when collapsed */}
                {isCollapsedNow && (
                  <div className="absolute left-full ml-4 px-2.5 py-1.5 bg-[#0e0f14] text-white text-xs font-sans rounded shadow-xl border border-slate-800 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-200 whitespace-nowrap z-50">
                    {item.label}
                    {item.badge !== undefined && item.badge > 0 && ` (${item.badge} ${lang === "fr" ? "En attente" : "Pending"})`}
                  </div>
                )}
              </button>
            );
          })}
        </nav>

        {/* Support for explicit sign out / disconnect action */}
        {onSignOut && (
          <div className="px-3 py-2 border-t border-slate-800/40">
            <button
              id="sidebar-logout-btn"
              onClick={onSignOut}
              className="w-full flex items-center rounded-lg p-3 text-sm font-medium transition-all group relative cursor-pointer text-rose-400 hover:bg-rose-950/15 hover:text-rose-300"
            >
              <div className="flex items-center gap-3 w-full">
                <LogOut className="w-5 h-5 flex-shrink-0 text-rose-500 group-hover:scale-105 transition-transform" />
                {!isCollapsedNow && (
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="truncate font-sans font-semibold mr-auto"
                  >
                    {lang === "fr" ? "Se déconnecter" : "Log Out"}
                  </motion.span>
                )}
              </div>

              {/* Hover Tooltip when collapsed */}
              {isCollapsedNow && (
                <div className="absolute left-full ml-4 px-2.5 py-1.5 bg-[#0e0f14] text-rose-400 text-xs font-sans rounded shadow-xl border border-slate-800 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-200 whitespace-nowrap z-50">
                  {lang === "fr" ? "Se déconnecter" : "Log Out"}
                </div>
              )}
            </button>
          </div>
        )}
    
        {/* Sidebar Footer */}
        <div id="sidebar-footer" className="p-4 border-t border-slate-800/60 text-center bg-[#07090F] flex-shrink-0">
          {!isCollapsedNow ? (
            <div className="flex flex-col items-center justify-center space-y-1">
              <div className="text-[9px] text-slate-500 font-sans tracking-wide">
                {t.system_title} &bull; {t.sec_logs_desc}
              </div>
            </div>
          ) : (
            <Building className="w-5 h-5 text-slate-600 mx-auto" />
          )}
        </div>
      </div>
    </>
  );
}

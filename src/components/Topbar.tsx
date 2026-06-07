/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Shield, Clock, ShieldCheck, UserCheck, RefreshCw, Globe2, Menu } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Language, translations } from "../lib/translation";

interface TopbarProps {
  currentRole: string;
  onRoleChange: (role: "Administrator" | "Senior Registrar" | "Clerical Officer") => void;
  userName: string;
  department: string;
  onSignOut?: () => void;
  lang: Language;
  onLangChange: (lang: Language) => void;
  onMenuToggle?: () => void;
}

export default function Topbar({
  currentRole,
  onRoleChange,
  userName,
  department,
  onSignOut,
  lang,
  onLangChange,
  onMenuToggle,
}: TopbarProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [currentTime, setCurrentTime] = useState("");

  const t = translations[lang || "fr"];

  // Real-time server clock rendering
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString(lang === "fr" ? "fr-FR" : "en-US", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, [lang]);

  const getRoleBadgeStyle = (role: string) => {
    switch (role) {
      case "Administrator":
        return "bg-orange-500/10 border-orange-500/30 text-orange-400 font-bold";
      case "Senior Registrar":
        return "bg-amber-500/10 border-amber-500/30 text-amber-400 font-bold";
      default:
        return "bg-blue-500/10 border-blue-500/30 text-blue-400 font-bold";
    }
  };

  const getLocalizedRole = (role: string) => {
    if (lang === "fr") {
      switch (role) {
        case "Administrator":
          return "Administrateur";
        case "Senior Registrar":
          return "Registrateur Principal";
        case "Clerical Officer":
          return "Officier d'État Civil";
        case "Civil Officer":
          return "Officier d'État Civil";
        case "Citizenship Officer":
          return "Officier Nationalité";
        case "Viewer":
          return "Lecteur";
        default:
          return role;
      }
    }
    return role;
  };

  return (
    <header
      id="top-navbar"
      className="bg-[#0B0D15]/85 border-b border-[#1F293D]/30 backdrop-blur-md px-4 md:px-8 h-16 flex items-center justify-between sticky top-0 z-30 shadow-md select-none"
    >
      {/* Information Header & Burger Menu */}
      <div className="flex items-center gap-2">
        <button
          id="mobile-menu-burger-btn"
          onClick={onMenuToggle}
          className="md:hidden p-2 text-slate-300 hover:text-white hover:bg-slate-850 rounded-lg mr-1 transition-colors cursor-pointer"
          title="Toggle Navigation Menu"
        >
          <Menu className="w-5 h-5 text-orange-500" />
        </button>

        <ShieldCheck className="w-5 h-5 text-orange-500 hidden md:block" />
        <span className="font-sans font-semibold text-[11px] text-slate-400 hidden md:block tracking-wide">
          {lang === "fr" ? "CODE DEPT :" : "DEPT CODES :"}
        </span>
        <span className="bg-slate-800/80 border border-slate-700/50 text-[#F97316] text-[10px] uppercase px-2.5 py-0.5 rounded font-mono font-bold whitespace-nowrap">
          {department}
        </span>
        <span className="text-slate-700 mx-1 hidden md:block">|</span>
        <span className="text-xs text-slate-400 font-sans hidden lg:block tracking-wide">
          {lang === "fr" ? "Session d'accès officiel sécurisée" : "Official Secure Access Session State"}
        </span>
      </div>

      {/* Right Side Widgets */}
      <div className="flex items-center gap-2 md:gap-4">
        
        {/* Language Selection Toggle */}
        <div className="flex bg-[#11131E] rounded-lg p-0.5 border border-slate-800/80">
          <button
            onClick={() => onLangChange("fr")}
            className={`px-2 py-0.5 sm:px-2.5 sm:py-1 text-[11px] font-bold rounded-md transition-all uppercase cursor-pointer ${
              lang === "fr" ? "bg-orange-600 text-white shadow-sm" : "text-slate-400 hover:text-slate-200"
            }`}
          >
            FR
          </button>
          <button
            onClick={() => onLangChange("en")}
            className={`px-2 py-0.5 sm:px-2.5 sm:py-1 text-[11px] font-bold rounded-md transition-all uppercase cursor-pointer ${
              lang === "en" ? "bg-orange-600 text-white shadow-sm" : "text-slate-400 hover:text-slate-200"
            }`}
          >
            EN
          </button>
        </div>

        {/* Real-time Dynamic Clock */}
        <div
          id="session-countdown-widget"
          className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-800/80 bg-[#11131E] text-xs font-mono text-slate-300"
          title="Horloge officielle"
        >
          <Clock className="w-3.5 h-3.5 text-orange-500" />
          <span className="font-semibold tracking-wider">{currentTime || "--:--:--"}</span>
        </div>

        {/* User Profile & Role Selector Dropdown */}
        <div className="relative">
          <button
            id="role-dropdown-trigger"
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center gap-3 px-3 py-1.5 bg-[#11131E] border border-slate-800 hover:bg-slate-800/50 hover:border-slate-700 rounded-lg text-left transition-all cursor-pointer text-sm"
          >
            <div className="hidden sm:flex flex-col text-right">
              <span className="font-sans font-semibold text-xs text-white truncate max-w-[150px]">
                {userName}
              </span>
              <span className="text-[9px] text-orange-500 font-mono tracking-wider font-bold">
                SEC-ID: REG-7762
              </span>
            </div>

            <div className={`border px-2 py-0.5 rounded text-[9px] tracking-wider uppercase transition-all ${getRoleBadgeStyle(currentRole)}`}>
              {getLocalizedRole(currentRole)}
            </div>

            <RefreshCw className="w-3.5 h-3.5 text-slate-400 ml-1 hover:rotate-45 transition-transform" />
          </button>

          {/* Operator Swap Selection Dropdown */}
          <AnimatePresence>
            {dropdownOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setDropdownOpen(false)}
                />
                <motion.div
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 5 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 mt-2 w-64 bg-[#11131E] border border-slate-800 rounded-xl shadow-2xl py-2 z-50 overflow-hidden text-sm text-slate-200"
                >
                  <div className="px-3 py-2 border-b border-slate-800 text-[9px] text-slate-400 font-mono uppercase font-bold tracking-widest">
                    {lang === "fr" ? "SIMULATION D'HABILITATION" : "SWAP SIMULATION CLEARANCE"}
                  </div>
                  
                  <button
                    onClick={() => {
                      onRoleChange("Administrator");
                      setDropdownOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2.5 text-left hover:bg-slate-800/40 transition-colors cursor-pointer ${
                      currentRole === "Administrator" ? "text-orange-400 bg-orange-500/5 font-medium" : "text-slate-300"
                    }`}
                  >
                    <div className="flex flex-col">
                      <span className="font-semibold text-xs">{lang === "fr" ? "Administrateur" : "Administrator"}</span>
                      <span className="text-[10px] text-slate-400 leading-tight">
                        {lang === "fr" ? "Accès total / Validation clé" : "Full override / SyGEC security approval_"}
                      </span>
                    </div>
                    {currentRole === "Administrator" && <Shield className="w-3.5 h-3.5 text-orange-500" />}
                  </button>

                  <button
                    onClick={() => {
                      onRoleChange("Senior Registrar");
                      setDropdownOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2.5 text-left hover:bg-slate-800/40 transition-colors cursor-pointer ${
                      currentRole === "Senior Registrar" ? "text-amber-400 bg-amber-500/5 font-medium" : "text-slate-300"
                    }`}
                  >
                    <div className="flex flex-col">
                      <span className="font-semibold text-xs">{lang === "fr" ? "Registrateur Principal" : "Senior Registrar"}</span>
                      <span className="text-[10px] text-slate-400 leading-tight">
                        {lang === "fr" ? "Homologation des actes" : "Verify births/deaths certificates"}
                      </span>
                    </div>
                    {currentRole === "Senior Registrar" && <Shield className="w-3.5 h-3.5 text-amber-500" />}
                  </button>

                  {onSignOut && (
                    <div className="border-t border-slate-800 mt-1 pt-1.5">
                      <button
                        onClick={() => {
                          onSignOut();
                          setDropdownOpen(false);
                        }}
                        className="w-full text-left px-3 py-2 text-xs font-semibold text-rose-400 hover:bg-rose-950/20 rounded-b-lg transition-colors cursor-pointer flex items-center justify-between"
                      >
                        <span>{lang === "fr" ? "Se déconnecter" : "Sign Out / Logout"}</span>
                        <Shield className="w-3 h-3 text-rose-500" />
                      </button>
                    </div>
                  )}
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}

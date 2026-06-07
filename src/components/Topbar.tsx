/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Shield, Clock, ShieldCheck, UserCheck, RefreshCw, Globe2, Menu, X, Fingerprint } from "lucide-react";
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
  userEmail?: string;
  photoURL?: string;
}

const getAvatarForRole = (role: string) => {
  switch (role) {
    case "Administrator":
      return "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=120&auto=format&fit=crop&q=80"; // Grace Hawthorne Portrait
    case "Senior Registrar":
      return "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=120&auto=format&fit=crop&q=80"; // Alistair Vance Portrait
    default:
      return "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=120&auto=format&fit=crop&q=80"; // Timothy Cole Portrait
  }
};

export default function Topbar({
  currentRole,
  onRoleChange,
  userName,
  department,
  onSignOut,
  lang,
  onLangChange,
  onMenuToggle,
  userEmail = "officer@sygec.gov.cd",
  photoURL,
}: TopbarProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [currentTime, setCurrentTime] = useState("");

  const t = translations[lang || "fr"];
  const avatarUrl = photoURL || getAvatarForRole(currentRole);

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
      className="bg-[#0B0D15]/85 border-b border-[#1F293D]/30 backdrop-blur-md px-3 sm:px-6 md:px-8 h-16 flex items-center justify-between sticky top-0 z-30 shadow-md select-none w-full gap-2 sm:gap-4"
    >
      {/* Left Column: Le nom à gauche */}
      <div className="flex items-center justify-start gap-1 sm:gap-2 max-w-[35%] sm:max-w-xs overflow-hidden flex-shrink">
        <div className="flex items-center gap-1 sm:gap-2">
          <ShieldCheck className="w-5 h-5 text-orange-500 flex-shrink-0" />
          <span className="font-sans font-extrabold text-[12px] sm:text-[15px] md:text-[17px] tracking-wider text-white uppercase whitespace-nowrap truncate">
            {t.system_title || "SyGEC"}
          </span>
        </div>
        <span className="text-slate-700/60 mx-1 hidden lg:inline flex-shrink-0">|</span>
        <span className="bg-slate-800/40 border border-slate-700/30 text-[#F97316] text-[8px] sm:text-[9.5px] uppercase px-1.5 py-0.5 rounded font-mono font-bold whitespace-nowrap hidden sm:inline-block truncate max-w-[120px]" title={department}>
          {department}
        </span>
      </div>

      {/* Center Column: L'horloge et la langue au centre */}
      <div className="flex items-center justify-center gap-1.5 sm:gap-4 flex-shrink-0 mx-1">
        {/* Language Selection Toggle */}
        <div className="flex bg-[#11131E] rounded-lg p-0.5 border border-slate-800/80 flex-shrink-0">
          <button
            onClick={() => onLangChange("fr")}
            className={`px-1 py-0.5 sm:px-2.5 sm:py-1 text-[9px] sm:text-[11px] font-bold rounded-md transition-all uppercase cursor-pointer ${
              lang === "fr" ? "bg-orange-600 text-white shadow-sm" : "text-slate-400 hover:text-slate-200"
            }`}
          >
            FR
          </button>
          <button
            onClick={() => onLangChange("en")}
            className={`px-1 py-0.5 sm:px-2.5 sm:py-1 text-[9px] sm:text-[11px] font-bold rounded-md transition-all uppercase cursor-pointer ${
              lang === "en" ? "bg-orange-600 text-white shadow-sm" : "text-slate-400 hover:text-slate-200"
            }`}
          >
            EN
          </button>
        </div>

        {/* Real-time Dynamic Clock */}
        <div
          id="session-countdown-widget"
          className="flex items-center gap-1.5 sm:gap-2 px-2 py-1.5 sm:px-3 sm:py-1.5 rounded-lg border border-orange-500/30 bg-[#190f07] text-orange-400 font-bold shadow-[0_0_12px_rgba(249,115,22,0.15)] flex-shrink-0"
          title="Horloge officielle de l'État Civil"
        >
          <Clock className="w-3.5 h-3.5 text-orange-500 animate-pulse" />
          <span 
            className="font-bold font-mono text-orange-400 text-xs sm:text-sm min-w-[72px] sm:min-w-[85px] inline-block text-center tabular-nums leading-none tracking-wider whitespace-nowrap"
            style={{ fontVariantNumeric: "tabular-nums" }}
          >
            {currentTime || "--:--:--"}
          </span>
        </div>
      </div>

      {/* Right Column: Le menu (burger menu) et profil de l'utilisateur à droite */}
      <div className="flex items-center justify-end gap-1.5 sm:gap-3 flex-shrink-0">
        {/* User Profile & Role Selector Dropdown */}
        <div className="relative flex-shrink-0">
          <button
            id="role-dropdown-trigger"
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="relative flex items-center justify-center p-0.5 rounded-full border-2 border-slate-800 hover:border-orange-500 bg-[#11131E] focus:outline-none transition-all duration-300 cursor-pointer shadow-lg hover:shadow-orange-500/10 flex-shrink-0"
            title={`${userName} (${getLocalizedRole(currentRole)}) - Cliquez pour voir les détails`}
          >
            <img
              src={avatarUrl}
              alt={userName}
              referrerPolicy="no-referrer"
              className="w-8 h-8 sm:w-10 sm:h-10 rounded-full object-cover"
            />
            {/* Online Status Badge */}
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border border-[#0B0D15] rounded-full" />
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
                  className="absolute right-0 mt-2 w-68 bg-[#11131E] border border-slate-800 rounded-xl shadow-2xl py-0 z-50 overflow-hidden text-sm text-slate-200"
                >
                  {/* Circular User Profile Details Card inside Dropdown */}
                  <div className="px-4 py-3.5 border-b border-slate-800 bg-[#161a25] flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="relative">
                        <img
                          src={avatarUrl}
                          alt={userName}
                          referrerPolicy="no-referrer"
                          className="w-10 h-10 rounded-full object-cover border border-slate-800 flex-shrink-0"
                        />
                        <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border border-[#11131E] rounded-full" />
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="font-sans font-semibold text-xs text-white truncate leading-snug">
                          {userName}
                        </span>
                        <span className={`text-[8.5px] px-1.5 py-0.5 rounded border mt-1 w-max font-bold tracking-wider uppercase leading-none ${getRoleBadgeStyle(currentRole)}`}>
                          {getLocalizedRole(currentRole)}
                        </span>
                      </div>
                    </div>
                    {/* Access complete badge button */}
                    <button
                      onClick={() => {
                        setProfileModalOpen(true);
                        setDropdownOpen(false);
                      }}
                      className="p-1.5 hover:bg-slate-800 text-orange-500 hover:text-orange-400 rounded-lg transition-colors border border-slate-800/80 hover:border-orange-500/20 flex-shrink-0"
                      title={lang === "fr" ? "Consulter ma fiche d'officier" : "View officer profile card"}
                    >
                      <UserCheck className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="px-3 py-2 border-b border-slate-800 text-[9px] text-slate-500 font-mono uppercase font-bold tracking-widest bg-slate-950/25">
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
                        {lang === "fr" ? "Accès total / Validation clé" : "Full override / SyGEC security approval"}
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

                  <button
                    onClick={() => {
                       onRoleChange("Clerical Officer");
                       setDropdownOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2.5 text-left hover:bg-slate-800/40 transition-colors cursor-pointer ${
                      currentRole === "Clerical Officer" ? "text-blue-400 bg-blue-500/5 font-medium" : "text-slate-300"
                    }`}
                  >
                    <div className="flex flex-col">
                      <span className="font-semibold text-xs">{lang === "fr" ? "Officier d'État Civil" : "Clerical Officer"}</span>
                      <span className="text-[10px] text-slate-400 leading-tight">
                        {lang === "fr" ? "Saisie des actes" : "Input and draft registrations"}
                      </span>
                    </div>
                    {currentRole === "Clerical Officer" && <Shield className="w-3.5 h-3.5 text-blue-500" />}
                  </button>

                  {onSignOut && (
                    <div className="border-t border-slate-800 mt-1 pt-1.5">
                      <button
                        onClick={() => {
                          onSignOut();
                          setDropdownOpen(false);
                        }}
                        className="w-full text-left px-3 py-2.5 text-xs font-semibold text-rose-400 hover:bg-rose-950/20 rounded-b-lg transition-colors cursor-pointer flex items-center justify-between"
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

        {/* Mobile Burger Menu on the right side next to the profile */}
        <button
          id="mobile-menu-burger-btn"
          onClick={onMenuToggle}
          className="md:hidden p-2 text-slate-300 hover:text-white hover:bg-slate-800/80 rounded-lg transition-colors cursor-pointer flex-shrink-0"
          title="Toggle Navigation Menu"
        >
          <Menu className="w-5 h-5 text-orange-500" />
        </button>
      </div>

      {/* Profil details Modal (Carte d'identité professionnelle) */}
      <AnimatePresence>
        {profileModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setProfileModalOpen(false)}
              className="absolute inset-0 bg-[#060813]/80 backdrop-blur-md"
            />

            {/* Modal Body Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ type: "spring", damping: 25, stiffness: 350 }}
              className="relative w-full max-w-[430px] bg-gradient-to-b from-[#14182b] to-[#0a0c16] border border-[#1f293d]/80 rounded-2xl shadow-[0_25px_50px_-12px_rgba(0,0,0,0.8)] overflow-hidden text-slate-100"
            >
              {/* Header banner style RDC Flag */}
              <div className="h-2 w-full bg-gradient-to-r from-blue-500 via-yellow-400 to-red-500" />
              
              <div className="p-5">
                {/* Official Badge Title */}
                <div className="flex items-center justify-between border-b border-slate-800/80 pb-3 mb-4">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-orange-500" />
                    <div>
                      <h4 className="font-sans font-extrabold text-[10px] tracking-widest text-[#F97316] uppercase leading-none">
                        RÉPUBLIQUE DÉMOCRATIQUE DU CONGO
                      </h4>
                      <p className="text-[9px] font-mono font-bold text-slate-400 uppercase tracking-wider mt-1">
                        MINISTÈRE DE L'INTÉRIEUR, DÉC & SyGEC
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setProfileModalOpen(false)}
                    className="p-1.5 hover:bg-slate-800/80 rounded-lg text-slate-400 hover:text-white transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Badge Interior Layout */}
                <div className="bg-[#0b0d16] border border-slate-800/60 rounded-xl p-4 relative overflow-hidden shadow-inner">
                  
                  {/* Subtle watermark seal */}
                  <div className="absolute right-2 bottom-2 text-slate-900/40 pointer-events-none font-sans font-black text-6xl tracking-tighter select-none">
                    SyGEC
                  </div>

                  <div className="flex flex-col sm:flex-row gap-4 items-center sm:items-start text-center sm:text-left">
                    {/* User Circular Avatar Badge */}
                    <div className="relative">
                      <div className="w-24 h-24 rounded-full border-4 border-[#1f293d] overflow-hidden shadow-2xl relative bg-slate-900">
                        <img
                          src={avatarUrl}
                          alt={userName}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <span className="absolute bottom-1 right-1 w-4.5 h-4.5 bg-emerald-500 border-2 border-[#0B0D15] rounded-full shadow-lg" title="En ligne" />
                    </div>

                    {/* Meta Fields */}
                    <div className="flex-1 min-w-0 w-full">
                      <div className="flex items-center justify-center sm:justify-start gap-1.5 mb-1">
                        <span className={`text-[8.5px] px-2 py-0.5 rounded-full border font-bold tracking-wider uppercase leading-none ${getRoleBadgeStyle(currentRole)}`}>
                          {getLocalizedRole(currentRole)}
                        </span>
                        <span className="text-[8.5px] font-mono text-slate-400 bg-slate-800 px-2 py-0.5 rounded-full border border-slate-700/40">
                          NIV {currentRole === "Administrator" ? "1-ADMIN" : currentRole === "Senior Registrar" ? "2-REG" : "3-OFF"}
                        </span>
                      </div>

                      <h3 className="font-sans font-bold text-base text-white truncate mb-0.5">
                        {userName}
                      </h3>
                      
                      <p className="text-[11px] font-mono text-slate-300 mb-2 truncate">
                        {userEmail}
                      </p>

                      <div className="space-y-1.5 text-xs font-mono border-t border-slate-800/50 pt-2 text-slate-400">
                        <div className="flex justify-between">
                          <span>Division:</span>
                          <span className="text-slate-200 font-semibold truncate max-w-[150px] uppercase text-[10.5px]">
                            {department}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span>Matricule:</span>
                          <span className="text-orange-400 font-bold uppercase text-[10.5px] tracking-wider">
                            SEC-ID: REG-7762
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span>Habilitations:</span>
                          <span className="text-emerald-400 font-bold flex items-center gap-1 text-[10.5px]">
                            ● ACTIF & SÉCURISÉ
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Holographic Footer Barcode Strip */}
                  <div className="border-t border-slate-800/60 mt-4 pt-3 flex items-center justify-between gap-4">
                    {/* Fake government barcode */}
                    <div className="flex-1 h-8 opacity-75 overflow-hidden flex items-end">
                      <div className="w-full flex gap-[1.5px] items-stretch h-6 bg-slate-950/40 px-1 border border-slate-800/30 rounded">
                        {[1,3,1,2,4,1,2,3,1,4,1,2,2,1,3,1,2,4,1,2,3,1,2,1,4,2,3,1].map((w, idx) => (
                          <div
                            key={idx}
                            style={{ flexGrow: w }}
                            className={`${idx % 2 === 0 ? "bg-orange-500/80" : "bg-transparent"}`}
                          />
                        ))}
                      </div>
                    </div>
                    {/* Mock cryptographic seal stamp */}
                    <div className="flex items-center gap-1.5 bg-orange-500/5 px-2.5 py-1 rounded border border-orange-500/20 text-orange-400">
                      <Fingerprint className="w-4 h-4 animate-pulse text-orange-500" />
                      <span className="text-[8px] font-mono tracking-widest font-extrabold uppercase">
                        SYGEC SECURED
                      </span>
                    </div>
                  </div>

                </div>

                <div className="flex gap-2.5 mt-4">
                  <button
                    onClick={() => setProfileModalOpen(false)}
                    className="flex-1 py-2 sm:py-2.5 bg-slate-800/80 border border-slate-700 hover:bg-slate-700/80 hover:border-slate-600 rounded-xl font-semibold text-xs text-slate-200 transition-colors cursor-pointer text-center"
                  >
                    {lang === "fr" ? "Fermer" : "Close Identifier"}
                  </button>
                  <button
                    onClick={() => {
                      setProfileModalOpen(false);
                      setDropdownOpen(true);
                    }}
                    className="flex-1 py-2 sm:py-2.5 bg-orange-600 hover:bg-orange-500 text-white rounded-xl font-bold text-xs shadow-lg shadow-orange-600/10 transition-colors cursor-pointer text-center"
                  >
                    {lang === "fr" ? "Changer Rôle" : "Change Role"}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </header>
  );
}

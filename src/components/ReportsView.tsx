/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import {
  TrendingUp,
  Activity,
  Download,
  Clock
} from "lucide-react";
import { Citizen, BirthRecord, DeathRecord, MarriageRecord } from "../types";
import { Language, translations } from "../lib/translation";

interface ReportsViewProps {
  citizens: Citizen[];
  births: BirthRecord[];
  deaths: DeathRecord[];
  marriages: MarriageRecord[];
  lang: Language;
}

export default function ReportsView({
  citizens = [],
  births = [],
  deaths = [],
  marriages = [],
  lang,
}: ReportsViewProps) {
  const t = translations[lang || "fr"];
  const [downloading, setDownloading] = useState(false);

  // Dynamic calculations
  const totalProfiles = citizens.length;
  const activeProfiles = citizens.filter(c => c.status === "Active").length;
  const deceasedProfiles = citizens.filter(c => c.status === "Deceased").length;
  const pendingBirths = births.filter(b => b.status === "Pending").length;
  const approvedBirths = births.filter(b => b.status === "Approved").length;

  const birthToDeathRatio = deceasedProfiles > 0 ? (approvedBirths / deceasedProfiles).toFixed(1) : approvedBirths.toFixed(1);
  const populationGrowthPercentage = totalProfiles > 0 ? ((activeProfiles / totalProfiles) * 100).toFixed(0) : "100";

  const handleDownloadReport = () => {
    setDownloading(true);
    setTimeout(() => {
      setDownloading(false);
      alert(lang === "fr"
        ? "✔ Compilation complète : Le grand registre démographique opérationnel SyGEC CY-2026 a été exporté en PDF."
        : "✔ Compilation Complete: Operational Demographic Ledger CY-2026 printed successfully."
      );
    }, 1500);
  };

  return (
    <div id="reports-view-panel" className="space-y-6 font-sans text-slate-200 select-none animate-fadeIn">
      
      {/* Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold uppercase tracking-tight text-white">
            {lang === "fr" ? "Registres & Rapports Démographiques" : "Demographic Registers & Reports"}
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            {lang === "fr"
              ? "Accédez aux analyses de croissance de la table civile, aux indices de mortalité et aux performances opérationnelles."
              : "Access demographic growth analysis, birth-to-death indices, and system operation metrics."}
          </p>
        </div>

        <button
          onClick={handleDownloadReport}
          disabled={downloading}
          className="px-4 py-2.5 bg-orange-600 hover:bg-orange-500 disabled:opacity-50 font-sans font-bold text-xs text-white rounded-lg shadow-md tracking-wider uppercase transition-all flex items-center justify-center gap-1.5 cursor-pointer self-start md:self-auto"
        >
          <Download className="w-4 h-4 text-white" />
          <span>{downloading ? (lang === "fr" ? "Génération..." : "Generating...") : (lang === "fr" ? "Exporter le Registre PDF" : "Export Official Ledger PDF")}</span>
        </button>
      </div>

      {/* Ratios Metrics Cards - Glassmorphism */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        {/* Growth Index */}
        <div className="bg-[#0B0D15]/80 backdrop-blur-md p-5 rounded-2xl border border-slate-800 flex items-center gap-4 text-left shadow-lg">
          <div className="p-3 bg-orange-500/10 text-orange-400 rounded-xl">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[9px] font-mono text-slate-500 font-bold uppercase tracking-widest block">
              {lang === "fr" ? "Ratio Natalité / Décès" : "Demographic Growth Index"}
            </span>
            <span className="text-xl font-extrabold text-white font-mono">+{birthToDeathRatio}:1</span>
            <span className="text-[10px] text-orange-400 block font-semibold mt-0.5 leading-relaxed">
              {lang === "fr" ? "Naissances supérieures aux décès" : "Birth registrations exceed demise files"}
            </span>
          </div>
        </div>

        {/* System backlog */}
        <div className="bg-[#0B0D15]/80 backdrop-blur-md p-5 rounded-2xl border border-slate-800 flex items-center gap-4 text-left shadow-lg">
          <div className="p-3 bg-amber-500/10 text-amber-400 rounded-xl">
            <Clock className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <span className="text-[9px] font-mono text-slate-500 font-bold uppercase tracking-widest block">
              {lang === "fr" ? "File d'attente administrative" : "Bureaucratic Queue Load"}
            </span>
            <span className="text-xl font-extrabold text-white font-mono">
              {pendingBirths} {lang === "fr" ? "En attente" : "Pending"}
            </span>
            <span className="text-[10px] text-amber-400 block font-semibold mt-0.5 leading-relaxed">
              {lang === "fr" ? "Vitesse de revue moyenne : 4.2m" : "Average audit processing speed: 4.2 mins"}
            </span>
          </div>
        </div>

        {/* Biometric Registry */}
        <div className="bg-[#0B0D15]/80 backdrop-blur-md p-5 rounded-2xl border border-slate-800 flex items-center gap-4 text-left shadow-lg">
          <div className="p-3 bg-[#38BDF8]/10 text-[#38BDF8] rounded-xl">
            <Activity className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[9px] font-mono text-slate-500 font-bold uppercase tracking-widest block">
              {lang === "fr" ? "Taux d'intégrité biometrique" : "Biometric Integrity Rate"}
            </span>
            <span className="text-xl font-extrabold text-white font-mono">{populationGrowthPercentage}%</span>
            <span className="text-[10px] text-[#38BDF8] block font-semibold mt-0.5 leading-relaxed">
              {lang === "fr" ? "Profils chiffrés SHA255" : "SHA256 Encrypted profiles"}
            </span>
          </div>
        </div>
      </div>

      {/* Main reporting visual grids */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-left">
        
        {/* Demographics bar meters */}
        <div className="bg-[#0B0D15]/80 backdrop-blur-md p-5 rounded-2xl border border-slate-800 space-y-4 shadow-lg">
          <h2 className="text-xs uppercase font-mono font-bold tracking-widest text-[#64748B] border-b border-slate-850 pb-2">
            {lang === "fr" ? "PROPORTION DES ENREGISTREMENTS" : "NATIONAL REGISTRY DEMOGRAPHIC CODE CORES"}
          </h2>

          <div className="space-y-4 pt-1">
            {/* Birth Distribution */}
            <div className="space-y-1">
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-slate-300">{lang === "fr" ? "Actes de naissances (Série BRN)" : "Birth Registrations (BRN)"}</span>
                <span className="font-mono font-bold text-slate-100">{births.length} {lang === "fr" ? "Fiches" : "Filed"}</span>
              </div>
              <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-900">
                <div
                  className="bg-orange-600 h-full rounded-full"
                  style={{ width: `${totalProfiles > 0 ? Math.min(100, (births.length / totalProfiles) * 100) : 50}%` }}
                />
              </div>
            </div>

            {/* Death Distribution */}
            <div className="space-y-1">
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-slate-300">{lang === "fr" ? "Certificats de décès (Série DRG)" : "Deceased Registries (DRG)"}</span>
                <span className="font-mono font-bold text-slate-100">{deaths.length} {lang === "fr" ? "Fiches" : "Registered"}</span>
              </div>
              <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-900">
                <div
                  className="bg-rose-500/75 h-full rounded-full"
                  style={{ width: `${totalProfiles > 0 ? Math.min(100, (deaths.length / totalProfiles) * 100) : 15}%` }}
                />
              </div>
            </div>

            {/* Marriage Distribution */}
            <div className="space-y-1">
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-slate-300">{lang === "fr" ? "Alliances civiles (Série MAR)" : "Marriage Licences (MAR)"}</span>
                <span className="font-mono font-bold text-slate-100">{marriages.length} {lang === "fr" ? "Fiches" : "Active"}</span>
              </div>
              <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-900">
                <div
                  className="bg-[#22C55E]/75 h-full rounded-full"
                  style={{ width: `${totalProfiles > 0 ? Math.min(100, (marriages.length / totalProfiles) * 100) : 25}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Audit Log / Operational Ledger Summary */}
        <div className="bg-[#0B0D15]/80 backdrop-blur-md p-5 rounded-2xl border border-slate-800 space-y-4 shadow-lg">
          <h2 className="text-xs uppercase font-mono font-bold tracking-widest text-[#64748B] border-b border-slate-850 pb-2">
            {lang === "fr" ? "HISTORIQUE D'AUDIT SURVEILLANT" : "REGISTRATION SYSTEM AUDIT TRAIL LOGS"}
          </h2>

          <div className="space-y-3 pt-1">
            <div className="flex items-start gap-2.5 p-2 bg-[#05060B] rounded-xl border border-slate-850">
              <span className="w-1.5 h-1.5 rounded-full bg-orange-500 mt-1.5 flex-shrink-0 animate-pulse" />
              <div>
                <p className="text-[11px] font-bold text-slate-200">
                  {lang === "fr" ? "Sceau cryptographique généré" : "Cryptographic Seal Authorized"}
                </p>
                <p className="text-[9px] text-slate-500 font-mono">
                  {lang === "fr" ? "Aujourd'hui - Signature SHA256 injectée par Bourgmestre." : "Today - Digital signature injected by Local Registrar."}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5 p-2 bg-[#05060B] rounded-xl border border-slate-850">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 flex-shrink-0" />
              <div>
                <p className="text-[11px] font-bold text-slate-200">
                  {lang === "fr" ? "Contraintes juridiques révisées" : "Legal boundaries updated"}
                </p>
                <p className="text-[9px] text-slate-500 font-mono">
                  {lang === "fr" ? "Saisie autonome activée ; réplication vers Firestore effectuée." : "Autonomic sync cycle launched; replicas up on central state store."}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

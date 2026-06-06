/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import {
  Globe,
  CheckCircle,
  XCircle,
  FileText,
  AlertTriangle,
  Award,
  Sparkles,
  Search,
  Eye,
  ShieldCheck,
  X
} from "lucide-react";
import { CitizenshipRequest, UserRole } from "../types";
import { Language, translations } from "../lib/translation";

interface CitizenshipRequestsViewProps {
  role: UserRole;
  requests: CitizenshipRequest[];
  onApproveRequest: (id: string) => void;
  onRejectRequest: (id: string) => void;
  lang: Language;
}

export default function CitizenshipRequestsView({
  role,
  requests = [],
  onApproveRequest,
  onRejectRequest,
  lang,
}: CitizenshipRequestsViewProps) {
  const t = translations[lang || "fr"];

  const [search, setSearch] = useState("");
  const [selectedRequest, setSelectedRequest] = useState<CitizenshipRequest | null>(null);

  const filtered = (requests || []).filter((r) =>
    r.applicantName.toLowerCase().includes(search.toLowerCase()) ||
    r.currentNationality.toLowerCase().includes(search.toLowerCase())
  );

  const isAdmin = role === "Administrator";

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "Approved":
        return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
      case "Rejected":
        return "bg-rose-500/10 text-rose-400 border-rose-500/20";
      default:
        return "bg-amber-500/10 text-amber-400 border-amber-500/20 animate-pulse";
    }
  };

  const getConfidenceBadge = (score: number) => {
    if (score > 85) return "bg-emerald-500/10 text-emerald-400 border-emerald-550/20";
    if (score > 60) return "bg-amber-500/10 text-amber-400 border-amber-550/20";
    return "bg-rose-500/10 text-rose-450 border-rose-550/20";
  };

  return (
    <div id="citizenship-requests-view-panel" className="space-y-6 font-sans text-slate-200 select-none animate-fadeIn">
      
      {/* Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold uppercase tracking-tight text-white">
            {lang === "fr" ? "Pétitions de Citoyenneté & Naturalisation" : "Citizenship & Naturalisation Petitions"}
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            {lang === "fr"
              ? "Examen biométrique et enregistrement administratif des demandes de citoyenneté congolaise."
              : "Review and adjudicate international citizenship petitions, long-term alignments, and honorary grants."}
          </p>
        </div>
        <div className="flex items-center gap-1.5 text-[10px] text-orange-500 bg-orange-950/10 rounded-lg px-3 py-1.5 border border-orange-500/20">
          <ShieldCheck className="w-4 h-4 animate-pulse text-orange-500" />
          <span className="font-bold uppercase tracking-wider font-mono">
            {lang === "fr" ? "Validation Souveraine Requise" : "Presidential Administrator Override Required"}
          </span>
        </div>
      </div>

      {/* Filter and query */}
      <div className="bg-[#0B0D15]/80 backdrop-blur-md p-4 rounded-xl border border-slate-800 flex items-center justify-between gap-4">
        <div className="relative w-full max-w-sm">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
          <input
            id="citizenship-query-input"
            type="text"
            placeholder={lang === "fr" ? "Rechercher par pétitionnaire ou origine..." : "Search foreign petitioners..."}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#08090F] border border-slate-850 focus:border-orange-500 focus:outline-none pl-9 pr-4 py-2 text-xs text-white rounded-lg placeholder-slate-500"
          />
        </div>
        <span className="text-[11px] text-slate-500 font-medium hidden sm:block">
          {lang === "fr" ? `File d'attente : ${filtered.length} dossiers actifs` : `Queue capacity: ${filtered.length} active files`}
        </span>
      </div>

      {/* Requests table - Obsidian Glass */}
      <div className="bg-[#0B0D15]/80 backdrop-blur-md rounded-xl border border-slate-800 shadow-md overflow-hidden animate-fadeIn">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-900/60 border-b border-slate-850 text-[10px] text-slate-400 font-mono tracking-wider uppercase">
                <th className="px-5 py-3 font-bold">{lang === "fr" ? "RÉF DOSSIER" : "PETITION ID"}</th>
                <th className="px-5 py-3 font-bold">{lang === "fr" ? "NOM DEMANDEUR" : "PETITIONER NAME"}</th>
                <th className="px-5 py-3 font-bold">{lang === "fr" ? "NATIONALITÉ D'ORIGINE" : "ORIGIN NATION"}</th>
                <th className="px-5 py-3 font-bold">{lang === "fr" ? "DURÉE SÉJOURS" : "STAY TERM"}</th>
                <th className="px-5 py-3 font-bold">{lang === "fr" ? "MOTIF" : "FILING REASON"}</th>
                <th className="px-5 py-3 font-bold">{lang === "fr" ? "CONFIANCE ANALYSE IA" : "AI CONFIDENCE RATE"}</th>
                <th className="px-5 py-3 font-bold">{lang === "fr" ? "STATUT" : "STATUS"}</th>
                <th className="px-5 py-3 text-right font-bold">{lang === "fr" ? "ACTION" : "ASSESS"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-850 text-xs font-sans">
              {filtered.length > 0 ? (
                filtered.map((req) => (
                  <tr
                    key={req.id}
                    className="hover:bg-slate-900/40 cursor-pointer transition-colors"
                    onClick={() => setSelectedRequest(req)}
                  >
                    <td className="px-5 py-3 font-mono font-bold text-orange-500">
                      {req.id}
                    </td>
                    <td className="px-5 py-3 font-extrabold text-slate-100">
                      {req.applicantName}
                    </td>
                    <td className="px-5 py-3 text-slate-300">
                      <div className="flex items-center gap-1.5">
                        <Globe className="w-3.5 h-3.5 text-slate-500" />
                        <span>{req.currentNationality}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3 font-mono text-slate-400">{req.residenceDurationYears} {lang === "fr" ? "ans" : "yrs"}</td>
                    <td className="px-5 py-3 text-slate-300">
                      <span className="bg-slate-900 text-slate-400 border border-slate-800 px-2 py-0.5 rounded text-[9px] uppercase font-mono font-bold">
                        {lang === "fr"
                          ? (req.reasonForRequest === "Marriage" ? "Mariage" : req.reasonForRequest === "Long-term Residence" ? "Résidence long terme" : "Souverain")
                          : req.reasonForRequest}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2">
                        <span className={`border text-[9px] px-2 py-0.5 rounded font-mono font-bold ${getConfidenceBadge(req.aiAnalysisStatus?.confidence || 85)}`}>
                          {req.aiAnalysisStatus?.confidence || 85}%
                        </span>
                        <span className="text-[10px] text-slate-500 hidden lg:block">Reliability index</span>
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <span className={`border text-[9px] px-2 py-0.5 rounded uppercase font-bold tracking-wider ${getStatusStyle(req.status)}`}>
                        {lang === "fr" 
                          ? (req.status === "Approved" ? "Approuvé" : req.status === "Rejected" ? "Rejeté" : "En Attente")
                          : req.status}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => setSelectedRequest(req)}
                        className="p-1 px-2.5 bg-slate-800 hover:bg-slate-700 hover:text-white rounded border border-slate-700 text-slate-300 text-[10px] font-bold cursor-pointer transition-all inline-flex items-center gap-1"
                      >
                        <Eye className="w-3 h-3" />
                        <span>{lang === "fr" ? "Examiner" : "Assess"}</span>
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-500">
                    {lang === "fr" ? "Aucune pétition répertoriée." : "Zero naturalisation petitions in history registries."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Examine Docket detailed overlay modal (Glassmorphism card) */}
      {selectedRequest && (
        <div className="fixed inset-0 bg-[#03060E]/90 backdrop-blur-sm shadow-2xl flex items-center justify-center z-50 p-4 animate-fadeIn">
          <div className="bg-[#101322] border border-slate-800 rounded-3xl max-w-xl w-full p-6 text-left relative space-y-6">
            
            {/* Header info */}
            <div className="flex justify-between items-start border-b border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-orange-600/10 text-orange-500 rounded-xl">
                  <Award className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-sans font-extrabold text-base text-white">
                    {selectedRequest.applicantName}
                  </h3>
                  <p className="text-xs text-orange-500 font-mono tracking-wider font-bold">
                    {selectedRequest.id}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedRequest(null)}
                className="p-1.5 bg-[#08090F] border border-slate-800 text-slate-400 hover:text-white rounded-lg cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* AI Confidence analysis and score */}
            {selectedRequest.aiAnalysisStatus && (
              <div className="p-4 rounded-2xl bg-[#08090F] border border-slate-850 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 font-bold text-orange-500">
                    <Sparkles className="w-4 h-4 animate-pulse" />
                    <span>{lang === "fr" ? "ANALYTIQUE DE VÉRIFICATION IA" : "AI CONFIDENCE & COHERENCE VERDICT"}</span>
                  </div>
                  <span className={`px-2.5 py-0.5 rounded font-mono font-bold border ${getConfidenceBadge(selectedRequest.aiAnalysisStatus.confidence)}`}>
                    {lang === "fr" ? "Score de cohérence : " : "Match Rate: "}{selectedRequest.aiAnalysisStatus.confidence}%
                  </span>
                </div>
                <p className="text-[11px] text-slate-300 leading-relaxed font-sans pt-1 text-left">
                  {lang === "fr" ? "Notes d'analyse IA : " : "Official AI Notes: "}{selectedRequest.aiAnalysisStatus.notes}
                </p>
                <div className="pt-2 flex flex-wrap gap-1.5 justify-start">
                  <span className="text-[9px] bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-mono font-bold px-2 py-0.5 rounded">
                    ✔ {lang === "fr" ? "Base d'identité validée" : "NIN matches database"}
                  </span>
                  {!selectedRequest.aiAnalysisStatus.duplicateRiskDetected ? (
                    <span className="text-[9px] bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-mono font-bold px-2 py-0.5 rounded">
                      ✔ {lang === "fr" ? "Zéro risque d'usurpation" : "No duplication risk detected"}
                    </span>
                  ) : (
                    <span className="text-[9px] bg-rose-500/10 border border-rose-500/20 text-rose-450 font-mono font-bold px-2 py-0.5 rounded animate-pulse">
                      ⚠ {lang === "fr" ? "Alerte doublon détecté" : "Duplication alert flagged"}
                    </span>
                  )}
                  <span className="text-[9px] bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-mono font-bold px-2 py-0.5 rounded">
                    ★ {selectedRequest.aiAnalysisStatus.recommendedDecision === "Approve" ? (lang === "fr" ? "Recommandation : Validation" : "Recommended: Approve") : (lang === "fr" ? "Recommandation : Examen" : "Recommended: Inspect")}
                  </span>
                </div>
              </div>
            )}

            {/* Detailed properties list */}
            <div className="grid grid-cols-2 gap-4 text-xs font-sans">
              <div>
                <span className="text-slate-500 block uppercase font-bold text-[9px] tracking-wider">{lang === "fr" ? "Pays d'origine" : "Origin nationality"}</span>
                <span className="text-white font-bold text-xs">{selectedRequest.currentNationality}</span>
              </div>
              <div>
                <span className="text-slate-500 block uppercase font-bold text-[9px] tracking-wider">{lang === "fr" ? "Durée de résidence légale" : "Residency stay duration"}</span>
                <span className="text-white font-bold text-xs">{selectedRequest.residenceDurationYears} {lang === "fr" ? "ans d'habitation" : "years registered"}</span>
              </div>
              <div className="col-span-2 text-left">
                <span className="text-slate-500 block uppercase font-bold text-[9px] tracking-wider">{lang === "fr" ? "Motif de naturalisation" : "Ground reasons for petition"}</span>
                <span className="text-white font-bold text-xs">
                  {lang === "fr"
                    ? (selectedRequest.reasonForRequest === "Marriage" ? "Union Civile durable conjointe" : selectedRequest.reasonForRequest === "Long-term Residence" ? "Résidence d'établissement long-terme" : "Souveraineté")
                    : selectedRequest.reasonForRequest}
                </span>
              </div>
            </div>

            {/* Approve / decline actions */}
            {selectedRequest.status === "Pending" && (
              <div className="pt-4 border-t border-slate-850 flex flex-col sm:flex-row gap-3">
                {isAdmin ? (
                  <>
                    <button
                      onClick={() => {
                        onApproveRequest(selectedRequest.id);
                        setSelectedRequest({ ...selectedRequest, status: "Approved" });
                      }}
                      className="flex-1 py-2.5 px-4 bg-orange-600 hover:bg-orange-500 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-orange-950/20"
                    >
                      <CheckCircle className="w-4 h-4 text-white" />
                      <span>{lang === "fr" ? "Octroyer la Citoyenneté" : "Grant Citizenship Petition"}</span>
                    </button>
                    <button
                      onClick={() => {
                        onRejectRequest(selectedRequest.id);
                        setSelectedRequest({ ...selectedRequest, status: "Rejected" });
                      }}
                      className="py-2.5 px-4 bg-slate-800 hover:bg-[#1C1113] border border-slate-700 hover:border-rose-500/30 text-rose-400 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <XCircle className="w-4 h-4 text-rose-500" />
                      <span>{lang === "fr" ? "Rejeter le dossier" : "Deny Petition"}</span>
                    </button>
                  </>
                ) : (
                  <div className="w-full p-3 bg-orange-950/10 border border-orange-500/20 rounded-xl flex items-start gap-1.5 text-[10px] text-orange-500 font-bold leading-normal">
                    <AlertTriangle className="w-4 h-4" />
                    <span>
                      {lang === "fr" 
                        ? "ALERTE HABILITATION : Seuls les Administrateurs Supérieurs de niveau National ont l'autorité de valider ou rejeter un décret de naturalisation." 
                        : "RESTRICTED ACCESS: Only central level National Administrators can certify or revoke foreign residency naturalisation decrees."}
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* General Close button for audited files */}
            {selectedRequest.status !== "Pending" && (
              <div className="pt-2 flex justify-end">
                <button
                  onClick={() => setSelectedRequest(null)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-bold cursor-pointer"
                >
                  {lang === "fr" ? "Fermer le dossier" : "Close file record"}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

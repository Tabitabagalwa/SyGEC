/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import {
  Shield,
  FileCheck,
  Search,
  AlertTriangle,
  RefreshCw,
  Database,
  Lock,
  UserPlus,
  Eye,
  EyeOff,
  Check,
  Loader2,
  Mail,
  User,
  Phone
} from "lucide-react";
import { ActivityLog } from "../types";
import { db, handleFirestoreError, OperationType } from "../firebase";
import { doc, setDoc } from "firebase/firestore";
import { Language, translations } from "../lib/translation";

interface AdministrationViewProps {
  logs: ActivityLog[];
  onRefreshLogs: () => void;
  lang: Language;
}

export default function AdministrationView({
  logs = [],
  onRefreshLogs,
  lang,
}: AdministrationViewProps) {
  const t = translations[lang || "fr"];

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  // Provisioning states
  const [provName, setProvName] = useState("");
  const [provEmail, setProvEmail] = useState("");
  const [provPhone, setProvPhone] = useState("");
  const [provRole, setProvRole] = useState<"Civil Officer" | "Citizenship Officer" | "Viewer">("Viewer");
  const [provPassword, setProvPassword] = useState("");
  const [showProvPw, setShowProvPw] = useState(false);
  const [provLoading, setProvLoading] = useState(false);
  const [provSuccess, setProvSuccess] = useState("");
  const [provError, setProvError] = useState("");

  const [pwStrength, setPwStrength] = useState({
    score: 0,
    text: lang === "fr" ? "Trop court" : "Too short",
    color: "bg-slate-800",
    textColor: "text-slate-500"
  });

  // Strength checker hook
  useEffect(() => {
    if (!provPassword) {
      setPwStrength({ score: 0, text: lang === "fr" ? "Trop court" : "Too short", color: "bg-slate-800", textColor: "text-slate-500" });
      return;
    }
    let score = 0;
    if (provPassword.length >= 8) score++;
    if (/[A-Z]/.test(provPassword)) score++;
    if (/[0-9]/.test(provPassword)) score++;
    if (/[^A-Za-z0-9]/.test(provPassword)) score++;

    let text = lang === "fr" ? "Faible" : "Weak";
    let color = "bg-rose-500/20 text-rose-400 border-rose-500/30";
    let textColor = "text-rose-400";
    
    if (score >= 2 && score <= 3) {
      text = lang === "fr" ? "Moyen" : "Moderate";
      color = "bg-amber-500/20 text-amber-400 border-amber-500/30";
      textColor = "text-amber-400";
    } else if (score === 4) {
      text = lang === "fr" ? "Fort" : "Strong";
      color = "bg-[#22C55E]/20 text-emerald-400 border-[#22C55E]/30";
      textColor = "text-emerald-400";
    }
    setPwStrength({ score, text, color, textColor });
  }, [provPassword, lang]);

  // Provision payload handler
  const handleProvisionOperator = async (e: React.FormEvent) => {
    e.preventDefault();
    setProvError("");
    setProvSuccess("");

    if (!provName.trim() || provName.trim().length < 3) {
      setProvError(lang === "fr" ? "Entrez un nom officiel licite d'au moins 3 caractères." : "Supply clear legal name (min. 3 characters).");
      return;
    }
    if (!provEmail.trim() || !provEmail.includes("@")) {
      setProvError(lang === "fr" ? "Fournissez une adresse e-mail officielle valide." : "Provide a valid secure official email address.");
      return;
    }
    if (!provPhone.trim()) {
      setProvError(lang === "fr" ? "Le numéro de contact mobile sécurisé est obligatoire." : "Secure mobile authorization contact number is required.");
      return;
    }
    if (provPassword && pwStrength.score < 2) {
      setProvError(lang === "fr" ? "La robustesse minimale du mot de passe doit être Moyenne." : "Baseline security passphrase must be Moderate or Strong.");
      return;
    }

    setProvLoading(true);

    try {
      if (!db) {
        throw new Error(lang === "fr" ? "Connexion à la base de données momentanément indisponible." : "Secure database server connection loading.");
      }

      const sanitizedEmail = provEmail.toLowerCase().trim();
      const provUid = "PROV-" + Math.floor(100000 + Math.random() * 900000);

      const profilePayload = {
        uid: provUid,
        fullName: provName.trim(),
        email: sanitizedEmail,
        phoneNumber: provPhone.trim(),
        role: provRole,
        createdAt: new Date().toISOString(),
        preAuthorized: true
      };

      try {
        await setDoc(doc(db, "users", provUid), profilePayload);
      } catch (fErr) {
        handleFirestoreError(fErr, OperationType.WRITE, `users/${provUid}`);
      }

      setProvSuccess(lang === "fr" 
        ? `L'officier d'état civil "${provName}" a été pré-autorisé avec le rôle : ${provRole}!` 
        : `Operator "${provName}" pre-authorized with clearance: ${provRole}!`);
      
      setProvName("");
      setProvEmail("");
      setProvPhone("");
      setProvPassword("");
      setProvRole("Viewer");
    } catch (err: any) {
      console.error(err);
      setProvError(err.message || (lang === "fr" ? "Échec de l'enregistrement de l'officier." : "Failed to finalize clearance provisioning."));
    } finally {
      setProvLoading(false);
    }
  };

  const filteredLogs = logs.filter((l) => {
    const matchesSearch =
      l.userEmail.toLowerCase().includes(search.toLowerCase()) ||
      l.action.toLowerCase().includes(search.toLowerCase()) ||
      l.ipAddress.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      categoryFilter === "all" ||
      (categoryFilter === "high" && l.severity === "High") ||
      (categoryFilter === "medium" && l.severity === "Medium") ||
      (categoryFilter === "low" && l.severity === "Low");

    return matchesSearch && matchesCategory;
  });

  const getSeverityStyle = (sev: string) => {
    switch (sev) {
      case "High":
        return "bg-rose-500/10 text-rose-450 border-rose-500/25 font-bold";
      case "Medium":
        return "bg-amber-500/10 text-amber-450 border-amber-500/25 font-bold";
      default:
        return "bg-slate-500/10 text-slate-400 border-slate-500/20";
    }
  };

  return (
    <div id="administration-view-panel" className="space-y-6 font-sans text-slate-200 select-none animate-fadeIn">
      
      {/* Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold uppercase tracking-tight text-white">
            {lang === "fr" ? "Console Auditeur & Sécurité Nationale" : "Security & Governance Audit Console"}
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            {lang === "fr"
              ? "Console d'accès superviseur pour pré-enrôler les agents de l'État et auditer la traçabilité IP."
              : "System administration deck monitoring operator clearances, database integrity states, and physical logs."}
          </p>
        </div>

        <button
          onClick={onRefreshLogs}
          className="px-4 py-2.5 bg-[#0B0D15]/80 hover:bg-[#151928] border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white text-xs font-bold rounded-lg shadow-md transition-all cursor-pointer flex items-center gap-1.5 self-start md:self-auto uppercase tracking-wide"
        >
          <RefreshCw className="w-4 h-4 text-orange-500" />
          <span>{lang === "fr" ? "Actualiser l'audit" : "Sync Audit Trails"}</span>
        </button>
      </div>

      {/* Main grids: integrity cards vs configurations */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-left">
        
        {/* Left Side: System details */}
        <div className="space-y-6 lg:col-span-1">
          
          {/* Security Integrity Card */}
          <div className="bg-[#0B0D15]/80 backdrop-blur-md p-5 rounded-2xl border border-slate-800 space-y-4 shadow-lg">
            <h2 className="text-[10px] font-mono font-bold tracking-widest text-[#64748B] border-b border-slate-850 pb-2 flex items-center gap-1.5 uppercase">
              <Database className="w-4.5 h-4.5 text-orange-500" />
              <span>{lang === "fr" ? "Paramètres d'Intégrité" : "Database Integrity Parameters"}</span>
            </h2>

            <div className="space-y-3 text-xs select-all font-sans">
              <div className="flex justify-between items-center bg-[#05060B] border border-slate-850 p-2.5 rounded-xl">
                <span className="text-slate-500 font-bold">{lang === "fr" ? "Serveur Base SQL" : "Host Domain"}</span>
                <span className="font-mono text-xs font-bold text-white">CLOUD_POSTGRESQL_PROV</span>
              </div>
              <div className="flex justify-between items-center bg-[#05060B] border border-slate-850 p-2.5 rounded-xl">
                <span className="text-slate-500 font-bold">{lang === "fr" ? "Méthode de Hachage" : "Biometric Crypt"}</span>
                <span className="font-mono text-xs font-bold text-white">SHA256 + GEOSALT</span>
              </div>
              <div className="flex justify-between items-center bg-[#05060B] border border-slate-850 p-2.5 rounded-xl">
                <span className="text-slate-500 font-bold">{lang === "fr" ? "Firewall Civil" : "Clearance Firewall"}</span>
                <span className="font-mono text-xs font-extrabold text-orange-500 animate-pulse uppercase">ONLINE (SECURE)</span>
              </div>
              <div className="flex justify-between items-center bg-[#05060B] border border-slate-850 p-2.5 rounded-xl">
                <span className="text-slate-500 font-bold">{lang === "fr" ? "Lois constitutionnelles de validation" : "Active Statutes"}</span>
                <span className="font-mono text-xs font-bold text-white">CONSTITUTION_RDC_CY_2026</span>
              </div>
            </div>
          </div>

          {/* Access levels definitions card */}
          <div className="bg-[#0B0D15]/80 backdrop-blur-md p-5 rounded-2xl border border-slate-800 space-y-3.5 shadow-lg">
            <h2 className="text-[10px] font-mono font-bold tracking-widest text-[#64748B] border-b border-slate-850 pb-2 flex items-center gap-1.5 uppercase">
              <Shield className="w-4.5 h-4.5 text-orange-500" />
              <span>{lang === "fr" ? "Niveaux de Clearance" : "Clearance Authorization Keys"}</span>
            </h2>

            <div className="space-y-2 text-xs">
              <div className="p-3 bg-slate-900 border-l-4 border-orange-600 rounded-r-xl space-y-0.5">
                <div className="flex justify-between font-bold text-white leading-none">
                  <span>Level I - Clerk</span>
                  <span className="font-mono text-[9px] text-orange-500">CLERICAL</span>
                </div>
                <p className="text-[10px] text-slate-400 leading-snug">
                  {lang === "fr" ? "Lecture simple de la table, formulaires de saisie naissances/décès. Validation exclue." : "Reads citizens registry, draft declare files. approvals and naturalization modifications restricted."}
                </p>
              </div>

              <div className="p-3 bg-slate-900 border-l-4 border-amber-500 rounded-r-xl space-y-0.5">
                <div className="flex justify-between font-bold text-white leading-none">
                  <span>Level II - Senior Officer</span>
                  <span className="font-mono text-[9px] text-amber-500">REGISTRAR</span>
                </div>
                <p className="text-[10px] text-slate-400 leading-snug">
                  {lang === "fr" ? "Permet d'altérer les statuts de cartes d'identité bloquées. Naturalisation étrangère interdite." : "Files modifications override, overrides active profiles statuses. Naturalization grants restricted."}
                </p>
              </div>

              <div className="p-3 bg-slate-900 border-l-4 border-emerald-500 rounded-r-xl space-y-0.5">
                <div className="flex justify-between font-bold text-white leading-none">
                  <span>Level III - Administrator</span>
                  <span className="font-mono text-[9px] text-emerald-500">ADMINISTRATOR</span>
                </div>
                <p className="text-[10px] text-slate-400 leading-snug">
                  {lang === "fr" ? "Autorité souveraine d'octroi de citoyenneté sur décret présidentiel et gestion de comptes." : "Full clearance over demographic, database settings, alien naturalization grants and clearances."}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side / Provisioning & Audit Trail */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Operator Identity Provisioning Form */}
          <div className="bg-[#0B0D15]/80 backdrop-blur-md p-5 rounded-2xl border border-slate-800 space-y-4 shadow-lg">
            <h2 className="text-[10px] font-mono font-bold tracking-widest text-[#64748B] border-b border-slate-850 pb-2 flex items-center gap-1.5 uppercase">
              <UserPlus className="w-4.5 h-4.5 text-orange-500" />
              <span>{lang === "fr" ? "Enrôlement Officiel d'Agent d'État" : "Officer Provisioning Portal"}</span>
            </h2>

            {provError && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl text-xs flex items-center gap-2">
                <AlertTriangle className="w-4.5 h-4.5 flex-shrink-0" />
                <span>{provError}</span>
              </div>
            )}

            {provSuccess && (
              <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl text-xs flex items-center gap-2">
                <Check className="w-4.5 h-4.5 flex-shrink-0 text-emerald-400" />
                <span>{provSuccess}</span>
              </div>
            )}

            <form onSubmit={handleProvisionOperator} className="space-y-4 text-xs font-sans">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Full name input */}
                <div className="space-y-1">
                  <label className="text-[9px] font-mono uppercase font-bold text-slate-400 tracking-wider">
                    {lang === "fr" ? "Nom légal de l'officier" : "Legal Full Name"}
                  </label>
                  <div className="relative">
                    <User className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-slate-500" />
                    <input
                      id="prov-name"
                      type="text"
                      required
                      placeholder="E.g. Gabriel Carter"
                      value={provName}
                      onChange={(e) => setProvName(e.target.value)}
                      className="w-full bg-[#08090F] border border-slate-850 focus:border-orange-500 text-white rounded-lg pl-9 pr-3 py-2 text-xs focus:outline-none"
                    />
                  </div>
                </div>

                {/* Email input */}
                <div className="space-y-1">
                  <label className="text-[9px] font-mono uppercase font-bold text-slate-400 tracking-wider">
                    {lang === "fr" ? "Email gouvernemental" : "Government secure email"}
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-slate-500" />
                    <input
                      id="prov-email"
                      type="email"
                      required
                      placeholder="carter@sygec.gouv.cd"
                      value={provEmail}
                      onChange={(e) => setProvEmail(e.target.value)}
                      className="w-full bg-[#08090F] border border-slate-850 focus:border-orange-500 text-white rounded-lg pl-9 pr-3 py-2 text-xs focus:outline-none"
                    />
                  </div>
                </div>

                {/* Secure phone */}
                <div className="space-y-1">
                  <label className="text-[9px] font-mono uppercase font-bold text-slate-400 tracking-wider">
                    {lang === "fr" ? "Contact mobile sécurité" : "Security phone contact"}
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-slate-500" />
                    <input
                      id="prov-phone"
                      type="text"
                      required
                      placeholder="+243 892 000 000"
                      value={provPhone}
                      onChange={(e) => setProvPhone(e.target.value)}
                      className="w-full bg-[#08090F] border border-slate-850 focus:border-orange-500 text-white rounded-lg pl-9 pr-3 py-2 text-xs focus:outline-none"
                    />
                  </div>
                </div>

                {/* Clearance Dropdown choice */}
                <div className="space-y-1">
                  <label className="text-[9px] font-mono uppercase font-bold text-slate-400 tracking-wider">
                    {lang === "fr" ? "Habilitation d'accès SyGEC" : "Clearance Level"}
                  </label>
                  <select
                    id="prov-role"
                    value={provRole}
                    onChange={(e: any) => setProvRole(e.target.value)}
                    className="w-full bg-[#08090F] border border-slate-850 text-slate-300 focus:outline-none focus:border-orange-500 rounded-lg px-3 py-2 text-xs cursor-pointer"
                  >
                    <option value="Viewer">{lang === "fr" ? "Viewer (Lecteur simple)" : "Viewer"}</option>
                    <option value="Civil Officer">{lang === "fr" ? "Civil Officer (Traitement civil)" : "Civil Officer"}</option>
                    <option value="Citizenship Officer">{lang === "fr" ? "Citizenship Officer (Naturalisation)" : "Citizenship Officer"}</option>
                  </select>
                </div>

                {/* Passphrase selection secure */}
                <div className="space-y-1 sm:col-span-2">
                  <label className="text-[9px] font-mono uppercase font-bold text-slate-400 tracking-wider block">
                    {lang === "fr" ? "Mot de passe initial (Sécurité)" : "Initial secure passphrase"}
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-slate-500" />
                    <input
                      id="prov-password"
                      type={showProvPw ? "text" : "password"}
                      placeholder="••••••••"
                      value={provPassword}
                      onChange={(e) => setProvPassword(e.target.value)}
                      className="w-full bg-[#08090F] border border-slate-850 focus:border-orange-500 text-white rounded-lg pl-9 pr-10 py-2 text-xs focus:outline-none font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => setShowProvPw(!showProvPw)}
                      className="absolute right-3 top-2.5 text-slate-400 hover:text-white"
                    >
                      {showProvPw ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                  {provPassword && (
                    <div className="flex items-center justify-between text-[9px] font-mono pt-1">
                      <span className="text-slate-500">{lang === "fr" ? "Robustesse :" : "Pass strength :"}</span>
                      <span className={`font-bold uppercase ${pwStrength.textColor} border px-2 py-0.5 rounded ${pwStrength.color}`}>
                        {pwStrength.text}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  disabled={provLoading}
                  className="px-5 py-2.5 bg-orange-600 hover:bg-orange-500 disabled:opacity-50 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer shadow-md shadow-orange-950/20"
                >
                  {provLoading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <UserPlus className="w-3.5 h-3.5 text-white" />
                  )}
                  <span>{lang === "fr" ? "Pré-autoriser l'agent" : "Pre-authorize operator"}</span>
                </button>
              </div>
            </form>
          </div>

          {/* Activity Logs Audit trail Table - Obsidian Glass */}
          <div className="bg-[#0B0D15]/80 backdrop-blur-md p-5 rounded-2xl border border-slate-800 space-y-4 shadow-lg text-left">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-850 pb-3">
              <h2 className="text-[10px] font-mono font-bold tracking-widest text-[#64748B] uppercase flex items-center gap-1.5">
                <FileCheck className="w-4.5 h-4.5 text-orange-500" />
                <span>{lang === "fr" ? "Historique d'audit central" : "System Governance Audit Logs"}</span>
              </h2>
              
              {/* Category Filter dropdown */}
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="bg-[#05060B] border border-slate-850 text-slate-300 rounded px-2.5 py-1 text-[10px] focus:outline-none cursor-pointer"
              >
                <option value="all">-- {lang === "fr" ? "Télémétrie entière" : "All levels"} --</option>
                <option value="high">{lang === "fr" ? "Risque Élevé" : "High risk"}</option>
                <option value="medium">{lang === "fr" ? "Risque Modéré" : "Medium risk"}</option>
                <option value="low">{lang === "fr" ? "Information standard" : "Standard logs"}</option>
              </select>
            </div>

            {/* Logs table content */}
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="text-[9px] text-[#64748B] font-mono tracking-wider bg-slate-900/45 border-b border-slate-850 uppercase">
                    <th className="py-2.5 px-3 font-bold">{lang === "fr" ? "Horodatage" : "Timestamp"}</th>
                    <th className="py-2.5 px-3 font-bold">Email</th>
                    <th className="py-2.5 px-3 font-bold">{lang === "fr" ? "Opération" : "Action"}</th>
                    <th className="py-2.5 px-3 font-bold">IP (Proxy)</th>
                    <th className="py-2.5 px-3 font-bold">Audit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-850 text-[10px] font-sans">
                  {filteredLogs.slice(0, 10).map((log) => (
                    <tr key={log.id} className="hover:bg-slate-900/30 transition-colors">
                      <td className="py-2 px-3 font-mono text-slate-400">{log.timestamp.split("T")[0]} {log.timestamp.split("T")[1]?.slice(0, 5) || ""}</td>
                      <td className="py-2 px-3 text-slate-300 font-bold truncate max-w-[120px]" title={log.userEmail}>{log.userEmail}</td>
                      <td className="py-2 px-3 text-slate-200 antialiased font-medium">{log.action}</td>
                      <td className="py-2 px-3 font-mono text-slate-400">{log.ipAddress}</td>
                      <td className="py-2 px-3">
                        <span className={`border text-[8px] px-2 py-0.5 rounded uppercase font-bold tracking-wider font-mono ${getSeverityStyle(log.severity)}`}>
                          {log.severity}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {filteredLogs.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-6 text-center text-slate-500">
                        {lang === "fr" ? "Aucune opération d'audit répertoriée." : "Zero log data stored for this criteria."}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

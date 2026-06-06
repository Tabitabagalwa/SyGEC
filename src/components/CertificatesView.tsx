/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import {
  FileText,
  Printer,
  FileCheck,
  Building,
  CheckCircle,
  Eye,
  Award,
  Calendar,
  KeyRound,
  Download,
  Fingerprint
} from "lucide-react";
import { BirthRecord, DeathRecord, MarriageRecord } from "../types";
import { Language, translations } from "../lib/translation";

interface CertificatesViewProps {
  births: BirthRecord[];
  deaths: DeathRecord[];
  marriages: MarriageRecord[];
  singleStatusCertificates?: any[];
  lang: Language;
}

export default function CertificatesView({
  births = [],
  deaths = [],
  marriages = [],
  singleStatusCertificates = [],
  lang,
}: CertificatesViewProps) {
  const t = translations[lang || "fr"];

  const [selectedCategory, setSelectedCategory] = useState<"birth" | "marriage" | "death" | "single_status">("birth");
  const [selectedRecordId, setSelectedRecordId] = useState<string>("");
  const [compiling, setCompiling] = useState(false);

  // Get active list based on category
  const getActiveRecordsList = () => {
    switch (selectedCategory) {
      case "marriage":
        return marriages;
      case "death":
        return deaths;
      case "single_status":
        return singleStatusCertificates;
      default:
        return births;
    }
  };

  const activeList = getActiveRecordsList();

  // Find currently selected core details
  const getSelectedRecordDetails = () => {
    if (!selectedRecordId && activeList.length > 0) {
      return activeList[0];
    }
    return activeList.find((item: any) => item.id === selectedRecordId) || activeList[0];
  };

  const record: any = getSelectedRecordDetails();

  const handlePrintMockup = () => {
    setCompiling(true);
    setTimeout(() => {
      setCompiling(false);
      alert(lang === "fr" 
        ? `✔ Compilation PDF réussie : Certificat (${record?.id || "N/A"}) imprimé avec le sceau numérique SyGEC.` 
        : `✔ Compiling PDF Complete: Certificate (${record?.id || "N/A"}) printed with secure stamp layout.`
      );
    }, 2000);
  };

  return (
    <div id="certificates-view-panel" className="space-y-6 font-sans text-slate-200 select-none animate-fadeIn">
      
      {/* Title */}
      <div>
        <h1 className="text-2xl font-extrabold uppercase tracking-tight text-white">
          {lang === "fr" ? "Centre d'Émission des Extraits & Actes Civils" : "Official Certificate Publishing Center"}
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          {lang === "fr"
            ? "Sélectionnez, compilez et exportez des actes d'état civil certifiés conformes munis de signatures cryptographiques."
            : "Select, compile, and output certified copies of birth, marriage, death, and single status records."}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* Left selector panel - Black Glass */}
        <div className="bg-[#0B0D15]/80 backdrop-blur-md p-5 rounded-2xl border border-slate-800 space-y-4 shadow-lg text-left">
          <h2 className="text-[10px] font-mono font-bold tracking-widest text-[#64748B] uppercase block">
            {lang === "fr" ? "Étape 1 : Catégorie d'acte" : "Step 1: Certificate Category"}
          </h2>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => {
                setSelectedCategory("birth");
                setSelectedRecordId("");
              }}
              className={`p-2.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                selectedCategory === "birth"
                  ? "bg-orange-600 text-white border-transparent"
                  : "bg-slate-900 border-slate-850 text-slate-400 hover:text-slate-100"
              }`}
            >
              {lang === "fr" ? "Naissances" : "Births"}
            </button>
            <button
              onClick={() => {
                setSelectedCategory("marriage");
                setSelectedRecordId("");
              }}
              className={`p-2.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                selectedCategory === "marriage"
                  ? "bg-orange-600 text-white border-transparent"
                  : "bg-slate-900 border-slate-850 text-slate-400 hover:text-slate-100"
              }`}
            >
              {lang === "fr" ? "Mariages" : "Marriages"}
            </button>
            <button
              onClick={() => {
                setSelectedCategory("death");
                setSelectedRecordId("");
              }}
              className={`p-2.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                selectedCategory === "death"
                  ? "bg-orange-600 text-white border-transparent"
                  : "bg-slate-900 border-slate-850 text-slate-400 hover:text-slate-100"
              }`}
            >
              {lang === "fr" ? "Décès" : "Deaths"}
            </button>
            <button
              onClick={() => {
                setSelectedCategory("single_status");
                setSelectedRecordId("");
              }}
              className={`p-2.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                selectedCategory === "single_status"
                  ? "bg-orange-600 text-white border-transparent"
                  : "bg-slate-900 border-slate-850 text-slate-400 hover:text-slate-100"
              }`}
            >
              {lang === "fr" ? "Célibat" : "Single Status"}
            </button>
          </div>

          <div className="space-y-2 pt-3 border-t border-slate-850">
            <h2 className="text-[10px] font-mono font-bold tracking-widest text-[#64748B] uppercase block">
              {lang === "fr" ? "Étape 2 : Sélectionner l'enregistrement" : "Step 2: Select Registry Record"}
            </h2>
            
            <select
              id="certificate-record-picker"
              value={selectedRecordId}
              onChange={(e) => setSelectedRecordId(e.target.value)}
              className="w-full bg-[#08090F] border border-slate-850 text-slate-300 font-mono focus:border-orange-500 rounded-lg px-3 py-2 text-xs focus:outline-none cursor-pointer"
            >
              {activeList.map((item: any) => (
                <option key={item.id} value={item.id}>
                  {item.id} - {item.childFirstName || item.applicantName || item.spouseANIN || item.citizenNIN}
                </option>
              ))}
              {activeList.length === 0 && (
                <option value="">{lang === "fr" ? "Aucune fiche d'actes disponible" : "No records available"}</option>
              )}
            </select>
          </div>

          {record && (
            <div className="pt-2">
              <button
                onClick={handlePrintMockup}
                disabled={compiling}
                className="w-full py-2.5 px-4 bg-orange-600 hover:bg-orange-500 disabled:opacity-50 text-white rounded-lg text-xs font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-orange-950/20"
              >
                {compiling ? (
                  <span className="w-4 h-4 rounded-full border border-t-transparent border-white animate-spin" />
                ) : (
                  <Printer className="w-4 h-4 text-white" />
                )}
                <span>{lang === "fr" ? "Compiler l'acte officiel" : "Compile Official Extract"}</span>
              </button>
            </div>
          )}
        </div>

        {/* Right Preview Panel - Government Paper look with Obsidian borders (2 columns) */}
        <div className="lg:col-span-2 bg-slate-900/40 p-5 rounded-2xl border border-slate-800 shadow-md">
          <h2 className="text-[10px] font-mono font-bold tracking-widest text-[#64748B] uppercase text-left mb-3.5 block">
            {lang === "fr" ? "Aperçu en ligne certifié" : "Certified Digital Layout Preview"}
          </h2>

          {record ? (
            <div className="bg-[#05060B] border-2 border-orange-500/10 p-8 rounded-2xl shadow-xl max-w-xl mx-auto space-y-6 relative overflow-hidden font-serif select-text text-left">
              
              {/* Outer watermark */}
              <div className="absolute inset-0 flex items-center justify-center opacity-[0.02] pointer-events-none select-none">
                <Building className="w-80 h-80 text-orange-500" />
              </div>

              {/* Document Header */}
              <div className="text-center space-y-1 pb-4 border-b border-dashed border-slate-800">
                <h1 className="text-sm font-black tracking-widest text-slate-100 font-sans uppercase">
                  RÉPUBLIQUE DÉMOCRATIQUE DU CONGO
                </h1>
                <p className="text-[9px] text-orange-500 font-sans tracking-widest font-bold">
                  {lang === "fr" ? "ADMINISTRATION DE L'ÉTAT CIVIL CENTRAL" : "MINISTRY OF CENTRAL CIVIL STATUS"}
                </p>
                <div className="inline-flex gap-1 py-1 px-3 bg-orange-600/10 border border-orange-500/20 text-orange-500 text-[10px] font-sans font-bold uppercase tracking-widest rounded-full">
                  ACTE OFFICIEL DE SÉCURITÉ CONFORME
                </div>
              </div>

              {/* Certificate Identifier */}
              <div className="flex justify-between items-center text-[10px] font-sans">
                <span className="text-slate-500">{lang === "fr" ? "NUMÉRO DE SÉRIE :" : "DOCKET REGISTER SERIAL :"}</span>
                <span className="text-orange-500 font-mono font-bold">{record.id}</span>
              </div>

              {/* Dynamic core content details layout based on tab category selection */}
              {selectedCategory === "birth" && (
                <div className="space-y-3.5 text-xs text-slate-300">
                  <p className="leading-relaxed">
                    Il est certifié solennellement dans nos bases centrales qu'un enfant de sexe{" "}
                    <strong className="text-white">{record.gender === "M" ? "Masculin" : "Féminin"}</strong> nommé{" "}
                    <strong className="text-white">{record.childFirstName} {record.childLastName}</strong> est né le{" "}
                    <strong className="text-orange-500 font-mono font-bold">{record.birthDate}</strong> à l'adresse de{" "}
                    <strong className="text-white font-bold">{record.birthPlace || "Maternité Spéciale Kinshasa"}</strong>.
                  </p>
                  <div className="grid grid-cols-2 gap-4 border-t border-slate-850 pt-3 text-[11px] font-sans">
                    <div>
                      <span className="text-slate-500 block">NIP MÈRE</span>
                      <span className="text-slate-200 font-mono font-bold">{record.motherNIN}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">NIP PÈRE</span>
                      <span className="text-slate-200 font-mono font-bold">{record.fatherNIN || "N/A"}</span>
                    </div>
                  </div>
                </div>
              )}

              {selectedCategory === "marriage" && (
                <div className="space-y-3.5 text-xs text-slate-300">
                  <p className="leading-relaxed">
                    Nous certifions le lien d'alliance sacrée célébrée publiquement par devant l'officier de l'état civil entre le conjoint{" "}
                    <strong className="text-white">{record.spouseANIN}</strong> et sa conjointe{" "}
                    <strong className="text-white">{record.spouseBNIN}</strong> en date du{" "}
                    <strong className="text-orange-500 font-mono font-bold">{record.dateOfMarriage}</strong>.
                  </p>
                  <div className="grid grid-cols-2 gap-4 border-t border-slate-850 pt-3 text-[11px] font-sans">
                    <div>
                      <span className="text-slate-500 block">TÉMOIN APPUYÉ A</span>
                      <span className="text-slate-200 font-bold">{record.witnessA || "Jean Bemba"}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">CELEBRANT OFFICIEL</span>
                      <span className="text-slate-200 font-bold">{record.officiantName || "Bourgmestre Délégué"}</span>
                    </div>
                  </div>
                </div>
              )}

              {selectedCategory === "death" && (
                <div className="space-y-3.5 text-xs text-slate-300">
                  <p className="leading-relaxed">
                    Il est établi cliniquement et enregistré administrativement le décès du citoyen de code NIP{" "}
                    <strong className="text-white">{record.citizenNIN}</strong> survenu le{" "}
                    <strong className="text-orange-500 font-mono font-bold">{record.dateOfDeath}</strong> par suite médicale d'arrêt clinique de cause{" "}
                    <strong className="text-white font-bold">{record.causeOfDeath || "Clinique"}</strong>.
                  </p>
                  <div className="grid grid-cols-2 gap-4 border-t border-slate-850 pt-3 text-[11px] font-sans">
                    <div>
                      <span className="text-slate-500 block">CERTIFIÉ PAR MÉDECIN</span>
                      <span className="text-slate-200 font-mono">{record.certifiedBy || "Pr. Lumumba (DR672)"}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">DÉCLARANT FAMILLE</span>
                      <span className="text-slate-200">{record.informantName || "N/A"}</span>
                    </div>
                  </div>
                </div>
              )}

              {selectedCategory === "single_status" && (
                <div className="space-y-3.5 text-xs text-slate-300">
                  <p className="leading-relaxed">
                    Le Département certifie la capacité d'union libre et d'état civil non-marié (Célibat/Coutume) du citoyen immatriculé NIP{" "}
                    <strong className="text-white">{record.citizenNIN}</strong> au profit exclusif du motif administratif de{" "}
                    <strong className="text-orange-500 font-bold">{record.reason || "Mariage à l'étranger"}</strong>.
                  </p>
                  <div className="grid grid-cols-2 gap-4 border-t border-slate-850 pt-3 text-[11px] font-sans">
                    <div>
                      <span className="text-slate-500 block">NOTAIRE AUTHENTIQUE</span>
                      <span className="text-slate-200 font-bold">{record.notaryName || "Maître Lumumba"}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">STATUT DU PÉTITIONNAIRE</span>
                      <span className="text-emerald-400 font-bold uppercase text-[9px] tracking-wide">Célibataire Certifié</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Secure Footnotes & Stamps */}
              <div className="pt-4 border-t border-slate-850 flex items-center justify-between gap-4 text-[9px] font-sans">
                <div className="space-y-1">
                  <span className="text-slate-500 block uppercase tracking-wider">SCEAU CRYPTOGRAPHIQUE SyGEC</span>
                  <div className="flex items-center gap-1.5 text-emerald-400">
                    <Fingerprint className="w-5 h-5 flex-shrink-0 text-orange-500" />
                    <span className="font-mono text-[8px] truncate max-w-[200px]">SHA256_ENC::SECURE::SIGNED_BY_NATIONAL_REGISTRAR_CY2026</span>
                  </div>
                </div>
                <div className="px-3 py-1 bg-[#131722] text-[#22C55E] border border-[#22C55E]/20 rounded uppercase font-bold tracking-widest text-[8px] animate-pulse">
                  ACTE AUTHENTIFIÉ
                </div>
              </div>
            </div>
          ) : (
            <div className="py-24 text-center text-slate-500">
              {lang === "fr" ? "Sélectionnez une fiche d'actes pour lancer la compilation" : "Select a valid card item to generate previews"}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

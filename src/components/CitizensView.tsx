/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import {
  Search,
  User,
  PlusCircle,
  Eye,
  X,
  CreditCard,
  History,
  Download
} from "lucide-react";
import { Citizen, UserRole } from "../types";
import { Language, translations } from "../lib/translation";

interface CitizensViewProps {
  citizens: Citizen[];
  role: UserRole;
  onAddCitizenClick: () => void;
  onModifyCitizenStatus: (nin: string, nextStatus: "Active" | "Suspended") => void;
  lang: Language;
}

export default function CitizensView({
  citizens = [],
  role,
  onAddCitizenClick,
  onModifyCitizenStatus,
  lang,
}: CitizensViewProps) {
  const t = translations[lang || "fr"];

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatusFilter, setSelectedStatusFilter] = useState("all");
  const [selectedCitizenshipFilter, setSelectedCitizenshipFilter] = useState("all");
  const [selectedCitizen, setSelectedCitizen] = useState<Citizen | null>(null);

  // Sorting
  const [sortField, setSortField] = useState<keyof Citizen>("lastName");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  const handleSort = (field: keyof Citizen) => {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
  };

  // Filter citizens
  const filteredCitizens = (citizens || []).filter((citizen) => {
    const fullName = `${citizen.firstName} ${citizen.lastName} ${citizen.middleName || ""}`.toLowerCase();
    const query = searchQuery.toLowerCase();
    const matchesSearch = fullName.includes(query) || citizen.id.toLowerCase().includes(query);

    const matchesStatus = selectedStatusFilter === "all" || citizen.status.toLowerCase() === selectedStatusFilter.toLowerCase();
    const matchesCitizenship = selectedCitizenshipFilter === "all" || citizen.citizenshipStatus === selectedCitizenshipFilter;

    return matchesSearch && matchesStatus && matchesCitizenship;
  });

  // Sort filtered
  const sortedCitizens = [...filteredCitizens].sort((a, b) => {
    const valA = String(a[sortField] || "").toLowerCase();
    const valB = String(b[sortField] || "").toLowerCase();

    if (valA < valB) return sortOrder === "asc" ? -1 : 1;
    if (valA > valB) return sortOrder === "asc" ? 1 : -1;
    return 0;
  });

  // Paginated outputs
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = sortedCitizens.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(sortedCitizens.length / itemsPerPage) || 1;

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Active":
        return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
      case "Deceased":
        return "bg-rose-500/10 text-rose-400 border-rose-500/20";
      default:
        return "bg-amber-500/10 text-amber-400 border-amber-500/20";
    }
  };

  // Printing/extract action simulation
  const handlePrintExtract = (citizen: Citizen) => {
    alert(lang === "fr" 
      ? `Génération de l'extrait d'identité pour ${citizen.firstName} ${citizen.lastName}...` 
      : `Exporting identity record extract for ${citizen.firstName} ${citizen.lastName}...`
    );
  };

  return (
    <div id="citizens-view-panel" className="space-y-6 font-sans text-slate-200 select-none">
      
      {/* View Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold uppercase tracking-tight text-white">{t.citizens_title}</h1>
          <p className="text-xs text-slate-400 mt-1">
            {t.citizens_subtitle}
          </p>
        </div>
        
        {/* Register Citizen button */}
        {(role === "Administrator" || role === "Senior Registrar") && (
          <button
            id="btn-register-citizen-modal"
            onClick={onAddCitizenClick}
            className="px-4 py-2 bg-orange-600 hover:bg-orange-500 text-white rounded-lg text-xs font-bold transition-all cursor-pointer font-sans shadow-md flex items-center gap-2 self-start md:self-auto"
          >
            <PlusCircle className="w-4 h-4 text-white" />
            <span>{t.citizens_btn_create}</span>
          </button>
        )}
      </div>

      {/* Filter and Search Bar Action Cards - Obsidian Glass */}
      <div className="bg-[#0B0D15]/80 backdrop-blur-md p-4 rounded-xl border border-slate-800 grid grid-cols-1 md:grid-cols-4 gap-3 items-center">
        {/* Search Input */}
        <div className="relative md:col-span-2">
          <Search className="absolute left-3 top-2.5 w-4.5 h-4.5 text-slate-500" />
          <input
            id="citizen-registry-search-input"
            type="text"
            placeholder={lang === "fr" ? "Rechercher par NIN ou nom du citoyen..." : "Search by NIN or name..."}
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full bg-[#08090F] border border-slate-850 focus:border-orange-500 focus:outline-none rounded-lg pl-10 pr-4 py-2 text-xs text-white placeholder-slate-500 transition-all font-sans"
          />
        </div>

        {/* Status Filter */}
        <div>
          <select
            id="citizen-status-filter"
            value={selectedStatusFilter}
            onChange={(e) => {
              setSelectedStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full bg-[#08090F] border border-slate-850 focus:border-orange-500 text-slate-300 rounded-lg px-3 py-2 text-xs font-sans focus:outline-none cursor-pointer"
          >
            <option value="all">-- {lang === "fr" ? "Tous les statuts" : "All Statuses"} --</option>
            <option value="Active">{lang === "fr" ? "Actif" : "Active"}</option>
            <option value="Suspended">{lang === "fr" ? "Suspendu" : "Suspended"}</option>
            <option value="Deceased">{lang === "fr" ? "Décédé" : "Deceased"}</option>
          </select>
        </div>

        {/* Citizenship Filter */}
        <div>
          <select
            id="citizen-citizenship-filter"
            value={selectedCitizenshipFilter}
            onChange={(e) => {
              setSelectedCitizenshipFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full bg-[#08090F] border border-slate-850 focus:border-orange-500 text-slate-300 rounded-lg px-3 py-2 text-xs font-sans focus:outline-none cursor-pointer"
          >
            <option value="all">-- {lang === "fr" ? "Origine de citoyenneté" : "Citizenship Type"} --</option>
            <option value="Citizen (Birth)">{lang === "fr" ? "Par Naissance" : "By Birth"}</option>
            <option value="Citizen (Naturalized)">{lang === "fr" ? "Par Naturalisation" : "By Naturalisation"}</option>
            <option value="Non-Citizen Permanent Resident">{lang === "fr" ? "Résident Permanent" : "Permanent Resident"}</option>
          </select>
        </div>
      </div>

      {/* Main Table view */}
      <div className="bg-[#0B0D15]/80 backdrop-blur-md rounded-xl border border-slate-800 shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-850 bg-slate-900/60 font-mono text-[10px] text-slate-400 tracking-wider">
                <th className="py-3 px-4 uppercase font-bold cursor-pointer hover:text-orange-500" onClick={() => handleSort("id")}>
                  NIN {sortField === "id" && (sortOrder === "asc" ? "▲" : "▼")}
                </th>
                <th className="py-3 px-4 uppercase font-bold cursor-pointer hover:text-orange-500" onClick={() => handleSort("lastName")}>
                  {lang === "fr" ? "NOM COMPLET" : "FULL NAME"} {sortField === "lastName" && (sortOrder === "asc" ? "▲" : "▼")}
                </th>
                <th className="py-3 px-4 uppercase font-bold cursor-pointer hover:text-orange-500" onClick={() => handleSort("birthDate")}>
                  {lang === "fr" ? "DATE DE NAISSANCE" : "DATE OF BIRTH"} {sortField === "birthDate" && (sortOrder === "asc" ? "▲" : "▼")}
                </th>
                <th className="py-3 px-4 uppercase font-bold cursor-pointer hover:text-orange-500" onClick={() => handleSort("citizenshipStatus")}>
                  {lang === "fr" ? "CITOYENNETÉ" : "CITIZENSHIP"} {sortField === "citizenshipStatus" && (sortOrder === "asc" ? "▲" : "▼")}
                </th>
                <th className="py-3 px-4 uppercase font-bold">{lang === "fr" ? "STATUT" : "STATUS"}</th>
                <th className="py-3 px-4 text-right uppercase font-bold">{lang === "fr" ? "RÉGIES / ACTIONS" : "ACTIONS"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-850 text-xs">
              {currentItems.length > 0 ? (
                currentItems.map((citizen) => (
                  <tr key={citizen.id} className="hover:bg-slate-900/30 transition-colors">
                    <td className="py-2.5 px-4 font-mono font-bold text-orange-500">{citizen.id}</td>
                    <td className="py-2.5 px-4 font-sans font-bold text-slate-100">
                      {citizen.lastName.toUpperCase()} {citizen.firstName} {citizen.middleName || ""}
                    </td>
                    <td className="py-2.5 px-4 font-mono text-slate-400">{citizen.birthDate}</td>
                    <td className="py-2.5 px-4 text-slate-300 antialiased font-medium">{citizen.citizenshipStatus}</td>
                    <td className="py-2.5 px-4">
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border ${getStatusBadge(citizen.status)}`}>
                        {lang === "fr" 
                          ? (citizen.status === "Active" ? "Actif" : citizen.status === "Deceased" ? "Décédé" : "Suspendu")
                          : citizen.status}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-right space-x-1 whitespace-nowrap">
                      <button
                        onClick={() => setSelectedCitizen(citizen)}
                        className="p-1 px-2.5 bg-slate-800 hover:bg-slate-700 hover:text-white rounded border border-slate-700 text-slate-300 text-[10px] font-bold cursor-pointer transition-all inline-flex items-center gap-1"
                      >
                        <Eye className="w-3 h-3" />
                        <span>{lang === "fr" ? "Dossier" : "Dossier"}</span>
                      </button>
                      <button
                        onClick={() => handlePrintExtract(citizen)}
                        className="p-1 px-2.5 bg-orange-600/10 hover:bg-orange-600 border border-orange-500/20 text-orange-500 hover:text-white rounded text-[10px] font-bold cursor-pointer transition-all inline-flex items-center gap-1.5"
                      >
                        <Download className="w-3 h-3" />
                        <span>{lang === "fr" ? "Extrait" : "Extract"}</span>
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-500 font-sans">
                    {lang === "fr" ? "Aucun national répertorié pour cette requête." : "No matching citizens in data registers."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination controls */}
        {totalPages > 1 && (
          <div className="p-3 bg-slate-900/40 border-t border-slate-850 flex justify-between items-center text-[11px] font-sans">
            <span className="text-slate-400">
              {lang === "fr" 
                ? `Registre ${indexOfFirstItem + 1} à ${Math.min(indexOfLastItem, sortedCitizens.length)} sur ${sortedCitizens.length}`
                : `Showing ${indexOfFirstItem + 1} to ${Math.min(indexOfLastItem, sortedCitizens.length)} of ${sortedCitizens.length}`}
            </span>
            <div className="flex gap-1.5">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(currentPage - 1)}
                className="px-2.5 py-1 bg-[#08090F] border border-slate-800 hover:border-slate-700 text-slate-300 rounded disabled:opacity-40"
              >
                {lang === "fr" ? "Précédent" : "Previous"}
              </button>
              <button
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(currentPage + 1)}
                className="px-2.5 py-1 bg-[#08090F] border border-slate-800 hover:border-slate-700 text-slate-300 rounded disabled:opacity-40"
              >
                {lang === "fr" ? "Suivant" : "Next"}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Citizen Detailed Modal / Dossier (Glassmorphic) */}
      {selectedCitizen && (
        <div className="fixed inset-0 bg-[#03060E]/90 backdrop-blur-sm shadow-2xl flex items-center justify-center z-50 p-4 animate-fadeIn">
          <div className="bg-[#101322] border border-slate-800 rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto overflow-x-hidden p-6 text-left relative space-y-6">
            
            {/* Header */}
            <div className="flex justify-between items-start border-b border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-orange-600/10 text-orange-500 rounded-xl">
                  <User className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-sans font-extrabold text-base text-white">
                    {selectedCitizen.lastName.toUpperCase()} {selectedCitizen.firstName}
                  </h3>
                  <p className="text-xs text-orange-500 font-mono tracking-widest font-bold">
                    {selectedCitizen.id}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedCitizen(null)}
                className="p-1.5 bg-[#08090F] border border-slate-800 text-slate-400 hover:text-white rounded-lg cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Dossier info rows */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="bg-[#08090F] p-4.5 rounded-2xl border border-slate-850 space-y-3">
                <h4 className="text-[10px] font-mono uppercase tracking-wider font-bold text-slate-500">
                  {lang === "fr" ? "CIVIL & FILIATION" : "CIVIL FILIATION"}
                </h4>
                <div>
                  <span className="text-slate-400 block">{lang === "fr" ? "Prénom d'usage" : "Middle name"}</span>
                  <span className="text-white font-bold text-xs">{selectedCitizen.middleName || "N/A"}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">{lang === "fr" ? "Genre" : "Gender"}</span>
                  <span className="text-white font-bold text-xs">
                    {selectedCitizen.gender === "M" ? (lang === "fr" ? "Masculin" : "Male") : (lang === "fr" ? "Féminin" : "Female")}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">{lang === "fr" ? "Lieu de naissance" : "Place of birth"}</span>
                  <span className="text-white font-bold text-xs">{selectedCitizen.birthPlace}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">{lang === "fr" ? "Filiation Mère (NIN)" : "Mother NIN"}</span>
                  <span className="text-orange-500 font-mono font-bold">{selectedCitizen.motherNIN || "N/A"}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">{lang === "fr" ? "Filiation Père (NIN)" : "Father NIN"}</span>
                  <span className="text-orange-500 font-mono font-bold">{selectedCitizen.fatherNIN || "N/A"}</span>
                </div>
              </div>

              <div className="bg-[#08090F] p-4.5 rounded-2xl border border-slate-850 space-y-3">
                <h4 className="text-[10px] font-mono uppercase tracking-wider font-bold text-slate-500">
                  {lang === "fr" ? "ADMINISTRATIF & BIOMÉTRIE" : "BIOMETRIC DETAILS"}
                </h4>
                <div>
                  <span className="text-slate-400 block">{lang === "fr" ? "Groupe sanguin" : "Blood Group"}</span>
                  <span className="text-white font-bold text-xs">{selectedCitizen.bloodGroup || "N/A"}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">{lang === "fr" ? "Source de citoyenneté" : "Citizenship acquired"}</span>
                  <span className="text-white font-bold text-xs">{selectedCitizen.citizenshipStatus}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">{lang === "fr" ? "Date de l'acte civil" : "Registry creation date"}</span>
                  <span className="text-white font-bold text-xs">{selectedCitizen.registrationDate}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">{lang === "fr" ? "Statut du dossier" : "Administrative state"}</span>
                  <span className="text-white font-bold text-xs">{selectedCitizen.status}</span>
                </div>
              </div>
            </div>

            {/* Quick Actions inside Dossier */}
            {(role === "Administrator" || role === "Senior Registrar") && (
              <div className="p-4 bg-orange-950/10 border border-orange-500/20 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-bold text-white block">
                    {lang === "fr" ? "Modifier le statut d'identification" : "Administrative identity status control"}
                  </span>
                  <span className="text-[10px] text-slate-400">
                    {lang === "fr" 
                      ? "Suspendre temporairement l'accès aux droits civiques ou l'annuler."
                      : "Revoke or alter security validation levels."}
                  </span>
                </div>
                
                <div className="flex gap-2">
                  {selectedCitizen.status === "Active" ? (
                    <button
                      onClick={() => {
                        onModifyCitizenStatus(selectedCitizen.id, "Suspended");
                        setSelectedCitizen({ ...selectedCitizen, status: "Suspended" });
                      }}
                      className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-500 text-white rounded-lg text-[10px] font-bold cursor-pointer"
                    >
                      {lang === "fr" ? "Suspendre l'identité" : "Suspend Identity"}
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        onModifyCitizenStatus(selectedCitizen.id, "Active");
                        setSelectedCitizen({ ...selectedCitizen, status: "Active" });
                      }}
                      className="px-3.5 py-1.5 bg-[#22C55E] hover:bg-green-500 text-white rounded-lg text-[10px] font-bold cursor-pointer"
                    >
                      {lang === "fr" ? "Activer l'identité" : "Reactivate Identity"}
                    </button>
                  )}
                </div>
              </div>
            )}
            
            {/* Close */}
            <div className="flex justify-end pt-2">
              <button
                onClick={() => setSelectedCitizen(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-bold cursor-pointer"
              >
                {lang === "fr" ? "Fermer le dossier" : "Close dossier"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

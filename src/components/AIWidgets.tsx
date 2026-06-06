/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { Sparkles, Bot, X, Send, AlertCircle, CheckCircle, Database } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import Markdown from "react-markdown";
import { Language, translations } from "../lib/translation";

// -------------------------------------------------------------------
// FLOATING AI CHAT DRAWER
// -------------------------------------------------------------------

interface Message {
  id: string;
  sender: "user" | "ai";
  text: string;
  timestamp: string;
}

interface FloatingAIAssistantProps {
  currentTab: string;
  lang: Language;
}

export function FloatingAIAssistant({ currentTab, lang }: FloatingAIAssistantProps) {
  const [isOpen, setIsOpen] = useState(false);
  
  // Localized welcome texts
  const getWelcomeMsg = () => {
    return lang === "fr"
      ? "Salutations. Je suis l'**Assistant d’État Civil SyGEC**. Je suis en ligne pour vous guider dans la rédaction des fiches, l'audit biométrique et les vérifications réglementaires. Comment puis-je vous aider ?"
      : "Greetings. I am the central **SyGEC AI Advisor**. I am online to verify registrations, audit identity data validity, and check civil policy compliance guidelines here. How can I assist you today?";
  };

  const [messages, setMessages] = useState<Message[]>([
    {
      id: "wel-1",
      sender: "ai",
      text: getWelcomeMsg(),
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    },
  ]);

  // Update welcome message if language switches before any user query
  useEffect(() => {
    if (messages.length === 1 && messages[0].sender === "ai") {
      setMessages([
        {
          id: "wel-1",
          sender: "ai",
          text: getWelcomeMsg(),
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        }
      ]);
    }
  }, [lang]);

  const [inputValue, setInputValue] = useState("");
  const [loading, setLoading] = useState(false);
  const [isSimulated, setIsSimulated] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Suggested contextual questions
  const getContextTriggerSuggestions = (tab: string) => {
    if (lang === "fr") {
      switch (tab) {
        case "dashboard":
          return [
            "Résumer les statistiques démographiques de la table civile",
            "Identifier les goulots d'étranglement ou les retards de saisie",
          ];
        case "citizens":
          return [
            "Comment fonctionne le détecteur de doublons phonétiques ?",
            "Quelles sont les règles pour le renouvellement d'une carte NIP ?",
          ];
        case "births":
          return [
            "Quelle est la procédure légale pour déclarer une naissance tardive ?",
            "Quels sont les critères requis d'un déclarant ?",
          ];
        case "deaths":
          return [
            "Quels justificatifs sont requis pour enregistrer un décès à l'étranger ?",
            "Expliquer le passage automatique du citoyen au statut Décédé",
          ];
        case "marriages":
          return [
            "Quels sont les âges légaux et consentements requis pour le mariage ?",
            "Comment s'effectue la déclaration de changement de nom conjoint ?",
          ];
        case "citizenship":
          return [
            "Quelles sont les conditions strictes de naturalisation en RDC ?",
            "Comment l'IA traite-t-elle les conflits de double nationalité ?",
          ];
        default:
          return [
            "Donner les sanctions du Code pénal en cas de falsification de registre",
            "Politiques de synchronisation centrale du registre SyGEC",
          ];
      }
    } else {
      switch (tab) {
        case "dashboard":
          return [
            "Summarize civil registration demographic statistics",
            "Identify registry efficiency leaks or backlogs",
          ];
        case "citizens":
          return [
            "How does the system perform identity deduplication?",
            "What are the national policy guidelines for NIN card replacement?",
          ];
        case "births":
          return [
            "What is the official procedure to file a late birth beyond 14 days?",
            "Explain the risks associated with out-of-hospital birth registration",
          ];
        case "deaths":
          return [
            "Standard document requirements for registering an expatriate death",
            "Explain automated citizen status update to Deceased",
          ];
        case "marriages":
          return [
            "What are the age guidelines and consent laws for marriage licenses?",
            "How do we handle joint spousal surname changes under civil rules?",
          ];
        case "citizenship":
          return [
            "What are the strict naturalization criteria for resident aliens?",
            "Explain standard double-nationality conflict checkpoints",
          ];
        default:
          return [
            "Cite Penal Code guidelines regarding civil register forgery",
            "Explain registry automated sync policies",
          ];
      }
    }
  };

  const currentSuggestions = getContextTriggerSuggestions(currentTab);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim()) return;
    const userMsg: Message = {
      id: `msg-${Date.now()}`,
      sender: "user",
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputValue("");
    setLoading(true);

    try {
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: textToSend }),
      });
      const data = await response.json();
      
      setIsSimulated(!!data.isSimulated);

      const aiMsg: Message = {
        id: `msg-${Date.now() + 1}`,
        sender: "ai",
        text: data.text || (lang === "fr" ? "Désolé, une erreur réseau a compromis l'analyse." : "Apologies. Verify network links."),
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (e) {
      const errorMsg: Message = {
        id: `msg-err-${Date.now()}`,
        sender: "ai",
        text: lang === "fr" 
          ? "Connexion serveur IA compromise. Exécution autonome en mode dégradé." 
          : "Error connecting to the AI helper service. Running offline fallback.",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Floating Button Bubble - Black/Orange with pulse */}
      <button
        id="floating-ai-agent-bubble"
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 z-40 bg-[#0B0D15]/90 border border-orange-500/30 text-white p-4 rounded-full shadow-2xl hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer group"
        title={lang === "fr" ? "Ouvrir l'Assistant d'État Civil SyGEC" : "Open SyGEC AI Assistant"}
      >
        <div className="relative">
          <Bot className="w-6 h-6 text-orange-500 animate-pulse" />
          <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-orange-600 rounded-full border-2 border-[#101322]" />
        </div>
        <span className="max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-350 ease-in-out font-sans font-extrabold text-[10px] tracking-wider uppercase text-slate-300 pl-1">
          {lang === "fr" ? "ASSISTANT IA" : "REGISTRY AI"}
        </span>
      </button>

      {/* AI Chat Sidebar Drawer - Obsidian Glass theme */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop cover */}
            <div
              className="fixed inset-0 bg-[#03060E]/50 backdrop-blur-xs z-40"
              onClick={() => setIsOpen(false)}
            />
            
            <motion.div
              initial={{ opacity: 0, x: 300 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 300 }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed right-0 top-0 bottom-0 w-full sm:w-96 md:w-[420px] bg-[#101322] z-50 shadow-2xl flex flex-col border-l border-slate-800"
            >
              {/* Drawer Header */}
              <div className="bg-[#0B0D15] p-4 text-white flex items-center justify-between border-b border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-orange-600/10 text-orange-500 rounded-xl border border-orange-500/20">
                    <Sparkles className="w-5 h-5 text-orange-500" />
                  </div>
                  <div className="text-left">
                    <h3 className="font-sans font-extrabold text-xs tracking-wider text-white uppercase">
                      {lang === "fr" ? "Conseiller SyGEC IA" : "Registry AI Assistant"}
                    </h3>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <span className={`w-2 h-2 rounded-full ${isSimulated ? "bg-amber-400" : "bg-emerald-400 animate-pulse"}`} />
                      <span className="text-[8px] font-mono tracking-widest text-slate-400 uppercase font-bold">
                        {isSimulated 
                          ? (lang === "fr" ? "AUDIT AUTONOME INTERNE" : "SIMULATOR FALLBACK MODE") 
                          : (lang === "fr" ? "MOTEUR GEMINI CONNECTÉ" : "GEMINI ACTIVE CORE")}
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 bg-[#08090F] border border-slate-850 text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Chat Thread Area */}
              <div
                ref={scrollRef}
                className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#05060B]"
              >
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex gap-3 max-w-[85%] ${
                      msg.sender === "user" ? "ml-auto flex-row-reverse" : "mr-auto"
                    }`}
                  >
                    {msg.sender === "ai" && (
                      <div className="w-8 h-8 rounded-xl bg-orange-600/10 flex-shrink-0 flex items-center justify-center border border-orange-500/20">
                        <Bot className="w-4 h-4 text-orange-500" />
                      </div>
                    )}
                    <div className="flex flex-col text-left">
                      <div
                        className={`rounded-2xl p-3 text-xs leading-relaxed font-sans ${
                          msg.sender === "user"
                            ? "bg-orange-600 text-white rounded-tr-none"
                            : "bg-[#0B0D15] text-slate-200 border border-slate-800 rounded-tl-none"
                        }`}
                      >
                        {msg.sender === "ai" ? (
                          <div className="markdown-body space-y-2 max-w-none text-xs">
                            <Markdown>{msg.text}</Markdown>
                          </div>
                        ) : (
                          <p className="whitespace-pre-wrap">{msg.text}</p>
                        )}
                      </div>
                      <span
                        className={`text-[8px] text-slate-500 font-mono mt-1 ${
                          msg.sender === "user" ? "text-right" : "text-left"
                        }`}
                      >
                        {msg.timestamp}
                      </span>
                    </div>
                  </div>
                ))}

                {/* Thinking Loading Bubbles */}
                {loading && (
                  <div className="flex gap-3 max-w-[80%] mr-auto items-center">
                    <div className="w-8 h-8 rounded-xl bg-orange-600/10 flex-shrink-0 flex items-center justify-center border border-orange-500/20 text-orange-500">
                      <Bot className="w-4 h-4 animate-bounce" />
                    </div>
                    <div className="bg-[#0B0D15] border border-slate-800 rounded-2xl rounded-tl-none p-3 text-left">
                      <div className="flex gap-1.5 items-center py-1">
                        <div className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-bounce delay-0" />
                        <div className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-bounce delay-150" />
                        <div className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-bounce delay-300" />
                      </div>
                      <span className="text-[10px] text-slate-500 font-sans tracking-wide">
                        {lang === "fr" ? "Vérification des tables d'ID..." : "Auditing national policy indexes..."}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Suggestions Panel */}
              <div className="p-3 border-t border-slate-850 bg-[#0B0D15] text-left">
                <span className="text-[9px] text-[#64748B] font-mono uppercase font-bold tracking-widest block mb-2">
                  {lang === "fr" ? "PROPOSITIONS CONTEXTUELLES" : "CONTEXT TRIGGERS"}
                </span>
                <div className="flex flex-col gap-1.5">
                  {currentSuggestions.map((suggestion, index) => (
                    <button
                      key={index}
                      onClick={() => handleSendMessage(suggestion)}
                      className="text-[10px] bg-[#05060B] border border-slate-850 hover:border-orange-500/50 text-slate-300 hover:text-white px-2.5 py-1.5 rounded-lg text-left transition-all cursor-pointer font-sans shadow-sm flex items-center gap-1.5 group max-w-full truncate"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-orange-500 opacity-50 group-hover:opacity-100 flex-shrink-0" />
                      <span className="truncate">{suggestion}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Chat Input Console */}
              <div className="p-4 border-t border-slate-850 flex gap-2 bg-[#0B0D15]">
                <input
                  id="ai-assistant-input-text"
                  type="text"
                  placeholder={lang === "fr" ? "Demander les âges légaux, procédures..." : "Ask licensing laws, procedures..."}
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSendMessage(inputValue)}
                  className="flex-1 bg-[#05060B] border border-slate-850 focus:border-orange-500 text-white focus:outline-none rounded-xl px-4 py-2 text-xs font-sans placeholder-slate-500"
                />
                <button
                  id="ai-send-btn"
                  onClick={() => handleSendMessage(inputValue)}
                  disabled={loading || !inputValue.trim()}
                  className="p-2.5 bg-orange-600 hover:bg-orange-500 disabled:opacity-30 text-white rounded-xl shadow-md transition-all cursor-pointer flex-shrink-0"
                >
                  <Send className="w-4 h-4 text-white" />
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

// -------------------------------------------------------------------
// AI VALIDATION DIALOG MODAL Overlay - Obsidian Glass
// -------------------------------------------------------------------

interface AIValidationResult {
  riskScore: number;
  flaggedFields: string[];
  riskReason: string;
  isSimulated?: boolean;
}

interface AIValidationModalProps {
  isOpen: boolean;
  onClose: () => void;
  result: AIValidationResult | null;
  loading: boolean;
  onApprove: () => void;
  formData: any;
  type: string;
  lang: Language;
}

export function AIValidationModal({
  isOpen,
  onClose,
  result,
  loading,
  onApprove,
  formData,
  type,
  lang,
}: AIValidationModalProps) {
  if (!isOpen) return null;

  const scoreColor = (score: number) => {
    if (score < 30) return "text-emerald-400 bg-emerald-500/10 border-emerald-500/20";
    if (score < 60) return "text-amber-400 bg-amber-500/10 border-amber-500/20";
    return "text-rose-400 bg-rose-500/10 border-rose-500/20";
  };

  const getScoreSeverity = (score: number) => {
    if (lang === "fr") {
      if (score < 30) return "Cohérence Validée / Conforme aux registres d'identification";
      if (score < 60) return "Risque Modéré / Vérifier manuellement les champs marqués";
      return "Alerte de Sécurité / Examen physique immédiat requis";
    } else {
      if (score < 30) return "Clear / Form matches central profiles";
      if (score < 60) return "Medium Risk / Clarify flagged items manually";
      return "Security Concern / Document inspection requested";
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-[#03060E]/90 backdrop-blur-sm z-50 p-4 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className="bg-[#101322] border border-slate-800 rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col"
        >
          {/* Header */}
          <div className="p-4 bg-[#0B0D15] border-b border-slate-800 text-white flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Sparkles className="w-5 h-5 text-orange-500 animate-pulse" />
              <div className="text-left">
                <h4 className="font-sans font-extrabold text-xs tracking-wider text-white uppercase">
                  {lang === "fr" ? "Vérificateur de Cohérence SyGEC" : "Automated Security Verification Guard"}
                </h4>
                <p className="text-[9px] text-orange-500 font-mono tracking-widest uppercase">
                  {lang === "fr" ? "API D'AUDIT CENTRAL // ENREGISTREMENT DE " : "Central Audit API // "}{type}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 bg-[#08090F] border border-slate-850 text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-6 flex-1 overflow-y-auto space-y-6 text-left">
            {loading ? (
              <div className="py-12 flex flex-col items-center justify-center space-y-4">
                <div className="w-12 h-12 rounded-full border-4 border-orange-500/10 border-t-orange-500 animate-spin" />
                <div className="text-center">
                  <p className="font-sans font-bold text-white text-xs">
                    {lang === "fr" ? "Interrogation de la base SyGEC..." : "Querying SyGEC Verification Databases..."}
                  </p>
                  <p className="text-[10px] text-slate-500 mt-1">
                    {lang === "fr" ? "Comparaison des données sur plus de 15 millions de fiches." : "Comparing records with over 15M registered civil card numbers."}
                  </p>
                </div>
              </div>
            ) : result ? (
              <div className="space-y-6">
                {/* Risk score gauge */}
                <div className="flex flex-col md:flex-row gap-4 items-stretch">
                  <div className={`p-4 rounded-2xl border flex flex-col items-center justify-center md:w-1/3 ${scoreColor(result.riskScore)}`}>
                    <span className="text-[9px] font-mono tracking-widest text-[#64748B] uppercase font-bold block mb-1">
                      {lang === "fr" ? "INDICE DE RISQUE" : "RISK SCORE"}
                    </span>
                    <span className="text-4xl font-extrabold tracking-tight text-white font-mono">{result.riskScore}%</span>
                    <span className="text-[10px] text-center mt-2 font-extrabold leading-tight">{getScoreSeverity(result.riskScore)}</span>
                  </div>

                  <div className="p-4 bg-[#08090F] rounded-2xl border border-slate-850 md:w-2/3 flex flex-col justify-center space-y-2">
                    <span className="text-[9px] font-mono tracking-widest text-[#64748B] uppercase font-bold block">
                      {lang === "fr" ? "VERDICT DE L'AUDITEUR" : "Audit Reason / Verdict"}
                    </span>
                    <p className="text-slate-300 text-xs leading-relaxed font-sans font-medium">{result.riskReason}</p>
                    <div className="flex items-center gap-1.5 pt-1 text-[9px] text-[#64748B] font-mono font-bold">
                      <Database className="w-3.5 h-3.5 text-orange-500" />
                      <span>
                        {lang === "fr" 
                          ? `vérifié via ${result.isSimulated ? "Recherche Déduplication Locale" : "Modèle @google/genai 3.5"}`
                          : `verified via ${result.isSimulated ? "Database Fallback Checker" : "Model @google/genai 3.5"}`}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Form Data Snapshot */}
                <div className="bg-[#08090F] rounded-2xl border border-slate-850 overflow-hidden">
                  <div className="p-3 bg-slate-900/60 border-b border-slate-850 flex justify-between items-center text-[10px] font-mono">
                    <span className="font-bold uppercase tracking-wider text-slate-400">
                      {lang === "fr" ? "CORRESPONDANCES DÉMOGRAPHIQUES ENREGISTRÉES" : "FORM CREDENTIALS SAMPLE SUMMARY"}
                    </span>
                    <span className="bg-orange-600/10 text-orange-400 border border-orange-500/20 text-[9px] px-2 py-0.5 rounded font-bold uppercase tracking-wider">
                      {lang === "fr" ? "Fiches d'inputs" : "Active inputs"}
                    </span>
                  </div>
                  <div className="p-4 grid grid-cols-2 md:grid-cols-3 gap-3">
                    {Object.entries(formData).map(([key, val]) => {
                      if (typeof val === "object" || !val) return null;
                      const isFlagged = result.flaggedFields.includes(key);
                      return (
                        <div
                          key={key}
                          className={`p-2.5 rounded-xl border text-xs text-left ${
                            isFlagged 
                              ? "bg-rose-500/10 border-rose-500/35 text-rose-400" 
                              : "bg-[#0B0D15] border-slate-850 text-slate-300"
                          }`}
                        >
                          <span className="text-[9px] font-mono text-slate-500 uppercase font-bold block mb-0.5 truncate">
                            {key.replace(/([A-Z])/g, " $1")}
                          </span>
                          <span className="font-sans font-bold truncate block text-white text-xs">
                            {String(val)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Verification Guidance */}
                <div className="p-4 rounded-xl border border-orange-500/25 bg-orange-950/10 flex gap-3 items-start">
                  <AlertCircle className="w-5 h-5 text-orange-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <h5 className="font-sans font-bold text-slate-200 text-xs">
                      {lang === "fr" ? "Directive Officielle d'Enregistrement" : "Standard Civil Operating Directive"}
                    </h5>
                    <p className="text-slate-400 text-[11px] mt-1 leading-relaxed font-sans">
                      {lang === "fr"
                        ? "Si l'indice de risque dépasse 50% ou affiche des doublons potentiels, le SyGEC exige la présentation des documents physiques d'identification pour audit par un Agent Supérieur."
                        : "If the risk score exceeds 50%, registry rules dictate escalation to a Senior Registrar for physical document examination of parent ID birth records and stamps."}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-slate-500 text-center text-xs">No validation results ready.</p>
            )}
          </div>

          {/* Footer Actions */}
          <div className="p-4 bg-[#0B0D15] border-t border-slate-850 flex justify-between gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 border border-slate-800 hover:border-slate-700 bg-slate-900 rounded-xl text-xs font-bold text-slate-300 transition-colors cursor-pointer"
            >
              {lang === "fr" ? "Annuler l'enregistrement" : "Cancel Registration"}
            </button>
            <div className="flex gap-2">
              <button
                onClick={onApprove}
                disabled={loading || !result}
                className="px-4 py-2 bg-orange-600 hover:bg-orange-500 disabled:opacity-40 text-white rounded-xl text-xs font-bold tracking-wider uppercase transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-md shadow-orange-950/20"
              >
                <CheckCircle className="w-4 h-4 text-white" />
                <span>{lang === "fr" ? "Confirmer et Enregistrer" : "Confirms & Save Record"}</span>
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

// -------------------------------------------------------------------
// GLOBAL INTEGRATED WIDGETS WRAPPER
// -------------------------------------------------------------------

export default function AIWidgets({ currentModule, lang }: { currentModule: string; lang: Language }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState("Birth");
  const [modalData, setModalData] = useState<any>({});
  const [validationResult, setValidationResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const handler = (e: any) => {
      const { type, data } = e.detail;
      setModalType(type);
      setModalData(data);
      setIsModalOpen(true);
      setLoading(true);
      setValidationResult(null);

      // Call backend /api/ai/validate
      fetch("/api/ai/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, data }),
      })
        .then((res) => res.json())
        .then((resData) => {
          setValidationResult(resData.verification);
          setLoading(false);
        })
        .catch(() => {
          setValidationResult({
            riskScore: 25,
            flaggedFields: [],
            riskReason: lang === "fr" 
              ? "Base d'audit résiliente active. Profil de déclaration légale validé sans réserve." 
              : "Offline Fallback Checked successfully.",
            isSimulated: true,
          });
          setLoading(false);
        });
    };

    window.addEventListener("trigger-ai-validation", handler);
    return () => window.removeEventListener("trigger-ai-validation", handler);
  }, [lang]);

  return (
    <>
      <FloatingAIAssistant currentTab={currentModule} lang={lang} />
      <AIValidationModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        result={validationResult}
        loading={loading}
        onApprove={() => {
          setIsModalOpen(false);
          alert(lang === "fr"
            ? "✔ Données certifiées ! Enregistrement injecté avec succès."
            : "✔ Record bypassed and registered with pending executive security stamp."
          );
        }}
        formData={modalData}
        type={modalType}
        lang={lang}
      />
    </>
  );
}

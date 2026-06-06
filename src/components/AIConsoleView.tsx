/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from "react";
import {
  Bot,
  Send,
  RefreshCw,
  FolderLock,
  BookOpen
} from "lucide-react";
import Markdown from "react-markdown";
import { Language, translations } from "../lib/translation";

interface AIConsoleViewProps {
  lang: Language;
}

interface Message {
  role: "user" | "model";
  text: string;
  time: string;
}

export default function AIConsoleView({ lang }: AIConsoleViewProps) {
  const t = translations[lang || "fr"];

  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isSending, setIsSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Initialize welcome text based on selected language
  useEffect(() => {
    setMessages([
      {
        role: "model",
        text: t.ai_assistant_welcome,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      }
    ]);
  }, [lang]);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || isSending) return;

    const userText = inputValue;
    setInputValue("");
    setMessages((prev) => [
      ...prev,
      {
        role: "user",
        text: userText,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
    setIsSending(true);

    try {
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          message: userText, 
          history: messages.map(m => ({ role: m.role, text: m.text })),
          systemInstruction: t.ai_assistant_system_prompt
        }),
      });
      const data = await response.json();
      
      setMessages((prev) => [
        ...prev,
        {
          role: "model",
          text: data.reply || (lang === "fr" ? "Erreur administrative : Aucune réponse du conseiller." : "Administrative Error: No response received..."),
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } catch (e) {
      setMessages((prev) => [
        ...prev,
        {
          role: "model",
          text: lang === "fr" 
            ? "*Mode Hors-ligne* : Impossible de joindre l'analyseur central. Veuillez vérifier votre connexion au serveur SyGEC."
            : "*Offline Mode*: Core analyzer unreachable. Please verify your connection to the SyGEC server.",
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  const handleQuickQuestion = (qn: string) => {
    setInputValue(qn);
  };

  const suggestions = lang === "fr" 
    ? [
        { label: "Vérifier s'il y a des doublons dans le régistre", text: "Pouvez-vous lancer une analyse pour détecter des doublons ou fraudes d'identité ?" },
        { label: "Quelles sont les conditions de naturalisation ?", text: "Quelles sont les conditions légales pour obtenir la citoyenneté congolaise par naturalisation ?" },
        { label: "Analyser la répartition de la population", text: "Faites-moi un rapport rapide sur la distribution démographique de la population du pays." }
      ]
    : [
        { label: "Are there duplicate profiles in the system?", text: "Can you run a check to find anomalies or potential duplicate identities?" },
        { label: "What are naturalisation criteria?", text: "What are the legal guidelines for obtaining Congolese citizenship through naturalisation?" },
        { label: "Analyze dynamic demographic metrics", text: "Give me a quick breakdown on the democratic regional distribution of citizens." }
      ];

  return (
    <div id="ai-console-view-panel" className="h-[calc(100vh-140px)] flex flex-col lg:flex-row gap-6 font-sans select-none animate-fadeIn text-slate-200">
      
      {/* Policy guide left list - Glassmorphic styled */}
      <div className="w-full lg:w-80 bg-[#0B0D15]/80 backdrop-blur-md p-5 rounded-2xl border border-slate-800 flex flex-col justify-between hidden lg:flex">
        <div className="space-y-4">
          <div className="flex items-center gap-2.5 border-b border-slate-800 pb-3">
            <BookOpen className="w-4.5 h-4.5 text-orange-500" />
            <h3 className="font-sans font-extrabold text-[12px] uppercase tracking-wider text-slate-100">
              {lang === "fr" ? "GUIDE DE SUGGESTIONS IA" : "AI SUGGESTIONS COMPASS"}
            </h3>
          </div>

          <div className="space-y-3">
            <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest block">
              {lang === "fr" ? "QUESTIONS PRÉ-SET" : "SUGGESTED INQUIRIES"}
            </span>
            
            {suggestions.map((sug, i) => (
              <button
                key={i}
                onClick={() => handleQuickQuestion(sug.text)}
                className="w-full text-left p-3 rounded-xl bg-[#131722] hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-xs text-slate-300 transition-all cursor-pointer font-medium leading-relaxed block"
              >
                "{sug.label}"
              </button>
            ))}
          </div>
        </div>

        <div className="p-3.5 bg-orange-950/10 border border-orange-500/20 text-[10px] text-orange-500 rounded-xl flex items-start gap-2 text-left shadow-md">
          <FolderLock className="w-4 h-4 flex-shrink-0" />
          <p className="leading-relaxed font-semibold">
            {lang === "fr" 
              ? "SÉCURITÉ CENTRALISÉE : Les réponses sont ancrées et vérifiées sur les registres d'état civil d'identité de l'administration."
              : "CORE ADVISORY: All analytical feedbacks are strictly anchored on actual federal civil records databases to mitigate hallucinations."}
          </p>
        </div>
      </div>

      {/* Main chat window panels */}
      <div className="flex-1 bg-[#0B0D15]/80 backdrop-blur-md border border-slate-800 rounded-2xl overflow-hidden flex flex-col justify-between">
        
        {/* Chat Header */}
        <div className="p-4 bg-[#11131E] border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 bg-orange-600/10 text-orange-500 rounded-lg border border-orange-500/20">
              <Bot className="w-4.5 h-4.5" />
            </div>
            <div>
              <h3 className="font-sans font-bold text-xs uppercase tracking-wider text-white">
                {t.ai_assistant_title}
              </h3>
              <p className="text-[10px] text-orange-500 font-mono tracking-widest font-bold">
                {lang === "fr" ? "AUDIT SÉMANTIQUE & COHÉRENCE" : "SEMANTIC COMPLIANCE ENGINE"}
              </p>
            </div>
          </div>
          <span className="flex h-2.5 w-2.5 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-orange-500"></span>
          </span>
        </div>

        {/* Scrollable messages arena */}
        <div className="flex-1 p-6 overflow-y-auto space-y-4 max-h-[calc(100vh-320px)] bg-[#03060E]">
          {messages.map((m, idx) => {
            const isAI = m.role === "model";
            return (
              <div
                key={idx}
                className={`flex gap-3 max-w-3xl select-text ${isAI ? "mr-auto text-left" : "ml-auto text-right flex-row-reverse"}`}
              >
                {/* avatar */}
                <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center font-bold text-xs ${
                  isAI
                    ? "bg-orange-600/10 text-orange-500 border border-orange-500/20"
                    : "bg-slate-800 text-white"
                }`}>
                  {isAI ? "AI" : "ME"}
                </div>

                <div className="space-y-1">
                  <div className={`p-4 rounded-xl text-xs font-sans leading-relaxed text-slate-200 border ${
                    isAI
                      ? "bg-[#11131E] border-slate-800 text-left"
                      : "bg-[#1C1F30] border-slate-700 text-left"
                  }`}>
                    {isAI ? (
                      <div className="markdown-body">
                        <Markdown>{m.text}</Markdown>
                      </div>
                    ) : (
                      <p>{m.text}</p>
                    )}
                  </div>
                  <span className="text-[9px] text-slate-500 font-mono block px-1">
                    {m.time}
                  </span>
                </div>
              </div>
            );
          })}
          <div ref={scrollRef} />
        </div>

        {/* Input prompt footer */}
        <form onSubmit={handleSendMessage} className="p-4 bg-[#11131E] border-t border-slate-800 flex gap-2">
          <input
            id="ai-console-chat-input"
            type="text"
            required
            disabled={isSending}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            className="flex-1 bg-[#090A0F] border border-slate-800 focus:border-orange-500 text-white focus:outline-none rounded-xl px-4 py-2.5 text-xs font-sans placeholder-slate-500 transition-colors"
            placeholder={t.ai_assistant_prompt}
          />
          <button
            id="btn-ai-console-chat-submit"
            type="submit"
            disabled={isSending}
            className="p-2 px-4 bg-orange-600 hover:bg-orange-500 disabled:opacity-50 text-white rounded-xl transition-all cursor-pointer flex-shrink-0 shadow-md shadow-orange-950/20 flex items-center justify-center"
          >
            {isSending ? (
              <RefreshCw className="w-4 h-4 text-white animate-spin" />
            ) : (
              <Send className="w-4 h-4 text-white" />
            )}
          </button>
        </form>
      </div>
    </div>
  );
}

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";
import AIWidgets from "./components/AIWidgets";
import { Language, translations } from "./lib/translation";

// Views
import DashboardView from "./components/DashboardView";
import CitizensView from "./components/CitizensView";
import RegistrationsView from "./components/RegistrationsView";
import CitizenshipRequestsView from "./components/CitizenshipRequestsView";
import CertificatesView from "./components/CertificatesView";
import ReportsView from "./components/ReportsView";
import AIConsoleView from "./components/AIConsoleView";
import AdministrationView from "./components/AdministrationView";
import AuthView from "./components/AuthView";

import { auth, db, handleFirestoreError, OperationType } from "./firebase";
import { signOut, onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";

import {
  Citizen,
  BirthRecord,
  DeathRecord,
  MarriageRecord,
  CitizenshipRequest,
  ActivityLog,
  UserSession,
  UserRole,
  SingleStatusCertificate
} from "./types";

export default function App() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [currentTab, setCurrentTab] = useState("dashboard");
  const [lang, setLang] = useState<Language>(() => {
    return (localStorage.getItem("sygec_lang") as Language) || "fr";
  });

  const handleLangChange = (nextLang: Language) => {
    setLang(nextLang);
    localStorage.setItem("sygec_lang", nextLang);
  };

  const [theme, setTheme] = useState<"light" | "dark">(() => {
    return (localStorage.getItem("sygec_theme") as "light" | "dark") || "dark";
  });

  const handleThemeChange = (nextTheme: "light" | "dark") => {
    setTheme(nextTheme);
    localStorage.setItem("sygec_theme", nextTheme);
  };

  // Authentication States
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);

  // Global database arrays
  const [citizens, setCitizens] = useState<Citizen[]>([]);
  const [births, setBirths] = useState<BirthRecord[]>([]);
  const [deaths, setDeaths] = useState<DeathRecord[]>([]);
  const [marriages, setMarriages] = useState<MarriageRecord[]>([]);
  const [singleStatusList, setSingleStatusList] = useState<SingleStatusCertificate[]>([]);
  const [citizenshipRequests, setCitizenshipRequests] = useState<CitizenshipRequest[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);

  // User session state
  const [session, setSession] = useState<UserSession>({
    userEmail: "registrar.officer@gov.mo",
    userName: "Agent Evelyn Carter",
    userRole: "Senior Registrar",
    department: "SyGEC Civil Registry",
    sessionExpirationSeconds: 1200,
  });

  // Observe active auth credentials state changes
  useEffect(() => {
    if (!auth) {
      setAuthLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      try {
        if (firebaseUser) {
          let userDoc;
          try {
            userDoc = await getDoc(doc(db, "users", firebaseUser.uid));
          } catch (fErr: any) {
            // Handle offline and other Firestore exceptions gracefully by logging of structured info but not crashing the state
            const errInfo = {
              error: fErr?.message || String(fErr),
              operationType: OperationType.GET,
              path: `users/${firebaseUser.uid}`,
              authInfo: {
                userId: firebaseUser.uid,
                email: firebaseUser.email,
                emailVerified: firebaseUser.emailVerified,
                isAnonymous: firebaseUser.isAnonymous,
                providerInfo: firebaseUser.providerData?.map((p: any) => ({ providerId: p.providerId, email: p.email })) || []
              }
            };
            console.error("Firestore Error: ", JSON.stringify(errInfo));
          }

          if (userDoc && userDoc.exists()) {
            const data = userDoc.data();
            setSession({
              userEmail: data.email,
              userName: data.fullName,
              userRole: data.role as UserRole,
              department: data.role === "Administrator" ? "SyGEC Headquarters" : "SyGEC Registry Division",
              sessionExpirationSeconds: 1200,
              photoURL: firebaseUser.photoURL || data.photoURL || undefined
            });
          } else {
            const email = firebaseUser.email || "officer@sygec.gov.cd";
            let fallbackName = firebaseUser.displayName;
            if (!fallbackName) {
              const namePart = email.split("@")[0];
              fallbackName = namePart
                .split(".")
                .map((p: string) => p.charAt(0).toUpperCase() + p.slice(1))
                .join(" ");
            }
            // For the user email or users with admin concepts, make them Administrator so they have full access
            const isEmailAdmin = email.toLowerCase().includes("admin") || email.toLowerCase().includes("dorcasbagalwa");
            const role: UserRole = isEmailAdmin ? "Administrator" : "Senior Registrar";

            setSession({
              userEmail: email,
              userName: fallbackName || "Officier SyGEC",
              userRole: role,
              department: role === "Administrator" ? "SyGEC Headquarters" : "SyGEC Registry Division",
              sessionExpirationSeconds: 1200,
              photoURL: firebaseUser.photoURL || undefined
            });
          }
          setIsAuthenticated(true);
        } else {
          // Handled elsewhere or skipped
        }
      } catch (err) {
        console.error("Auth state loading erred:", err);
      } finally {
        setAuthLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  // Application indices loading indicator
  const [loading, setLoading] = useState(true);

  // Quick helper to fetch all system databases
  const fetchAllData = async () => {
    try {
      const [
        resCitizens,
        resBirths,
        resDeaths,
        resMarriages,
        resSingleStatus,
        resRequests,
        resLogs,
        resSession,
      ] = await Promise.all([
        fetch("/api/citizens"),
        fetch("/api/births"),
        fetch("/api/deaths"),
        fetch("/api/marriages"),
        fetch("/api/single-status"),
        fetch("/api/naturalizations"),
        fetch("/api/admin/logs"),
        fetch("/api/auth/session"),
      ]);

      const [
        citizensData,
        birthsData,
        deathsData,
        marriagesData,
        singleStatusData,
        requestsData,
        logsData,
        sessionData,
      ] = await Promise.all([
        resCitizens.json(),
        resBirths.json(),
        resDeaths.json(),
        resMarriages.json(),
        resSingleStatus.json(),
        resRequests.json(),
        resLogs.json(),
        resSession.json(),
      ]);

      setCitizens(citizensData);
      setBirths(birthsData);
      setDeaths(deathsData);
      setMarriages(marriagesData);
      setSingleStatusList(singleStatusData);
      setCitizenshipRequests(requestsData);
      setActivityLogs(logsData);

      if (sessionData && sessionData.userRole) {
        setSession(sessionData);
      }
    } catch (e) {
      console.error("Database connection failure:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  // Update backend role clearance simulator
  const handleRoleSwap = async (nextRole: UserRole) => {
    try {
      const res = await fetch("/api/auth/session", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: nextRole }),
      });
      const data = await res.json();
      setSession(data);
      // Fetch latest logs to capture clearance logs
      const resLogs = await fetch("/api/admin/logs");
      const logsData = await resLogs.json();
      setActivityLogs(logsData);
    } catch (e) {
      console.error(e);
    }
  };

  // Modify active citizens profile statuses
  const handleModifyCitizenStatus = async (nin: string, status: "Active" | "Suspended") => {
    try {
      const res = await fetch(`/api/citizens/${nin}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        // Sync arrays
        const updatedRes = await fetch("/api/citizens");
        const updatedData = await updatedRes.json();
        setCitizens(updatedData);

        const resLogs = await fetch("/api/admin/logs");
        const logsData = await resLogs.json();
        setActivityLogs(logsData);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Submitting Birth record declaration
  const handleAddBirth = async (record: any): Promise<boolean> => {
    try {
      const res = await fetch("/api/births", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(record),
      });
      if (res.ok) {
        // re sync
        fetchAllData();
        return true;
      }
    } catch (e) {
      console.error(e);
    }
    return false;
  };

  // Submitting Death clearance declaration
  const handleAddDeath = async (record: any): Promise<boolean> => {
    try {
      const res = await fetch("/api/deaths", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(record),
      });
      if (res.ok) {
        fetchAllData();
        return true;
      }
    } catch (e) {
      console.error(e);
    }
    return false;
  };

  // Submitting Marriage license registration
  const handleAddMarriage = async (record: any): Promise<boolean> => {
    try {
      const res = await fetch("/api/marriages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(record),
      });
      if (res.ok) {
        fetchAllData();
        return true;
      }
    } catch (e) {
      console.error(e);
    }
    return false;
  };

  // Submitting Single Status clearance application
  const handleAddSingleStatus = async (record: any): Promise<boolean> => {
    try {
      const res = await fetch("/api/single-status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(record),
      });
      if (res.ok) {
        fetchAllData();
        return true;
      }
    } catch (e) {
      console.error(e);
    }
    return false;
  };

  // Approving naturalization citizenship requests (Administrator required)
  const handleApproveNaturalization = async (id: string) => {
    try {
      const res = await fetch(`/api/naturalizations/${id}/approve`, {
        method: "PUT",
      });
      if (res.ok) {
        fetchAllData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Rejecting naturalizations
  const handleRejectNaturalization = async (id: string) => {
    try {
      const res = await fetch(`/api/naturalizations/${id}/reject`, {
        method: "PUT",
      });
      if (res.ok) {
        fetchAllData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Generate badge metrics
  const pendingCounts = {
    births: births.filter((b) => b.status === "Pending").length,
    deaths: deaths.filter((d) => d.status === "Pending").length,
    marriages: marriages.filter((m) => m.status === "Pending").length,
    singleStatus: singleStatusList.filter((s) => s.status === "Pending").length,
    citizenship: citizenshipRequests.filter((r) => r.status === "Pending").length,
  };

  const totalPendingBadges = pendingCounts.births + pendingCounts.deaths + pendingCounts.marriages + pendingCounts.singleStatus + pendingCounts.citizenship;

  const handleCreateCitizenMockClick = () => {
    setCurrentTab("births"); // directs users to filing console
  };

  // Render correct main view based on selected tab state
  const renderTabContent = () => {
    switch (currentTab) {
      case "dashboard":
        return (
          <DashboardView
            onTabChange={(tab) => setCurrentTab(tab)}
            citizensCount={citizens.length}
            birthsCount={births.length}
            deathsCount={deaths.length}
            marriagesCount={marriages.length}
            citizenshipCount={citizenshipRequests.length}
            pendingCounts={pendingCounts}
            lang={lang}
            births={births}
            deaths={deaths}
            marriages={marriages}
          />
        );
      case "citizens":
        return (
          <CitizensView
            citizens={citizens}
            role={session.userRole}
            onAddCitizenClick={handleCreateCitizenMockClick}
            onModifyCitizenStatus={handleModifyCitizenStatus}
            lang={lang}
          />
        );
      case "births":
      case "marriages":
      case "deaths":
      case "single-status":
        return (
          <RegistrationsView
            role={session.userRole}
            citizens={citizens}
            onAddBirth={handleAddBirth}
            onAddDeath={handleAddDeath}
            onAddMarriage={handleAddMarriage}
            onAddSingleStatus={handleAddSingleStatus}
            initialSubTab={
              currentTab === "single-status"
                ? "single_status"
                : currentTab === "marriages"
                ? "marriage"
                : currentTab === "deaths"
                ? "death"
                : "birth"
            }
            onTriggerAIValidation={(type, data) => {
              // Direct modal controller is triggered inside AIWidgets
              const event = new CustomEvent("trigger-ai-validation", { detail: { type, data } });
              window.dispatchEvent(event);
            }}
            lang={lang}
          />
        );
      case "citizenship":
        return (
          <CitizenshipRequestsView
            role={session.userRole}
            requests={citizenshipRequests}
            onApproveRequest={handleApproveNaturalization}
            onRejectRequest={handleRejectNaturalization}
            lang={lang}
          />
        );
      case "certificates":
        return (
          <CertificatesView
            births={births}
            deaths={deaths}
            marriages={marriages}
            singleStatusCertificates={singleStatusList}
            lang={lang}
          />
        );
      case "reports":
        return (
          <ReportsView
            citizens={citizens}
            births={births}
            deaths={deaths}
            marriages={marriages}
            lang={lang}
          />
        );
      case "assistant":
        return <AIConsoleView lang={lang} />;
      case "admin":
        return (
          <AdministrationView
            logs={activityLogs}
            onRefreshLogs={async () => {
              const res = await fetch("/api/admin/logs");
              const data = await res.json();
              setActivityLogs(data);
            }}
            lang={lang}
          />
        );
      default:
        return <div>Invalid View</div>;
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#070913] font-sans antialiased text-slate-200 flex flex-col justify-center items-center">
        <div className="w-10 h-10 border-4 border-slate-800/60 border-t-orange-500 rounded-full animate-spin" />
        <span className="text-[11px] font-mono tracking-widest text-orange-400 uppercase font-bold mt-4 animate-pulse">
          {lang === "fr" ? "VALIDATION DES CODES DE SÉCURITÉ DE CLAIRANCE..." : "VALIDATING SECURITY CLEARANCE CODES..."}
        </span>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <AuthView
        lang={lang}
        onLangChange={handleLangChange}
        onAuthSuccess={(sessionInfo) => {
          setSession({
            userEmail: sessionInfo.userEmail,
            userName: sessionInfo.userName,
            userRole: sessionInfo.userRole as UserRole,
            department: sessionInfo.department,
            sessionExpirationSeconds: 1200
          });
          setIsAuthenticated(true);
          
          // Role-based redirection mapping rules
          const role = sessionInfo.userRole;
          if (role === "Administrator") {
            setCurrentTab("dashboard");
          } else if (role === "Civil Officer" || role === "Senior Registrar" || role === "Clerical Officer") {
            setCurrentTab("births"); // Redirect Civil Officers to Civil registry modules
          } else if (role === "Citizenship Officer") {
            setCurrentTab("citizenship"); // Redirect Citizenship Officers to citizenship requests list
          } else {
            setCurrentTab("dashboard"); // Default / Viewer read-only dashboard redirect
          }
        }}
        onContinueAsGuest={() => {
          setSession({
            userEmail: "registrar.officer@gov.mo",
            userName: "Agent Evelyn Carter",
            userRole: "Senior Registrar",
            department: "SyGEC Civil Registry",
            sessionExpirationSeconds: 1200,
          });
          setIsAuthenticated(true);
        }}
      />
    );
  }

  return (
    <div className={`flex h-screen bg-[#070913] text-slate-100 font-sans antialiased overflow-hidden select-none ${theme === "light" ? "light" : ""}`}>
      
      {/* Sidebar navigation */}
      <Sidebar
        currentTab={currentTab}
        collapsed={collapsed}
        onTabChange={(tab) => setCurrentTab(tab)}
        setCollapsed={setCollapsed}
        pendingCounts={pendingCounts}
        lang={lang}
        mobileMenuOpen={mobileMenuOpen}
        setMobileMenuOpen={setMobileMenuOpen}
        theme={theme}
        onThemeChange={handleThemeChange}
        onSignOut={async () => {
          setIsAuthenticated(false);
          if (auth) {
            await signOut(auth);
          }
        }}
      />

      {/* Main Core Layout Panels: Topbar & Inner Content scroll viewport */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden relative">
        {/* Top bar header info */}
        <Topbar
          currentRole={session.userRole || session.role || "Senior Registrar"}
          onRoleChange={handleRoleSwap}
          userName={session.userName}
          department={session.department}
          lang={lang}
          onLangChange={handleLangChange}
          photoURL={session.photoURL}
          onMenuToggle={() => setMobileMenuOpen(!mobileMenuOpen)}
          onSignOut={async () => {
            setIsAuthenticated(false);
            if (auth) {
              await signOut(auth);
            }
          }}
        />

        {/* Content workspace wrapper */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6 bg-[#03060E] text-slate-100 focus:outline-none">
          {loading ? (
            <div className="h-full flex flex-col items-center justify-center space-y-4">
              <div className="w-10 h-10 border-4 border-slate-800/80 border-t-orange-500 rounded-full animate-spin" />
              <span className="text-xs font-semibold text-orange-500 uppercase tracking-widest font-mono">
                {lang === "fr" ? "Initialisation du registre d'état civil..." : "Initiating SyGEC Civil Status ledger..."}
              </span>
            </div>
          ) : (
            renderTabContent()
          )}
        </main>
      </div>

      {/* global Floating AI widgets context drawers & verification dialogs */}
      <AIWidgets currentModule={currentTab} lang={lang} />
    </div>
  );
}

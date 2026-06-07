/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  Lock, 
  Unlock, 
  Mail, 
  User, 
  Phone, 
  ShieldCheck, 
  Eye, 
  EyeOff, 
  Loader2, 
  Building, 
  AlertCircle, 
  CheckCircle2,
  Check
} from "lucide-react";
import { auth, db, handleFirestoreError, OperationType } from "../firebase";
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  sendPasswordResetEmail
} from "firebase/auth";
import { doc, setDoc, getDoc, collection, query, where, getDocs, deleteDoc } from "firebase/firestore";
import { UserRole } from "../types";
import { Language, translations } from "../lib/translation";
import { motion, AnimatePresence } from "motion/react";

interface AuthViewProps {
  onAuthSuccess: (session: {
    userEmail: string;
    userName: string;
    userRole: string;
    department: string;
  }) => void;
  onContinueAsGuest: () => void;
  lang: Language;
  onLangChange: (lang: Language) => void;
}

export default function AuthView({ 
  onAuthSuccess, 
  onContinueAsGuest, 
  lang, 
  onLangChange 
}: AuthViewProps) {
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Form Fields
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  // States
  const [showPassword, setShowPassword] = useState(false);
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetLoading, setResetLoading] = useState(false);
  const [resetSuccess, setResetSuccess] = useState("");
  const [resetError, setResetError] = useState("");

  const t = translations[lang || "fr"];

  // Password strength state
  const [pwStrength, setPwStrength] = useState({
    score: 0,
    text: "Too short",
    color: "bg-slate-800",
    textColor: "text-slate-500",
  });

  // Calculate strength dynamically
  useEffect(() => {
    if (!password) {
      setPwStrength({ score: 0, text: lang === "fr" ? "Trop court" : "Too short", color: "bg-slate-800", textColor: "text-slate-500" });
      return;
    }
    let score = 0;
    if (password.length >= 8) score += 1;
    if (/[A-Z]/.test(password)) score += 1;
    if (/[0-9]/.test(password)) score += 1;
    if (/[^a-zA-Z0-9]/.test(password)) score += 1;

    let text = lang === "fr" ? "Faible" : "Weak";
    let color = "bg-rose-500";
    let textColor = "text-rose-400";

    if (score === 2 || score === 3) {
      text = lang === "fr" ? "Modéré" : "Moderate";
      color = "bg-orange-500";
      textColor = "text-orange-400";
    } else if (score === 4) {
      text = lang === "fr" ? "Fort" : "Strong";
      color = "bg-[#22C55E]";
      textColor = "text-[#22C55E]";
    }

    setPwStrength({ score, text, color, textColor });
  }, [password, lang]);

  // Load "Remember Me"
  useEffect(() => {
    try {
      const savedEmail = localStorage.getItem("sygec_remembered_email");
      if (savedEmail) {
        setEmail(savedEmail);
        setRememberMe(true);
      }
    } catch (_) {}
  }, []);

  // Standard Email sign-in
  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setErrorMsg(t.auth_error_missing);
      return;
    }
    setErrorMsg("");
    setSuccessMsg("");
    setLoading(true);

    try {
      if (!auth || !db) {
        throw new Error("Local databases offline.");
      }
      const userCredential = await signInWithEmailAndPassword(auth, email.trim(), password);
      const user = userCredential.user;

      if (rememberMe) {
        localStorage.setItem("sygec_remembered_email", email.trim());
      } else {
        localStorage.removeItem("sygec_remembered_email");
      }

      // Query firestore role
      let userDoc;
      try {
        userDoc = await getDoc(doc(db, "users", user.uid));
      } catch (fErr) {
        handleFirestoreError(fErr, OperationType.GET, `users/${user.uid}`);
      }

      if (userDoc && userDoc.exists()) {
        const data = userDoc.data();
        onAuthSuccess({
          userEmail: data.email || user.email || "",
          userName: data.fullName || "Authorized Professional",
          userRole: (data.role as UserRole) || "Viewer",
          department: data.role === "Administrator" ? "SyGEC Headquarters" : "SyGEC Registry Division",
        });
      } else {
        // Fallback profile
        onAuthSuccess({
          userEmail: user.email || "officer@gov.mo",
          userName: "Assigned Agent",
          userRole: "Viewer",
          department: "SyGEC Civil Registry",
        });
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(t.auth_error_credentials);
    } finally {
      setLoading(false);
    }
  };

  // Google OAuth sign-in with auto profile database check
  const handleGoogleSignIn = async () => {
    setErrorMsg("");
    setSuccessMsg("");
    setLoading(true);

    try {
      if (!auth || !db) {
        throw new Error("System configuration databases are offline.");
      }
      const provider = new GoogleAuthProvider();
      const userCredential = await signInWithPopup(auth, provider);
      const user = userCredential.user;

      // Check if user exists in Firestore
      const userDocRef = doc(db, "users", user.uid);
      let userDoc;
      try {
        userDoc = await getDoc(userDocRef);
      } catch (fErr) {
        handleFirestoreError(fErr, OperationType.GET, `users/${user.uid}`);
      }

      let finalRole: UserRole = "Viewer";
      let fullNameValue = user.displayName || "Google Operator";
      let phoneNumberValue = user.phoneNumber || "";

      if (userDoc && userDoc.exists()) {
        const existingData = userDoc.data();
        finalRole = (existingData.role as UserRole) || "Viewer";
        fullNameValue = existingData.fullName || fullNameValue;
        phoneNumberValue = existingData.phoneNumber || phoneNumberValue;
      } else {
        // Check if there is a pre-authorized entry matching the email
        let preAuthRef = null;
        try {
          const q = query(
            collection(db, "users"),
            where("email", "==", (user.email || "").toLowerCase().trim())
          );
          const qSnap = await getDocs(q);
          if (!qSnap.empty) {
            for (const dSnap of qSnap.docs) {
              const dData = dSnap.data();
              if (dData.preAuthorized === true) {
                finalRole = (dData.role as UserRole) || "Viewer";
                fullNameValue = dData.fullName || fullNameValue;
                phoneNumberValue = dData.phoneNumber || phoneNumberValue;
                preAuthRef = dSnap.ref;
                break;
              }
            }
          }
        } catch (fErr) {
          handleFirestoreError(fErr, OperationType.LIST, "users");
        }

        // Delete the pre-authorized placeholder document
        if (preAuthRef) {
          try {
            await deleteDoc(preAuthRef);
          } catch (fErr) {
            handleFirestoreError(fErr, OperationType.DELETE, preAuthRef.path);
          }
        }

        // Auto-provision user profile
        const newUserProfile = {
          uid: user.uid,
          fullName: fullNameValue,
          email: user.email?.toLowerCase().trim() || "",
          phoneNumber: phoneNumberValue,
          role: finalRole,
          createdAt: new Date().toISOString()
        };
        try {
          await setDoc(userDocRef, newUserProfile);
        } catch (fErr) {
          handleFirestoreError(fErr, OperationType.WRITE, `users/${user.uid}`);
        }
      }

      onAuthSuccess({
        userEmail: user.email || "",
        userName: fullNameValue,
        userRole: finalRole,
        department: finalRole === "Administrator" ? "SyGEC Headquarters" : "SyGEC Registry Division",
      });
    } catch (err: any) {
      console.error(err);
      let customErr = t.auth_error_google;
      if (err instanceof Error && (err.message.includes("popup-closed-by-user") || err.message.includes("promise") || err.message.includes("assertion"))) {
        customErr = lang === "fr" 
          ? "La fenêtre de connexion Google a été bloquée ou fermée par le navigateur. Veuillez autoriser les popups pour l'application ou utiliser un accès alternatif de démo ci-dessous." 
          : "Google login popup was blocked or closed by the browser. Please allow popups for the application or use an alternative demo access below.";
      } else if (err?.code === "auth/popup-closed-by-user" || err?.code === "auth/cancelled-popup-request") {
        customErr = lang === "fr"
          ? "Fenêtre d'authentification fermée. Veuillez autoriser les popups ou utiliser l'accès de démo ci-dessous."
          : "Popup window closed. Please allow popups or use the demo login options below.";
      }
      setErrorMsg(customErr);
    } finally {
      setLoading(false);
    }
  };

  // Demo Profile Login with Auto-registration
  const handleDemoProfileLogin = async (role: UserRole) => {
    setErrorMsg("");
    setSuccessMsg("");
    setLoading(true);

    try {
      if (!auth || !db) {
        throw new Error("System configuration databases are offline.");
      }

      // Generate a deterministic email/password for the demo role
      const sanitizedRole = role.toLowerCase().replace(/ /g, "");
      const email = `demo.${sanitizedRole}@sygec.gouv.cd`;
      const password = "DemoSecurePassword123!";
      let user;

      try {
        // Try standard sign-in first
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        user = userCredential.user;
      } catch (signInErr: any) {
        // If the account does not exist, let's create it on the fly!
        if (signInErr.code === "auth/user-not-found" || signInErr.code === "auth/invalid-credential" || signInErr.code === "auth/wrong-password" || signInErr.code === "auth/invalid-email") {
          try {
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            user = userCredential.user;
          } catch (createErr: any) {
            // If creation failed but now user exists, try signing in one more time
            if (createErr.code === "auth/email-already-in-use") {
              const retryCredential = await signInWithEmailAndPassword(auth, email, password);
              user = retryCredential.user;
            } else {
              throw createErr;
            }
          }
        } else {
          throw signInErr;
        }
      }

      // Now ensure they have an active Firestore profile matching the role
      const userDocRef = doc(db, "users", user.uid);
      let userDoc;
      try {
        userDoc = await getDoc(userDocRef);
      } catch (fErr) {
        // Log error
      }

      let fullNameValue = "";
      if (role === "Administrator") {
        fullNameValue = "Directeur Général SyGEC";
      } else if (role === "Senior Registrar") {
        fullNameValue = "Registrateur Principal Kabila";
      } else if (role === "Clerical Officer") {
        fullNameValue = "Officier d'État Civil Lumumba";
      } else {
        fullNameValue = "Observateur National";
      }

      if (!userDoc || !userDoc.exists()) {
        const newUserProfile = {
          uid: user.uid,
          fullName: fullNameValue,
          email: email,
          phoneNumber: "+243812345678",
          role: role,
          createdAt: new Date().toISOString()
        };
        try {
          await setDoc(userDocRef, newUserProfile);
        } catch (fErr) {
          handleFirestoreError(fErr, OperationType.WRITE, `users/${user.uid}`);
        }
      }

      setSuccessMsg(lang === "fr" ? "Authentification démo réussie !" : "Demo authentication successful!");
      
      onAuthSuccess({
        userEmail: email,
        userName: fullNameValue,
        userRole: role,
        department: role === "Administrator" ? "SyGEC Headquarters" : "SyGEC Registry Division",
      });
    } catch (err: any) {
      console.error("Demo login error:", err);
      setErrorMsg(lang === "fr" 
        ? "L'accès démo a échoué. Veuillez utiliser l'inscription standard par email ou réessayer."
        : "Demo access failed. Please proceed with standard email registration or retry.");
    } finally {
      setLoading(false);
    }
  };

  // Profile Registration
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (!fullName.trim() || fullName.trim().length < 3) {
      setErrorMsg(lang === "fr" ? "Veuillez fournir votre nom d'identité légal." : "Provide your full legal identity name.");
      return;
    }
    if (pwStrength.score < 2) {
      setErrorMsg(lang === "fr" ? "La sécurité du mot de passe est insuffisante." : "Security password score too weak.");
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg(lang === "fr" ? "Les mots de passe ne correspondent pas." : "Passwords do not match.");
      return;
    }
    if (!termsAccepted) {
      setErrorMsg(lang === "fr" ? "Vous devez accepter la déclaration sur l'honneur." : "You must accept the honor conditions.");
      return;
    }

    setLoading(true);

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email.trim(), password);
      const user = userCredential.user;

      // Check if user has a pre-authorized entry matching registering email
      let assignedRole: UserRole = "Viewer";
      let finalFullName = fullName.trim();
      let finalPhoneNumber = phoneNumber.replace(/[^0-9+]/g, "");
      let preAuthRef = null;

      try {
        const q = query(
          collection(db, "users"),
          where("email", "==", email.toLowerCase().trim())
        );
        const qSnap = await getDocs(q);
        if (!qSnap.empty) {
          for (const dSnap of qSnap.docs) {
            const dData = dSnap.data();
            if (dData.preAuthorized === true) {
              assignedRole = (dData.role as UserRole) || "Viewer";
              finalFullName = dData.fullName || finalFullName;
              finalPhoneNumber = dData.phoneNumber || finalPhoneNumber;
              preAuthRef = dSnap.ref;
              break;
            }
          }
        }
      } catch (fErr) {
        handleFirestoreError(fErr, OperationType.LIST, "users");
      }

      // Delete the pre-authorized placeholder document
      if (preAuthRef) {
        try {
          await deleteDoc(preAuthRef);
        } catch (fErr) {
          handleFirestoreError(fErr, OperationType.DELETE, preAuthRef.path);
        }
      }

      const userProfile = {
        uid: user.uid,
        fullName: finalFullName,
        email: email.toLowerCase().trim(),
        phoneNumber: finalPhoneNumber,
        role: assignedRole,
        createdAt: new Date().toISOString()
      };

      try {
        await setDoc(doc(db, "users", user.uid), userProfile);
      } catch (fErr) {
        handleFirestoreError(fErr, OperationType.WRITE, `users/${user.uid}`);
      }

      setSuccessMsg(lang === "fr" ? "Compte créé ! Redirection..." : "Account created! Routing system...");
      
      onAuthSuccess({
        userEmail: userProfile.email,
        userName: userProfile.fullName,
        userRole: userProfile.role,
        department: "SyGEC Civil Registry"
      });
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || t.auth_error_network);
    } finally {
      setLoading(false);
    }
  };

  // Forgot Password resets link
  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetEmail) return;
    setResetError("");
    setResetSuccess("");
    setResetLoading(true);

    try {
      await sendPasswordResetEmail(auth, resetEmail.trim());
      setResetSuccess(t.recovery_success);
    } catch (err: any) {
      console.error(err);
      setResetError(t.recovery_error);
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#070913] text-slate-200 flex flex-col justify-center items-center py-12 px-4 sm:px-6 relative overflow-hidden">
      
      {/* Dynamic ambient background glow */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_-10%,rgba(249,115,22,0.11),rgba(0,0,0,0))]" />
      <div className="absolute top-1/4 left-1/4 w-80 h-80 bg-orange-600/5 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-amber-600/5 blur-[120px] rounded-full pointer-events-none" />

      {/* Frame Container */}
      <div className="max-w-md w-full relative z-10 space-y-5">
        
        {/* Language selector toggle in outer corner */}
        <div className="flex justify-end pr-2">
          <div className="flex bg-[#11131E] rounded-lg p-0.5 border border-slate-800">
            <button
              onClick={() => onLangChange("fr")}
              className={`px-3 py-1 text-[10px] font-bold rounded-md uppercase transition-all cursor-pointer ${
                lang === "fr" ? "bg-orange-600 text-white shadow-md shadow-orange-950/20" : "text-slate-400"
              }`}
            >
              Français
            </button>
            <button
              onClick={() => onLangChange("en")}
              className={`px-3 py-1 text-[10px] font-bold rounded-md uppercase transition-all cursor-pointer ${
                lang === "en" ? "bg-orange-600 text-white shadow-md shadow-orange-950/20" : "text-slate-400"
              }`}
            >
              English
            </button>
          </div>
        </div>

        {/* Logo/Identity */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center p-3.5 bg-orange-600/10 border border-orange-500/20 rounded-2xl shadow-xl">
            <ShieldCheck className="w-8 h-8 text-orange-500 animate-pulse" />
          </div>
          <h1 className="text-2xl font-black tracking-widest text-white uppercase flex items-center justify-center gap-1.5 font-sans">
            <span>{t.system_title}</span>
          </h1>
          <p className="text-[10px] text-orange-500 font-mono tracking-widest uppercase font-bold">
            {t.system_subtitle}
          </p>
        </div>

        {/* Central Core Card */}
        <div className="bg-[#101322]/80 backdrop-blur-md border border-slate-800 rounded-2xl shadow-2xl p-6 sm:p-8 space-y-6">
          
          <div className="flex border-b border-slate-800/80 pb-4 justify-between items-center bg-slate-900/40 px-2 rounded-t-xl">
            <h2 className="text-xs uppercase font-mono tracking-wider font-bold text-slate-300">
              {isRegisterMode ? t.auth_register_text : t.auth_signin_text}
            </h2>
            <button
              onClick={() => {
                setIsRegisterMode(!isRegisterMode);
                setErrorMsg("");
                setSuccessMsg("");
              }}
              className="text-xs text-orange-500 hover:text-orange-400 font-bold transition-all cursor-pointer"
            >
              {isRegisterMode ? t.auth_back_to_signin : t.auth_request_access}
            </button>
          </div>

          {/* Feedback alerts */}
          {errorMsg && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl flex items-start space-x-2 text-xs text-rose-300">
              <AlertCircle className="w-4.5 h-4.5 flex-shrink-0 text-rose-400 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl flex items-start space-x-2 text-xs text-emerald-300">
              <CheckCircle2 className="w-4.5 h-4.5 flex-shrink-0 text-emerald-400 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* REGISTER MODE */}
          {isRegisterMode ? (
            <form onSubmit={handleRegister} className="space-y-4">
              
              {/* Full Name */}
              <div className="space-y-1 text-left">
                <label className="text-[10px] font-mono uppercase font-bold text-slate-400 tracking-wider">
                  {t.auth_fullname_label}
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    required
                    placeholder={lang === "fr" ? "Elizabeth Ada Okonjo" : "e.g. Elizabeth Okonjo"}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full bg-[#08090F] border border-slate-800 focus:border-orange-500/80 rounded-lg pl-10 pr-4 py-2 text-xs text-white focus:outline-none placeholder-slate-600 transition-all font-sans"
                  />
                </div>
              </div>

              {/* Email Address */}
              <div className="space-y-1 text-left">
                <label className="text-[10px] font-mono uppercase font-bold text-slate-400 tracking-wider">
                  {t.auth_email_label}
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                  <input
                    type="email"
                    required
                    placeholder="officer@sygec.gouv.cd"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-[#08090F] border border-slate-800 focus:border-orange-500/80 rounded-lg pl-10 pr-4 py-2 text-xs text-white focus:outline-none placeholder-slate-600 transition-all font-sans"
                  />
                </div>
              </div>

              {/* Phone Number */}
              <div className="space-y-1 text-left">
                <label className="text-[10px] font-mono uppercase font-bold text-slate-400 tracking-wider">
                  {t.auth_phone_label}
                </label>
                <div className="relative">
                  <Phone className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                  <input
                    type="tel"
                    required
                    placeholder="+243 (80) 1234 567"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    className="w-full bg-[#08090F] border border-slate-800 focus:border-orange-500/80 rounded-lg pl-10 pr-4 py-2 text-xs text-white focus:outline-none placeholder-slate-600 transition-all font-sans"
                  />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-1 text-left">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] font-mono uppercase font-bold text-slate-400 tracking-wider">
                    {t.auth_password_label}
                  </label>
                  <span className={`text-[9px] font-mono font-bold ${pwStrength.textColor}`}>
                    {pwStrength.text}
                  </span>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    placeholder={lang === "fr" ? "Clé d'accès..." : "Secure passphrase..."}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-[#08090F] border border-slate-800 focus:border-orange-500/80 rounded-lg pl-10 pr-10 py-2 text-xs text-white focus:outline-none placeholder-slate-600 transition-all font-sans"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 text-slate-500 hover:text-slate-300 transition-colors cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {/* Password Strength Indicator */}
                <div className="pt-1.5 space-y-1">
                  <div className="h-1 w-full bg-slate-900 rounded-full overflow-hidden flex gap-0.5">
                    <div className={`h-full flex-1 transition-all ${pwStrength.score >= 1 ? pwStrength.color : "bg-slate-900"}`} />
                    <div className={`h-full flex-1 transition-all ${pwStrength.score >= 2 ? pwStrength.color : "bg-slate-900"}`} />
                    <div className={`h-full flex-1 transition-all ${pwStrength.score >= 3 ? pwStrength.color : "bg-slate-900"}`} />
                    <div className={`h-full flex-1 transition-all ${pwStrength.score >= 4 ? pwStrength.color : "bg-slate-900"}`} />
                  </div>
                </div>
              </div>

              {/* Confirm Password */}
              <div className="space-y-1 text-left">
                <label className="text-[10px] font-mono uppercase font-bold text-slate-400 tracking-wider">
                  {t.auth_confirm_password}
                </label>
                <div className="relative">
                  <Unlock className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                  <input
                    type="password"
                    required
                    placeholder={lang === "fr" ? "Retapez la clé d'accès..." : "Re-type passphrase..."}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full bg-[#08090F] border border-slate-800 focus:border-orange-500/80 rounded-lg pl-10 pr-4 py-2 text-xs text-white focus:outline-none placeholder-slate-600 transition-all font-sans"
                  />
                </div>
              </div>

              {/* Terms Condition Checklist Statement */}
              <label className="flex items-start gap-2.5 text-left py-1 text-[11px] text-slate-400 tracking-wide cursor-pointer select-none">
                <input
                  type="checkbox"
                  required
                  checked={termsAccepted}
                  onChange={(e) => setTermsAccepted(e.target.checked)}
                  className="mt-0.5 h-3.5 w-3.5 accent-orange-600 rounded bg-[#08090F] border border-slate-800 cursor-pointer"
                />
                <span>{t.auth_terms}</span>
              </label>

              {/* Action Buttons */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-4 bg-orange-600 hover:bg-orange-500 disabled:opacity-50 text-white text-xs font-bold font-sans tracking-widest uppercase rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-orange-950/20"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin text-white" /> : t.auth_register_text}
              </button>
            </form>
          ) : (
            /* DEFAULTS SIGN IN */
            <form onSubmit={handleSignIn} className="space-y-4">
              
              {/* Email Address */}
              <div className="space-y-1 text-left">
                <label className="text-[10px] font-mono uppercase font-bold text-slate-400 tracking-wider">
                  {t.auth_email_label}
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                  <input
                    type="email"
                    required
                    placeholder="officer@sygec.gouv.cd"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-[#08090F] border border-slate-800 focus:border-orange-500/80 rounded-lg pl-10 pr-4 py-2 text-xs text-white focus:outline-none placeholder-slate-600 transition-all font-sans"
                  />
                </div>
              </div>

              {/* Password Key */}
              <div className="space-y-1 text-left">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] font-mono uppercase font-bold text-slate-400 tracking-wider">
                    {t.auth_password_label}
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setResetEmail(email);
                      setShowForgotModal(true);
                    }}
                    className="text-[9px] font-bold text-orange-500 hover:text-orange-400 font-mono tracking-wide uppercase transition-colors"
                  >
                    {t.auth_forgot_password}
                  </button>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    placeholder={lang === "fr" ? "Clé d'accès..." : "Secure access passphrase..."}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-[#08090F] border border-slate-800 focus:border-orange-500/80 rounded-lg pl-10 pr-10 py-2 text-xs text-white focus:outline-none placeholder-slate-600 transition-all font-sans"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 text-slate-500 hover:text-slate-300 transition-colors cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Remember me & Guest controls */}
              <div className="flex items-center justify-between py-1">
                <label className="flex items-center gap-2 text-xs text-slate-400 cursor-pointer user-select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-3.5 w-3.5 accent-orange-600 rounded bg-[#08090F] border border-slate-800"
                  />
                  <span>{t.auth_remember_me}</span>
                </label>
              </div>

              {/* Access buttons */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-4 bg-orange-600 hover:bg-orange-500 disabled:opacity-50 text-white text-xs font-bold tracking-widest uppercase rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-orange-950/20 font-sans"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin text-white" /> : t.auth_signin_btn}
              </button>

              {/* Authenticate with google with Divider */}
              <div className="relative py-2 flex items-center">
                <div className="flex-1 border-t border-slate-800/80" />
                <span className="flex-shrink-0 px-3 text-[10px] font-mono text-slate-500 uppercase tracking-widest font-bold">
                  {lang === "fr" ? "OU BIEN CONNECTER AVEC" : "OR CONTINUE WITH"}
                </span>
                <div className="flex-1 border-t border-slate-800/80" />
              </div>

              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={loading}
                className="w-full py-2 px-4 bg-[#111322] border border-slate-800 hover:bg-slate-800/50 hover:border-slate-700 text-xs font-semibold text-white rounded-lg transition-all flex items-center justify-center gap-3.5 cursor-pointer"
              >
                {/* Google Colored SVG Icon */}
                <svg className="w-4.5 h-4.5" viewBox="0 0 24 24">
                  <path fill="#EA4335" d="M12.24 10.285V14.4h6.887c-.275 1.565-1.88 4.604-6.887 4.604-4.33 0-7.859-3.579-7.859-8s3.53-8 7.859-8c2.46 0 4.105 1.025 5.047 1.926l3.227-3.111C18.281 1.745 15.49 0 12.24 0 5.48 0 0 5.48 0 12.24s5.48 12.24 12.24 12.24c7.055 0 11.75-4.961 11.75-11.954 0-.802-.086-1.41-.19-1.875H12.24z" />
                </svg>
                <span>{t.auth_google_btn}</span>
              </button>

              {/* Quick Demo Access Section for Sandbox testing */}
              <div className="relative py-2 flex items-center">
                <div className="flex-1 border-t border-slate-800/80" />
                <span className="flex-shrink-0 px-3 text-[9px] font-mono text-orange-500 uppercase tracking-widest font-bold">
                  {lang === "fr" ? "OU COMPTES DE DÉMONSTRATION SÉCURISÉS" : "OR SECURED DEMO CHANNELS"}
                </span>
                <div className="flex-1 border-t border-slate-800/80" />
              </div>

              <div id="demo-profiles-row" className="grid grid-cols-3 gap-2 py-1">
                <button
                  type="button"
                  onClick={() => handleDemoProfileLogin("Administrator")}
                  disabled={loading}
                  className="py-2 px-1 bg-[#0E161C] border border-[#06B6D4]/30 hover:bg-[#12232E] hover:border-[#06B6D4] text-[10px] font-bold text-[#06B6D4] rounded-lg transition-all flex flex-col items-center justify-center gap-1 cursor-pointer"
                  title="Directeur SyGEC (Full Access)"
                >
                  <ShieldCheck className="w-4 h-4 text-[#06B6D4]" />
                  <span className="truncate max-w-full font-mono font-bold uppercase tracking-tight">{lang === "fr" ? "Admin" : "Admin"}</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleDemoProfileLogin("Senior Registrar")}
                  disabled={loading}
                  className="py-2 px-1 bg-[#1A140E] border border-amber-500/30 hover:bg-[#251A10] hover:border-amber-500 text-[10px] font-bold text-amber-500 rounded-lg transition-all flex flex-col items-center justify-center gap-1 cursor-pointer"
                  title="Registrateur Principal"
                >
                  <User className="w-4 h-4 text-amber-500" />
                  <span className="truncate max-w-full font-mono font-bold uppercase tracking-tight">{lang === "fr" ? "Registr." : "Registr."}</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleDemoProfileLogin("Clerical Officer")}
                  disabled={loading}
                  className="py-2 px-1 bg-[#110E1A] border border-purple-500/30 hover:bg-[#1C122C] hover:border-purple-500 text-[10px] font-bold text-purple-400 rounded-lg transition-all flex flex-col items-center justify-center gap-1 cursor-pointer"
                  title="Officier d'État Civil"
                >
                  <Building className="w-4 h-4 text-purple-500" />
                  <span className="truncate max-w-full font-mono font-bold uppercase tracking-tight">{lang === "fr" ? "Officier" : "Clerk"}</span>
                </button>
              </div>
            </form>
          )}

          {/* Quick Demo Access Footer */}
          <div className="border-t border-slate-800/80 pt-4 mt-2">
            <button
              type="button"
              onClick={onContinueAsGuest}
              className="w-full py-2 px-4 bg-[#1C110C]/40 border border-orange-950/50 hover:bg-orange-950/20 hover:border-orange-900/50 text-[11px] font-bold text-orange-500 rounded-lg transition-all uppercase tracking-wider cursor-pointer"
            >
              {t.auth_guest_btn}
            </button>
          </div>
        </div>

        {/* Warning label footnote */}
        <p className="text-[10px] text-slate-500 leading-relaxed max-w-sm mx-auto text-center font-medium">
          {t.auth_viewer_warning}
        </p>
      </div>

      {/* Embedded Modal de récupération de mot de passe */}
      <AnimatePresence>
        {showForgotModal && (
          <div className="fixed inset-0 bg-[#03060E]/90 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-[#101322] border border-slate-800 rounded-2xl max-w-md w-full p-6 text-left relative space-y-4 shadow-2xl">
              <div className="flex justify-between items-start">
                <h3 className="font-sans font-extrabold text-base text-white">
                  {t.recovery_title}
                </h3>
                <button
                  onClick={() => {
                    setShowForgotModal(false);
                    setResetError("");
                    setResetSuccess("");
                  }}
                  className="p-1 text-slate-400 hover:text-white cursor-pointer transition-colors font-extrabold font-mono text-sm leading-none"
                >
                  ✕
                </button>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed">
                {t.recovery_desc}
              </p>

              {resetError && (
                <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-xs text-rose-300">
                  {resetError}
                </div>
              )}

              {resetSuccess && (
                <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-xs text-emerald-300">
                  {resetSuccess}
                </div>
              )}

              <form onSubmit={handleForgotSubmit} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase tracking-wider font-bold text-slate-400 block pb-1">
                    {t.auth_email_label}
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="officer@sygec.gouv.cd"
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    className="w-full bg-[#08090F] border border-slate-800 focus:border-orange-500/80 rounded-lg px-4 py-2.5 text-xs text-white focus:outline-none placeholder-slate-600 transition-all font-sans"
                  />
                </div>

                <div className="flex justify-end gap-3.5 pt-2">
                  <button
                    type="submit"
                    disabled={resetLoading}
                    className="px-4 py-2 bg-orange-600 font-bold hover:bg-orange-500 text-white rounded-lg text-xs tracking-wider uppercase transition-all shadow-md cursor-pointer"
                  >
                    {resetLoading ? <Loader2 className="w-4 h-4 animate-spin text-white" /> : t.recovery_btn}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

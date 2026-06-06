/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialized Gemini Client helper
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Global In-Memory Simulated Database for Government records
let activeRole: "Administrator" | "Senior Registrar" | "Clerical Officer" = "Administrator";

const initialCitizens: any[] = [
  {
    id: "NIN-2001-87265",
    firstName: "Elizabeth",
    lastName: "Okonjo",
    middleName: "Ada",
    birthDate: "2001-04-12",
    gender: "F",
    birthPlace: "Central Maternity Hospital, Capital City",
    motherNIN: "NIN-1976-11822",
    fatherNIN: "NIN-1972-00921",
    bloodGroup: "O+",
    citizenshipStatus: "Citizen (Birth)",
    registrationDate: "2001-04-14",
    status: "Active",
  },
  {
    id: "NIN-1988-12938",
    firstName: "Benjamin",
    lastName: "Adeleke",
    middleName: "Tunde",
    birthDate: "1988-09-24",
    gender: "M",
    birthPlace: "St. Luke Clinic, Western Sector",
    motherNIN: "NIN-1960-91823",
    fatherNIN: "NIN-1958-88210",
    bloodGroup: "A-",
    citizenshipStatus: "Citizen (Birth)",
    registrationDate: "1988-09-28",
    status: "Active",
  },
  {
    id: "NIN-1976-11822",
    firstName: "Grace",
    lastName: "Okonjo",
    middleName: "Chinyere",
    birthDate: "1976-03-05",
    gender: "F",
    birthPlace: "General Hospital, Southern Hub",
    bloodGroup: "O+",
    citizenshipStatus: "Citizen (Birth)",
    registrationDate: "1976-03-10",
    status: "Active",
  },
  {
    id: "NIN-1994-55412",
    firstName: "Marcus",
    lastName: "Vance",
    birthDate: "1994-01-19",
    gender: "M",
    birthPlace: "Mercy Hospice, Northern Sector",
    bloodGroup: "B+",
    citizenshipStatus: "Citizen (Naturalized)",
    registrationDate: "2018-06-15",
    status: "Active",
  },
  {
    id: "NIN-2023-44123",
    firstName: "Baby",
    lastName: "Adeleke",
    middleName: "Seyi",
    birthDate: "2023-11-01",
    gender: "M",
    birthPlace: "City Women Health Center",
    motherNIN: "NIN-1989-44512",
    fatherNIN: "NIN-1988-12938",
    bloodGroup: "AB+",
    citizenshipStatus: "Citizen (Birth)",
    registrationDate: "2023-11-03",
    status: "Active",
  },
  {
    id: "NIN-1955-30018",
    firstName: "Albert",
    lastName: "Kovacs",
    birthDate: "1955-07-30",
    gender: "M",
    birthPlace: "Budapest Metropolitan Hospital",
    bloodGroup: "A+",
    citizenshipStatus: "Non-Citizen Permanent Resident",
    registrationDate: "2005-11-12",
    status: "Active",
  },
];

const initialBirthRecords: any[] = [
  {
    id: "BRN-2026-00012",
    childFirstName: "Chloe",
    childLastName: "Adeleke",
    gender: "F",
    birthDate: "2026-05-12",
    birthTime: "08:14",
    birthPlace: "City Women Health Center",
    motherNIN: "NIN-1989-44512",
    fatherNIN: "NIN-1988-12938",
    informantName: "Benjamin Adeleke",
    informantRelation: "Father",
    registrationDate: "2026-05-14",
    registeredBy: "c_officer@gov.registry",
    status: "Approved",
    aiVerification: {
      riskScore: 5,
      flaggedFields: [],
      riskReason: "No anomalies detected. Primary parent signatures match live identity database.",
      verifiedAt: "2026-05-14T09:30:00Z",
    },
  },
  {
    id: "BRN-2026-00025",
    childFirstName: "Amara",
    childLastName: "Obi",
    gender: "F",
    birthDate: "2026-06-02",
    birthTime: "23:45",
    birthPlace: "County Memorial Hospital",
    motherNIN: "NIN-1999-56381", // Unregistered NIN
    fatherNIN: "NIN-2001-87265",
    informantName: "Dr. Catherine Cole",
    informantRelation: "Medical Practitioner",
    registrationDate: "2026-06-03",
    registeredBy: "c_officer@gov.registry",
    status: "Pending",
    aiVerification: {
      riskScore: 78,
      flaggedFields: ["motherNIN"],
      riskReason: "Mother NIN 'NIN-1999-56381' was not found in the national live system. Secondary review strongly recommended to verify maternal identity card.",
      verifiedAt: "2026-06-03T11:15:00Z",
    },
  },
  {
    id: "BRN-2026-00030",
    childFirstName: "Michael",
    childLastName: "Suleiman",
    gender: "M",
    birthDate: "2026-06-05",
    birthTime: "12:10",
    birthPlace: "Suleiman Residential Home",
    motherNIN: "NIN-2001-87265",
    fatherNIN: "NIN-1988-12938",
    informantName: "Michael Suleiman Sr.",
    informantRelation: "Father",
    registrationDate: "2026-06-05",
    registeredBy: "c_officer@gov.registry",
    status: "Pending",
    aiVerification: {
      riskScore: 40,
      flaggedFields: ["birthPlace"],
      riskReason: "Out-of-hospital birth registered. Please verify double affidavits or midwife confirmation documents.",
      verifiedAt: "2026-06-05T14:22:00Z",
    },
  },
];

const initialDeathRecords: any[] = [
  {
    id: "DRN-2026-00004",
    citizenNIN: "NIN-1955-30018",
    citizenName: "Albert Kovacs",
    dateOfDeath: "2026-04-20",
    causeOfDeath: "Cardiopulmonary Arrest / Chronic Heart Disease",
    placeOfDeath: "St. Jude Geriatric Center",
    informantName: "Elena Kovacs",
    informantRelation: "Daughter",
    status: "Approved",
    registeredBy: "s_registrar@gov.registry",
    registrationDate: "2026-04-22",
    certifiedBy: "Dr. Harold Jenkins (Lic: #MD-77123)",
  },
  {
    id: "DRN-2026-00009",
    citizenNIN: "NIN-1988-12938",
    citizenName: "Benjamin Adeleke",
    dateOfDeath: "2026-05-30",
    causeOfDeath: "Unresolved Accident Complications",
    placeOfDeath: "Eastern Sector Trauma Center",
    informantName: "Elizabeth Okonjo",
    informantRelation: "Immediate Family Advocate",
    status: "Pending",
    registeredBy: "s_registrar@gov.registry",
    registrationDate: "2026-06-01",
    certifiedBy: "Dr. Chloe Vance (Lic: #MD-90812)",
  },
];

const initialMarriageRecords: any[] = [
  {
    id: "MRN-2026-00002",
    spouseANIN: "NIN-1988-12938",
    spouseAName: "Benjamin Adeleke",
    spouseBNIN: "NIN-2001-87265",
    spouseBName: "Elizabeth Okonjo",
    maternalConsentRequired: false,
    dateOfMarriage: "2025-10-10",
    witnessA: "Tobias Adeleke",
    witnessB: "Grace Okonjo",
    officiantName: "Judge Donald Sterling",
    licenseNumber: "LIC-MAR-99812",
    status: "Approved",
    registrationDate: "2025-10-12",
  },
  {
    id: "MRN-2026-00008",
    spouseANIN: "NIN-1994-55412",
    spouseAName: "Marcus Vance",
    spouseBNIN: "NIN-1976-11822",
    spouseBName: "Grace Okonjo",
    maternalConsentRequired: false,
    dateOfMarriage: "2026-06-01",
    witnessA: "Elizabeth Okonjo",
    witnessB: "Amelia Vance",
    officiantName: "Pastor Thomas Thorne",
    licenseNumber: "LIC-MAR-11200",
    status: "Pending",
    registrationDate: "2026-06-02",
  },
];

const initialCitizenshipRequests: any[] = [
  {
    id: "CRQ-2026-00001",
    applicantName: "Ying Wang",
    currentNationality: "China",
    birthDate: "1991-07-15",
    residenceDurationYears: 9,
    reasonForRequest: "Long-term Residence",
    documentsSubmitted: ["passport_copy.pdf", "residency_permit_9yrs.pdf", "tax_clearance_civil.pdf"],
    aiAnalysisStatus: {
      duplicateRiskDetected: false,
      recommendedDecision: "Approve",
      confidence: 94,
      notes: "Clear record. Consistent tax payments, valid ongoing residency permit, zero outstanding police warrants verified under semantic search.",
    },
    status: "Approved",
    registrationDate: "2026-02-14",
  },
  {
    id: "CRQ-2026-00005",
    applicantName: "Diego Armando Perez",
    currentNationality: "Argentina",
    birthDate: "1985-11-22",
    residenceDurationYears: 4,
    reasonForRequest: "Marriage",
    documentsSubmitted: ["marriage_certificate_sim.pdf", "perez_birth_cert.pdf"],
    aiAnalysisStatus: {
      duplicateRiskDetected: true,
      recommendedDecision: "Flag",
      confidence: 72,
      notes: "Duplicate Risk Flagged: Found partial identity match under system spelling check with naturalized transient ID 'Perez-Armando, D.' registered in 2021. Validate spouse NIN connection before approving.",
    },
    status: "Pending",
    registrationDate: "2026-05-18",
  },
];

const initialSingleStatusCertificates: any[] = [
  {
    id: "SSC-2026-00001",
    citizenNIN: "NIN-1976-11822",
    citizenName: "Grace Okonjo",
    birthDate: "1976-03-05",
    gender: "F",
    reason: "Marriage Abroad",
    status: "Approved",
    registeredBy: "s_registrar@gov.registry",
    registrationDate: "2026-05-10",
    witnessA: "Elizabeth Okonjo",
    witnessB: "Timothy Cole",
    notaryName: "Notary Public Julian Ross",
    aiVerification: {
      riskScore: 8,
      flaggedFields: [],
      riskReason: "No current marriage record exists. Citizen possesses single legal status.",
      verifiedAt: "2026-05-10T14:45:00Z"
    }
  },
  {
    id: "SSC-2026-00002",
    citizenNIN: "NIN-2001-87265",
    citizenName: "Elizabeth Okonjo",
    birthDate: "2001-04-12",
    gender: "F",
    reason: "General Legal Clearance",
    status: "Rejected",
    registeredBy: "c_officer@gov.registry",
    registrationDate: "2026-06-02",
    aiVerification: {
      riskScore: 98,
      flaggedFields: ["citizenNIN"],
      riskReason: "Integrity check failed: Active marriage record MRN-2026-00002 was found matching Elizabeth Okonjo. Legally blocked from issuing Single Status certification.",
      verifiedAt: "2026-06-02T10:00:00Z"
    }
  }
];

const initialLogs: any[] = [
  {
    id: "LOG-001928",
    timestamp: "2026-06-06T10:14:12Z",
    userEmail: "admin@gov.registry",
    role: "Administrator",
    action: "Viewed Security Log Console",
    module: "Administration",
    ipAddress: "10.0.4.15",
    severity: "Low",
  },
  {
    id: "LOG-001929",
    timestamp: "2026-06-06T10:30:45Z",
    userEmail: "c_officer@gov.registry",
    role: "Clerical Officer",
    action: "Created Birth Registration Birth Record BRN-2026-00030",
    module: "Births",
    ipAddress: "10.0.4.52",
    severity: "Medium",
  },
  {
    id: "LOG-001930",
    timestamp: "2026-06-06T10:55:00Z",
    userEmail: "s_registrar@gov.registry",
    role: "Senior Registrar",
    action: "Modified Spouse Details for Marriage Certificate MRN-2026-00008",
    module: "Marriages",
    ipAddress: "10.0.2.103",
    severity: "High",
  },
];

// In-Memory Database Objects
let db = {
  citizens: [...initialCitizens],
  birthRecords: [...initialBirthRecords],
  deathRecords: [...initialDeathRecords],
  marriageRecords: [...initialMarriageRecords],
  citizenshipRequests: [...initialCitizenshipRequests],
  singleStatusCertificates: [...initialSingleStatusCertificates],
  logs: [...initialLogs],
};

// Log helper
function appendLog(action: string, module: string, role: string, severity: "Low" | "Medium" | "High" = "Low") {
  const newLog = {
    id: `LOG-${Math.floor(100000 + Math.random() * 900000)}`,
    timestamp: new Date().toISOString(),
    userEmail: role === "Administrator" ? "admin@gov.registry" : role === "Senior Registrar" ? "s_registrar@gov.registry" : "c_officer@gov.registry",
    role: role,
    action: action,
    module: module,
    ipAddress: "10.0.5." + Math.floor(2 + Math.random() * 250),
    severity: severity,
  };
  db.logs.unshift(newLog);
  if (db.logs.length > 200) {
    db.logs.pop();
  }
}

// -------------------------------------------------------------------
// REST API ROUTES
// -------------------------------------------------------------------

// Auth Role endpoint (simulated)
app.get("/api/auth/session", (req, res) => {
  res.json({
    role: activeRole,
    userName: activeRole === "Administrator" ? "Director Alistair Vance" : activeRole === "Senior Registrar" ? "Registrar Grace Hawthorne" : "Officer Timothy Cole",
    department: "National Registrar Command Office",
    sessionTimeoutMinutes: 18,
  });
});

app.post("/api/auth/role", (req, res) => {
  const { role } = req.body;
  if (role === "Administrator" || role === "Senior Registrar" || role === "Clerical Officer") {
    activeRole = role;
    appendLog(`Switched operator role to ${role}`, "Authentication", activeRole, "Medium");
    res.json({ status: "success", role: activeRole });
  } else {
    res.status(400).json({ error: "Invalid role value" });
  }
});

// Citizens API
app.get("/api/citizens", (req, res) => {
  res.json(db.citizens);
});

app.post("/api/citizens", (req, res) => {
  const citizen = req.body;
  if (!citizen.id || !citizen.firstName || !citizen.lastName) {
    return res.status(400).json({ error: "Missing required identification fields." });
  }
  // Check duplicate ID
  if (db.citizens.some(c => c.id === citizen.id)) {
    return res.status(400).json({ error: "A citizen card already exists with this National Identification Number (NIN)." });
  }

  const record = {
    ...citizen,
    registrationDate: new Date().toISOString().split("T")[0],
    status: citizen.status || "Active",
  };
  db.citizens.unshift(record);
  appendLog(`Registered new Citizen profile: ${record.firstName} ${record.lastName} (${record.id})`, "Citizens", activeRole, "Medium");
  res.status(201).json(record);
});

// Births API
app.get("/api/births", (req, res) => {
  res.json(db.birthRecords);
});

app.post("/api/births", (req, res) => {
  const birth = req.body;
  if (!birth.childFirstName || !birth.childLastName || !birth.motherNIN) {
    return res.status(400).json({ error: "Required registry information (First Name, Last Name, Mother NIN) is missing." });
  }

  const id = `BRN-2026-${String(db.birthRecords.length + 10001).slice(1)}`;
  const record = {
    id,
    ...birth,
    registrationDate: new Date().toISOString().split("T")[0],
    registeredBy: activeRole === "Administrator" ? "admin@gov.registry" : activeRole === "Senior Registrar" ? "s_registrar@gov.registry" : "c_officer@gov.registry",
    status: birth.status || "Pending",
  };
  db.birthRecords.unshift(record);
  appendLog(`Filed Birth Registration request: ${record.childFirstName} ${record.childLastName} (ID: ${id})`, "Births", activeRole, "Medium");
  res.status(201).json(record);
});

app.post("/api/births/:id/status", (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const record = db.birthRecords.find(b => b.id === id);
  if (!record) return res.status(404).json({ error: "Record not found" });

  // Role validation
  if (activeRole === "Clerical Officer") {
    return res.status(403).json({ error: "Role Error: Clerical Officers are not authorized to approve or reject civil certificates. Action escalated to Senior Registrar." });
  }

  record.status = status;
  appendLog(`Modified Birth Certificate ${id} status to ${status}`, "Births", activeRole, "High");

  // If approved, create automated citizen card
  if (status === "Approved") {
    const freshNIN = `NIN-2026-${Math.floor(10000 + Math.random() * 90000)}`;
    const newCitizen = {
      id: freshNIN,
      firstName: record.childFirstName,
      lastName: record.childLastName,
      birthDate: record.birthDate,
      gender: record.gender,
      birthPlace: record.birthPlace,
      motherNIN: record.motherNIN,
      fatherNIN: record.fatherNIN,
      citizenshipStatus: "Citizen (Birth)",
      registrationDate: new Date().toISOString().split("T")[0],
      status: "Active",
    };
    db.citizens.unshift(newCitizen);
    appendLog(`Automated creation of Citizen profile for Approved birth: ${record.childFirstName} ${record.childLastName} (NIN: ${freshNIN})`, "Citizens", activeRole, "High");
  }

  res.json(record);
});

// Deaths API
app.get("/api/deaths", (req, res) => {
  res.json(db.deathRecords);
});

app.post("/api/deaths", (req, res) => {
  const death = req.body;
  if (!death.citizenNIN || !death.causeOfDeath) {
    return res.status(400).json({ error: "Required Death Certificate fields (NIN, cause) are missing" });
  }

  // Lookup citizen name cache
  const citizen = db.citizens.find(c => c.id === death.citizenNIN);
  const cacheName = citizen ? `${citizen.firstName} ${citizen.lastName}` : "Unknown Registry Individual";

  const id = `DRN-2026-${String(db.deathRecords.length + 10001).slice(1)}`;
  const record = {
    id,
    ...death,
    citizenName: cacheName,
    registrationDate: new Date().toISOString().split("T")[0],
    registeredBy: activeRole === "Administrator" ? "admin@gov.registry" : activeRole === "Senior Registrar" ? "s_registrar@gov.registry" : "c_officer@gov.registry",
    status: "Pending",
  };
  db.deathRecords.unshift(record);
  appendLog(`Filed Death Registration request: ${cacheName} (NIN: ${death.citizenNIN})`, "Deaths", activeRole, "Medium");
  res.status(201).json(record);
});

app.post("/api/deaths/:id/status", (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const record = db.deathRecords.find(d => d.id === id);
  if (!record) return res.status(404).json({ error: "Record not found" });

  if (activeRole === "Clerical Officer") {
    return res.status(403).json({ error: "Role Error: Clerical Officers are not authorized to approve death clearances." });
  }

  record.status = status;
  appendLog(`Modified Death Certificate ${id} status to ${status}`, "Deaths", activeRole, "High");

  if (status === "Approved") {
    // Set associated citizen profile to deceased automatically!
    const citizen = db.citizens.find(c => c.id === record.citizenNIN);
    if (citizen) {
      citizen.status = "Deceased";
      appendLog(`Automated status swap of National Citizen profile ${record.citizenNIN} to [Deceased]`, "Citizens", activeRole, "High");
    }
  }

  res.json(record);
});

// Marriages API
app.get("/api/marriages", (req, res) => {
  res.json(db.marriageRecords);
});

app.post("/api/marriages", (req, res) => {
  const marriage = req.body;
  if (!marriage.spouseANIN || !marriage.spouseBNIN || !marriage.dateOfMarriage) {
    return res.status(400).json({ error: "Required license metadata is missing" });
  }

  const spouseA = db.citizens.find(c => c.id === marriage.spouseANIN);
  const spouseB = db.citizens.find(c => c.id === marriage.spouseBNIN);

  const spouseAName = spouseA ? `${spouseA.firstName} ${spouseA.lastName}` : `NIN Holder: ${marriage.spouseANIN}`;
  const spouseBName = spouseB ? `${spouseB.firstName} ${spouseB.lastName}` : `NIN Holder: ${marriage.spouseBNIN}`;

  const id = `MRN-2026-${String(db.marriageRecords.length + 10001).slice(1)}`;
  const record = {
    id,
    ...marriage,
    spouseAName,
    spouseBName,
    registrationDate: new Date().toISOString().split("T")[0],
    status: "Pending",
  };
  db.marriageRecords.unshift(record);
  appendLog(`Filed Marriage License Registry request: ${spouseAName} & ${spouseBName}`, "Marriages", activeRole, "Medium");
  res.status(201).json(record);
});

app.post("/api/marriages/:id/status", (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const record = db.marriageRecords.find(m => m.id === id);
  if (!record) return res.status(404).json({ error: "Marriage request not found" });

  if (activeRole === "Clerical Officer") {
    return res.status(403).json({ error: "Role Error: Clerical Officers are not authorized to issue civil marriage licenses." });
  }

  record.status = status;
  appendLog(`Modified Marriage Request ${id} status to ${status}`, "Marriages", activeRole, "High");
  res.json(record);
});

// Citizenship Requests API
app.get("/api/citizenship-requests", (req, res) => {
  res.json(db.citizenshipRequests);
});

app.post("/api/citizenship-requests", (req, res) => {
  const request = req.body;
  if (!request.applicantName || !request.currentNationality || !request.reasonForRequest) {
    return res.status(400).json({ error: "Incomplete alien application form" });
  }

  const id = `CRQ-2026-${String(db.citizenshipRequests.length + 10001).slice(1)}`;
  const record = {
    id,
    ...request,
    documentsSubmitted: request.documentsSubmitted || ["identity_card_proof.pdf"],
    registrationDate: new Date().toISOString().split("T")[0],
    status: "Pending",
  };
  db.citizenshipRequests.unshift(record);
  appendLog(`Filing international Citizenship Request: ${request.applicantName} (${request.currentNationality})`, "Citizenship Requests", activeRole, "Medium");
  res.status(201).json(record);
});

app.post("/api/citizenship-requests/:id/status", (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const record = db.citizenshipRequests.find(c => c.id === id);
  if (!record) return res.status(404).json({ error: "Citizenship request not found" });

  if (activeRole !== "Administrator") {
    return res.status(403).json({ error: "Security Restriction: Naturalization and Citizenship Certificates require Presidential Administrator level clearance." });
  }

  record.status = status;
  appendLog(`Modified Citizenship Application ${id} status to ${status}`, "Citizenship Requests", activeRole, "High");

  if (status === "Approved") {
    const freshNIN = `NIN-2026-${Math.floor(10000 + Math.random() * 90000)}`;
    const newCitizen = {
      id: freshNIN,
      firstName: record.applicantName.split(" ")[0],
      lastName: record.applicantName.split(" ").slice(1).join(" ") || "Applicant",
      birthDate: record.birthDate || "1990-01-01",
      gender: "M",
      birthPlace: record.currentNationality,
      citizenshipStatus: "Citizen (Naturalized)",
      registrationDate: new Date().toISOString().split("T")[0],
      status: "Active",
    };
    db.citizens.unshift(newCitizen);
    appendLog(`Created National Citizen profile for Naturalized Citizen: ${record.applicantName} (${freshNIN})`, "Citizens", activeRole, "High");
  }

  res.json(record);
});

app.get("/api/logs", (req, res) => {
  res.json(db.logs);
});

// Single Status Certificates API
app.get("/api/single-status", (req, res) => {
  res.json(db.singleStatusCertificates || []);
});

app.post("/api/single-status", (req, res) => {
  const certificate = req.body;
  if (!certificate.citizenNIN || !certificate.reason) {
    return res.status(400).json({ error: "Required citizen identifier (citizenNIN) or request reason is missing." });
  }

  const citizen = db.citizens.find(c => c.id === certificate.citizenNIN);
  const citizenName = citizen ? `${citizen.firstName} ${citizen.lastName}` : `NIN Holder: ${certificate.citizenNIN}`;
  const birthDate = citizen ? citizen.birthDate : "1990-01-01";
  const gender = citizen ? citizen.gender : "M";

  const id = `SSC-2026-${String(db.singleStatusCertificates.length + 10001).slice(1)}`;
  const record = {
    id,
    citizenNIN: certificate.citizenNIN,
    citizenName,
    birthDate,
    gender,
    reason: certificate.reason,
    status: "Pending",
    registeredBy: activeRole === "Administrator" ? "admin@gov.registry" : activeRole === "Senior Registrar" ? "s_registrar@gov.registry" : "c_officer@gov.registry",
    registrationDate: new Date().toISOString().split("T")[0],
    witnessA: certificate.witnessA || "",
    witnessB: certificate.witnessB || "",
    notaryName: certificate.notaryName || "",
  };

  db.singleStatusCertificates.unshift(record);
  appendLog(`Filed Single Status Certificate request for: ${citizenName} (${certificate.citizenNIN})`, "Single Status", activeRole, "Medium");
  res.status(201).json(record);
});

app.post("/api/single-status/:id/status", (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const record = db.singleStatusCertificates.find(c => c.id === id);
  if (!record) return res.status(404).json({ error: "Single Status Certificate not found" });

  if (activeRole === "Clerical Officer") {
    return res.status(403).json({ error: "Role Error: Clerical Officers are not authorized to approve or reject legal Single Status Certificates. Escalate to Registrar." });
  }

  record.status = status;
  appendLog(`Modified Single Status Certificate ${id} status to ${status}`, "Single Status", activeRole, "High");
  res.json(record);
});

// -------------------------------------------------------------------
// GOOGLE GEMINI AI ENDPOINTS
// -------------------------------------------------------------------

// 1. AI Assistant Chat Endpoint
app.post("/api/ai/chat", async (req, res) => {
  const { message, chatHistory } = req.body;
  if (!message) {
    return res.status(400).json({ error: "Missing prompt message" });
  }

  const aiClient = getGeminiClient();
  if (!aiClient) {
    // API Key is not set or placeholder. Run smart civil registrar fallback assistant.
    appendLog("AI Chat requested (Simulator Mode)", "AI Assistant", activeRole, "Low");
    const simulatedAnswers = [
      `As the National Civil Registry AI Assistant, here is information regarding the policy query in simulator mode:\n\n1. **Birth Registrations**: Must be registered within 14 days of birth. Standard documents include medical certificate of birth and parents' valid National Identification Cards.\n2. **Marriage License Details**: Requires 2 valid adult witnesses ($witnessA and $witnessB) and a authorized civil celebrant. Legal age of marriage without written parental consent is 18.\n3. **Citizenship Guidelines**: Ten years of active continuous lawful residence or verified spouse sponsorship (min. 5 years marriage clearance checks) are required for naturalization.\n\nType a specific citizen NIN if you need me to query details for you!`,
      `Thank you for contacting Registry Control. In this restricted mode, I can help you compile demographic indices. For instance, our current register holds a high birth-to-death ratio (3:2) with heavy naturalization demands from Southern hub coordinates.\n\nFeel free to ask about any civil registry guidelines or administrative procedures, and I'll explain standard operating protocols!`,
    ];
    const index = Math.abs(message.length) % simulatedAnswers.length;
    return res.json({ text: simulatedAnswers[index], isSimulated: true });
  }

  try {
    appendLog("Initiating AI Policy Advisory query", "AI Assistant", activeRole, "Low");
    // Format full prompt to provide context of database items
    const statsSummary = `Current Database State holds:
- Registered Active Citizens: ${db.citizens.length}
- Birth Records Pending: ${db.birthRecords.filter(b => b.status === 'Pending').length}
- Death Registrations Pending: ${db.deathRecords.filter(d => d.status === 'Pending').length}
- Citizenship Application queue size: ${db.citizenshipRequests.length}`;

    const systemPrompt = `You are the core AI Integration module for a National Civil Registry digital system.
Your character is highly professional, formal, law-abiding, authoritative but helpful, mirroring a senior national director of civil registries.
You only give legal advice based on standard civil registration laws (e.g., birth declared in 14 days, deaths registered within 7 days, dual citizenship constraints).
Here is the current operational statistics summary of the database:
${statsSummary}

Always format your response beautifully with markdown headings, lists, and clear definitions, adhering to high digital readability.`;

    const response = await aiClient.models.generateContent({
      model: "gemini-3.5-flash",
      contents: message,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.7,
      },
    });

    res.json({ text: response.text, isSimulated: false });
  } catch (error: any) {
    console.error("Gemini AI API Chat error:", error);
    res.status(500).json({ error: error.message || "Gemini AI server communication exception." });
  }
});

// 2. AI Data Validation Endpoint
app.post("/api/ai/validate", async (req, res) => {
  const { type, data } = req.body;
  if (!type || !data) {
    return res.status(400).json({ error: "Missing type or form data parameters" });
  }

  const aiClient = getGeminiClient();
  if (!aiClient) {
    // Simulated validation rules
    let riskScore = 10;
    let flaggedFields: string[] = [];
    let riskReason = "Civil form validated successfully. Standard formatting matched.";

    if (type === "Birth") {
      const parentMother = db.citizens.find(c => c.id === data.motherNIN);
      const parentFather = db.citizens.find(c => c.id === data.fatherNIN);
      if (data.motherNIN && !parentMother) {
        riskScore = 80;
        flaggedFields.push("motherNIN");
        riskReason = "Maternal registry check failed. The mother's NIN is not recorded in the central database. Verify physical ID card before approval.";
      } else if (data.fatherNIN && !parentFather) {
        riskScore = 45;
        flaggedFields.push("fatherNIN");
        riskReason = "Paternal NIN not found. If father is a non-citizen or unavailable, support with certified passport copying is mandatory.";
      } else if (data.birthPlace && data.birthPlace.toLowerCase().includes("home") && !data.informantRelation.includes("Father")) {
        riskScore = 55;
        flaggedFields.push("birthPlace");
        riskReason = "Home birth registered without immediate maternal/paternal reporting. Requires double midwife affidavit verification.";
      }
    } else if (type === "Death") {
      const deceased = db.citizens.find(c => c.id === data.citizenNIN);
      if (!deceased) {
        riskScore = 90;
        flaggedFields.push("citizenNIN");
        riskReason = "Critical: Attempted death registration for an unregistered individual ID card. Reject record immediately or search historical papers.";
      } else if (deceased.status === "Deceased") {
        riskScore = 95;
        flaggedFields.push("citizenNIN");
        riskReason = "Critical System Integrity Violation: Citizen profile is already flagged as Deceased. Duplicate death certificates are blocked under Penal Article-48.";
      }
    } else if (type === "Marriage") {
      if (data.spouseANIN === data.spouseBNIN) {
        riskScore = 99;
        flaggedFields.push("spouseBNIN");
        riskReason = "Critical Error: Spouse A and Spouse B possess the identical National Identification Number. Civil registry blocks self-marriage.";
      }
      const spA = db.citizens.find(c => c.id === data.spouseANIN);
      const spB = db.citizens.find(c => c.id === data.spouseBNIN);
      if (spA && spA.status === "Deceased") {
        riskScore = 95;
        flaggedFields.push("spouseANIN");
        riskReason = "Integrity violation: Spouse A is registered in the national registry as Deceased.";
      }
      if (spB && spB.status === "Deceased") {
        riskScore = 95;
        flaggedFields.push("spouseBNIN");
        riskReason = "Integrity violation: Spouse B is registered as Deceased.";
      }
    } else if (type === "SingleStatus" || type === "Single Status") {
      const citizen = db.citizens.find(c => c.id === data.citizenNIN);
      if (!citizen) {
        riskScore = 85;
        flaggedFields.push("citizenNIN");
        riskReason = "Identification error: Participant NIN has no record in the central citizen identity files. Issuance postponed.";
      } else {
        if (citizen.status === "Deceased") {
          riskScore = 95;
          flaggedFields.push("citizenNIN");
          riskReason = "Integrity compromise: Subject is database recorded as Deceased. Single Status certificates are legally restricted to live citizens.";
        } else {
          // Check if already married in approved marriage records
          const isMarried = db.marriageRecords.some(m => 
            m.status === "Approved" && (m.spouseANIN === data.citizenNIN || m.spouseBNIN === data.citizenNIN)
          );
          if (isMarried) {
            riskScore = 98;
            flaggedFields.push("citizenNIN");
            riskReason = "Civil Lockout: Subject possesses an Approved active marriage record in our license database. Celibacy certificate is legally denied.";
          }
        }
      }
    }

    return res.json({ riskScore, flaggedFields, riskReason, isSimulated: true });
  }

  try {
    const prompt = `Perform rigorous auditing and fraud verification check on this government registration form.
Category: ${type} Registry Form.
Record values: ${JSON.stringify(data)}

Verify:
- Unrealistic dates (future dates, ages out of boundaries, e.g. parent under 12 yrs or deceased parent).
- Mismatching parent NINs or self-relation errors.
- Location spelling logic.

Format your output STRICTLY in JSON according to this structure:
{
  "riskScore": number (scale 0-100 indicating anomalies or fraudulent risk),
  "flaggedFields": ["name_of_field_1", "name_of_field_2"],
  "riskReason": "A 1-2 sentence detailed explanation of your findings and recommended actions for the clerk."
}`;

    const response = await aiClient.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const parsed = JSON.parse(response.text.trim());
    res.json({ ...parsed, isSimulated: false });
  } catch (error: any) {
    console.error("Gemini Validation error:", error);
    res.status(500).json({ error: "Gemini server failed to validate formatting." });
  }
});

// 3. AI Duplicates Check
app.post("/api/ai/duplicates", async (req, res) => {
  const { name, birthDate } = req.body;
  if (!name) return res.status(400).json({ error: "Name is required for biometric duplicate search" });

  const aiClient = getGeminiClient();
  if (!aiClient) {
    // Local semantic duplication checker
    const normalizedQuery = name.toLowerCase().replace(/[^a-z]/g, "");
    let matchedCitizen: any = null;
    let score = 0;

    for (const citizen of db.citizens) {
      const citizenFullName = `${citizen.firstName} ${citizen.lastName}`.toLowerCase().replace(/[^a-z]/g, "");
      if (citizenFullName === normalizedQuery) {
        matchedCitizen = citizen;
        score = 100;
        break;
      } else if (citizenFullName.includes(normalizedQuery) || normalizedQuery.includes(citizenFullName)) {
        matchedCitizen = citizen;
        score = 80;
      } else {
        // Levenshtein approximation
        let common = 0;
        for (let i = 0; i < Math.min(normalizedQuery.length, citizenFullName.length); i++) {
          if (normalizedQuery[i] === citizenFullName[i]) common++;
        }
        const similarity = (common / Math.max(normalizedQuery.length, citizenFullName.length)) * 100;
        if (similarity > 50 && similarity > score) {
          score = Math.floor(similarity);
          matchedCitizen = citizen;
        }
      }
    }

    if (matchedCitizen && score > 60) {
      return res.json({
        found: true,
        matchScore: score,
        matchedCitizen: {
          id: matchedCitizen.id,
          name: `${matchedCitizen.firstName} ${matchedCitizen.lastName}`,
          birthDate: matchedCitizen.birthDate,
          status: matchedCitizen.status,
        },
        warning: `High Similarity Warning (${score}%): Citizen matches central file card: ${matchedCitizen.firstName} ${matchedCitizen.lastName} (${matchedCitizen.id}). Attempting to duplicate national profile cards violates Article 12 of Civil Law.`,
        isSimulated: true,
      });
    }

    return res.json({ found: false, matchScore: 0, warning: "No close duplicate registry elements detected in system.", isSimulated: true });
  }

  try {
    const listForGemini = db.citizens.map(c => ({ id: c.id, name: `${c.firstName} ${c.lastName}`, birthDate: c.birthDate }));
    const prompt = `You are a central database semantic deduplication validator.
We have received a registration request for an individual named: "${name}" born on "${birthDate || 'Unknown'}".
Here is our standard list of current citizens:
${JSON.stringify(listForGemini)}

Find if there is any suspicious similarity in terms of names (spelled slightly differently, swapped first/last names, similar birthdate with slightly different day).
Return a strict JSON format response:
{
  "found": boolean,
  "matchScore": number (0 to 100 representing similarity index),
  "matchedCitizen": { "id": "NIN-XXX", "name": "Exact Name", "birthDate": "YYYY-MM-DD" },
  "warning": "A warning string stating why this is a risk if matched, or an empty string if not found."
}`;

    const response = await aiClient.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const result = JSON.parse(response.text.trim());
    res.json({ ...result, isSimulated: false });
  } catch (error: any) {
    console.error("Gemini duplicate search failure:", error);
    res.status(500).json({ error: "Gemini server failed to parse database duplicate trees." });
  }
});

// 4. AI Smart Insights Dashboard
app.get("/api/ai/insights", async (req, res) => {
  const stats = {
    totalCitizens: db.citizens.length,
    activeCitizens: db.citizens.filter(c => c.status === "Active").length,
    deceasedCount: db.citizens.filter(c => c.status === "Deceased").length,
    pendingBirths: db.birthRecords.filter(b => b.status === "Pending").length,
    pendingDeaths: db.deathRecords.filter(d => d.status === "Pending").length,
    pendingCitizenship: db.citizenshipRequests.filter(c => c.status === "Pending").length,
    totalLogs: db.logs.length,
  };

  const aiClient = getGeminiClient();
  if (!aiClient) {
    // Simulated insights list
    return res.json({
      isSimulated: true,
      insights: [
        {
          title: "Birth Certificate Inflow Alert",
          description: "A 15% uptick in birth filing notices is observed over Western Sector hubs. Ensure adequate Clerical coverage at Regional Desk 4.",
          category: "efficiency",
          score: 85,
        },
        {
          title: "Incomplete Maternal Validation Risk",
          description: "Multiple pending births showcase missing mother identification credentials. High risk of registry backlog without swift ID clearance.",
          category: "warning",
          score: 72,
        },
        {
          title: "Naturalization Process Throughput",
          description: "Citizenship requests duration matches active federal KPIs. Mean response speed remains at a professional 4.2 days per envelope.",
          category: "efficiency",
          score: 95,
        },
        {
          title: "Biometric Identity Integrity High",
          description: "Central validation checks detected no identity duplication attempts across newly approved registrations this cycle.",
          category: "security",
          score: 99,
        },
      ],
    });
  }

  try {
    const prompt = `Generate a series of professional, critical executive insights for a government Director overlooking the Civil Registry digital dashboard.
Current statistics:
${JSON.stringify(stats)}

Review items like clerical queue efficiency ratio, security risks of missing parent records, and queue delays.
Generate up to 4 core insights. Return a strict JSON response containing an array matching this format:
{
  "insights": [
    {
      "title": "String title",
      "description": "String explanation (1-2 sentences), highly polished, administrative tone",
      "category": "efficiency" | "security" | "warning" | "demographics",
      "score": number (0 to 100 quality indicator score)
    }
  ]
}`;

    const response = await aiClient.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const parsed = JSON.parse(response.text.trim());
    res.json({ ...parsed, isSimulated: false });
  } catch (error: any) {
    console.error("Gemini insights failure:", error);
    res.status(500).json({ error: "Insight server response failure" });
  }
});


// Serve API health
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", activeRole });
});

// Vite & Static file configurations
async function start() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  // Start Server
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Civil Registry Fullstack Server] running on http://localhost:${PORT} under role: ${activeRole}`);
  });
}

start().catch((err) => {
  console.error("Failed to start registry server:", err);
});

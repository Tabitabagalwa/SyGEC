/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'Administrator' | 'Senior Registrar' | 'Clerical Officer' | 'Civil Officer' | 'Citizenship Officer' | 'Viewer';

export interface UserSession {
  role?: UserRole;
  userRole?: UserRole;
  userName: string;
  userEmail?: string;
  department: string;
  sessionTimeoutMinutes?: number;
  sessionExpirationSeconds?: number;
  photoURL?: string;
}

export interface Citizen {
  id: string; // National Identification Number (NIN)
  firstName: string;
  lastName: string;
  middleName?: string;
  birthDate: string;
  gender: 'M' | 'F' | 'Other';
  birthPlace: string;
  motherNIN?: string;
  fatherNIN?: string;
  bloodGroup?: string;
  citizenshipStatus: 'Citizen (Birth)' | 'Citizen (Naturalized)' | 'Non-Citizen Permanent Resident' | 'Temporary';
  registrationDate: string;
  status: 'Active' | 'Deceased' | 'Suspended';
  isDuplicateRisk?: boolean;
}

export interface BirthRecord {
  id: string; // BRN-XXXXXX
  childFirstName: string;
  childLastName: string;
  gender: 'M' | 'F' | 'Other';
  birthDate: string;
  birthTime: string;
  birthPlace: string; // Hospital/Clinic
  motherNIN: string;
  fatherNIN: string;
  informantName: string;
  informantRelation: string;
  registrationDate: string;
  registeredBy: string;
  status: 'Approved' | 'Pending' | 'Rejected';
  aiVerification?: {
    riskScore: number; // 0 to 100
    flaggedFields: string[];
    riskReason?: string;
    verifiedAt: string;
  };
}

export interface DeathRecord {
  id: string; // DRN-XXXXXX
  citizenNIN: string;
  citizenName: string; // Deceased name cache
  dateOfDeath: string;
  causeOfDeath: string;
  placeOfDeath: string; // Hospital, Residential, etc.
  informantName: string;
  informantRelation: string;
  status: 'Approved' | 'Pending' | 'Rejected';
  registeredBy: string;
  registrationDate: string;
  certifiedBy: string; // Medical doctor licence
}

export interface MarriageRecord {
  id: string; // MRN-XXXXXX
  spouseANIN: string;
  spouseAName: string;
  spouseBNIN: string;
  spouseBName: string;
  maternalConsentRequired?: boolean;
  dateOfMarriage: string;
  witnessA: string;
  witnessB: string;
  officiantName: string;
  licenseNumber: string;
  status: 'Approved' | 'Pending' | 'Rejected';
  registrationDate: string;
}

export interface CitizenshipRequest {
  id: string; // CRQ-XXXXXX
  applicantName: string;
  currentNationality: string;
  birthDate: string;
  residenceDurationYears: number;
  reasonForRequest: 'Marriage' | 'Long-term Residence' | 'Honorary' | 'Investment';
  documentsSubmitted: string[]; // List of file names
  aiAnalysisStatus?: {
    duplicateRiskDetected: boolean;
    recommendedDecision: 'Approve' | 'Flag' | 'Deny';
    confidence: number;
    notes: string;
  };
  status: 'Approved' | 'Pending' | 'Rejected';
  registrationDate: string;
}

export interface SingleStatusCertificate {
  id: string; // SSC-XXXXXX
  citizenNIN: string;
  citizenName: string;
  birthDate: string;
  gender: 'M' | 'F' | 'Other';
  reason: 'Marriage Abroad' | 'Employment' | 'Immigration' | 'General Legal Clearance';
  status: 'Approved' | 'Pending' | 'Rejected';
  registeredBy: string;
  registrationDate: string;
  witnessA?: string;
  witnessB?: string;
  notaryName?: string;
  aiVerification?: {
    riskScore: number;
    flaggedFields: string[];
    riskReason?: string;
    verifiedAt: string;
  };
}

export interface RegistryLog {
  id: string;
  timestamp: string;
  userEmail: string;
  role: UserRole;
  action: string;
  module: string;
  ipAddress: string;
  severity: 'Low' | 'Medium' | 'High';
}

export interface AIInsight {
  title: string;
  description: string;
  category: 'efficiency' | 'security' | 'demographics' | 'warning';
  score?: number;
}

export type ActivityLog = RegistryLog;

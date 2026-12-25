import { Language, TierLevel } from './index';

export type UserRole = 'student' | 'instructor' | 'admin';

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  avatarUrl?: string;
  createdAt: string;
  earnedCertificateIds: string[];
  googleId?: string;
  githubId?: string;
  githubUsername?: string;
  purchasedCourses?: string[];
  purchasedProjects?: string[];
  provider?: 'google' | 'github' | 'local' | 'admin';
  hasPromoAccess?: boolean;
  promoNote?: string;
  activeRetakePass?: any;
  examStatus?: Record<string, any>;
  paymentReceipts?: PaymentReceipt[];
}

export interface PaymentReceipt {
  receiptNumber: string;
  paymentId: string;
  orderId?: string | null;
  internalOrderId?: string | null;
  userId?: string | null;
  userEmail: string;
  userName: string;
  productCode?: string;
  itemType: 'course' | 'course_with_projects' | 'two_courses' | 'all_access' | 'all_access_founder' | 'upgrade' | 'project' | 'bundle' | 'retake' | string;
  itemId: string;
  itemTitle: string;
  selectedCourses?: string[];
  amountInr: number;
  currency: 'INR';
  paymentMethod: string;
  timestamp: string;
  issuedAtIst?: string;
  status: 'captured' | 'paid' | 'refund_pending' | 'refunded';
  verificationHash: string;
  issuer?: string;
  taxNotice?: string;
}

export interface FounderStats {
  founderLimit: number;
  founderBuyersUsed: number;
  founderSpotsLeft: number;
  founderActive: boolean;
  allAccessPriceInr: number;
}

export interface UpgradeEligibility {
  canUpgradeFromSingle: boolean;
  canUpgradeFromTwo: boolean;
  recentSingleOrderId: string | null;
  recentTwoOrderId: string | null;
}

export interface PurchaseRecord {
  orderId: string;
  razorpayOrderId: string | null;
  paymentId: string | null;
  receiptNumber: string | null;
  productCode: string;
  itemType: string;
  itemId: string;
  selectedCourses: string[];
  itemTitle: string;
  amountInr: number;
  currency: string;
  paymentMethod: string;
  isFounder: boolean;
  status: 'paid' | 'refund_pending' | 'refunded';
  receiptStatus: string;
  paidAt: string;
  issuedAtIst: string;
  completionPercent: number;
  canRequestRefund: boolean;
  refundIneligibilityReason: string | null;
  refundRequest: any;
  refund: any;
  verificationHash: string;
}

export interface PromoGrant {
  email: string;
  grantedAt: string;
  grantedBy: string;
  note?: string;
}

export interface AdminSession {
  token: string;
  adminEmail: string;
  authenticatedAt: string;
  expiresAt: string;
}

export interface AdminAuditLog {
  id: string;
  timestamp: string;
  adminEmail: string;
  action: 
    | 'create_lesson'
    | 'update_lesson'
    | 'delete_lesson'
    | 'update_video'
    | 'update_slides'
    | 'update_media'
    | 'add_example'
    | 'reset_lesson'
    | 'reset_track'
    | 'admin_login'
    | 'failed_auth'
    | 'change_master_key';
  details: string;
  trackId?: string;
  lessonId?: string;
}

export type CertificateType = 'course' | 'project' | 'bughunter';

export interface Certificate {
  id: string;
  credentialId: string;
  certificateType?: CertificateType;
  userId: string;
  userName: string;
  trackId: string;
  trackTitle: string;
  language: Language;
  issuedAt: string;
  grade: 'Distinction' | 'High Honors' | 'Honors';
  skillsVerified: string[];
  verificationHash: string;
  examScore?: number;
  issuer?: string;
  issuedByAdmin?: string;
  issuanceReason?: string;
  revoked?: boolean;
  revokedAt?: string;
  revokedReason?: string;
  revokedByAdmin?: string;
  signatureVerified?: boolean;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
}

import { Track, GuidedProject } from '../types';
import { User, PaymentReceipt, FounderStats, UpgradeEligibility, PurchaseRecord } from '../types/auth';
import { AuthService } from './authService';
import { PRICING_CATALOG, CheckoutProductCode, doesTrackUnlockProject } from '../config/pricing';
import confetti from 'canvas-confetti';

const PURCHASED_COURSES_STORAGE = 'devforge_purchased_courses_v1';
const PURCHASED_PROJECTS_STORAGE = 'devforge_purchased_projects_v1';
const PAYMENT_RECEIPTS_STORAGE = 'devforge_payment_receipts_v1';

interface ServerOrderResult {
  success: boolean;
  orderId?: string;
  internalOrderId?: string;
  amount?: number;
  amountInr?: number;
  keyId?: string;
  itemTitle?: string;
  productCode?: string;
  selectedCourses?: string[];
  isFounder?: boolean;
  error?: string;
}

function inferProjectMeta(projectOrId: string | GuidedProject): { id: string; language: string } {
  if (typeof projectOrId !== 'string') {
    return { id: projectOrId.id, language: projectOrId.language };
  }
  const id = String(projectOrId).toLowerCase();
  const parts = id.split('-');
  const rawLang = parts[1] || '';
  const langMap: Record<string, string> = {
    pyshark: 'python',
    python: 'python',
    js: 'javascript',
    javascript: 'javascript',
    ts: 'typescript',
    typescript: 'typescript',
    sql: 'sql',
    cpp: 'cpp',
    go: 'go',
    rust: 'rust',
    java: 'java',
    c: 'c',
    bash: 'bash',
    r: 'r',
    dsa: 'python',
  };
  return { id: projectOrId, language: langMap[rawLang] || rawLang };
}

export class PaymentService {
  static readonly COURSE_PRICE_INR = PRICING_CATALOG.singleCourseInr;
  static readonly COURSE_PRICE_PAISE = PRICING_CATALOG.singleCourseInr * 100;
  static readonly ALL_PROJECTS_BUNDLE_PRICE_INR = PRICING_CATALOG.projectsBundleInr;

  static async fetchPaymentConfig(): Promise<{
    success: boolean;
    configured: boolean;
    keyId: string | null;
    pricing: typeof PRICING_CATALOG;
    founder: FounderStats;
    upgradeEligibility: UpgradeEligibility;
  }> {
    const fallbackFounder: FounderStats = {
      founderLimit: PRICING_CATALOG.founderCap,
      founderBuyersUsed: 0,
      founderSpotsLeft: PRICING_CATALOG.founderCap,
      founderActive: true,
      allAccessPriceInr: PRICING_CATALOG.allAccessFounderInr,
    };
    const fallbackUpgrade: UpgradeEligibility = {
      canUpgradeFromSingle: false,
      canUpgradeFromTwo: false,
      recentSingleOrderId: null,
      recentTwoOrderId: null,
    };
    try {
      const res = await fetch('/api/payment/config', { credentials: 'include' });
      const data = await res.json().catch(() => null);
      if (!data) {
        return {
          success: false,
          configured: false,
          keyId: null,
          pricing: PRICING_CATALOG,
          founder: fallbackFounder,
          upgradeEligibility: fallbackUpgrade,
        };
      }
      return {
        success: Boolean(data.success),
        configured: Boolean(data.configured),
        keyId: data.keyId || null,
        pricing: data.pricing || PRICING_CATALOG,
        founder: data.founder || fallbackFounder,
        upgradeEligibility: data.upgradeEligibility || fallbackUpgrade,
      };
    } catch {
      return {
        success: false,
        configured: false,
        keyId: null,
        pricing: PRICING_CATALOG,
        founder: fallbackFounder,
        upgradeEligibility: fallbackUpgrade,
      };
    }
  }

  /**
   * Create an authoritative server-side Razorpay Order bound to the authenticated session
   */
  private static async createServerOrder(params: {
    productCode?: CheckoutProductCode;
    itemType?: 'course' | 'project' | 'bundle' | 'retake';
    itemId?: string;
    selectedCourses?: string[];
  }): Promise<ServerOrderResult> {
    try {
      const res = await fetch('/api/payment/order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(params),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success || !data.orderId || !data.keyId) {
        return {
          success: false,
          error: data.error || 'Failed to create payment order on server.',
        };
      }
      return {
        success: true,
        orderId: data.orderId,
        internalOrderId: data.internalOrderId,
        amount: data.amount,
        amountInr: data.amountInr,
        keyId: data.keyId,
        itemTitle: data.itemTitle,
        productCode: data.productCode,
        selectedCourses: data.selectedCourses,
        isFounder: Boolean(data.isFounder),
      };
    } catch (err: any) {
      return {
        success: false,
        error: err?.message || 'Network error creating payment order.',
      };
    }
  }

  /**
   * Verify a completed Razorpay checkout response strictly against the server
   */
  private static async verifyPaymentOnServer(payload: {
    paymentId: string;
    orderId: string;
    signature: string;
  }): Promise<{ success: boolean; user?: User; receipt?: PaymentReceipt; error?: string }> {
    const verifyRes = await fetch('/api/payment/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(payload),
    });
    const data = await verifyRes.json().catch(() => ({}));
    if (!verifyRes.ok || !data.success) {
      return { success: false, error: data.error || 'Server rejected payment verification.' };
    }
    if (data.user) {
      try {
        localStorage.setItem('devforge_auth_session_v1', JSON.stringify(data.user));
      } catch {}
    }
    return {
      success: true,
      user: data.user,
      receipt: data.receipt,
    };
  }

  private static async reportPaymentFailure(payload: {
    orderId: string;
    paymentId?: string;
    error: string;
  }) {
    try {
      await fetch('/api/payment/fail', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });
    } catch {}
  }

  /**
   * Check if a course track is purchased or unlocked for user
   */
  static isCoursePurchased(trackId: string, currentUser?: User | null): boolean {
    const user = currentUser !== undefined ? currentUser : AuthService.getCurrentUser();

    if (user && AuthService.isAuthorizedAdmin(user)) {
      return true;
    }

    if (user && user.hasPromoAccess === true) {
      return true;
    }

    const cleanId = String(trackId || '').toLowerCase();
    if (
      user &&
      Array.isArray(user.purchasedCourses) &&
      (user.purchasedCourses.some((c) => c.toLowerCase() === cleanId) ||
        user.purchasedCourses.includes('all') ||
        user.purchasedCourses.includes('*'))
    ) {
      return true;
    }

    try {
      const stored = JSON.parse(localStorage.getItem(PURCHASED_COURSES_STORAGE) || '[]');
      if (Array.isArray(stored) && (stored.includes(trackId) || stored.includes('all'))) {
        return true;
      }
    } catch {}

    return false;
  }

  static recordLocalPurchase(trackIds: string | string[]) {
    try {
      const ids = Array.isArray(trackIds) ? trackIds : [trackIds];
      const stored = JSON.parse(localStorage.getItem(PURCHASED_COURSES_STORAGE) || '[]');
      const updated = Array.from(new Set([...stored, ...ids]));
      localStorage.setItem(PURCHASED_COURSES_STORAGE, JSON.stringify(updated));

      const user = AuthService.getCurrentUser();
      if (user) {
        user.purchasedCourses = Array.from(new Set([...(user.purchasedCourses || []), ...ids]));
        localStorage.setItem('devforge_auth_session_v1', JSON.stringify(user));
      }
    } catch {}
  }

  static recordLocalReceipt(receipt: PaymentReceipt) {
    try {
      const stored: PaymentReceipt[] = JSON.parse(localStorage.getItem(PAYMENT_RECEIPTS_STORAGE) || '[]');
      const filtered = stored.filter(
        (r) => r.paymentId !== receipt.paymentId && r.receiptNumber !== receipt.receiptNumber
      );
      filtered.unshift(receipt);
      localStorage.setItem(PAYMENT_RECEIPTS_STORAGE, JSON.stringify(filtered));

      const user = AuthService.getCurrentUser();
      if (user) {
        user.paymentReceipts = Array.isArray(user.paymentReceipts) ? user.paymentReceipts : [];
        if (!user.paymentReceipts.some((r) => r.paymentId === receipt.paymentId)) {
          user.paymentReceipts.unshift(receipt);
          localStorage.setItem('devforge_auth_session_v1', JSON.stringify(user));
        }
      }
    } catch {}
  }

  static getLocalReceipts(): PaymentReceipt[] {
    try {
      const user = AuthService.getCurrentUser();
      const userReceipts = Array.isArray(user?.paymentReceipts) ? user!.paymentReceipts : [];
      const stored: PaymentReceipt[] = JSON.parse(localStorage.getItem(PAYMENT_RECEIPTS_STORAGE) || '[]');

      const mergedMap = new Map<string, PaymentReceipt>();
      [...userReceipts, ...stored].forEach((r) => {
        if (r && r.paymentId) mergedMap.set(r.paymentId, r);
      });
      return Array.from(mergedMap.values()).sort(
        (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      );
    } catch {
      return [];
    }
  }

  static getProjectPrice(project: GuidedProject): number {
    if (project.priceInr) return Math.min(project.priceInr, 149);
    if (project.tier === 1) return 49;
    if (project.tier === 2) return 99;
    return 149;
  }

  static isProjectPurchased(
    projectOrId: string | GuidedProject,
    currentUser?: User | null
  ): boolean {
    const user = currentUser !== undefined ? currentUser : AuthService.getCurrentUser();

    if (user && (AuthService.isSuperAdmin(user) || AuthService.isAuthorizedAdmin(user))) {
      return true;
    }

    if (user && user.hasPromoAccess === true) {
      return true;
    }

    const meta = inferProjectMeta(projectOrId);
    const projectId = meta.id;

    if (
      user &&
      Array.isArray(user.purchasedProjects) &&
      (user.purchasedProjects.includes(projectId) ||
        user.purchasedProjects.includes('all') ||
        user.purchasedProjects.includes('*'))
    ) {
      return true;
    }

    // Buying a course includes that course's guided projects
    if (user && Array.isArray(user.purchasedCourses)) {
      if (doesTrackUnlockProject(user.purchasedCourses, meta)) {
        return true;
      }
    }

    try {
      const stored = JSON.parse(localStorage.getItem(PURCHASED_PROJECTS_STORAGE) || '[]');
      if (
        Array.isArray(stored) &&
        (stored.includes(projectId) || stored.includes('all') || stored.includes('*'))
      ) {
        return true;
      }
      const storedCourses = JSON.parse(localStorage.getItem(PURCHASED_COURSES_STORAGE) || '[]');
      if (Array.isArray(storedCourses) && doesTrackUnlockProject(storedCourses, meta)) {
        return true;
      }
    } catch {}

    return false;
  }

  static recordLocalProjectPurchase(projectIds: string | string[]) {
    try {
      const ids = Array.isArray(projectIds) ? projectIds : [projectIds];
      const stored = JSON.parse(localStorage.getItem(PURCHASED_PROJECTS_STORAGE) || '[]');
      const updated = Array.from(new Set([...stored, ...ids]));
      localStorage.setItem(PURCHASED_PROJECTS_STORAGE, JSON.stringify(updated));

      const user = AuthService.getCurrentUser();
      if (user) {
        user.purchasedProjects = Array.from(new Set([...(user.purchasedProjects || []), ...ids]));
        localStorage.setItem('devforge_auth_session_v1', JSON.stringify(user));
      }
    } catch {}
  }

  /**
   * Unified server-authoritative Razorpay checkout launcher for all DevForge products.
   */
  static async openProductCheckout(options: {
    productCode: CheckoutProductCode;
    itemId?: string;
    selectedCourses?: string[];
    description?: string;
    currentUser: User | null;
    onSuccess: (paymentId: string, receipt?: PaymentReceipt, updatedUser?: User) => void;
    onError: (err: string) => void;
  }) {
    const { productCode, itemId, selectedCourses, description, currentUser, onSuccess, onError } = options;
    if (typeof window === 'undefined') return;

    if (!currentUser || !currentUser.email) {
      onError('Authentication required: Please sign in before purchasing.');
      return;
    }

    if (!(window as any).Razorpay) {
      onError('Razorpay checkout SDK failed to load. Please refresh and check your internet connection.');
      return;
    }

    const order = await this.createServerOrder({
      productCode,
      itemId,
      selectedCourses,
    });
    if (!order.success || !order.orderId || !order.keyId) {
      onError(order.error || 'Could not initiate checkout order.');
      return;
    }

    const rzpOptions = {
      key: order.keyId,
      amount: order.amount,
      currency: 'INR',
      order_id: order.orderId,
      name: 'DevForge Learning Studio',
      description: description || order.itemTitle || 'DevForge Access Pass',
      prefill: {
        name: currentUser.fullName || '',
        email: currentUser.email || '',
        contact: '',
      },
      notes: {
        productCode: order.productCode || productCode,
        itemId: itemId || '',
        userId: currentUser.id,
      },
      theme: { color: '#4f46e5' },
      modal: {
        ondismiss: function () {
          onError('Payment window closed before completion.');
        },
      },
      handler: async (response: any) => {
        try {
          const paymentId = response.razorpay_payment_id;
          const orderId = response.razorpay_order_id || order.orderId!;
          const signature = response.razorpay_signature || '';

          if (!paymentId || !String(paymentId).startsWith('pay_') || !signature) {
            onError('Invalid or unsigned payment response from gateway.');
            return;
          }

          const verified = await this.verifyPaymentOnServer({ paymentId, orderId, signature });
          if (!verified.success || !verified.receipt) {
            onError(verified.error || 'Server rejected payment verification.');
            return;
          }

          this.recordLocalReceipt(verified.receipt);
          if (verified.user?.purchasedCourses) {
            this.recordLocalPurchase(verified.user.purchasedCourses);
          }
          if (verified.user?.purchasedProjects) {
            this.recordLocalProjectPurchase(verified.user.purchasedProjects);
          }

          try {
            confetti({ particleCount: 150, spread: 95, origin: { y: 0.6 } });
          } catch {}

          window.dispatchEvent(new CustomEvent('devforge:auth_updated', { detail: verified.user }));
          window.dispatchEvent(new CustomEvent('devforge:view_receipt', { detail: verified.receipt }));
          onSuccess(paymentId, verified.receipt, verified.user);
        } catch (err: any) {
          onError(err?.message || 'Payment verification failed');
        }
      },
    };

    try {
      const rzp = new (window as any).Razorpay(rzpOptions);
      rzp.on('payment.failed', (resp: any) => {
        const msg = resp?.error?.description || 'Payment was declined or cancelled.';
        this.reportPaymentFailure({
          orderId: order.orderId!,
          paymentId: resp?.error?.metadata?.payment_id,
          error: msg,
        });
        onError(msg);
      });
      rzp.open();
    } catch (e: any) {
      onError(e?.message || 'Failed to initialize payment gateway.');
    }
  }

  static openCheckout(options: {
    track: Track;
    currentUser: User | null;
    withAllProjects?: boolean;
    onSuccess: (paymentId: string, receipt?: PaymentReceipt, updatedUser?: User) => void;
    onError: (err: string) => void;
  }) {
    const productCode: CheckoutProductCode = options.withAllProjects
      ? 'single_course_with_projects'
      : 'single_course';
    return this.openProductCheckout({
      productCode,
      itemId: options.track.id,
      selectedCourses: [options.track.id],
      description: options.withAllProjects
        ? `${options.track.title} + All 39 Guided Projects`
        : `${options.track.title} — Lifetime Course Pass`,
      currentUser: options.currentUser,
      onSuccess: options.onSuccess,
      onError: options.onError,
    });
  }

  static openRetakeCheckout(options: {
    trackId: string;
    currentUser: User | null;
    onSuccess: (paymentId: string, receipt?: PaymentReceipt, updatedUser?: User) => void;
    onError: (err: string) => void;
  }) {
    return this.openProductCheckout({
      productCode: 'exam_retake',
      itemId: 'retake',
      description: `${options.trackId.toUpperCase()} Certification Exam Retake Pass`,
      currentUser: options.currentUser,
      onSuccess: options.onSuccess,
      onError: options.onError,
    });
  }

  static openProjectCheckout(options: {
    project: GuidedProject;
    currentUser: User | null;
    onSuccess: (paymentId: string, receipt?: PaymentReceipt, updatedUser?: User) => void;
    onError: (err: string) => void;
  }) {
    return this.openProductCheckout({
      productCode: 'single_project',
      itemId: options.project.id,
      description: `Guided Project: ${options.project.title}`,
      currentUser: options.currentUser,
      onSuccess: options.onSuccess,
      onError: options.onError,
    });
  }

  static openAllProjectsBundleCheckout(options: {
    currentUser: User | null;
    onSuccess: (paymentId: string, receipt?: PaymentReceipt, updatedUser?: User) => void;
    onError: (err: string) => void;
  }) {
    return this.openProductCheckout({
      productCode: 'projects_bundle',
      itemId: 'all',
      description: 'All Guided Projects Bundle (All 39 Projects)',
      currentUser: options.currentUser,
      onSuccess: options.onSuccess,
      onError: options.onError,
    });
  }

  static async getPurchases(): Promise<{
    success: boolean;
    purchases: PurchaseRecord[];
    founder?: FounderStats;
    upgradeEligibility?: UpgradeEligibility;
    error?: string;
  }> {
    try {
      const res = await fetch('/api/payment/purchases', { credentials: 'include' });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.success) {
        return { success: false, purchases: [], error: data?.error || 'Could not load purchases.' };
      }
      return {
        success: true,
        purchases: data.purchases || [],
        founder: data.founder,
        upgradeEligibility: data.upgradeEligibility,
      };
    } catch (err: any) {
      return { success: false, purchases: [], error: err?.message || 'Network error loading purchases.' };
    }
  }

  static async requestRefund(orderId: string, reason: string): Promise<{
    success: boolean;
    error?: string;
    message?: string;
  }> {
    try {
      const res = await fetch('/api/payment/refund-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ orderId, reason }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.success) {
        return { success: false, error: data?.error || 'Refund request could not be submitted.' };
      }
      return { success: true, message: data.message };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Network error submitting refund request.' };
    }
  }
}

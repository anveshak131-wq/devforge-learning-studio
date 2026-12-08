import { Track, GuidedProject } from '../types';
import { User, PaymentReceipt } from '../types/auth';
import { AuthService } from './authService';
import confetti from 'canvas-confetti';

const PURCHASED_COURSES_STORAGE = 'devforge_purchased_courses_v1';
const PURCHASED_PROJECTS_STORAGE = 'devforge_purchased_projects_v1';
const PAYMENT_RECEIPTS_STORAGE = 'devforge_payment_receipts_v1';

interface ServerOrderResult {
  success: boolean;
  orderId?: string;
  amount?: number;
  keyId?: string;
  itemTitle?: string;
  error?: string;
}

export class PaymentService {
  static readonly COURSE_PRICE_INR = 199;
  static readonly COURSE_PRICE_PAISE = 19900; // 199 * 100
  static readonly ALL_PROJECTS_BUNDLE_PRICE_INR = 249;

  /**
   * Create an authoritative server-side Razorpay Order bound to the authenticated session
   */
  private static async createServerOrder(
    itemType: 'course' | 'project' | 'bundle' | 'retake',
    itemId: string
  ): Promise<ServerOrderResult> {
    try {
      const res = await fetch('/api/payment/order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ itemType, itemId }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success || !data.orderId) {
        return {
          success: false,
          error: data.error || 'Failed to create payment order on server.',
        };
      }
      return {
        success: true,
        orderId: data.orderId,
        amount: data.amount,
        keyId: data.keyId,
        itemTitle: data.itemTitle,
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

    if (
      user &&
      Array.isArray(user.purchasedCourses) &&
      (user.purchasedCourses.includes(trackId) ||
        user.purchasedCourses.includes('all') ||
        user.purchasedCourses.includes('*'))
    ) {
      return true;
    }

    try {
      const stored = JSON.parse(localStorage.getItem(PURCHASED_COURSES_STORAGE) || '[]');
      if (Array.isArray(stored) && stored.includes(trackId)) {
        return true;
      }
    } catch {}

    return false;
  }

  static recordLocalPurchase(trackId: string) {
    try {
      const stored = JSON.parse(localStorage.getItem(PURCHASED_COURSES_STORAGE) || '[]');
      const updated = Array.from(new Set([...stored, trackId]));
      localStorage.setItem(PURCHASED_COURSES_STORAGE, JSON.stringify(updated));

      const user = AuthService.getCurrentUser();
      if (user) {
        user.purchasedCourses = Array.from(new Set([...(user.purchasedCourses || []), trackId]));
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

  /**
   * Open Razorpay Checkout Modal for a Course Track (₹199)
   */
  static async openCheckout(options: {
    track: Track;
    currentUser: User | null;
    onSuccess: (paymentId: string, receipt?: PaymentReceipt) => void;
    onError: (err: string) => void;
  }) {
    const { track, currentUser, onSuccess, onError } = options;
    if (typeof window === 'undefined') return;

    if (!currentUser || !currentUser.email) {
      onError('Authentication required: Please sign in or create an account before unlocking this course.');
      return;
    }

    if (!(window as any).Razorpay) {
      onError('Razorpay checkout SDK failed to load. Please refresh and check your internet connection.');
      return;
    }

    const order = await this.createServerOrder('course', track.id);
    if (!order.success || !order.orderId) {
      onError(order.error || 'Could not initiate checkout order.');
      return;
    }

    const rzpOptions = {
      key: order.keyId || 'rzp_live_U0kHC7jXJDBq6g',
      amount: order.amount || this.COURSE_PRICE_PAISE,
      currency: 'INR',
      order_id: order.orderId,
      name: 'DevForge Learning Studio',
      description: `${track.title} — Lifetime Course Pass`,
      image: 'https://devforge-65f.pages.dev/favicon.ico',
      prefill: {
        name: currentUser.fullName || '',
        email: currentUser.email || '',
        contact: '',
      },
      notes: {
        itemType: 'course',
        itemId: track.id,
        userId: currentUser.id,
      },
      theme: { color: '#4f46e5' },
      modal: {
        ondismiss: function () {
          onError('Payment window closed.');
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

          this.recordLocalPurchase(track.id);
          this.recordLocalReceipt(verified.receipt);

          try {
            confetti({ particleCount: 150, spread: 100, origin: { y: 0.6 } });
          } catch {}

          window.dispatchEvent(new CustomEvent('devforge:view_receipt', { detail: verified.receipt }));
          onSuccess(paymentId, verified.receipt);
        } catch (err: any) {
          onError(err?.message || 'Payment processing failed');
        }
      },
    };

    try {
      const rzp = new (window as any).Razorpay(rzpOptions);
      rzp.on('payment.failed', function (res: any) {
        onError(res?.error?.description || 'Payment was declined or cancelled.');
      });
      rzp.open();
    } catch (e: any) {
      onError(e?.message || 'Failed to initialize payment gateway.');
    }
  }

  /**
   * Open Razorpay Checkout Modal for ₹49 Certification Retake
   */
  static async openRetakeCheckout(options: {
    trackId: string;
    currentUser: User | null;
    onSuccess: (paymentId: string, receipt?: PaymentReceipt) => void;
    onError: (err: string) => void;
  }) {
    const { trackId, currentUser, onSuccess, onError } = options;
    if (typeof window === 'undefined') return;

    if (!currentUser || !currentUser.email) {
      onError('Authentication required: Please sign in before purchasing a re-examination pass.');
      return;
    }

    if (!(window as any).Razorpay) {
      onError('Razorpay checkout SDK failed to load. Please refresh.');
      return;
    }

    const order = await this.createServerOrder('retake', 'retake');
    if (!order.success || !order.orderId) {
      onError(order.error || 'Could not initiate retake order.');
      return;
    }

    const rzpOptions = {
      key: order.keyId || 'rzp_live_U0kHC7jXJDBq6g',
      amount: order.amount || 4900,
      currency: 'INR',
      order_id: order.orderId,
      name: 'DevForge Learning Studio',
      description: `${trackId.toUpperCase()} Certification Re-Exam Pass`,
      image: 'https://devforge-65f.pages.dev/favicon.ico',
      prefill: {
        name: currentUser.fullName || '',
        email: currentUser.email || '',
        contact: '',
      },
      notes: {
        itemType: 'retake',
        itemId: 'retake',
        userId: currentUser.id,
      },
      theme: { color: '#4f46e5' },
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
            onError(verified.error || 'Server rejected retake pass payment verification.');
            return;
          }

          this.recordLocalReceipt(verified.receipt);
          window.dispatchEvent(new CustomEvent('devforge:view_receipt', { detail: verified.receipt }));
          onSuccess(paymentId, verified.receipt);
        } catch (err: any) {
          onError(err?.message || 'Network error verifying re-exam payment.');
        }
      },
      modal: {
        ondismiss: function () {
          onError('Payment window closed.');
        },
      },
    };

    try {
      const rzp = new (window as any).Razorpay(rzpOptions);
      rzp.on('payment.failed', function (resp: any) {
        onError(resp?.error?.description || 'Payment was declined or cancelled.');
      });
      rzp.open();
    } catch (err: any) {
      onError(err?.message || 'Failed to initialize payment gateway.');
    }
  }

  static getProjectPrice(project: GuidedProject): number {
    if (project.priceInr) return project.priceInr;
    return project.tier && project.tier >= 4 ? 149 : 99;
  }

  static isProjectPurchased(projectId: string, currentUser?: User | null): boolean {
    const user = currentUser !== undefined ? currentUser : AuthService.getCurrentUser();

    if (user && AuthService.isSuperAdmin(user)) {
      return true;
    }

    if (user && AuthService.isAuthorizedAdmin(user)) {
      return true;
    }

    if (user && user.hasPromoAccess === true) {
      return true;
    }

    if (
      user &&
      Array.isArray(user.purchasedProjects) &&
      (user.purchasedProjects.includes(projectId) ||
        user.purchasedProjects.includes('all') ||
        user.purchasedProjects.includes('*'))
    ) {
      return true;
    }

    try {
      const stored = JSON.parse(localStorage.getItem(PURCHASED_PROJECTS_STORAGE) || '[]');
      if (
        Array.isArray(stored) &&
        (stored.includes(projectId) || stored.includes('all') || stored.includes('*'))
      ) {
        return true;
      }
    } catch {}

    return false;
  }

  static recordLocalProjectPurchase(projectId: string) {
    try {
      const stored = JSON.parse(localStorage.getItem(PURCHASED_PROJECTS_STORAGE) || '[]');
      const updated = Array.from(new Set([...stored, projectId]));
      localStorage.setItem(PURCHASED_PROJECTS_STORAGE, JSON.stringify(updated));

      const user = AuthService.getCurrentUser();
      if (user) {
        user.purchasedProjects = Array.from(new Set([...(user.purchasedProjects || []), projectId]));
        localStorage.setItem('devforge_auth_session_v1', JSON.stringify(user));
      }
    } catch {}
  }

  /**
   * Open Razorpay Checkout for an individual guided project
   */
  static async openProjectCheckout(options: {
    project: GuidedProject;
    currentUser: User | null;
    onSuccess: (paymentId: string, receipt?: PaymentReceipt) => void;
    onError: (err: string) => void;
  }) {
    const { project, currentUser, onSuccess, onError } = options;
    if (typeof window === 'undefined') return;

    if (!currentUser || !currentUser.email) {
      onError('Authentication required: Please sign in or create an account before unlocking this guided project.');
      return;
    }

    if (!(window as any).Razorpay) {
      onError('Razorpay checkout SDK failed to load. Please refresh.');
      return;
    }

    const order = await this.createServerOrder('project', project.id);
    if (!order.success || !order.orderId) {
      onError(order.error || 'Could not initiate project checkout order.');
      return;
    }

    const priceInr = this.getProjectPrice(project);

    const rzpOptions = {
      key: order.keyId || 'rzp_live_U0kHC7jXJDBq6g',
      amount: order.amount || priceInr * 100,
      currency: 'INR',
      order_id: order.orderId,
      name: 'DevForge Learning Studio',
      description: `Guided Project: ${project.title}`,
      image: 'https://devforge-65f.pages.dev/favicon.ico',
      prefill: {
        name: currentUser.fullName || '',
        email: currentUser.email || '',
        contact: '',
      },
      notes: {
        itemType: 'project',
        itemId: project.id,
        userId: currentUser.id,
      },
      theme: { color: '#4f46e5' },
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
            onError(verified.error || 'Server rejected project payment verification.');
            return;
          }

          this.recordLocalProjectPurchase(project.id);
          this.recordLocalReceipt(verified.receipt);

          try {
            confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 } });
          } catch {}

          window.dispatchEvent(new CustomEvent('devforge:view_receipt', { detail: verified.receipt }));
          onSuccess(paymentId, verified.receipt);
        } catch (err: any) {
          onError(err?.message || 'Payment processing failed');
        }
      },
      modal: {
        ondismiss: function () {
          onError('Payment window closed.');
        },
      },
    };

    try {
      const rzp = new (window as any).Razorpay(rzpOptions);
      rzp.on('payment.failed', function (resp: any) {
        onError(resp?.error?.description || 'Payment was declined or cancelled.');
      });
      rzp.open();
    } catch (err: any) {
      onError(err?.message || 'Failed to initialize payment gateway.');
    }
  }

  /**
   * Open Razorpay Checkout for the All-Projects Portfolio Pass (₹249 bundle)
   */
  static async openAllProjectsBundleCheckout(options: {
    currentUser: User | null;
    onSuccess: (paymentId: string, receipt?: PaymentReceipt) => void;
    onError: (err: string) => void;
  }) {
    const { currentUser, onSuccess, onError } = options;
    if (typeof window === 'undefined') return;

    if (!currentUser || !currentUser.email) {
      onError('Authentication required: Please sign in or create an account before unlocking the All-Projects Portfolio Pass.');
      return;
    }

    if (!(window as any).Razorpay) {
      onError('Razorpay checkout SDK failed to load. Please refresh.');
      return;
    }

    const order = await this.createServerOrder('bundle', 'all');
    if (!order.success || !order.orderId) {
      onError(order.error || 'Could not initiate bundle checkout order.');
      return;
    }

    const rzpOptions = {
      key: order.keyId || 'rzp_live_U0kHC7jXJDBq6g',
      amount: order.amount || this.ALL_PROJECTS_BUNDLE_PRICE_INR * 100,
      currency: 'INR',
      order_id: order.orderId,
      name: 'DevForge Learning Studio',
      description: 'All-Projects Portfolio Pass (Full Bundle)',
      image: 'https://devforge-65f.pages.dev/favicon.ico',
      prefill: {
        name: currentUser.fullName || '',
        email: currentUser.email || '',
        contact: '',
      },
      notes: {
        itemType: 'bundle',
        itemId: 'all',
        userId: currentUser.id,
      },
      theme: { color: '#4f46e5' },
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
            onError(verified.error || 'Server rejected bundle pass payment verification.');
            return;
          }

          this.recordLocalProjectPurchase('all');
          this.recordLocalReceipt(verified.receipt);

          try {
            confetti({ particleCount: 150, spread: 90, origin: { y: 0.6 } });
          } catch {}

          window.dispatchEvent(new CustomEvent('devforge:view_receipt', { detail: verified.receipt }));
          onSuccess(paymentId, verified.receipt);
        } catch (err: any) {
          onError(err?.message || 'Payment processing failed');
        }
      },
      modal: {
        ondismiss: function () {
          onError('Payment window closed.');
        },
      },
    };

    try {
      const rzp = new (window as any).Razorpay(rzpOptions);
      rzp.on('payment.failed', function (resp: any) {
        onError(resp?.error?.description || 'Payment was declined or cancelled.');
      });
      rzp.open();
    } catch (err: any) {
      onError(err?.message || 'Failed to initialize payment gateway.');
    }
  }
}

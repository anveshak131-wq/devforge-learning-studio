import { Env, getAuthenticatedSession, saveCanonicalUser } from '../_auth';
import { resolveAuthoritativePrice } from '../_pricing';
import { checkRateLimit, createRateLimitResponse, getCorsHeaders } from '../_rateLimiter';

const JSON_RESPONSE = (data: any, status = 200, request?: Request) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
      ...getCorsHeaders(request),
    },
  });

export const onRequestOptions = async (context: { request: Request }) => {
  return new Response(null, { status: 204, headers: getCorsHeaders(context?.request) });
};

export const onRequestPost = async (context: { request: Request; env: Env }) => {
  try {
    const { request, env } = context;

    const rateLimit = checkRateLimit(request, {
      keyPrefix: 'payment_verify',
      maxRequests: 10,
      windowSeconds: 600,
    });
    if (!rateLimit.allowed) {
      return createRateLimitResponse(
        rateLimit,
        'Payment verification rate limit exceeded. Please wait a few minutes before trying again.',
        request
      );
    }

    // 1. Require authenticated session
    const session = await getAuthenticatedSession(request, env);
    if (!session.authenticated || !session.user || !session.token) {
      return JSON_RESPONSE(
        {
          success: false,
          error: session.error || 'Authentication required: Please sign in to verify payment.',
        },
        401,
        request
      );
    }

    const user = session.user;
    const sessionToken = session.token;

    if (!env || !env.DEVFORGE_KV) {
      return JSON_RESPONSE({ success: false, error: 'Storage service unavailable.' }, 500, request);
    }

    const keySecret = env.RAZORPAY_KEY_SECRET;
    if (!keySecret || typeof keySecret !== 'string' || !keySecret.trim()) {
      return JSON_RESPONSE(
        {
          success: false,
          error: 'Server payment configuration error: RAZORPAY_KEY_SECRET is not configured on Cloudflare.',
        },
        500,
        request
      );
    }

    const body = (await request.json().catch(() => null)) as any;
    if (!body) {
      return JSON_RESPONSE({ success: false, error: 'Invalid JSON payment payload.' }, 400, request);
    }

    const { paymentId, orderId, signature } = body;

    // 2. Mandatory Payment ID, Order ID, and HMAC Signature checks
    if (!paymentId || typeof paymentId !== 'string' || !paymentId.trim().startsWith('pay_')) {
      return JSON_RESPONSE(
        {
          success: false,
          error: 'Payment verification rejected: A genuine Razorpay payment ID (starting with "pay_") is required.',
        },
        400,
        request
      );
    }

    if (!orderId || typeof orderId !== 'string' || !orderId.trim().startsWith('order_')) {
      return JSON_RESPONSE(
        {
          success: false,
          error: 'Payment verification rejected: A server-issued Razorpay orderId is required.',
        },
        400,
        request
      );
    }

    if (!signature || typeof signature !== 'string' || !signature.trim()) {
      return JSON_RESPONSE(
        {
          success: false,
          error: 'Payment verification rejected: Cryptographic Razorpay signature is required.',
        },
        400,
        request
      );
    }

    const cleanPaymentId = paymentId.trim();
    const cleanOrderId = orderId.trim();
    const cleanSignature = signature.trim().toLowerCase();

    // 3. Replay Protection
    const existingPayment = await env.DEVFORGE_KV.get(`payment:${cleanPaymentId}`, { type: 'json' }).catch(() => null);
    if (existingPayment) {
      return JSON_RESPONSE(
        {
          success: false,
          error: 'This payment transaction ID has already been redeemed and cannot be reused.',
        },
        400,
        request
      );
    }

    // 4. Mandatory Cryptographic HMAC-SHA256 Signature Verification
    const encoder = new TextEncoder();
    const keyData = encoder.encode(keySecret.trim());
    const message = encoder.encode(`${cleanOrderId}|${cleanPaymentId}`);
    const cryptoKey = await crypto.subtle.importKey(
      'raw',
      keyData,
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    );
    const signatureBuffer = await crypto.subtle.sign('HMAC', cryptoKey, message);
    const computedHex = Array.from(new Uint8Array(signatureBuffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');

    if (computedHex.toLowerCase() !== cleanSignature) {
      return JSON_RESPONSE(
        {
          success: false,
          error: 'Invalid Razorpay payment signature. Tampering detected.',
        },
        400,
        request
      );
    }

    // 5. Verify Server-Created Order Ownership & Authoritative Price
    const serverOrder = await env.DEVFORGE_KV.get(`order:${cleanOrderId}`, { type: 'json' }).catch(() => null);
    if (!serverOrder || !serverOrder.itemType || !serverOrder.itemId) {
      return JSON_RESPONSE(
        {
          success: false,
          error: 'Order record not found or expired. Please initiate checkout again.',
        },
        400,
        request
      );
    }

    if (serverOrder.userId !== String(user.id)) {
      return JSON_RESPONSE(
        {
          success: false,
          error: 'Security Alert: Order does not belong to the authenticated user.',
        },
        403,
        request
      );
    }

    if (serverOrder.fulfilled) {
      return JSON_RESPONSE(
        {
          success: false,
          error: 'This order has already been fulfilled.',
        },
        400,
        request
      );
    }

    const authoritative = resolveAuthoritativePrice(serverOrder.itemType, serverOrder.itemId);
    if (!authoritative) {
      return JSON_RESPONSE({ success: false, error: 'Invalid item on order.' }, 400, request);
    }

    // 6. Authoritative Razorpay Payment API Check (Currency, Order binding, Notes, Amount)
    let rzpPaymentData: any = null;
    try {
      const keyId = env.RAZORPAY_KEY_ID || 'rzp_live_U0kHC7jXJDBq6g';
      const basicAuth = 'Basic ' + btoa(`${keyId}:${keySecret.trim()}`);

      const rzpRes = await fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(cleanPaymentId)}`, {
        headers: {
          Authorization: basicAuth,
          'User-Agent': 'DevForge-Payment-Verifier/1.0',
        },
      });

      if (!rzpRes.ok) {
        const errData: any = await rzpRes.json().catch(() => null);
        return JSON_RESPONSE(
          {
            success: false,
            error: errData?.error?.description || 'Razorpay rejected payment ID verification.',
          },
          400,
          request
        );
      }

      rzpPaymentData = await rzpRes.json();
    } catch (err: any) {
      return JSON_RESPONSE(
        {
          success: false,
          error: 'Failed to communicate with Razorpay verification API: ' + (err?.message || 'Network error'),
        },
        500,
        request
      );
    }

    if (rzpPaymentData.status !== 'captured' && rzpPaymentData.status !== 'authorized') {
      return JSON_RESPONSE(
        {
          success: false,
          error: `Payment is unconfirmed. Current status: ${rzpPaymentData.status}`,
        },
        400,
        request
      );
    }

    if (String(rzpPaymentData.currency || '').toUpperCase() !== 'INR') {
      return JSON_RESPONSE(
        {
          success: false,
          error: `Currency mismatch: Expected INR, received ${rzpPaymentData.currency || 'unknown'}.`,
        },
        400,
        request
      );
    }

    if (rzpPaymentData.order_id && rzpPaymentData.order_id !== cleanOrderId) {
      return JSON_RESPONSE(
        {
          success: false,
          error: 'Order ID mismatch between Razorpay payment and checkout order.',
        },
        400,
        request
      );
    }

    const paidPaise = Number(rzpPaymentData.amount || 0);
    if (paidPaise < authoritative.amountPaise) {
      return JSON_RESPONSE(
        {
          success: false,
          error: `Under-payment alert: Verified amount (₹${paidPaise / 100}) is lower than required price (₹${authoritative.amountInr}).`,
        },
        400,
        request
      );
    }

    if (rzpPaymentData.notes) {
      if (
        (rzpPaymentData.notes.userId && String(rzpPaymentData.notes.userId) !== String(user.id)) ||
        (rzpPaymentData.notes.itemType && rzpPaymentData.notes.itemType !== authoritative.itemType) ||
        (rzpPaymentData.notes.itemId && rzpPaymentData.notes.itemId !== authoritative.itemId)
      ) {
        return JSON_RESPONSE(
          {
            success: false,
            error: 'Payment metadata mismatch against server order.',
          },
          400,
          request
        );
      }
    }

    // 7. Grant ONLY the single verified item from serverOrder
    if (authoritative.itemType === 'retake') {
      const now = new Date();
      const expires = new Date(now.getTime() + 72 * 60 * 60 * 1000);
      user.activeRetakePass = {
        purchasedAt: now.toISOString(),
        expiresAt: expires.toISOString(),
        paymentId: cleanPaymentId,
        used: false,
      };
    } else if (authoritative.itemType === 'course') {
      const currentCourses = Array.isArray(user.purchasedCourses) ? user.purchasedCourses : [];
      if (!currentCourses.includes(authoritative.itemId)) {
        user.purchasedCourses = [...currentCourses, authoritative.itemId];
      }
    } else if (authoritative.itemType === 'bundle') {
      const currentProjects = Array.isArray(user.purchasedProjects) ? user.purchasedProjects : [];
      user.purchasedProjects = Array.from(new Set([...currentProjects, 'all', '*']));
    } else if (authoritative.itemType === 'project') {
      const currentProjects = Array.isArray(user.purchasedProjects) ? user.purchasedProjects : [];
      if (!currentProjects.includes(authoritative.itemId)) {
        user.purchasedProjects = [...currentProjects, authoritative.itemId];
      }
    }

    const verifiedAmountInr = paidPaise / 100;
    const year = new Date().getFullYear();
    const shortCode = cleanPaymentId.replace(/^pay_/, '').slice(0, 8).toUpperCase();
    const receiptNumber = `DF-RCP-${year}-${shortCode}`;

    const sealData = `${receiptNumber}|${cleanPaymentId}|${user.email}|${verifiedAmountInr}|${new Date().toISOString()}`;
    const sealBuffer = await crypto.subtle.digest('SHA-256', encoder.encode(sealData));
    const sealHex = Array.from(new Uint8Array(sealBuffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('')
      .substring(0, 24);
    const verificationHash = `df_rcp_${sealHex}`;

    const paymentMethod = rzpPaymentData?.method ? String(rzpPaymentData.method).toUpperCase() : 'ONLINE';

    const receipt = {
      receiptNumber,
      paymentId: cleanPaymentId,
      orderId: cleanOrderId,
      userId: user.id,
      userEmail: user.email || rzpPaymentData?.email || '',
      userName: user.fullName || rzpPaymentData?.notes?.name || String(user.email || 'Student').split('@')[0],
      itemType: authoritative.itemType,
      itemId: authoritative.itemId,
      itemTitle: authoritative.itemTitle,
      amountInr: verifiedAmountInr,
      currency: 'INR',
      paymentMethod,
      timestamp: new Date().toISOString(),
      status: 'captured',
      verificationHash,
      issuer: 'DevForge Academy of Software Engineering',
    };

    user.paymentReceipts = Array.isArray(user.paymentReceipts) ? user.paymentReceipts : [];
    if (!user.paymentReceipts.some((r: any) => r.paymentId === cleanPaymentId || r.receiptNumber === receiptNumber)) {
      user.paymentReceipts.unshift(receipt);
    }

    serverOrder.fulfilled = true;
    serverOrder.paymentId = cleanPaymentId;

    await Promise.all([
      saveCanonicalUser(env, user, sessionToken),
      env.DEVFORGE_KV.put(`payment:${cleanPaymentId}`, JSON.stringify(receipt)),
      env.DEVFORGE_KV.put(`receipt:${receiptNumber}`, JSON.stringify(receipt)),
      env.DEVFORGE_KV.put(`order:${cleanOrderId}`, JSON.stringify(serverOrder), { expirationTtl: 60 * 60 * 24 }),
    ]);

    return JSON_RESPONSE(
      {
        success: true,
        user,
        purchasedCourses: user.purchasedCourses,
        purchasedProjects: user.purchasedProjects,
        receipt,
        message: 'Payment verified and access granted successfully!',
      },
      200,
      request
    );
  } catch (err: any) {
    return JSON_RESPONSE(
      { success: false, error: err?.message || 'Payment verification failure' },
      500,
      context?.request
    );
  }
};

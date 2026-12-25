import { PaymentReceipt } from '../types/auth';

const A4_WIDTH = 595.28;
const A4_HEIGHT = 841.89;
const MARGIN_X = 42;
const CONTENT_WIDTH = A4_WIDTH - MARGIN_X * 2; // 511.28 pt

function sanitizePdfText(raw: any): string {
  // Type1 Standard Helvetica uses WinAnsiEncoding; replace non-WinAnsi chars cleanly
  return String(raw ?? '')
    .replace(/₹/g, 'INR ')
    .replace(/•/g, '-')
    .replace(/–|—/g, '-')
    .replace(/’|‘/g, "'")
    .replace(/“|”/g, '"')
    .replace(/→/g, '->')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function pdfEscape(raw: string): string {
  return sanitizePdfText(raw)
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function wrapText(text: string, maxChars: number): string[] {
  const clean = sanitizePdfText(text);
  if (!clean) return [''];
  const words = clean.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    if (word.length > maxChars) {
      if (current) {
        lines.push(current);
        current = '';
      }
      for (let i = 0; i < word.length; i += maxChars) {
        lines.push(word.slice(i, i + maxChars));
      }
      continue;
    }
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxChars) {
      current = candidate;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export function formatReceiptIstDate(receipt: PaymentReceipt): string {
  if (receipt.issuedAtIst && receipt.issuedAtIst.trim()) {
    return receipt.issuedAtIst.trim();
  }
  const d = receipt.timestamp ? new Date(receipt.timestamp) : new Date();
  if (isNaN(d.getTime())) return 'IST timestamp unavailable';
  return (
    new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    }).format(d) + ' IST'
  );
}

export function getReceiptPdfFilename(receipt: PaymentReceipt): string {
  const raw = String(receipt.receiptNumber || receipt.paymentId || 'Receipt')
    .replace(/[^A-Za-z0-9_-]/g, '-')
    .replace(/-+/g, '-');
  return raw.startsWith('DevForge-Receipt-') ? `${raw}.pdf` : `DevForge-Receipt-${raw}.pdf`;
}

export function buildReceiptPdfBytes(receipt: PaymentReceipt): Uint8Array {
  const ops: string[] = [];

  const setFillRgb = (r: number, g: number, b: number) => ops.push(`${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)} rg`);
  const setStrokeRgb = (r: number, g: number, b: number) => ops.push(`${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)} RG`);
  const drawRectFill = (x: number, y: number, w: number, h: number) => ops.push(`${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re f`);
  const drawRectStroke = (x: number, y: number, w: number, h: number, lw = 0.75) => {
    ops.push(`${lw.toFixed(2)} w`);
    ops.push(`${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re S`);
  };
  const drawLine = (x1: number, y1: number, x2: number, y2: number, lw = 0.75) => {
    ops.push(`${lw.toFixed(2)} w ${x1.toFixed(2)} ${y1.toFixed(2)} m ${x2.toFixed(2)} ${y2.toFixed(2)} l S`);
  };
  const drawText = (
    text: string,
    x: number,
    y: number,
    size = 10,
    font: 'F1' | 'F2' = 'F1',
    rgb: [number, number, number] = [0.06, 0.09, 0.16]
  ) => {
    setFillRgb(rgb[0], rgb[1], rgb[2]);
    ops.push(`BT /${font} ${size.toFixed(1)} Tf ${x.toFixed(2)} ${y.toFixed(2)} Td (${pdfEscape(text)}) Tj ET`);
  };
  const drawTextRight = (
    text: string,
    rightX: number,
    y: number,
    size = 10,
    font: 'F1' | 'F2' = 'F1',
    rgb: [number, number, number] = [0.06, 0.09, 0.16]
  ) => {
    const clean = sanitizePdfText(text);
    // Conservative average glyph width for Helvetica (~0.52 * size; bold ~0.55 * size)
    const approxWidth = clean.length * size * (font === 'F2' ? 0.55 : 0.51);
    drawText(clean, Math.max(MARGIN_X, rightX - approxWidth), y, size, font, rgb);
  };

  // White page background
  setFillRgb(1, 1, 1);
  drawRectFill(0, 0, A4_WIDTH, A4_HEIGHT);

  // Top Header Dark Slate Banner
  const bannerHeight = 86;
  const bannerY = A4_HEIGHT - 36 - bannerHeight; // y=719.89
  setFillRgb(0.06, 0.09, 0.18);
  drawRectFill(MARGIN_X, bannerY, CONTENT_WIDTH, bannerHeight);

  // Brand + Document Title inside Header
  drawText('DevForge Learning Studio', MARGIN_X + 18, bannerY + 54, 17, 'F2', [1, 1, 1]);
  drawText('Payment Receipt  (Not a GST Tax Invoice)', MARGIN_X + 18, bannerY + 34, 10.5, 'F1', [0.78, 0.84, 0.96]);
  drawText('Support: support.privatetoolbox@gmail.com', MARGIN_X + 18, bannerY + 17, 9, 'F1', [0.64, 0.72, 0.86]);

  const statusText =
    receipt.status === 'refunded'
      ? 'REFUNDED'
      : receipt.status === 'refund_pending'
      ? 'REFUND PENDING'
      : 'PAID & VERIFIED';
  const statusRgb: [number, number, number] =
    receipt.status === 'refunded'
      ? [0.98, 0.45, 0.52]
      : receipt.status === 'refund_pending'
      ? [0.98, 0.75, 0.14]
      : [0.20, 0.83, 0.60];

  const rightColX = MARGIN_X + CONTENT_WIDTH - 16;
  const receiptNo = receipt.receiptNumber || receipt.paymentId || 'N/A';
  const istTime = formatReceiptIstDate(receipt);

  drawTextRight(statusText, rightColX, bannerY + 57, 10, 'F2', statusRgb);
  drawTextRight(`Receipt #: ${receiptNo}`, rightColX, bannerY + 37, 10.5, 'F2', [1, 1, 1]);
  drawTextRight(`Date: ${istTime}`, rightColX, bannerY + 19, 8.5, 'F1', [0.78, 0.84, 0.96]);

  // Two-column Buyer & Payment Details Box
  const infoBoxHeight = 114;
  const infoBoxY = bannerY - 18 - infoBoxHeight;
  setFillRgb(0.97, 0.98, 0.99);
  drawRectFill(MARGIN_X, infoBoxY, CONTENT_WIDTH, infoBoxHeight);
  setStrokeRgb(0.80, 0.84, 0.89);
  drawRectStroke(MARGIN_X, infoBoxY, CONTENT_WIDTH, infoBoxHeight, 0.8);
  drawLine(MARGIN_X + CONTENT_WIDTH / 2, infoBoxY + 10, MARGIN_X + CONTENT_WIDTH / 2, infoBoxY + infoBoxHeight - 10, 0.6);

  const leftPadX = MARGIN_X + 14;
  const midPadX = MARGIN_X + CONTENT_WIDTH / 2 + 14;

  drawText('BUYER DETAILS', leftPadX, infoBoxY + infoBoxHeight - 20, 8.5, 'F2', [0.39, 0.45, 0.55]);
  drawText(receipt.userName || 'DevForge Learner', leftPadX, infoBoxY + infoBoxHeight - 38, 11, 'F2', [0.06, 0.09, 0.16]);
  drawText(`Email: ${receipt.userEmail || 'N/A'}`, leftPadX, infoBoxY + infoBoxHeight - 55, 9.5, 'F1', [0.20, 0.25, 0.33]);
  if (receipt.userId) {
    drawText(`Account ID: ${receipt.userId}`, leftPadX, infoBoxY + infoBoxHeight - 71, 8.5, 'F1', [0.39, 0.45, 0.55]);
  }
  drawText(`Payment Status: ${statusText}`, leftPadX, infoBoxY + infoBoxHeight - 88, 9, 'F2', [0.06, 0.46, 0.32]);

  drawText('PAYMENT REFERENCE', midPadX, infoBoxY + infoBoxHeight - 20, 8.5, 'F2', [0.39, 0.45, 0.55]);
  drawText('Gateway: Razorpay', midPadX, infoBoxY + infoBoxHeight - 38, 9.5, 'F2', [0.06, 0.09, 0.16]);
  drawText(`Payment ID: ${receipt.paymentId || 'N/A'}`, midPadX, infoBoxY + infoBoxHeight - 55, 9, 'F1', [0.20, 0.25, 0.33]);
  drawText(`Order ID: ${receipt.orderId || receipt.internalOrderId || 'N/A'}`, midPadX, infoBoxY + infoBoxHeight - 71, 9, 'F1', [0.20, 0.25, 0.33]);
  drawText(`Method: ${receipt.paymentMethod || 'ONLINE'}`, midPadX, infoBoxY + infoBoxHeight - 88, 9, 'F1', [0.20, 0.25, 0.33]);

  // Itemized Line-Item Table
  const selectedCourses =
    Array.isArray(receipt.selectedCourses) && receipt.selectedCourses.length > 0
      ? `Selected Courses: ${receipt.selectedCourses.join(', ')}`
      : `Scope: ${receipt.itemId || receipt.itemType}`;

  const titleLines = wrapText(receipt.itemTitle || 'DevForge Purchase', 44);
  const scopeLines = wrapText(selectedCourses, 52);
  const itemRowHeight = Math.max(70, 38 + titleLines.length * 14 + scopeLines.length * 12);

  const theadHeight = 28;
  const theadY = infoBoxY - 22 - theadHeight;
  setFillRgb(0.94, 0.96, 0.98);
  drawRectFill(MARGIN_X, theadY, CONTENT_WIDTH, theadHeight);
  setStrokeRgb(0.80, 0.84, 0.89);
  drawRectStroke(MARGIN_X, theadY, CONTENT_WIDTH, theadHeight, 0.8);

  const colQtyX = MARGIN_X + 345;
  const colRightX = MARGIN_X + CONTENT_WIDTH - 14;
  drawText('PRODUCT & COURSE ACCESS', MARGIN_X + 14, theadY + 10, 8.5, 'F2', [0.28, 0.33, 0.41]);
  drawText('QTY', colQtyX, theadY + 10, 8.5, 'F2', [0.28, 0.33, 0.41]);
  drawTextRight('AMOUNT PAID (INR)', colRightX, theadY + 10, 8.5, 'F2', [0.28, 0.33, 0.41]);

  const itemRowY = theadY - itemRowHeight;
  setFillRgb(1, 1, 1);
  drawRectFill(MARGIN_X, itemRowY, CONTENT_WIDTH, itemRowHeight);
  setStrokeRgb(0.80, 0.84, 0.89);
  drawRectStroke(MARGIN_X, itemRowY, CONTENT_WIDTH, itemRowHeight, 0.8);

  let textCursorY = theadY - 19;
  for (const line of titleLines) {
    drawText(line, MARGIN_X + 14, textCursorY, 10.5, 'F2', [0.06, 0.09, 0.16]);
    textCursorY -= 14;
  }
  for (const line of scopeLines) {
    drawText(line, MARGIN_X + 14, textCursorY, 9, 'F1', [0.32, 0.38, 0.48]);
    textCursorY -= 12;
  }
  drawText(`Plan Code: ${receipt.productCode || receipt.itemType || 'course'}`, MARGIN_X + 14, itemRowY + 10, 8.5, 'F1', [0.39, 0.45, 0.55]);

  drawText('1', colQtyX + 4, theadY - 22, 10, 'F1', [0.06, 0.09, 0.16]);
  drawTextRight(`INR ${Number(receipt.amountInr || 0).toFixed(2)}`, colRightX, theadY - 22, 10.5, 'F2', [0.06, 0.09, 0.16]);

  // Document Notice Row
  const noteRowH = 26;
  const noteRowY = itemRowY - noteRowH;
  setFillRgb(0.98, 0.99, 1.0);
  drawRectFill(MARGIN_X, noteRowY, CONTENT_WIDTH, noteRowH);
  setStrokeRgb(0.80, 0.84, 0.89);
  drawRectStroke(MARGIN_X, noteRowY, CONTENT_WIDTH, noteRowH, 0.8);
  drawText('Document Type:', MARGIN_X + 14, noteRowY + 9, 9, 'F1', [0.35, 0.41, 0.51]);
  drawTextRight('Payment Receipt (Not a GST Tax Invoice)', colRightX, noteRowY + 9, 9, 'F2', [0.20, 0.25, 0.33]);

  // Total Paid Row
  const totalRowH = 34;
  const totalRowY = noteRowY - totalRowH;
  setFillRgb(0.93, 0.95, 0.99);
  drawRectFill(MARGIN_X, totalRowY, CONTENT_WIDTH, totalRowH);
  setStrokeRgb(0.68, 0.74, 0.86);
  drawRectStroke(MARGIN_X, totalRowY, CONTENT_WIDTH, totalRowH, 0.9);
  drawText('Total Amount Paid', MARGIN_X + 14, totalRowY + 12, 11, 'F2', [0.06, 0.09, 0.16]);
  drawTextRight(`INR ${Number(receipt.amountInr || 0).toFixed(2)}`, colRightX, totalRowY + 12, 12, 'F2', [0.02, 0.47, 0.32]);

  // Policy, Verification Seal & Support Box
  const policyLines = wrapText(
    'Refund Policy: Eligible within 7 days of purchase if less than 20% of purchased content is completed. Submit requests in My Purchases or email support.privatetoolbox@gmail.com with your Receipt #.',
    88
  );
  const sealLines = wrapText(`Verification Hash: ${receipt.verificationHash || 'N/A'}`, 88);
  const footerBoxH = 44 + policyLines.length * 13 + sealLines.length * 12;
  const footerBoxY = totalRowY - 22 - footerBoxH;

  setFillRgb(0.98, 0.98, 0.99);
  drawRectFill(MARGIN_X, footerBoxY, CONTENT_WIDTH, footerBoxH);
  setStrokeRgb(0.84, 0.87, 0.92);
  drawRectStroke(MARGIN_X, footerBoxY, CONTENT_WIDTH, footerBoxH, 0.75);

  let fy = footerBoxY + footerBoxH - 18;
  drawText('REFUND POLICY & RECEIPT VERIFICATION', MARGIN_X + 14, fy, 8.5, 'F2', [0.39, 0.45, 0.55]);
  fy -= 16;
  for (const l of policyLines) {
    drawText(l, MARGIN_X + 14, fy, 9, 'F1', [0.22, 0.27, 0.35]);
    fy -= 13;
  }
  fy -= 4;
  for (const l of sealLines) {
    drawText(l, MARGIN_X + 14, fy, 8.5, 'F1', [0.39, 0.45, 0.55]);
    fy -= 12;
  }

  // Bottom A4 Page Footer
  drawLine(MARGIN_X, 62, MARGIN_X + CONTENT_WIDTH, 62, 0.5);
  drawText('DevForge Learning Studio  -  Payment Receipt (Not a GST Tax Invoice)', MARGIN_X, 46, 8.5, 'F1', [0.45, 0.50, 0.58]);
  drawTextRight('Page 1 of 1', colRightX, 46, 8.5, 'F1', [0.45, 0.50, 0.58]);

  const contentStream = ops.join('\n');
  const enc = new TextEncoder();
  const streamByteLen = enc.encode(contentStream).length;

  const objects: string[] = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${A4_WIDTH} ${A4_HEIGHT}] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n`,
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>\nendobj\n',
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>\nendobj\n',
    `6 0 obj\n<< /Length ${streamByteLen} >>\nstream\n${contentStream}\nendstream\nendobj\n`,
  ];

  const chunks: Uint8Array[] = [];
  let byteOffset = 0;
  const pushStr = (s: string) => {
    const b = enc.encode(s);
    chunks.push(b);
    byteOffset += b.length;
  };

  pushStr('%PDF-1.4\n%\xFF\xFF\xFF\xFF\n');

  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(byteOffset);
    pushStr(obj);
  }

  const xrefOffset = byteOffset;
  pushStr(`xref\n0 ${objects.length + 1}\n`);
  pushStr('0000000000 65535 f \n');
  for (let i = 1; i <= objects.length; i++) {
    pushStr(`${String(offsets[i]).padStart(10, '0')} 00000 n \n`);
  }
  pushStr(
    `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`
  );

  const totalLen = chunks.reduce((sum, c) => sum + c.length, 0);
  const out = new Uint8Array(totalLen);
  let pos = 0;
  for (const c of chunks) {
    out.set(c, pos);
    pos += c.length;
  }
  return out;
}

export function downloadReceiptPdf(receipt: PaymentReceipt): string {
  const bytes = buildReceiptPdfBytes(receipt);
  const filename = getReceiptPdfFilename(receipt);
  const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
  const blob = new Blob([buffer], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2500);
  return filename;
}

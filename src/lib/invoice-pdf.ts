import fs from "fs";
import path from "path";
import sharp from "sharp";
import type { Invoice, SiteContent } from "./types";
import { INITIAL_SITE_CONTENT } from "./seed-data";

/**
 * Zero-dependency, lightning-fast A4 PDF 1.4 Branded Invoice Generator for Hands Holding.
 * Embeds the real extracted Hands Holding JPEG logo, crimson & obsidian header bars,
 * bold payment status stamp (PAID / PAYMENT PENDING / PENDING VERIFICATION / PARTIAL),
 * itemized product table with Item Codes, discount, delivery charge, net total & bank details.
 */

const PAGE_W = 595.28; // A4 width in pt
const PAGE_H = 841.89; // A4 height in pt
const MARGIN = 40;

interface PdfLogoData {
  jpegBytes: Buffer;
  width: number;
  height: number;
}

let cachedLogo: PdfLogoData | null = null;

async function getBrandLogoJpeg(): Promise<PdfLogoData | null> {
  if (cachedLogo) return cachedLogo;
  try {
    const logoPath = path.join(
      process.cwd(),
      "public",
      "images",
      "brand",
      "hands-holding-logo-invoice.png"
    );
    if (!fs.existsSync(logoPath)) return null;
    const { data, info } = await sharp(logoPath)
      .flatten({ background: { r: 255, g: 255, b: 255 } })
      .resize({ width: 420, withoutEnlargement: true })
      .jpeg({ quality: 92, chromaSubsampling: "4:4:4" })
      .toBuffer({ resolveWithObject: true });

    cachedLogo = {
      jpegBytes: data,
      width: info.width,
      height: info.height,
    };
    return cachedLogo;
  } catch {
    return null;
  }
}

function pdfEsc(input: string): string {
  // Replace non-WinAnsi / Unicode punctuation safely for built-in Helvetica fonts
  const clean = (input || "")
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2022/g, "-")
    .replace(/\u00D7/g, "x")
    .replace(/\u00B0/g, " deg")
    .replace(/[^\x20-\x7E]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return clean.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

function fmtMoney(n: number): string {
  return `Rs. ${Math.round(n || 0).toLocaleString("en-US")}`;
}

function wrapText(text: string, maxChars: number): string[] {
  const clean = (text || "").replace(/\s+/g, " ").trim();
  if (!clean) return [];
  const words = clean.split(" ");
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    if ((cur + " " + w).trim().length <= maxChars) {
      cur = (cur + " " + w).trim();
    } else {
      if (cur) lines.push(cur);
      cur = w.length > maxChars ? w.slice(0, maxChars - 1) + "-" : w;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

function formatDateLong(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(new Date(iso));
  } catch {
    return iso.slice(0, 10);
  }
}

export async function generateInvoicePdfBuffer(
  invoice: Invoice,
  site?: Partial<SiteContent>
): Promise<Buffer> {
  const bank = site?.bankDetails || INITIAL_SITE_CONTENT.bankDetails;
  const storeAddress = site?.address || INITIAL_SITE_CONTENT.address;
  const storeEmail = site?.email || INITIAL_SITE_CONTENT.email;
  const orderPhone = site?.altMobile || "072 202 2402";
  const landline = site?.secondaryPhone || "031 22 85288";
  const logo = await getBrandLogoJpeg();

  // Helper to build a single PDF page content stream
  const ops: string[] = [];
  const setFill = (r: number, g: number, b: number) =>
    ops.push(`${(r / 255).toFixed(3)} ${(g / 255).toFixed(3)} ${(b / 255).toFixed(3)} rg`);
  const setStroke = (r: number, g: number, b: number) =>
    ops.push(`${(r / 255).toFixed(3)} ${(g / 255).toFixed(3)} ${(b / 255).toFixed(3)} RG`);
  const rectFill = (x: number, yFromTop: number, w: number, h: number) => {
    const y = PAGE_H - yFromTop - h;
    ops.push(`${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re f`);
  };
  const rectStroke = (x: number, yFromTop: number, w: number, h: number, lw = 0.75) => {
    const y = PAGE_H - yFromTop - h;
    ops.push(`${lw.toFixed(2)} w ${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re S`);
  };
  const line = (x1: number, y1Top: number, x2: number, y2Top: number, lw = 0.6) => {
    ops.push(
      `${lw.toFixed(2)} w ${x1.toFixed(2)} ${(PAGE_H - y1Top).toFixed(2)} m ${x2.toFixed(2)} ${(
        PAGE_H - y2Top
      ).toFixed(2)} l S`
    );
  };
  const textLeft = (
    str: string,
    x: number,
    yTop: number,
    size = 10,
    font: "F1" | "F2" | "F3" = "F1"
  ) => {
    const y = PAGE_H - yTop;
    ops.push(`BT /${font} ${size} Tf 1 0 0 1 ${x.toFixed(2)} ${y.toFixed(2)} Tm (${pdfEsc(str)}) Tj ET`);
  };
  // Approximate right-aligned text width for Helvetica / Helvetica-Bold
  const approxWidth = (str: string, size: number, bold: boolean) => {
    const factor = bold ? 0.54 : 0.5;
    return pdfEsc(str).length * size * factor;
  };
  const textRight = (
    str: string,
    rightX: number,
    yTop: number,
    size = 10,
    font: "F1" | "F2" | "F3" = "F1"
  ) => {
    const w = approxWidth(str, size, font === "F2");
    textLeft(str, rightX - w, yTop, size, font);
  };

  // ==================== 1. TOP CRIMSON ACCENT BAR ====================
  setFill(212, 24, 31);
  rectFill(0, 0, PAGE_W, 8);

  // ==================== 2. HEADER: LOGO + INVOICE TITLE + STAMP ====================
  if (logo) {
    const drawW = 175;
    const drawH = (logo.height / logo.width) * drawW;
    const imgY = PAGE_H - 28 - drawH;
    ops.push(`q ${drawW.toFixed(2)} 0 0 ${drawH.toFixed(2)} ${MARGIN} ${imgY.toFixed(2)} cm /Im1 Do Q`);
  } else {
    setFill(13, 17, 23);
    textLeft("HANDS HOLDING", MARGIN, 52, 20, "F2");
    setFill(212, 24, 31);
    textLeft("YOUR SAFETY OUR PRIORITY", MARGIN, 66, 8.5, "F2");
  }

  // Store contact details under logo
  setFill(71, 85, 105);
  textLeft(storeAddress, MARGIN, 92, 8.2, "F1");
  textLeft(`Orders & WhatsApp: ${orderPhone}  |  Landline: ${landline}  |  ${storeEmail}`, MARGIN, 104, 8.2, "F1");

  // Right side: INVOICE Title + Metadata
  setFill(13, 17, 23);
  textRight("TAX / SALES INVOICE", PAGE_W - MARGIN, 46, 17, "F2");
  setFill(100, 116, 139);
  textRight(`Invoice #: ${invoice.invoiceNumber}`, PAGE_W - MARGIN, 62, 9.5, "F2");
  if (invoice.orderNumber) {
    textRight(`Order Ref: ${invoice.orderNumber}`, PAGE_W - MARGIN, 75, 8.5, "F1");
  }
  textRight(`Date Issued: ${formatDateLong(invoice.createdAt)}`, PAGE_W - MARGIN, invoice.orderNumber ? 88 : 75, 8.5, "F1");

  // Bold Payment Status Stamp Pill
  const statusConfig =
    invoice.paymentStatus === "paid"
      ? { label: "PAID", bg: [22, 163, 74] as const, border: [21, 128, 61] as const }
      : invoice.paymentStatus === "slip_uploaded"
      ? { label: "PENDING VERIFICATION", bg: [217, 119, 6] as const, border: [180, 83, 9] as const }
      : invoice.paymentStatus === "partial"
      ? { label: "PARTIALLY PAID", bg: [37, 99, 235] as const, border: [29, 78, 216] as const }
      : { label: "PAYMENT PENDING", bg: [212, 24, 31] as const, border: [185, 28, 28] as const };

  const badgeW = invoice.paymentStatus === "paid" ? 72 : 148;
  const badgeX = PAGE_W - MARGIN - badgeW;
  const badgeY = 96;
  setFill(statusConfig.bg[0], statusConfig.bg[1], statusConfig.bg[2]);
  rectFill(badgeX, badgeY, badgeW, 20);
  setStroke(statusConfig.border[0], statusConfig.border[1], statusConfig.border[2]);
  rectStroke(badgeX, badgeY, badgeW, 20, 0.8);
  setFill(255, 255, 255);
  const labelW = approxWidth(statusConfig.label, 8.5, true);
  textLeft(statusConfig.label, badgeX + (badgeW - labelW) / 2, badgeY + 13.5, 8.5, "F2");

  // Divider line
  setStroke(226, 232, 240);
  line(MARGIN, 126, PAGE_W - MARGIN, 126, 1);

  // ==================== 3. BILL TO & FULFILLMENT BOXES ====================
  const boxY = 138;
  const boxH = 82;
  const colGap = 14;
  const colW = (PAGE_W - MARGIN * 2 - colGap) / 2;

  // Left box: Bill To
  setFill(248, 250, 252);
  rectFill(MARGIN, boxY, colW, boxH);
  setStroke(226, 232, 240);
  rectStroke(MARGIN, boxY, colW, boxH, 0.7);

  setFill(212, 24, 31);
  textLeft("BILL TO / CUSTOMER", MARGIN + 12, boxY + 16, 7.8, "F2");
  setFill(15, 23, 42);
  textLeft(invoice.customerName || "Valued Customer", MARGIN + 12, boxY + 32, 10.5, "F2");
  setFill(51, 65, 85);
  textLeft(`Mobile: ${invoice.customerPhone}`, MARGIN + 12, boxY + 46, 8.8, "F1");
  const addrLines = wrapText(
    `${invoice.customerAddress || ""}${invoice.district ? ` (${invoice.district})` : ""}`,
    42
  ).slice(0, 2);
  addrLines.forEach((ln, i) => {
    textLeft(ln, MARGIN + 12, boxY + 59 + i * 11.5, 8.3, "F1");
  });

  // Right box: Delivery & Payment Details
  const rightBoxX = MARGIN + colW + colGap;
  setFill(248, 250, 252);
  rectFill(rightBoxX, boxY, colW, boxH);
  setStroke(226, 232, 240);
  rectStroke(rightBoxX, boxY, colW, boxH, 0.7);

  setFill(212, 24, 31);
  textLeft("DELIVERY & PAYMENT INFO", rightBoxX + 12, boxY + 16, 7.8, "F2");
  setFill(15, 23, 42);
  const methodLabel =
    invoice.deliveryMethod === "pickup"
      ? "Negombo Showroom Pickup (Free)"
      : `Courier Delivery - ${invoice.district}`;
  textLeft(methodLabel, rightBoxX + 12, boxY + 32, 9.2, "F2");

  const payLabel =
    invoice.paymentMethod === "BANK_TRANSFER"
      ? "Online Bank / Mobile Transfer"
      : invoice.paymentMethod === "COD"
      ? "Cash on Delivery (Negombo Area)"
      : invoice.paymentMethod;
  setFill(51, 65, 85);
  textLeft(`Payment Method: ${payLabel}`, rightBoxX + 12, boxY + 46, 8.6, "F1");
  textLeft(`Payment Status: ${statusConfig.label}`, rightBoxX + 12, boxY + 59, 8.6, "F2");
  if (invoice.paymentReceiptUrl) {
    setFill(21, 128, 61);
    textLeft("Payment Receipt: Attached in System", rightBoxX + 12, boxY + 72, 8.2, "F2");
  } else if (invoice.customerEmail) {
    textLeft(`Email: ${invoice.customerEmail}`, rightBoxX + 12, boxY + 72, 8.2, "F1");
  }

  // ==================== 4. ITEMIZED PRODUCTS TABLE ====================
  let cursorY = 238;
  const tableW = PAGE_W - MARGIN * 2;
  const colX = {
    idx: MARGIN + 8,
    code: MARGIN + 30,
    desc: MARGIN + 92,
    qty: PAGE_W - MARGIN - 155,
    unit: PAGE_W - MARGIN - 80,
    total: PAGE_W - MARGIN - 8,
  };

  // Header bar
  setFill(13, 17, 23);
  rectFill(MARGIN, cursorY, tableW, 24);
  setFill(255, 255, 255);
  textLeft("#", colX.idx, cursorY + 15.5, 8.2, "F2");
  textLeft("ITEM CODE", colX.code, cursorY + 15.5, 8.2, "F2");
  textLeft("PRODUCT / DESCRIPTION", colX.desc, cursorY + 15.5, 8.2, "F2");
  textRight("QTY", colX.qty, cursorY + 15.5, 8.2, "F2");
  textRight("UNIT PRICE", colX.unit, cursorY + 15.5, 8.2, "F2");
  textRight("TOTAL", colX.total, cursorY + 15.5, 8.2, "F2");

  cursorY += 24;

  // Render rows (cap gracefully so summary always fits neatly on A4)
  const itemsToRender = invoice.items.slice(0, 18);
  itemsToRender.forEach((item, index) => {
    const nameLines = wrapText(item.name, 40).slice(0, 2);
    const hasPriceOverride = Boolean(
      item.originalPriceLKR && item.originalPriceLKR > 0 && item.originalPriceLKR !== item.unitPriceLKR
    );
    const rowH = nameLines.length > 1 || hasPriceOverride ? 32 : 22;

    if (index % 2 === 1) {
      setFill(248, 250, 252);
      rectFill(MARGIN, cursorY, tableW, rowH);
    }

    setFill(100, 116, 139);
    textLeft(String(index + 1), colX.idx, cursorY + 14.5, 8.5, "F1");

    // Highlight Item Code in crisp crimson bold for rapid admin/customer lookup
    setFill(185, 28, 28);
    textLeft(item.itemCode || item.sku || "-", colX.code, cursorY + 14.5, 8.4, "F2");

    setFill(15, 23, 42);
    nameLines.forEach((ln, li) => {
      textLeft(ln, colX.desc, cursorY + 14 + li * 11, 8.5, li === 0 ? "F2" : "F1");
    });

    setFill(15, 23, 42);
    textRight(String(item.quantity), colX.qty, cursorY + 14.5, 8.6, "F1");

    if (hasPriceOverride && item.originalPriceLKR) {
      // Draw actual price struck-through in slate + approved new price in bold crimson
      const origStr = fmtMoney(item.originalPriceLKR);
      const origW = approxWidth(origStr, 7.6, false);
      setFill(148, 163, 184);
      textRight(origStr, colX.unit, cursorY + 12.5, 7.6, "F1");
      setStroke(185, 28, 28);
      line(colX.unit - origW - 1, cursorY + 9.8, colX.unit + 1, cursorY + 9.8, 0.75);

      setFill(185, 28, 28);
      textRight(fmtMoney(item.unitPriceLKR), colX.unit, cursorY + 24.5, 8.7, "F2");
    } else {
      setFill(15, 23, 42);
      textRight(fmtMoney(item.unitPriceLKR), colX.unit, cursorY + 14.5, 8.5, "F1");
    }

    setFill(15, 23, 42);
    textRight(fmtMoney(item.totalLKR), colX.total, cursorY + 14.5, 8.7, "F2");

    setStroke(226, 232, 240);
    line(MARGIN, cursorY + rowH, PAGE_W - MARGIN, cursorY + rowH, 0.5);
    cursorY += rowH;
  });

  if (invoice.items.length > itemsToRender.length) {
    setFill(100, 116, 139);
    textLeft(
      `+ ${invoice.items.length - itemsToRender.length} additional item(s) included in total.`,
      MARGIN + 8,
      cursorY + 15,
      8.2,
      "F1"
    );
    cursorY += 22;
  }

  // ==================== 5. SUMMARY TOTALS + BANK TRANSFER DETAILS ====================
  const summaryTop = Math.max(cursorY + 16, 540);
  const sumW = 225;
  const sumX = PAGE_W - MARGIN - sumW;

  // Left: Bank Transfer & Notes Box
  const leftW = sumX - MARGIN - 16;
  setFill(254, 242, 242);
  rectFill(MARGIN, summaryTop, leftW, 84);
  setStroke(254, 202, 202);
  rectStroke(MARGIN, summaryTop, leftW, 84, 0.7);

  setFill(185, 28, 28);
  textLeft("BANK / MOBILE TRANSFER DETAILS", MARGIN + 10, summaryTop + 16, 8, "F2");
  setFill(30, 41, 59);
  textLeft(`Bank: ${bank.bankName} (${bank.branch})`, MARGIN + 10, summaryTop + 31, 8.3, "F1");
  textLeft(`Account Name: ${bank.accountName}`, MARGIN + 10, summaryTop + 44, 8.3, "F1");
  textLeft(`Account No: ${bank.accountNumber}`, MARGIN + 10, summaryTop + 57, 9, "F2");
  setFill(71, 85, 105);
  textLeft(`Send payment slip via Website or WhatsApp ${orderPhone}`, MARGIN + 10, summaryTop + 72, 7.8, "F1");

  if (invoice.notes) {
    setFill(51, 65, 85);
    textLeft("Notes:", MARGIN, summaryTop + 100, 8.2, "F2");
    wrapText(invoice.notes, 48)
      .slice(0, 3)
      .forEach((ln, i) => {
        textLeft(ln, MARGIN, summaryTop + 112 + i * 11, 8, "F1");
      });
  }

  // Right: Totals Table
  let ty = summaryTop + 14;
  setFill(71, 85, 105);
  textLeft("Subtotal", sumX + 10, ty, 9, "F1");
  setFill(15, 23, 42);
  textRight(fmtMoney(invoice.subtotalLKR), PAGE_W - MARGIN - 10, ty, 9, "F2");
  ty += 18;

  if (invoice.discountLKR > 0) {
    const discLabel =
      invoice.discountType === "percent" && invoice.discountValue > 0
        ? `Discount (${invoice.discountValue}%)`
        : "Discount";
    setFill(22, 163, 74);
    textLeft(discLabel, sumX + 10, ty, 9, "F2");
    textRight(`-${fmtMoney(invoice.discountLKR)}`, PAGE_W - MARGIN - 10, ty, 9, "F2");
    ty += 18;
  }

  setFill(71, 85, 105);
  textLeft(
    invoice.deliveryMethod === "pickup" ? "Showroom Pickup" : "Delivery Charge",
    sumX + 10,
    ty,
    9,
    "F1"
  );
  setFill(15, 23, 42);
  textRight(
    invoice.deliveryFeeLKR === 0 ? "Rs. 0" : fmtMoney(invoice.deliveryFeeLKR),
    PAGE_W - MARGIN - 10,
    ty,
    9,
    "F2"
  );
  ty += 12;

  setStroke(203, 213, 225);
  line(sumX, ty, PAGE_W - MARGIN, ty, 0.8);
  ty += 6;

  // Grand Total Crimson/Dark Box
  setFill(13, 17, 23);
  rectFill(sumX, ty, sumW, 30);
  setFill(255, 255, 255);
  textLeft("GRAND TOTAL", sumX + 10, ty + 19, 9.5, "F2");
  textRight(fmtMoney(invoice.totalLKR), PAGE_W - MARGIN - 10, ty + 19.5, 11.5, "F2");

  // ==================== 6. FOOTER ====================
  const footY = PAGE_H - 62;
  setStroke(226, 232, 240);
  line(MARGIN, footY, PAGE_W - MARGIN, footY, 0.8);
  setFill(100, 116, 139);
  textLeft(
    "Thank you for shopping with Hands Holding! Goods sold are tested prior to dispatch. Keep this invoice for warranty claims.",
    MARGIN,
    footY + 15,
    7.8,
    "F1"
  );
  textLeft(
    `Hands Holding (Negombo)  |  Orders WhatsApp: ${orderPhone}  |  AC & Lift Service: 072 204 2204  |  COD available in Negombo area only.`,
    MARGIN,
    footY + 28,
    7.6,
    "F1"
  );

  // Bottom accent strip
  setFill(13, 17, 23);
  rectFill(0, PAGE_H - 10, PAGE_W, 10);

  // ==================== ASSEMBLE VALID PDF 1.4 BINARY ====================
  const contentStream = Buffer.from(ops.join("\n"), "latin1");

  const objects: Buffer[] = [];
  const pushObj = (buf: Buffer | string) => {
    objects.push(typeof buf === "string" ? Buffer.from(buf, "latin1") : buf);
    return objects.length; // 1-based object number
  };

  // Obj 1: Catalog
  pushObj("<< /Type /Catalog /Pages 2 0 R >>");
  // Obj 2: Pages
  pushObj("<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
  // Obj 3: Page (placeholder — filled after font/image/content IDs known)
  pushObj("");
  // Obj 4: Helvetica Regular (F1)
  pushObj("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>");
  // Obj 5: Helvetica Bold (F2)
  pushObj("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>");
  // Obj 6: Courier (F3)
  pushObj("<< /Type /Font /Subtype /Type1 /BaseFont /Courier /Encoding /WinAnsiEncoding >>");
  // Obj 7: Page Content Stream
  const contentObjNum = pushObj(
    Buffer.concat([
      Buffer.from(`<< /Length ${contentStream.length} >>\nstream\n`, "latin1"),
      contentStream,
      Buffer.from("\nendstream", "latin1"),
    ])
  );

  let xObjectStr = "";
  if (logo) {
    const imgObjNum = pushObj(
      Buffer.concat([
        Buffer.from(
          `<< /Type /XObject /Subtype /Image /Width ${logo.width} /Height ${logo.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${logo.jpegBytes.length} >>\nstream\n`,
          "latin1"
        ),
        logo.jpegBytes,
        Buffer.from("\nendstream", "latin1"),
      ])
    );
    xObjectStr = `/XObject << /Im1 ${imgObjNum} 0 R >>`;
  }

  objects[2] = Buffer.from(
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W.toFixed(2)} ${PAGE_H.toFixed(
      2
    )}] /Resources << /Font << /F1 4 0 R /F2 5 0 R /F3 6 0 R >> ${xObjectStr} >> /Contents ${contentObjNum} 0 R >>`,
    "latin1"
  );

  // Write header, objects, xref table & trailer
  const chunks: Buffer[] = [Buffer.from("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n", "binary")];
  const offsets: number[] = [0];
  let bytePos = chunks[0].length;

  objects.forEach((objBuf, idx) => {
    offsets.push(bytePos);
    const header = Buffer.from(`${idx + 1} 0 obj\n`, "latin1");
    const footer = Buffer.from("\nendobj\n", "latin1");
    chunks.push(header, objBuf, footer);
    bytePos += header.length + objBuf.length + footer.length;
  });

  const xrefPos = bytePos;
  const xrefLines = [`xref`, `0 ${objects.length + 1}`, `0000000000 65535 f `];
  for (let i = 1; i <= objects.length; i++) {
    xrefLines.push(`${String(offsets[i]).padStart(10, "0")} 00000 n `);
  }
  const trailer = `${xrefLines.join("\n")}\ntrailer\n<< /Size ${
    objects.length + 1
  } /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`;

  chunks.push(Buffer.from(trailer, "latin1"));
  return Buffer.concat(chunks);
}

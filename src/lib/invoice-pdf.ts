import fs from "fs";
import path from "path";
import sharp from "sharp";
import type { Invoice, SiteContent } from "./types";
import { INITIAL_SITE_CONTENT } from "./seed-data";

/**
 * Zero-dependency, lightning-fast A4 PDF 1.4 Official Letterhead Invoice Generator for Hands Holding.
 * Faithfully matches the official Hands Holding print design:
 *  - Angled crimson & white header ribbon with HOT LINE badge (072 204 2204)
 *  - Real embedded Hands Holding logo + right-aligned electronics & AC specialization tagline
 *  - Billed To + Date (DD.MM.YYYY) + Sales Person + Payment Status badge
 *  - Signature crimson NO column (1..10+ rows) with center ghosted HH hexagonal vector watermark
 *  - Item codes, approved strikethrough price overrides, Subtotal, Discount, Delivery & Crimson GRAND TOTAL bar
 *  - Terms & Conditions with circle-checkmark icons, Bank Transfer details & Authorized Signature line
 *  - Signature two-tone angled obsidian/crimson bottom bar + icon contact footer strip (address, sales email, hotline, www.handsholding.lk)
 */

const PAGE_W = 595.28; // A4 width in pt
const PAGE_H = 841.89; // A4 height in pt
const MARGIN = 28;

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
      .resize({ width: 460, withoutEnlargement: true })
      .jpeg({ quality: 93, chromaSubsampling: "4:4:4" })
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

function formatDateDots(iso: string): string {
  try {
    const d = new Date(iso);
    const dd = String(d.getDate()).padStart(2, "0");
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const yyyy = d.getFullYear();
    return `${dd}.${mm}.${yyyy}`;
  } catch {
    return iso.slice(0, 10);
  }
}

export async function generateInvoicePdfBuffer(
  invoice: Invoice,
  site?: Partial<SiteContent>
): Promise<Buffer> {
  const bank = site?.bankDetails || INITIAL_SITE_CONTENT.bankDetails;
  const invCfg = {
    ...INITIAL_SITE_CONTENT.invoiceConfig,
    ...(site?.invoiceConfig || {}),
  };
  const storeAddress = site?.address || INITIAL_SITE_CONTENT.address;
  const salesEmail = site?.salesEmail || site?.email || INITIAL_SITE_CONTENT.salesEmail;
  const servicePhone = site?.servicePhone || INITIAL_SITE_CONTENT.servicePhone || "072 204 2204";
  const hotline = (site?.secondaryPhone || INITIAL_SITE_CONTENT.secondaryPhone || "031-2285288")
    .replace(/^031\s+22\s+85288$/, "031-2285288");
  const websiteUrl = (site?.websiteUrl || INITIAL_SITE_CONTENT.websiteUrl || "www.handsholding.lk")
    .replace(/^https?:\/\//, "");
  const logo = await getBrandLogoJpeg();

  // Compact address for bottom contact strip so all 4 contact items fit cleanly on one line
  const footerAddress = storeAddress
    .replace(/,\s*Deen Junction/i, "")
    .replace(/,\s*Sri Lanka\.?$/i, ".")
    .replace(/\.+$/, ".");

  const ops: string[] = [];

  const py = (yTop: number) => PAGE_H - yTop;

  const setFill = (r: number, g: number, b: number) =>
    ops.push(`${(r / 255).toFixed(3)} ${(g / 255).toFixed(3)} ${(b / 255).toFixed(3)} rg`);

  const setStroke = (r: number, g: number, b: number) =>
    ops.push(`${(r / 255).toFixed(3)} ${(g / 255).toFixed(3)} ${(b / 255).toFixed(3)} RG`);

  const rectFill = (x: number, yTop: number, w: number, h: number) => {
    const y = PAGE_H - yTop - h;
    ops.push(`${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re f`);
  };

  const rectStroke = (x: number, yTop: number, w: number, h: number, lw = 0.75) => {
    const y = PAGE_H - yTop - h;
    ops.push(
      `${lw.toFixed(2)} w ${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re S`
    );
  };

  const polyFill = (pts: Array<[number, number]>) => {
    if (pts.length < 3) return;
    const cmds = pts.map(
      ([x, y], i) => `${x.toFixed(2)} ${py(y).toFixed(2)} ${i === 0 ? "m" : "l"}`
    );
    ops.push(`${cmds.join(" ")} h f`);
  };

  const line = (x1: number, y1Top: number, x2: number, y2Top: number, lw = 0.75) => {
    ops.push(
      `${lw.toFixed(2)} w ${x1.toFixed(2)} ${py(y1Top).toFixed(2)} m ${x2.toFixed(2)} ${py(
        y2Top
      ).toFixed(2)} l S`
    );
  };

  // Approximate circle via 4 cubic Beziers
  const circle = (cx: number, cyTop: number, r: number, mode: "f" | "S" = "f", lw = 0.8) => {
    const cy = py(cyTop);
    const k = r * 0.5522847498;
    const pre = mode === "S" ? `${lw.toFixed(2)} w ` : "";
    ops.push(
      `${pre}${(cx + r).toFixed(2)} ${cy.toFixed(2)} m ` +
        `${(cx + r).toFixed(2)} ${(cy + k).toFixed(2)} ${(cx + k).toFixed(2)} ${(cy + r).toFixed(2)} ${cx.toFixed(2)} ${(cy + r).toFixed(2)} c ` +
        `${(cx - k).toFixed(2)} ${(cy + r).toFixed(2)} ${(cx - r).toFixed(2)} ${(cy + k).toFixed(2)} ${(cx - r).toFixed(2)} ${cy.toFixed(2)} c ` +
        `${(cx - r).toFixed(2)} ${(cy - k).toFixed(2)} ${(cx - k).toFixed(2)} ${(cy - r).toFixed(2)} ${cx.toFixed(2)} ${(cy - r).toFixed(2)} c ` +
        `${(cx + k).toFixed(2)} ${(cy - r).toFixed(2)} ${(cx + r).toFixed(2)} ${(cy - k).toFixed(2)} ${(cx + r).toFixed(2)} ${cy.toFixed(2)} c ${mode}`
    );
  };

  const approxWidth = (str: string, size: number, bold: boolean) => {
    const factor = bold ? 0.545 : 0.5;
    return pdfEsc(str).length * size * factor;
  };

  const textLeft = (
    str: string,
    x: number,
    yTop: number,
    size = 10,
    font: "F1" | "F2" | "F3" = "F1"
  ) => {
    ops.push(
      `BT /${font} ${size} Tf 1 0 0 1 ${x.toFixed(2)} ${py(yTop).toFixed(2)} Tm (${pdfEsc(
        str
      )}) Tj ET`
    );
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

  const textCenter = (
    str: string,
    centerX: number,
    yTop: number,
    size = 10,
    font: "F1" | "F2" | "F3" = "F1"
  ) => {
    const w = approxWidth(str, size, font === "F2");
    textLeft(str, centerX - w / 2, yTop, size, font);
  };

  // Draws a small crisp circle-checkmark bullet icon matching the sample Terms section
  const drawCheckBullet = (cx: number, cyTop: number) => {
    setStroke(45, 55, 72);
    circle(cx, cyTop, 4.4, "S", 0.85);
    ops.push(
      `0.95 w ${(cx - 2.1).toFixed(2)} ${py(cyTop + 0.1).toFixed(2)} m ` +
        `${(cx - 0.5).toFixed(2)} ${py(cyTop + 1.8).toFixed(2)} l ` +
        `${(cx + 2.4).toFixed(2)} ${py(cyTop - 1.9).toFixed(2)} l S`
    );
  };

  // Draws the giant ghosted Hands Holding isometric hexagonal "HH" watermark in the table center
  const drawGhostedHHWatermark = (cx: number, cy: number, scale: number) => {
    const pt = (nx: number, ny: number): [number, number] => [
      cx + nx * scale,
      cy + ny * scale,
    ];

    // Left H (delicate pastel crimson tint — sits cleanly over light gray table cells)
    setFill(238, 212, 214);
    // Top-left diagonal roof + left outer vertical stem
    polyFill([
      pt(-0.88, -0.48),
      pt(0.02, -0.98),
      pt(0.2, -0.86),
      pt(-0.62, -0.40),
      pt(-0.62, 0.56),
      pt(-0.88, 0.41),
    ]);
    // Left H crossbar
    polyFill([
      pt(-0.65, -0.10),
      pt(-0.14, -0.10),
      pt(-0.14, 0.12),
      pt(-0.65, 0.12),
    ]);
    // Left H inner vertical bar
    polyFill([
      pt(-0.34, -0.52),
      pt(-0.08, -0.66),
      pt(-0.08, 0.72),
      pt(-0.34, 0.86),
    ]);

    // Right H (delicate pastel slate tint — matching the black right H of Hands Holding logo)
    setFill(222, 226, 232);
    // Right H inner vertical bar
    polyFill([
      pt(0.08, -0.68),
      pt(0.34, -0.82),
      pt(0.34, 0.48),
      pt(0.08, 0.62),
    ]);
    // Right H crossbar
    polyFill([
      pt(0.16, -0.12),
      pt(0.68, -0.12),
      pt(0.68, 0.10),
      pt(0.16, 0.10),
    ]);
    // Right H outer vertical stem + bottom-right diagonal base
    polyFill([
      pt(0.62, -0.52),
      pt(0.88, -0.37),
      pt(0.88, 0.48),
      pt(-0.02, 0.98),
      pt(-0.20, 0.86),
      pt(0.62, 0.40),
    ]);
  };

  // ==================== 1. SIGNATURE ANGLED CRIMSON/WHITE TOP HEADER ====================
  // Top crimson rule + bottom crimson frame line (joins cleanly into the slanted crimson ribbon)
  setFill(185, 25, 31);
  rectFill(0, 0, PAGE_W, 4);
  rectFill(0, 38, 384, 3.2);

  // Left document title: e.g. "INVOICE  -  INV-2026-001"
  setFill(30, 41, 59);
  const docTitle = (invCfg.documentTitle || "INVOICE").toUpperCase();
  textLeft(`${docTitle}  -  ${invoice.invoiceNumber}`, MARGIN - 2, 26.5, 16.5, "F2");

  // Right angled crimson ribbon (diagonal cut on left edge, matching sample!)
  setFill(185, 25, 31);
  polyFill([
    [350, 0],
    [PAGE_W, 0],
    [PAGE_W, 48],
    [388, 48],
  ]);

  // Telephone emblem + HOT LINE + Service Phone inside the crimson ribbon
  setFill(140, 16, 22);
  circle(416, 24, 12.5, "f");
  setStroke(255, 255, 255);
  circle(416, 24, 9.5, "S", 1.1);
  // Stylized handset curve inside circle
  ops.push(
    `1.8 w 412.5 ${py(20).toFixed(2)} m 412.5 ${py(25.5).toFixed(2)} 414.5 ${py(28).toFixed(2)} 420 ${py(28).toFixed(2)} c S`
  );
  setFill(255, 255, 255);
  textLeft("HOT", 434, 21.5, 7.2, "F2");
  textLeft("LINE", 434, 30, 7.2, "F2");
  textRight(servicePhone, PAGE_W - 18, 29.5, 15.5, "F2");

  // ==================== 2. BRAND LOGO + TAGLINE ROW ====================
  if (logo) {
    const drawW = 228;
    const drawH = (logo.height / logo.width) * drawW;
    const imgY = PAGE_H - 50 - drawH;
    ops.push(
      `q ${drawW.toFixed(2)} 0 0 ${drawH.toFixed(2)} ${(MARGIN - 4).toFixed(2)} ${imgY.toFixed(
        2
      )} cm /Im1 Do Q`
    );
  } else {
    setFill(15, 23, 42);
    textLeft("HANDS HOLDING", MARGIN, 76, 20, "F2");
    setFill(185, 25, 31);
    textLeft("Your Safety Our Priority", MARGIN, 91, 9.5, "F2");
  }

  // Right-aligned corporate specialization lines (matching sample layout!)
  setFill(24, 28, 36);
  textRight(invCfg.taglineLine1, PAGE_W - MARGIN, 94, 9.2, "F2");
  textRight(invCfg.taglineLine2, PAGE_W - MARGIN, 108, 9.2, "F2");

  // Solid bold dark horizontal divider bar (matching sample)
  setFill(17, 24, 39);
  rectFill(MARGIN, 118, PAGE_W - MARGIN * 2, 2.8);

  // ==================== 3. BILLED TO & METADATA ROW ====================
  // Left: Billed To block
  setFill(71, 85, 105);
  textLeft("Billed To :", MARGIN + 18, 138, 9.5, "F1");
  setFill(15, 23, 42);
  textLeft(invoice.customerName || "Cash Customer", MARGIN + 18, 156, 12.5, "F2");

  setFill(51, 65, 85);
  const custMetaLines: string[] = [];
  if (invoice.customerPhone) custMetaLines.push(`Tel: ${invoice.customerPhone}`);
  const fullCustAddr = [invoice.customerAddress, invoice.district].filter(Boolean).join(", ");
  if (fullCustAddr) {
    custMetaLines.push(...wrapText(fullCustAddr, 48).slice(0, 2));
  }
  custMetaLines.slice(0, 3).forEach((ln, idx) => {
    textLeft(ln, MARGIN + 18, 171 + idx * 12, 8.8, "F1");
  });

  // Right: Date + Sales Person + Order Ref + Payment Status Stamp
  const metaRightX = PAGE_W - MARGIN;
  setFill(30, 41, 59);
  textRight(`DATE : ${formatDateDots(invoice.createdAt)}`, metaRightX, 144, 10, "F2");

  setFill(51, 65, 85);
  const salesLine = invoice.orderNumber
    ? `Order Ref : ${invoice.orderNumber}`
    : `Sales Person : ${invCfg.defaultSalesPerson}`;
  textRight(salesLine, metaRightX, 160, 9.2, "F1");

  if (invoice.orderNumber) {
    textRight(`Sales Person : ${invCfg.defaultSalesPerson}`, metaRightX, 173, 8.8, "F1");
  }

  // Crisp Payment Status Pill right below metadata
  const statusConfig =
    invoice.paymentStatus === "paid"
      ? { label: "PAID", bg: [22, 163, 74] as const }
      : invoice.paymentStatus === "slip_uploaded"
        ? { label: "PENDING VERIFICATION", bg: [217, 119, 6] as const }
        : invoice.paymentStatus === "partial"
          ? { label: "PARTIALLY PAID", bg: [37, 99, 235] as const }
          : { label: "PAYMENT PENDING", bg: [185, 25, 31] as const };

  const badgeW = invoice.paymentStatus === "paid" ? 64 : 136;
  const badgeX = metaRightX - badgeW;
  const badgeY = invoice.orderNumber ? 181 : 172;
  setFill(statusConfig.bg[0], statusConfig.bg[1], statusConfig.bg[2]);
  rectFill(badgeX, badgeY, badgeW, 18);
  setFill(255, 255, 255);
  textCenter(statusConfig.label, badgeX + badgeW / 2, badgeY + 12.2, 8.2, "F2");

  // ==================== 4. SIGNATURE CRIMSON-NO PRODUCT TABLE + WATERMARK ====================
  const tableX = MARGIN;
  const tableW = PAGE_W - MARGIN * 2; // 539.28 pt
  const colW = {
    no: 44,
    desc: 274,
    unit: 50,
    price: 86,
    total: tableW - 44 - 274 - 50 - 86, // 85.28 pt
  };
  const colLeft = {
    no: tableX,
    desc: tableX + colW.no,
    unit: tableX + colW.no + colW.desc,
    price: tableX + colW.no + colW.desc + colW.unit,
    total: tableX + colW.no + colW.desc + colW.unit + colW.price,
  };

  const headerY = 212;
  const headerH = 28;

  // Crimson Table Header Bar
  setFill(185, 25, 31);
  rectFill(tableX, headerY, tableW, headerH);

  // White vertical header dividers
  setStroke(255, 255, 255);
  line(colLeft.desc, headerY, colLeft.desc, headerY + headerH, 1.4);
  line(colLeft.unit, headerY, colLeft.unit, headerY + headerH, 1.4);
  line(colLeft.price, headerY, colLeft.price, headerY + headerH, 1.4);
  line(colLeft.total, headerY, colLeft.total, headerY + headerH, 1.4);

  setFill(255, 255, 255);
  textCenter("NO", colLeft.no + colW.no / 2, headerY + 17.5, 9.5, "F2");
  textLeft("PRODUCT DESCRIPTION", colLeft.desc + 14, headerY + 17.5, 9.5, "F2");
  textCenter("UNIT", colLeft.unit + colW.unit / 2, headerY + 17.5, 9.5, "F2");
  textCenter("UNIT PRICE", colLeft.price + colW.price / 2, headerY + 17.5, 9.5, "F2");
  textCenter("TOTAL", colLeft.total + colW.total / 2, headerY + 17.5, 9.5, "F2");

  // Render minimum 10 rows (just like sample 1..10!) or up to 14 rows for longer invoices
  const maxItems = 14;
  const itemsToRender = invoice.items.slice(0, maxItems);
  const totalRows = Math.max(10, itemsToRender.length);
  const bodyStartY = headerY + headerH + 2;
  const availableTableH = 316;
  const rowH = Math.min(30, availableTableH / totalRows);
  const bodyEndY = bodyStartY + totalRows * rowH;

  // Step 4a: Paint cell backgrounds (Solid Crimson left NO column + Soft Gray data cells)
  for (let r = 0; r < totalRows; r++) {
    const ry = bodyStartY + r * rowH;
    // Left crimson NO cell
    setFill(185, 25, 31);
    rectFill(colLeft.no, ry, colW.no, rowH);

    // Data area soft gray tint (subtle alternating shades matching sample)
    if (r % 2 === 0) {
      setFill(241, 243, 245);
    } else {
      setFill(246, 247, 249);
    }
    rectFill(colLeft.desc, ry, tableW - colW.no, rowH);
  }

  // Step 4b: Paint giant ghosted HH hexagonal watermark in the center of the data grid
  const wmCenterX = colLeft.desc + (tableW - colW.no) / 2 - 8;
  const wmCenterY = bodyStartY + (bodyEndY - bodyStartY) / 2;
  drawGhostedHHWatermark(wmCenterX, wmCenterY, 128);

  // Step 4c: Paint crisp white grid dividers over cells & watermark
  setStroke(255, 255, 255);
  for (let r = 1; r < totalRows; r++) {
    const ry = bodyStartY + r * rowH;
    // Thin white horizontal line across data area (keeps crimson NO column continuous like sample!)
    line(colLeft.desc, ry, tableX + tableW, ry, 1.8);
  }
  line(colLeft.desc, bodyStartY, colLeft.desc, bodyEndY, 2.0);
  line(colLeft.unit, bodyStartY, colLeft.unit, bodyEndY, 1.6);
  line(colLeft.price, bodyStartY, colLeft.price, bodyEndY, 1.6);
  line(colLeft.total, bodyStartY, colLeft.total, bodyEndY, 1.6);

  // Step 4d: Paint Row Numbers (white in crimson column) + Item Texts
  for (let r = 0; r < totalRows; r++) {
    const ry = bodyStartY + r * rowH;
    const midY = ry + rowH / 2 + 3.2;

    // White row number in left crimson column
    setFill(255, 255, 255);
    textCenter(String(r + 1), colLeft.no + colW.no / 2, midY, 9.5, "F1");

    const item = itemsToRender[r];
    if (!item) continue;

    const codeTag = item.itemCode || item.sku;
    const displayLabel = codeTag ? `${item.name}  [#${codeTag}]` : item.name;
    const nameLines = wrapText(displayLabel, 46).slice(0, 2);
    const hasOverride = Boolean(
      item.originalPriceLKR &&
        item.originalPriceLKR > 0 &&
        item.originalPriceLKR !== item.unitPriceLKR
    );

    // Description (1 or 2 crisp lines)
    setFill(20, 26, 38);
    if (nameLines.length === 1) {
      textLeft(nameLines[0], colLeft.desc + 10, midY, 8.8, "F2");
    } else {
      textLeft(nameLines[0], colLeft.desc + 10, ry + rowH * 0.42, 8.4, "F2");
      setFill(71, 85, 105);
      textLeft(nameLines[1], colLeft.desc + 10, ry + rowH * 0.80, 7.8, "F1");
    }

    // Quantity (UNIT)
    setFill(20, 26, 38);
    textCenter(String(item.quantity), colLeft.unit + colW.unit / 2, midY, 9, "F2");

    // Unit Price (with struck-through original price + crimson approved override if applicable)
    if (hasOverride && item.originalPriceLKR) {
      const origStr = fmtMoney(item.originalPriceLKR);
      const origW = approxWidth(origStr, 7.2, false);
      setFill(120, 134, 152);
      textRight(origStr, colLeft.total - 8, ry + rowH * 0.39, 7.2, "F1");
      setStroke(185, 25, 31);
      line(
        colLeft.total - 8 - origW - 1,
        ry + rowH * 0.39 - 2.4,
        colLeft.total - 7,
        ry + rowH * 0.39 - 2.4,
        0.75
      );
      setFill(185, 25, 31);
      textRight(fmtMoney(item.unitPriceLKR), colLeft.total - 8, ry + rowH * 0.81, 8.6, "F2");
    } else {
      setFill(30, 41, 59);
      textRight(fmtMoney(item.unitPriceLKR), colLeft.total - 8, midY, 8.8, "F1");
    }

    // Line Total
    setFill(15, 23, 42);
    textRight(fmtMoney(item.totalLKR), tableX + tableW - 8, midY, 9, "F2");
  }

  if (invoice.items.length > maxItems) {
    setFill(100, 116, 139);
    textLeft(
      `+ ${invoice.items.length - maxItems} additional item(s) included in total below.`,
      colLeft.desc + 8,
      bodyEndY + 11,
      7.8,
      "F1"
    );
  }

  // ==================== 5. SUBTOTAL / GRAND TOTAL (RIGHT) & TERMS (LEFT) ====================
  const lowerTop = Math.max(bodyEndY + 18, 566);

  // Right Totals Stack
  const totX = 354;
  const totW = tableX + tableW - totX; // ~213pt
  let ty = lowerTop + 6;

  setFill(24, 28, 36);
  textLeft("SUBTOTAL :", totX + 4, ty, 10, "F2");
  textRight(fmtMoney(invoice.subtotalLKR), tableX + tableW - 8, ty, 10, "F2");
  ty += 16;

  if (invoice.discountLKR > 0) {
    const discLbl =
      invoice.discountType === "percent" && invoice.discountValue > 0
        ? `DISCOUNT (${invoice.discountValue}%) :`
        : "DISCOUNT :";
    setFill(21, 128, 61);
    textLeft(discLbl, totX + 4, ty, 9.2, "F2");
    textRight(`-${fmtMoney(invoice.discountLKR)}`, tableX + tableW - 8, ty, 9.2, "F2");
    ty += 15;
  }

  if (invoice.deliveryFeeLKR > 0 || invoice.deliveryMethod === "pickup") {
    const delLbl = invoice.deliveryMethod === "pickup" ? "PICKUP :" : "DELIVERY :";
    setFill(51, 65, 85);
    textLeft(delLbl, totX + 4, ty, 9.2, "F2");
    textRight(
      invoice.deliveryFeeLKR === 0 ? "FREE" : fmtMoney(invoice.deliveryFeeLKR),
      tableX + tableW - 8,
      ty,
      9.2,
      "F2"
    );
    ty += 15;
  }

  // Bold Crimson GRAND TOTAL Bar (signature element from sample!)
  const grandY = ty - 5;
  setFill(185, 25, 31);
  rectFill(totX, grandY, totW, 28);
  setFill(255, 255, 255);
  textLeft("GRAND TOTAL", totX + 10, grandY + 18, 11, "F2");
  textRight(fmtMoney(invoice.totalLKR), tableX + tableW - 10, grandY + 18.5, 11.8, "F2");

  // Payment method summary right under Grand Total bar
  const payMethodText =
    invoice.paymentMethod === "BANK_TRANSFER"
      ? "Payment: Online Bank / Mobile Transfer"
      : invoice.paymentMethod === "COD"
        ? "Payment: Cash on Delivery (Negombo)"
        : `Payment: ${invoice.paymentMethod}`;
  setFill(100, 116, 139);
  textRight(payMethodText, tableX + tableW - 2, grandY + 41, 8, "F1");

  // Left: TERMS AND CONDITIONS (with sample circle-checkmark bullets + Bank Details)
  const termsX = MARGIN + 8;
  setFill(24, 28, 36);
  textLeft("TERMS AND CONDITIONS", termsX, lowerTop + 18, 10.5, "F2");

  const bulletLines: string[] = [
    invCfg.termsLine1,
    `Bank Transfer: ${bank.bankName} (${bank.branch}) | A/C: ${bank.accountNumber} - ${bank.accountName}`,
    invoice.notes ? `Note: ${invoice.notes}` : invCfg.termsLine2,
  ];

  let termCursorY = lowerTop + 36;
  bulletLines.forEach((rawLine) => {
    const wrapped = wrapText(rawLine, 56).slice(0, 2);
    drawCheckBullet(termsX + 4, termCursorY - 2.6);
    setFill(51, 65, 85);
    wrapped.forEach((ln, li) => {
      textLeft(ln, termsX + 14, termCursorY + li * 11.5, 8.6, "F1");
    });
    termCursorY += wrapped.length * 11.5 + 8;
  });

  // ==================== 6. THANK YOU SIGN-OFF & AUTHORIZED SIGNATURE ====================
  const sigY = 746;
  setFill(24, 28, 36);
  textLeft(invCfg.footerNote || "Thank you for choosing Hands Holding.", MARGIN + 6, sigY + 4, 9.8, "F2");

  setStroke(24, 28, 36);
  line(418, sigY, 558, sigY, 1.0);
  setFill(30, 41, 59);
  textCenter("Authorized Signature", 488, sigY + 13, 8.8, "F2");

  // ==================== 7. SIGNATURE ANGLED DARK/CRIMSON BOTTOM BAR + CONTACT STRIP ====================
  const barY = 776;
  const barH = 9.5;
  // Long obsidian-navy left bar with diagonal cut
  setFill(17, 24, 39);
  polyFill([
    [MARGIN, barY],
    [474, barY],
    [484, barY + barH],
    [MARGIN, barY + barH],
  ]);
  // Short crimson right bar after crisp diagonal white gap
  setFill(185, 25, 31);
  polyFill([
    [482, barY],
    [PAGE_W - MARGIN, barY],
    [PAGE_W - MARGIN, barY + barH],
    [492, barY + barH],
  ]);

  // Bottom Contact Strip with drawn Crimson Icons matching sample:
  // [Pin] 156/1 Mirigama Road, Negombo.   [Mail] sales@handsholding.lk   [Phone] 031-2285288   [Globe] www.handsholding.lk
  const footTextY = 809;
  const drawPinIcon = (x: number, y: number) => {
    setFill(185, 25, 31);
    circle(x, y - 3.5, 3.6, "f");
    polyFill([
      [x - 3.2, y - 2.2],
      [x + 3.2, y - 2.2],
      [x, y + 3.2],
    ]);
    setFill(255, 255, 255);
    circle(x, y - 3.5, 1.4, "f");
  };
  const drawMailIcon = (x: number, y: number) => {
    setFill(185, 25, 31);
    rectFill(x - 5, y - 6.5, 10, 7.5);
    setStroke(255, 255, 255);
    ops.push(
      `0.85 w ${(x - 4.5).toFixed(2)} ${py(y - 6).toFixed(2)} m ${x.toFixed(2)} ${py(y - 2.2).toFixed(
        2
      )} l ${(x + 4.5).toFixed(2)} ${py(y - 6).toFixed(2)} l S`
    );
  };
  const drawPhoneIcon = (x: number, y: number) => {
    setFill(185, 25, 31);
    circle(x, y - 2.8, 4.8, "f");
    setStroke(255, 255, 255);
    ops.push(
      `1.15 w ${(x - 1.8).toFixed(2)} ${py(y - 5).toFixed(2)} m ${(x - 1.8).toFixed(2)} ${py(
        y - 2.2
      ).toFixed(2)} ${(x - 0.6).toFixed(2)} ${py(y - 0.8).toFixed(2)} ${(x + 2.1).toFixed(2)} ${py(
        y - 0.8
      ).toFixed(2)} c S`
    );
  };
  const drawGlobeIcon = (x: number, y: number) => {
    setStroke(185, 25, 31);
    circle(x, y - 2.8, 4.6, "S", 0.9);
    line(x - 4.6, y - 2.8, x + 4.6, y - 2.8, 0.65);
    line(x, y - 7.4, x, y + 1.8, 0.65);
  };

  const contactItems: Array<{ kind: "pin" | "mail" | "phone" | "globe"; text: string }> = [
    { kind: "pin", text: footerAddress },
    { kind: "mail", text: salesEmail },
    { kind: "phone", text: hotline },
    { kind: "globe", text: websiteUrl },
  ];

  const fontSize = 8.4;
  const itemGap = 15;
  const iconPad = 12;
  const totalFootW =
    contactItems.reduce((sum, it) => sum + iconPad + approxWidth(it.text, fontSize, true), 0) +
    itemGap * (contactItems.length - 1);
  let fx = Math.max(MARGIN, (PAGE_W - totalFootW) / 2);

  contactItems.forEach((it) => {
    const iconX = fx + 4;
    if (it.kind === "pin") drawPinIcon(iconX, footTextY);
    else if (it.kind === "mail") drawMailIcon(iconX, footTextY);
    else if (it.kind === "phone") drawPhoneIcon(iconX, footTextY);
    else drawGlobeIcon(iconX, footTextY);

    setFill(30, 41, 59);
    textLeft(it.text, fx + iconPad, footTextY, fontSize, "F2");
    fx += iconPad + approxWidth(it.text, fontSize, true) + itemGap;
  });

  // ==================== ASSEMBLE VALID PDF 1.4 BINARY ====================
  const contentStream = Buffer.from(ops.join("\n"), "latin1");

  const objects: Buffer[] = [];
  const pushObj = (buf: Buffer | string) => {
    objects.push(typeof buf === "string" ? Buffer.from(buf, "latin1") : buf);
    return objects.length;
  };

  pushObj("<< /Type /Catalog /Pages 2 0 R >>");
  pushObj("<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
  pushObj("");
  pushObj("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>");
  pushObj("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>");
  pushObj("<< /Type /Font /Subtype /Type1 /BaseFont /Courier /Encoding /WinAnsiEncoding >>");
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

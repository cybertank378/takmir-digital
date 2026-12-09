import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { NahdlatulUlamaLogo } from "@/shared-ui/components/Icons";

export interface QrCardPdfPayload {
    readonly mosqueName: string;
    readonly districtName: string;
    readonly ltmnuCode: string;
    readonly isVerified: boolean;
    readonly registrationYear: number;
    readonly qrDataUrl: string;
}

function drawRoundedRect(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    width: number,
    height: number,
    radius: number,
): void {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
}

function wrapCanvasText(
    ctx: CanvasRenderingContext2D,
    text: string,
    maxWidth: number,
): readonly string[] {
    const words = text.trim().split(/\s+/);
    const lines: string[] = [];
    let currentLine = "";

    for (const word of words) {
        const candidate = currentLine ? `${currentLine} ${word}` : word;
        if (ctx.measureText(candidate).width <= maxWidth) {
            currentLine = candidate;
        } else {
            if (currentLine) {
                lines.push(currentLine);
            }
            currentLine = word;
        }
    }

    if (currentLine) {
        lines.push(currentLine);
    }

    return lines.length > 0 ? lines : [text];
}

function buildPdfFromJpeg(
    jpegBytes: Uint8Array<ArrayBuffer>,
    pixelWidth: number,
    pixelHeight: number,
): Blob {
    const encoder = new TextEncoder();
    const pageWidthPt = Math.round(pixelWidth / 2);
    const pageHeightPt = Math.round(pixelHeight / 2);

    const chunks: BlobPart[] = [];
    const offsets: number[] = [0];
    let byteOffset = 0;

    const pushText = (text: string) => {
        const encoded = encoder.encode(text);
        chunks.push(encoded);
        byteOffset += encoded.byteLength;
    };

    const pushBinary = (data: Uint8Array<ArrayBuffer>) => {
        chunks.push(data);
        byteOffset += data.byteLength;
    };

    pushText("%PDF-1.4\n");

    offsets[1] = byteOffset;
    pushText("1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");

    offsets[2] = byteOffset;
    pushText("2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n");

    offsets[3] = byteOffset;
    pushText(
        `3 0 obj\n<< /Type /Page /Parent 2 0 R /Resources << /XObject << /Im0 4 0 R >> >> /MediaBox [0 0 ${pageWidthPt} ${pageHeightPt}] /Contents 5 0 R >>\nendobj\n`,
    );

    offsets[4] = byteOffset;
    pushText(
        `4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${pixelWidth} /Height ${pixelHeight} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.byteLength} >>\nstream\n`,
    );
    pushBinary(jpegBytes);
    pushText("\nendstream\nendobj\n");

    const contentStream = `q ${pageWidthPt} 0 0 ${pageHeightPt} 0 0 cm /Im0 Do Q\n`;
    offsets[5] = byteOffset;
    pushText(
        `5 0 obj\n<< /Length ${contentStream.length} >>\nstream\n${contentStream}endstream\nendobj\n`,
    );

    const xrefOffset = byteOffset;
    pushText("xref\n0 6\n0000000000 65535 f \n");
    for (let i = 1; i <= 5; i += 1) {
        pushText(`${String(offsets[i]).padStart(10, "0")} 00000 n \n`);
    }

    pushText(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`);

    return new Blob(chunks, { type: "application/pdf" });
}

function loadHtmlImage(src: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
        const img = new window.Image();
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error("Gagal memuat gambar."));
        img.src = src;
    });
}

function normalizeWhiteSvg(svgMarkup: string, renderSize: number): string {
    const withXmlns = svgMarkup.includes("xmlns=")
        ? svgMarkup
        : svgMarkup.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"');

    const withDimensions = withXmlns
        .replace(/<svg([^>]*?)\swidth="[^"]*"/i, "<svg$1")
        .replace(/<svg([^>]*?)\sheight="[^"]*"/i, "<svg$1")
        .replace("<svg", `<svg width="${renderSize}" height="${renderSize}"`);

    return withDimensions
        .replace(/fill="(?!none)[^"]*"/gi, 'fill="#ffffff"')
        .replace(/stroke="(?!none)[^"]*"/gi, 'stroke="#ffffff"');
}

function loadNuLogoAsImage(pixelSize = 128): Promise<HTMLImageElement> {
    const rawMarkup = renderToStaticMarkup(
        createElement(NahdlatulUlamaLogo, {
            size: pixelSize,
            width: pixelSize,
            height: pixelSize,
        }),
    );
    const normalizedSvg = normalizeWhiteSvg(rawMarkup, pixelSize);
    const svgBlob = new Blob([normalizedSvg], { type: "image/svg+xml;charset=utf-8" });
    const objectUrl = URL.createObjectURL(svgBlob);

    return new Promise((resolve, reject) => {
        const img = new window.Image();
        img.onload = () => {
            URL.revokeObjectURL(objectUrl);
            resolve(img);
        };
        img.onerror = () => {
            URL.revokeObjectURL(objectUrl);
            reject(new Error("Gagal merender NahdlatulUlamaLogo ke gambar."));
        };
        img.src = objectUrl;
    });
}

export async function generateQrCardPdfBlob(payload: QrCardPdfPayload): Promise<Blob> {
    const width = 1680;
    const height = 1040;
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
        throw new Error("Canvas context tidak tersedia.");
    }

    // Outer Card Background
    ctx.fillStyle = "#ffffff";
    drawRoundedRect(ctx, 8, 8, width - 16, height - 16, 40);
    ctx.fill();

    ctx.save();
    drawRoundedRect(ctx, 8, 8, width - 16, height - 16, 40);
    ctx.clip();

    // Left Column Header (LTM NU Kota Tangerang)
    ctx.fillStyle = "#064d36";
    drawRoundedRect(ctx, 64, 56, 112, 98, 20);
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.font = "700 18px sans-serif";
    ctx.fillText("LTM", 120, 95);
    ctx.font = "800 34px sans-serif";
    ctx.fillText("NU", 120, 134);

    ctx.fillStyle = "#064d36";
    ctx.fillRect(198, 62, 4, 86);

    ctx.textAlign = "left";
    ctx.fillStyle = "#064d36";
    ctx.font = "800 42px sans-serif";
    ctx.fillText("LTM NU", 222, 98);

    ctx.fillStyle = "#172b24";
    ctx.font = "700 22px sans-serif";
    ctx.fillText("KOTA TANGERANG", 222, 128);

    ctx.fillStyle = "#475569";
    ctx.font = "600 16px sans-serif";
    ctx.fillText("LEMBAGA TAK'MIR MASJID NAHDLATUL ULAMA", 222, 152);

    // Mosque Name
    ctx.fillStyle = "#064d36";
    ctx.font = "800 44px sans-serif";
    const nameLines = wrapCanvasText(ctx, payload.mosqueName.toUpperCase(), 880).slice(0, 2);
    let cursorY = 240;
    for (const line of nameLines) {
        ctx.fillText(line, 64, cursorY);
        cursorY += 54;
    }

    // Ornamental Divider
    const dividerY = cursorY + 6;
    ctx.strokeStyle = "rgba(6, 77, 54, 0.4)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(64, dividerY);
    ctx.lineTo(488, dividerY);
    ctx.moveTo(520, dividerY);
    ctx.lineTo(944, dividerY);
    ctx.stroke();

    ctx.fillStyle = "#064d36";
    ctx.beginPath();
    ctx.arc(504, dividerY, 6, 0, Math.PI * 2);
    ctx.fill();

    // Location Text
    ctx.fillStyle = "#172b24";
    ctx.font = "600 24px sans-serif";
    ctx.fillText(`${payload.districtName}, Kota Tangerang, Banten`, 64, dividerY + 46);

    // Verification Banner
    const bannerY = dividerY + 80;
    ctx.fillStyle = "#064d36";
    drawRoundedRect(ctx, 64, bannerY, 880, 108, 22);
    ctx.fill();

    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(124, bannerY + 54, 26, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(112, bannerY + 54);
    ctx.lineTo(121, bannerY + 63);
    ctx.lineTo(138, bannerY + 45);
    ctx.stroke();

    ctx.fillStyle = "#ffffff";
    ctx.font = "800 26px sans-serif";
    ctx.fillText(
        payload.isVerified ? "TERDAFTAR & TERVERIFIKASI" : "TERDAFTAR DI LTMNU",
        170,
        bannerY + 48,
    );
    ctx.fillStyle = "#d1fae5";
    ctx.font = "700 19px sans-serif";
    ctx.fillText("LTM NU KOTA TANGERANG", 170, bannerY + 78);

    // Registration Metadata Box
    const metaY = bannerY + 136;
    ctx.fillStyle = "#eaf5ef";
    drawRoundedRect(ctx, 64, metaY, 880, 224, 22);
    ctx.fill();

    const metaRows: readonly {
        readonly label: string;
        readonly value: string;
        readonly mono?: boolean;
    }[] = [
            { label: "ID REGISTRASI", value: payload.ltmnuCode, mono: true },
            { label: "TAHUN REGISTRASI", value: String(payload.registrationYear) },
            { label: "STATUS", value: payload.isVerified ? "TERVERIFIKASI" : "TERDAFTAR" },
        ];

    metaRows.forEach((row, index) => {
        const rowY = metaY + 56 + index * 64;
        ctx.textAlign = "left";
        ctx.fillStyle = "#475569";
        ctx.font = "700 22px sans-serif";
        ctx.fillText(row.label, 96, rowY);

        ctx.textAlign = "right";
        ctx.fillStyle = row.mono || index === 2 ? "#064d36" : "#172b24";
        ctx.font = row.mono ? "800 23px monospace" : "800 23px sans-serif";
        ctx.fillText(row.value, 912, rowY);
    });

    // Right QR Column Box
    const qrBoxX = 1004;
    const qrBoxY = 56;
    const qrBoxW = 612;
    const qrBoxH = 836;

    ctx.fillStyle = "#ffffff";
    drawRoundedRect(ctx, qrBoxX, qrBoxY, qrBoxW, qrBoxH, 28);
    ctx.fill();

    ctx.save();
    drawRoundedRect(ctx, qrBoxX, qrBoxY, qrBoxW, qrBoxH, 28);
    ctx.clip();

    ctx.fillStyle = "#064d36";
    ctx.fillRect(qrBoxX, qrBoxY, qrBoxW, 84);

    ctx.textAlign = "center";
    ctx.fillStyle = "#ffffff";
    ctx.font = "800 24px sans-serif";
    ctx.fillText("SCAN DI SINI", qrBoxX + qrBoxW / 2, qrBoxY + 52);

    const qrImg = await loadHtmlImage(payload.qrDataUrl);
    const qrSize = 420;
    const qrDrawX = qrBoxX + (qrBoxW - qrSize) / 2;
    const qrDrawY = qrBoxY + 150;

    ctx.save();
    drawRoundedRect(ctx, qrDrawX, qrDrawY, qrSize, qrSize, 24);
    ctx.clip();
    ctx.drawImage(qrImg, qrDrawX, qrDrawY, qrSize, qrSize);
    ctx.restore();

    // Center NahdlatulUlamaLogo inside QR (#064d36 box + white logo)
    const centerBadgeSize = 76;
    const centerBadgeX = qrDrawX + (qrSize - centerBadgeSize) / 2;
    const centerBadgeY = qrDrawY + (qrSize - centerBadgeSize) / 2;

    ctx.fillStyle = "#064d36";
    drawRoundedRect(ctx, centerBadgeX, centerBadgeY, centerBadgeSize, centerBadgeSize, 16);
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 3.5;
    ctx.stroke();

    try {
        const logoImg = await loadNuLogoAsImage(160);
        const padding = 8;
        ctx.drawImage(
            logoImg,
            centerBadgeX + padding,
            centerBadgeY + padding,
            centerBadgeSize - padding * 2,
            centerBadgeSize - padding * 2,
        );
    } catch (err) {
        console.warn("Fallback ke teks NU pada PDF QR:", err);
        ctx.fillStyle = "#ffffff";
        ctx.textAlign = "center";
        ctx.font = "800 24px sans-serif";
        ctx.fillText("NU", centerBadgeX + centerBadgeSize / 2, centerBadgeY + 47);
    }

    // Bottom Code Pill inside QR Box
    const pillW = 500;
    const pillH = 64;
    const pillX = qrBoxX + (qrBoxW - pillW) / 2;
    const pillY = qrBoxY + 660;
    ctx.fillStyle = "#064d36";
    drawRoundedRect(ctx, pillX, pillY, pillW, pillH, 32);
    ctx.fill();

    ctx.textAlign = "center";
    ctx.fillStyle = "#ffffff";
    ctx.font = "800 24px monospace";
    ctx.fillText(payload.ltmnuCode, qrBoxX + qrBoxW / 2, pillY + 41);

    ctx.restore();

    ctx.strokeStyle = "#064d36";
    ctx.lineWidth = 4;
    drawRoundedRect(ctx, qrBoxX, qrBoxY, qrBoxW, qrBoxH, 28);
    ctx.stroke();

    // Bottom Footer Bar
    ctx.fillStyle = "#064d36";
    ctx.fillRect(0, height - 84, width, 84);

    ctx.textAlign = "center";
    ctx.fillStyle = "#ffffff";
    ctx.font = "600 22px sans-serif";
    ctx.fillText(
        '"Bersama Takmir; Menjaga Tradisi, Menggerakkan Peradaban"   |   www.ltmnukotatangerang.com',
        width / 2,
        height - 34,
    );

    ctx.restore();

    // Outer Card Border Stroke
    ctx.strokeStyle = "#064d36";
    ctx.lineWidth = 8;
    drawRoundedRect(ctx, 8, 8, width - 16, height - 16, 40);
    ctx.stroke();

    const jpegDataUrl = canvas.toDataURL("image/jpeg", 0.95);
    const base64Data = jpegDataUrl.split(",")[1] ?? "";
    const binaryString = atob(base64Data);
    const jpegBytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i += 1) {
        jpegBytes[i] = binaryString.charCodeAt(i);
    }

    return buildPdfFromJpeg(jpegBytes, width, height);
}

export async function downloadQrCardPdf(payload: QrCardPdfPayload): Promise<void> {
    const pdfBlob = await generateQrCardPdfBlob(payload);
    const objectUrl = URL.createObjectURL(pdfBlob);

    try {
        const anchor = document.createElement("a");
        anchor.href = objectUrl;
        anchor.download = `Kartu-QR-${payload.ltmnuCode}.pdf`;
        document.body.appendChild(anchor);
        anchor.click();
        document.body.removeChild(anchor);
    } finally {
        URL.revokeObjectURL(objectUrl);
    }
}
import type { Options } from "qr-code-styling";

export interface StyledQrGeneratorOptions {
    readonly data: string;
    readonly size?: number;
    readonly image?: string;
}

function blobToDataUrl(blob: Blob): Promise<string> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
            if (typeof reader.result === "string") {
                resolve(reader.result);
            } else {
                reject(new Error("Gagal mengonversi QR Code ke data URL."));
            }
        };
        reader.onerror = () => {
            reject(new Error("Gagal membaca data QR Code."));
        };
        reader.readAsDataURL(blob);
    });
}

export async function generateStyledQrDataUrl({
    data,
    size = 360,
    image,
}: StyledQrGeneratorOptions): Promise<string> {
    if (typeof window === "undefined" || !data.trim()) {
        return "";
    }

    const { default: QRCodeStyling } = await import("qr-code-styling");

    const options: Options = {
        width: size,
        height: size,
        type: "canvas",
        data,
        margin: Math.max(4, Math.round(size * 0.02)),
        qrOptions: {
            errorCorrectionLevel: "H",
        },
        dotsOptions: {
            color: "#064d36",
            type: "extra-rounded",
        },
        cornersSquareOptions: {
            type: "extra-rounded",
            gradient: {
                type: "linear",
                rotation: Math.PI / 4,
                colorStops: [
                    { offset: 0, color: "#16734f" },
                    { offset: 1, color: "#064d36" },
                ],
            },
        },
        cornersDotOptions: {
            color: "#064d36",
            type: "dot",
        },
        backgroundOptions: {
            color: "#ffffff",
        },
        ...(image
            ? {
                image,
                imageOptions: {
                    crossOrigin: "anonymous",
                    hideBackgroundDots: true,
                    imageSize: 0.28,
                    margin: 4,
                },
            }
            : {}),
    };

    const qrCode = new QRCodeStyling(options);
    const raw = await qrCode.getRawData("png");

    if (!(raw instanceof Blob)) {
        return "";
    }

    return blobToDataUrl(raw);
}
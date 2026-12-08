import type { NextRequest } from "next/server";
import { createPublicationController } from "@/app/api/publications/_factory";

export async function GET(request: NextRequest) {
    return createPublicationController().list(request);
}

export async function POST(request: NextRequest) {
    return createPublicationController().submit(request);
}
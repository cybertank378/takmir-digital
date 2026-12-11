import { createProfileController } from "@/app/api/profile/_factory";

export async function GET(request: Request): Promise<Response> {
    return createProfileController().getMyAvatar(request);
}

export async function POST(request: Request): Promise<Response> {
    return createProfileController().uploadMyAvatar(request);
}

export async function DELETE(request: Request): Promise<Response> {
    return createProfileController().deleteMyAvatar(request);
}
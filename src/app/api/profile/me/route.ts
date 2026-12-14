import { createProfileController } from "@/app/api/profile/_factory";

export async function GET(request: Request): Promise<Response> {
    return createProfileController().getMyProfile(request);
}

export async function PATCH(request: Request): Promise<Response> {
    return createProfileController().updateMyProfile(request);
}
import { createPublicMosqueProfileController } from "@/app/api/public/_factory";

interface RouteContext {
    readonly params: Promise<{ readonly id: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
    const { id } = await context.params;
    return createPublicMosqueProfileController().getDocumentById(id);
}
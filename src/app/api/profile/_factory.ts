import { createFileStorageService } from "@/core/utils/createFileStorageService";
import { prisma } from "@/libs/prisma";
import { ProfileService } from "@/modules/profile/application/services/ProfileService";
import type { ActorContext } from "@/modules/profile/domain/policies/ProfileAuthorizationPolicy";
import {
    ProfileController,
    type SessionActorResolver,
} from "@/modules/profile/infrastructure/http/ProfileController";
import { ProfileRepository } from "@/modules/profile/infrastructure/repo/ProfileRepository";
import { getAuthenticatedActor } from "@/security/AuthContext";

const defaultResolveActor: SessionActorResolver = async (
    _request: Request,
): Promise<ActorContext | null> => {
    const actor = await getAuthenticatedActor();
    if (!actor) {
        return null;
    }

    return {
        userId: actor.userId,
        role: actor.role,
    };
};

export function createProfileController(
    resolveActor: SessionActorResolver = defaultResolveActor,
): ProfileController {
    const repository = new ProfileRepository(prisma);
    const storage = createFileStorageService();
    const service = new ProfileService(repository, storage);
    return new ProfileController(service, resolveActor);
}
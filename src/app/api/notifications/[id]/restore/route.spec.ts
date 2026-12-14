import { NextRequest, NextResponse } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { PATCH, POST } from "./route";

const { mockController } = vi.hoisted(() => ({
    mockController: {
        handleRestore: vi.fn(),
    },
}));

vi.mock("../../_factory", () => ({
    createNotificationController: vi.fn(() => mockController),
}));

describe("/api/notifications/[id]/restore route", () => {
    const notificationId = "11111111-1111-4111-8111-111111111111";
    const routeContext = {
        params: Promise.resolve({ id: notificationId }),
    };

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("POST dan PATCH meneruskan id dan request ke controller.handleRestore()", async () => {
        // Arrange
        const expected = NextResponse.json({ success: true }, { status: 200 });
        mockController.handleRestore.mockResolvedValue(expected);
        const postReq = new NextRequest(
            `http://localhost:3001/api/notifications/${notificationId}/restore`,
            { method: "POST" },
        );
        const patchReq = new NextRequest(
            `http://localhost:3001/api/notifications/${notificationId}/restore`,
            { method: "PATCH" },
        );

        // Act
        const postRes = await POST(postReq, routeContext);
        const patchRes = await PATCH(patchReq, routeContext);

        // Assert
        expect(postRes).toBe(expected);
        expect(patchRes).toBe(expected);
        expect(mockController.handleRestore).toHaveBeenCalledTimes(2);
        expect(mockController.handleRestore).toHaveBeenNthCalledWith(
            1,
            notificationId,
            postReq,
        );
        expect(mockController.handleRestore).toHaveBeenNthCalledWith(
            2,
            notificationId,
            patchReq,
        );
    });
});
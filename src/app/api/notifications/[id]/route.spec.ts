import { NextRequest, NextResponse } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { DELETE, GET, PATCH } from "./route";

const { mockController } = vi.hoisted(() => ({
    mockController: {
        handleGetById: vi.fn(),
        handleUpdate: vi.fn(),
        handleDelete: vi.fn(),
    },
}));

vi.mock("../_factory", () => ({
    createNotificationController: vi.fn(() => mockController),
}));

describe("/api/notifications/[id] route", () => {
    const notificationId = "11111111-1111-4111-8111-111111111111";
    const routeContext = {
        params: Promise.resolve({ id: notificationId }),
    };

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("GET, PATCH, dan DELETE meneruskan id dan request ke controller", async () => {
        // Arrange
        const expected = NextResponse.json({ success: true }, { status: 200 });
        mockController.handleGetById.mockResolvedValue(expected);
        mockController.handleUpdate.mockResolvedValue(expected);
        mockController.handleDelete.mockResolvedValue(expected);

        const getReq = new NextRequest(
            `http://localhost:3001/api/notifications/${notificationId}`,
        );
        const patchReq = new NextRequest(
            `http://localhost:3001/api/notifications/${notificationId}`,
            { method: "PATCH" },
        );
        const deleteReq = new NextRequest(
            `http://localhost:3001/api/notifications/${notificationId}`,
            { method: "DELETE" },
        );

        // Act
        const getRes = await GET(getReq, routeContext);
        const patchRes = await PATCH(patchReq, routeContext);
        const deleteRes = await DELETE(deleteReq, routeContext);

        // Assert
        expect(getRes).toBe(expected);
        expect(patchRes).toBe(expected);
        expect(deleteRes).toBe(expected);
        expect(mockController.handleGetById).toHaveBeenCalledWith(
            notificationId,
            getReq,
        );
        expect(mockController.handleUpdate).toHaveBeenCalledWith(
            notificationId,
            patchReq,
        );
        expect(mockController.handleDelete).toHaveBeenCalledWith(
            notificationId,
            deleteReq,
        );
    });
});
import { NextRequest, NextResponse } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "./route";

const { mockController } = vi.hoisted(() => ({
    mockController: {
        handleSendWorkflowBlast: vi.fn(),
    },
}));

vi.mock("../_factory", () => ({
    createNotificationController: vi.fn(() => mockController),
}));

describe("/api/notifications/wa-blast route", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("POST meneruskan request ke controller.handleSendWorkflowBlast()", async () => {
        // Arrange
        const expected = NextResponse.json({ success: true }, { status: 200 });
        mockController.handleSendWorkflowBlast.mockResolvedValue(expected);
        const request = new NextRequest(
            "http://localhost:3001/api/notifications/wa-blast",
            { method: "POST" },
        );

        // Act
        const response = await POST(request);

        // Assert
        expect(response).toBe(expected);
        expect(mockController.handleSendWorkflowBlast).toHaveBeenCalledWith(request);
    });
});
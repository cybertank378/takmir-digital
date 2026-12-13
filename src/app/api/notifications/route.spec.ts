import { NextRequest, NextResponse } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { GET, PATCH, POST } from "./route";

const { mockController } = vi.hoisted(() => ({
    mockController: {
        handlePaginate: vi.fn(),
        handleCreate: vi.fn(),
        handleMarkAllAsRead: vi.fn(),
    },
}));

vi.mock("./_factory", () => ({
    createNotificationController: vi.fn(() => mockController),
}));

describe("/api/notifications route", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("GET meneruskan request ke controller.handlePaginate()", async () => {
        // Arrange
        const expected = NextResponse.json({ success: true }, { status: 200 });
        mockController.handlePaginate.mockResolvedValue(expected);
        const request = new NextRequest("http://localhost:3001/api/notifications");

        // Act
        const response = await GET(request);

        // Assert
        expect(response).toBe(expected);
        expect(mockController.handlePaginate).toHaveBeenCalledWith(request);
    });

    it("POST meneruskan request ke controller.handleCreate()", async () => {
        // Arrange
        const expected = NextResponse.json({ success: true }, { status: 201 });
        mockController.handleCreate.mockResolvedValue(expected);
        const request = new NextRequest("http://localhost:3001/api/notifications", {
            method: "POST",
        });

        // Act
        const response = await POST(request);

        // Assert
        expect(response).toBe(expected);
        expect(mockController.handleCreate).toHaveBeenCalledWith(request);
    });

    it("PATCH meneruskan request ke controller.handleMarkAllAsRead()", async () => {
        // Arrange
        const expected = NextResponse.json({ success: true }, { status: 200 });
        mockController.handleMarkAllAsRead.mockResolvedValue(expected);
        const request = new NextRequest("http://localhost:3001/api/notifications", {
            method: "PATCH",
        });

        // Act
        const response = await PATCH(request);

        // Assert
        expect(response).toBe(expected);
        expect(mockController.handleMarkAllAsRead).toHaveBeenCalledWith(request);
    });
});
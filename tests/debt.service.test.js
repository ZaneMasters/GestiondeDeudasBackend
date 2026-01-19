import { jest } from "@jest/globals";

// Mock the repository using unstable_mockModule for ESM
jest.unstable_mockModule("../src/repositories/debt.repository.js", () => ({
    getDebtById: jest.fn(),
    updateDebt: jest.fn(),
    deleteDebt: jest.fn(),
    getDebtStats: jest.fn(), // We might need this later
}));

// Import the modules dynamically after mocking
const debtService = await import("../src/services/debt.service.js");
const repo = await import("../src/repositories/debt.repository.js");

describe("Debt Service", () => {
    const userId = "user-123";
    const debtId = "debt-456";

    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe("updateUserDebt", () => {
        it("should update debt if user owns it", async () => {
            repo.getDebtById.mockResolvedValue({ id: debtId, user_id: userId, paid: false });
            repo.updateDebt.mockResolvedValue({ id: debtId, amount: 200, description: "Updated" });

            const result = await debtService.updateUserDebt(userId, debtId, 200, "Updated");

            expect(repo.getDebtById).toHaveBeenCalledWith(debtId);
            expect(repo.updateDebt).toHaveBeenCalledWith(debtId, 200, "Updated");
            expect(result).toEqual({ id: debtId, amount: 200, description: "Updated" });
        });

        it("should throw error if debt not found", async () => {
            repo.getDebtById.mockResolvedValue(null);

            await expect(debtService.updateUserDebt(userId, debtId, 200, "Up")).rejects.toThrow("Debt not found");
        });

        it("should throw error if user is unauthorized", async () => {
            repo.getDebtById.mockResolvedValue({ id: debtId, user_id: "other-user", paid: false });

            await expect(debtService.updateUserDebt(userId, debtId, 200, "Up")).rejects.toThrow("Unauthorized");
        });

        it("should throw error if debt is already paid", async () => {
            repo.getDebtById.mockResolvedValue({ id: debtId, user_id: userId, paid: true });

            await expect(debtService.updateUserDebt(userId, debtId, 200, "Up")).rejects.toThrow("Cannot edit a paid debt");
        });
    });

    describe("deleteUserDebt", () => {
        it("should delete debt if user owns it", async () => {
            repo.getDebtById.mockResolvedValue({ id: debtId, user_id: userId });
            repo.deleteDebt.mockResolvedValue();

            await debtService.deleteUserDebt(userId, debtId);

            expect(repo.getDebtById).toHaveBeenCalledWith(debtId);
            expect(repo.deleteDebt).toHaveBeenCalledWith(debtId);
        });

        it("should throw error if debt not found", async () => {
            repo.getDebtById.mockResolvedValue(null);

            await expect(debtService.deleteUserDebt(userId, debtId)).rejects.toThrow("Debt not found");
        });

        it("should throw error if user is unauthorized", async () => {
            repo.getDebtById.mockResolvedValue({ id: debtId, user_id: "other-user" });

            await expect(debtService.deleteUserDebt(userId, debtId)).rejects.toThrow("Unauthorized");
        });
    });
});

import * as repo from "../repositories/debt.repository.js";

export async function getUserDebts(userId) {
  return repo.listDebtsByUser(userId);
}

export async function createUserDebt(userId, amount, description) {
  return repo.createDebt(userId, amount, description);
}

export async function payUserDebt(debtId) {
  return repo.markDebtAsPaid(debtId);
}

export async function updateUserDebt(userId, debtId, amount, description) {
  const debt = await repo.getDebtById(debtId);
  if (!debt) throw new Error("Debt not found");
  if (debt.user_id !== userId) throw new Error("Unauthorized");
  if (debt.paid) throw new Error("Cannot edit a paid debt");

  return repo.updateDebt(debtId, amount, description);
}

export async function deleteUserDebt(userId, debtId) {
  const debt = await repo.getDebtById(debtId);
  if (!debt) throw new Error("Debt not found");
  if (debt.user_id !== userId) throw new Error("Unauthorized");

  return repo.deleteDebt(debtId);
}

export async function getUserStats(userId) {
  return repo.getDebtStats(userId);
}

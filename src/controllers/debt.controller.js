import { validateDebt } from "../validations/debt.validation.js";
import {
  getCachedDebts,
  setCachedDebts,
  clearDebtCache
} from "../repositories/debtCache.repository.js";

import {
  createDebt,
  listDebtsByUser,
  markDebtAsPaid
} from "../repositories/debt.repository.js";

import {
  updateUserDebt,
  deleteUserDebt,
  getUserStats
} from "../services/debt.service.js";

export async function listDebts(req, res) {
  try {
    const userId = req.user.id;

    const cached = await getCachedDebts(userId);
    if (cached) {
      return res.json({ source: "cache", data: cached });
    }

    const debts = await listDebtsByUser(userId);
    await setCachedDebts(userId, debts);

    res.json({ source: "db", data: debts });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

export async function addDebt(req, res) {
  try {
    const { amount, description } = req.body;
    validateDebt(amount);

    const debt = await createDebt(req.user.id, amount, description);
    await clearDebtCache(req.user.id);

    res.status(201).json(debt);
  } catch (error) {
    if (error.message === "Debt amount must be positive") return res.status(400).json({ error: error.message });
    res.status(500).json({ error: error.message });
  }
}

export async function payDebt(req, res) {
  try {
    await markDebtAsPaid(req.params.id);
    await clearDebtCache(req.user.id);
    res.json({ message: "Debt paid" });
  } catch (error) {
    if (error.message === "Debt not found") return res.status(404).json({ error: error.message });
    if (error.message === "Debt already paid") return res.status(400).json({ error: error.message });
    res.status(500).json({ error: error.message });
  }
}

export async function editDebt(req, res) {
  try {
    const { amount, description } = req.body;
    validateDebt(amount);

    const debt = await updateUserDebt(req.user.id, req.params.id, amount, description);
    await clearDebtCache(req.user.id);

    res.json(debt);
  } catch (error) {
    if (error.message === "Debt not found") return res.status(404).json({ error: error.message });
    if (error.message === "Unauthorized") return res.status(403).json({ error: error.message });
    if (error.message === "Cannot edit a paid debt") return res.status(400).json({ error: error.message });
    res.status(500).json({ error: error.message });
  }
}

export async function removeDebt(req, res) {
  try {
    await deleteUserDebt(req.user.id, req.params.id);
    await clearDebtCache(req.user.id);

    res.status(204).send();
  } catch (error) {
    if (error.message === "Debt not found") return res.status(404).json({ error: error.message });
    if (error.message === "Unauthorized") return res.status(403).json({ error: error.message });
    res.status(500).json({ error: error.message });
  }
}

export async function exportDebts(req, res) {
  try {
    const userId = req.user.id;
    const debts = await listDebtsByUser(userId);
    const format = req.query.format || "json";

    if (format === "csv") {
      const csvHeaders = "ID,Amount,Description,Paid,Created At\n";
      const csvRows = debts.map(
        (debt) =>
          `${debt.id},${debt.amount},"${debt.description || ""}",${debt.paid},${new Date(debt.created_at).toISOString()}`
      );
      const csvContent = csvHeaders + csvRows.join("\n");

      res.setHeader("Content-Type", "text/csv");
      res.setHeader("Content-Disposition", 'attachment; filename="debts.csv"');
      return res.send(csvContent);
    }

    res.json(debts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

export async function getStats(req, res) {
  try {
    const stats = await getUserStats(req.user.id);
    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

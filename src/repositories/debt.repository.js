import { pool } from "../config/database.js";
import { v4 as uuid } from "uuid";

export async function createDebt(userId, amount, description) {
  const id = uuid();

  const query = `
    INSERT INTO debts (id, user_id, amount, description, paid)
    VALUES ($1, $2, $3, $4, false)
    RETURNING *
  `;

  const { rows } = await pool.query(query, [
    id,
    userId,
    amount,
    description
  ]);

  return rows[0];
}

export async function listDebtsByUser(userId) {
  const { rows } = await pool.query(
    "SELECT * FROM debts WHERE user_id = $1 ORDER BY created_at DESC",
    [userId]
  );
  return rows;
}

export async function getDebtById(debtId) {
  const { rows } = await pool.query(
    "SELECT * FROM debts WHERE id = $1",
    [debtId]
  );
  return rows[0];
}

export async function markDebtAsPaid(debtId) {
  const debt = await getDebtById(debtId);

  if (!debt) throw new Error("Debt not found");
  if (debt.paid) throw new Error("Debt already paid");

  await pool.query(
    "UPDATE debts SET paid = true WHERE id = $1",
    [debtId]
  );
}

export async function updateDebt(debtId, amount, description) {
  const { rows } = await pool.query(
    "UPDATE debts SET amount = $1, description = $2 WHERE id = $3 RETURNING *",
    [amount, description, debtId]
  );
  return rows[0];
}

export async function deleteDebt(debtId) {
  await pool.query("DELETE FROM debts WHERE id = $1", [debtId]);
}

export async function getDebtStats(userId) {
  const { rows } = await pool.query(
    `SELECT 
      COUNT(*) as total_debts,
      SUM(CASE WHEN paid = true THEN amount ELSE 0 END) as total_paid,
      SUM(CASE WHEN paid = false THEN amount ELSE 0 END) as pending_balance
     FROM debts WHERE user_id = $1`,
    [userId]
  );
  return rows[0];
}

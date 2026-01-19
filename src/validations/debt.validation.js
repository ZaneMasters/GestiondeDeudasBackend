export function validateDebt(amount) {
  if (amount <= 0) {
    throw new Error("Debt amount must be positive");
  }
}

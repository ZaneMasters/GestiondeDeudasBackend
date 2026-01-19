import { pool } from "../config/database.js";
import { v4 as uuid } from "uuid";

export async function createUser(email, password) {
  const id = uuid();

  const query = `
    INSERT INTO users (id, email, password)
    VALUES ($1, $2, $3)
    RETURNING id, email
  `;

  const { rows } = await pool.query(query, [id, email, password]);
  return rows[0];
}

export async function findUserByEmail(email) {
  const { rows } = await pool.query(
    "SELECT * FROM users WHERE email = $1",
    [email]
  );
  return rows[0];
}

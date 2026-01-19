import {
  registerUser,
  loginUser
} from "../services/auth.service.js";

export async function register(req, res) {
  const { email, password } = req.body;

  try {
    const user = await registerUser(email, password);
    res.status(201).json(user);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
}

export async function login(req, res) {
  const { email, password } = req.body;

  try {
    const result = await loginUser(email, password);
    res.json(result);
  } catch (err) {
    res.status(401).json({ message: err.message });
  }
}

import { Router } from "express";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import {
  listDebts,
  addDebt,
  payDebt,
  editDebt,
  removeDebt,
  exportDebts,
  getStats
} from "../controllers/debt.controller.js";

const router = Router();

router.use(authMiddleware);

router.get("/", listDebts);
router.get("/export", exportDebts);
router.post("/", addDebt);
router.get("/stats", getStats);
router.post("/:id/pay", payDebt);
router.put("/:id", editDebt);
router.delete("/:id", removeDebt);

export default router;

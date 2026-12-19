import { Router } from "express";
import * as admin from "../controllers/admin.controller";
import { login, logout, me } from "../controllers/auth.controller";
import { loginConnectionLimit, loginLimit } from "../middlewares/rateLimits";
import { requireAdmin } from "../middlewares/requireAdmin";

const router = Router();

// Открытые маршруты
router.post("/login", loginConnectionLimit, loginLimit, login);
router.post("/logout", logout);

// Всё ниже — только для вошедшего барбера
router.use(requireAdmin);
router.get("/me", me);

router.get("/requests", admin.getRequests);
router.get("/stats", admin.getStats);
router.patch("/requests/:id", admin.patchRequest);

router.get("/services", admin.getServices);
router.post("/services", admin.postService);
router.patch("/services/:id", admin.patchService);
router.delete("/services/:id", admin.removeService);

export default router;

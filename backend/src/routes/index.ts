import { Router } from "express";
import healthRoutes from "./health.routes";
import servicesRoutes from "./services.routes";
import requestsRoutes from "./requests.routes";
import adminRoutes from "./admin.routes";

const router = Router();

router.use("/health", healthRoutes);
router.use("/services", servicesRoutes);
router.use("/requests", requestsRoutes);
router.use("/admin", adminRoutes);

export default router;

import { Router } from "express";
import { cancelMine, getMine, postRequest } from "../controllers/requests.controller";
import { createRequestLimit } from "../middlewares/rateLimits";

const router = Router();

router.post("/", createRequestLimit, postRequest);
router.get("/mine", getMine);
router.post("/mine/cancel", cancelMine);

export default router;

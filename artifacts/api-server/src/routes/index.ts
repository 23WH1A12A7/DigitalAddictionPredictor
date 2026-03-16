import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import predictionRouter from "./prediction";
import gamificationRouter from "./gamification";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(predictionRouter);
router.use(gamificationRouter);

export default router;

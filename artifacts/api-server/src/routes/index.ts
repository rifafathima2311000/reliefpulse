import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import usersRouter from "./users";
import disastersRouter from "./disasters";
import requestsRouter from "./requests";
import resourcesRouter from "./resources";
import inventoryRouter from "./inventory";
import reliefCentersRouter from "./reliefCenters";
import ngosRouter from "./ngos";
import volunteersRouter from "./volunteers";
import donationsRouter from "./donations";
import missingPersonsRouter from "./missingPersons";
import notificationsRouter from "./notifications";
import analyticsRouter from "./analytics";
import chatbotRouter from "./chatbot";
import reportsRouter from "./reports";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(usersRouter);
router.use(disastersRouter);
router.use(requestsRouter);
router.use(resourcesRouter);
router.use(inventoryRouter);
router.use(reliefCentersRouter);
router.use(ngosRouter);
router.use(volunteersRouter);
router.use(donationsRouter);
router.use(missingPersonsRouter);
router.use(notificationsRouter);
router.use(analyticsRouter);
router.use(chatbotRouter);
router.use(reportsRouter);

export default router;

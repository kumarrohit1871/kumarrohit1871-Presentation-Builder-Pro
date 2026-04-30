import { Router, type IRouter } from "express";
import { TEMPLATES } from "../lib/templates";

const router: IRouter = Router();

router.get("/templates", (_req, res): void => {
  res.json(TEMPLATES);
});

export default router;

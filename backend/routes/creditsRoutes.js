import express from "express";
import {
  createCreditsOrder,
  verifyCreditsPayment,
} from "../controllers/credits.controllers.js";
import { isAuth } from "../middlewares/isAuth.js";

const CreditRouter = express.Router();

CreditRouter.post("/create-order", isAuth, createCreditsOrder);
CreditRouter.post("/verify-payment", isAuth, verifyCreditsPayment);

export default CreditRouter;

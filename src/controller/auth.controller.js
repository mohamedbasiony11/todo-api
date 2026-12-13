import { Router } from "express";
import validate from "../validation/validate.js";
import {
  loginschema,
  signupschema,
} from "../validation/authschema/auth.schema.js";
import { login, signup } from "../service/auth.service.js";

const router = Router();

router.post("/signup", validate(signupschema), async (req, res, next) => {
  try {
    const user = await signup(req.body);
    res.status(201).json(user);
  } catch (error) {
    next(error);
  }
});

router.post("/login", validate(loginschema), async (req, res, next) => {
  try {
    const data = await login(req.body);
    res.status(200).json(data);
  } catch (error) {
    next(error);
  }
});

export default router;
import express from "express";
import db from "../db.js";
import todorouter from "./controller/todo.controller.js";
import authrouter from "./controller/auth.controller.js";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
const connectDB = () =>
  new Promise((resolve, reject) => {
    db.connect((err) => (err ? reject(err) : resolve()));
  });

const getStatus = (error) => {
  if (
    Number.isInteger(error.cause) &&
    error.cause >= 400 &&
    error.cause < 600
  ) {
    return error.cause;
  }

  if (
    Number.isInteger(error.status) &&
    error.status >= 400 &&
    error.status < 600
  ) {
    return error.status;
  }
  return 500;
};
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  message: { success: false, message: "too many requests " },
});
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  message: {
    success: false,
    message: "too many login attempts, try again after 15 minutes",
  },
});
const bootstrap = async (app) => {
  await connectDB();

  app.use(helmet());
  app.use(express.json({ limit: "10kb" }));
  app.use(limiter);
  app.get("/", (req, res) => {
    res.json("hello world");
  });
  app.use("/auth/login", loginLimiter);
  app.use("/todo", todorouter);
  app.use("/auth", authrouter);

  app.use((req, res) => {
    res.status(404).json({
      success: false,
      message: `route not found: ${req.method} ${req.originalUrl}`,
    });
  });

  app.use((error, req, res, next) => {
    if (res.headersSent) return next(error);

    const status = getStatus(error);
    console.log(error);

    let message = error.message;
    if (error.type === "entity.parse.failed") {
      message = "request body is not valid JSON";
    } else if (error.type === "entity.too.large") {
      message = "request body is too large";
    } else if (status === 500 && process.env.NODE_ENV === "production") {
      message = "internal server error";
    }

    res.status(status).json({
      success: false,
      message,
      ...(error.details && { errors: error.details }),
    });
  });
};

export default bootstrap;

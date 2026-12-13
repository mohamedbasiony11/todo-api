import { verifytoken } from "../utils/token.js";


const auth = (req, res, next) => {
  const header = req.headers.authorization;

  if (!header) {
    return next(new Error("authorization header is missing", { cause: 401 }));
  }

  const [scheme, token] = header.split(" ");
  if (scheme !== "Bearer" || !token) {
    return next(
      new Error("authorization header must be in the format: Bearer <token>", {
        cause: 401,
      })
    );
  }

  try {
    const decoded = verifytoken(token);

    if (!decoded.id) {
      return next(
        new Error("invalid token: it does not contain a user id", {
          cause: 401,
        })
      );
    }

    req.user = { id: decoded.id };
    next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return next(
        new Error("token has expired, please log in again", { cause: 401 })
      );
    }
    if (error.name === "JsonWebTokenError" || error.name === "NotBeforeError") {
      return next(new Error("invalid token", { cause: 401 }));
    }
   
    next(error);
  }
};

export default auth;
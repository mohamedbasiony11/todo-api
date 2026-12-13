import jwt from "jsonwebtoken";

const getSecret = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error(
      "server misconfiguration: JWT_SECRET is not set in the .env file",
      { cause: 500 }
    );
  }
  return secret;
};

export const generatetoken = (id) => {
  return jwt.sign({ id }, getSecret(), {
    expiresIn: "1d",
    algorithm: "HS256",
  });
};

export const verifytoken = (token) => {
  return jwt.verify(token, getSecret(), { algorithms: ["HS256"] });
};
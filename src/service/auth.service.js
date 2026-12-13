import bcrypt from "bcrypt";
import db from "../../db.js";
import { generatetoken } from "../utils/token.js";

const collection = "users";

export const signup = async ({ firstname, lastname, email, password }) => {
  const users = db.getdb().collection(collection);

  const existingUser = await users.findOne({ email });
  if (existingUser) {
    throw new Error("an account with this email already exists", { cause: 409 });
  }

  const hashed = await bcrypt.hash(password, 10);
  const now = new Date();

  let result;
  try {
    result = await users.insertOne({
      firstname,
      lastname,
      email,
      password: hashed,
      createdAt: now,
      updatedAt: now,
    });
  } catch (error) {
    
    if (error.code === 11000) {
      throw new Error("an account with this email already exists", {
        cause: 409,
      });
    }
    throw error;
  }

  return { id: result.insertedId, firstname, lastname, email };
};

export const login = async ({ email, password }) => {
  const user = await db.getdb().collection(collection).findOne({ email });
  const match = user && (await bcrypt.compare(password, user.password));

 
  if (!match) {
    throw new Error("invalid email or password", { cause: 401 });
  }

  const token = generatetoken(user._id.toString());

  return {
    token,
    user: {
      id: user._id,
      firstname: user.firstname,
      lastname: user.lastname,
      email: user.email,
    },
  };
};
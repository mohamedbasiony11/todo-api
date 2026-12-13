import Joi from "joi";

export const signupschema = Joi.object({
  firstname: Joi.string().trim().min(2).max(50).required(),
  lastname: Joi.string().trim().min(2).max(50).required(),
  email: Joi.string()
    .trim()
    .lowercase()
    .email()
    .required()
    .messages({ "string.email": "email must be a valid email address" }),
  password: Joi.string().min(8).max(72).required(),
  Cpassword: Joi.string()
    .valid(Joi.ref("password"))
    .required()
    .messages({
      "any.only": "passwords do not match",
      "any.required": "please confirm your password",
      "string.empty": "please confirm your password",
    }),
}).required();


export const loginschema = Joi.object({
  email: Joi.string()
    .trim()
    .lowercase()
    .email()
    .required()
    .messages({ "string.email": "email must be a valid email address" }),
  password: Joi.string().required(),
}).required();
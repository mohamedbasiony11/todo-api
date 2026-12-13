import Joi from "joi";

const todoschema = Joi.object({
  todo: Joi.string()
    .trim()
    .max(200)
    .required()
    .messages({
      "any.required": "todo is required",
      "string.base": "todo must be text",
      "string.empty": "todo cannot be empty",
      "string.max": "todo must be at most 200 characters",
    }),
}).required();

export default todoschema;
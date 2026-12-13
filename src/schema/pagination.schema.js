import Joi from "joi";

const paginationschema = Joi.object({
  // the lowest number of the page
  page: Joi.number().integer().min(1).default(1), //لو مبعتش page → يبقى 1 (أول صفحة)
  limit: Joi.number().integer().min(1).max(10).default(10),
  completed: Joi.boolean(),
});

export default paginationschema;

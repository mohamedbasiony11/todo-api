import Joi from "joi";

const updatetodoschema = Joi.object({
  todo: Joi.string().trim().max(200),   // اختياري
  completed: Joi.boolean(),             // اختياري، true أو false بس
})
  .min(1)     // لازم تبعت حاجة واحدة على الأقل
  .required();

export default updatetodoschema;
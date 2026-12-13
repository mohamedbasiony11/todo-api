const validate =
  (schema, source = "body") =>
  (req, res, next) => {
    if (source == "body" && req.body === undefined) {
      return next(new Error("request body is required", { cause: 400 }));
    }

    const { error, value } = schema.validate(req[source], {
      abortEarly: false,
      errors: { wrap: { label: false } },
    });

    if (error) {
      const validationError = new Error("validation failed", { cause: 400 });
      // the error handler sends this list back as `errors`
      validationError.details = error.details.map((detail) => ({
        field: detail.path.join("."),
        message: detail.message,
      }));
      return next(validationError);
    }

    if (source === "body") req.body = value;
    else req.validatedQuery = value;
    next()
  };

export default validate;

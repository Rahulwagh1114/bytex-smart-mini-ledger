export const validate = (schema, source = "body") => (req, _res, next) => {
  const result = schema.safeParse(req[source]);
  if (!result.success) {
    const error = new Error(
      result.error.issues.map((issue) => issue.message).join(", ")
    );
    error.statusCode = 400;
    error.details = result.error.flatten();
    return next(error);
  }
  req[source] = result.data;
  next();
};

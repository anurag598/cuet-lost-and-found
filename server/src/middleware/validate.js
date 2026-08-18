import ApiError from '../utils/ApiError.js';

/**
 * Runs a zod schema against the request before a controller ever sees it.
 * Pass any subset of { body, params, query }.
 *
 *   router.post('/', validate({ body: createItemSchema }), controller.create);
 */
export function validate(schemas = {}) {
  return (req, _res, next) => {
    const errors = [];

    for (const source of ['body', 'params', 'query']) {
      const schema = schemas[source];
      if (!schema) continue;

      const result = schema.safeParse(req[source]);

      if (!result.success) {
        for (const issue of result.error.issues) {
          errors.push({
            field: [source, ...issue.path].join('.'),
            message: issue.message,
          });
        }
        continue;
      }

      // Express 5 exposes req.query through a getter, so replace the parsed
      // result on a plain property instead of assigning to req.query.
      if (source === 'query') {
        Object.defineProperty(req, 'validatedQuery', {
          value: result.data,
          writable: true,
          configurable: true,
        });
      } else {
        req[source] = result.data;
      }
    }

    if (errors.length > 0) {
      return next(ApiError.unprocessable('Some fields need fixing', { errors }));
    }

    return next();
  };
}

export default validate;

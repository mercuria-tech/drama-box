import type { ZodTypeAny, ZodError } from 'zod';
import type { Request, Response, NextFunction } from 'express';

export const validateRequest =
  (schema: ZodTypeAny) => (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = schema.parse({
        body: req.body,
        query: req.query,
        params: req.params,
      }) as { body?: any; query?: any; params?: any };
      // Update req with validated data
      if (result.body) req.body = result.body;
      if (result.query) req.query = result.query;
      if (result.params) req.params = result.params;
      return next();
    } catch (error) {
      const zodError = error as ZodError;
      return res.status(422).json({
        message: 'Validation failed',
        errors: zodError.issues.map((err) => ({
          path: err.path.join('.'),
          message: err.message,
        })),
      });
    }
  };


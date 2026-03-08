import { Request, Response, NextFunction } from 'express';
import { z, ZodSchema } from 'zod';

/**
 * Generic Zod v4 validation middleware factory.
 * Usage: router.post('/path', validate(mySchema), myController)
 *
 * On success: req.body is replaced with the parsed (coerced + trimmed) output.
 * On failure: responds 400 with a structured { field: message } errors map.
 */
export function validate<T>(schema: ZodSchema<T>) {
    return (req: Request, res: Response, next: NextFunction): void => {
        const result = schema.safeParse(req.body);

        if (!result.success) {
            const errors: Record<string, string> = {};
            for (const issue of result.error.issues) {
                const path = issue.path.length > 0 ? issue.path.join('.') : '_root';
                if (!errors[path]) {
                    errors[path] = issue.message;
                }
            }
            res.status(400).json({ error: 'Validation failed', details: errors });
            return;
        }

        req.body = result.data;
        next();
    };
}

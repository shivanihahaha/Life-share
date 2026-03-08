import { ParsedQs } from 'qs';

/**
 * Safely extract a single string value from a req.query parameter.
 * req.query values can be string | string[] | ParsedQs | ParsedQs[]
 */
export function queryString(value: string | string[] | ParsedQs | ParsedQs[] | undefined): string | undefined {
    if (typeof value === 'string') return value;
    if (Array.isArray(value) && typeof value[0] === 'string') return value[0] as string;
    return undefined;
}

// Central API fetch helper — automatically prepends the API base URL,
// attaches the JWT Authorization header, and handles token refresh on 401.

export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export interface ApiError {
    error: string;
    details?: Record<string, string>; // Zod validation errors
    status: number;
}

let isRefreshing = false;
let refreshSubscribers: ((token: string) => void)[] = [];

function onTokenRefreshed(token: string) {
    refreshSubscribers.forEach((cb) => cb(token));
    refreshSubscribers = [];
}

/** Try to get a new access token using the httpOnly refresh cookie. */
async function tryRefresh(): Promise<string | null> {
    try {
        const res = await fetch(`${API_URL}/api/v1/auth/refresh`, {
            method: 'POST',
            credentials: 'include', // sends the httpOnly cookie
        });
        if (!res.ok) return null;
        const data: { token: string } = await res.json();
        return data.token;
    } catch {
        return null;
    }
}

export async function apiFetch<T = unknown>(
    path: string,
    options: RequestInit = {}
): Promise<T> {
    const token = localStorage.getItem('token');

    const makeRequest = async (accessToken: string | null) => {
        const headers: HeadersInit = {
            'Content-Type': 'application/json',
            ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
            ...(options.headers || {}),
        };
        return fetch(`${API_URL}${path}`, {
            ...options,
            headers,
            credentials: 'include', // always include cookies for refresh endpoint
        });
    };

    let response = await makeRequest(token);

    // ── Auto-refresh on 401 ──────────────────────────────────────────────────
    if (response.status === 401 && token) {
        if (isRefreshing) {
            // Queue this request until the ongoing refresh finishes
            return new Promise<T>((resolve, reject) => {
                refreshSubscribers.push(async (newToken: string) => {
                    try {
                        const retryRes = await makeRequest(newToken);
                        const retryData = await retryRes.json();
                        if (!retryRes.ok) {
                            const err: ApiError = { error: retryData.error || 'Request failed', status: retryRes.status };
                            reject(err);
                        } else {
                            resolve(retryData as T);
                        }
                    } catch (e) {
                        reject(e);
                    }
                });
            });
        }

        isRefreshing = true;
        const newToken = await tryRefresh();
        isRefreshing = false;

        if (newToken) {
            localStorage.setItem('token', newToken);
            onTokenRefreshed(newToken);
            response = await makeRequest(newToken);
        } else {
            // Refresh failed — clear local token; AuthContext will handle UI
            localStorage.removeItem('token');
            const err: ApiError = { error: 'Session expired. Please log in again.', status: 401 };
            throw err;
        }
    }

    const data = await response.json();

    if (!response.ok) {
        const err: ApiError = {
            error: data.error || 'Request failed',
            details: data.details,
            status: response.status,
        };
        throw err;
    }

    return data as T;
}

type AccessTokenProvider = () => Promise<string>;

let getAccessToken: AccessTokenProvider | null = null;
let sessionVersion = 0;
const API_BASE = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080').replace(/\/+$/, '');

function requestUrl(path: string): string {
    const apiRoot = globalThis.window?.mateConfig?.apiRootUrl?.replace(/\/+$/, '');
    // Choreo's invoke URL already maps to the backend's /api service root.
    return apiRoot ? `${apiRoot}${path.replace(/^\/api(?=\/|$)/, '')}` : `${API_BASE}${path}`;
}

export const initApiClient = (provider: AccessTokenProvider | null) => {
    getAccessToken = provider;
    sessionVersion++;
};

export class ApiError extends Error {
    constructor(public readonly status: number, message: string) {
        super(message);
        this.name = 'ApiError';
    }
}

async function request<T>(method: string, path: string, body?: unknown, signal?: AbortSignal): Promise<T> {
    signal?.throwIfAborted();
    if (!getAccessToken) throw new ApiError(401, 'Please sign in to continue.');
    const version = sessionVersion;
    // Ask the SDK for a token for every request so refreshed tokens are used.
    const token = await getAccessToken();
    signal?.throwIfAborted();
    if (!token || version !== sessionVersion) throw new ApiError(401, 'Please sign in to continue.');

    const headers: Record<string, string> = { Authorization: `Bearer ${token}` };
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    const response = await fetch(requestUrl(path), {
        method, headers, body: body === undefined ? undefined : JSON.stringify(body), signal
    });
    if (!response.ok) {
        const error = await response.json().catch(() => null);
        throw new ApiError(response.status, error?.message || response.statusText || `API error: ${response.status}`);
    }
    if (response.status === 204) return undefined as T;
    return response.json() as Promise<T>;
}

export const api = {
    get: <T>(path: string, signal?: AbortSignal) => request<T>('GET', path, undefined, signal),
    post: <T = void>(path: string, body?: unknown) => request<T>('POST', path, body),
    put: <T = void>(path: string, body?: unknown) => request<T>('PUT', path, body),
    delete: <T = void>(path: string) => request<T>('DELETE', path)
};

export const pathId = (id: string) => encodeURIComponent(id);

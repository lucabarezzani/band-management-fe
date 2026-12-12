const BASE_URL = `${import.meta.env.VITE_API_URL}/api`;
export const TOKEN_KEY = 'token';

export class ApiError extends Error {
    constructor(status, message, fieldErrors = {}) {
        super(message);
        this.name = 'ApiError';
        this.status = status;          // 0 = server non raggiungibile
        this.fieldErrors = fieldErrors; // { campo: messaggio }
    }
}

let onUnauthorized = () => {};
export function setUnauthorizedHandler(handler) {
    onUnauthorized = handler;
}

function buildUrl(path, params) {
    console.log(BASE_URL + path);
    const url = new URL(BASE_URL + path);
    if (params) {
        Object.entries(params).forEach(([key, value]) => {
            if (value === undefined || value === null || value === '') return;
            // es. sort: ['startAt,asc', 'title,asc']
            (Array.isArray(value) ? value : [value]).forEach((v) => url.searchParams.append(key, v));
        });
    }
    return url;
}

async function request(path, { method = 'GET', body, params, auth = true, raw = false, signal } = {}) {
    const headers = { Accept: 'application/json' };
    const token = localStorage.getItem(TOKEN_KEY);
    const sendToken = auth && Boolean(token);
    if (sendToken) headers.Authorization = `Bearer ${token}`;

    let payload;
    if (body instanceof FormData) {
        payload = body;
    } else if (body !== undefined) {
        headers['Content-Type'] = 'application/json';
        payload = JSON.stringify(body);
    }

    let res;
    try {
        res = await fetch(buildUrl(path, params), { method, headers, body: payload, signal });
    } catch (err) {
        if (err.name === 'AbortError') throw err; // richiesta annullata dal cleanup di useEffect
        throw new ApiError(0, 'Impossibile contattare il server');
    }

    if (!res.ok) {
        let data = null;
        try {
            data = await res.json();
        } catch {
            console.log("Errore")
        }

        // 401
        if (res.status === 401 && sendToken) onUnauthorized();

        let message;
        if (res.status === 403) message = 'Non autorizzato'
        else if (res.status === 400) message = 'Richiesta non accettata dal server. messaggio: ' + data.message;
        else "Errore del server. Contattare l'amministratore";
        // 400
        // 500
        throw new ApiError(res.status, message, data?.errors ?? {});
    }

    if (raw) return res; // per i blob (PDF)
    if (res.status === 204) return null;
    const text = await res.text();
    return text ? JSON.parse(text) : null;
}

export const api = {
    get: (path, options) => request(path, options),
    post: (path, body, options) => request(path, { ...options, method: 'POST', body }),
    put: (path, body, options) => request(path, { ...options, method: 'PUT', body }),
    patch: (path, body, options) => request(path, { ...options, method: 'PATCH', body }),
    delete: (path, options) => request(path, { ...options, method: 'DELETE' }),

    // PDF protetti: fetch con token, poi URL.createObjectURL(blob)
    blob: async (path, options) => (await request(path, { ...options, raw: true })).blob(),
};
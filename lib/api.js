// Клиентская обёртка над fetch для API портала.
export class ApiError extends Error {
  constructor(code, status, field) {
    super(code);
    this.code = code;
    this.status = status;
    this.field = field;
  }
}

export async function api(url, { method = 'GET', body } = {}) {
  let res;
  try {
    res = await fetch(url, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      cache: 'no-store',
    });
  } catch {
    throw new ApiError('network', 0);
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && typeof window !== 'undefined' && !url.includes('/api/auth/')) {
      window.location.href = '/';
    }
    throw new ApiError(data.error || 'network', res.status, data.field);
  }
  return data;
}

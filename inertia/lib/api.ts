export class ApiError extends Error {
  status: number
  fields: string[]

  constructor(message: string, status: number, fields: string[] = []) {
    super(message)
    this.status = status
    this.fields = fields
  }
}

export async function apiGet<T>(path: string): Promise<T> {
  return apiRequest<T>(path, { method: 'GET' })
}

export async function apiSend<T>(path: string, method: 'POST' | 'PATCH' | 'DELETE', body: unknown): Promise<T> {
  return apiRequest<T>(path, {
    method,
    body: JSON.stringify(body),
    headers: { 'Content-Type': 'application/json' },
  })
}

export async function apiSendForm<T>(path: string, method: 'POST' | 'PATCH', body: FormData): Promise<T> {
  return apiRequest<T>(path, {
    method,
    body,
  })
}

async function apiRequest<T>(path: string, init: RequestInit): Promise<T> {
  const headers = new Headers(init.headers)
  headers.set('Accept', 'application/json')
  const response = await fetch(path, {
    ...init,
    credentials: 'same-origin',
    headers,
  })

  if (!response.ok) {
    if (response.status === 401 && path.startsWith('/api/admin')) {
      window.location.href = '/admin/login'
    }

    let message = `${init.method || 'GET'} ${path} failed`
    let fields: string[] = []
    try {
      const payload = (await response.json()) as { message?: string; errors?: { field?: string }[] }
      if (payload.message) {
        message = payload.message
      }
      if (Array.isArray(payload.errors)) {
        fields = payload.errors.flatMap(({ field }) => typeof field === 'string' ? [field] : [])
      }
    } catch {
      // Ignore JSON parsing errors on non-JSON responses.
    }

    throw new ApiError(message, response.status, fields)
  }

  if (response.status === 204) {
    return {} as T
  }

  return response.json() as Promise<T>
}

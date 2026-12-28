export type ApiCallResult<TData> =
  | {
      readonly ok: true;
      readonly data: TData;
      readonly status: number;
    }
  | {
      readonly ok: false;
      readonly message: string;
      readonly code?: string;
      readonly fieldErrors?: Readonly<Record<string, readonly string[]>>;
      readonly status: number;
    };

interface RawApiErrorPayload {
  readonly ok?: boolean;
  readonly data?: unknown;
  readonly code?: string;
  readonly message?: string;
  readonly fieldErrors?: Record<string, string[]>;
  readonly error?: {
    readonly code?: string;
    readonly message?: string;
  };
}

export async function apiRequest<TData>(
  url: string,
  init: RequestInit = {},
): Promise<ApiCallResult<TData>> {
  const isFormData = typeof FormData !== "undefined" && init.body instanceof FormData;
  const headers = new Headers(init.headers);
  if (!isFormData && init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (!headers.has("Cache-Control")) {
    headers.set("Cache-Control", "no-cache, no-store, must-revalidate");
  }
  if (!headers.has("Pragma")) {
    headers.set("Pragma", "no-cache");
  }

  try {
    const response = await fetch(url, {
      ...init,
      cache: init.cache ?? "no-store",
      credentials: init.credentials ?? "same-origin",
      headers,
    });

    const payload = (await response.json().catch(() => null)) as RawApiErrorPayload | null;

    if (!response.ok || !payload?.ok) {
      return {
        ok: false,
        status: response.status,
        code: payload?.code ?? payload?.error?.code,
        message:
          payload?.message ??
          payload?.error?.message ??
          `Permintaan gagal (status ${response.status}).`,
        fieldErrors: payload?.fieldErrors,
      };
    }

    return {
      ok: true,
      data: payload.data as TData,
      status: response.status,
    };
  } catch {
    return {
      ok: false,
      status: 0,
      message: "Terjadi kesalahan jaringan. Periksa koneksi internet Anda.",
    };
  }
}

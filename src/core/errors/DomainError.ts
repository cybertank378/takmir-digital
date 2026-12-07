export class DomainError extends Error {
  readonly code: string;
  readonly statusCode: number;
  readonly details?: Readonly<Record<string, unknown>>;

  constructor(
    code: string,
    message: string,
    statusCode = 400,
    details?: Readonly<Record<string, unknown>>,
  ) {
    super(message);
    this.name = new.target.name;
    this.code = code;
    this.statusCode = statusCode;
    this.details = details;
  }
}

export class UnauthorizedError extends DomainError {
  constructor(message = "Autentikasi diperlukan") {
    super("UNAUTHORIZED", message, 401);
  }
}

export class ForbiddenError extends DomainError {
  constructor(message = "Anda tidak memiliki izin untuk aksi ini") {
    super("FORBIDDEN", message, 403);
  }
}

export class NotFoundError extends DomainError {
  constructor(message = "Data tidak ditemukan") {
    super("NOT_FOUND", message, 404);
  }
}

export class ConflictError extends DomainError {
  constructor(message = "Data sudah ada atau terjadi konflik") {
    super("CONFLICT", message, 409);
  }
}

export class OptimisticLockError extends DomainError {
  constructor(
    message = "Data telah diperbarui oleh pengguna lain. Muat ulang halaman sebelum menyimpan.",
  ) {
    super("OPTIMISTIC_LOCK_ERROR", message, 409);
  }
}

export class RateLimitError extends DomainError {
  constructor(message = "Terlalu banyak percobaan. Silakan coba lagi beberapa saat lagi.") {
    super("RATE_LIMITED", message, 429);
  }
}

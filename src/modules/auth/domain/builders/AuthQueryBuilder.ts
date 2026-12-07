export interface AuthIdentifierQuery {
  readonly normalizedIdentifier: string;
}

export function buildAuthIdentifierQuery(identifier: string): AuthIdentifierQuery {
  return {
    normalizedIdentifier: identifier.trim().toLowerCase(),
  };
}

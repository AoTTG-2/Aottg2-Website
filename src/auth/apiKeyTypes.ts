export type ApiKeyStatus = "active" | "rotating" | "expired" | "revoked";

export interface ApiKeyResponse {
  id: string;
  name: string;
  keyPrefix: string;
  status: ApiKeyStatus;
  createdAt: string;
  expiresAt: string | null;
  revokedAt: string | null;
  rotatedAt: string | null;
  lastUsedAt: string | null;
  lastUsedIpAddress: string | null;
  previousSecretExpiresAt: string | null;
}

export interface ApiKeySecretResponse {
  key: ApiKeyResponse;
  secret: string;
}

export interface ApiKeyListResponse {
  keys: ApiKeyResponse[];
}

export interface CreateApiKeyRequest {
  name: string;
  expiresInDays: number | null;
}

export interface UpdateApiKeyRequest {
  name?: string | null;
  expiresInDays?: number | null;
  clearExpiry?: boolean | null;
}

export interface RotateApiKeyRequest {
  graceMinutes: number;
}

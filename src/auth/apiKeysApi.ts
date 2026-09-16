import { request } from "./api";
import type { ErrorResponse } from "./types";
import type {
  ApiKeyListResponse,
  ApiKeyResponse,
  ApiKeySecretResponse,
  CreateApiKeyRequest,
  RotateApiKeyRequest,
  UpdateApiKeyRequest,
} from "./apiKeyTypes";

export const apiKeysApi = {
  list: (signal?: AbortSignal) =>
    request<ApiKeyListResponse & ErrorResponse>("/admin/api-keys", { signal }),

  create: (body: CreateApiKeyRequest) =>
    request<ApiKeySecretResponse & ErrorResponse>("/admin/api-keys", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  update: (id: string, body: UpdateApiKeyRequest) =>
    request<ApiKeyResponse & ErrorResponse>(`/admin/api-keys/${id}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    }),

  rotate: (id: string, body: RotateApiKeyRequest) =>
    request<ApiKeySecretResponse & ErrorResponse>(`/admin/api-keys/${id}/rotate`, {
      method: "POST",
      body: JSON.stringify(body),
    }),

  revoke: (id: string) =>
    request<ApiKeyResponse & ErrorResponse>(`/admin/api-keys/${id}/revoke`, { method: "POST" }),

  remove: (id: string) =>
    request<ErrorResponse>(`/admin/api-keys/${id}`, { method: "DELETE" }),
};

import { useCallback, useEffect, useState } from "react";
import { toast } from "@aottg2/ui";
import { apiKeysApi } from "../../../auth/apiKeysApi";
import type { ApiKeyResponse, ApiKeySecretResponse } from "../../../auth/apiKeyTypes";
import type { AdminSection } from "../types";

export type ApiKeyFormMode = "create" | "edit" | null;

export function useAdminApiKeys(canRead: boolean, canManage: boolean, canReadAudits: boolean, section: AdminSection, refetchAudits: () => void) {
  const [keys, setKeys] = useState<ApiKeyResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const [formMode, setFormMode] = useState<ApiKeyFormMode>(null);
  const [editingKey, setEditingKey] = useState<ApiKeyResponse | null>(null);
  const [name, setName] = useState("");
  const [expiresInDays, setExpiresInDays] = useState("");

  const [rotatingKey, setRotatingKey] = useState<ApiKeyResponse | null>(null);
  const [graceMinutes, setGraceMinutes] = useState("0");

  const [revokeTarget, setRevokeTarget] = useState<ApiKeyResponse | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ApiKeyResponse | null>(null);
  const [revealed, setRevealed] = useState<ApiKeySecretResponse | null>(null);

  useEffect(() => {
    if (!canRead || section !== "api-keys") return;

    const controller = new AbortController();
    setLoading(true);
    setError("");

    apiKeysApi.list(controller.signal)
      .then(({ ok, data }) => {
        if (controller.signal.aborted) return;
        if (!ok) {
          setError(data.error ?? "Could not load API keys.");
          return;
        }
        setKeys(data.keys ?? []);
      })
      .catch((err: unknown) => {
        if (!controller.signal.aborted) setError(err instanceof Error ? err.message : "Could not load API keys.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [canRead, refreshKey, section]);

  const refetchKeys = useCallback(() => setRefreshKey((value) => value + 1), []);

  const revealAfterClose = useCallback((secret: ApiKeySecretResponse) => {
    window.setTimeout(() => setRevealed(secret), 250);
  }, []);

  const afterMutation = useCallback(() => {
    refetchKeys();
    if (canReadAudits) refetchAudits();
  }, [canReadAudits, refetchAudits, refetchKeys]);

  function openCreate() {
    setEditingKey(null);
    setName("");
    setExpiresInDays("");
    setFormMode("create");
  }

  function openEdit(key: ApiKeyResponse) {
    setEditingKey(key);
    setName(key.name);
    setExpiresInDays("");
    setFormMode("edit");
  }

  function openRotate(key: ApiKeyResponse) {
    setRotatingKey(key);
    setGraceMinutes("0");
  }

  function parseExpiry() {
    const trimmed = expiresInDays.trim();
    if (trimmed.length === 0) return null;
    const parsed = Number(trimmed);
    return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : null;
  }

  async function saveForm() {
    if (!canManage) return;
    setSaving(true);

    try {
      if (formMode === "create") {
        const { ok, data } = await apiKeysApi.create({ name: name.trim(), expiresInDays: parseExpiry() });
        if (!ok) {
          toast.error(data.error ?? "Could not create API key.");
          return;
        }
        setFormMode(null);
        revealAfterClose(data);
        toast.success("API key created.");
        afterMutation();
        return;
      }

      if (formMode === "edit" && editingKey) {
        const { ok, data } = await apiKeysApi.update(editingKey.id, {
          name: name.trim(),
          expiresInDays: parseExpiry(),
        });
        if (!ok) {
          toast.error(data.error ?? "Could not update API key.");
          return;
        }
        setFormMode(null);
        toast.success("API key updated.");
        afterMutation();
      }
    } finally {
      setSaving(false);
    }
  }

  async function clearExpiry(key: ApiKeyResponse) {
    if (!canManage) return;
    setSaving(true);
    try {
      const { ok, data } = await apiKeysApi.update(key.id, { clearExpiry: true });
      if (!ok) {
        toast.error(data.error ?? "Could not update API key.");
        return;
      }
      toast.success("Expiry removed.");
      afterMutation();
    } finally {
      setSaving(false);
    }
  }

  async function confirmRotate() {
    if (!canManage || !rotatingKey) return;
    setSaving(true);
    try {
      const parsed = Number(graceMinutes);
      const { ok, data } = await apiKeysApi.rotate(rotatingKey.id, {
        graceMinutes: Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : 0,
      });
      if (!ok) {
        toast.error(data.error ?? "Could not rotate API key.");
        return;
      }
      setRotatingKey(null);
      revealAfterClose(data);
      toast.success("API key rotated.");
      afterMutation();
    } finally {
      setSaving(false);
    }
  }

  async function confirmRevoke() {
    if (!canManage || !revokeTarget) return;
    setSaving(true);
    try {
      const { ok, data } = await apiKeysApi.revoke(revokeTarget.id);
      if (!ok) {
        toast.error(data.error ?? "Could not revoke API key.");
        return;
      }
      toast.success("API key revoked.");
      afterMutation();
    } finally {
      setRevokeTarget(null);
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!canManage || !deleteTarget) return;
    setSaving(true);
    try {
      const { ok, data } = await apiKeysApi.remove(deleteTarget.id);
      if (!ok) {
        toast.error(data.error ?? "Could not delete API key.");
        return;
      }
      toast.success("API key deleted.");
      afterMutation();
    } finally {
      setDeleteTarget(null);
      setSaving(false);
    }
  }

  return {
    keys,
    loading,
    saving,
    error,
    formMode,
    editingKey,
    name,
    expiresInDays,
    rotatingKey,
    graceMinutes,
    revokeTarget,
    deleteTarget,
    revealed,
    clearExpiry,
    confirmDelete,
    confirmRevoke,
    confirmRotate,
    openCreate,
    openEdit,
    openRotate,
    refetchKeys,
    saveForm,
    setDeleteTarget,
    setExpiresInDays,
    setFormMode,
    setGraceMinutes,
    setName,
    setRevealed,
    setRevokeTarget,
    setRotatingKey,
  };
}

import { Badge, Button, Card, CardContent, CardDescription, CardHeader, CardTitle, EmptyState, Spinner } from "@aottg2/ui";
import type { ApiKeyResponse, ApiKeyStatus } from "../../../auth/apiKeyTypes";
import { ApiKeyUsageGuide } from "../components/ApiKeyUsageGuide";
import type { BadgeVariant } from "../types";
import { formatAuditTimestamp } from "../utils/format";

const STATUS_LABEL: Record<ApiKeyStatus, string> = {
  active: "Active",
  rotating: "Rotating",
  expired: "Expired",
  revoked: "Revoked",
};

const STATUS_VARIANT: Record<ApiKeyStatus, BadgeVariant> = {
  active: "secondary",
  rotating: "textured",
  expired: "outline",
  revoked: "destructive",
};

export function ApiKeysSection({
  canManage,
  error,
  keys,
  loading,
  saving,
  onClearExpiry,
  onCreate,
  onDelete,
  onEdit,
  onRefresh,
  onRevoke,
  onRotate,
}: {
  canManage: boolean;
  error: string;
  keys: ApiKeyResponse[];
  loading: boolean;
  saving: boolean;
  onClearExpiry: (key: ApiKeyResponse) => void;
  onCreate: () => void;
  onDelete: (key: ApiKeyResponse) => void;
  onEdit: (key: ApiKeyResponse) => void;
  onRefresh: () => void;
  onRevoke: (key: ApiKeyResponse) => void;
  onRotate: (key: ApiKeyResponse) => void;
}) {
  return (
    <>
      <Card className="border-border bg-card text-card-foreground">
        <CardHeader>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <CardTitle>API keys</CardTitle>
              <CardDescription className="mt-2">
                Long-lived keys that call the Accounts API as your account, without a browser login.
              </CardDescription>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="secondary" onClick={onRefresh}>Refresh</Button>
              {canManage ? <Button type="button" onClick={onCreate}>New API key</Button> : null}
            </div>
          </div>
        </CardHeader>
      </Card>

      <ApiKeyUsageGuide />

      {loading ? (
        <div className="flex min-h-48 items-center justify-center p-6"><Spinner label="Loading API keys" /></div>
      ) : error ? (
        <EmptyState title="Could not load API keys" description={error} action={<Button type="button" onClick={onRefresh}>Try again</Button>} />
      ) : keys.length === 0 ? (
        <EmptyState
          title="No API keys yet"
          description="Create a key to call the Accounts API from a script, a bot, or CI."
          action={canManage ? <Button type="button" onClick={onCreate}>New API key</Button> : undefined}
        />
      ) : (
        <div className="space-y-3">
          {keys.map((key) => (
            <Card key={key.id} className="border-border bg-card text-card-foreground">
              <CardContent className="flex flex-wrap items-start justify-between gap-4 p-4">
                <div className="min-w-0 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium">{key.name}</span>
                    <Badge variant={STATUS_VARIANT[key.status]}>{STATUS_LABEL[key.status]}</Badge>
                    <code className="font-mono text-xs text-muted-foreground">{key.keyPrefix}&bull;&bull;&bull;&bull;&bull;&bull;</code>
                  </div>
                  <dl className="grid gap-x-6 gap-y-1 text-sm text-muted-foreground sm:grid-cols-2">
                    <div className="flex gap-2"><dt>Created</dt><dd>{formatAuditTimestamp(key.createdAt)}</dd></div>
                    <div className="flex gap-2"><dt>Expires</dt><dd>{key.expiresAt ? formatAuditTimestamp(key.expiresAt) : "Never"}</dd></div>
                    <div className="flex gap-2"><dt>Last used</dt><dd>{key.lastUsedAt ? formatAuditTimestamp(key.lastUsedAt) : "Never"}</dd></div>
                    <div className="flex gap-2"><dt>Last IP</dt><dd>{key.lastUsedIpAddress ?? "—"}</dd></div>
                    {key.previousSecretExpiresAt ? (
                      <div className="flex gap-2 sm:col-span-2">
                        <dt>Previous key valid until</dt>
                        <dd>{formatAuditTimestamp(key.previousSecretExpiresAt)}</dd>
                      </div>
                    ) : null}
                  </dl>
                </div>
                {canManage ? (
                  <div className="flex flex-wrap gap-2">
                    <Button type="button" variant="secondary" className="h-8 px-3 text-xs" disabled={saving} onClick={() => onEdit(key)}>Edit</Button>
                    {key.expiresAt ? (
                      <Button type="button" variant="secondary" className="h-8 px-3 text-xs" disabled={saving} onClick={() => onClearExpiry(key)}>Remove expiry</Button>
                    ) : null}
                    {key.status !== "revoked" ? (
                      <>
                        <Button type="button" variant="secondary" className="h-8 px-3 text-xs" disabled={saving} onClick={() => onRotate(key)}>Rotate</Button>
                        <Button type="button" variant="secondary" className="h-8 px-3 text-xs" disabled={saving} onClick={() => onRevoke(key)}>Revoke</Button>
                      </>
                    ) : null}
                    <Button type="button" variant="destructive" className="h-8 px-3 text-xs" disabled={saving} onClick={() => onDelete(key)}>Delete</Button>
                  </div>
                ) : null}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}

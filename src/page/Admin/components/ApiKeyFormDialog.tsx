import { Button, Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, Input, Label } from "@aottg2/ui";
import type { ApiKeyResponse } from "../../../auth/apiKeyTypes";
import { ADMIN_DIALOG_SCROLL_CLASS } from "../constants";
import type { ApiKeyFormMode } from "../hooks/useAdminApiKeys";

export function ApiKeyFormDialog({
  editingKey,
  expiresInDays,
  mode,
  name,
  saving,
  onExpiresInDays,
  onMode,
  onName,
  onSave,
}: {
  editingKey: ApiKeyResponse | null;
  expiresInDays: string;
  mode: ApiKeyFormMode;
  name: string;
  saving: boolean;
  onExpiresInDays: (value: string) => void;
  onMode: (mode: ApiKeyFormMode) => void;
  onName: (value: string) => void;
  onSave: () => void;
}) {
  const isCreate = editingKey === null;

  return (
    <Dialog open={mode !== null} onOpenChange={(open) => !open && onMode(null)}>
      <DialogContent className={ADMIN_DIALOG_SCROLL_CLASS}>
        <DialogHeader>
          <DialogTitle>{isCreate ? "Create API key" : "Edit API key"}</DialogTitle>
          <DialogDescription>
            {isCreate
              ? "The key inherits your account's permissions. Give it a name you will recognise in the audit log."
              : "Rename the key or change when it expires."}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="apiKeyName">Name</Label>
            <Input
              id="apiKeyName"
              value={name}
              maxLength={64}
              placeholder="ci-deploy-bot"
              onChange={(event) => onName(event.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="apiKeyExpiry">Expires in (days)</Label>
            <Input
              id="apiKeyExpiry"
              value={expiresInDays}
              inputMode="numeric"
              placeholder={isCreate ? "Leave blank for no expiry" : "Leave blank to keep current expiry"}
              onChange={(event) => onExpiresInDays(event.target.value)}
            />
            <p className="text-sm text-muted-foreground">Short-lived keys limit the damage of a leak. 90 days is a sensible default.</p>
          </div>
        </div>
        <DialogFooter>
          <Button type="button" variant="secondary" onClick={() => onMode(null)}>Cancel</Button>
          <Button type="button" disabled={saving || name.trim().length === 0} onClick={onSave}>
            {saving ? "Saving..." : isCreate ? "Create key" : "Save changes"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

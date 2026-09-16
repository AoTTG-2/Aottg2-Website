import { useState } from "react";
import { FiCheck, FiCopy } from "react-icons/fi";
import { Button, Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@aottg2/ui";
import type { ApiKeySecretResponse } from "../../../auth/apiKeyTypes";
import { ADMIN_DIALOG_SCROLL_CLASS } from "../constants";

export function ApiKeySecretDialog({
  revealed,
  onClose,
}: {
  revealed: ApiKeySecretResponse | null;
  onClose: () => void;
}) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    if (!revealed) return;
    try {
      await navigator.clipboard.writeText(revealed.secret);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <Dialog
      open={revealed !== null}
      onOpenChange={(open) => {
        if (!open) {
          setCopied(false);
          onClose();
        }
      }}
    >
      <DialogContent className={ADMIN_DIALOG_SCROLL_CLASS}>
        <DialogHeader>
          <DialogTitle>Copy your API key now</DialogTitle>
          <DialogDescription>
            This is the only time the full key is shown. Store it in your secret manager before closing this dialog.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="rounded-md border border-border bg-muted/40 p-3">
            <div className="text-xs uppercase tracking-wide text-muted-foreground">{revealed?.key.name}</div>
            <code className="mt-2 block break-all font-mono text-sm">{revealed?.secret}</code>
          </div>
          <Button type="button" variant="secondary" className="w-full gap-2" onClick={copy}>
            {copied ? <FiCheck /> : <FiCopy />}
            {copied ? "Copied" : "Copy key"}
          </Button>
          <p className="text-sm text-muted-foreground">
            Anyone holding this key can act as your account on the Accounts API. If it leaks, rotate or revoke it here immediately.
          </p>
        </div>
        <DialogFooter>
          <Button type="button" onClick={onClose}>Done</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

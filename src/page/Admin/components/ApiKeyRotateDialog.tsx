import { Button, Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, Label } from "@aottg2/ui";
import type { ApiKeyResponse } from "../../../auth/apiKeyTypes";
import { ADMIN_DIALOG_SCROLL_CLASS } from "../constants";

const GRACE_CHOICES = [
  { value: "0", label: "Immediately", hint: "Old key stops working the moment you rotate." },
  { value: "60", label: "1 hour", hint: "Enough time to redeploy a single service." },
  { value: "1440", label: "24 hours", hint: "Room for a scheduled release window." },
  { value: "10080", label: "7 days", hint: "For integrations you do not control directly." },
];

export function ApiKeyRotateDialog({
  graceMinutes,
  rotatingKey,
  saving,
  onGraceMinutes,
  onClose,
  onConfirm,
}: {
  graceMinutes: string;
  rotatingKey: ApiKeyResponse | null;
  saving: boolean;
  onGraceMinutes: (value: string) => void;
  onClose: () => void;
  onConfirm: () => void;
}) {
  return (
    <Dialog open={rotatingKey !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className={ADMIN_DIALOG_SCROLL_CLASS}>
        <DialogHeader>
          <DialogTitle>Rotate {rotatingKey?.name}</DialogTitle>
          <DialogDescription>
            A new secret is issued right away. Choose how long the current secret keeps working so callers can cut over.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <Label>Keep the old key alive for</Label>
          {GRACE_CHOICES.map((choice) => (
            <button
              key={choice.value}
              type="button"
              onClick={() => onGraceMinutes(choice.value)}
              className={`w-full rounded-md border p-3 text-left transition ${
                graceMinutes === choice.value ? "border-primary bg-primary/10" : "border-border hover:bg-muted/40"
              }`}
            >
              <div className="font-medium">{choice.label}</div>
              <div className="text-sm text-muted-foreground">{choice.hint}</div>
            </button>
          ))}
        </div>
        <DialogFooter>
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="button" disabled={saving} onClick={onConfirm}>{saving ? "Rotating..." : "Rotate key"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

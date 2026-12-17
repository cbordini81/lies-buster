import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Smartphone, Trash2 } from "lucide-react";
import { removeHandset } from "@/lib/deviceSessions";

// 17-2: the member's handsets, and the one button that frees a slot.
//
// Removing a handset here does not sign it out of anything it has saved; it
// releases the slot so a new phone can use the membership. The row the member
// is looking at on this phone is marked, so nobody removes the phone in their
// own hand by mistake.

function seen(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}

export default function ManageDevices({ open, onOpenChange, devices, current, onChanged }) {
  const [busy, setBusy] = useState(null);

  async function handleRemove(id) {
    setBusy(id);
    try {
      const res = await removeHandset(id);
      onChanged?.(res);
    } finally {
      setBusy(null);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Your phones</DialogTitle>
          <DialogDescription>
            A membership works on {devices?.length ? "up to three phones" : "three phones"}. Remove one to
            free a slot for a new phone.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2 pt-2">
          {(devices || []).map((d) => {
            const mine = d.device_key === current;
            return (
              <div
                key={d.id}
                className="flex items-center gap-3 rounded-xl border border-border/60 px-3 py-2.5"
              >
                <Smartphone className="h-4 w-4 shrink-0 text-muted-foreground" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-foreground">
                    {d.label || "Phone"}
                    {mine && <span className="ml-2 text-xs font-normal text-muted-foreground">this phone</span>}
                  </p>
                  {d.last_seen && (
                    <p className="text-xs text-muted-foreground">Last opened {seen(d.last_seen)}</p>
                  )}
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 shrink-0 text-muted-foreground hover:text-destructive"
                  disabled={busy === d.id}
                  onClick={() => handleRemove(d.id)}
                  aria-label={`Remove ${d.label || "phone"}`}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            );
          })}
          {!devices?.length && (
            <p className="py-4 text-center text-sm text-muted-foreground">No phones registered yet.</p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
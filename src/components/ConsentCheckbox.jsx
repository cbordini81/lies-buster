import React from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

/**
 * The sign-up acceptance the stores and privacy law both expect: a member
 * consciously agrees to the Terms of Use and the Privacy Policy before an
 * account is created. The policy pages open in a new tab so a half-filled
 * sign-up form is never lost.
 */
export default function ConsentCheckbox({ checked, onCheckedChange, id = "consent" }) {
  return (
    <div className="flex items-start gap-2.5 text-left">
      <Checkbox
        id={id}
        checked={checked}
        onCheckedChange={onCheckedChange}
        className="mt-0.5 shrink-0"
      />
      <Label
        htmlFor={id}
        className="text-xs font-normal leading-relaxed text-muted-foreground cursor-pointer"
      >
        I have read and agree to the{" "}
        <a
          href="/terms"
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary hover:underline underline-offset-2"
        >
          Terms of Use
        </a>{" "}
        and the{" "}
        <a
          href="/privacy"
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary hover:underline underline-offset-2"
        >
          Privacy Policy
        </a>
        , including how my information is collected and used.
      </Label>
    </div>
  );
}
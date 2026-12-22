import React from "react";
import { Checkbox } from "@/components/ui/checkbox";

/**
 * The sign-up acceptance the stores and privacy law both expect: a member
 * consciously agrees to the Terms of Use and the Privacy Policy before an
 * account is created.
 *
 * The policy links open in this same tab, on purpose. The app also ships inside
 * the iOS wrapper, where a new-tab link can silently do nothing — and a member
 * who cannot reach the policy has not really agreed to it. Tapping a policy
 * link also must not tick the box, so only the box itself records the choice.
 */
export default function ConsentCheckbox({ checked, onCheckedChange, id = "consent" }) {
  return (
    <div className="flex items-start gap-2.5 text-left">
      <Checkbox
        id={id}
        checked={checked}
        onCheckedChange={onCheckedChange}
        aria-label="I agree to the Terms of Use and Privacy Policy"
        className="mt-0.5 shrink-0"
      />
      <div className="text-xs leading-relaxed text-muted-foreground">
        I have read and agree to the{" "}
        <a
          href="/terms"
          className="text-primary hover:underline underline-offset-2"
        >
          Terms of Use
        </a>{" "}
        and the{" "}
        <a
          href="/privacy"
          className="text-primary hover:underline underline-offset-2"
        >
          Privacy Policy
        </a>
        , including how my information is collected and used.
      </div>
    </div>
  );
}
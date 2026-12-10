import React from "react";
import { Button } from "@/components/ui/button";

// The certificate Play asks for when it refuses a build signed with a key it does
// not hold for the app. The reset form wants it as a file, and copying one out of
// a build machine is where that step stalls, so it is offered here as a file
// straight from the bundle that was just sent.
export default function UploadCertificate({ pem, fingerprint }) {
  const download = () => {
    const url = URL.createObjectURL(new Blob([pem], { type: "application/x-pem-file" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "upload_certificate.pem";
    link.click();
    URL.revokeObjectURL(url);
  };

  const copy = async () => {
    await navigator.clipboard.writeText(pem);
  };

  return (
    <div className="mt-6 rounded-xl border border-amber-900/60 bg-amber-950/20 p-5">
      <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-amber-300">
        The certificate Play is asking for
      </p>
      <p className="mt-2 text-sm leading-relaxed text-neutral-200">
        Download this file and upload it in Play Console → App integrity → Upload key certificate → Request upload key
        reset. Once the reset is approved, the build you already have uploads without changes.
      </p>
      {fingerprint && (
        <p className="mt-2 text-xs text-neutral-400">
          Fingerprint: <span className="text-neutral-200">{fingerprint}</span>
        </p>
      )}
      <textarea
        readOnly
        value={pem}
        rows={5}
        className="mt-3 w-full rounded-lg border border-neutral-800 bg-neutral-950 p-3 font-mono text-[11px] leading-relaxed text-neutral-300"
      />
      <div className="mt-3 flex flex-wrap gap-2">
        <Button
          onClick={download}
          className="h-11 rounded-lg bg-amber-400 px-4 text-sm font-semibold text-black hover:bg-amber-300"
        >
          Download the certificate
        </Button>
        <Button
          onClick={copy}
          variant="outline"
          className="h-11 rounded-lg border-neutral-700 px-4 text-sm font-medium text-neutral-200"
        >
          Copy it
        </Button>
      </div>
    </div>
  );
}
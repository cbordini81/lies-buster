import React from "react";

// The print rules shared by every printable pack: each sheet breaks onto its
// own A4 page, and the workspace chrome (toolbars, jump lists) is dropped.
export default function PrintStyles() {
  return (
    <style>{`
      @media print {
        @page { size: A4; margin: 12mm; }
        html, body { background: #fff !important; }
        .tm-workspace { background: #fff !important; padding: 0 !important; }
        .tm-sheet {
          break-after: page;
          page-break-after: always;
          border: none !important;
          box-shadow: none !important;
          padding: 0 !important;
          margin: 0 !important;
        }
        .tm-sheet:last-of-type { break-after: auto; page-break-after: auto; }
      }
    `}</style>
  );
}
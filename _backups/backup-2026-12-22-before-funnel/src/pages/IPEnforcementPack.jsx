import React from "react";
import { Link } from "react-router-dom";
import { Download, ArrowLeft, FileText } from "lucide-react";
import PrintStyles from "@/components/trademark/PrintStyles";
import ProofOfUseLog from "@/components/ip/ProofOfUseLog";
import EnforcementSheets from "@/components/ip/EnforcementSheets";

// The pack that gets a copy of the name taken down: the order to work in, the
// store complaint texts, the letter to the developer, and the domain plan.
// Printable to PDF and kept beside the trade mark pack.
export default function IPEnforcementPack() {
  return (
    <div className="tm-workspace min-h-screen bg-neutral-200 px-3 py-6 sm:px-6 sm:py-10">
      <PrintStyles />

      <div className="mx-auto max-w-3xl">
        <div className="print:hidden mb-6 flex flex-col sm:flex-row sm:items-center gap-3">
          <Link to="/" className="inline-flex items-center gap-1.5 text-xs text-neutral-700 hover:text-neutral-900">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to the app
          </Link>
          <div className="sm:ml-auto flex items-center gap-2">
            <Link
              to="/trade-mark-pack"
              className="inline-flex items-center gap-2 rounded-full border border-neutral-400 bg-white px-4 py-2 text-xs font-semibold text-neutral-800 hover:bg-neutral-100 active:scale-95 transition"
            >
              <FileText className="w-3.5 h-3.5" /> Trade mark pack
            </Link>
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-full bg-neutral-900 px-4 py-2 text-xs font-semibold text-white hover:bg-neutral-800 active:scale-95 transition"
            >
              <Download className="w-3.5 h-3.5" /> Download / print as PDF
            </button>
          </div>
        </div>

        <p className="print:hidden mb-6 text-[11px] text-neutral-600 leading-relaxed">
          Five A4 pages. The log below is yours alone and never prints — it is the dated record the rest of the pack
          leans on.
        </p>

        <ProofOfUseLog />

        <EnforcementSheets />
      </div>
    </div>
  );
}
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ShieldCheck } from "lucide-react";
import OneTapDisclosure from "@/components/OneTapDisclosure";

// The same disclosure the Android app shows before the Accessibility switch, on
// an address of its own.
//
// Play reviews this use from a recording of the disclosure, and a recording is
// only possible if the screen can be reached on purpose. In the app it appears
// over the analyser the moment tap-to-bust is switched on; here it is the whole
// page, so it can be opened and recorded in one take without hunting for it.
// The words are the component's own — this page cannot drift from what the app
// shows, because it renders that component and nothing else.
export default function AccessibilityDisclosure() {
  const navigate = useNavigate();
  const [agreed, setAgreed] = useState(false);

  return (
    <div className="min-h-screen bg-neutral-950">
      {agreed ? (
        <div className="mx-auto max-w-md px-5 py-16 text-center">
          <ShieldCheck className="mx-auto h-6 w-6 text-gold-light" />
          <h1 className="mt-3 text-lg font-semibold tracking-tight text-white">
            Agreed
          </h1>
          <p className="mt-2 text-[13px] leading-relaxed text-neutral-400">
            In the installed app this is the point where Android's Accessibility settings
            open, and the Lies Buster switch is turned on there.
          </p>
          <button
            type="button"
            onClick={() => setAgreed(false)}
            className="mt-5 rounded-lg border border-neutral-800 px-4 py-2.5 text-[13px] font-medium text-neutral-300 active:scale-95"
          >
            Show the disclosure again
          </button>
        </div>
      ) : (
        <OneTapDisclosure onAgree={() => setAgreed(true)} onCancel={() => navigate("/")} />
      )}
    </div>
  );
}
import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import UploadCertificate from "@/components/UploadCertificate";

// Every state of this page carries a way out. It is a tool reached from the
// app, not a place to be stranded in, and the session check can fail or the
// visitor can turn out not to be the owner — both of those used to leave a
// screen with nothing on it but a sentence.
const BackToApp = () => (
  <Link
    to="/"
    className="inline-flex items-center gap-1.5 text-sm text-neutral-400 transition-colors hover:text-white"
  >
    <ArrowLeft className="h-4 w-4" />
    Back to the app
  </Link>
);

// The owner's release door.
//
// A built .aab cannot travel through a chat message, so the file is taken here
// instead: it is uploaded to the app's own private storage, and the Play upload
// function then puts those exact bytes on the internal and alpha tracks. The
// page is only a way in — every check that matters (owner only, the file, the
// release) is made on the server.
export default function ReleaseUpload() {
  const [role, setRole] = useState("");
  const [file, setFile] = useState(null);
  // A pasted address for the build, for when the file is somewhere else.
  const [link, setLink] = useState("");
  const [busy, setBusy] = useState(false);
  const [step, setStep] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  // The signing certificate, read from the bundle when Play refuses its key.
  const [cert, setCert] = useState(null);
  // A build Play already holds is not a failure, so it gets its own calm note
  // instead of the red "Google said no" panel.
  const [note, setNote] = useState("");
  // What the store is actually serving, read straight from Play.
  const [live, setLive] = useState(null);

  const loadStatus = async () => {
    try {
      const res = await base44.functions.invoke("play-upload-bundle", { status: true });
      if (res?.data?.ok) setLive(res.data);
    } catch (e) {
      // The readout is a convenience: it never blocks an upload.
    }
  };

  useEffect(() => {
    let alive = true;
    base44.auth
      .me()
      .then((u) => alive && setRole(u?.role || "user"))
      .catch(() => alive && setRole("user"));
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (role === "admin") loadStatus();
  }, [role]);

  const send = async () => {
    const pasted = link.trim();
    if (!file && !pasted) return;
    setBusy(true);
    setError("");
    setNote("");
    setResult(null);
    setCert(null);
    try {
      let file_uri = "";
      if (file) {
        setStep("Sending the bundle to your app's storage…");
        ({ file_uri } = await base44.integrations.Core.UploadPrivateFile({ file }));
      }
      setStep("Handing it to Google Play…");
      const res = await base44.functions.invoke("play-upload-bundle", {
        ...(file ? { file_uri } : { bundle_url: pasted }),
        release_notes: "Stability and crash fixes.",
      });
      if (res?.data?.already_present) setNote(res.data.message);
      else if (res?.data?.error) {
        setError(res.data.error);
        if (res.data.upload_certificate_pem) {
          setCert({ pem: res.data.upload_certificate_pem, fingerprint: res.data.fingerprint || "" });
        }
      } else setResult(res.data);
      loadStatus();
    } catch (e) {
      setError(e?.response?.data?.error || e?.message || "Something went wrong");
    } finally {
      setBusy(false);
      setStep("");
    }
  };

  if (!role) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-12">
        <BackToApp />
        <p className="mt-6 text-sm text-neutral-400">Checking who you are…</p>
      </div>
    );
  }

  if (role !== "admin") {
    return (
      <div className="mx-auto max-w-2xl px-6 py-12">
        <BackToApp />
        <p className="mt-6 text-sm text-neutral-400">This page belongs to the app's owner.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-6 py-12">
      <BackToApp />
      <h1 className="mt-6 text-2xl font-semibold text-white">Send a build to Google Play</h1>
      <p className="mt-3 text-sm leading-relaxed text-neutral-400">
        Choose the <span className="text-neutral-200">.aab</span> you built, or paste a link to it, then press the
        button. It goes to the internal and alpha tracks, so your testers get it. Nothing is installed on your phone from here — it is the
        same upload you would make in the Play Console, done for you.
      </p>

      {live && (
        <div className="mt-6 rounded-xl border border-neutral-800 bg-neutral-900 p-5">
          <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-neutral-400">
            On Play right now
          </p>
          <ul className="mt-2 space-y-1 text-sm text-neutral-300">
            {live.tracks
              .filter((t) => ["production", "beta", "alpha", "internal"].includes(t.track))
              .map((t) => (
                <li key={t.track}>
                  <span className="text-neutral-400">{t.track}:</span>{" "}
                  {t.releases.length
                    ? t.releases
                        .map((r) => `build ${r.version_codes.join(", ")} (${r.status})`)
                        .join(" · ")
                    : "nothing"}
                </li>
              ))}
          </ul>
          <p className="mt-3 text-xs leading-relaxed text-neutral-500">
            The build on your phone is this number, shown as the last part of the version in Settings → Apps →
            Lies Buster. If it is not the build you just sent, the new one has not reached the store yet.
          </p>
        </div>
      )}

      <div className="mt-8 rounded-xl border border-neutral-800 bg-neutral-900 p-6">
        <label className="block text-[12px] font-semibold uppercase tracking-[0.14em] text-amber-300" htmlFor="aab">
          The bundle
        </label>
        <input
          id="aab"
          type="file"
          accept=".aab,application/octet-stream"
          disabled={busy}
          onChange={(e) => {
            setFile(e.target.files?.[0] || null);
            setResult(null);
            setError("");
            setNote("");
          }}
          className="mt-3 block w-full cursor-pointer rounded-lg border border-neutral-800 bg-neutral-800/60 px-3 py-3 text-sm text-neutral-300 file:mr-3 file:rounded-md file:border-0 file:bg-neutral-700 file:px-3 file:py-1.5 file:text-sm file:text-white"
        />
        {file && (
          <p className="mt-2 text-xs text-neutral-400">
            {file.name} · {(file.size / 1048576).toFixed(1)} MB
          </p>
        )}

        <label
          className="mt-6 block text-[12px] font-semibold uppercase tracking-[0.14em] text-amber-300"
          htmlFor="aab-link"
        >
          Or paste a link to the build
        </label>
        <input
          id="aab-link"
          type="url"
          inputMode="url"
          disabled={busy}
          value={link}
          onChange={(e) => {
            setLink(e.target.value);
            setResult(null);
            setError("");
            setNote("");
          }}
          placeholder="https://…/app-release.aab"
          className="mt-3 block w-full rounded-lg border border-neutral-800 bg-neutral-800/60 px-3 py-3 text-sm text-neutral-200 placeholder:text-neutral-500"
        />
        <p className="mt-2 text-xs text-neutral-500">
          A file chosen above is used first. The link has to open the .aab itself, not a page about it.
        </p>

        <Button
          onClick={send}
          disabled={(!file && !link.trim()) || busy}
          className="mt-5 h-[52px] w-full rounded-xl bg-red-600 text-[16px] font-semibold text-white hover:bg-red-500 disabled:opacity-60"
        >
          {busy ? "Working…" : "Send it to Play"}
        </Button>

        {step && <p className="mt-4 text-sm text-neutral-400">{step}</p>}
      </div>

      {note && (
        <div className="mt-6 rounded-xl border border-amber-900/60 bg-amber-950/30 p-5">
          <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-amber-300">Already there</p>
          <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-amber-100">{note}</p>
        </div>
      )}

      {error && (
        <div className="mt-6 rounded-xl border border-red-900/60 bg-red-950/40 p-5">
          <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-red-300">Google said no</p>
          <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-red-100">{error}</p>
        </div>
      )}

      {cert && <UploadCertificate pem={cert.pem} fingerprint={cert.fingerprint} />}

      {result && (
        <div className="mt-6 rounded-xl border border-emerald-900/60 bg-emerald-950/30 p-5">
          <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-emerald-300">On Play</p>
          <p className="mt-2 text-sm text-emerald-100">
            Build code {result.version_code} is live on{" "}
            {(result.tracks || []).map((t) => t.track).join(" and ") || "no track"}.
          </p>
          {(result.tracks || []).some((t) => !t.ok) && (
            <ul className="mt-3 space-y-1 text-xs text-amber-200">
              {result.tracks.filter((t) => !t.ok).map((t) => (
                <li key={t.track}>
                  {t.track}: {t.error}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
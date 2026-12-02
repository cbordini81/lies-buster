import { useEffect, useRef } from "react";

// The Soro blog widget. Its embed is a loader script that fills the div with the
// id Soro expects, so the script is added to the page when the blog opens and
// removed when it closes: coming back to the page runs it again instead of
// leaving an empty box where the widget had been.
//
// Soro bakes the article list into that script and serves it with an hour of
// cache, so a post published in Soro could stay invisible here for an hour. The
// timestamp makes each visit ask for a freshly built copy, so a new post shows
// up on the next visit instead.
const SORO_TOKEN = "452caadf-c398-45bb-8e6e-dc4b0d5a92ba";

export default function SoroBlog() {
  const hostRef = useRef(null);

  useEffect(() => {
    const script = document.createElement("script");
    script.src = `https://app.trysoro.com/api/embed/${SORO_TOKEN}?t=${Date.now()}`;
    script.defer = true;
    document.body.appendChild(script);

    return () => {
      script.remove();
      if (hostRef.current) hostRef.current.innerHTML = "";
    };
  }, []);

  return (
    <div className="mt-8 min-h-[140px] rounded-2xl border border-neutral-800 bg-neutral-900/60 p-4">
      <div id="soro-blog" ref={hostRef}>
        {/* Shown only until Soro's own script fills this box: if the widget never
            loads, the page says so instead of leaving an empty space. */}
        <p className="py-8 text-center text-sm text-neutral-400">Loading posts…</p>
      </div>
    </div>
  );
}
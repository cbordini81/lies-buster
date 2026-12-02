import { useEffect, useRef } from "react";

// The Soro blog widget. Its embed is a loader script that fills the div with the
// id Soro expects, so the script is added to the page when the blog opens and
// removed when it closes: coming back to the page runs it again instead of
// leaving an empty box where the widget had been.
const SCRIPT_SRC = "https://app.trysoro.com/api/embed/452caadf-c398-45bb-8e6e-dc4b0d5a92ba";

export default function SoroBlog() {
  const hostRef = useRef(null);

  useEffect(() => {
    const script = document.createElement("script");
    script.src = SCRIPT_SRC;
    script.defer = true;
    document.body.appendChild(script);

    return () => {
      script.remove();
      if (hostRef.current) hostRef.current.innerHTML = "";
    };
  }, []);

  return <div id="soro-blog" ref={hostRef} className="mt-8" />;
}
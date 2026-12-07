import { useEffect, useState } from "react";

// A translated glossary is thousands of words, and only one language is ever
// read. The English wording lives in the component as the source; each other
// language is fetched as its own chunk, and only while that language is in use.
//
// Null means "not here yet", which every caller already treats as English, so a
// reader sees the source wording for the moment it takes the chunk to arrive
// instead of an empty panel.
export default function useGlossaryPack(lang, loaders) {
  const [pack, setPack] = useState(null);

  useEffect(() => {
    setPack(null);
    const load = loaders[lang];
    if (!load) return;
    let active = true;
    load()
      .then((loaded) => {
        if (active) setPack(loaded);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [lang, loaders]);

  return pack;
}
import { Image } from "@/components/ui/image";
import { LOGO_URL } from "@/components/BrandMark";

// The screen the app paints while it loads: the mark, the wordmark and the ring
// on the app's own black. index.html draws this same screen from the HTML itself
// so the page is never blank, and the app removes that copy as it mounts, so the
// two hand over without anything moving.
export default function BootScreen() {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-neutral-950">
      <span className="block h-14 w-14 overflow-hidden rounded-2xl shadow-lg shadow-black/40 ring-1 ring-amber-500/25">
        <Image src={LOGO_URL} alt="" className="h-full w-full" fittingType="fill" />
      </span>
      <span className="text-base font-semibold leading-none tracking-tight text-red-500">
        Lies Buster™
      </span>
      <span className="h-[22px] w-[22px] animate-spin rounded-full border-[3px] border-white/15 border-t-amber-400" />
    </div>
  );
}
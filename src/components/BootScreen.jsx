// The screen the app paints while it loads: the mark, the wordmark and the ring
// on the app's own black.
//
// index.html draws this same screen from the HTML itself, before any script
// runs, so the page is never blank. React then draws it again while the first
// screen's code arrives, and the two hand over. That handover is the first
// thing anyone sees, so the two copies have to be the same pixels: the mark
// below is a plain image tag pointing at the very URL the HTML already
// downloaded (a 112px copy, drawn at 56), so it comes straight out of the cache
// with no second request and no change on screen.
//
// It deliberately does not use the app's responsive Image component: that one
// measures its box, asks for its own resized copy and shows a blurred stand-in
// until the sharp one lands — which, at exactly this moment, is a logo that
// disappears and comes back blurred. Nothing is edited here and nothing needs
// cropping, so none of that buys anything.
const BOOT_LOGO =
  "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/1be59fbf7_davinci__image1__i_want_actual_binary_code_to_show_through2.png/v1/fill/w_112,h_112,al_c,q_90,usm_0.66_1.00_0.01,enc_webp,quality_auto/1be59fbf7_davinci__image1__i_want_actual_binary_code_to_show_through2.webp";

export default function BootScreen() {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-neutral-950">
      <span className="block h-14 w-14 overflow-hidden rounded-2xl shadow-lg shadow-black/40 ring-1 ring-amber-500/25">
        <img
          src={BOOT_LOGO}
          alt=""
          width="56"
          height="56"
          className="block h-full w-full object-cover"
        />
      </span>
      <span className="text-base font-semibold leading-none tracking-tight text-red-500">
        Lies Buster™
      </span>
      <span className="h-[22px] w-[22px] animate-spin rounded-full border-[3px] border-white/15 border-t-amber-400" />
    </div>
  );
}
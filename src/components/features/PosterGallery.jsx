import { Image } from "@/components/ui/image";

// The brand's own campaign artwork, shown as a gallery on the public tour page.
const POSTERS = [
  {
    src: "https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/02549933b4f00eaad77e43129a77f285_lies-buster-square-1200x1200.jpg",
    alt: "Read between the lines — the cracked golden mask on a crimson field, square campaign asset",
    box: "aspect-square",
  },
  {
    src: "https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/5fe4ccf2dec9352714322c5e6b7be165_lies-buster-landscape-1200x628.jpg",
    alt: "Read between the lines — the cracked golden mask and wordmark, wide campaign banner",
    box: "aspect-[1.91/1] sm:col-span-2",
  },
  {
    src: "https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/c92c9757e5fc18027f1c436ff434750d_lies-buster-portrait-960x1200.jpg",
    alt: "Read between the lines — the cracked golden mask above the wordmark, portrait campaign poster",
    box: "aspect-[4/5]",
  },
  {
    src: "https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/de427b8f7f2c45acd7f2307ad47faa69_every-lie-leaves-a-trace-4x3.jpg",
    alt: "Every lie leaves a trace — a cracked polygraph gauge lit from inside",
    box: "aspect-[4/3] sm:col-span-2",
  },
  {
    src: "https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/63c77a79766f5862da9c2647435916e3_someone-is-hiding-something.jpg",
    alt: "Someone is hiding something — a figure under a cracked clock face",
    box: "aspect-square",
  },
  {
    src: "https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/2bab997f1a7c4e0ad37c002b32925f81_expose-who-is-lying.png",
    alt: "Expose who is lying to you — a phone shattering in red light",
    box: "aspect-[4/3]",
  },
  {
    src: "https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/ac42bfee3b0befae093b95b81831aedc_break-free.jpg",
    alt: "Break free from the lies — a woman running from an exploding chain cage",
    box: "aspect-[4/3]",
  },
  {
    src: "https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/ef646d981461b860fbcd64ebb523d99c_lies-crack-more-than-glass.jpg",
    alt: "Lies crack more than glass — a device shattering in gold and red light",
    box: "aspect-video sm:col-span-2",
  },
  {
    src: "https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/07d7f785fd236e5b9fbc06a43fa8b709_unfolded.png",
    alt: "A folded phone cracking open beside a golden cracked clock face",
    box: "aspect-[4/3]",
  },
  {
    src: "https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/b5c019db5b2f87c2a8d2256b47749a72_every-lie-leaves-a-trace.png",
    alt: "Every lie leaves a trace — the cracked golden mask over binary code",
    box: "aspect-[4/3]",
  },
  {
    src: "https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/40bfd7293a5636ae7b588d1d1e267765_read-between-the-lines.png",
    alt: "Read between the lines — the golden mask beside the brand statement",
    box: "aspect-[2/1] sm:col-span-2",
  },
  // The five campaign posters, cut into the three shapes Google Ads accepts.
  {
    src: "https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/e53c891fdbb0b07056d451e18977df7f_lies-buster-hiding-something-square-1200x1200.jpg",
    alt: "Someone is hiding something — square 1200x1200",
    box: "aspect-square",
  },
  {
    src: "https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/b4ec310f5c60683703e9fcc69b4d3f71_lies-buster-hiding-something-landscape-1200x628.jpg",
    alt: "Someone is hiding something — wide 1200x628",
    box: "aspect-[1.91/1] sm:col-span-2",
  },
  {
    src: "https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/b5cade57e95657c719669b094cdc7ab3_lies-buster-hiding-something-portrait-960x1200.jpg",
    alt: "Someone is hiding something — portrait 960x1200",
    box: "aspect-[4/5]",
  },
  {
    src: "https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/52c9a79cd1bfb78205dda93a5e4a2518_lies-buster-every-lie-trace-gauge-square-1200x1200.jpg",
    alt: "Every lie leaves a trace, polygraph gauge — square 1200x1200",
    box: "aspect-square",
  },
  {
    src: "https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/a042c14cfe48f9100ae7e68e848f61ae_lies-buster-every-lie-trace-gauge-landscape-1200x628.jpg",
    alt: "Every lie leaves a trace, polygraph gauge — wide 1200x628",
    box: "aspect-[1.91/1] sm:col-span-2",
  },
  {
    src: "https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/2d717a438c8df530c754361f77e50769_lies-buster-every-lie-trace-gauge-portrait-960x1200.jpg",
    alt: "Every lie leaves a trace, polygraph gauge — portrait 960x1200",
    box: "aspect-[4/5]",
  },
  {
    src: "https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/d03890d99e25aacc1020db6fecf58928_lies-buster-break-free-square-1200x1200.jpg",
    alt: "Break free from the lies — square 1200x1200",
    box: "aspect-square",
  },
  {
    src: "https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/4fefb6be1b2da21a69e1f6015e178b3f_lies-buster-break-free-landscape-1200x628.jpg",
    alt: "Break free from the lies — wide 1200x628",
    box: "aspect-[1.91/1] sm:col-span-2",
  },
  {
    src: "https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/4d7dbc51ee7498084e16db82608272af_lies-buster-break-free-portrait-960x1200.jpg",
    alt: "Break free from the lies — portrait 960x1200",
    box: "aspect-[4/5]",
  },
  {
    src: "https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/85bbda0949025d0bad487eb1c0350291_lies-buster-expose-lying-square-1200x1200.jpg",
    alt: "Expose who is lying to you — square 1200x1200",
    box: "aspect-square",
  },
  {
    src: "https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/6f4f000b86904c6001ea4cd8fb26a48d_lies-buster-expose-lying-landscape-1200x628.jpg",
    alt: "Expose who is lying to you — wide 1200x628",
    box: "aspect-[1.91/1] sm:col-span-2",
  },
  {
    src: "https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/bef014e618b0783b14cdd2bea944be41_lies-buster-expose-lying-portrait-960x1200.jpg",
    alt: "Expose who is lying to you — portrait 960x1200",
    box: "aspect-[4/5]",
  },
  {
    src: "https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/04af14857f078596486b06913d26cac2_lies-buster-every-lie-trace-wide-square-1200x1200.jpg",
    alt: "Every lie leaves a trace, cracked gauge in brass — square 1200x1200",
    box: "aspect-square",
  },
  {
    src: "https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/86efdbecfcbf83903e0e7c611fdf9f93_lies-buster-every-lie-trace-wide-landscape-1200x628.jpg",
    alt: "Every lie leaves a trace, cracked gauge in brass — wide 1200x628",
    box: "aspect-[1.91/1] sm:col-span-2",
  },
  {
    src: "https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/971fb58cb85b9e1f366abb82f83b2074_lies-buster-every-lie-trace-wide-portrait-960x1200.jpg",
    alt: "Every lie leaves a trace, cracked gauge in brass — portrait 960x1200",
    box: "aspect-[4/5]",
  },
];

export default function PosterGallery() {
  return (
    <section className="mt-12">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-400">
        The artwork
      </p>
      <h2 className="mt-3 font-heading text-2xl font-semibold sm:text-3xl">
        Every lie leaves a trace
      </h2>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-neutral-400">
        The campaign art behind Lies Buster — the mask, the gauge, and the moment the
        story cracks open.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {POSTERS.map((poster) => (
          <div
            key={poster.src}
            className={`overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-900 ${poster.box}`}
          >
            <Image
              src={poster.src}
              alt={poster.alt}
              className="h-full w-full"
              fittingType="fill"
            />
          </div>
        ))}
      </div>
    </section>
  );
}
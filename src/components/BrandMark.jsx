import { Image } from "@/components/ui/image";

// The brand mark: the cracked gold mask. One file, so the top bar, the landing
// page and the public pages can never show different versions of the logo.
export const LOGO_URL = "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/1be59fbf7_davinci__image1__i_want_actual_binary_code_to_show_through2.png";

// The logo and the wordmark together, as one lockup. The box is a fixed size, so
// the mark never changes the height of the page while the image loads.
export default function BrandMark({ size = "md", className = "" }) {
  const box = size === "lg" ? "h-14 w-14 sm:h-16 sm:w-16 rounded-2xl" : "h-10 w-10 rounded-xl";
  const word = size === "lg" ? "text-xl sm:text-2xl" : "text-base";

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <div className={`${box} shrink-0 overflow-hidden ring-1 ring-amber-500/25 shadow-lg shadow-black/40`}>
        <Image src={LOGO_URL} alt="Lies Buster logo" className="h-full w-full" fittingType="fill" />
      </div>
      <span className={`${word} font-semibold tracking-tight leading-none text-red-500`}>
        Lies Buster™
      </span>
    </div>
  );
}
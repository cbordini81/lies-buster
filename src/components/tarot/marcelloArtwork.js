// Original 1909 Rider-Waite-Smith illustrations by Pamela Colman Smith.
// Public-domain scans, pinned to an immutable revision; all 78 files verified.
const SOURCE = "https://raw.githubusercontent.com/metabismuth/tarot-json/e6414a098acc87831a8953bca7576b033b2fda54/cards/";
const SUITS = { Wands: "w", Cups: "c", Swords: "s", Pentacles: "p" };
const RANKS = ["Ace", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Page", "Knight", "Queen", "King"];

export default function marcelloArtwork(card) {
  if (card.arcana === "Major") {
    return `${SOURCE}m${String(card.id - 1).padStart(2, "0")}.jpg`;
  }
  const rank = RANKS.indexOf(card.name.split(" of ")[0]) + 1;
  return `${SOURCE}${SUITS[card.suit]}${String(rank).padStart(2, "0")}.jpg`;
}
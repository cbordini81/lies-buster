// AI-generated Thoth-inspired artwork for the Magic Luna deck.
// 22 unique Major Arcana images + 4 suit images for the Minor Arcana.
// Style: dark royal purple/navy background, gold sacred geometry grid,
// esoteric 1920s occult art — generated from the user's reference image.

const MAJOR_ARTWORK = [
  "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/76b82d70e_generated_image.png", // 0. The Fool
  "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/ba8d5c610_generated_image.png", // 1. The Magus
  "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/ceef83f0c_generated_image.png", // 2. The Priestess
  "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/4cbbab613_generated_image.png", // 3. The Empress
  "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/4736eaae6_generated_image.png", // 4. The Emperor
  "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/f20a076ca_generated_image.png", // 5. The Hierophant
  "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/3c10a3485_generated_image.png", // 6. The Lovers
  "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/34573d56d_generated_image.png", // 7. The Chariot
  "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/a017381cd_generated_image.png", // 8. Adjustment
  "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/4c744592b_generated_image.png", // 9. The Hermit
  "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/b71f77541_generated_image.png", // 10. Fortune
  "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/0a5066589_generated_image.png", // 11. Lust
  "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/0575822fc_generated_image.png", // 12. The Hanged Man
  "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/7eba8d4a1_generated_image.png", // 13. Death
  "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/aa0dc7299_generated_image.png", // 14. Art
  "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/b8800d87a_generated_image.png", // 15. The Devil
  "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/27c2ea6c1_generated_image.png", // 16. The Tower
  "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/484f09952_generated_image.png", // 17. The Star
  "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/cfc183813_generated_image.png", // 18. The Moon
  "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/5cfd03a8e_generated_image.png", // 19. The Sun
  "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/6933acaca_generated_image.png", // 20. The Aeon
  "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/9004cd53f_generated_image.png", // 21. The Universe
];

const SUIT_ARTWORK = {
  Wands: "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/f5df8c142_generated_image.png",
  Cups: "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/4529bf285_generated_image.png",
  Swords: "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/d1c25e58e_generated_image.png",
  Disks: "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/f52fda4ba_generated_image.png",
};

export default function thothArtwork(card) {
  if (card.arcana === "Major") {
    return MAJOR_ARTWORK[card.id - 1];
  }
  return SUIT_ARTWORK[card.suit] || null;
}
// AI-generated artwork for the Aunty Jenny (Marseille) deck.
// 22 unique Major Arcana images + 4 suit images for the Minor Arcana.
// Style: warm vintage French Marseille tarot, sepia/cream/burgundy palette,
// traditional woodcut aesthetic, antique parchment texture.

const MAJOR_ARTWORK = [
  "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/a76e93f12_generated_image.png", // 0. The Fool
  "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/80f753d36_generated_image.png", // 1. The Magician
  "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/6ba3f95f0_generated_image.png", // 2. The High Priestess
  "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/8be2c8094_generated_image.png", // 3. The Empress
  "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/52606d682_generated_image.png", // 4. The Emperor
  "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/991c67bd2_generated_image.png", // 5. The Hierophant
  "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/7bb4fc3ee_generated_image.png", // 6. The Lovers
  "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/f9cc5316a_generated_image.png", // 7. The Chariot
  "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/8c2595022_generated_image.png", // 8. Strength
  "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/39e8c2d9d_generated_image.png", // 9. The Hermit
  "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/eff25f784_generated_image.png", // 10. Wheel of Fortune
  "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/36f57052f_generated_image.png", // 11. Justice
  "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/b16e05eef_generated_image.png", // 12. The Hanged Man
  "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/ae18400ce_generated_image.png", // 13. Death
  "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/ce23a688c_generated_image.png", // 14. Temperance
  "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/2b99ea0ee_generated_image.png", // 15. The Devil
  "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/35ca87385_generated_image.png", // 16. The Tower
  "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/89cadf9c4_generated_image.png", // 17. The Star
  "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/6d7d57dca_generated_image.png", // 18. The Moon
  "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/0371c6279_generated_image.png", // 19. The Sun
  "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/5db3f4f7f_generated_image.png", // 20. Judgement
  "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/a26f6edab_generated_image.png", // 21. The World
];

const SUIT_ARTWORK = {
  Bâtons: "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/ce681116d_generated_image.png",
  Coupes: "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/043e0eeb6_generated_image.png",
  Épées: "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/6cfecf242_generated_image.png",
  Deniers: "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/5628b85e8_generated_image.png",
};

export default function marseilleArtwork(card) {
  if (card.arcana === "Major") {
    return MAJOR_ARTWORK[card.id - 1];
  }
  return SUIT_ARTWORK[card.suit] || null;
}
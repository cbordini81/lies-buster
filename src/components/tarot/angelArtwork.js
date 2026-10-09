// AI-generated artwork for the Orion (Angel) oracle deck.
// 20 thematic angel images mapped to 44 oracle cards.
// Style: celestial angelic art, white/gold/blue palette, heavenly luminous background.

const IMAGES = {
  guardian: "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/1c743befe_generated_image.png",
  michael: "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/487cedf94_generated_image.png",
  raphael: "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/e92ec9b30_generated_image.png",
  gabriel: "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/31e3f71bf_generated_image.png",
  uriel: "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/3e65e0a4d_generated_image.png",
  archLove: "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/8669243d2_generated_image.png",
  archWisdom: "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/f33c464e4_generated_image.png",
  archPower: "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/570e3944e_generated_image.png",
  archTransition: "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/0a54161d0_generated_image.png",
  love: "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/4c793456c_generated_image.png",
  peace: "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/6681a43e3_generated_image.png",
  hope: "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/d7a30b618_generated_image.png",
  joy: "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/c8e4edeeb_generated_image.png",
  healing: "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/2ffaa38ff_generated_image.png",
  abundance: "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/78bb10e41_generated_image.png",
  clarity: "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/7717fd4f0_generated_image.png",
  courage: "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/2d6bc07a0_generated_image.png",
  patience: "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/77554fa75_generated_image.png",
  renewal: "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/765482691_generated_image.png",
  dreams: "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/16cf5ef7d_generated_image.png",
};

// Map each card (by id, 1-based) to a thematic image.
const CARD_MAP = [
  IMAGES.michael,            // 1. Archangel Michael
  IMAGES.raphael,            // 2. Archangel Raphael
  IMAGES.gabriel,            // 3. Archangel Gabriel
  IMAGES.uriel,              // 4. Archangel Uriel
  IMAGES.archLove,           // 5. Archangel Chamuel
  IMAGES.archLove,           // 6. Archangel Jophiel
  IMAGES.archWisdom,         // 7. Archangel Zadkiel
  IMAGES.archPower,          // 8. Archangel Metatron
  IMAGES.archPower,          // 9. Archangel Sandalphon
  IMAGES.archWisdom,         // 10. Archangel Raziel
  IMAGES.archLove,           // 11. Archangel Haniel
  IMAGES.archTransition,     // 12. Archangel Ariel
  IMAGES.archTransition,     // 13. Archangel Azrael
  IMAGES.archTransition,     // 14. Archangel Jeremiel
  IMAGES.archPower,          // 15. Archangel Nathaniel
  IMAGES.archTransition,     // 16. Archangel Raguel
  IMAGES.archWisdom,         // 17. Archangel Sariel
  IMAGES.archTransition,     // 18. Archangel Remiel
  IMAGES.guardian,           // 19. Guardian Angel
  IMAGES.love,               // 20. Angel of Love
  IMAGES.peace,              // 21. Angel of Peace
  IMAGES.hope,               // 22. Angel of Hope
  IMAGES.joy,                // 23. Angel of Joy
  IMAGES.healing,            // 24. Angel of Healing
  IMAGES.abundance,          // 25. Angel of Abundance
  IMAGES.clarity,            // 26. Angel of Clarity
  IMAGES.courage,            // 27. Angel of Courage
  IMAGES.patience,           // 28. Angel of Patience
  IMAGES.love,               // 29. Angel of Forgiveness
  IMAGES.courage,            // 30. Angel of Protection
  IMAGES.clarity,            // 31. Angel of Wisdom
  IMAGES.clarity,            // 32. Angel of Truth
  IMAGES.renewal,            // 33. Angel of New Beginnings
  IMAGES.patience,           // 34. Angel of Release
  IMAGES.patience,           // 35. Angel of Surrender
  IMAGES.hope,               // 36. Angel of Faith
  IMAGES.dreams,             // 37. Angel of Light
  IMAGES.dreams,             // 38. Angel of Mercy
  IMAGES.healing,            // 39. Angel of Strength
  IMAGES.renewal,            // 40. Angel of Transformation
  IMAGES.dreams,             // 41. Angel of Dreams
  IMAGES.dreams,             // 42. Angel of Miracles
  IMAGES.joy,                // 43. Angel of Gratitude
  IMAGES.love,               // 44. Angel of Compassion
];

export default function angelArtwork(card) {
  return CARD_MAP[card.id - 1] || null;
}
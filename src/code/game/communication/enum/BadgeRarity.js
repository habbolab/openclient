var BadgeRarity = class BadgeRarity {
  static {
    __name(this, "BadgeRarity");
  }
  static COMMON = 0;
  static UNCOMMON = 1;
  static RARE = 2;
  static VERY_RARE = 3;
  static MYTHICAL = 4;
  static LEGENDARY = 5;
  static UNIQUE = 6;
  static UNCOMMON_GLOW_COLOR = 11759111;
  static isRareOrHigher(rarity) {
    return rarity >= BadgeRarity.RARE;
  }
  static isStandaloneTier(rarity, showUncommon = false) {
    return BadgeRarity.isRareOrHigher(rarity) || (showUncommon && rarity === BadgeRarity.UNCOMMON);
  }
  static getLocalizationKey(rarity, showUncommon = false) {
    switch (rarity) {
      case BadgeRarity.UNCOMMON:
        return showUncommon ? "badge.rarity.uncommon" : "";
      case BadgeRarity.RARE:
        return "badge.rarity.rare";
      case BadgeRarity.VERY_RARE:
        return "badge.rarity.epic";
      case BadgeRarity.MYTHICAL:
        return "badge.rarity.mythical";
      case BadgeRarity.LEGENDARY:
        return "badge.rarity.legendary";
      case BadgeRarity.UNIQUE:
        return "badge.rarity.unique";
      default:
        return "";
    }
  }
  static getLabelLocalizationKey(rarity, showUncommon = false) {
    return BadgeRarity.isStandaloneTier(rarity, showUncommon)
      ? BadgeRarity.getLocalizationKey(rarity, showUncommon)
      : "badge.rarity.common";
  }
  static getDisplayColor(rarity, showUncommon = false) {
    switch (rarity) {
      case BadgeRarity.UNCOMMON:
        return showUncommon ? 16758605 : 0;
      case BadgeRarity.RARE:
        return 8780159;
      case BadgeRarity.VERY_RARE:
        return 6732543;
      case BadgeRarity.MYTHICAL:
        return 12809942;
      case BadgeRarity.LEGENDARY:
        return 14036772;
      case BadgeRarity.UNIQUE:
        return 13406720;
      default:
        return 0;
    }
  }
  static getGlowColor(rarity, showUncommon = false) {
    return showUncommon && rarity === BadgeRarity.UNCOMMON
      ? BadgeRarity.UNCOMMON_GLOW_COLOR
      : BadgeRarity.getDisplayColor(rarity, showUncommon);
  }
  static getWhiteBackgroundTagColor(rarity, showUncommon = false) {
    switch (rarity) {
      case BadgeRarity.COMMON:
        return 7829367;
      case BadgeRarity.UNCOMMON:
        return showUncommon ? BadgeRarity.getDisplayColor(rarity, showUncommon) : 7829367;
      case BadgeRarity.RARE:
        return BadgeRarity.darkenColor(BadgeRarity.getDisplayColor(rarity, showUncommon), 0.35);
      case BadgeRarity.VERY_RARE:
        return BadgeRarity.darkenColor(BadgeRarity.getDisplayColor(rarity, showUncommon), 0.2);
      case BadgeRarity.MYTHICAL:
        return BadgeRarity.darkenColor(BadgeRarity.getDisplayColor(rarity, showUncommon), 0.15);
      case BadgeRarity.LEGENDARY:
        return BadgeRarity.darkenColor(BadgeRarity.getDisplayColor(rarity, showUncommon), 0.1);
      default:
        return BadgeRarity.getDisplayColor(rarity, showUncommon);
    }
  }
  static darkenColor(color, amount) {
    let factor = 1 - amount;
    let red = Math.trunc(((color >> 16) & 255) * factor);
    let green = Math.trunc(((color >> 8) & 255) * factor);
    let blue = Math.trunc((color & 255) * factor);
    return (red << 16) | (green << 8) | blue;
  }
};

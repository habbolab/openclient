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
  static isRareOrHigher(e) {
    return e >= BadgeRarity.RARE;
  }
  static isStandaloneTier(e, t = false) {
    return BadgeRarity.isRareOrHigher(e) || (t && e === BadgeRarity.UNCOMMON);
  }
  static getLocalizationKey(e, t = false) {
    switch (e) {
      case BadgeRarity.UNCOMMON:
        return t ? "badge.rarity.uncommon" : "";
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
  static getLabelLocalizationKey(e, t = false) {
    return BadgeRarity.isStandaloneTier(e, t) ? BadgeRarity.getLocalizationKey(e, t) : "badge.rarity.common";
  }
  static getDisplayColor(e, t = false) {
    switch (e) {
      case BadgeRarity.UNCOMMON:
        return t ? 16758605 : 0;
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
  static getGlowColor(e, t = false) {
    return t && e === BadgeRarity.UNCOMMON ? BadgeRarity.UNCOMMON_GLOW_COLOR : BadgeRarity.getDisplayColor(e, t);
  }
  static getWhiteBackgroundTagColor(e, t = false) {
    switch (e) {
      case BadgeRarity.COMMON:
        return 7829367;
      case BadgeRarity.UNCOMMON:
        return t ? BadgeRarity.getDisplayColor(e, t) : 7829367;
      case BadgeRarity.RARE:
        return BadgeRarity.darkenColor(BadgeRarity.getDisplayColor(e, t), 0.35);
      case BadgeRarity.VERY_RARE:
        return BadgeRarity.darkenColor(BadgeRarity.getDisplayColor(e, t), 0.2);
      case BadgeRarity.MYTHICAL:
        return BadgeRarity.darkenColor(BadgeRarity.getDisplayColor(e, t), 0.15);
      case BadgeRarity.LEGENDARY:
        return BadgeRarity.darkenColor(BadgeRarity.getDisplayColor(e, t), 0.1);
      default:
        return BadgeRarity.getDisplayColor(e, t);
    }
  }
  static darkenColor(e, t) {
    let r = 1 - t;
    let a = Math.trunc(((e >> 16) & 255) * r);
    let s = Math.trunc(((e >> 8) & 255) * r);
    let o = Math.trunc((e & 255) * r);
    return (a << 16) | (s << 8) | o;
  }
};

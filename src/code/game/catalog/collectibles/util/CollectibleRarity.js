var CollectibleRarity = class CollectibleRarity {
  static {
    __name(this, "CollectibleRarity");
  }
  static rarityColors = {
    common: 6187373,
    uncommon: 24916,
    rare: 1202293,
    epic: 7150694,
    legendary: 8526848,
    "legendary+": 11167744,
  };
  static getRarityColor(rarity) {
    let rarityKey = rarity.toUpperCase();
    return Object.prototype.hasOwnProperty.call(CollectibleRarity.rarityColors, rarityKey)
      ? (CollectibleRarity.rarityColors[rarityKey] ?? 8947848)
      : 8947848;
  }
};

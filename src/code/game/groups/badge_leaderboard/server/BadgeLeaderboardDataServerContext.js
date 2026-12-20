var BadgeLeaderboardDataServerContext = class {
  constructor(type, rarity, key) {
    this.type = type;
    this.rarity = rarity;
    this.key = key;
  }
  static {
    __name(this, "BadgeLeaderboardDataServerContext");
  }
  totalEntries = -1;
  ownEntry = null;
  chunks = new Map();
  inFlightChunkIndices = new Map();
};

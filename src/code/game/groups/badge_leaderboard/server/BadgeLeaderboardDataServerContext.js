var BadgeLeaderboardDataServerContext = class {
  constructor(e, t, r) {
    this.type = e;
    this.rarity = t;
    this.key = r;
  }
  static {
    __name(this, "BadgeLeaderboardDataServerContext");
  }
  totalEntries = -1;
  ownEntry = null;
  chunks = new Map();
  inFlightChunkIndices = new Map();
};

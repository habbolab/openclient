var BadgeLeaderboardDataServerChunk = class {
  constructor(chunkIndex, totalEntries, entries, ownEntry, s) {
    this.chunkIndex = chunkIndex;
    this.totalEntries = totalEntries;
    this.entries = entries;
    this.ownEntry = ownEntry;
    this.lastSynchronizedAt = s;
  }
  static {
    __name(this, "BadgeLeaderboardDataServerChunk");
  }
};

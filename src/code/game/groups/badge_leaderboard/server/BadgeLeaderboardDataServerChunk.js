var BadgeLeaderboardDataServerChunk = class {
  constructor(chunkIndex, totalEntries, entries, ownEntry, lastSynchronizedAt) {
    this.chunkIndex = chunkIndex;
    this.totalEntries = totalEntries;
    this.entries = entries;
    this.ownEntry = ownEntry;
    this.lastSynchronizedAt = lastSynchronizedAt;
  }
  static {
    __name(this, "BadgeLeaderboardDataServerChunk");
  }
};

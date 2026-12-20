var BadgeLeaderboardPageData = class {
  constructor(type, rarity, page, totalEntries, entries, ownEntry) {
    this._type = type;
    this._rarity = rarity;
    this._page = page;
    this._totalEntries = totalEntries;
    this._entries = entries;
    this._ownEntry = ownEntry;
  }
  static {
    __name(this, "BadgeLeaderboardPageData");
  }
  get type() {
    return this._type;
  }
  get rarity() {
    return this._rarity;
  }
  get page() {
    return this._page;
  }
  get totalEntries() {
    return this._totalEntries;
  }
  get entries() {
    return this._entries ?? [];
  }
  get ownEntry() {
    return this._ownEntry;
  }
};

var BadgeLeaderboardPageData = class {
  constructor(e, t, r, a, s, o) {
    this._type = e;
    this._rarity = t;
    this._page = r;
    this._totalEntries = a;
    this._entries = s;
    this._ownEntry = o;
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

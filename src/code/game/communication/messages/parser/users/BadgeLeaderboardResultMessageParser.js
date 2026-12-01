var BadgeLeaderboardResultMessageParser = class {
  static {
    __name(this, "BadgeLeaderboardResultMessageParser");
  }
  _type = 0;
  _rarity = -1;
  _page = 0;
  _size = 0;
  _totalEntries = 0;
  _entries = [];
  _ownEntry = null;
  flush() {
    this._type = 0;
    this._rarity = -1;
    this._page = 0;
    this._size = 0;
    this._totalEntries = 0;
    this._entries = [];
    this._ownEntry = null;
    return true;
  }
  parse(e) {
    this._type = e.readInteger();
    this._rarity = e.readInteger();
    this._page = e.readInteger();
    this._size = e.readInteger();
    this._totalEntries = e.readInteger();
    this._entries = [];
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._entries.push(new BadgeLeaderboardEntryData(e));
    if (e.readBoolean()) {
      this._ownEntry = new BadgeLeaderboardEntryData(e);
    }
    return true;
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
  get size() {
    return this._size;
  }
  get totalEntries() {
    return this._totalEntries;
  }
  get entries() {
    return this._entries;
  }
  get ownEntry() {
    return this._ownEntry;
  }
};

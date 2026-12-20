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
  parse(wrapper) {
    this._type = wrapper.readInteger();
    this._rarity = wrapper.readInteger();
    this._page = wrapper.readInteger();
    this._size = wrapper.readInteger();
    this._totalEntries = wrapper.readInteger();
    this._entries = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._entries.push(new BadgeLeaderboardEntryData(wrapper));
    if (wrapper.readBoolean()) {
      this._ownEntry = new BadgeLeaderboardEntryData(wrapper);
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

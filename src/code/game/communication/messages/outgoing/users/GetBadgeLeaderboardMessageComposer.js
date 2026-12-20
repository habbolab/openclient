var GetBadgeLeaderboardMessageComposer = class {
  static {
    __name(this, "GetBadgeLeaderboardMessageComposer");
  }
  _data = [];
  constructor(type, rarity, chunkIndex, chunkSize) {
    this._data.push(type);
    this._data.push(rarity);
    this._data.push(chunkIndex);
    this._data.push(chunkSize);
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};

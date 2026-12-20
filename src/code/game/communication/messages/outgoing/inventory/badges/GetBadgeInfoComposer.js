var GetBadgeInfoComposer = class {
  static {
    __name(this, "GetBadgeInfoComposer");
  }
  _data;
  constructor(badgeCode) {
    this._data = [badgeCode];
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};

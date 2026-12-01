var GetForumStatsMessageComposer = class {
  static {
    __name(this, "GetForumStatsMessageComposer");
  }
  _array = [];
  constructor(e) {
    this._array = [e];
  }
  getMessageArray() {
    return this._array ?? [];
  }
  dispose() {
    this._array = null;
  }
  get disposed() {
    return false;
  }
};

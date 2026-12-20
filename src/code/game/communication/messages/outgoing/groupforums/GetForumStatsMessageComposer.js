var GetForumStatsMessageComposer = class {
  static {
    __name(this, "GetForumStatsMessageComposer");
  }
  _array = [];
  constructor(groupId) {
    this._array = [groupId];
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

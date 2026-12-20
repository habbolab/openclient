var JoinHabboGroupMessageComposer = class {
  static {
    __name(this, "JoinHabboGroupMessageComposer");
  }
  _data = [];
  constructor(groupId) {
    this._data.push(groupId);
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};

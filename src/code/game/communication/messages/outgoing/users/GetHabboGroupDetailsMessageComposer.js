var GetHabboGroupDetailsMessageComposer = class {
  static {
    __name(this, "GetHabboGroupDetailsMessageComposer");
  }
  _data = [];
  constructor(groupId, t) {
    this._data.push(groupId);
    this._data.push(t);
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
